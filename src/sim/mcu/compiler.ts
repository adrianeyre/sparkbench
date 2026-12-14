import type {
  AssignOp,
  BinaryOp,
  Block,
  Expr,
  FunctionDecl,
  IncludeDecl,
  Stmt,
  TopLevel,
  VarDecl,
} from './ast';
import {
  CompileError,
  fail,
  makeDiagnostic,
  unsupported,
  type Diagnostic,
  type Span,
} from './diagnostics';
import { placeDiagnostic, type SourceFile } from './files';
import { lex, lexProgram, type Token } from './lexer';
import {
  headerProvides,
  LIBRARY_CLASSES,
  ctorFor,
  LIBRARY_HEADER_INFO,
  LIBRARY_HEADERS,
  LIBRARY_NAMES,
  libraryFunction,
  LIBRARY_VALUE_CLASSES,
  methodFor,
  type MethodSignature,
} from './libraries';
import * as op from './opcodes';
import { MAX_DEPTH, parse } from './parser';
import {
  common,
  convert,
  fitsIn,
  isInteger,
  isNum,
  promote,
  SIZE_OF,
  TYPE_NAME,
  type Arith,
  type Num,
  type Scalar,
  type ValueType,
} from './types';

/**
 * Type-checks the syntax tree and compiles it to code for the `Machine`
 * (opcodes.ts). Every variable is resolved to a memory slot here, so the
 * interpreter never looks a name up at run time.
 */

/** A compiled function: its code and frame layout. Function 0 is the program's driver. */
export interface CompiledFunction {
  readonly name: string;
  readonly code: Int32Array;
  /** Slots taken by the arguments (scalars 1, arrays 2: base address and length). */
  readonly paramSlots: number;
  /** Slots for parameters and locals. */
  readonly frameSize: number;
  /** An upper bound on the operand stack this function needs. */
  readonly maxStack: number;
}

export interface CompiledProgram {
  readonly functions: readonly CompiledFunction[];
  /** Memory slots taken by global (and `static`) variables. */
  readonly globalSlots: number;
  /** String literals: printed with `Serial.print`, or String values (handle = index + 1, ADR-0068). */
  readonly strings: readonly string[];
  /** Constants that don't fit in the code's 32-bit integers (floats, large unsigned values). */
  readonly constants: Float64Array;
  /** What each `HOSTCALL` calls: library methods and `tone`, `noTone`, `pulseIn` (ADR-0062). */
  readonly hostCalls: readonly HostCall[];
}

/** A call the board's host carries out: `Servo.write` on object 0, or `tone`. */
export interface HostCall {
  /** `Class.method` for a library method, else the function's name. */
  readonly name: string;
  /** The library object's number (in declaration order), or -1 for a function. */
  readonly object: number;
  /** Arguments on the stack. */
  readonly argCount: number;
  /** Whether the call leaves a value on the stack. */
  readonly returns: boolean;
  /** The value is a String: the host returns text, which the machine makes a String of. */
  readonly returnsString?: boolean;
  /** Arguments (by position) that are Strings: the host gets their text. */
  readonly stringArgs?: readonly number[];
  /**
   * Arguments (by position) that are arrays (#221): each takes two stack
   * slots, its address and length, and reaches the host as a `HostArray`
   * whose writes are converted to `elem` (a scalar type code).
   */
  readonly arrayArgs?: readonly { readonly at: number; readonly elem: number }[];
}

export type CompileResult =
  | { readonly ok: true; readonly program: CompiledProgram }
  | { readonly ok: false; readonly errors: readonly Diagnostic[] };

/** Which of a host call's arguments are Strings and which are arrays (with their lengths). */
interface ArgKinds {
  readonly strings: readonly number[];
  /** Each array's position and its elements' scalar type code (`SCALAR_CODE`). */
  readonly arrays: readonly { readonly at: number; readonly elem: number }[];
}

/** Longest array (elements). */
export const MAX_ARRAY_LENGTH = 16_384;
/** Bytes of global variables, and of one function's locals. */
export const MAX_MEMORY_BYTES = 65_536;
const MAX_ERRORS = 20;

/** The Nano-style board's Pin constants: the default when no board is given. */
export const NANO_CONSTANTS: Readonly<Record<string, number>> = {
  LED_BUILTIN: 13,
  A0: 14,
  A1: 15,
  A2: 16,
  A3: 17,
  A4: 18,
  A5: 19,
};

/** What a Program is compiled for: the board's Pin constants (ADR-0065). */
export interface CompileOptions {
  /** Pin-number constants (`A0`, `LED_BUILTIN`, `PA0` …); default: the Nano-style board's. */
  readonly constants?: Readonly<Record<string, number>>;
  /** Headers only some boards have that this one does (`WiFi`, `HTTPClient`; ADR-0064). */
  readonly headers?: readonly string[];
  /** Headers this chip lacks the hardware for (`Wire` and `SPI` on an ATtiny85; #269). */
  readonly lacks?: readonly string[];
  /** The board's serial ports, `Serial` first (`Serial1`, `Serial2` …); default: just `Serial`. */
  readonly serialPorts?: readonly string[];
}

/** What a board tells the compiler: its Pin constants, serial ports and board-only headers. */
export interface BoardCompileInfo {
  readonly constants: Readonly<Record<string, number>>;
  readonly uarts: readonly { readonly port: string }[];
  readonly libraries?: readonly string[];
  readonly lacksHeaders?: readonly string[];
}

/**
 * The board's C serial ports (`Serial`, `Serial1` …), `Serial` first. A board
 * whose UARTs are all numbered (the Pico- and Blue Pill-style boards) still has
 * `Serial`: its USB port, which reaches the Serial Monitor, as on the real boards.
 */
export function serialPortNames(board: Pick<BoardCompileInfo, 'uarts'>): string[] {
  const names = board.uarts.map((u) => u.port).filter((p) => /^Serial\d*$/.test(p));
  return names.includes('Serial') ? names : ['Serial', ...names];
}

/** Compile options for a Program on this board. */
export function boardCompileOptions(board: BoardCompileInfo | undefined): CompileOptions {
  if (!board) return {};
  return {
    constants: board.constants,
    headers: board.libraries ?? [],
    ...(board.lacksHeaders && { lacks: board.lacksHeaders }),
    serialPorts: serialPortNames(board),
  };
}

/** Built-in constants: name → value and type (board Pin constants are added per board). */
const BASE_CONSTANTS: Record<string, { value: number; type: Num }> = {
  HIGH: { value: 1, type: 'int' },
  LOW: { value: 0, type: 'int' },
  INPUT: { value: 0, type: 'int' },
  OUTPUT: { value: 1, type: 'int' },
  INPUT_PULLUP: { value: 2, type: 'int' },
  DEC: { value: 10, type: 'int' },
  HEX: { value: 16, type: 'int' },
  OCT: { value: 8, type: 'int' },
  BIN: { value: 2, type: 'int' },
  PI: { value: Math.fround(Math.PI), type: 'float' },
  // attachInterrupt's modes, as in the AVR core (#225).
  CHANGE: { value: 1, type: 'int' },
  FALLING: { value: 2, type: 'int' },
  RISING: { value: 3, type: 'int' },
  NOT_AN_INTERRUPT: { value: -1, type: 'int' },
  // shiftOut and shiftIn's bit orders, as in the AVR core (#245).
  LSBFIRST: { value: 0, type: 'int' },
  MSBFIRST: { value: 1, type: 'int' },
  NAN: { value: NaN, type: 'float' },
};

/** Built-in functions: name → [min args, max args]. */
const FUNCTIONS: Record<string, readonly [number, number]> = {
  pinMode: [2, 2],
  digitalWrite: [2, 2],
  digitalRead: [1, 1],
  analogWrite: [2, 2],
  analogRead: [1, 1],
  delay: [1, 1],
  delayMicroseconds: [1, 1],
  millis: [0, 0],
  micros: [0, 0],
  map: [5, 5],
  constrain: [3, 3],
  min: [2, 2],
  max: [2, 2],
  abs: [1, 1],
  sq: [1, 1],
  sqrt: [1, 1],
  pow: [2, 2],
  sin: [1, 1],
  cos: [1, 1],
  // #239: the rest of math.h that tilt and compass sums need, worked out by the host.
  tan: [1, 1],
  asin: [1, 1],
  acos: [1, 1],
  atan: [1, 1],
  atan2: [2, 2],
  exp: [1, 1],
  log: [1, 1],
  log10: [1, 1],
  fabs: [1, 1],
  floor: [1, 1],
  ceil: [1, 1],
  round: [1, 1],
  random: [1, 2],
  randomSeed: [1, 1],
  tone: [2, 3],
  noTone: [1, 1],
  pulseIn: [2, 3],
  shiftOut: [4, 4],
  shiftIn: [3, 3],
  isnan: [1, 1],
  attachInterrupt: [3, 3],
  detachInterrupt: [1, 1],
  digitalPinToInterrupt: [1, 1],
  interrupts: [0, 0],
  noInterrupts: [0, 0],
  String: [0, 2],
  F: [1, 1],
};

const SERIAL_METHODS: Record<string, readonly [number, number]> = {
  begin: [1, 1],
  print: [1, 2],
  println: [0, 2],
};
/**
 * Serial input and the other Serial methods the board's host carries out
 * (#171): `Serial.read()` reaches the host as `Serial.read` on port 0.
 */
const SERIAL_HOST: Readonly<Record<string, MethodSignature>> = {
  available: { args: [], returns: 'int' },
  availableForWrite: { args: [], returns: 'int' },
  read: { args: [], returns: 'int' },
  peek: { args: [], returns: 'int' },
  write: { args: ['int'], returns: 'byte' },
  readString: { args: [], returns: 'String' },
  readStringUntil: { args: ['char'], returns: 'String' },
  parseInt: { args: [], returns: 'long' },
  parseFloat: { args: [], returns: 'float' },
  setTimeout: { args: ['ulong'], returns: 'void' },
  flush: { args: [], returns: 'void' },
  end: { args: [], returns: 'void' },
};
/** Serial input the subset still doesn't have (they need `char` arrays). */
const SERIAL_INPUT = new Set(['readBytes', 'readBytesUntil', 'find', 'findUntil']);

/** String methods (ADR-0068): opcode, arguments (`text` is a String or anything `String()` takes) and result. */
const STRING_METHODS: Readonly<
  Record<
    string,
    {
      readonly fn: number;
      readonly args: readonly ('text' | 'int')[];
      readonly min?: number;
      readonly returns: ValueType;
      /** Changes the String in place (`s.trim()`), so it must be a variable. */
      readonly mutates?: boolean;
    }
  >
> = {
  length: { fn: op.STR_LENGTH, args: [], returns: 'uint' },
  charAt: { fn: op.STR_CHAR_AT, args: ['int'], returns: 'char' },
  indexOf: { fn: op.STR_INDEX_OF, args: ['text', 'int'], min: 1, returns: 'int' },
  lastIndexOf: { fn: op.STR_LAST_INDEX_OF, args: ['text'], returns: 'int' },
  substring: { fn: op.STR_SUBSTRING, args: ['int', 'int'], min: 1, returns: 'String' },
  toInt: { fn: op.STR_TO_INT, args: [], returns: 'long' },
  toFloat: { fn: op.STR_TO_FLOAT, args: [], returns: 'float' },
  equals: { fn: op.STR_EQUALS, args: ['text'], returns: 'bool' },
  equalsIgnoreCase: { fn: op.STR_EQUALS_IGNORE_CASE, args: ['text'], returns: 'bool' },
  startsWith: { fn: op.STR_STARTS_WITH, args: ['text'], returns: 'bool' },
  endsWith: { fn: op.STR_ENDS_WITH, args: ['text'], returns: 'bool' },
  trim: { fn: op.STR_TRIM, args: [], returns: 'void', mutates: true },
  toUpperCase: { fn: op.STR_TO_UPPER, args: [], returns: 'void', mutates: true },
  toLowerCase: { fn: op.STR_TO_LOWER, args: [], returns: 'void', mutates: true },
  replace: { fn: op.STR_REPLACE, args: ['text', 'text'], returns: 'void', mutates: true },
};

const UNSUPPORTED_NAMES: Record<string, 'dynamicMemory' | 'interrupt'> = {
  malloc: 'dynamicMemory',
  calloc: 'dynamicMemory',
  realloc: 'dynamicMemory',
  free: 'dynamicMemory',
  // Pin interrupts are `attachInterrupt` (#225); the chip's own vectors aren't there.
  ISR: 'interrupt',
  sei: 'interrupt',
  cli: 'interrupt',
};

/** Every built-in function and constant name, for the editor's autocomplete. */
export const BUILTIN_NAMES: readonly string[] = [
  ...Object.keys(FUNCTIONS),
  ...[...Object.keys(SERIAL_METHODS), ...Object.keys(SERIAL_HOST)].map((m) => `Serial.${m}`),
  ...Object.keys(STRING_METHODS),
  ...Object.keys(BASE_CONSTANTS),
  ...Object.keys(NANO_CONSTANTS),
  ...LIBRARY_NAMES,
  'true',
  'false',
];

const has = (o: object, k: string): boolean => Object.hasOwn(o, k);

const SCALAR_CODE: Record<Scalar, number> = {
  bool: 0,
  char: 1,
  byte: 2,
  int: 3,
  uint: 4,
  long: 5,
  ulong: 6,
  float: 7,
  // Never converted: a String only ever goes to a String (see `conv`).
  String: -1,
};
const cvOp = (t: Scalar): number => op.CV_BOOL + SCALAR_CODE[t];

/** How `print` and `String()` write a value of this type. */
const printKind = (t: Scalar): number =>
  t === 'String'
    ? op.PRINT_STRING
    : t === 'float'
      ? op.PRINT_FLOAT
      : t === 'char'
        ? op.PRINT_CHAR
        : t === 'byte' || t === 'uint' || t === 'ulong'
          ? op.PRINT_UNSIGNED
          : op.PRINT_SIGNED;

/** Arduino's `B10101` binary constants. */
const BINARY_CONSTANT = /^B[01]{1,8}$/;

type VarSym = {
  readonly kind: 'var';
  readonly type: Scalar;
  readonly global: boolean;
  readonly addr: number;
  readonly isConst: boolean;
  readonly constValue: number | undefined;
  /** A library value type with methods (`DateTime now`, #241): `now.hour()` reaches the host. */
  readonly valueClass?: string;
};

/** The names the C preprocessor gives the build's date and time (#241), as the host knows them. */
const BUILD_STRINGS: ReadonlySet<string> = new Set(['__DATE__', '__TIME__']);
type ArraySym = {
  readonly kind: 'array';
  readonly elem: Scalar;
  /** -1 for an array parameter (its length is passed at run time). */
  readonly length: number;
  readonly global: boolean;
  readonly param: boolean;
  readonly addr: number;
  readonly isConst: boolean;
  /** A two-dimensional array's row length (`char keys[4][3]`: 3); `length` counts every element. */
  readonly cols?: number;
};
type FnSym = { readonly kind: 'function'; readonly fn: FnInfo };
/** A library object (`Servo s;`): a number the host knows it by, not memory (ADR-0062). */
type ObjectSym = { readonly kind: 'object'; readonly className: string; readonly id: number };
type Sym = VarSym | ArraySym | FnSym | ObjectSym;

interface FnInfo {
  readonly decl: FunctionDecl;
  readonly index: number;
  body: FunctionDecl | null;
  firstCall: Span | null;
  compiled: CompiledFunction | null;
}

/** A constant's value: always a number (a String is never constant). */
interface Const {
  readonly value: number;
  readonly type: Num;
}

class Label {
  pos = -1;
  readonly refs: number[] = [];
}

/** A pool of constants shared by all functions (`PUSHK` and `CASE` operands). */
class Constants {
  readonly values: number[] = [];
  private readonly index = new Map<number, number>();
  add(v: number): number {
    let i = this.index.get(v);
    if (i === undefined) {
      i = this.values.length;
      this.values.push(v);
      this.index.set(v, i);
    }
    return i;
  }
}

class Builder {
  readonly code: number[] = [];
  constructor(private readonly constants: Constants) {}
  emit(...xs: number[]): void {
    for (const x of xs) this.code.push(x);
  }
  /** Pushes a constant: inline if it is a 32-bit integer, else from the pool. */
  push(v: number): void {
    if ((v | 0) === v && !Object.is(v, -0)) this.emit(op.PUSH, v);
    else this.emit(op.PUSHK, this.constants.add(v));
  }
  constant(v: number): number {
    return this.constants.add(v);
  }
  jump(opcode: number, label: Label, ...before: number[]): void {
    this.emit(opcode, ...before);
    label.refs.push(this.code.length);
    this.code.push(label.pos);
  }
  place(label: Label): void {
    label.pos = this.code.length;
    for (const r of label.refs) this.code[r] = label.pos;
  }
  finish(name: string, paramSlots: number, frameSize: number): CompiledFunction {
    return {
      name,
      code: Int32Array.from(this.code),
      paramSlots,
      frameSize,
      maxStack: this.code.length + 8,
    };
  }
}

interface LoopTarget {
  readonly breakTo: Label;
  readonly continueTo: Label | null;
}

class Compiler {
  readonly errors: Diagnostic[] = [];
  private readonly globals = new Map<string, Sym>();
  private scopes: Map<string, Sym>[] = [];
  private readonly functions: FnInfo[] = [];
  private readonly strings: string[] = [];
  private readonly hostCalls: HostCall[] = [];
  private readonly hostCallIndex = new Map<string, number>();
  /** Headers the program includes. */
  private readonly included = new Set<string>();
  private objects = 0;
  private globalSlots = 0;
  private readonly constants = new Constants();
  private readonly driver = new Builder(this.constants);
  private b: Builder = this.driver;
  private fn: FnInfo | null = null;
  private nextLocal = 0;
  private frameSize = 0;
  private loops: LoopTarget[] = [];
  private readonly typeCache = new WeakMap<Expr, ValueType>();
  private readonly constCache = new WeakMap<Expr, Const | null>();

  /** Built-in constants for this board: the base set plus its Pin constants. */
  private readonly constants_: Record<string, { value: number; type: Num }>;
  /** Headers only some boards have that this board does. */
  private readonly boardHeaders: ReadonlySet<string>;
  /** Headers this chip has no hardware for. */
  private readonly lacks: ReadonlySet<string>;
  private readonly serialPorts: readonly string[];

  constructor(
    private readonly eof: Span,
    options: CompileOptions = {},
  ) {
    this.constants_ = { ...BASE_CONSTANTS };
    for (const [name, value] of Object.entries(options.constants ?? NANO_CONSTANTS))
      this.constants_[name] = { value, type: 'int' };
    this.boardHeaders = new Set(options.headers ?? []);
    this.lacks = new Set(options.lacks ?? []);
    this.serialPorts = options.serialPorts ?? ['Serial'];
  }

  /** The serial port a name is (`Serial` is 0), or −1. A variable of that name hides it. */
  private serialPort(name: string): number {
    if (this.lookup(name) !== undefined) return -1;
    return this.serialPorts.indexOf(name);
  }

  run(program: TopLevel[]): CompiledProgram | null {
    for (const item of program) {
      if (item.kind === 'include') this.guard(() => this.include(item));
    }
    // Functions are visible everywhere (the Arduino IDE adds prototypes), so declare them first.
    for (const item of program) {
      if (item.kind === 'function') this.guard(() => this.declareFunction(item));
    }
    for (const item of program) {
      if (this.errors.length >= MAX_ERRORS) break;
      if (item.kind === 'var') this.guard(() => this.globalVar(item));
      else if (item.kind === 'function' && item.body !== null)
        this.guard(() => this.compileFunction(item));
    }
    for (const f of this.functions) {
      if (f.body === null && f.firstCall !== null) {
        this.report(makeDiagnostic('missingFunction', f.firstCall, { name: f.decl.name }));
      }
    }
    const entry = (name: 'setup' | 'loop'): FnInfo | undefined => {
      const s = this.globals.get(name);
      const f = s?.kind === 'function' ? s.fn : undefined;
      if (f === undefined || f.body === null) {
        this.report(makeDiagnostic('missingFunction', this.eof, { name }));
        return undefined;
      }
      if (f.decl.returnType !== 'void' || f.decl.params.length > 0) {
        this.report(
          makeDiagnostic('typeMismatch', f.decl.nameSpan, {
            expected: `void ${name}()`,
            found: `${TYPE_NAME[f.decl.returnType]} ${name}(…)`,
          }),
        );
      }
      return f;
    };
    const setup = entry('setup');
    const loop = entry('loop');
    if (this.errors.length > 0 || setup === undefined || loop === undefined) return null;

    // The driver: globals are initialised above; then setup() once and loop() forever.
    this.driver.emit(op.CALL, setup.index);
    const top = new Label();
    this.driver.place(top);
    this.driver.emit(op.STMT, (loop.body ?? loop.decl).nameSpan.line, op.CALL, loop.index);
    this.driver.jump(op.JMP, top);
    const functions: CompiledFunction[] = [this.driver.finish('<main>', 0, 0)];
    for (const f of this.functions) {
      functions.push(f.compiled ?? new Builder(this.constants).finish(f.decl.name, 0, 0));
    }
    return {
      functions,
      globalSlots: this.globalSlots,
      strings: this.strings,
      constants: Float64Array.from(this.constants.values),
      hostCalls: this.hostCalls,
    };
  }

  /** `#include <Name.h>`: a Built-in library, or an error naming the header. */
  private include(d: IncludeDecl): void {
    const info = has(LIBRARY_HEADER_INFO, d.name) ? LIBRARY_HEADER_INFO[d.name] : undefined;
    if (info === undefined || !LIBRARY_HEADERS.includes(d.name)) {
      fail('unknownLibrary', d.span, { name: d.name });
    }
    if (info.boardOnly && !this.boardHeaders.has(d.name)) {
      fail(info.chipOnly ? 'libraryNotOnChip' : 'libraryNotOnBoard', d.span, { name: d.name });
    }
    // A header for hardware the chip hasn't got, or one that includes it (#269).
    const missing = this.needs(d.name).find((h) => this.lacks.has(h));
    if (missing !== undefined) fail('libraryNotOnChip', d.span, { name: missing });
    this.addHeader(d.name);
  }

  /** A header and every header it includes. */
  private needs(name: string, seen: Set<string> = new Set()): string[] {
    if (seen.has(name)) return [];
    seen.add(name);
    const info = LIBRARY_HEADER_INFO[name];
    return [name, ...(info?.includes ?? []).flatMap((h) => this.needs(h, seen))];
  }

  /** Makes a header's objects and constants visible, and those of the headers it includes. */
  private addHeader(name: string): void {
    if (this.included.has(name)) return;
    this.included.add(name);
    const info = LIBRARY_HEADER_INFO[name];
    for (const [k, c] of Object.entries(info?.constants ?? {})) this.constants_[k] = c;
    for (const [object, className] of Object.entries(info?.objects ?? {})) {
      if (!this.globals.has(object))
        this.globals.set(object, { kind: 'object', className, id: this.objects++ });
    }
    for (const h of info?.includes ?? []) this.addHeader(h);
  }

  /** `Servo s;` or `DHT dht(2, DHT22);`: a library object, numbered for the host. */
  private objectVar(decl: VarDecl, global: boolean): void {
    const className = decl.spec.className as string;
    const cls = LIBRARY_CLASSES[className];
    const library = cls?.header ?? className;
    if (![...this.included].some((h) => headerProvides(h, className))) {
      fail('libraryNotIncluded', decl.spec.span, { name: className, library });
    }
    for (const d of decl.declarators) {
      const id = this.objects++;
      const sym: ObjectSym = { kind: 'object', className, id };
      this.declare(d.name, d.span, sym);
      if (d.init !== undefined) {
        // `File f = SD.open(…);` (#248): at its place, or before `setup()` for a global.
        const saved = this.b;
        if (global) this.b = this.driver;
        try {
          this.b.emit(op.STMT, decl.span.line);
          this.objectFrom(sym, d.init);
        } finally {
          this.b = saved;
        }
        continue;
      }
      if (cls !== undefined)
        this.construct(
          className,
          ctorFor(cls, d.ctorArgs?.length ?? 0),
          id,
          d,
          decl.span.line,
          global,
        );
    }
  }

  /**
   * `f = SD.open("log.txt", FILE_WRITE)` (#248): a library method that gives
   * an object of `target`'s class (`MethodSignature.gives`), with the target's
   * number after the method's own arguments.
   */
  private objectFrom(target: ObjectSym, value: Expr): void {
    const callee = value.kind === 'call' ? value.callee : null;
    const obj = callee?.kind === 'member' ? this.lookup(callee.object) : undefined;
    const cls = obj?.kind === 'object' ? LIBRARY_CLASSES[obj.className] : undefined;
    const sig =
      value.kind === 'call' && callee?.kind === 'member' && cls !== undefined
        ? methodFor(cls, callee.property, value.args.length)
        : undefined;
    if (
      value.kind !== 'call' ||
      callee?.kind !== 'member' ||
      obj?.kind !== 'object' ||
      sig?.gives !== target.className
    ) {
      const found = this.typeOf(value);
      return fail('typeMismatch', value.span, { expected: target.className, found });
    }
    const shown = `${callee.object}.${callee.property}`;
    this.args(shown, value.span, value.args, [sig.min ?? sig.args.length, sig.args.length]);
    const kinds = this.callArgs(value.args, sig.args);
    this.b.push(target.id);
    this.emitHostCall(
      `${obj.className}.${callee.property}`,
      obj.id,
      value.args.length + 1,
      'void',
      kinds,
    );
  }

  /** Runs a library object's constructor: before `setup()` for a global, else where it is declared. */
  private construct(
    className: string,
    sig: MethodSignature | undefined,
    id: number,
    d: VarDecl['declarators'][number],
    line: number,
    global: boolean,
  ): void {
    const args = d.ctorArgs ?? [];
    if (sig === undefined) {
      if (args.length > 0)
        fail('wrongArgumentCount', d.span, { name: className, expected: 0, found: args.length });
      return;
    }
    this.args(className, d.span, args, [sig.min ?? sig.args.length, sig.args.length]);
    const saved = this.b;
    if (global) this.b = this.driver;
    try {
      this.b.emit(op.STMT, line);
      const kinds = this.callArgs(args, sig.args);
      this.b.emit(
        op.HOSTCALL,
        this.hostCall(`${className}.new`, id, args.length, false, false, kinds),
      );
    } finally {
      this.b = saved;
    }
  }

  /** Compiles a library call's arguments; returns the positions of String and array arguments. */
  private callArgs(
    args: readonly Expr[],
    types: readonly MethodSignature['args'][number][],
  ): ArgKinds {
    const strings: number[] = [];
    const arrays: { at: number; elem: number }[] = [];
    args.forEach((a, i) => {
      const t = types[i] ?? 'int';
      if (t === 'object') {
        // A serial port (`&Serial`, #234) reaches the host as −1 − its number.
        const port = a.kind === 'name' ? this.serialPort(a.name) : -1;
        if (port >= 0) {
          this.b.push(-1 - port);
          return;
        }
        // `&(mfrc522.uid)` (#241): a part of a library object is that object to the host.
        const base = a.kind === 'member' && a.value === undefined ? a.object : null;
        const obj =
          a.kind === 'name' ? this.lookup(a.name) : base !== null ? this.lookup(base) : undefined;
        if (a.kind === 'name' && obj === undefined) this.unknown(a.name, a.span);
        if (obj?.kind !== 'object') {
          return fail('typeMismatch', a.span, { expected: 'object', found: 'value' });
        }
        this.b.push(obj.id);
        return;
      }
      if (t === 'array') {
        // An array by reference (`SPI.transfer(buffer, 4)`, `FastLED.addLeds(leds, 8)`), or
        // `makeKeymap(keys)`, which is the array itself as in the real Keypad library (#242).
        const e =
          a.kind === 'call' &&
          a.callee.kind === 'name' &&
          a.callee.name === 'makeKeymap' &&
          a.args.length === 1
            ? a.args[0]!
            : a;
        const arr = e.kind === 'name' ? this.lookup(e.name) : undefined;
        if (e.kind === 'name' && arr === undefined) this.unknown(e.name, e.span);
        // `&value`: one variable as an array of one (`radio.write(&value, sizeof(value))`, #245).
        if (e.kind === 'name' && e.ref && arr?.kind === 'var' && arr.type !== 'String') {
          if (arr.global) this.b.emit(op.PUSH, arr.addr, op.PUSH, 1);
          else this.b.emit(op.LADDR, arr.addr, op.PUSH, 1);
          arrays.push({ at: i, elem: SCALAR_CODE[arr.type] });
          return;
        }
        if (arr?.kind !== 'array') {
          return fail('typeMismatch', a.span, {
            expected: 'array',
            found: TYPE_NAME[this.typeOf(a)],
          });
        }
        if (arr.param) this.b.emit(op.LOADL, arr.addr, op.LOADL, arr.addr + 1);
        else if (arr.global) this.b.emit(op.PUSH, arr.addr, op.PUSH, arr.length);
        else this.b.emit(op.LADDR, arr.addr, op.PUSH, arr.length);
        arrays.push({ at: i, elem: SCALAR_CODE[arr.elem] });
        return;
      }
      // #286: a function the library calls back, by its index (as attachInterrupt's handler).
      if (t === 'handler') {
        this.b.push(this.handlerRef(a));
        return;
      }
      if (t === 'String') strings.push(i);
      this.compileAs(a, t);
    });
    return { strings, arrays };
  }

  /** The index of a host call, added on first use. */
  private hostCall(
    name: string,
    object: number,
    argCount: number,
    returns: boolean,
    returnsString = false,
    kinds: ArgKinds = { strings: [], arrays: [] },
  ): number {
    const stringArgs = kinds.strings;
    const arrayArgs = kinds.arrays;
    // Each array takes two stack slots: its address and its length.
    const slots = argCount + arrayArgs.length;
    const key = `${name}/${object}/${argCount}/${stringArgs.join(',')}/${arrayArgs.map((x) => `${x.at}:${x.elem}`).join(',')}`;
    let i = this.hostCallIndex.get(key);
    if (i === undefined) {
      i = this.hostCalls.length;
      this.hostCalls.push({
        name,
        object,
        argCount: slots,
        returns,
        ...(returnsString && { returnsString }),
        ...(stringArgs.length > 0 && { stringArgs }),
        ...(arrayArgs.length > 0 && { arrayArgs }),
      });
      this.hostCallIndex.set(key, i);
    }
    return i;
  }

  /** Emits a host call with a signature's result: converted to its type, or a String. */
  private emitHostCall(
    name: string,
    object: number,
    argCount: number,
    returns: ValueType,
    kinds: ArgKinds,
  ): ValueType {
    const gives = returns !== 'void';
    const isString = returns === 'String';
    this.b.emit(op.HOSTCALL, this.hostCall(name, object, argCount, gives, isString, kinds));
    if (gives && !isString) this.b.emit(cvOp(returns));
    return returns;
  }

  /** `s.write(90)`: a library method, carried out by the host. */
  private methodCall(
    e: Extract<Expr, { kind: 'call' }>,
    callee: Extract<Expr, { kind: 'member' }>,
    obj: ObjectSym,
  ): ValueType {
    const cls = LIBRARY_CLASSES[obj.className];
    const shown = `${callee.object}.${callee.property}`;
    if (cls?.prints && (callee.property === 'print' || callee.property === 'println')) {
      return this.printCall(e, shown, callee.property, obj.id);
    }
    const sig = cls && methodFor(cls, callee.property, e.args.length);
    if (cls === undefined || sig === undefined) {
      return fail('unknownName', callee.span, { name: shown });
    }
    const outs = sig.out ?? [];
    if (outs.length > 0)
      return this.outCall(e, shown, `${obj.className}.${callee.property}`, obj, sig);
    this.args(shown, e.span, e.args, [sig.min ?? sig.args.length, sig.args.length]);
    const kinds = this.callArgs(e.args, sig.args);
    return this.emitHostCall(
      `${obj.className}.${callee.property}`,
      obj.id,
      e.args.length,
      sig.returns,
      kinds,
    );
  }

  /**
   * A library method with C out-parameters (`tcs.getRawData(&r, &g, &b, &c)`,
   * #237): the call itself with its other arguments, then a `name#i` host
   * call for each out-parameter, whose value is stored in that variable.
   * The call's own result stays on the stack beneath them, so
   * `if (sht31.readBoth(&t, &h))` tests it (#238).
   */
  private outCall(
    e: Extract<Expr, { kind: 'call' }>,
    shown: string,
    name: string,
    obj: ObjectSym,
    sig: MethodSignature,
  ): ValueType {
    const outs = sig.out ?? [];
    const total = sig.args.length + outs.length;
    this.args(shown, e.span, e.args, [total, total]);
    // C++ references (#282) come first and need no `&`; C pointers come after the other
    // arguments, each with `&`, or among them at `outAt` (#286); #281's references come
    // last and need no `&`.
    const reference = sig.reference === true;
    const at = reference ? 0 : (sig.outAt ?? sig.args.length);
    const inArgs = [...e.args.slice(0, at), ...e.args.slice(at + outs.length)];
    const outArgs = e.args.slice(at, at + outs.length);
    const targets = outArgs.map((a) => {
      if (a.kind !== 'name' || (!a.ref && !reference && sig.byReference !== true))
        return fail('typeMismatch', a.span, { expected: 'reference', found: 'value' });
      const sym = this.lookup(a.name);
      if (sym === undefined) return this.unknown(a.name, a.span);
      if (sym.kind !== 'var' || sym.type === 'String')
        return fail('typeMismatch', a.span, { expected: 'reference', found: 'value' });
      if (sym.isConst) return fail('notAssignable', a.span, { name: a.name });
      return sym;
    });
    const stringArgs = this.callArgs(inArgs, sig.args);
    const result = this.emitHostCall(name, obj.id, inArgs.length, sig.returns, stringArgs);
    const b = this.b;
    // The call's own result stays on the stack beneath the out-values' stores, so
    // `if (tflI2C.getData(tfDist, tfAddr))` can test it (#282).
    targets.forEach((sym, i) => {
      b.emit(op.HOSTCALL, this.hostCall(`${name}#${i}`, obj.id, 0, true));
      b.emit(cvOp(sym.type as Scalar));
      b.emit(sym.global ? op.STOREGP : op.STORELP, sym.addr);
    });
    // The method's own result (`status = MIFARE_Read(…, &size)`, #241) stays under the outs.
    return result;
  }

  /** `print` and `println` to a serial port or a library object (`target`, see `op.PRINT`). */
  private printCall(
    e: Extract<Expr, { kind: 'call' }>,
    name: string,
    method: 'print' | 'println',
    target: number,
  ): ValueType {
    this.args(name, e.span, e.args, SERIAL_METHODS[method] ?? [0, 2]);
    const b = this.b;
    const nl = method === 'println' ? 1 : 0;
    const [value, format] = e.args;
    if (value === undefined) {
      b.emit(op.PRINTS, this.string('\r\n'), 0, target);
      return 'void';
    }
    const text = this.stringArg(value);
    if (text !== null) {
      if (format !== undefined) fail('wrongArgumentCount', e.span, { name, expected: 1, found: 2 });
      b.emit(op.PRINTS, this.string(text), nl, target);
      return 'void';
    }
    const t = this.compileValue(value);
    if (format === undefined) {
      b.emit(op.PRINT, printKind(t), nl, target);
      return 'void';
    }
    if (t === 'String') fail('wrongArgumentCount', e.span, { name, expected: 1, found: 2 });
    this.compileAs(format, 'int');
    const kind =
      t === 'float'
        ? op.PRINT_FLOAT
        : t === 'byte' || t === 'uint' || t === 'ulong'
          ? op.PRINT_UNSIGNED
          : op.PRINT_SIGNED;
    b.emit(op.PRINTF, kind, nl, target);
    return 'void';
  }

  /** A number Scalar, or a type mismatch: Strings don't do arithmetic. */
  private num(t: Scalar, span: Span): Num {
    if (!isNum(t)) fail('typeMismatch', span, { expected: 'int', found: 'String' });
    return t;
  }

  /** Compiles a value as a String: a String as it is, anything else as `String(x)` makes it. */
  private toText(e: Expr): void {
    const t = this.compileValue(e);
    if (t !== 'String') this.b.emit(op.TOSTR, printKind(t), 0);
  }

  /** `+`, `==` and `!=` with a String on either side (ADR-0068). */
  private stringBinary(o: BinaryOp, left: Expr, right: Expr, span: Span): ValueType {
    const b = this.b;
    if (o === '+') {
      this.toText(left);
      this.toText(right);
      b.emit(op.STRCAT);
      return 'String';
    }
    if (o === '==' || o === '!=') {
      this.compileAs(left, 'String');
      this.compileAs(right, 'String');
      b.emit(op.STREQ);
      if (o === '!=') b.emit(op.NOT);
      return 'int';
    }
    return fail('typeMismatch', span, { expected: 'int', found: 'String' });
  }

  /**
   * `text.length()`, `text.trim()` …: a String method on a String variable,
   * or on any String value (`s.substring(0, 2).toInt()`) if it doesn't change
   * the String in place (ADR-0068).
   */
  private stringMethod(
    e: Extract<Expr, { kind: 'call' }>,
    callee: Extract<Expr, { kind: 'member' }>,
    sym: VarSym | null,
  ): ValueType {
    const shown = `${callee.object}.${callee.property}`;
    const b = this.b;
    const load = () => {
      if (sym !== null) b.emit(sym.global ? op.LOADG : op.LOADL, sym.addr);
      else this.compileAs(callee.value as Expr, 'String');
    };
    const changesIt = (mutates: boolean | undefined) => {
      if (!mutates) return;
      if (sym === null) fail('notAssignable', callee.span, { name: callee.property });
      if (sym.isConst) fail('notAssignable', callee.span, { name: callee.object });
    };
    if (callee.property === 'c_str') {
      this.args(shown, e.span, e.args, [0, 0]);
      load();
      return 'String';
    }
    if (callee.property === 'concat') {
      this.args(shown, e.span, e.args, [1, 1]);
      changesIt(true);
      if (sym === null) return 'void';
      b.emit(sym.global ? op.LOADG : op.LOADL, sym.addr);
      this.toText(e.args[0] as Expr);
      b.emit(op.STRCAT, sym.global ? op.STOREGP : op.STORELP, sym.addr);
      return 'void';
    }
    const method = has(STRING_METHODS, callee.property)
      ? STRING_METHODS[callee.property]
      : undefined;
    if (method === undefined) return fail('unknownName', callee.span, { name: shown });
    this.args(shown, e.span, e.args, [method.min ?? method.args.length, method.args.length]);
    changesIt(method.mutates);
    load();
    e.args.forEach((a, i) => {
      if (method.args[i] === 'text') this.toText(a);
      else this.compileAs(a, 'int');
    });
    b.emit(op.STRFN, method.fn, e.args.length);
    if (method.mutates && sym !== null) {
      b.emit(sym.global ? op.STOREGP : op.STORELP, sym.addr);
      return 'void';
    }
    if (method.returns !== 'String' && method.returns !== 'void') b.emit(cvOp(method.returns));
    return method.returns;
  }

  private report(d: Diagnostic): void {
    if (this.errors.length < MAX_ERRORS) this.errors.push(d);
  }

  private guard(f: () => void): void {
    try {
      f();
    } catch (e) {
      if (e instanceof CompileError) this.report(e.diagnostic);
      else throw e;
    }
  }

  // ---- Names -----------------------------------------------------------

  private lookup(name: string): Sym | undefined {
    for (let i = this.scopes.length - 1; i >= 0; i--) {
      const s = this.scopes[i]?.get(name);
      if (s !== undefined) return s;
    }
    return this.globals.get(name);
  }

  private declare(name: string, span: Span, sym: Sym): void {
    const scope = this.scopes.at(-1) ?? this.globals;
    const global = scope === this.globals;
    if (
      scope.has(name) ||
      has(this.constants_, name) ||
      this.serialPorts.includes(name) ||
      (global && has(FUNCTIONS, name))
    ) {
      fail('duplicateName', span, { name });
    }
    scope.set(name, sym);
  }

  private unknown(name: string, span: Span): never {
    if (has(UNSUPPORTED_NAMES, name)) unsupported(UNSUPPORTED_NAMES[name] ?? 'interrupt', span);
    return fail('unknownName', span, { name });
  }

  // ---- Declarations ----------------------------------------------------

  private declareFunction(d: FunctionDecl): void {
    const existing = this.globals.get(d.name);
    if (existing?.kind === 'function') {
      const e = existing.fn.decl;
      const same =
        e.returnType === d.returnType &&
        e.params.length === d.params.length &&
        e.params.every(
          (p, i) => p.type === d.params[i]?.type && p.isArray === d.params[i]?.isArray,
        );
      if (!same || (existing.fn.body !== null && d.body !== null)) {
        fail('duplicateName', d.nameSpan, { name: d.name });
      }
      if (d.body !== null) existing.fn.body = d;
      return;
    }
    const fn: FnInfo = {
      decl: d,
      index: this.functions.length + 1,
      body: d.body === null ? null : d,
      firstCall: null,
      compiled: null,
    };
    this.declare(d.name, d.nameSpan, { kind: 'function', fn });
    this.functions.push(fn);
  }

  private allocGlobal(slots: number, bytes: number, span: Span): number {
    const addr = this.globalSlots;
    this.globalSlots += slots;
    this.globalBytes += bytes;
    if (this.globalBytes > MAX_MEMORY_BYTES) fail('tooMuchMemory', span, { max: MAX_MEMORY_BYTES });
    return addr;
  }
  private globalBytes = 0;
  private frameBytes = 0;

  private allocLocal(slots: number, bytes: number, span: Span): number {
    const off = this.nextLocal;
    this.nextLocal += slots;
    this.frameSize = Math.max(this.frameSize, this.nextLocal);
    this.frameBytes += bytes;
    if (this.frameBytes > MAX_MEMORY_BYTES) fail('tooMuchMemory', span, { max: MAX_MEMORY_BYTES });
    return off;
  }

  /** A constant, positive array size, or an error at its expression. */
  private arraySizeOf(size: Expr): number {
    const c = this.constEval(size);
    if (c === null) {
      this.typeOf(size);
      fail('notConstant', size.span);
    }
    if (!isInteger(c.type)) fail('typeMismatch', size.span, { expected: 'int', found: 'float' });
    if (c.value <= 0 || c.value > MAX_ARRAY_LENGTH) fail('arraySize', size.span, { size: c.value });
    return c.value;
  }

  /** A two-dimensional array's row length, or undefined for one dimension. */
  private arrayCols(d: VarDecl['declarators'][number]): number | undefined {
    return d.arrayCols === undefined ? undefined : this.arraySizeOf(d.arrayCols);
  }

  private arrayLength(d: VarDecl['declarators'][number]): number {
    const cols = this.arrayCols(d);
    if (cols !== undefined) {
      // A key map: rows of `cols`, given row by row or as one flat list.
      const given = d.initRows?.length ?? Math.ceil((d.initList?.length ?? 0) / cols);
      const rows =
        d.arraySize === null || d.arraySize === undefined ? given : this.arraySizeOf(d.arraySize);
      if (rows === 0) fail('arraySize', d.span, { size: '[]' });
      if (rows * cols > MAX_ARRAY_LENGTH) fail('arraySize', d.span, { size: rows * cols });
      const tooMany = (expected: number, found: number) =>
        fail('tooManyInitialisers', d.initSpan ?? d.span, { expected, found });
      if (d.initRows !== undefined) {
        if (d.initRows.length > rows) tooMany(rows, d.initRows.length);
        for (const row of d.initRows) if (row.length > cols) tooMany(cols, row.length);
      }
      if (d.initList !== undefined && d.initList.length > rows * cols)
        tooMany(rows * cols, d.initList.length);
      return rows * cols;
    }
    if (d.arraySize === null || d.arraySize === undefined) {
      if (d.initList === undefined) fail('arraySize', d.span, { size: '[]' });
      if (d.initList.length === 0) fail('arraySize', d.span, { size: 0 });
      return d.initList.length;
    }
    const length = this.arraySizeOf(d.arraySize);
    if (d.initList !== undefined && d.initList.length > length) {
      fail('tooManyInitialisers', d.initSpan ?? d.span, {
        expected: length,
        found: d.initList.length,
      });
    }
    return length;
  }

  /** An array's initialisers with the element each one fills (row by row for two dimensions). */
  private arrayInits(d: VarDecl['declarators'][number]): [number, Expr][] {
    if (d.initRows !== undefined) {
      const cols = this.arrayCols(d) ?? 1;
      return d.initRows.flatMap((row, r) => row.map((e, c): [number, Expr] => [r * cols + c, e]));
    }
    return (d.initList ?? []).map((e, i): [number, Expr] => [i, e]);
  }

  /** Globals and `static` locals: initialised once, before `setup()`. */
  private globalVar(decl: VarDecl, staticLocal = false): void {
    if (decl.spec.className !== undefined) return this.objectVar(decl, true);
    const t = decl.spec.type as Scalar;
    for (const d of decl.declarators) {
      if (d.arraySize !== undefined) {
        const length = this.arrayLength(d);
        const addr = this.allocGlobal(length, length * SIZE_OF[t], d.span);
        if (d.init !== undefined) {
          fail('typeMismatch', d.init.span, { expected: `${TYPE_NAME[t]}[]`, found: 'value' });
        }
        for (const [i, e] of this.arrayInits(d))
          this.initGlobal(addr + i, t, e, decl.span.line, staticLocal);
        const cols = this.arrayCols(d);
        this.declare(d.name, d.span, {
          kind: 'array',
          elem: t,
          length,
          global: true,
          param: false,
          addr,
          isConst: decl.spec.isConst,
          ...(cols !== undefined && { cols }),
        });
      } else {
        if (d.initList !== undefined) {
          fail('syntax', d.initSpan ?? d.span, { expected: '<expression>', found: '{' });
        }
        const addr = this.allocGlobal(1, SIZE_OF[t], d.span);
        let constValue: number | undefined = 0;
        if (d.init !== undefined) {
          constValue = this.initGlobal(addr, t, d.init, decl.span.line, staticLocal);
        }
        this.declare(d.name, d.span, {
          kind: 'var',
          type: t,
          global: true,
          addr,
          isConst: decl.spec.isConst,
          constValue: decl.spec.isConst ? constValue : undefined,
          ...(decl.spec.valueClass !== undefined && { valueClass: decl.spec.valueClass }),
        });
      }
    }
  }

  /** Emits a global's initialiser into the driver; returns its value if it is constant. */
  private initGlobal(
    addr: number,
    t: Scalar,
    e: Expr,
    line: number,
    mustBeConstant: boolean,
  ): number | undefined {
    const c = this.constEval(e);
    if (c !== null) {
      const v = convert(t, c.value);
      if (v !== 0) {
        this.driver.push(v);
        this.driver.emit(op.STOREGP, addr);
      }
      return v;
    }
    if (mustBeConstant) {
      this.typeOf(e);
      fail('notConstant', e.span);
    }
    const saved = this.b;
    this.b = this.driver;
    try {
      this.b.emit(op.STMT, line);
      this.compileAs(e, t);
      this.b.emit(op.STOREGP, addr);
    } finally {
      this.b = saved;
    }
    return undefined;
  }

  private localVar(decl: VarDecl): void {
    if (decl.spec.className !== undefined) return this.objectVar(decl, false);
    if (decl.spec.isStatic) {
      // A static local keeps its value between calls: it is a global only this block can see.
      this.globalVar(decl, true);
      return;
    }
    const t = decl.spec.type as Scalar;
    this.b.emit(op.STMT, decl.span.line);
    for (const d of decl.declarators) {
      if (d.arraySize !== undefined) {
        const length = this.arrayLength(d);
        const off = this.allocLocal(length, length * SIZE_OF[t], d.span);
        if (d.init !== undefined) {
          fail('typeMismatch', d.init.span, { expected: `${TYPE_NAME[t]}[]`, found: 'value' });
        }
        this.b.emit(op.ZEROL, off, length);
        for (const [i, e] of this.arrayInits(d)) {
          this.compileAs(e, t);
          this.b.emit(op.STORELP, off + i);
        }
        const cols = this.arrayCols(d);
        this.declare(d.name, d.span, {
          kind: 'array',
          elem: t,
          length,
          global: false,
          param: false,
          addr: off,
          isConst: decl.spec.isConst,
          ...(cols !== undefined && { cols }),
        });
      } else {
        if (d.initList !== undefined) {
          fail('syntax', d.initSpan ?? d.span, { expected: '<expression>', found: '{' });
        }
        const off = this.allocLocal(1, SIZE_OF[t], d.span);
        let constValue: number | undefined = 0;
        if (d.init !== undefined) {
          const c = this.constEval(d.init);
          constValue = c === null ? undefined : convert(t, c.value);
          this.compileAs(d.init, t);
        } else {
          this.b.emit(op.PUSH, 0);
        }
        this.b.emit(op.STORELP, off);
        this.declare(d.name, d.span, {
          kind: 'var',
          type: t,
          global: false,
          addr: off,
          isConst: decl.spec.isConst,
          constValue: decl.spec.isConst ? constValue : undefined,
          ...(decl.spec.valueClass !== undefined && { valueClass: decl.spec.valueClass }),
        });
      }
    }
  }

  private compileFunction(d: FunctionDecl): void {
    const sym = this.globals.get(d.name);
    if (sym?.kind !== 'function' || sym.fn.body !== d) return;
    const fn = sym.fn;
    this.fn = fn;
    this.b = new Builder(this.constants);
    this.nextLocal = 0;
    this.frameSize = 0;
    this.frameBytes = 0;
    this.loops = [];
    this.scopes = [new Map()];
    try {
      for (const p of d.params) {
        if (p.isArray) {
          const off = this.allocLocal(2, 2, p.span);
          if (p.name !== '') {
            this.declare(p.name, p.span, {
              kind: 'array',
              elem: p.type,
              length: -1,
              global: false,
              param: true,
              addr: off,
              isConst: p.isConst,
            });
          }
        } else {
          const off = this.allocLocal(1, SIZE_OF[p.type], p.span);
          if (p.name !== '') {
            this.declare(p.name, p.span, {
              kind: 'var',
              type: p.type,
              global: false,
              addr: off,
              isConst: p.isConst,
              constValue: undefined,
              ...(p.valueClass !== undefined && { valueClass: p.valueClass }),
            });
          }
        }
      }
      const paramSlots = this.nextLocal;
      this.blockBody((d.body as Block).body);
      if (d.returnType === 'void') this.b.emit(op.RETV);
      else this.b.emit(op.PUSH, 0, op.RET);
      fn.compiled = this.b.finish(d.name, paramSlots, this.frameSize);
    } finally {
      this.fn = null;
      this.scopes = [];
      this.b = this.driver;
    }
  }

  // ---- Statements ------------------------------------------------------

  private blockBody(body: readonly Stmt[]): void {
    const savedLocal = this.nextLocal;
    this.scopes.push(new Map());
    for (const s of body) this.statement(s);
    this.scopes.pop();
    this.nextLocal = savedLocal;
  }

  private statement(s: Stmt): void {
    if (this.errors.length >= MAX_ERRORS) return;
    this.guard(() => this.statementInner(s));
  }

  private condition(e: Expr): void {
    this.compileValue(e);
  }

  private statementInner(s: Stmt): void {
    const b = this.b;
    switch (s.kind) {
      case 'block':
        this.blockBody(s.body);
        return;
      case 'empty':
        return;
      case 'var':
        this.localVar(s);
        return;
      case 'expr':
        b.emit(op.STMT, s.span.line);
        this.discard(s.expr);
        return;
      case 'if': {
        b.emit(op.STMT, s.span.line);
        this.condition(s.test);
        const otherwise = new Label();
        b.jump(op.JZ, otherwise);
        this.scoped(s.then);
        if (s.otherwise === null) {
          b.place(otherwise);
        } else {
          const end = new Label();
          b.jump(op.JMP, end);
          b.place(otherwise);
          this.scoped(s.otherwise);
          b.place(end);
        }
        return;
      }
      case 'while': {
        const top = new Label();
        const end = new Label();
        b.place(top);
        b.emit(op.STMT, s.span.line);
        this.condition(s.test);
        b.jump(op.JZ, end);
        this.loop({ breakTo: end, continueTo: top }, s.body);
        b.jump(op.JMP, top);
        b.place(end);
        return;
      }
      case 'doWhile': {
        const top = new Label();
        const next = new Label();
        const end = new Label();
        b.place(top);
        b.emit(op.STMT, s.span.line);
        this.loop({ breakTo: end, continueTo: next }, s.body);
        b.place(next);
        this.condition(s.test);
        b.jump(op.JNZ, top);
        b.place(end);
        return;
      }
      case 'for': {
        const savedLocal = this.nextLocal;
        this.scopes.push(new Map());
        if (s.init !== null) this.statementInner(s.init);
        const top = new Label();
        const next = new Label();
        const end = new Label();
        b.place(top);
        b.emit(op.STMT, s.span.line);
        if (s.test !== null) {
          this.condition(s.test);
          b.jump(op.JZ, end);
        }
        this.loop({ breakTo: end, continueTo: next }, s.body);
        b.place(next);
        if (s.update !== null) this.discard(s.update);
        b.jump(op.JMP, top);
        b.place(end);
        this.scopes.pop();
        this.nextLocal = savedLocal;
        return;
      }
      case 'switch':
        this.switchStatement(s);
        return;
      case 'case':
      case 'default':
        return fail('caseOutsideSwitch', s.span);
      case 'break': {
        const target = this.loops.at(-1);
        if (target === undefined) fail('breakOutsideLoop', s.span);
        b.emit(op.STMT, s.span.line);
        b.jump(op.JMP, target.breakTo);
        return;
      }
      case 'continue': {
        const target = this.loops.findLast((l) => l.continueTo !== null)?.continueTo;
        if (target === undefined || target === null) fail('continueOutsideLoop', s.span);
        b.emit(op.STMT, s.span.line);
        b.jump(op.JMP, target);
        return;
      }
      case 'return': {
        const f = this.fn?.decl;
        if (f === undefined) return;
        b.emit(op.STMT, s.span.line);
        if (s.value !== null) {
          if (f.returnType === 'void') fail('returnValue', s.span, { name: f.name });
          this.compileAs(s.value, f.returnType);
          b.emit(op.RET);
        } else {
          if (f.returnType !== 'void') fail('missingReturnValue', s.span, { name: f.name });
          b.emit(op.RETV);
        }
        return;
      }
    }
  }

  /** A statement in its own scope (the body of an if or loop). */
  private scoped(s: Stmt): void {
    if (s.kind === 'var') {
      const savedLocal = this.nextLocal;
      this.scopes.push(new Map());
      this.statement(s);
      this.scopes.pop();
      this.nextLocal = savedLocal;
    } else {
      this.statement(s);
    }
  }

  private loop(target: LoopTarget, body: Stmt): void {
    this.loops.push(target);
    try {
      this.scoped(body);
    } finally {
      this.loops.pop();
    }
  }

  private switchStatement(s: Extract<Stmt, { kind: 'switch' }>): void {
    const b = this.b;
    b.emit(op.STMT, s.span.line);
    const t = this.compileValue(s.test);
    if (!isInteger(t)) fail('typeMismatch', s.test.span, { expected: 'int', found: TYPE_NAME[t] });
    const pt = promote(this.num(t, s.test.span));
    this.conv(t, pt);
    const labels = new Map<Stmt, Label>();
    const seen = new Set<number>();
    let defaultLabel: Label | null = null;
    for (const c of s.body) {
      if (c.kind === 'case') {
        const v = this.constEval(c.test);
        if (v === null) {
          this.typeOf(c.test);
          fail('notConstant', c.test.span);
        }
        if (!isInteger(v.type))
          fail('typeMismatch', c.test.span, { expected: 'int', found: 'float' });
        const value = convert(pt, v.value);
        if (seen.has(value)) fail('duplicateCase', c.span, { value });
        seen.add(value);
        const l = new Label();
        labels.set(c, l);
        b.jump(op.CASE, l, b.constant(value));
      } else if (c.kind === 'default') {
        if (defaultLabel !== null) fail('duplicateCase', c.span, { value: 'default' });
        defaultLabel = new Label();
        labels.set(c, defaultLabel);
      }
    }
    const end = new Label();
    b.emit(op.POP);
    b.jump(op.JMP, defaultLabel ?? end);
    this.loops.push({ breakTo: end, continueTo: null });
    const savedLocal = this.nextLocal;
    this.scopes.push(new Map());
    try {
      for (const c of s.body) {
        const l = labels.get(c);
        if (l !== undefined) b.place(l);
        else this.statement(c);
      }
    } finally {
      this.scopes.pop();
      this.nextLocal = savedLocal;
      this.loops.pop();
    }
    b.place(end);
  }

  // ---- Expressions -----------------------------------------------------

  /** The type of an expression, found by compiling it into a scratch buffer (cached). */
  private typeOf(e: Expr): ValueType {
    const cached = this.typeCache.get(e);
    if (cached !== undefined) return cached;
    const saved = this.b;
    this.b = new Builder(this.constants);
    try {
      return this.expr(e);
    } finally {
      this.b = saved;
    }
  }

  private conv(from: Scalar, to: Scalar): void {
    if (!fitsIn(from, to)) this.b.emit(cvOp(to));
  }

  /** Compiles a value, failing if it is void. */
  private compileValue(e: Expr): Scalar {
    const t = this.expr(e);
    if (t === 'void') fail('typeMismatch', e.span, { found: 'void' });
    return t;
  }

  private compileAs(e: Expr, to: Scalar): void {
    const from = this.compileValue(e);
    // A String is never changed to a number or back without asking (`String(x)`, `s.toInt()`).
    if ((from === 'String') !== (to === 'String')) {
      fail('typeMismatch', e.span, { expected: TYPE_NAME[to], found: TYPE_NAME[from] });
    }
    this.conv(from, to);
  }

  /** Compiles an expression whose value is not used. */
  private discard(e: Expr): void {
    if (e.kind === 'assign') {
      this.assign(e, false);
    } else if (e.kind === 'update') {
      this.update(e, 0);
    } else if (e.kind === 'comma') {
      this.discard(e.left);
      this.discard(e.right);
    } else if (this.expr(e) !== 'void') {
      this.b.emit(op.POP);
    }
  }

  private expr(e: Expr): ValueType {
    const c = this.constEval(e);
    let t: ValueType;
    if (c !== null) {
      this.b.push(c.value);
      t = c.type;
    } else {
      t = this.exprInner(e);
    }
    this.typeCache.set(e, t);
    return t;
  }

  private exprInner(e: Expr): ValueType {
    const b = this.b;
    switch (e.kind) {
      case 'number':
        b.push(e.value);
        return e.type;
      case 'string':
        b.emit(op.SLIT, this.string(e.value));
        return 'String';
      case 'name': {
        // `&x` is only a library method's out-parameter (#237) or object argument (`&Serial`, #234).
        if (e.ref) return unsupported('pointer', e.span);
        const s = this.lookup(e.name);
        if (s === undefined) {
          if (this.serialPort(e.name) >= 0) {
            b.emit(op.PUSH, 1);
            return 'bool';
          }
          // `__DATE__` and `__TIME__`: when the Program was built, which is when the Run started.
          if (BUILD_STRINGS.has(e.name))
            return this.emitHostCall(e.name, -1, 0, 'String', { strings: [], arrays: [] });
          return this.unknown(e.name, e.span);
        }
        if (s.kind === 'function') return fail('typeMismatch', e.span, { found: 'function' });
        if (s.kind === 'object') {
          // `if (file)` (#248): an object of a `truthy` class reads as true while it is usable.
          if (LIBRARY_CLASSES[s.className]?.truthy)
            return this.emitHostCall(`${s.className}.bool`, s.id, 0, 'bool', {
              strings: [],
              arrays: [],
            });
          return fail('typeMismatch', e.span, { found: s.className });
        }
        if (s.kind === 'array') {
          return fail('typeMismatch', e.span, { found: `${TYPE_NAME[s.elem]}[]` });
        }
        b.emit(s.global ? op.LOADG : op.LOADL, s.addr);
        return s.type;
      }
      case 'member':
        return this.member(e);
      case 'index': {
        const indexed = this.libraryIndexed(e);
        if (indexed !== null) {
          this.compileAs(e.index, 'int');
          return this.emitHostCall(indexed.name, indexed.object, 1, indexed.type, {
            strings: [],
            arrays: [],
          });
        }
        const t = this.address(e);
        b.emit(op.LOADA);
        return t.type;
      }
      case 'call':
        return this.call(e);
      case 'unary': {
        const t = this.num(this.compileValue(e.operand), e.operand.span);
        if (e.op === '!') {
          b.emit(op.NOT);
          return 'int';
        }
        const p = promote(t);
        this.conv(t, p);
        if (e.op === '+') return p;
        if (e.op === '~') {
          if (p === 'float')
            fail('typeMismatch', e.operand.span, { expected: 'int', found: 'float' });
          b.emit(op.BNOT);
        } else {
          b.emit(op.NEG);
        }
        if (p !== 'int' && p !== 'long') b.emit(cvOp(p));
        else if (e.op === '-') b.emit(cvOp(p));
        return p;
      }
      case 'update':
        return this.update(e, e.prefix ? 1 : 2);
      case 'binary':
        return this.binary(e.op, e.left, e.right, e.span);
      case 'assign':
        return this.assign(e, true);
      case 'conditional': {
        this.compileValue(e.test);
        const a = this.typeOf(e.then);
        const c = this.typeOf(e.otherwise);
        let t: ValueType;
        if (a === 'void' || c === 'void') {
          if (a !== c) {
            fail('typeMismatch', e.span, { expected: TYPE_NAME[a], found: TYPE_NAME[c] });
          }
          t = 'void';
        } else {
          t = a === c ? a : common(this.num(a, e.then.span), this.num(c, e.otherwise.span));
        }
        const otherwise = new Label();
        const end = new Label();
        b.jump(op.JZ, otherwise);
        if (t === 'void') this.expr(e.then);
        else this.compileAs(e.then, t);
        b.jump(op.JMP, end);
        b.place(otherwise);
        if (t === 'void') this.expr(e.otherwise);
        else this.compileAs(e.otherwise, t);
        b.place(end);
        return t;
      }
      case 'cast': {
        if (e.type === 'String') {
          // `(String)x` is `String(x)`.
          this.toText(e.operand);
          return 'String';
        }
        const t = this.num(this.compileValue(e.operand), e.operand.span);
        this.conv(t, e.type);
        return e.type;
      }
      case 'sizeofType':
      case 'sizeofExpr':
        // Handled by constEval unless the operand has an error, which this reports.
        if (e.kind === 'sizeofExpr') this.typeOf(e.operand);
        return fail('notConstant', e.span);
      case 'comma':
        this.discard(e.left);
        return this.expr(e.right);
    }
  }

  private binary(o: BinaryOp, left: Expr, right: Expr, span: Span): ValueType {
    const b = this.b;
    if (o === '&&' || o === '||') {
      this.num(this.compileValue(left), left.span);
      b.emit(op.CV_BOOL);
      const end = new Label();
      b.jump(o === '&&' ? op.JZK : op.JNZK, end);
      this.num(this.compileValue(right), right.span);
      b.emit(op.CV_BOOL);
      b.place(end);
      return 'int';
    }
    if (this.typeOf(left) === 'String' || this.typeOf(right) === 'String') {
      return this.stringBinary(o, left, right, span);
    }
    const lt = this.num(this.compileValue(left), left.span);
    const rt0 = this.typeOf(right);
    if (rt0 === 'void') fail('typeMismatch', right.span, { found: 'void' });
    const rt = this.num(rt0, right.span);
    if (o === '<<' || o === '>>') {
      const p = promote(lt);
      if (p === 'float' || rt === 'float') {
        fail('typeMismatch', p === 'float' ? left.span : right.span, {
          expected: 'int',
          found: 'float',
        });
      }
      this.conv(lt, p);
      this.compileValue(right);
      const width = p === 'int' || p === 'uint' ? 16 : 32;
      if (o === '<<') {
        b.emit(op.SHL, width, cvOp(p));
      } else {
        b.emit(op.SHR, width, p === 'int' || p === 'long' ? 1 : 0);
      }
      return p;
    }
    const t = common(lt, rt);
    this.conv(lt, t);
    this.compileAs(right, t);
    this.arith(o, t, span);
    return o === '==' || o === '!=' || o === '<' || o === '>' || o === '<=' || o === '>='
      ? 'int'
      : t;
  }

  /** Emits `a o b` for two values already converted to `t`. */
  private arith(o: BinaryOp | '<<' | '>>', t: Arith, span: Span): void {
    const b = this.b;
    const wrap = (): void => b.emit(cvOp(t));
    const intOnly = (): void => {
      if (t === 'float') fail('typeMismatch', span, { expected: 'int', found: 'float' });
    };
    switch (o) {
      case '+':
        b.emit(op.ADD);
        return wrap();
      case '-':
        b.emit(op.SUB);
        return wrap();
      case '*':
        if (t === 'long' || t === 'ulong') {
          b.emit(op.MULL);
          if (t === 'ulong') wrap();
          return;
        }
        b.emit(op.MUL);
        return wrap();
      case '/':
        if (t === 'float') {
          b.emit(op.FDIV);
          return wrap();
        }
        b.emit(op.DIV);
        if (t === 'int' || t === 'long') wrap();
        return;
      case '%':
        intOnly();
        b.emit(op.MOD);
        return;
      case '&':
      case '|':
      case '^':
        intOnly();
        b.emit(o === '&' ? op.BAND : o === '|' ? op.BOR : op.BXOR);
        if (t === 'ulong') wrap();
        return;
      case '<<':
      case '>>': {
        intOnly();
        const width = t === 'int' || t === 'uint' ? 16 : 32;
        if (o === '<<') b.emit(op.SHL, width, cvOp(t));
        else b.emit(op.SHR, width, t === 'int' || t === 'long' ? 1 : 0);
        return;
      }
      case '==':
        b.emit(op.EQ);
        return;
      case '!=':
        b.emit(op.NE);
        return;
      case '<':
        b.emit(op.LT);
        return;
      case '>':
        b.emit(op.GT);
        return;
      case '<=':
        b.emit(op.LE);
        return;
      case '>=':
        b.emit(op.GE);
        return;
      case '&&':
      case '||':
        return;
    }
  }

  /** The symbol an assignment target names, checking it can be changed. */
  private target(e: Expr): { type: Scalar; sym: VarSym | null } {
    if (e.kind === 'name') {
      const s = this.lookup(e.name);
      if (s === undefined) this.unknown(e.name, e.span);
      if (s.kind !== 'var' || s.isConst) fail('notAssignable', e.span, { name: e.name });
      return { type: s.type, sym: s };
    }
    if (e.kind === 'index') {
      return { type: this.address(e, true).type, sym: null };
    }
    if (e.kind === 'member') this.member(e);
    return fail('notAssignable', e.span);
  }

  /** Pushes the address of an array element; returns the element type. */
  private address(e: Extract<Expr, { kind: 'index' }>, forWrite = false): { type: Scalar } {
    // `keys[r][c]`: element r × cols + c of a two-dimensional array.
    const row = e.array.kind === 'index' ? e.array : null;
    const named = row ? row.array : e.array;
    if (named.kind !== 'name') return fail('notAnArray', named.span, { name: '' });
    const name = named.name;
    const s = this.lookup(name);
    if (s === undefined) return this.unknown(name, named.span);
    if (s.kind !== 'array') return fail('notAnArray', named.span, { name });
    // One index into a 2-D array (a whole row), or two into a 1-D one.
    if ((row !== null) !== (s.cols !== undefined)) unsupported('multiArray', e.span);
    if (forWrite && s.isConst) fail('notAssignable', e.span, { name });
    const index = (x: Expr) => {
      const it = this.compileValue(x);
      if (!isInteger(it)) fail('typeMismatch', x.span, { expected: 'int', found: 'float' });
    };
    if (row !== null) {
      index(row.index);
      this.b.emit(op.PUSH, s.cols!, op.MUL);
      index(e.index);
      this.b.emit(op.ADD);
    } else {
      index(e.index);
    }
    if (s.param) this.b.emit(op.IDXP, s.addr);
    else this.b.emit(s.global ? op.IDXG : op.IDXL, s.addr, s.length);
    return { type: s.elem };
  }

  private assign(e: Extract<Expr, { kind: 'assign' }>, keep: boolean): ValueType {
    const b = this.b;
    const object = e.target.kind === 'name' ? this.lookup(e.target.name) : undefined;
    if (object?.kind === 'object' && e.op === '=' && e.value.kind === 'call') {
      // `f = SD.open(…)` (#248): the object is set by the host; the assignment has no value.
      if (keep) fail('typeMismatch', e.span, { found: object.className });
      this.objectFrom(object, e.value);
      return 'void';
    }
    const indexed = e.target.kind === 'index' ? this.libraryIndexed(e.target) : null;
    if (indexed !== null && e.target.kind === 'index') {
      // `key.keyByte[i] = 0xFF` (#241): a library object's array, written through the host.
      if (!indexed.writable || e.op !== '=') return fail('notAssignable', e.target.span);
      this.compileAs(e.target.index, 'int');
      this.compileAs(e.value, indexed.type as Scalar);
      this.emitHostCall(`${indexed.name}=`, indexed.object, 2, indexed.type, {
        strings: [],
        arrays: [],
      });
      if (!keep) b.emit(op.POP);
      return keep ? indexed.type : 'void';
    }
    if (e.target.kind === 'name') {
      const { type, sym } = this.target(e.target);
      if (sym === null) return type;
      if (e.op === '=') {
        this.compileAs(e.value, type);
      } else {
        b.emit(sym.global ? op.LOADG : op.LOADL, sym.addr);
        this.compound(e.op, type, e.value, e.span);
      }
      if (sym.global) b.emit(keep ? op.STOREG : op.STOREGP, sym.addr);
      else b.emit(keep ? op.STOREL : op.STORELP, sym.addr);
      return type;
    }
    const { type } = this.target(e.target);
    if (e.op === '=') {
      this.compileAs(e.value, type);
    } else {
      b.emit(op.DUP, op.LOADA);
      this.compound(e.op, type, e.value, e.span);
    }
    b.emit(keep ? op.STOREA : op.STOREAP);
    return type;
  }

  /** With the target's value on the stack, computes `target op= value` converted back to `type`. */
  private compound(o: AssignOp, target: Scalar, value: Expr, span: Span): void {
    const binop = o.slice(0, -1) as BinaryOp;
    const vt0 = this.typeOf(value);
    if (vt0 === 'void') fail('typeMismatch', value.span, { found: 'void' });
    if (target === 'String') {
      // `text += x` adds x's text, as `String(x)` writes it (a char adds its letter).
      if (binop !== '+') fail('typeMismatch', span, { expected: 'int', found: 'String' });
      this.toText(value);
      this.b.emit(op.STRCAT);
      return;
    }
    const type = target;
    const vt = this.num(vt0, value.span);
    if (binop === '<<' || binop === '>>') {
      const p = promote(type);
      if (p === 'float' || vt === 'float')
        fail('typeMismatch', span, { expected: 'int', found: 'float' });
      this.conv(type, p);
      this.compileValue(value);
      this.arith(binop, p, span);
      this.conv(p, type);
      return;
    }
    const t = common(type, vt);
    this.conv(type, t);
    this.compileAs(value, t);
    this.arith(binop, t, span);
    this.conv(t, type);
  }

  /** ++ and --. mode: 0 discard, 1 push the new value, 2 push the old value. */
  private update(e: Extract<Expr, { kind: 'update' }>, mode: number): ValueType {
    const { type, sym } = this.target(e.target);
    if (type === 'String') fail('typeMismatch', e.span, { expected: 'int', found: 'String' });
    const delta = e.op === '++' ? 1 : -1;
    const k = SCALAR_CODE[type];
    if (sym === null) this.b.emit(op.INCA, delta, k, mode);
    else this.b.emit(sym.global ? op.INCG : op.INCL, sym.addr, delta, k, mode);
    return mode === 0 ? 'void' : type;
  }

  private member(e: Extract<Expr, { kind: 'member' }>): ValueType {
    const property = this.libraryProperty(e);
    if (property !== null) return property;
    if (e.value !== undefined) {
      if (this.typeOf(e.value) === 'String')
        return fail('typeMismatch', e.span, { found: 'function' });
      return unsupported('struct', e.span);
    }
    const s = this.lookup(e.object);
    if (s?.kind === 'object' || (s?.kind === 'var' && s.type === 'String')) {
      return fail('typeMismatch', e.span, { found: 'function' });
    }
    if (this.serialPort(e.object) < 0) {
      if (s === undefined) this.unknown(e.object, e.span);
      return unsupported('struct', e.span);
    }
    return fail('typeMismatch', e.span, { found: 'function' });
  }

  /**
   * A library object's field, read through the host (#234):
   * `IrReceiver.decodedIRData.command`, or null when `e` isn't one.
   */
  private libraryProperty(e: Extract<Expr, { kind: 'member' }>): ValueType | null {
    let object = e.object;
    let path = e.property;
    if (e.value !== undefined) {
      if (e.value.kind !== 'member' || e.value.value !== undefined) return null;
      object = e.value.object;
      path = `${e.value.property}.${e.property}`;
    }
    const sym = this.lookup(object);
    if (sym?.kind !== 'object') return null;
    const type = LIBRARY_CLASSES[sym.className]?.properties?.[path];
    if (type === undefined) return null;
    return this.emitHostCall(`${sym.className}.${path}`, sym.id, 0, type, {
      strings: [],
      arrays: [],
    });
  }

  /**
   * A library object's array field (#241), or null: `mfrc522.uid.uidByte[i]`
   * reaches the host as `MFRC522.uid.uidByte[]` with the index, and a write
   * (`key.keyByte[i] = v`) as `…[]=` with the index and the value.
   */
  private libraryIndexed(
    e: Extract<Expr, { kind: 'index' }>,
  ): { name: string; object: number; type: Scalar; writable: boolean } | null {
    const m = e.array;
    if (m.kind !== 'member') return null;
    let object = m.object;
    let path = m.property;
    if (m.value !== undefined) {
      if (m.value.kind !== 'member' || m.value.value !== undefined) return null;
      object = m.value.object;
      path = `${m.value.property}.${m.property}`;
    }
    const sym = this.lookup(object);
    if (sym?.kind !== 'object') return null;
    const field = LIBRARY_CLASSES[sym.className]?.indexed?.[path];
    if (field === undefined) return null;
    return {
      name: `${sym.className}.${path}[]`,
      object: sym.id,
      type: field.type,
      writable: field.writable === true,
    };
  }

  /** `now.hour()` on a library value (`DateTime now`, #241): the value is the host call's first argument. */
  private valueMethod(
    e: Extract<Expr, { kind: 'call' }>,
    callee: Extract<Expr, { kind: 'member' }>,
    sym: VarSym & { valueClass: string },
  ): ValueType {
    const shown = `${callee.object}.${callee.property}`;
    const methods = LIBRARY_VALUE_CLASSES[sym.valueClass] ?? {};
    const sig = Object.hasOwn(methods, callee.property) ? methods[callee.property] : undefined;
    if (sig === undefined) return fail('unknownName', callee.span, { name: shown });
    this.args(shown, e.span, e.args, [sig.min ?? sig.args.length, sig.args.length]);
    this.b.emit(sym.global ? op.LOADG : op.LOADL, sym.addr);
    const kinds = this.callArgs(e.args, sig.args);
    return this.emitHostCall(
      `${sym.valueClass}.${callee.property}`,
      -1,
      e.args.length + 1,
      sig.returns,
      {
        strings: kinds.strings.map((i) => i + 1),
        arrays: kinds.arrays.map((a) => ({ ...a, at: a.at + 1 })),
      },
    );
  }

  private args(
    name: string,
    span: Span,
    args: readonly Expr[],
    [min, max]: readonly [number, number],
  ): void {
    if (args.length < min || args.length > max) {
      fail('wrongArgumentCount', span, {
        name,
        expected: args.length < min ? min : max,
        found: args.length,
      });
    }
  }

  private call(e: Extract<Expr, { kind: 'call' }>): ValueType {
    const callee = e.callee;
    if (callee.kind === 'member') {
      if (callee.value !== undefined) {
        // `gps.location.lat()` (#241): a library object's field read through the host.
        const property = e.args.length === 0 ? this.libraryProperty(callee) : null;
        if (property !== null) return property;
        if (this.typeOf(callee.value) === 'String') return this.stringMethod(e, callee, null);
        return this.member(callee);
      }
      const obj = this.lookup(callee.object);
      if (obj?.kind === 'object') return this.methodCall(e, callee, obj);
      if (obj?.kind === 'var' && obj.valueClass !== undefined)
        return this.valueMethod(e, callee, obj as VarSym & { valueClass: string });
      if (obj?.kind === 'var' && obj.type === 'String') return this.stringMethod(e, callee, obj);
      return this.serialCall(e, callee);
    }
    if (callee.kind !== 'name') return fail('notAFunction', callee.span, { name: '' });
    const name = callee.name;
    const s = this.lookup(name);
    if (s === undefined) {
      if (has(FUNCTIONS, name)) return this.builtin(name, e);
      // A plain function from an included header (`checkForBeat`, #240), carried out by the host.
      const fn = libraryFunction(this.included, name, e.args.length);
      if (fn !== undefined) {
        this.args(name, e.span, e.args, [fn.sig.min ?? fn.sig.args.length, fn.sig.args.length]);
        const strings = this.callArgs(e.args, fn.sig.args);
        return this.emitHostCall(
          `${fn.header}.${name}`,
          -1,
          e.args.length,
          fn.sig.returns,
          strings,
        );
      }
      return this.unknown(name, callee.span);
    }
    if (s.kind !== 'function') return fail('notAFunction', callee.span, { name });
    const fn = s.fn;
    const params = fn.decl.params;
    this.args(name, e.span, e.args, [params.length, params.length]);
    params.forEach((p, i) => {
      const a = e.args[i] as Expr;
      if (!p.isArray) {
        this.compileAs(a, p.type);
        return;
      }
      const expected = `${TYPE_NAME[p.type]}[]`;
      const arr = a.kind === 'name' ? this.lookup(a.name) : undefined;
      if (a.kind === 'name' && arr === undefined) this.unknown(a.name, a.span);
      if (arr?.kind !== 'array' || arr.elem !== p.type || arr.cols !== undefined) {
        const found =
          arr?.kind === 'array'
            ? `${TYPE_NAME[arr.elem]}[]${arr.cols !== undefined ? '[]' : ''}`
            : TYPE_NAME[this.typeOf(a)];
        fail('typeMismatch', a.span, { expected, found });
      }
      if (arr.isConst && !p.isConst) {
        fail('notAssignable', a.span, { name: a.kind === 'name' ? a.name : '' });
      }
      if (arr.param) this.b.emit(op.LOADL, arr.addr, op.LOADL, arr.addr + 1);
      else if (arr.global) this.b.emit(op.PUSH, arr.addr, op.PUSH, arr.length);
      else this.b.emit(op.LADDR, arr.addr, op.PUSH, arr.length);
    });
    fn.firstCall ??= e.span;
    this.b.emit(op.CALL, fn.index);
    return fn.decl.returnType;
  }

  private serialCall(
    e: Extract<Expr, { kind: 'call' }>,
    callee: Extract<Expr, { kind: 'member' }>,
  ): ValueType {
    const port = this.serialPort(callee.object);
    if (port < 0) return this.member(callee);
    const m = callee.property;
    const name = `${callee.object}.${m}`;
    if (SERIAL_INPUT.has(m)) unsupported('serialInput', callee.span);
    if (m === 'print' || m === 'println') return this.printCall(e, name, m, -1 - port);
    if (m === 'begin') {
      this.args(name, e.span, e.args, SERIAL_METHODS.begin ?? [1, 1]);
      this.compileAs(e.args[0] as Expr, 'ulong');
      this.b.emit(op.SBEGIN, port);
      return 'void';
    }
    const sig = has(SERIAL_HOST, m) ? SERIAL_HOST[m] : undefined;
    if (sig === undefined) return fail('unknownName', callee.span, { name });
    this.args(name, e.span, e.args, [sig.min ?? sig.args.length, sig.args.length]);
    if (m === 'write') {
      // write(byte) sends one byte; write("text") or write(aString) sends its characters.
      const a = e.args[0] as Expr;
      if (this.typeOf(a) === 'String') {
        this.compileAs(a, 'String');
        return this.emitHostCall('Serial.write', port, 1, 'byte', { strings: [0], arrays: [] });
      }
    }
    const kinds = this.callArgs(e.args, sig.args);
    return this.emitHostCall(`Serial.${m}`, port, e.args.length, sig.returns, kinds);
  }

  /** A string literal argument, or `F("…")`. */
  private stringArg(e: Expr): string | null {
    if (e.kind === 'string') return e.value;
    if (
      e.kind === 'call' &&
      e.callee.kind === 'name' &&
      e.callee.name === 'F' &&
      this.lookup('F') === undefined &&
      e.args.length === 1 &&
      e.args[0]?.kind === 'string'
    ) {
      return e.args[0].value;
    }
    return null;
  }

  private string(s: string): number {
    const i = this.strings.indexOf(s);
    if (i >= 0) return i;
    this.strings.push(s);
    return this.strings.length - 1;
  }

  private builtin(name: string, e: Extract<Expr, { kind: 'call' }>): ValueType {
    const b = this.b;
    const a = e.args;
    this.args(name, e.span, a, FUNCTIONS[name] ?? [0, 0]);
    const arg = (i: number, t: Scalar): void => this.compileAs(a[i] as Expr, t);
    const commonOf = (xs: readonly Expr[]): Arith => {
      let t: Arith | null = null;
      for (const x of xs) {
        const x0 = this.typeOf(x);
        if (x0 === 'void') fail('typeMismatch', x.span, { found: 'void' });
        const xt = this.num(x0, x.span);
        t = t === null ? promote(xt) : common(t, xt);
      }
      return t ?? 'int';
    };
    switch (name) {
      case 'pinMode':
        arg(0, 'int');
        arg(1, 'byte');
        b.emit(op.PINMODE);
        return 'void';
      case 'digitalWrite':
        arg(0, 'int');
        arg(1, 'byte');
        b.emit(op.DWRITE);
        return 'void';
      case 'digitalRead':
        arg(0, 'int');
        b.emit(op.DREAD);
        return 'int';
      case 'analogWrite':
        arg(0, 'int');
        arg(1, 'int');
        b.emit(op.AWRITE);
        return 'void';
      case 'analogRead':
        arg(0, 'int');
        b.emit(op.AREAD);
        return 'int';
      case 'delay':
        arg(0, 'ulong');
        b.emit(op.DELAY);
        return 'void';
      case 'delayMicroseconds':
        arg(0, 'uint');
        b.emit(op.DELAYUS);
        return 'void';
      case 'millis':
        b.emit(op.MILLIS);
        return 'ulong';
      case 'micros':
        b.emit(op.MICROS);
        return 'ulong';
      case 'map':
        for (let i = 0; i < 5; i++) arg(i, 'long');
        b.emit(op.MAP);
        return 'long';
      case 'constrain': {
        const t = commonOf(a);
        for (let i = 0; i < 3; i++) arg(i, t);
        b.emit(op.CHARGE, op.CONSTRAIN);
        return t;
      }
      case 'min':
      case 'max': {
        const t = commonOf(a);
        arg(0, t);
        arg(1, t);
        b.emit(op.CHARGE, name === 'min' ? op.MIN : op.MAX);
        return t;
      }
      case 'abs': {
        const t = commonOf(a);
        arg(0, t);
        b.emit(op.CHARGE, op.ABS, cvOp(t));
        return t;
      }
      case 'sq': {
        const t = commonOf(a);
        arg(0, t);
        b.emit(op.CHARGE, op.DUP);
        this.arith('*', t, e.span);
        return t;
      }
      case 'sqrt':
      case 'sin':
      case 'cos':
        arg(0, 'float');
        b.emit(name === 'sqrt' ? op.SQRT : name === 'sin' ? op.SIN : op.COS);
        return 'float';
      case 'pow':
        arg(0, 'float');
        arg(1, 'float');
        b.emit(op.POW);
        return 'float';
      // #239: math.h functions the host works out (MATH_FUNCTIONS in microcontroller.ts).
      case 'tan':
      case 'asin':
      case 'acos':
      case 'atan':
      case 'atan2':
      case 'exp':
      case 'log':
      case 'log10':
      case 'fabs':
      case 'floor':
      case 'ceil':
        for (let i = 0; i < a.length; i++) arg(i, 'float');
        b.emit(op.HOSTCALL, this.hostCall(name, -1, a.length, true), cvOp('float'));
        return 'float';
      case 'round':
        // As Arduino's round() macro: the nearest whole number, halves away from zero, as a long.
        arg(0, 'float');
        b.emit(op.HOSTCALL, this.hostCall('round', -1, 1, true), cvOp('long'));
        return 'long';
      case 'random':
        arg(0, 'long');
        if (a.length === 2) {
          arg(1, 'long');
          b.emit(op.RANDOM2);
        } else {
          b.emit(op.RANDOM1);
        }
        return 'long';
      case 'randomSeed':
        arg(0, 'ulong');
        b.emit(op.RANDSEED);
        return 'void';
      case 'tone':
        // tone(pin, frequency [, duration ms])
        arg(0, 'int');
        arg(1, 'uint');
        if (a.length === 3) arg(2, 'ulong');
        b.emit(op.HOSTCALL, this.hostCall('tone', -1, a.length, false));
        return 'void';
      case 'noTone':
        arg(0, 'int');
        b.emit(op.HOSTCALL, this.hostCall('noTone', -1, 1, false));
        return 'void';
      case 'pulseIn':
        // pulseIn(pin, HIGH or LOW [, timeout µs]): the pulse's length in µs, or 0.
        arg(0, 'int');
        arg(1, 'byte');
        if (a.length === 3) arg(2, 'ulong');
        b.emit(op.HOSTCALL, this.hostCall('pulseIn', -1, a.length, true), op.CV_ULONG);
        return 'ulong';
      case 'shiftOut':
        // shiftOut(dataPin, clockPin, bitOrder, value): eight bits, each clocked on a rising edge (#245).
        arg(0, 'int');
        arg(1, 'int');
        arg(2, 'int');
        arg(3, 'byte');
        b.emit(op.HOSTCALL, this.hostCall('shiftOut', -1, 4, false));
        return 'void';
      case 'shiftIn':
        // shiftIn(dataPin, clockPin, bitOrder): eight bits, each read with the clock high (#245).
        arg(0, 'int');
        arg(1, 'int');
        arg(2, 'int');
        b.emit(op.HOSTCALL, this.hostCall('shiftIn', -1, 3, true), op.CV_BYTE);
        return 'byte';
      case 'attachInterrupt':
        // attachInterrupt(interrupt, handler, mode): the board runs `handler` on the edge (#225).
        arg(0, 'int');
        b.push(this.handlerRef(a[1] as Expr));
        arg(2, 'int');
        b.emit(op.HOSTCALL, this.hostCall('attachInterrupt', -1, 3, false));
        return 'void';
      case 'detachInterrupt':
        arg(0, 'int');
        b.emit(op.HOSTCALL, this.hostCall('detachInterrupt', -1, 1, false));
        return 'void';
      case 'digitalPinToInterrupt':
        arg(0, 'int');
        b.emit(op.HOSTCALL, this.hostCall('digitalPinToInterrupt', -1, 1, true), op.CV_INT);
        return 'int';
      case 'interrupts':
      case 'noInterrupts':
        b.emit(op.IRQ, name === 'interrupts' ? 1 : 0);
        return 'void';
      case 'isnan':
        // Only "not a number" is unequal to itself.
        arg(0, 'float');
        b.emit(op.DUP, op.NE);
        return 'bool';
      case 'F': {
        const text = this.stringArg(e);
        const inner = a[0];
        if (text === null && inner?.kind === 'name' && BUILD_STRINGS.has(inner.name)) {
          return this.compileValue(inner);
        }
        if (text === null) {
          return fail('typeMismatch', (a[0] as Expr).span, { expected: 'String', found: 'value' });
        }
        b.emit(op.SLIT, this.string(text));
        return 'String';
      }
      case 'String': {
        // String(), String(x), String(x, HEX) and String(f, decimals) (ADR-0068).
        if (a.length === 0) {
          b.push(0);
          return 'String';
        }
        if (a.length === 1) {
          this.toText(a[0] as Expr);
          return 'String';
        }
        const t = this.num(this.compileValue(a[0] as Expr), (a[0] as Expr).span);
        arg(1, 'int');
        b.emit(op.TOSTR, t === 'char' ? op.PRINT_SIGNED : printKind(t), 1);
        return 'String';
      }
    }
    return this.unknown(name, e.span);
  }

  /** An interrupt handler named as a value: a `void f()` of the program's, by its index. */
  private handlerRef(e: Expr): number {
    const expected = 'void ()';
    if (e.kind !== 'name')
      fail('typeMismatch', e.span, { expected, found: TYPE_NAME[this.typeOf(e)] });
    const s = this.lookup(e.name);
    if (s === undefined) return this.unknown(e.name, e.span);
    if (s.kind !== 'function') return fail('notAFunction', e.span, { name: e.name });
    const d = s.fn.decl;
    if (d.returnType !== 'void' || d.params.length > 0) {
      const params = d.params.map((p) => TYPE_NAME[p.type] + (p.isArray ? '[]' : '')).join(', ');
      fail('typeMismatch', e.span, { expected, found: `${TYPE_NAME[d.returnType]} (${params})` });
    }
    s.fn.firstCall ??= e.span;
    return s.fn.index;
  }

  // ---- Constant expressions ---------------------------------------------

  /** The value of a constant expression (as C++ would fold it), or null if it isn't one. */
  constEval(e: Expr): Const | null {
    const cached = this.constCache.get(e);
    if (cached !== undefined) return cached;
    const c = this.constEvalInner(e);
    this.constCache.set(e, c);
    return c;
  }

  private constEvalInner(e: Expr): Const | null {
    switch (e.kind) {
      case 'number':
        // Number and character literals are never Strings.
        return { value: e.value, type: e.type as Num };
      case 'name': {
        const s = this.lookup(e.name);
        if (s === undefined) {
          const k = this.constants_[e.name];
          if (k !== undefined && has(this.constants_, e.name)) return k;
          if (BINARY_CONSTANT.test(e.name))
            return { value: parseInt(e.name.slice(1), 2), type: 'int' };
          return null;
        }
        if (s.kind === 'var' && s.constValue !== undefined && isNum(s.type))
          return { value: s.constValue, type: s.type };
        return null;
      }
      case 'unary': {
        const c = this.constEval(e.operand);
        if (c === null) return null;
        if (e.op === '!') return { value: c.value === 0 ? 1 : 0, type: 'int' };
        const p = promote(c.type);
        const v = convert(p, c.value);
        if (e.op === '+') return { value: v, type: p };
        if (e.op === '-') return { value: convert(p, -v), type: p };
        if (p === 'float') return null;
        return { value: convert(p, ~v), type: p };
      }
      case 'binary': {
        const l = this.constEval(e.left);
        if (l === null) return null;
        const r = this.constEval(e.right);
        if (r === null) return null;
        return foldBinary(e.op, l, r);
      }
      case 'conditional': {
        const test = this.constEval(e.test);
        const a = this.constEval(e.then);
        const c = this.constEval(e.otherwise);
        if (test === null || a === null || c === null) return null;
        const t = a.type === c.type ? a.type : common(a.type, c.type);
        return { value: convert(t, test.value !== 0 ? a.value : c.value), type: t };
      }
      case 'cast': {
        const c = this.constEval(e.operand);
        if (c === null || !isNum(e.type)) return null;
        return { value: convert(e.type, c.value), type: e.type };
      }
      case 'sizeofType':
        return { value: SIZE_OF[e.type], type: 'uint' };
      case 'sizeofExpr': {
        const o = e.operand;
        if (o.kind === 'name') {
          const s = this.lookup(o.name);
          if (s?.kind === 'array') {
            // An array parameter is a pointer (2 bytes on the Uno), as in C.
            return { value: s.param ? 2 : s.length * SIZE_OF[s.elem], type: 'uint' };
          }
        }
        // `sizeof(keys[0])`: one row of a two-dimensional array.
        if (o.kind === 'index' && o.array.kind === 'name') {
          const s = this.lookup(o.array.name);
          if (s?.kind === 'array' && s.cols !== undefined)
            return { value: s.cols * SIZE_OF[s.elem], type: 'uint' };
        }
        let t: ValueType;
        try {
          t = this.typeOf(o);
        } catch (err) {
          if (err instanceof CompileError) return null;
          throw err;
        }
        if (t === 'void') return null;
        return { value: SIZE_OF[t], type: 'uint' };
      }
      default:
        return null;
    }
  }
}

/** Folds a binary operator on constants with the same rules as the interpreter. */
function foldBinary(o: BinaryOp, l: Const, r: Const): Const | null {
  if (o === '&&') return { value: l.value !== 0 && r.value !== 0 ? 1 : 0, type: 'int' };
  if (o === '||') return { value: l.value !== 0 || r.value !== 0 ? 1 : 0, type: 'int' };
  if (o === '<<' || o === '>>') {
    const p = promote(l.type);
    if (p === 'float' || r.type === 'float') return null;
    const a = convert(p, l.value);
    const n = convert(promote(r.type), r.value);
    const width = p === 'int' || p === 'uint' ? 16 : 32;
    const signed = p === 'int' || p === 'long';
    let v: number;
    if (o === '<<') v = n < 0 || n >= width ? 0 : convert(p, a << n);
    else if (n < 0 || n >= width) v = signed && a < 0 ? -1 : 0;
    else v = signed ? a >> n : a >>> n;
    return { value: v, type: p };
  }
  const t = common(l.type, r.type);
  const a = convert(t, l.value);
  const b = convert(t, r.value);
  const cmp = (x: boolean): Const => ({ value: x ? 1 : 0, type: 'int' });
  switch (o) {
    case '==':
      return cmp(a === b);
    case '!=':
      return cmp(a !== b);
    case '<':
      return cmp(a < b);
    case '>':
      return cmp(a > b);
    case '<=':
      return cmp(a <= b);
    case '>=':
      return cmp(a >= b);
    case '+':
      return { value: convert(t, a + b), type: t };
    case '-':
      return { value: convert(t, a - b), type: t };
    case '*':
      return {
        value: t === 'long' || t === 'ulong' ? convert(t, Math.imul(a, b)) : convert(t, a * b),
        type: t,
      };
    case '/':
      if (t === 'float') return { value: Math.fround(a / b), type: t };
      if (b === 0) return null;
      return { value: convert(t, Math.trunc(a / b)), type: t };
    case '%':
      if (t === 'float' || b === 0) return null;
      return { value: (a % b) + 0, type: t };
    case '&':
      return t === 'float' ? null : { value: convert(t, a & b), type: t };
    case '|':
      return t === 'float' ? null : { value: convert(t, a | b), type: t };
    case '^':
      return t === 'float' ? null : { value: convert(t, a ^ b), type: t };
  }
}

/**
 * Compiles a program: one text, or the files of a Program (ADR-0083, #255),
 * which are compiled together as one program. Never throws: every problem is
 * returned as a diagnostic (for files, with its file's name and line there).
 */
export function compileProgram(
  source: string | readonly SourceFile[],
  options: CompileOptions = {},
): CompileResult {
  if (typeof source !== 'string') {
    if (source.length === 1) return compileProgram(source[0]!.text, options);
    const result = compileTokens(() => lexProgram(source), options);
    if (result.ok) return result;
    return { ok: false, errors: result.errors.map((d) => placeDiagnostic(d, source)) };
  }
  return compileTokens(() => lex(source), options);
}

function compileTokens(lexed: () => Token[], options: CompileOptions): CompileResult {
  let tokens: Token[];
  try {
    tokens = lexed();
    const program = parse(tokens);
    const eof = tokens.at(-1) as Token;
    const compiler = new Compiler(eof, options);
    const compiled = compiler.run(program);
    if (compiled === null) return { ok: false, errors: compiler.errors };
    return { ok: true, program: compiled };
  } catch (e) {
    if (e instanceof CompileError) return { ok: false, errors: [e.diagnostic] };
    const where = { line: 1, column: 1, endLine: 1, endColumn: 2 };
    if (e instanceof RangeError) {
      return { ok: false, errors: [makeDiagnostic('tooDeep', where, { max: MAX_DEPTH })] };
    }
    return {
      ok: false,
      errors: [makeDiagnostic('syntax', where, { expected: '<program>', found: String(e) })],
    };
  }
}
