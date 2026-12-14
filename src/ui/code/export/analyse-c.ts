import type { BoardIoPin, BoardProfile } from '../../../model';
import {
  compileProgram,
  lex,
  parse,
  SIZE_OF,
  type Expr,
  type Scalar,
  type Stmt,
  type TopLevel,
  type VarDecl,
} from '../../../sim/mcu';
import type { PortabilityNote, ProgramAnalysis } from './types';

/**
 * What a C-subset Program needs from its board, for the exported `.ino` file
 * (#190): the Pins it names, and the lines a real Arduino IDE would reject
 * although the subset accepts them.
 *
 * The differences found (see docs/microcontroller-c-subset.md, "Taking a
 * Program to a real board"):
 * - `reservedName`: a name the subset allows that is a C++ keyword (`and`,
 *   `this`, `new` …) or that the Arduino core already defines (`PI`,
 *   `bitRead`, `B1`, `round`, `CHANGE` …).
 * - `memory`: global variables bigger than the board's RAM (the subset allows
 *   64 KB; an Uno has 2 KB, and the IDE refuses a sketch that doesn't fit).
 * - `caseDeclaration`: a variable given a value directly under a `case` that
 *   a later `case` jumps past (C++: "jump to case label crosses
 *   initialization").
 */

/** Functions whose first argument is a Pin. */
const PIN_FUNCTIONS = new Set([
  'pinMode',
  'digitalWrite',
  'digitalRead',
  'analogRead',
  'analogWrite',
  'tone',
  'noTone',
  'pulseIn',
  'shiftOut',
  'shiftIn',
]);

/** Functions whose second argument is a Pin too (the clock of `shiftOut` and `shiftIn`). */
const TWO_PIN_FUNCTIONS = new Set(['shiftOut', 'shiftIn']);

/** Library methods whose first argument is a Pin (`servo.attach(9)`). */
const PIN_METHODS = new Set(['attach']);

/**
 * Names the subset lets a Program declare that real Arduino code can't use:
 * C++ keywords and alternative operator words, and names the Arduino core
 * (Arduino.h, binary.h, avr-libc's math.h) already defines.
 */
export const ARDUINO_RESERVED_NAMES: ReadonlySet<string> = new Set([
  // C++ keywords the subset doesn't reserve.
  'alignas',
  'alignof',
  'asm',
  'auto',
  'catch',
  'char16_t',
  'char32_t',
  'char8_t',
  'concept',
  'consteval',
  'constexpr',
  'constinit',
  'const_cast',
  'co_await',
  'co_return',
  'co_yield',
  'decltype',
  'dynamic_cast',
  'explicit',
  'export',
  'friend',
  'mutable',
  'namespace',
  'noexcept',
  'nullptr',
  'operator',
  'private',
  'protected',
  'public',
  'reinterpret_cast',
  'requires',
  'static_assert',
  'static_cast',
  'this',
  'thread_local',
  'throw',
  'try',
  'typeid',
  'typename',
  'using',
  'virtual',
  'wchar_t',
  // Alternative operator words.
  'and',
  'and_eq',
  'bitand',
  'bitor',
  'compl',
  'not',
  'not_eq',
  'or',
  'or_eq',
  'xor',
  'xor_eq',
  // Arduino.h constants and macros.
  'HALF_PI',
  'TWO_PI',
  'DEG_TO_RAD',
  'RAD_TO_DEG',
  'EULER',
  'SERIAL',
  'DISPLAY',
  'CHANGE',
  'RISING',
  'FALLING',
  'LSBFIRST',
  'MSBFIRST',
  'DEFAULT',
  'EXTERNAL',
  'INTERNAL',
  'INTERNAL1V1',
  'INTERNAL2V56',
  'NOT_A_PIN',
  'NOT_A_PORT',
  'NOT_AN_INTERRUPT',
  'NULL',
  'bit',
  'bitRead',
  'bitSet',
  'bitClear',
  'bitWrite',
  'bitToggle',
  'lowByte',
  'highByte',
  'round',
  'radians',
  'degrees',
  'interrupts',
  'noInterrupts',
  'sei',
  'cli',
  'F',
  'clockCyclesPerMicrosecond',
  'clockCyclesToMicroseconds',
  'microsecondsToClockCycles',
  // Arduino core functions the subset doesn't have.
  'init',
  'initVariant',
  'yield',
  'shiftIn',
  'shiftOut',
  'attachInterrupt',
  'detachInterrupt',
  'analogReference',
  'pulseInLong',
  'isAlpha',
  'isAlphaNumeric',
  'isAscii',
  'isControl',
  'isDigit',
  'isGraph',
  'isHexadecimalDigit',
  'isLowerCase',
  'isPrintable',
  'isPunct',
  'isSpace',
  'isUpperCase',
  'isWhitespace',
  // avr-libc math.h functions.
  'acos',
  'asin',
  'atan',
  'atan2',
  'ceil',
  'cosh',
  'exp',
  'fabs',
  'floor',
  'fmod',
  'log',
  'log10',
  'sinh',
  'tanh',
  'trunc',
  // binary.h: B0 … B11111111.
]);

const isReserved = (name: string): boolean =>
  ARDUINO_RESERVED_NAMES.has(name) || /^B[01]{1,8}$/.test(name);

export function analyseC(source: string, board: BoardProfile): ProgramAnalysis {
  // Only a Program that compiles is analysed; the rest is copied as it is.
  if (!compileProgram(source, { constants: board.constants }).ok) return { pins: [], notes: [] };
  const program = parse(lex(source));
  const notes: PortabilityNote[] = [];
  const constants = new Map<string, number>(Object.entries(board.constants));
  const objects = new Set<string>();
  const used = new Set<BoardIoPin>();

  const value = (e: Expr): number | null => {
    switch (e.kind) {
      case 'number':
        return e.value;
      case 'name':
        return constants.get(e.name) ?? null;
      case 'cast':
        return value(e.operand);
      case 'unary': {
        const v = value(e.operand);
        return v === null ? null : e.op === '-' ? -v : e.op === '+' ? v : null;
      }
      case 'binary': {
        const a = value(e.left);
        const b = value(e.right);
        if (a === null || b === null) return null;
        return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : null;
      }
      default:
        return null;
    }
  };

  const pinOf = (fn: string, e: Expr | undefined): BoardIoPin | undefined => {
    const v = e && value(e);
    if (v === null || v === undefined) return undefined;
    const byNumber = board.io.find((io) => io.number === v);
    // analogRead(2) means channel 2 (A2), as on an Uno, unless 2 is itself an analog Pin.
    if (fn === 'analogRead' && byNumber?.adc === undefined) {
      return board.io.find((io) => io.adc === v) ?? byNumber;
    }
    return byNumber;
  };

  const visit = (e: Expr): void => {
    switch (e.kind) {
      case 'call': {
        const callee = e.callee;
        let pin: BoardIoPin | undefined;
        if (callee.kind === 'name' && PIN_FUNCTIONS.has(callee.name)) {
          pin = pinOf(callee.name, e.args[0]);
          const clock = TWO_PIN_FUNCTIONS.has(callee.name) && pinOf(callee.name, e.args[1]);
          if (clock) used.add(clock);
        } else if (
          callee.kind === 'member' &&
          objects.has(callee.object) &&
          PIN_METHODS.has(callee.property)
        ) {
          pin = pinOf(callee.property, e.args[0]);
        }
        if (pin) used.add(pin);
        e.args.forEach(visit);
        return;
      }
      case 'index':
        visit(e.array);
        visit(e.index);
        return;
      case 'unary':
      case 'cast':
      case 'sizeofExpr':
        visit(e.operand);
        return;
      case 'update':
        visit(e.target);
        return;
      case 'binary':
      case 'comma':
        visit(e.left);
        visit(e.right);
        return;
      case 'assign':
        visit(e.target);
        visit(e.value);
        return;
      case 'conditional':
        visit(e.test);
        visit(e.then);
        visit(e.otherwise);
        return;
      default:
        return;
    }
  };

  const declared = (name: string, line: number): void => {
    if (isReserved(name)) notes.push({ line, kind: 'reservedName', data: { name } });
  };

  const varDecl = (d: VarDecl): void => {
    if (d.spec.className !== undefined) d.declarators.forEach((x) => objects.add(x.name));
    for (const x of d.declarators) {
      declared(x.name, x.span.line);
      if (x.init) visit(x.init);
      x.initList?.forEach(visit);
    }
  };

  const statement = (s: Stmt): void => {
    switch (s.kind) {
      case 'block':
        s.body.forEach(statement);
        return;
      case 'var':
        varDecl(s);
        return;
      case 'expr':
        visit(s.expr);
        return;
      case 'if':
        visit(s.test);
        statement(s.then);
        if (s.otherwise) statement(s.otherwise);
        return;
      case 'while':
      case 'doWhile':
        visit(s.test);
        statement(s.body);
        return;
      case 'for':
        if (s.init) statement(s.init);
        if (s.test) visit(s.test);
        if (s.update) visit(s.update);
        statement(s.body);
        return;
      case 'switch': {
        visit(s.test);
        s.body.forEach(statement);
        // A variable given a value directly in the switch, with a label after it.
        s.body.forEach((x, i) => {
          if (x.kind !== 'var' || x.spec.isStatic) return;
          const hasValue = x.declarators.some((d) => d.init !== undefined || d.initList);
          const later = s.body.slice(i + 1).some((y) => y.kind === 'case' || y.kind === 'default');
          if (hasValue && later)
            notes.push({ line: x.span.line, kind: 'caseDeclaration', data: {} });
        });
        return;
      }
      case 'return':
        if (s.value) visit(s.value);
        return;
      default:
        return;
    }
  };

  const ram = board.ramKB * 1024;
  let globalBytes = 0;
  let memoryNoted = false;
  const top = (t: TopLevel): void => {
    if (t.kind === 'include') return;
    if (t.kind === 'var') {
      varDecl(t);
      if (t.spec.className === undefined) {
        const size = SIZE_OF[t.spec.type as Scalar];
        for (const d of t.declarators) {
          // A constant with a known value is folded away by the compiler: it uses no RAM.
          const length =
            d.arraySize === undefined
              ? 1
              : ((d.arraySize && value(d.arraySize)) ?? d.initList?.length ?? 0);
          if (d.arraySize === undefined && t.spec.isConst) {
            const v = d.init && value(d.init);
            if (v !== null && v !== undefined) {
              constants.set(d.name, v);
              continue;
            }
          }
          if (d.arraySize === undefined && d.init) {
            // `int ledPin = 13;`: the Pin a sketch names most often.
            const v = value(d.init);
            if (v !== null) constants.set(d.name, v);
          }
          globalBytes += size * length;
          if (!memoryNoted && globalBytes > ram) {
            memoryNoted = true;
            notes.push({
              line: d.span.line,
              kind: 'memory',
              data: { bytes: globalBytes, max: ram },
            });
          }
        }
      }
      return;
    }
    declared(t.name, t.nameSpan.line);
    for (const p of t.params) declared(p.name, p.span.line);
    if (t.body) statement(t.body);
  };
  program.forEach(top);

  const pins = board.io.filter((io) => used.has(io));
  // A prototype and its function name the same thing: note it once.
  const unique = notes.filter(
    (n, i) =>
      notes.findIndex(
        (o) => o.line === n.line && o.kind === n.kind && o.data.name === n.data.name,
      ) === i,
  );
  unique.sort((a, b) => a.line - b.line);
  return { pins, notes: unique };
}
