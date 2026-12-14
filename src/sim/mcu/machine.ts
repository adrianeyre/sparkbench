import { createPrng, type Prng } from '../prng';
import type { CompiledFunction, CompiledProgram, HostCall } from './compiler';
import { formatFloat, formatSigned, formatUnsigned } from './format';
import { stringMethod } from './strings';

/**
 * Runs a compiled program on simulated time only (ADR-0008, ADR-0003).
 *
 * The machine keeps its own clock. Every statement and every function call
 * costs one instruction (`instructionTime` seconds). `run(now)` runs until the
 * program calls `delay` (the slice ends, to resume at the end of the delay) or
 * the slice's instruction budget is used up, so a `loop()` with no `delay`
 * can never hang the solver worker. No wall-clock time is ever read.
 *
 * Opcodes are written as numbers (named in comments, see opcodes.ts) so the
 * dispatch `switch` compiles to a jump table; `opcodes.test.ts` checks them.
 *
 * Interrupt handlers (#225, ADR-0087): the board asks for one with
 * `interrupt(source, fn)` when a Pin's edge (or a timer) needs it, then calls
 * `run` at that simulated time. The main code is suspended where it stopped
 * (always between statements, or at a call that will run again), the handler
 * runs to completion, and the slice ends; a main `delay` still ends when it
 * was due. Handlers never nest: one asked for while another runs waits for it.
 */

/** Simulated seconds per instruction (1 µs, about an Uno's speed for one line of C). */
export const INSTRUCTION_TIME = 1e-6;
/** Instructions per slice before control goes back to the solver. */
export const INSTRUCTION_BUDGET = 1000;
/** Deepest chain of user function calls (recursion included). */
export const MAX_CALL_DEPTH = 64;

/** The electrical side of the Board, provided by the solver. */
export interface McuHost {
  /** `time` is the simulated time (s) at which the call happens. */
  pinMode(pin: number, mode: 'input' | 'output' | 'inputPullup', time: number): void;
  digitalWrite(pin: number, high: boolean, time: number): void;
  digitalRead(pin: number, time: number): boolean;
  /** `value` is already an integer; the host clamps it to 0–255. */
  analogWrite(pin: number, value: number, time: number): void;
  /** Returns 0–1023. `pin` is as the program gave it: 0–5 or 14–19 (A0–A5). */
  analogRead(pin: number, time: number): number;
  /** Text printed to a serial port: 0 is `Serial` (the Serial Monitor), 1 is `Serial1` … */
  serialWrite(text: string, time: number, port?: number): void;
  /** `Serial.begin(baud)` on a port (#171). */
  serialBegin?(port: number, baud: number, time: number): void;
  /** Text printed to a library object (`display.print("Hi")`, #173). */
  print?(object: number, text: string, time: number): void;
  /**
   * If a read at `time` would see stale values (an output changed this slice),
   * the time to resume at so the solver can settle first; otherwise undefined.
   * The machine then ends the slice with `{ type: 'budget', resumeAt }` and
   * runs the read again when resumed.
   */
  settleBeforeRead?(time: number): number | undefined;
  /**
   * A library method or host function (`Servo.write`, `tone`, `pulseIn`;
   * ADR-0062). Returns the call's value (ignored for a `void` call), or
   * `{ wait }` to end the slice and make the same call again when the program
   * is next run (at `wait` at the latest), as `pulseIn` does while it waits
   * for a pulse.
   */
  call?(
    call: HostCall,
    args: readonly HostArg[],
    time: number,
  ): number | string | { wait: number } | void;
}

/**
 * An array passed to a library (#221): the host reads and writes the
 * Program's own elements, so `SPI.transfer(buffer, 4)` fills `buffer` with the
 * reply, `FastLED.show()` reads the `leds` array it was given, and a keypad
 * reads its key map and Pins (#242).
 */
export interface HostArray {
  readonly kind: 'array';
  readonly length: number;
  /** The elements' scalar type code (bool, char, byte, int, uint, long, ulong, float), when C passed it. */
  readonly elem?: number;
  get(index: number): number;
  set(index: number, value: number): void;
}

/** A host call's argument: a number, a String's text (ADR-0068), or an array. */
export type HostArg = number | string | HostArray;

/** A plain list of numbers as a `HostArray` (Python's buffers, tests). */
export function hostArray(
  values: number[],
  write?: (index: number, value: number) => void,
): HostArray {
  return {
    kind: 'array',
    get length() {
      return values.length;
    },
    get: (i) => values[i] ?? 0,
    set: (i, v) => {
      if (i < 0 || i >= values.length) return;
      values[i] = v;
      write?.(i, v);
    },
  };
}

/** A `HostArray`'s elements as a list. */
export const arrayValues = (a: HostArray): number[] =>
  Array.from({ length: a.length }, (_, i) => a.get(i));

/**
 * String handles (ADR-0068): 0 is the empty String, a string literal is its
 * index + 1, and Strings made while running count up from here. No number a
 * variable can hold is this large except a float far beyond any real reading,
 * so scanning memory for handles finds every String still in use.
 */
export const STRING_HEAP_BASE = 2 ** 40;
/** Strings made before unused ones are freed; the limit grows if most are in use. */
const STRING_COLLECT_AT = 4096;
/** Longest String (characters): joining past it leaves the String as it was, as when an Uno runs out of memory. */
export const MAX_STRING_LENGTH = 8192;

export const RUNTIME_ERROR_CODES = [
  /** data: {} */
  'divisionByZero',
  /** data: { index, length } */
  'indexOutOfRange',
  /** data: { max } */
  'stackOverflow',
  /** data: { pin, function } (a pin number the Board doesn't have) */
  'pin',
  /** data: whatever the host gives (any other problem the host reports) */
  'host',
] as const;

export type RuntimeErrorCode = (typeof RUNTIME_ERROR_CODES)[number];

export interface RuntimeError {
  readonly code: RuntimeErrorCode;
  /** The line of the statement that was running. */
  readonly line: number;
  readonly data: Readonly<Record<string, string | number>>;
  /** English, for logs and tests only. */
  readonly message: string;
}

export type SliceEnd =
  /** The program called delay/delayMicroseconds. */
  | { readonly type: 'delay'; readonly resumeAt: number }
  /** The slice used up its instruction budget. */
  | { readonly type: 'budget'; readonly resumeAt: number }
  | { readonly type: 'error'; readonly error: RuntimeError; readonly time: number };

/**
 * Throw this from a host method to stop the program with a runtime error at
 * the current line (any object with `mcuError` and `data` works too).
 */
export class HostError extends Error {
  readonly mcuError: RuntimeErrorCode;
  constructor(
    readonly code: RuntimeErrorCode,
    readonly data: Readonly<Record<string, string | number>> = {},
  ) {
    super(`Host error: ${code}`);
    this.mcuError = code;
  }
}

class Trap {
  constructor(
    readonly code: RuntimeErrorCode,
    readonly data: Record<string, string | number>,
  ) {}
}

const MESSAGES: Record<RuntimeErrorCode, (d: Readonly<Record<string, string | number>>) => string> =
  {
    divisionByZero: () => 'Division by zero',
    indexOutOfRange: (d) => `Index ${d.index} is outside the array (length ${d.length})`,
    stackOverflow: (d) => `Too many nested function calls (at most ${d.max})`,
    pin: (d) => `${String(d.function)}: the Board has no pin ${d.pin}`,
    host: () => 'The Board reported an error',
  };

function asHostError(
  e: unknown,
): { code: RuntimeErrorCode; data: Record<string, string | number> } | null {
  if (typeof e !== 'object' || e === null || !('mcuError' in e)) return null;
  const code = (e as { mcuError: unknown }).mcuError;
  const data = (e as { data?: unknown }).data;
  return {
    code: (RUNTIME_ERROR_CODES as readonly unknown[]).includes(code)
      ? (code as RuntimeErrorCode)
      : 'host',
    data:
      typeof data === 'object' && data !== null
        ? { ...(data as Record<string, string | number>) }
        : {},
  };
}

/** The Nano-style board's Pins: 0–19 for digital functions; 0–5 or 14–19 for `analogRead`. */
const NANO_PINS: MachinePins = {
  digital: (pin) => pin >= 0 && pin <= 19,
  analog: (pin) => (pin >= 0 && pin <= 5) || (pin >= 14 && pin <= 19),
};

/** Which Pin numbers a board has, for the digital functions and for `analogRead`. */
export interface MachinePins {
  digital(pin: number): boolean;
  analog(pin: number): boolean;
}

export interface MachineOptions {
  /** Instructions per slice (default `INSTRUCTION_BUDGET`). */
  readonly instructionBudget?: number;
  /** Simulated seconds per instruction (default `INSTRUCTION_TIME`). */
  readonly instructionTime?: number;
  /** The seed of `random()` until the program calls `randomSeed` (default 0). */
  readonly seed?: number;
  /** The board's Pin numbers (default: the Nano-style board's). */
  readonly pins?: MachinePins;
}

export class Machine {
  private readonly functions: readonly CompiledFunction[];
  private readonly strings: readonly string[];
  private readonly hostCalls: readonly HostCall[];
  private readonly budget: number;
  private readonly dt: number;
  private prng: Prng;
  private m: Float64Array;
  private code: Int32Array;
  private readonly constants: Float64Array;
  private fnIndex = 0;
  private pc = 0;
  private sp: number;
  private fp: number;
  private line = 0;
  private depth = 0;
  private readonly retPc: number[] = [];
  private readonly retFp: number[] = [];
  private readonly retFn: number[] = [];
  private readonly retLine: number[] = [];
  /** The clock is `base + n × dt`: `n` instructions since `base`, so it doesn't drift. */
  private base = 0;
  private n = 0;
  private failure: Extract<SliceEnd, { type: 'error' }> | null = null;
  private readonly pins: MachinePins;
  /** Strings made while running, by handle (ADR-0068). */
  private readonly heap = new Map<number, string>();
  private nextString = STRING_HEAP_BASE;
  private collectAt = STRING_COLLECT_AT;
  /** Interrupt handlers waiting to run (#225): each source at most once, oldest first. */
  private readonly pending: { readonly source: string; readonly fn: number }[] = [];
  /** `noInterrupts()` clears it; handlers asked for meanwhile wait for `interrupts()`. */
  private irqEnabled = true;
  /** A handler is running: no other starts until it returns. */
  private inHandler = false;
  /** Where the code a handler suspended carries on. */
  private irqPc = 0;
  /** The main code's `delay` ends here (0 when it isn't in one). */
  private delayUntil = 0;
  /** The main code's clock when that delay began, or when a handler during it returned. */
  private delayFrom = 0;

  constructor(
    program: CompiledProgram,
    private readonly host: McuHost,
    options: MachineOptions = {},
  ) {
    this.functions = program.functions;
    this.strings = program.strings;
    this.hostCalls = program.hostCalls;
    this.constants = program.constants;
    this.budget = Math.max(1, Math.floor(options.instructionBudget ?? INSTRUCTION_BUDGET));
    this.dt = options.instructionTime ?? INSTRUCTION_TIME;
    this.prng = createPrng(options.seed ?? 0);
    this.pins = options.pins ?? NANO_PINS;
    const main = program.functions[0] as CompiledFunction;
    this.code = main.code;
    this.sp = this.fp = program.globalSlots;
    this.m = new Float64Array(program.globalSlots + main.maxStack + 1024);
  }

  /** True after a runtime error; `run` then keeps returning that error. */
  get halted(): boolean {
    return this.failure !== null;
  }

  /** The line of the statement running now (or last run), 0 before the first (#189). */
  get currentLine(): number {
    return this.line;
  }

  /**
   * The line in `setup` or `loop` that is running now: the running line itself,
   * or, inside a user function, the line in `setup` or `loop` that called it (#189).
   */
  get entryLine(): number {
    return this.depth >= 2 ? (this.retLine[1] ?? this.line) : this.line;
  }

  /** The machine's simulated time (s). */
  get time(): number {
    return this.base + this.n * this.dt;
  }

  /**
   * Asks for the user function `fn` (a `void f()`, by its index in the
   * program) to run as an interrupt handler on the next `run` (#225).
   * `source` names what asked (`int0`, a timer …): a source already waiting
   * isn't queued again, as a chip's interrupt flag is set only once.
   */
  interrupt(source: string, fn: number): void {
    if (this.functions[fn] === undefined) return;
    if (!this.pending.some((p) => p.source === source)) this.pending.push({ source, fn });
  }

  /** Forgets a handler from `source` that hasn't started yet (`detachInterrupt`). */
  cancelInterrupt(source: string): void {
    const i = this.pending.findIndex((p) => p.source === source);
    if (i >= 0) this.pending.splice(i, 1);
  }

  /** Whether a handler is waiting and may start now: the board then runs the program. */
  get interruptPending(): boolean {
    return this.pending.length > 0 && this.irqEnabled && !this.inHandler && this.failure === null;
  }

  /** Suspends the main code where it stopped and calls the next waiting handler. */
  private enterHandler(): void {
    const job = this.pending.shift()!;
    const fn = this.functions[job.fn]!;
    const d = this.depth;
    if (d >= MAX_CALL_DEPTH) throw new Trap('stackOverflow', { max: MAX_CALL_DEPTH });
    this.depth = d + 1;
    // A return address of -1 marks the handler's own return (see RET).
    this.retPc[d] = -1;
    this.retFp[d] = this.fp;
    this.retFn[d] = this.fnIndex;
    this.retLine[d] = this.line;
    this.irqPc = this.pc;
    this.inHandler = true;
    // Its frame goes above everything the suspended code has on the stack.
    this.fp = this.sp - fn.paramSlots;
    this.sp = this.fp + fn.frameSize;
    if (this.sp + fn.maxStack > this.m.length) this.grow(this.sp + fn.maxStack);
    this.fnIndex = job.fn;
    this.code = fn.code;
    this.pc = 0;
  }

  /** A String's text, from its handle. */
  text(handle: number): string {
    if (handle === 0) return '';
    if (handle < STRING_HEAP_BASE) return this.strings[handle - 1] ?? '';
    return this.heap.get(handle) ?? '';
  }

  /** A String made while running: its handle. */
  makeString(text: string): number {
    if (text === '') return 0;
    const handle = this.nextString++;
    this.heap.set(
      handle,
      text.length > MAX_STRING_LENGTH ? text.slice(0, MAX_STRING_LENGTH) : text,
    );
    return handle;
  }

  /** Strings held now (tests). */
  get stringCount(): number {
    return this.heap.size;
  }

  /**
   * Frees Strings no longer in use: any whose handle is nowhere in memory
   * (globals, frames and the operand stack). A float that happens to equal a
   * handle only keeps that String a little longer.
   */
  private collect(): void {
    if (this.heap.size < this.collectAt) return;
    const live = new Set<number>();
    const m = this.m;
    for (let i = 0; i < this.sp; i++) {
      const v = m[i]!;
      if (v >= STRING_HEAP_BASE && this.heap.has(v)) live.add(v);
    }
    for (const handle of this.heap.keys()) if (!live.has(handle)) this.heap.delete(handle);
    // Mostly in use (a big array of Strings): wait longer before trying again.
    if (this.heap.size > this.collectAt / 2) this.collectAt *= 2;
  }

  /** Starts (on the first call: globals, then setup) or resumes the program at `now`, until it yields. */
  run(now: number): SliceEnd {
    if (this.failure !== null) return this.failure;
    const handler = this.interruptPending;
    if (handler) {
      // At the edge, or where the main code's clock has got to if it ran ahead of the
      // solver in a busy slice: a handler starts after the statements already run.
      const clock = this.delayUntil > 0 ? this.delayFrom : this.time;
      this.base = Math.max(now, clock);
      this.n = 0;
    } else {
      if (now > this.time) {
        this.base = now;
        this.n = 0;
      }
      // The main code carries on: any delay it was in is over.
      if (!this.inHandler) this.delayUntil = 0;
    }
    try {
      if (handler) this.enterHandler();
      const end = this.exec();
      this.collect();
      return end;
    } catch (e) {
      const trap = e instanceof Trap ? e : asHostError(e);
      if (trap === null) throw e;
      const error: RuntimeError = {
        code: trap.code,
        line: this.line,
        data: trap.data,
        message: `Line ${this.line}: ${MESSAGES[trap.code](trap.data)}`,
      };
      this.failure = { type: 'error', error, time: this.time };
      return this.failure;
    }
  }

  /** A value as `print` writes it (a PRINT_* kind). */
  private format(kind: number, value: number, format: number | undefined): string {
    switch (kind) {
      case 2 /* PRINT_FLOAT */:
        return formatFloat(value, format);
      case 3 /* PRINT_CHAR */:
        return String.fromCharCode(value & 0xff);
      case 4 /* PRINT_STRING */:
        return this.text(value);
      case 1 /* PRINT_UNSIGNED */:
        return formatUnsigned(value, format);
      default:
        return formatSigned(value, format);
    }
  }

  /** Printed text to its target: a serial port (−1 − port) or a library object. */
  private write(target: number, text: string, time: number): void {
    if (target < 0) {
      const port = -1 - target;
      if (port === 0) this.host.serialWrite(text, time);
      else this.host.serialWrite(text, time, port);
    } else if (this.host.print) {
      this.host.print(target, text, time);
    } else {
      throw new Trap('host', { reason: 'noLibrary' });
    }
  }

  /** Turns each array argument's two stack slots (address, length) into a `HostArray`. */
  private arrayArgs(
    slots: readonly HostArg[],
    arrays: readonly { readonly at: number; readonly elem: number }[],
  ): HostArg[] {
    const out: HostArg[] = [];
    let k = 0;
    for (let i = 0; k < slots.length; i++) {
      const spec = arrays.find((a) => a.at === i);
      if (spec === undefined) {
        out.push(slots[k++]!);
        continue;
      }
      const addr = slots[k] as number;
      const length = slots[k + 1] as number;
      k += 2;
      out.push({
        kind: 'array',
        length,
        elem: spec.elem,
        get: (j) => (j >= 0 && j < length ? this.m[addr + j]! : 0),
        set: (j, v) => {
          if (j >= 0 && j < length) this.m[addr + j] = convertCode(spec.elem, v);
        },
      });
    }
    return out;
  }

  private grow(need: number): Float64Array {
    const bigger = new Float64Array(Math.max(need, this.m.length * 2));
    bigger.set(this.m);
    this.m = bigger;
    return bigger;
  }

  private exec(): SliceEnd {
    const host = this.host;
    const pins = this.pins;
    const checkDigitalPin = (pin: number, fn: string): void => {
      if (!pins.digital(pin)) throw new Trap('pin', { pin, function: fn });
    };
    const dt = this.dt;
    const budget = this.budget;
    const k = this.constants;
    const functions = this.functions;
    let m = this.m;
    let code = this.code;
    let pc = this.pc;
    let sp = this.sp;
    let fp = this.fp;
    let n = this.n;
    let line = this.line;
    let used = 0;
    // The hot state lives in locals; `finally` writes it back on every exit, including errors.
    try {
      for (;;) {
        switch (code[pc]) {
          case 1 /* STMT */:
            if (used >= budget) return { type: 'budget', resumeAt: this.base + n * dt };
            used++;
            n++;
            line = code[pc + 1]!;
            pc += 2;
            break;
          case 2 /* PUSH */:
            m[sp++] = code[pc + 1]!;
            pc += 2;
            break;
          case 22 /* PUSHK */:
            m[sp++] = k[code[pc + 1]!]!;
            pc += 2;
            break;
          case 3 /* POP */:
            sp--;
            pc++;
            break;
          case 4 /* DUP */:
            m[sp] = m[sp - 1]!;
            sp++;
            pc++;
            break;
          case 65 /* SWAP */: {
            const a = m[sp - 1]!;
            m[sp - 1] = m[sp - 2]!;
            m[sp - 2] = a;
            pc++;
            break;
          }
          case 5 /* LOADG */:
            m[sp++] = m[code[pc + 1]!]!;
            pc += 2;
            break;
          case 6 /* STOREG */:
            m[code[pc + 1]!] = m[sp - 1]!;
            pc += 2;
            break;
          case 7 /* STOREGP */:
            m[code[pc + 1]!] = m[--sp]!;
            pc += 2;
            break;
          case 8 /* LOADL */:
            m[sp++] = m[fp + code[pc + 1]!]!;
            pc += 2;
            break;
          case 9 /* STOREL */:
            m[fp + code[pc + 1]!] = m[sp - 1]!;
            pc += 2;
            break;
          case 10 /* STORELP */:
            m[fp + code[pc + 1]!] = m[--sp]!;
            pc += 2;
            break;
          case 11 /* LADDR */:
            m[sp++] = fp + code[pc + 1]!;
            pc += 2;
            break;
          case 12 /* IDXG */: {
            const i = m[sp - 1]!;
            const length = code[pc + 2]!;
            if (i < 0 || i >= length) throw new Trap('indexOutOfRange', { index: i, length });
            m[sp - 1] = code[pc + 1]! + i;
            pc += 3;
            break;
          }
          case 13 /* IDXL */: {
            const i = m[sp - 1]!;
            const length = code[pc + 2]!;
            if (i < 0 || i >= length) throw new Trap('indexOutOfRange', { index: i, length });
            m[sp - 1] = fp + code[pc + 1]! + i;
            pc += 3;
            break;
          }
          case 14 /* IDXP */: {
            const i = m[sp - 1]!;
            const slot = fp + code[pc + 1]!;
            const length = m[slot + 1]!;
            if (i < 0 || i >= length) throw new Trap('indexOutOfRange', { index: i, length });
            m[sp - 1] = m[slot]! + i;
            pc += 2;
            break;
          }
          case 15 /* LOADA */:
            m[sp - 1] = m[m[sp - 1]!]!;
            pc++;
            break;
          case 16 /* STOREA */: {
            const v = m[--sp]!;
            m[m[sp - 1]!] = v;
            m[sp - 1] = v;
            pc++;
            break;
          }
          case 17 /* STOREAP */: {
            const v = m[--sp]!;
            m[m[--sp]!] = v;
            pc++;
            break;
          }
          case 18 /* ZEROL */: {
            const start = fp + code[pc + 1]!;
            m.fill(0, start, start + code[pc + 2]!);
            pc += 3;
            break;
          }
          case 19 /* INCG */:
          case 20 /* INCL */:
          case 21 /* INCA */: {
            let addr: number;
            if (code[pc] === 21 /* INCA */) {
              addr = m[--sp]!;
              pc++;
            } else {
              addr = (code[pc] === 20 /* INCL */ ? fp : 0) + code[pc + 1]!;
              pc += 2;
            }
            const old = m[addr]!;
            const next = convertCode(code[pc + 1]!, old + code[pc]!);
            m[addr] = next;
            const mode = code[pc + 2]!;
            if (mode === 1) m[sp++] = next;
            else if (mode === 2) m[sp++] = old;
            pc += 3;
            break;
          }
          case 30 /* CV_BOOL */:
            m[sp - 1] = m[sp - 1] !== 0 ? 1 : 0;
            pc++;
            break;
          case 31 /* CV_CHAR */:
            m[sp - 1] = (m[sp - 1]! << 24) >> 24;
            pc++;
            break;
          case 32 /* CV_BYTE */:
            m[sp - 1] = m[sp - 1]! & 0xff;
            pc++;
            break;
          case 33 /* CV_INT */:
            m[sp - 1] = (m[sp - 1]! << 16) >> 16;
            pc++;
            break;
          case 34 /* CV_UINT */:
            m[sp - 1] = m[sp - 1]! & 0xffff;
            pc++;
            break;
          case 35 /* CV_LONG */:
            m[sp - 1] = m[sp - 1]! | 0;
            pc++;
            break;
          case 36 /* CV_ULONG */:
            m[sp - 1] = m[sp - 1]! >>> 0;
            pc++;
            break;
          case 37 /* CV_FLOAT */:
            m[sp - 1] = Math.fround(m[sp - 1]!);
            pc++;
            break;
          case 40 /* ADD */:
            sp--;
            m[sp - 1] = m[sp - 1]! + m[sp]!;
            pc++;
            break;
          case 41 /* SUB */:
            sp--;
            m[sp - 1] = m[sp - 1]! - m[sp]!;
            pc++;
            break;
          case 42 /* MUL */:
            sp--;
            m[sp - 1] = m[sp - 1]! * m[sp]!;
            pc++;
            break;
          case 43 /* MULL */:
            sp--;
            m[sp - 1] = Math.imul(m[sp - 1]!, m[sp]!);
            pc++;
            break;
          case 44 /* DIV */: {
            const b = m[--sp]!;
            if (b === 0) throw new Trap('divisionByZero', {});
            m[sp - 1] = Math.trunc(m[sp - 1]! / b) + 0;
            pc++;
            break;
          }
          case 46 /* MOD */: {
            const b = m[--sp]!;
            if (b === 0) throw new Trap('divisionByZero', {});
            m[sp - 1] = (m[sp - 1]! % b) + 0;
            pc++;
            break;
          }
          case 45 /* FDIV */:
            sp--;
            m[sp - 1] = m[sp - 1]! / m[sp]!;
            pc++;
            break;
          case 47 /* BAND */:
            sp--;
            m[sp - 1] = m[sp - 1]! & m[sp]!;
            pc++;
            break;
          case 48 /* BOR */:
            sp--;
            m[sp - 1] = m[sp - 1]! | m[sp]!;
            pc++;
            break;
          case 49 /* BXOR */:
            sp--;
            m[sp - 1] = m[sp - 1]! ^ m[sp]!;
            pc++;
            break;
          case 50 /* SHL */: {
            const b = m[--sp]!;
            const a = m[sp - 1]!;
            m[sp - 1] = b < 0 || b >= code[pc + 1]! ? 0 : a << b;
            pc += 2;
            break;
          }
          case 51 /* SHR */: {
            const b = m[--sp]!;
            const a = m[sp - 1]!;
            const signed = code[pc + 2] === 1;
            if (b < 0 || b >= code[pc + 1]!) m[sp - 1] = signed && a < 0 ? -1 : 0;
            else m[sp - 1] = signed ? a >> b : a >>> b;
            pc += 3;
            break;
          }
          case 52 /* NEG */:
            m[sp - 1] = -m[sp - 1]!;
            pc++;
            break;
          case 53 /* BNOT */:
            m[sp - 1] = ~m[sp - 1]!;
            pc++;
            break;
          case 54 /* NOT */:
            m[sp - 1] = m[sp - 1] === 0 ? 1 : 0;
            pc++;
            break;
          case 55 /* EQ */:
            sp--;
            m[sp - 1] = m[sp - 1] === m[sp] ? 1 : 0;
            pc++;
            break;
          case 56 /* NE */:
            sp--;
            m[sp - 1] = m[sp - 1] !== m[sp] ? 1 : 0;
            pc++;
            break;
          case 57 /* LT */:
            sp--;
            m[sp - 1] = m[sp - 1]! < m[sp]! ? 1 : 0;
            pc++;
            break;
          case 58 /* GT */:
            sp--;
            m[sp - 1] = m[sp - 1]! > m[sp]! ? 1 : 0;
            pc++;
            break;
          case 59 /* LE */:
            sp--;
            m[sp - 1] = m[sp - 1]! <= m[sp]! ? 1 : 0;
            pc++;
            break;
          case 60 /* GE */:
            sp--;
            m[sp - 1] = m[sp - 1]! >= m[sp]! ? 1 : 0;
            pc++;
            break;
          case 61 /* MIN */: {
            const b = m[--sp]!;
            const a = m[sp - 1]!;
            m[sp - 1] = a < b ? a : b;
            pc++;
            break;
          }
          case 62 /* MAX */: {
            const b = m[--sp]!;
            const a = m[sp - 1]!;
            m[sp - 1] = a > b ? a : b;
            pc++;
            break;
          }
          case 63 /* ABS */: {
            const a = m[sp - 1]!;
            m[sp - 1] = a > 0 ? a : -a;
            pc++;
            break;
          }
          case 64 /* CONSTRAIN */: {
            const high = m[--sp]!;
            const low = m[--sp]!;
            const x = m[sp - 1]!;
            m[sp - 1] = x < low ? low : x > high ? high : x;
            pc++;
            break;
          }
          case 70 /* JMP */:
            pc = code[pc + 1]!;
            break;
          case 71 /* JZ */:
            pc = m[--sp] === 0 ? code[pc + 1]! : pc + 2;
            break;
          case 72 /* JNZ */:
            pc = m[--sp] !== 0 ? code[pc + 1]! : pc + 2;
            break;
          case 73 /* JZK */:
            if (m[sp - 1] === 0) pc = code[pc + 1]!;
            else {
              sp--;
              pc += 2;
            }
            break;
          case 74 /* JNZK */:
            if (m[sp - 1] !== 0) pc = code[pc + 1]!;
            else {
              sp--;
              pc += 2;
            }
            break;
          case 75 /* CASE */:
            if (m[sp - 1] === k[code[pc + 1]!]) {
              sp--;
              pc = code[pc + 2]!;
            } else {
              pc += 3;
            }
            break;
          case 76 /* CALL */: {
            const index = code[pc + 1]!;
            const fn = functions[index]!;
            used++;
            n++;
            const d = this.depth;
            if (d >= MAX_CALL_DEPTH) throw new Trap('stackOverflow', { max: MAX_CALL_DEPTH });
            this.depth = d + 1;
            this.retPc[d] = pc + 2;
            this.retFp[d] = fp;
            this.retFn[d] = this.fnIndex;
            this.retLine[d] = line;
            fp = sp - fn.paramSlots;
            sp = fp + fn.frameSize;
            if (sp + fn.maxStack > m.length) m = this.grow(sp + fn.maxStack);
            this.fnIndex = index;
            code = fn.code;
            pc = 0;
            break;
          }
          case 77 /* RET */:
          case 78 /* RETV */: {
            const value = m[sp - 1]!;
            sp = fp;
            const d = --this.depth;
            if (this.retPc[d]! < 0) {
              // An interrupt handler returned: the suspended code carries on from where it was.
              pc = this.irqPc;
              fp = this.retFp[d]!;
              line = this.retLine[d]!;
              this.fnIndex = this.retFn[d]!;
              code = functions[this.fnIndex]!.code;
              this.inHandler = false;
              const t = this.base + n * dt;
              // Another handler waiting: it starts at once, on the next run.
              if (this.interruptPending) return { type: 'budget', resumeAt: t };
              if (this.delayUntil > t) {
                // The main code's delay isn't over yet.
                this.delayFrom = t;
                this.base = this.delayUntil;
                n = 0;
                return { type: 'delay', resumeAt: this.delayUntil };
              }
              this.delayUntil = 0;
              return { type: 'budget', resumeAt: t };
            }
            if (code[pc] === 77 /* RET */) m[sp++] = value;
            pc = this.retPc[d]!;
            fp = this.retFp[d]!;
            line = this.retLine[d]!;
            this.fnIndex = this.retFn[d]!;
            code = functions[this.fnIndex]!.code;
            break;
          }
          case 79 /* CHARGE */:
            used++;
            n++;
            pc++;
            break;

          // ---- Built-ins: each counts one instruction; the host sees the time after it. ----
          case 90 /* PINMODE */: {
            const mode = m[--sp]!;
            const pin = m[--sp]!;
            n++;
            used++;
            checkDigitalPin(pin, 'pinMode');
            const kind = mode === 0 ? 'input' : mode === 2 ? 'inputPullup' : 'output';
            host.pinMode(pin, kind, this.base + n * dt);
            pc++;
            break;
          }
          case 91 /* DWRITE */: {
            const value = m[--sp]!;
            const pin = m[--sp]!;
            n++;
            used++;
            checkDigitalPin(pin, 'digitalWrite');
            host.digitalWrite(pin, value !== 0, this.base + n * dt);
            pc++;
            break;
          }
          case 92 /* DREAD */: {
            const pin = m[sp - 1]!;
            n++;
            used++;
            checkDigitalPin(pin, 'digitalRead');
            const t = this.base + n * dt;
            const settle = host.settleBeforeRead?.(t);
            if (settle !== undefined && settle > t) {
              // Let the solver catch up with this slice's outputs; the read runs again on resume.
              n--;
              return { type: 'budget', resumeAt: settle };
            }
            m[sp - 1] = host.digitalRead(pin, t) ? 1 : 0;
            pc++;
            break;
          }
          case 93 /* AWRITE */: {
            const value = m[--sp]!;
            const pin = m[--sp]!;
            n++;
            used++;
            checkDigitalPin(pin, 'analogWrite');
            host.analogWrite(pin, value, this.base + n * dt);
            pc++;
            break;
          }
          case 94 /* AREAD */: {
            const pin = m[sp - 1]!;
            n++;
            used++;
            if (!pins.analog(pin)) throw new Trap('pin', { pin, function: 'analogRead' });
            const t = this.base + n * dt;
            const settle = host.settleBeforeRead?.(t);
            if (settle !== undefined && settle > t) {
              n--;
              return { type: 'budget', resumeAt: settle };
            }
            m[sp - 1] = (host.analogRead(pin, t) << 16) >> 16;
            pc++;
            break;
          }
          case 95 /* DELAY */:
          case 96 /* DELAYUS */: {
            const amount = m[--sp]!;
            const scale = code[pc] === 95 /* DELAY */ ? 1e3 : 1e6;
            n++;
            used++;
            pc++;
            if (amount > 0) {
              const resumeAt = this.base + n * dt + amount / scale;
              if (!this.inHandler) {
                // An interrupt during the delay must not end it early (see RET).
                this.delayFrom = this.base + n * dt;
                this.delayUntil = resumeAt;
              }
              this.base = resumeAt;
              n = 0;
              return { type: 'delay', resumeAt };
            }
            break;
          }
          case 97 /* MILLIS */:
          case 98 /* MICROS */: {
            n++;
            used++;
            const t = this.base + n * dt;
            m[sp++] =
              code[pc] === 97 /* MILLIS */
                ? Math.floor(t * 1e3 + 1e-9) >>> 0
                : Math.floor(t * 1e6 + 1e-6) >>> 0;
            pc++;
            break;
          }
          case 99 /* MAP */: {
            n++;
            used++;
            const outMax = m[--sp]!;
            const outMin = m[--sp]!;
            const inMax = m[--sp]!;
            const inMin = m[--sp]!;
            const x = m[sp - 1]!;
            const span = (inMax - inMin) | 0;
            if (span === 0) throw new Trap('divisionByZero', {});
            const scaled = Math.imul((x - inMin) | 0, (outMax - outMin) | 0);
            m[sp - 1] = (Math.trunc(scaled / span) + outMin) | 0;
            pc++;
            break;
          }
          case 100 /* SQRT */:
          case 102 /* SIN */:
          case 103 /* COS */: {
            n++;
            used++;
            const x = m[sp - 1]!;
            const o = code[pc];
            m[sp - 1] = Math.fround(
              o === 100 /* SQRT */ ? Math.sqrt(x) : o === 102 /* SIN */ ? Math.sin(x) : Math.cos(x),
            );
            pc++;
            break;
          }
          case 101 /* POW */: {
            n++;
            used++;
            const b = m[--sp]!;
            m[sp - 1] = Math.fround(Math.pow(m[sp - 1]!, b));
            pc++;
            break;
          }
          case 104 /* RANDOM1 */:
          case 105 /* RANDOM2 */: {
            n++;
            used++;
            let low = 0;
            let range: number;
            if (code[pc] === 105 /* RANDOM2 */) {
              const high = m[--sp]!;
              low = m[sp - 1]!;
              // Arduino: random(min, max) is min when min >= max.
              range = low >= high ? 0 : (high - low) | 0;
            } else {
              range = m[sp - 1]!;
            }
            const r = range === 0 ? 0 : ((this.prng.nextUint32() >>> 1) % range) + 0;
            m[sp - 1] = (r + low) | 0;
            pc++;
            break;
          }
          case 106 /* RANDSEED */: {
            n++;
            used++;
            const seed = m[--sp]!;
            // Arduino ignores randomSeed(0).
            if (seed !== 0) this.prng = createPrng(seed);
            pc++;
            break;
          }
          case 107 /* SBEGIN */: {
            n++;
            used++;
            const baud = m[--sp]!;
            host.serialBegin?.(code[pc + 1]!, baud, this.base + n * dt);
            pc += 2;
            break;
          }
          case 108 /* PRINT */:
          case 109 /* PRINTF */: {
            const format = code[pc] === 109 /* PRINTF */ ? m[--sp]! : undefined;
            const value = m[--sp]!;
            n++;
            used++;
            let text = this.format(code[pc + 1]!, value, format);
            if (code[pc + 2] === 1) text += '\r\n';
            this.write(code[pc + 3]!, text, this.base + n * dt);
            pc += 4;
            break;
          }
          case 110 /* PRINTS */: {
            n++;
            used++;
            let text = this.strings[code[pc + 1]!] ?? '';
            if (code[pc + 2] === 1) text += '\r\n';
            this.write(code[pc + 3]!, text, this.base + n * dt);
            pc += 4;
            break;
          }
          case 112 /* SLIT */:
            m[sp++] = code[pc + 1]! + 1;
            pc += 2;
            break;
          case 113 /* TOSTR */: {
            const format = code[pc + 2] === 1 ? m[--sp]! : undefined;
            m[sp - 1] = this.makeString(this.format(code[pc + 1]!, m[sp - 1]!, format));
            pc += 3;
            break;
          }
          case 114 /* STRCAT */: {
            const b = this.text(m[--sp]!);
            const a = this.text(m[sp - 1]!);
            // Too long: the String stays as it was, as on an Uno that has run out of memory.
            if (a.length + b.length <= MAX_STRING_LENGTH) m[sp - 1] = this.makeString(a + b);
            pc++;
            break;
          }
          case 115 /* STREQ */: {
            const b = this.text(m[--sp]!);
            m[sp - 1] = this.text(m[sp - 1]!) === b ? 1 : 0;
            pc++;
            break;
          }
          case 116 /* STRFN */: {
            const count = code[pc + 2]!;
            const args = Array.from(m.subarray(sp - count, sp));
            sp -= count;
            const result = stringMethod(code[pc + 1]!, this.text(m[sp - 1]!), args, (h) =>
              this.text(h),
            );
            m[sp - 1] = typeof result === 'string' ? this.makeString(result) : result;
            pc += 3;
            break;
          }
          case 117 /* IRQ */: {
            n++;
            used++;
            this.irqEnabled = code[pc + 1] === 1;
            pc += 2;
            // interrupts() with a handler waiting: end the slice so it runs now.
            if (this.interruptPending) return { type: 'budget', resumeAt: this.base + n * dt };
            break;
          }
          case 111 /* HOSTCALL */: {
            const call = this.hostCalls[code[pc + 1]!]!;
            n++;
            used++;
            const t = this.base + n * dt;
            let args: HostArg[] = Array.from(m.subarray(sp - call.argCount, sp));
            if (call.arrayArgs) args = this.arrayArgs(args, call.arrayArgs);
            for (const i of call.stringArgs ?? []) args[i] = this.text(args[i] as number);
            if (host.call === undefined) throw new Trap('host', { reason: 'noLibrary' });
            const result = host.call(call, args, t);
            if (typeof result === 'object') {
              // Waiting (pulseIn): the arguments stay on the stack and the call runs again.
              n--;
              return { type: 'budget', resumeAt: Math.max(result.wait, t) };
            }
            sp -= call.argCount;
            if (call.returnsString) m[sp++] = this.makeString(String(result ?? ''));
            else if (call.returns) m[sp++] = typeof result === 'number' ? result : 0;
            pc += 2;
            break;
          }
          default:
            throw new Error(`Microcontroller: unknown opcode ${code[pc]} at ${pc}`);
        }
      }
    } finally {
      this.m = m;
      this.code = code;
      this.pc = pc;
      this.sp = sp;
      this.fp = fp;
      this.n = n;
      this.line = line;
    }
  }
}

/** `convert` by the compiler's numeric type code (see SCALAR_CODE in compiler.ts). */
function convertCode(k: number, v: number): number {
  switch (k) {
    case 0:
      return v !== 0 ? 1 : 0;
    case 1:
      return (v << 24) >> 24;
    case 2:
      return v & 0xff;
    case 3:
      return (v << 16) >> 16;
    case 4:
      return v & 0xffff;
    case 5:
      return v | 0;
    case 6:
      return v >>> 0;
    default:
      return Math.fround(v);
  }
}
