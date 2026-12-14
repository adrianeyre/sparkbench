import type { BoardHost } from './board-libraries';
import {
  hx711Devices,
  HX711_SETTLE_CONVERSIONS,
  INA219_DEFAULT_CONFIG,
  INA219_REGISTERS,
  MAX30102_PART_ID,
  MAX30102_REGISTERS,
  type Hx711Device,
} from './force-sensors';
import type { HostArg } from './mcu';

/**
 * The board's side of the #240 Built-in libraries (ADR-0062, ADR-0093):
 *
 * - `HX711` (the widely used Arduino HX711 library: `begin`, `tare`,
 *   `set_scale`, `get_units` …). It finds the HX711 on its DT and SCK Pins'
 *   Nets through the bus hub and clocks conversions out of it, each one
 *   waiting for the next conversion (10 a second), so `get_units(10)` takes a
 *   second as on a real board.
 * - `Adafruit_INA219`, through the board's `Wire` and the INA219's registers.
 * - `MAX30105` (SparkFun's library for the MAX30102 and MAX30105) with
 *   `heartRate.h`'s `checkForBeat`, through `Wire` and the FIFO.
 *
 * Python's `hx711`, `ina219` and `max30102` modules use these same libraries.
 */

/** What the libraries use of the board's `Wire` (ADR-0063). */
export interface WireAccess {
  /** Starts the bus, as each library's `begin` does. */
  begin(): void;
  /** A write transaction: 0 sent, 2 nothing answered, 4 the bus failed. */
  write(address: number, bytes: readonly number[], time: number): number;
  /** A read transaction: the bytes that came back (none if nothing answered). */
  read(address: number, count: number, time: number): number[];
}

/** Why an HX711 library object reads nothing, for Diagnoses. */
export const HX711_PROBLEMS = { notFound: 1, swapped: 2, noCommonGround: 3 } as const;

interface Hx711State {
  dout: number;
  sck: number;
  /** The gain the next conversion is read at (and the pulses after each read). */
  gain: number;
  offset: number;
  scale: number;
  /** The time of the last conversion read, so the next read waits for a newer one. */
  consumed: number;
  /** When powered down, the time (null while running). */
  down: number | null;
  /** When it was last powered up by `power_up`. */
  upAt: number;
  /** An average in progress across waits: readings left and their sum. */
  average: { left: number; sum: number; times: number } | null;
  problem: number;
  /** Waiting for a missing HX711 until this time, then reading 0. */
  giveUpAt: number | null;
}

interface Ina219State {
  address: number;
  calibration: number;
  config: number;
  currentDivider: number;
  powerMultiplier: number;
  ok: boolean;
}

/** SparkFun's library keeps the last four samples. */
const STORAGE_SIZE = 4;

interface Max30105State {
  address: number;
  activeLeds: number;
  /** Seconds between samples, as `setup` configured them. */
  period: number;
  red: number[];
  ir: number[];
  green: number[];
  head: number;
  tail: number;
  /** When `check` last found new samples, and a wait in progress for `safeCheck`. */
  lastNew: number;
  deadline: number | null;
}

const num = (a: HostArg | undefined): number => (typeof a === 'number' ? a : 0);
const int16 = (n: number) => ((Math.trunc(n) & 0xffff) << 16) >> 16;
const int32 = (n: number) => Math.trunc(n) | 0;
const SAMPLE_RATE_CODES: Readonly<Record<number, number>> = {
  50: 0,
  100: 1,
  200: 2,
  400: 3,
  800: 4,
  1000: 5,
  1600: 6,
  3200: 7,
};
const PULSE_WIDTH_CODES: Readonly<Record<number, number>> = { 69: 0, 118: 1, 215: 2, 411: 3 };
const ADC_RANGE_CODES: Readonly<Record<number, number>> = { 2048: 0, 4096: 1, 8192: 2, 16384: 3 };
const AVERAGE_CODES: Readonly<Record<number, number>> = { 1: 0, 2: 1, 4: 2, 8: 3, 16: 4, 32: 5 };

/** heartRate.h's FIR low-pass coefficients. */
const FIR = [172, 321, 579, 927, 1360, 1858, 2390, 2916, 3391, 3768, 4012, 4096] as const;

/**
 * `checkForBeat` from SparkFun's heartRate.h (the PBA algorithm): a DC
 * estimate, a low-pass FIR, and a beat at each rising zero crossing of what's
 * left when the swing since the last one is between 20 and 1000. As in the
 * C, the sample goes into the DC estimate as 16 bits and the filter is 16-bit.
 */
export function beatDetector() {
  let acMax = 20;
  let acMin = -20;
  let current = 0;
  let previous = 0;
  let signalMin = 0;
  let signalMax = 0;
  let positiveEdge = 0;
  let negativeEdge = 0;
  let average = 0;
  const cbuf = new Int16Array(32);
  let offset = 0;
  const dcEstimate = (x: number) => {
    average = int32(average + ((((x & 0xffff) << 15) - average) >> 4));
    return int16(average >> 15);
  };
  const lowPass = (din: number) => {
    cbuf[offset] = din;
    let z = FIR[11] * cbuf[(offset - 11) & 0x1f]!;
    for (let i = 0; i < 11; i++)
      z += FIR[i]! * (cbuf[(offset - i) & 0x1f]! + cbuf[(offset - 22 + i) & 0x1f]!);
    offset = (offset + 1) % 32;
    return int16(z >> 15);
  };
  return {
    check(sample: number): boolean {
      let beat = false;
      previous = current;
      const estimate = dcEstimate(sample);
      current = lowPass(int16(sample - estimate));
      if (previous < 0 && current >= 0) {
        acMax = signalMax;
        acMin = signalMin;
        positiveEdge = 1;
        negativeEdge = 0;
        signalMax = 0;
        if (acMax - acMin > 20 && acMax - acMin < 1000) beat = true;
      }
      if (previous > 0 && current <= 0) {
        positiveEdge = 0;
        negativeEdge = 1;
        signalMin = 0;
      }
      if (positiveEdge && current > previous) signalMax = current;
      if (negativeEdge && current < previous) signalMin = current;
      return beat;
    },
  };
}

export function forceSensorLibraries(host: BoardHost, wire: WireAccess) {
  const hx = new Map<number, Hx711State>();
  const inas = new Map<number, Ina219State>();
  const maxes = new Map<number, Max30105State>();
  let beats = beatDetector();

  // ---- HX711 ----------------------------------------------------------------

  const hxState = (object: number): Hx711State => {
    let s = hx.get(object);
    if (s === undefined) {
      s = {
        dout: -1,
        sck: -1,
        gain: 128,
        offset: 0,
        scale: 1,
        consumed: -Infinity,
        down: null,
        upAt: 0,
        average: null,
        problem: 0,
        giveUpAt: null,
      };
      hx.set(object, s);
    }
    return s;
  };

  /** The HX711 on the object's Pins, or why there is none. */
  const hxFind = (s: Hx711State): Hx711Device | null => {
    const doutPin = host.pinOf(s.dout);
    const sckPin = host.pinOf(s.sck);
    const dout = doutPin !== undefined && !host.damaged(doutPin) ? host.node(doutPin) : undefined;
    const sck = sckPin !== undefined ? host.node(sckPin) : undefined;
    const devices = hx711Devices(host.bus).filter((d) => d.poweredAt() !== null);
    const found = devices.find(
      (d) => d.dout === dout && d.sck === sck && d.gnd === host.gnd && dout !== undefined,
    );
    if (found) {
      s.problem = 0;
      return found;
    }
    if (devices.some((d) => d.dout === sck && d.sck === dout && dout !== undefined))
      s.problem = HX711_PROBLEMS.swapped;
    else if (devices.some((d) => d.dout === dout && d.sck === sck && dout !== undefined))
      s.problem = HX711_PROBLEMS.noCommonGround;
    else s.problem = HX711_PROBLEMS.notFound;
    return null;
  };

  /** The time of the newest conversion ready by `time` that is newer than the last one read. */
  const conversionAt = (s: Hx711State, d: Hx711Device, time: number) => {
    const start = Math.max(d.poweredAt() ?? 0, s.upAt) + HX711_SETTLE_CONVERSIONS / d.rate;
    const k = Math.floor((time - start) * d.rate + 1e-9);
    const latest = start + k / d.rate;
    if (k >= 0 && latest > s.consumed + 1e-9) return { ready: true, at: latest };
    const next = Math.max(start, s.consumed + 1 / d.rate);
    return { ready: false, at: next };
  };

  /** One reading: its value, or a time to wait until. */
  const hxRead = (s: Hx711State, time: number): number | { wait: number } => {
    const d = hxFind(s);
    // With nothing answering, DT never says "ready" the right way: the library gives up
    // after a conversion's time and the reading is 0.
    if (d === null || s.down !== null) {
      if (s.giveUpAt === null) {
        s.giveUpAt = time + 0.1;
        return { wait: s.giveUpAt };
      }
      if (time < s.giveUpAt - 1e-12) return { wait: s.giveUpAt };
      s.giveUpAt = null;
      return 0;
    }
    const c = conversionAt(s, d, time);
    if (!c.ready) return { wait: c.at };
    s.consumed = c.at;
    return d.read(s.gain);
  };

  const hxAverage = (s: Hx711State, times: number, time: number): number | { wait: number } => {
    const n = Math.max(1, Math.trunc(times));
    s.average ??= { left: n, sum: 0, times: n };
    const a = s.average;
    while (a.left > 0) {
      const r = hxRead(s, time);
      if (typeof r !== 'number') return r;
      a.sum += r;
      a.left -= 1;
    }
    s.average = null;
    return Math.trunc(a.sum / a.times);
  };

  const hxCall = (m: string, object: number, args: readonly HostArg[], time: number) => {
    const s = hxState(object);
    const andThen = (
      r: number | { wait: number },
      f: (v: number) => number,
    ): number | { wait: number } => (typeof r === 'number' ? f(r) : r);
    switch (m) {
      case 'begin':
        s.dout = num(args[0]);
        s.sck = num(args[1]);
        s.gain = args.length > 2 ? gainOf(num(args[2])) : 128;
        hxFind(s);
        return 0;
      case 'found':
        return hxFind(s) !== null ? 1 : 0;
      case 'is_ready': {
        const d = hxFind(s);
        return d !== null && s.down === null && conversionAt(s, d, time).ready ? 1 : 0;
      }
      case 'wait_ready':
      case 'wait_ready_retry':
      case 'wait_ready_timeout': {
        const d = hxFind(s);
        if (d === null || s.down !== null) return m === 'wait_ready' ? 0 : 0;
        const c = conversionAt(s, d, time);
        return c.ready ? 1 : { wait: c.at };
      }
      case 'set_gain':
        s.gain = gainOf(args.length > 0 ? num(args[0]) : 128);
        // The library reads once so the new gain takes effect.
        return andThen(hxRead(s, time), () => 0);
      case 'read':
        return hxRead(s, time);
      case 'read_average':
        return hxAverage(s, args.length > 0 ? num(args[0]) : 10, time);
      case 'get_value':
        return andThen(hxAverage(s, args.length > 0 ? num(args[0]) : 1, time), (v) => v - s.offset);
      case 'get_units':
        return andThen(hxAverage(s, args.length > 0 ? num(args[0]) : 1, time), (v) =>
          Math.fround((v - s.offset) / s.scale),
        );
      case 'tare':
        return andThen(hxAverage(s, args.length > 0 ? num(args[0]) : 10, time), (v) => {
          s.offset = v;
          return 0;
        });
      case 'set_scale':
        s.scale = args.length > 0 ? Math.fround(num(args[0])) : 1;
        return 0;
      case 'get_scale':
        return s.scale;
      case 'set_offset':
        s.offset = Math.trunc(num(args[0]));
        return 0;
      case 'get_offset':
        return s.offset;
      case 'power_down':
        s.down = time;
        return 0;
      case 'power_up':
        if (s.down !== null) {
          s.down = null;
          s.upAt = time;
        }
        return 0;
    }
    return undefined;
  };

  // ---- INA219 ---------------------------------------------------------------

  const inaState = (object: number): Ina219State => {
    let s = inas.get(object);
    if (s === undefined) {
      s = {
        address: 0x40,
        calibration: 4096,
        config: INA219_DEFAULT_CONFIG,
        currentDivider: 10,
        powerMultiplier: 2,
        ok: false,
      };
      inas.set(object, s);
    }
    return s;
  };
  const inaWrite = (s: Ina219State, register: number, value: number, time: number) => {
    s.ok = wire.write(s.address, [register, (value >> 8) & 0xff, value & 0xff], time) === 0;
  };
  const inaRead = (s: Ina219State, register: number, time: number): number => {
    s.ok = wire.write(s.address, [register], time) === 0;
    const bytes = wire.read(s.address, 2, time);
    if (bytes.length < 2) {
      s.ok = false;
      return 0;
    }
    return int16((bytes[0]! << 8) | bytes[1]!);
  };
  const calibrate = (
    s: Ina219State,
    calibration: number,
    divider: number,
    power: number,
    config: number,
    time: number,
  ) => {
    s.calibration = calibration;
    s.currentDivider = divider;
    s.powerMultiplier = power;
    s.config = config;
    inaWrite(s, INA219_REGISTERS.calibration, calibration, time);
    inaWrite(s, INA219_REGISTERS.config, config, time);
  };

  const inaCall = (m: string, object: number, args: readonly HostArg[], time: number) => {
    const s = inaState(object);
    switch (m) {
      case 'new':
        s.address = args.length > 0 ? num(args[0]) & 0x7f : 0x40;
        return 0;
      case 'begin':
        wire.begin();
        calibrate(s, 4096, 10, 2, INA219_DEFAULT_CONFIG, time);
        return s.ok ? 1 : 0;
      case 'setCalibration_32V_2A':
        calibrate(s, 4096, 10, 2, INA219_DEFAULT_CONFIG, time);
        return 0;
      case 'setCalibration_32V_1A':
        calibrate(s, 10240, 25, 0.8, INA219_DEFAULT_CONFIG, time);
        return 0;
      case 'setCalibration_16V_400mA':
        calibrate(s, 8192, 20, 1, 0x019f, time);
        return 0;
      case 'configure': {
        // Python's `configure(range, gain)`: the bus range (0 16 V, 1 32 V) and the PGA (0–3).
        const range = num(args[0]) === 0 ? 0 : 0x2000;
        const gain = (Math.max(0, Math.min(3, num(args[1]))) & 3) << 11;
        s.config = range | gain | 0x0180 | 0x0018 | 0x07;
        inaWrite(s, INA219_REGISTERS.config, s.config, time);
        return s.ok ? 1 : 0;
      }
      case 'getBusVoltage_V': {
        const raw = inaRead(s, INA219_REGISTERS.bus, time);
        return Math.fround(((raw >> 3) & 0x1fff) * 4 * 0.001);
      }
      case 'getShuntVoltage_mV':
        return Math.fround(inaRead(s, INA219_REGISTERS.shunt, time) * 0.01);
      case 'getCurrent_mA':
        // The library writes the calibration again first, in case the chip was reset.
        inaWrite(s, INA219_REGISTERS.calibration, s.calibration, time);
        return Math.fround(inaRead(s, INA219_REGISTERS.current, time) / s.currentDivider);
      case 'getPower_mW':
        inaWrite(s, INA219_REGISTERS.calibration, s.calibration, time);
        return Math.fround(inaRead(s, INA219_REGISTERS.power, time) * s.powerMultiplier);
      case 'powerSave':
        inaWrite(s, INA219_REGISTERS.config, num(args[0]) ? s.config & ~0x07 : s.config, time);
        return 0;
      case 'success':
        return s.ok ? 1 : 0;
    }
    return undefined;
  };

  // ---- MAX30105 -------------------------------------------------------------

  const maxState = (object: number): Max30105State => {
    let s = maxes.get(object);
    if (s === undefined) {
      s = {
        address: 0x57,
        activeLeds: 2,
        period: 0.01,
        red: new Array<number>(STORAGE_SIZE).fill(0),
        ir: new Array<number>(STORAGE_SIZE).fill(0),
        green: new Array<number>(STORAGE_SIZE).fill(0),
        head: 0,
        tail: 0,
        lastNew: 0,
        deadline: null,
      };
      maxes.set(object, s);
    }
    return s;
  };
  const regWrite = (s: Max30105State, register: number, value: number, time: number) =>
    wire.write(s.address, [register, value & 0xff], time);
  const regRead = (s: Max30105State, register: number, time: number): number => {
    wire.write(s.address, [register], time);
    return wire.read(s.address, 1, time)[0] ?? 0;
  };
  /** Changes some bits of a register, as the library's `bitMask` does. */
  const bits = (s: Max30105State, register: number, mask: number, value: number, time: number) =>
    regWrite(s, register, (regRead(s, register, time) & mask) | value, time);
  const R = MAX30102_REGISTERS;

  /** Reads every new sample out of the FIFO: how many there were (`check()`). */
  const maxCheck = (s: Max30105State, time: number): number => {
    const readPointer = regRead(s, R.fifoReadPointer, time);
    const writePointer = regRead(s, R.fifoWritePointer, time);
    if (readPointer === writePointer) return 0;
    let samples = writePointer - readPointer;
    if (samples < 0) samples += 32;
    wire.write(s.address, [R.fifoData], time);
    const bytes = wire.read(s.address, samples * s.activeLeds * 3, time);
    const value = (i: number) =>
      (((bytes[i] ?? 0) << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0)) & 0x3ffff;
    for (let k = 0; k < samples; k++) {
      s.head = (s.head + 1) % STORAGE_SIZE;
      const at = k * s.activeLeds * 3;
      s.red[s.head] = value(at);
      if (s.activeLeds > 1) s.ir[s.head] = value(at + 3);
      if (s.activeLeds > 2) s.green[s.head] = value(at + 6);
    }
    s.lastNew = time;
    return samples;
  };

  /** `safeCheck(ms)`: waits (in 1 ms steps, as the library's `delay(1)`) for a new sample. */
  const maxSafeCheck = (s: Max30105State, ms: number, time: number): number | { wait: number } => {
    s.deadline ??= time + ms / 1000;
    if (maxCheck(s, time) > 0) {
      s.deadline = null;
      return 1;
    }
    if (time >= s.deadline - 1e-12) {
      s.deadline = null;
      return 0;
    }
    // The next sample comes a period after the last; until then each step would find nothing.
    const due = Math.max(time + 0.001, s.lastNew + s.period);
    const step = Math.ceil((due - time) / 0.001 - 1e-9) * 0.001;
    return { wait: Math.min(s.deadline, time + step) };
  };

  const maxSetup = (s: Max30105State, a: readonly number[], time: number) => {
    const [power = 0x1f, average = 4, mode = 3, rate = 400, width = 411, range = 4096] = a;
    regWrite(s, R.modeConfig, 0x40, time);
    bits(s, R.fifoConfig, 0x1f, (AVERAGE_CODES[average] ?? 2) << 5, time);
    bits(s, R.fifoConfig, 0xef, 0x10, time);
    const leds = mode === 1 || mode === 2 || mode === 3 ? mode : 3;
    regWrite(s, R.modeConfig, leds === 1 ? 0x02 : leds === 2 ? 0x03 : 0x07, time);
    s.activeLeds = leds;
    bits(s, R.spo2Config, 0x9f, (ADC_RANGE_CODES[range] ?? 1) << 5, time);
    bits(s, R.spo2Config, 0xe3, (SAMPLE_RATE_CODES[rate] ?? 3) << 2, time);
    bits(s, R.spo2Config, 0xfc, PULSE_WIDTH_CODES[width] ?? 3, time);
    regWrite(s, R.led1Amplitude, power, time);
    regWrite(s, R.led2Amplitude, power, time);
    regWrite(s, R.led3Amplitude, power, time);
    s.period = (AVERAGE_CODES[average] === undefined ? 4 : average) / (rate || 400);
    maxClear(s, time);
  };
  const maxClear = (s: Max30105State, time: number) => {
    regWrite(s, R.fifoWritePointer, 0, time);
    regWrite(s, R.overflowCounter, 0, time);
    regWrite(s, R.fifoReadPointer, 0, time);
    s.lastNew = time;
  };
  const sampleRateOf = (s: Max30105State, time: number) => {
    const spo2 = regRead(s, R.spo2Config, time);
    const average = 2 ** Math.min(5, (regRead(s, R.fifoConfig, time) >> 5) & 7);
    const rates = [50, 100, 200, 400, 800, 1000, 1600, 3200];
    s.period = average / rates[(spo2 >> 2) & 7]!;
  };

  const maxCall = (m: string, object: number, args: readonly HostArg[], time: number) => {
    const s = maxState(object);
    const a = args.map(num);
    switch (m) {
      case 'begin':
        wire.begin();
        if (args.length > 2) s.address = a[2]! & 0x7f;
        return regRead(s, R.partId, time) === MAX30102_PART_ID ? 1 : 0;
      case 'setup':
        maxSetup(s, a, time);
        return 0;
      case 'check':
        return maxCheck(s, time);
      case 'safeCheck':
        return maxSafeCheck(s, a[0] ?? 250, time);
      case 'getIR':
      case 'getRed':
      case 'getGreen': {
        const r = maxSafeCheck(s, 250, time);
        if (typeof r !== 'number') return r;
        if (r === 0) return 0;
        const list = m === 'getIR' ? s.ir : m === 'getRed' ? s.red : s.green;
        return list[s.head]!;
      }
      case 'available': {
        let n = s.head - s.tail;
        if (n < 0) n += STORAGE_SIZE;
        return n;
      }
      case 'nextSample':
        if (s.head !== s.tail) s.tail = (s.tail + 1) % STORAGE_SIZE;
        return 0;
      case 'getFIFOIR':
        return s.ir[s.tail]!;
      case 'getFIFORed':
        return s.red[s.tail]!;
      case 'getFIFOGreen':
        return s.green[s.tail]!;
      case 'setPulseAmplitudeRed':
        regWrite(s, R.led1Amplitude, a[0]!, time);
        return 0;
      case 'setPulseAmplitudeIR':
        regWrite(s, R.led2Amplitude, a[0]!, time);
        return 0;
      case 'setPulseAmplitudeGreen':
        regWrite(s, R.led3Amplitude, a[0]!, time);
        return 0;
      case 'setPulseAmplitudeProximity':
        return 0;
      case 'setLEDMode':
        s.activeLeds = a[0] === 2 ? 1 : a[0] === 3 ? 2 : 3;
        bits(s, R.modeConfig, 0xf8, a[0]! & 7, time);
        return 0;
      case 'setADCRange':
        bits(s, R.spo2Config, 0x9f, a[0]! & 0x60, time);
        return 0;
      case 'setSampleRate':
        bits(s, R.spo2Config, 0xe3, a[0]! & 0x1c, time);
        sampleRateOf(s, time);
        return 0;
      case 'setPulseWidth':
        bits(s, R.spo2Config, 0xfc, a[0]! & 3, time);
        return 0;
      case 'setFIFOAverage':
        bits(s, R.fifoConfig, 0x1f, a[0]! & 0xe0, time);
        sampleRateOf(s, time);
        return 0;
      case 'enableFIFORollover':
        bits(s, R.fifoConfig, 0xef, 0x10, time);
        return 0;
      case 'disableFIFORollover':
        bits(s, R.fifoConfig, 0xef, 0, time);
        return 0;
      case 'clearFIFO':
        maxClear(s, time);
        return 0;
      case 'getWritePointer':
        return regRead(s, R.fifoWritePointer, time);
      case 'getReadPointer':
        return regRead(s, R.fifoReadPointer, time);
      case 'readTemperature':
      case 'readTemperatureF': {
        regWrite(s, R.dieTempConfig, 1, time);
        const t =
          int8(regRead(s, R.dieTempInteger, time)) + regRead(s, R.dieTempFraction, time) * 0.0625;
        return Math.fround(m === 'readTemperatureF' ? (t * 9) / 5 + 32 : t);
      }
      case 'readPartID':
        return regRead(s, R.partId, time);
      case 'readRevisionID':
        return regRead(s, R.revisionId, time);
      case 'shutDown':
        bits(s, R.modeConfig, 0x7f, 0x80, time);
        return 0;
      case 'wakeUp':
        bits(s, R.modeConfig, 0x7f, 0, time);
        return 0;
      case 'softReset':
        regWrite(s, R.modeConfig, 0x40, time);
        return 0;
    }
    return undefined;
  };

  return {
    /** A call to one of these libraries (`HX711.get_units` …), or undefined if none has it. */
    call(cls: string, m: string, object: number, args: readonly HostArg[], time: number) {
      switch (cls) {
        case 'HX711':
          return hxCall(m, object, args, time);
        case 'Adafruit_INA219':
          return inaCall(m, object, args, time);
        case 'MAX30105':
          return maxCall(m, object, args, time);
        case 'heartRate':
          if (m === 'checkForBeat') return beats.check(Math.trunc(num(args[0]))) ? 1 : 0;
          return undefined;
      }
      return undefined;
    },
    reset() {
      hx.clear();
      inas.clear();
      maxes.clear();
      beats = beatDetector();
    },
    /** For Diagnoses: an HX711 that isn't there, and the Pins the Program gave it. */
    report(): Record<string, number> {
      for (const s of hx.values()) {
        if (s.problem === 0) continue;
        return { hx711Problem: s.problem, hx711Dt: s.dout, hx711Sck: s.sck };
      }
      return {};
    },
  };
}

const gainOf = (gain: number) => (gain === 64 || gain === 32 ? gain : 128);
const int8 = (n: number) => ((n & 0xff) << 24) >> 24;
