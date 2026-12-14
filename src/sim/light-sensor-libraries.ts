import type { I2cResult } from './bus';
import {
  APDS9960,
  BH1750,
  bh1750MeasureTime,
  decodeGesture,
  GESTURE_DIRECTIONS,
  TCS34725,
} from './light-sensors';
import type { HostArg } from './mcu';

/**
 * The board's side of the light and colour sensor libraries (#237, ADR-0092):
 * `BH1750`, `Adafruit_TCS34725` and `Adafruit_APDS9960`, whose calls mirror
 * the real Arduino libraries. Each talks to its chip byte by byte over the
 * board's `Wire` (the bus hub carries it, ADR-0063), so a wrong address,
 * swapped lines, missing pull-ups or no common ground lose the message here
 * as they would on a real board. The TCS3200 needs no library: a Program
 * reads it with `pulseIn`.
 *
 * Methods with C out-parameters (`getRawData(&r, &g, &b, &c)`) leave their
 * values here; the compiler then asks for each with a `Class.method#i` call
 * and stores it in the variable (see `MethodSignature.out`).
 */

/** What the libraries need from the board's `Wire`. */
export interface WireAccess {
  /** Whether the Program has called `Wire.begin()`. */
  begun(): boolean;
  /** A write transaction: 0 sent, 2 nobody answered, 4 the bus failed. */
  write(address: number, bytes: readonly number[], time: number): I2cResult;
  /** A read transaction: the bytes, none if nothing answered. */
  read(address: number, count: number, time: number): number[];
}

type Result = number | { wait: number } | undefined;

interface Pending {
  readonly method: string;
  readonly until: number;
  readonly result: number;
}

interface SensorState {
  address: number;
  /** BH1750: the mode set, 0 for none (UNCONFIGURED). */
  mode: number;
  mtreg: number;
  configuredAt: number;
  /** TCS34725 and APDS-9960: ATIME as set. */
  atime: number;
  gain: number;
  /** Values a method with out-parameters left for `#i` calls. */
  outs: number[];
  /** A call that is waiting (a library `delay`): it finishes when called again after `until`. */
  pending: Pending | null;
}

const num = (a: HostArg | undefined, fallback = 0): number =>
  typeof a === 'number' ? a : fallback;

/** The Adafruit libraries' colour temperature (K) from raw red, green and blue (McCamy's formula). */
export function colourTemperature(r: number, g: number, b: number): number {
  const X = -0.14282 * r + 1.54924 * g + -0.95641 * b;
  const Y = -0.32466 * r + 1.57837 * g + -0.73191 * b;
  const Z = -0.68202 * r + 0.77073 * g + 0.56332 * b;
  const sum = X + Y + Z;
  if (sum === 0) return 0;
  const xc = X / sum;
  const yc = Y / sum;
  const n = (xc - 0.332) / (0.1858 - yc);
  const cct = 449 * n ** 3 + 3525 * n ** 2 + 6823.3 * n + 5520.33;
  return Number.isFinite(cct) ? Math.max(0, Math.min(65535, Math.trunc(cct))) & 0xffff : 0;
}

/** The Adafruit libraries' lux from raw red, green and blue (the CIE Y of their matrix). */
export function colourLux(r: number, g: number, b: number): number {
  const y = -0.32466 * r + 1.57837 * g + -0.73191 * b;
  return Math.max(0, Math.min(65535, Math.trunc(y)));
}

/** `calculateColorTemperature_dn40`: colour temperature with the IR part taken out (DN40). */
export function colourTemperatureDn40(
  r: number,
  g: number,
  b: number,
  c: number,
  atime: number,
): number {
  if (c === 0) return 0;
  const cycles = 256 - atime;
  let sat = cycles > 63 ? 65535 : 1024 * cycles;
  if (cycles <= 63) sat -= Math.trunc(sat / 4);
  if (c >= sat) return 0;
  const ir = r + g + b > c ? Math.trunc((r + g + b - c) / 2) : 0;
  const r2 = (r - ir) & 0xffff;
  const b2 = (b - ir) & 0xffff;
  if (r2 === 0) return 0;
  return (Math.trunc((3810 * b2) / r2) + 1391) & 0xffff;
}

/** The C libraries' gesture values: 0 none, then APDS9960_UP, DOWN, LEFT, RIGHT. */
export const APDS9960_GESTURE_CODES = { none: 0, up: 1, down: 2, left: 3, right: 4 } as const;

export function lightSensorLibraries(wire: WireAccess) {
  const states = new Map<number, SensorState>();

  const state = (object: number, address: number): SensorState => {
    let s = states.get(object);
    if (s === undefined) {
      s = {
        address,
        mode: 0,
        mtreg: BH1750.defaultMtreg,
        configuredAt: 0,
        atime: 0xff,
        gain: 0,
        outs: [],
        pending: null,
      };
      states.set(object, s);
    }
    return s;
  };

  const send = (address: number, bytes: readonly number[], time: number) =>
    wire.begun() ? wire.write(address, bytes, time) : 4;
  const receive = (address: number, count: number, time: number) =>
    wire.begun() ? wire.read(address, count, time) : [];

  /**
   * A call that ends with the library's `delay`: `act` runs once, then the
   * call waits until `delay` has passed and gives `act`'s result.
   */
  const delayed = (
    s: SensorState,
    method: string,
    time: number,
    delay: number,
    act: () => number,
  ): Result => {
    if (s.pending !== null && s.pending.method === method) {
      if (time < s.pending.until - 1e-12) return { wait: s.pending.until };
      const { result } = s.pending;
      s.pending = null;
      return result;
    }
    const result = act();
    if (delay <= 0) return result;
    s.pending = { method, until: time + delay, result };
    return { wait: s.pending.until };
  };

  // ---- BH1750 (claws/BH1750) ---------------------------------------------------------

  const bh1750 = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    if (m === 'new') {
      state(object, num(args[0], 0x23) & 0x7f);
      return 0;
    }
    const s = states.get(object);
    if (s === undefined) return undefined;
    const configure = (mode: number) => {
      const valid = [0x10, 0x11, 0x13, 0x20, 0x21, 0x23].includes(mode);
      if (!valid) return 0;
      const ok = send(s.address, [mode], time) === 0;
      if (ok) {
        s.mode = mode;
        s.configuredAt = time;
      }
      return ok ? 1 : 0;
    };
    switch (m) {
      case 'begin':
        if (args.length >= 2) s.address = num(args[1]) & 0x7f;
        return configure(args.length >= 1 ? num(args[0]) : BH1750.continuousHigh);
      case 'configure':
        return configure(num(args[0]));
      case 'setMTreg': {
        const mt = num(args[0]);
        if (mt < 31 || mt > 254) return 0;
        const hi = send(s.address, [0x40 | (mt >> 5)], time);
        const lo = send(s.address, [0x60 | (mt & 0x1f)], time);
        if (hi !== 0 || lo !== 0) return 0;
        s.mtreg = mt;
        // A new measurement time needs the mode sent again.
        if (s.mode !== 0) configure(s.mode);
        return 1;
      }
      case 'measurementReady': {
        if (s.mode === 0) return 0;
        // With maxWait, the datasheet's longest time rather than its typical one.
        const typical = bh1750MeasureTime(s.mode, s.mtreg);
        const wait = num(args[0]) !== 0 ? typical * 1.5 : typical;
        return time - s.configuredAt >= wait - 1e-12 ? 1 : 0;
      }
      case 'readLightLevel': {
        if (s.mode === 0) return -2;
        const bytes = receive(s.address, 2, time);
        if (bytes.length < 2) return -1;
        // measurementReady counts from the last read, as the library does.
        s.configuredAt = time;
        let level = (bytes[0]! << 8) | bytes[1]!;
        if (s.mtreg !== BH1750.defaultMtreg) level *= BH1750.defaultMtreg / s.mtreg;
        if (s.mode === 0x11 || s.mode === 0x21) level /= 2;
        return Math.fround(level / 1.2);
      }
    }
    return undefined;
  };

  // ---- Adafruit_TCS34725 ----------------------------------------------------------------

  const tcsCommand = TCS34725.command;
  const tcsWrite8 = (s: SensorState, reg: number, value: number, time: number) =>
    send(s.address, [tcsCommand | reg, value & 0xff], time);
  const tcsRead = (s: SensorState, reg: number, count: number, time: number) => {
    if (send(s.address, [tcsCommand | reg], time) !== 0) return [];
    return receive(s.address, count, time);
  };
  const tcsIntegration = (s: SensorState) => ((256 - s.atime) * 12) / 5 / 1000;
  const tcsRaw = (s: SensorState, time: number) => {
    const bytes = tcsRead(s, TCS34725.CDATAL, 8, time);
    const word = (i: number) => (bytes.length === 8 ? bytes[i]! | (bytes[i + 1]! << 8) : 0);
    // Out-parameters: r, g, b, c, from registers C, R, G, B.
    s.outs = [word(2), word(4), word(6), word(0)];
  };
  const tcsEnable = (s: SensorState, time: number) => {
    tcsWrite8(s, TCS34725.ENABLE, TCS34725.PON, time);
    tcsWrite8(s, TCS34725.ENABLE, TCS34725.PON | TCS34725.AEN, time);
  };
  const tcsModify = (s: SensorState, set: boolean, bit: number, time: number) => {
    const now = tcsRead(s, TCS34725.ENABLE, 1, time)[0] ?? 0;
    tcsWrite8(s, TCS34725.ENABLE, set ? now | bit : now & ~bit, time);
  };

  const tcs = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    if (m === 'new') {
      const s = state(object, 0x29);
      s.atime = num(args[0], 0xff) & 0xff;
      s.gain = num(args[1], 0) & 0x03;
      return 0;
    }
    const s = states.get(object);
    if (s === undefined) return undefined;
    if (m.includes('#')) return s.outs[Number(m.slice(m.indexOf('#') + 1))] ?? 0;
    switch (m) {
      case 'begin':
        return delayed(s, m, time, 0.003 + tcsIntegration(s), () => {
          if (args.length >= 1) s.address = num(args[0]) & 0x7f;
          const id = tcsRead(s, TCS34725.ID, 1, time)[0];
          if (id !== 0x44 && id !== 0x4d && id !== 0x10) return 0;
          tcsWrite8(s, TCS34725.ATIME, s.atime, time);
          tcsWrite8(s, TCS34725.CONTROL, s.gain, time);
          tcsEnable(s, time);
          return 1;
        });
      case 'setIntegrationTime':
        s.atime = num(args[0]) & 0xff;
        tcsWrite8(s, TCS34725.ATIME, s.atime, time);
        return 0;
      case 'setGain':
        s.gain = num(args[0]) & 0x03;
        tcsWrite8(s, TCS34725.CONTROL, s.gain, time);
        return 0;
      case 'enable':
        return delayed(s, m, time, 0.003 + tcsIntegration(s), () => (tcsEnable(s, time), 0));
      case 'disable': {
        const now = tcsRead(s, TCS34725.ENABLE, 1, time)[0] ?? 0;
        tcsWrite8(s, TCS34725.ENABLE, now & ~(TCS34725.PON | TCS34725.AEN), time);
        return 0;
      }
      case 'getRawData':
        // The library waits one integration time after reading.
        return delayed(s, m, time, tcsIntegration(s) + 0.001, () => (tcsRaw(s, time), 0));
      case 'getRawDataOneShot':
        return delayed(s, m, time, 0.003 + 2 * tcsIntegration(s) + 0.001, () => {
          tcsEnable(s, time);
          tcsRaw(s, time);
          return 0;
        });
      case 'getRGB':
        return delayed(s, m, time, tcsIntegration(s) + 0.001, () => {
          tcsRaw(s, time);
          const [r, g, b, c] = s.outs as [number, number, number, number];
          s.outs = c === 0 ? [0, 0, 0] : [r, g, b].map((v) => Math.fround((v / c) * 255));
          return 0;
        });
      case 'calculateColorTemperature':
        return colourTemperature(num(args[0]), num(args[1]), num(args[2]));
      case 'calculateColorTemperature_dn40':
        return colourTemperatureDn40(
          num(args[0]),
          num(args[1]),
          num(args[2]),
          num(args[3]),
          s.atime,
        );
      case 'calculateLux':
        return colourLux(num(args[0]), num(args[1]), num(args[2]));
      case 'setInterrupt':
        tcsModify(s, num(args[0]) !== 0, TCS34725.AIEN, time);
        return 0;
      case 'clearInterrupt':
        send(s.address, [TCS34725.command | TCS34725.clearInterrupt], time);
        return 0;
      case 'setIntLimits': {
        const low = num(args[0]);
        const high = num(args[1]);
        tcsWrite8(s, 0x04, low & 0xff, time);
        tcsWrite8(s, 0x05, low >> 8, time);
        tcsWrite8(s, 0x06, high & 0xff, time);
        tcsWrite8(s, 0x07, high >> 8, time);
        return 0;
      }
      case 'write8':
        tcsWrite8(s, num(args[0]) & 0x1f, num(args[1]), time);
        return 0;
      case 'read8':
        return tcsRead(s, num(args[0]) & 0x1f, 1, time)[0] ?? 0;
      case 'read16': {
        const b = tcsRead(s, num(args[0]) & 0x1f, 2, time);
        return b.length === 2 ? b[0]! | (b[1]! << 8) : 0;
      }
    }
    return undefined;
  };

  // ---- Adafruit_APDS9960 ------------------------------------------------------------------

  const apdsWrite = (s: SensorState, reg: number, value: number, time: number) =>
    send(s.address, [reg, value & 0xff], time);
  const apdsRead = (s: SensorState, reg: number, count: number, time: number) => {
    if (send(s.address, [reg], time) !== 0) return [];
    return receive(s.address, count, time);
  };
  const apdsModify = (s: SensorState, reg: number, bit: number, set: boolean, time: number) => {
    const now = apdsRead(s, reg, 1, time)[0] ?? 0;
    apdsWrite(s, reg, set ? now | bit : now & ~bit, time);
  };
  const on = (a: HostArg | undefined) => (a === undefined ? true : num(a) !== 0);

  const apds = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    // The class has no constructor arguments: its state starts with the first call.
    const s = state(object, 0x39);
    if (m.includes('#')) return s.outs[Number(m.slice(m.indexOf('#') + 1))] ?? 0;
    switch (m) {
      case 'begin': {
        const ms = args.length >= 1 ? num(args[0]) : 10;
        const gain = args.length >= 2 ? num(args[1]) & 0x03 : 1;
        if (args.length >= 3) s.address = num(args[2]) & 0x7f;
        if (apdsRead(s, APDS9960.ID, 1, time)[0] !== APDS9960.id) return 0;
        // Everything off, the ADC's time and gain, then power on.
        apdsWrite(s, APDS9960.ENABLE, 0, time);
        s.atime = Math.max(0, Math.min(255, 256 - Math.round(ms / 2.78)));
        apdsWrite(s, APDS9960.ATIME, s.atime, time);
        s.gain = gain;
        apdsWrite(s, APDS9960.CONTROL, gain, time);
        apdsWrite(s, APDS9960.GCONF4, 0, time);
        apdsWrite(s, APDS9960.ENABLE, APDS9960.PON, time);
        return 1;
      }
      case 'enable':
        apdsModify(s, APDS9960.ENABLE, APDS9960.PON, on(args[0]), time);
        return 0;
      case 'enableProximity':
        apdsModify(s, APDS9960.ENABLE, APDS9960.PEN, on(args[0]), time);
        return 0;
      case 'enableColor':
        apdsModify(s, APDS9960.ENABLE, APDS9960.AEN, on(args[0]), time);
        return 0;
      case 'enableGesture':
        if (!on(args[0])) apdsModify(s, APDS9960.GCONF4, APDS9960.GMODE, false, time);
        apdsModify(s, APDS9960.ENABLE, APDS9960.GEN, on(args[0]), time);
        return 0;
      case 'enableProximityInterrupt':
        apdsModify(s, APDS9960.ENABLE, APDS9960.PIEN, true, time);
        return 0;
      case 'disableProximityInterrupt':
        apdsModify(s, APDS9960.ENABLE, APDS9960.PIEN, false, time);
        return 0;
      case 'enableColorInterrupt':
        apdsModify(s, APDS9960.ENABLE, APDS9960.AIEN, true, time);
        return 0;
      case 'disableColorInterrupt':
        apdsModify(s, APDS9960.ENABLE, APDS9960.AIEN, false, time);
        return 0;
      case 'enableGestureInterrupt':
        apdsModify(s, APDS9960.GCONF4, APDS9960.GIEN, true, time);
        return 0;
      case 'disableGestureInterrupt':
        apdsModify(s, APDS9960.GCONF4, APDS9960.GIEN, false, time);
        return 0;
      case 'setProximityInterruptThreshold':
        apdsWrite(s, APDS9960.PILT, num(args[0]), time);
        apdsWrite(s, APDS9960.PIHT, num(args[1]), time);
        apdsWrite(s, APDS9960.PERS, args.length >= 3 ? num(args[2]) & 0x0f : 4, time);
        return 0;
      case 'clearInterrupt':
        send(s.address, [APDS9960.AICLEAR], time);
        return 0;
      case 'setADCIntegrationTime':
        s.atime = Math.max(0, Math.min(255, 256 - Math.round(num(args[0]) / 2.78)));
        apdsWrite(s, APDS9960.ATIME, s.atime, time);
        return 0;
      case 'getADCIntegrationTime':
        return Math.fround((256 - s.atime) * 2.78);
      case 'setADCGain':
        s.gain = num(args[0]) & 0x03;
        apdsModify(s, APDS9960.CONTROL, 0x03, false, time);
        apdsModify(s, APDS9960.CONTROL, s.gain, true, time);
        return 0;
      case 'readProximity':
        return apdsRead(s, APDS9960.PDATA, 1, time)[0] ?? 0;
      case 'gestureValid':
        return (apdsRead(s, APDS9960.GSTATUS, 1, time)[0] ?? 0) & APDS9960.GVALID ? 1 : 0;
      case 'readGesture':
        // As the library: nothing waiting is 0 at once; else it waits 30 ms and reads the FIFO.
        if (s.pending === null && !((apdsRead(s, APDS9960.GSTATUS, 1, time)[0] ?? 0) & 1))
          return APDS9960_GESTURE_CODES.none;
        return delayed(s, m, time, 0.03, () => readGesture(s, time));
      case 'colorDataReady':
        return (apdsRead(s, APDS9960.STATUS, 1, time)[0] ?? 0) & APDS9960.AVALID ? 1 : 0;
      case 'getColorData': {
        const b = apdsRead(s, APDS9960.CDATAL, 8, time);
        const word = (i: number) => (b.length === 8 ? b[i]! | (b[i + 1]! << 8) : 0);
        s.outs = [word(2), word(4), word(6), word(0)];
        return 0;
      }
      case 'calculateColorTemperature':
        return colourTemperature(num(args[0]), num(args[1]), num(args[2]));
      case 'calculateLux':
        return colourLux(num(args[0]), num(args[1]), num(args[2]));
    }
    return undefined;
  };

  /** Reads every dataset waiting in the FIFO and works out the swipe's direction. */
  const readGesture = (s: SensorState, time: number): number => {
    const level = apdsRead(s, APDS9960.GFLVL, 1, time)[0] ?? 0;
    if (level === 0) return APDS9960_GESTURE_CODES.none;
    const bytes = apdsRead(s, APDS9960.GFIFO_U, level * 4, time);
    const sets: number[][] = [];
    for (let i = 0; i + 3 < bytes.length; i += 4) sets.push(bytes.slice(i, i + 4));
    const direction = decodeGesture(sets);
    return direction === null ? APDS9960_GESTURE_CODES.none : APDS9960_GESTURE_CODES[direction];
  };

  return {
    /** A call on one of these libraries' classes, or undefined if it isn't one. */
    call(cls: string, m: string, object: number, args: readonly HostArg[], time: number): Result {
      switch (cls) {
        case 'BH1750':
          return bh1750(m, object, args, time);
        case 'Adafruit_TCS34725':
          return tcs(m, object, args, time);
        case 'Adafruit_APDS9960':
          return apds(m, object, args, time);
      }
      return undefined;
    },
    reset() {
      states.clear();
    },
  };
}

/** The gesture directions as their C codes, for Python drivers that share the decoding. */
export const GESTURE_CODES = GESTURE_DIRECTIONS.map((d) => APDS9960_GESTURE_CODES[d]);
