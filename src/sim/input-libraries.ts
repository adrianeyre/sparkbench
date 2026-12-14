import type { PinEdgeListener } from './board-libraries';
import { MPR121, MPR121_ELECTRODES } from './input-devices';
import { arrayValues, type HostArg, type HostCall } from './mcu';

/**
 * The board's side of the input parts' Built-in libraries (#242, ADR-0094),
 * mirroring the real Arduino libraries:
 *
 * - `Keypad` scans a key matrix as the real one does: rows as INPUT_PULLUP,
 *   each column driven LOW in turn and the rows read, at most every
 *   `debounceTime` ms. Each column's read waits for the solver, so the scan
 *   sees the Circuit, ghost keys and all. Keys keep the real library's list
 *   of up to ten and its IDLE → PRESSED → HOLD → RELEASED states.
 * - `Encoder` counts every edge on both Pins (four counts a click), as the
 *   real one does on interrupt Pins, with its state table.
 * - `Adafruit_MPR121` talks to an MPR121-style touch controller over `Wire`.
 *
 * The Python modules (`python/input-modules.ts`) use the same encoder and
 * MPR121 code.
 */

/** What the libraries need from the board: its Pins by Program number, and `Wire`. */
export interface InputHost {
  pinMode(pin: number, mode: 'input' | 'output' | 'inputPullup', time: number): void;
  digitalWrite(pin: number, high: boolean, time: number): void;
  digitalRead(pin: number, time: number): boolean;
  /** When a read must wait for the solver to see this slice's drives, the time to carry on at. */
  settleBeforeRead?(time: number): number | undefined;
  /** Calls `listener` at each edge of a Pin (by Program number); returns what stops it. */
  watchPin?(pin: number, listener: PinEdgeListener): () => void;
  /** A `Wire` call (`TwoWire.beginTransmission` …), as C makes it. */
  wire(name: string, args: readonly HostArg[], time: number): unknown;
}

// ---- Keypad ---------------------------------------------------------------

/** The Keypad library's key states and `NO_KEY`. */
export const KEY_STATES = { IDLE: 0, PRESSED: 1, HOLD: 2, RELEASED: 3 } as const;
export const NO_KEY = 0;
/** Keys the Keypad library tracks at once. */
const LIST_MAX = 10;

interface Key {
  char: number;
  code: number;
  state: number;
  changed: boolean;
}

interface KeypadState {
  readonly keymap: readonly number[];
  readonly rows: readonly number[];
  readonly cols: readonly number[];
  debounce: number;
  hold: number;
  /** When the keys were last scanned (ms), and when the last key went down (ms). */
  scannedAt: number;
  holdTimer: number;
  readonly keys: Key[];
  /** A scan under way: the column being read and the rows found so far. */
  scan: { col: number; readonly bits: boolean[][] } | null;
  /** Whether the last `getKeys` found a change (kept while a scan waits). */
  activity: boolean;
}

const idleKey = (): Key => ({ char: NO_KEY, code: -1, state: KEY_STATES.IDLE, changed: false });

const num = (a: HostArg | undefined): number => (typeof a === 'number' ? a : 0);
/** An array argument's elements (a keypad's key map and Pins, #242). */
const list = (a: HostArg | undefined): readonly number[] =>
  typeof a === 'object' ? arrayValues(a) : [];

// ---- Encoder --------------------------------------------------------------

/**
 * The real Encoder library's table: index `new2 new1 old2 old1` (pin 2's and
 * pin 1's levels now and before) → change in position.
 */
const ENCODER_TABLE = [0, 1, -1, 2, -1, 0, -2, 1, 1, -2, 0, -1, 2, -1, 1, 0];

/**
 * A quadrature decoder that counts every edge of two Pins (four a click):
 * `update(pin1, pin2)` with their levels now gives the change since the last.
 */
export function quadratureCounter(pin1: boolean, pin2: boolean) {
  let state = (pin1 ? 1 : 0) | (pin2 ? 2 : 0);
  return (now1: boolean, now2: boolean): number => {
    const next = (now1 ? 1 : 0) | (now2 ? 2 : 0);
    const delta = ENCODER_TABLE[(next << 2) | state]!;
    state = next;
    return delta;
  };
}

interface EncoderState {
  position: number;
  readonly stop: (() => void)[];
}

// ---- MPR121 ---------------------------------------------------------------

/** The MPR121 registers the drivers write after a reset, as the Adafruit library does. */
const MPR121_SETUP: readonly (readonly [number, number])[] = [
  [0x2b, 0x01], // MHDR
  [0x2c, 0x01], // NHDR
  [0x2d, 0x0e], // NCLR
  [0x2e, 0x00], // FDLR
  [0x2f, 0x01], // MHDF
  [0x30, 0x05], // NHDF
  [0x31, 0x01], // NCLF
  [0x32, 0x00], // FDLF
  [0x33, 0x00], // NHDT
  [0x34, 0x00], // NCLT
  [0x35, 0x00], // FDLT
  [0x5b, 0x00], // DEBOUNCE
  [MPR121.config1, 0x10],
  [MPR121.config2, 0x20],
];
/** ECR to start measuring: baseline tracking on, all 12 electrodes. */
export const MPR121_RUN = 0x8f;

/** Why talking to an MPR121 failed: nothing answered, or the bus failed. */
export class Mpr121Error extends Error {
  constructor(readonly reason: 'noDevice' | 'bus' | 'notFound') {
    super(reason);
  }
}

/**
 * An MPR121 driver over `Wire`, shared by C's `Adafruit_MPR121` and Python's
 * `mpr121`. Every call throws `Mpr121Error` when the transaction fails.
 */
export function mpr121Driver(
  wire: (name: string, args: readonly HostArg[]) => unknown,
  address: number,
) {
  const end = (result: unknown) => {
    if (result === 2) throw new Mpr121Error('noDevice');
    if (result !== 0) throw new Mpr121Error('bus');
  };
  const write = (register: number, value: number) => {
    wire('TwoWire.beginTransmission', [address]);
    wire('TwoWire.write', [register & 0xff]);
    wire('TwoWire.write', [value & 0xff]);
    end(wire('TwoWire.endTransmission', []));
  };
  const read = (register: number, count: number): number[] => {
    wire('TwoWire.beginTransmission', [address]);
    wire('TwoWire.write', [register & 0xff]);
    end(wire('TwoWire.endTransmission', [0]));
    const got = num(wire('TwoWire.requestFrom', [address, count]) as HostArg);
    if (got < count) throw new Mpr121Error('noDevice');
    return Array.from({ length: count }, () => num(wire('TwoWire.read', []) as HostArg) & 0xff);
  };
  const read16 = (register: number) => {
    const [lo, hi] = read(register, 2);
    return lo! | (hi! << 8);
  };
  /** Writes a register with the controller stopped, as the chip only takes them then. */
  const writeStopped = (register: number, value: number) => {
    const ecr = read(MPR121.ecr, 1)[0]!;
    if (register !== MPR121.ecr && ecr !== 0) write(MPR121.ecr, 0);
    write(register, value);
    if (register !== MPR121.ecr && ecr !== 0) write(MPR121.ecr, ecr);
  };
  const setThresholds = (touch: number, release: number, electrode?: number) => {
    const ecr = read(MPR121.ecr, 1)[0]!;
    if (ecr !== 0) write(MPR121.ecr, 0);
    const which = electrode === undefined ? [...Array(MPR121_ELECTRODES).keys()] : [electrode];
    for (const e of which) {
      write(MPR121.thresholds + 2 * e, touch);
      write(MPR121.thresholds + 2 * e + 1, release);
    }
    if (ecr !== 0) write(MPR121.ecr, ecr);
  };
  return {
    /** Resets and starts the controller; `notFound` if its CONFIG2 isn't the reset value. */
    begin(touch = 12, release = 6) {
      write(MPR121.softReset, 0x63);
      write(MPR121.ecr, 0);
      if (read(MPR121.config2, 1)[0] !== 0x24) throw new Mpr121Error('notFound');
      setThresholds(touch, release);
      for (const [register, value] of MPR121_SETUP) write(register, value);
      write(MPR121.ecr, MPR121_RUN);
    },
    touched: () => read16(MPR121.touchStatus) & 0x0fff,
    filtered: (e: number) => read16(MPR121.filtered + 2 * e) & 0x3ff,
    baseline: (e: number) => read(MPR121.baseline + e, 1)[0]! << 2,
    setThresholds,
    readRegister8: (register: number) => read(register, 1)[0]!,
    readRegister16: read16,
    writeRegister: writeStopped,
  };
}

// ---- The libraries ----------------------------------------------------------

export function inputLibraries(host: InputHost) {
  const keypads = new Map<number, KeypadState>();
  const encoders = new Map<number, EncoderState>();
  const touch = new Map<number, ReturnType<typeof mpr121Driver>>();

  /** Sets a key's new state, as the real `transitionTo`. */
  const transition = (k: Key, state: number) => {
    k.state = state;
    k.changed = true;
  };

  const nextKeyState = (kp: KeypadState, k: Key, closed: boolean, ms: number) => {
    k.changed = false;
    switch (k.state) {
      case KEY_STATES.IDLE:
        if (closed) {
          transition(k, KEY_STATES.PRESSED);
          kp.holdTimer = ms;
        }
        break;
      case KEY_STATES.PRESSED:
        if (ms - kp.holdTimer > kp.hold) transition(k, KEY_STATES.HOLD);
        else if (!closed) transition(k, KEY_STATES.RELEASED);
        break;
      case KEY_STATES.HOLD:
        if (!closed) transition(k, KEY_STATES.RELEASED);
        break;
      case KEY_STATES.RELEASED:
        transition(k, KEY_STATES.IDLE);
        break;
    }
  };

  /** The real `updateList`: forget idle keys, add new ones, step every key's state. */
  const updateList = (kp: KeypadState, bits: readonly boolean[][], ms: number): boolean => {
    for (const k of kp.keys) if (k.state === KEY_STATES.IDLE) Object.assign(k, idleKey());
    kp.rows.forEach((_, r) =>
      kp.cols.forEach((_, c) => {
        const closed = bits[r]?.[c] ?? false;
        const code = r * kp.cols.length + c;
        const at = kp.keys.findIndex((k) => k.code === code);
        if (at >= 0) nextKeyState(kp, kp.keys[at]!, closed, ms);
        else if (closed) {
          const free = kp.keys.find((k) => k.char === NO_KEY);
          if (free) {
            free.char = kp.keymap[code] ?? NO_KEY;
            free.code = code;
            free.state = KEY_STATES.IDLE;
            nextKeyState(kp, free, closed, ms);
          }
        }
      }),
    );
    return kp.keys.some((k) => k.changed);
  };

  /**
   * `getKeys()`: scans (if `debounceTime` has passed) and updates the keys.
   * A scan reads one column per call, waiting for the solver between, so it
   * returns `{ wait }` until the last column is in.
   */
  const getKeys = (kp: KeypadState, time: number): boolean | { wait: number } => {
    const ms = time * 1000;
    if (kp.scan === null) {
      if (!(ms - kp.scannedAt > kp.debounce)) return false;
      for (const row of kp.rows) host.pinMode(row, 'inputPullup', time);
      kp.scan = { col: 0, bits: kp.rows.map(() => kp.cols.map(() => false)) };
      if (kp.cols.length > 0) {
        host.pinMode(kp.cols[0]!, 'output', time);
        host.digitalWrite(kp.cols[0]!, false, time);
      }
    }
    const scan = kp.scan;
    while (scan.col < kp.cols.length) {
      const settle = host.settleBeforeRead?.(time);
      if (settle !== undefined) return { wait: settle };
      const col = kp.cols[scan.col]!;
      // A pressed key joins its row to the LOW column: active low.
      kp.rows.forEach((row, r) => (scan.bits[r]![scan.col] = !host.digitalRead(row, time)));
      host.digitalWrite(col, true, time);
      host.pinMode(col, 'input', time);
      scan.col += 1;
      if (scan.col < kp.cols.length) {
        host.pinMode(kp.cols[scan.col]!, 'output', time);
        host.digitalWrite(kp.cols[scan.col]!, false, time);
      }
    }
    kp.scan = null;
    kp.activity = updateList(kp, scan.bits, ms);
    kp.scannedAt = ms;
    return kp.activity;
  };

  const keypadCall = (m: string, object: number, args: readonly HostArg[], time: number) => {
    if (m === 'new') {
      const rows = list(args[1]).slice(0, Math.max(0, num(args[3])));
      const cols = list(args[2]).slice(0, Math.max(0, num(args[4])));
      keypads.set(object, {
        keymap: list(args[0]),
        rows,
        cols,
        debounce: 10,
        hold: 500,
        scannedAt: -Infinity,
        holdTimer: 0,
        keys: Array.from({ length: LIST_MAX }, idleKey),
        scan: null,
        activity: false,
      });
      return 0;
    }
    const kp = keypads.get(object);
    if (kp === undefined) return undefined;
    const first = kp.keys[0]!;
    switch (m) {
      case 'getKeys': {
        const found = getKeys(kp, time);
        return typeof found === 'object' ? found : found ? 1 : 0;
      }
      case 'getKey':
      case 'waitForKey': {
        const found = getKeys(kp, time);
        if (typeof found === 'object') return found;
        if (found && first.changed && first.state === KEY_STATES.PRESSED) return first.char;
        // waitForKey blocks until a key: the board sleeps until the next scan is due.
        if (m === 'waitForKey') return { wait: (kp.scannedAt + kp.debounce) / 1000 + 1e-6 };
        return NO_KEY;
      }
      case 'getState':
        return first.state;
      case 'keyStateChanged':
        return first.changed ? 1 : 0;
      case 'isPressed': {
        const char = num(args[0]);
        return kp.keys.some((k) => k.char === char && k.state === KEY_STATES.PRESSED && k.changed)
          ? 1
          : 0;
      }
      case 'numKeys':
        return kp.keys.filter((k) => k.char !== NO_KEY).length;
      case 'setDebounceTime':
        kp.debounce = Math.max(1, num(args[0]));
        return 0;
      case 'setHoldTime':
        kp.hold = num(args[0]);
        return 0;
    }
    return undefined;
  };

  const encoderCall = (m: string, object: number, args: readonly HostArg[], time: number) => {
    if (m === 'new') {
      const [pin1, pin2] = [num(args[0]), num(args[1])];
      // The real library turns both pull-ups on.
      host.pinMode(pin1, 'inputPullup', time);
      host.pinMode(pin2, 'inputPullup', time);
      const state: EncoderState = { position: 0, stop: [] };
      const count = quadratureCounter(host.digitalRead(pin1, time), host.digitalRead(pin2, time));
      const edge = (_high: boolean, at: number) => {
        state.position += count(host.digitalRead(pin1, at), host.digitalRead(pin2, at));
      };
      for (const p of [pin1, pin2]) {
        const stop = host.watchPin?.(p, edge);
        if (stop) state.stop.push(stop);
      }
      encoders.get(object)?.stop.forEach((s) => s());
      encoders.set(object, state);
      return 0;
    }
    const e = encoders.get(object);
    if (e === undefined) return undefined;
    switch (m) {
      case 'read':
        return e.position | 0;
      case 'write':
        e.position = num(args[0]) | 0;
        return 0;
      case 'readAndReset': {
        const p = e.position | 0;
        e.position = 0;
        return p;
      }
    }
    return undefined;
  };

  const touchCall = (m: string, object: number, args: readonly HostArg[], time: number) => {
    const wire = (name: string, a: readonly HostArg[]) => host.wire(name, a, time);
    if (m === 'new') return 0;
    try {
      switch (m) {
        case 'begin': {
          wire('TwoWire.begin', []);
          const driver = mpr121Driver(wire, args.length > 0 ? num(args[0]) & 0x7f : 0x5a);
          touch.set(object, driver);
          driver.begin(args.length > 2 ? num(args[2]) : 12, args.length > 3 ? num(args[3]) : 6);
          return 1;
        }
      }
      const driver = touch.get(object);
      // Before begin(), nothing has been set up: the real library reads garbage or 0.
      if (driver === undefined) return 0;
      switch (m) {
        case 'touched':
          return driver.touched();
        case 'filteredData':
          return num(args[0]) < MPR121_ELECTRODES ? driver.filtered(num(args[0])) : 0;
        case 'baselineData':
          return num(args[0]) < MPR121_ELECTRODES ? driver.baseline(num(args[0])) : 0;
        case 'setThresholds':
          driver.setThresholds(num(args[0]) & 0xff, num(args[1]) & 0xff);
          return 0;
        case 'readRegister8':
          return driver.readRegister8(num(args[0]));
        case 'readRegister16':
          return driver.readRegister16(num(args[0]));
        case 'writeRegister':
          driver.writeRegister(num(args[0]), num(args[1]));
          return 0;
      }
    } catch (error) {
      if (!(error instanceof Mpr121Error)) throw error;
      // As the real library: begin() is false, and reads give 0 when nothing answers.
      return 0;
    }
    return undefined;
  };

  return {
    /** A library call, or undefined if none here has it. */
    call(call: HostCall, args: readonly HostArg[], time: number) {
      const dot = call.name.indexOf('.');
      if (dot < 0) return undefined;
      const cls = call.name.slice(0, dot);
      const m = call.name.slice(dot + 1);
      switch (cls) {
        case 'Keypad':
          return keypadCall(m, call.object, args, time);
        case 'Encoder':
          return encoderCall(m, call.object, args, time);
        case 'Adafruit_MPR121':
          return touchCall(m, call.object, args, time);
      }
      return undefined;
    },
    /** Power-up: every object forgotten (the board stops watching Pins itself). */
    reset() {
      keypads.clear();
      encoders.clear();
      touch.clear();
    },
  };
}

export type InputLibraries = ReturnType<typeof inputLibraries>;
