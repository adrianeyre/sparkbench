import { ADS1115_RANGES, ADS1115_RATES, MCP23017_IOCON, MCP23017_REGISTERS } from './expanders';
import type { HostArg } from './mcu';

/**
 * The board's side of the #245 Built-in libraries (ADR-0062, ADR-0105), each
 * talking to its chip register by register through the board's `Wire`, as
 * the real one does, so a wiring mistake shows as it would with `Wire`:
 *
 * - `PCF8574` (Rob Tillaart's): `begin`, `read8`, `read`, `write8`, `write`,
 *   `toggle`, `readButton` …, with `lastError`.
 * - `Adafruit_MCP23X17`: `begin_I2C`, `pinMode`, `digitalRead`,
 *   `digitalWrite`, the port reads and writes, and the interrupt set-up.
 * - `Adafruit_ADS1115` and `Adafruit_ADS1015` (`Adafruit_ADS1X15.h`): gain,
 *   data rate, single-ended and differential reads that wait for the
 *   conversion, the comparator and `computeVolts`.
 * - `Adafruit_MCP4725`: `begin` and `setVoltage`, to the DAC or its EEPROM.
 */

/** What the libraries use of the board's `Wire` (ADR-0063). */
export interface ExpanderWire {
  /** `Wire.begin()`, as each library's `begin` calls it. */
  begin(): void;
  /** A write transaction: 0 sent, 2 nothing answered, 4 the bus failed. */
  write(address: number, bytes: readonly number[], time: number): number;
  /** A read transaction: the bytes that came back (none if nothing answered). */
  read(address: number, count: number, time: number): number[];
}

type Result = number | { wait: number } | undefined;

/** How long one short I2C transaction takes at 100 kHz (s): a library's write then read. */
export const I2C_TRANSACTION_TIME = 2e-4;
/** One byte on the bus at 100 kHz, with its acknowledge bit (s). */
export const I2C_BYTE_TIME = 9e-5;

const num = (a: HostArg | undefined, fallback = 0): number =>
  typeof a === 'number' ? a : fallback;
const int16 = (n: number) => ((n & 0xffff) << 16) >> 16;

interface PcfState {
  address: number;
  dataIn: number;
  dataOut: number;
  buttonMask: number;
  error: number;
}

interface AdsState {
  address: number;
  gain: number;
  rate: number;
  /** 0 for the ADS1115, 4 for the ADS1015's 12 bits. */
  shift: number;
}

const PCF_OK = 0x00;
const PCF_PIN_ERROR = 0x81;
const PCF_I2C_ERROR = 0x82;

/** `MUX_BY_CHANNEL`: the single-ended input for each channel. */
const ADS_SINGLE = [0x4000, 0x5000, 0x6000, 0x7000] as const;
const ADS_DIFFERENTIAL: Readonly<Record<string, number>> = {
  readADC_Differential_0_1: 0x0000,
  readADC_Differential_0_3: 0x1000,
  readADC_Differential_1_3: 0x2000,
  readADC_Differential_2_3: 0x3000,
};
const ADS_OS = 0x8000;
const ADS_MODE_SINGLE = 0x0100;
const ADS_COMP_QUE_DISABLE = 0x0003;
const ADS_LATCH = 0x0004;

export function expanderLibraries(busWire: ExpanderWire) {
  /** Bytes on the bus during the call being made, so it can take their time (ADR-0105). */
  let busBytes = 0;
  const wire: ExpanderWire = {
    begin: () => busWire.begin(),
    write(address, bytes, time) {
      busBytes += bytes.length + 1;
      return busWire.write(address, bytes, time);
    },
    read(address, count, time) {
      busBytes += count + 1;
      return busWire.read(address, count, time);
    },
  };
  const pcfs = new Map<number, PcfState>();
  const adss = new Map<number, AdsState>();
  const addresses = new Map<number, number>();
  /** A call waiting part-way (a conversion, a button read): by object, its method and when. */
  const pending = new Map<number, { method: string; until: number }>();

  /** The call goes on after `delay`: the first time it waits, the second it finishes. */
  const after = (object: number, method: string, time: number, delay: number) => {
    const p = pending.get(object);
    if (p !== undefined && p.method === method) {
      if (time < p.until - 1e-12) return { wait: p.until };
      pending.delete(object);
      return null;
    }
    pending.set(object, { method, until: time + delay });
    return { wait: time + delay };
  };

  const answers = (address: number, time: number) => wire.write(address, [], time) === 0;

  // ---- PCF8574 (Rob Tillaart) ----------------------------------------------------------

  const pcfState = (object: number): PcfState => {
    let s = pcfs.get(object);
    if (s === undefined) {
      s = { address: 0x20, dataIn: 0, dataOut: 0xff, buttonMask: 0xff, error: PCF_OK };
      pcfs.set(object, s);
    }
    return s;
  };
  const pcfRead8 = (s: PcfState, time: number) => {
    const [b] = wire.read(s.address, 1, time);
    if (b === undefined) s.error = PCF_I2C_ERROR;
    else {
      s.dataIn = b & 0xff;
      s.error = PCF_OK;
    }
    return s.dataIn;
  };
  const pcfWrite8 = (s: PcfState, value: number, time: number) => {
    s.dataOut = value & 0xff;
    s.error = wire.write(s.address, [s.dataOut], time) === 0 ? PCF_OK : PCF_I2C_ERROR;
  };
  const pinOk = (s: PcfState, pin: number) => {
    if (pin >= 0 && pin <= 7) return true;
    s.error = PCF_PIN_ERROR;
    return false;
  };

  const pcf = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    const s = pcfState(object);
    const a = (i: number, fallback = 0) => num(args[i], fallback);
    switch (m) {
      case 'new':
        s.address = a(0, 0x20) & 0x7f;
        return 0;
      case 'begin':
        wire.begin();
        if (!answers(s.address, time)) {
          s.error = PCF_I2C_ERROR;
          return 0;
        }
        pcfWrite8(s, a(0, 0xff), time);
        return 1;
      case 'isConnected':
        return answers(s.address, time) ? 1 : 0;
      case 'setAddress':
        s.address = a(0) & 0x7f;
        return answers(s.address, time) ? 1 : 0;
      case 'getAddress':
        return s.address;
      case 'read8':
        return pcfRead8(s, time);
      case 'read':
        if (!pinOk(s, a(0))) return 0;
        return (pcfRead8(s, time) >> a(0)) & 1;
      case 'value':
        return s.dataIn;
      case 'write8':
        pcfWrite8(s, a(0), time);
        return 0;
      case 'write':
        if (!pinOk(s, a(0))) return 0;
        pcfWrite8(s, a(1) === 0 ? s.dataOut & ~(1 << a(0)) : s.dataOut | (1 << a(0)), time);
        return 0;
      case 'valueOut':
        return s.dataOut;
      case 'readButton8':
      case 'readButton': {
        // As the library: let the lines go high, read them, then put the outputs back.
        const one = m === 'readButton';
        if (one && !pinOk(s, a(0))) return 0;
        const mask = one ? 1 << a(0) : args.length > 0 ? a(0) & 0xff : s.buttonMask;
        const p = pending.get(object);
        if (p === undefined || p.method !== m) {
          const restore = s.dataOut;
          pcfWrite8(s, mask | s.dataOut, time);
          s.dataOut = restore;
        }
        const wait = after(object, m, time, I2C_TRANSACTION_TIME);
        if (wait !== null) return wait;
        pcfRead8(s, time);
        pcfWrite8(s, s.dataOut, time);
        return one ? (s.dataIn >> a(0)) & 1 : s.dataIn & mask;
      }
      case 'setButtonMask':
        s.buttonMask = a(0) & 0xff;
        return 0;
      case 'getButtonMask':
        return s.buttonMask;
      case 'toggle':
        if (!pinOk(s, a(0))) return 0;
        pcfWrite8(s, s.dataOut ^ (1 << a(0)), time);
        return 0;
      case 'toggleMask':
        pcfWrite8(s, s.dataOut ^ (args.length > 0 ? a(0) : 0xff), time);
        return 0;
      case 'shiftRight':
      case 'shiftLeft': {
        const n = Math.max(0, args.length > 0 ? a(0) : 1);
        if (n === 0 || s.dataOut === 0 || s.dataOut === 0xff) return 0;
        pcfWrite8(s, n > 7 ? 0 : m === 'shiftRight' ? s.dataOut >> n : s.dataOut << n, time);
        return 0;
      }
      case 'rotateRight':
      case 'rotateLeft': {
        const n = (args.length > 0 ? a(0) : 1) & 7;
        if (n === 0) return 0;
        const r = m === 'rotateRight' ? n : 8 - n;
        pcfWrite8(s, (s.dataOut >> r) | (s.dataOut << (8 - r)), time);
        return 0;
      }
      case 'reverse': {
        let x = s.dataOut;
        let r = 0;
        for (let i = 0; i < 8; i++) r |= ((x >> i) & 1) << (7 - i);
        x = r;
        pcfWrite8(s, x, time);
        return 0;
      }
      case 'select':
        pcfWrite8(s, a(0) >= 0 && a(0) <= 7 ? 1 << a(0) : 0, time);
        return 0;
      case 'selectN':
        pcfWrite8(s, a(0) >= 0 && a(0) <= 7 ? (2 << a(0)) - 1 : 0, time);
        return 0;
      case 'selectNone':
        pcfWrite8(s, 0x00, time);
        return 0;
      case 'selectAll':
        pcfWrite8(s, 0xff, time);
        return 0;
      case 'lastError': {
        const e = s.error;
        s.error = PCF_OK;
        return e;
      }
    }
    return undefined;
  };

  // ---- Adafruit_MCP23X17 ---------------------------------------------------------------

  const R = MCP23017_REGISTERS;
  const mcpAddress = (object: number) => addresses.get(object) ?? 0x20;
  const readReg = (object: number, register: number, time: number, count = 1) => {
    const address = mcpAddress(object);
    if (wire.write(address, [register], time) !== 0) return new Array<number>(count).fill(0);
    const bytes = wire.read(address, count, time);
    return Array.from({ length: count }, (_, i) => bytes[i] ?? 0);
  };
  const writeReg = (object: number, register: number, values: readonly number[], time: number) =>
    wire.write(mcpAddress(object), [register, ...values.map((v) => v & 0xff)], time);
  /** Sets or clears one bit of a register, reading it first (`Adafruit_BusIO_RegisterBits`). */
  const writeBit = (object: number, register: number, bit: number, on: boolean, time: number) => {
    const old = readReg(object, register, time)[0]!;
    writeReg(object, register, [on ? old | (1 << bit) : old & ~(1 << bit)], time);
  };
  const portOf = (pin: number) => (pin < 8 ? 0 : 1);

  const mcp = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    const a = (i: number, fallback = 0) => num(args[i], fallback);
    const pin = a(0) & 15;
    switch (m) {
      case 'new':
        return 0;
      case 'begin_I2C':
        wire.begin();
        addresses.set(object, a(0, 0x20) & 0x7f);
        return answers(mcpAddress(object), time) ? 1 : 0;
      case 'pinMode': {
        const mode = a(1);
        writeBit(object, R.IODIR + portOf(pin), pin % 8, mode !== 1, time);
        writeBit(object, R.GPPU + portOf(pin), pin % 8, mode === 2, time);
        return 0;
      }
      case 'digitalRead':
        return (readReg(object, R.GPIO + portOf(pin), time)[0]! >> (pin % 8)) & 1;
      case 'digitalWrite':
        writeBit(object, R.GPIO + portOf(pin), pin % 8, a(1) !== 0, time);
        return 0;
      case 'readGPIOA':
        return readReg(object, R.GPIO, time)[0]!;
      case 'readGPIOB':
        return readReg(object, R.GPIO + 1, time)[0]!;
      case 'readGPIO':
        return readReg(object, R.GPIO + (a(0) & 1), time)[0]!;
      case 'readGPIOAB': {
        const [lo, hi] = readReg(object, R.GPIO, time, 2);
        return lo! | (hi! << 8);
      }
      case 'writeGPIOA':
        writeReg(object, R.GPIO, [a(0)], time);
        return 0;
      case 'writeGPIOB':
        writeReg(object, R.GPIO + 1, [a(0)], time);
        return 0;
      case 'writeGPIO':
        writeReg(object, R.GPIO + (a(1) & 1), [a(0)], time);
        return 0;
      case 'writeGPIOAB':
        writeReg(object, R.GPIO, [a(0) & 0xff, (a(0) >> 8) & 0xff], time);
        return 0;
      case 'setupInterrupts': {
        const old = readReg(object, R.IOCON, time)[0]!;
        let iocon = old & ~(MCP23017_IOCON.MIRROR | MCP23017_IOCON.ODR | MCP23017_IOCON.INTPOL);
        if (a(0)) iocon |= MCP23017_IOCON.MIRROR;
        if (a(1)) iocon |= MCP23017_IOCON.ODR;
        if (a(2) === 1) iocon |= MCP23017_IOCON.INTPOL;
        writeReg(object, R.IOCON, [iocon], time);
        return 0;
      }
      case 'setupInterruptPin': {
        // CHANGE (1, also HIGH on these boards) compares with the last value; else with DEFVAL.
        const mode = args.length > 1 ? a(1) : 1;
        const p = portOf(pin);
        writeBit(object, R.INTCON + p, pin % 8, mode !== 1, time);
        if (mode !== 1) writeBit(object, R.DEFVAL + p, pin % 8, (~mode & 1) === 1, time);
        writeBit(object, R.GPINTEN + p, pin % 8, true, time);
        return 0;
      }
      case 'disableInterruptPin':
        writeBit(object, R.GPINTEN + portOf(pin), pin % 8, false, time);
        return 0;
      case 'getLastInterruptPin': {
        const [fa, fb] = readReg(object, R.INTF, time, 2);
        for (let n = 0; n < 8; n++) if (fa! & (1 << n)) return n;
        for (let n = 0; n < 8; n++) if (fb! & (1 << n)) return n + 8;
        return 255;
      }
      case 'getCapturedInterrupt':
      case 'clearInterrupts': {
        const [lo, hi] = readReg(object, R.INTCAP, time, 2);
        return m === 'clearInterrupts' ? 0 : lo! | (hi! << 8);
      }
    }
    return undefined;
  };

  // ---- Adafruit_ADS1X15 ----------------------------------------------------------------

  const adsState = (object: number, cls: string): AdsState => {
    let s = adss.get(object);
    if (s === undefined) {
      const ads1015 = cls === 'Adafruit_ADS1015';
      // GAIN_TWOTHIRDS, and RATE_ADS1115_128SPS or RATE_ADS1015_1600SPS: both 0x0080.
      s = { address: 0x48, gain: 0x0000, rate: 0x0080, shift: ads1015 ? 4 : 0 };
      adss.set(object, s);
    }
    return s;
  };
  const adsWrite = (s: AdsState, register: number, value: number, time: number) =>
    wire.write(s.address, [register, (value >> 8) & 0xff, value & 0xff], time);
  const adsRead = (s: AdsState, register: number, time: number): number | null => {
    if (wire.write(s.address, [register], time) !== 0) return null;
    const bytes = wire.read(s.address, 2, time);
    if (bytes.length < 2) return null;
    return ((bytes[0]! << 8) | bytes[1]!) & 0xffff;
  };
  const startReading = (s: AdsState, mux: number, continuous: boolean, time: number) => {
    const config =
      ADS_COMP_QUE_DISABLE | (continuous ? 0 : ADS_MODE_SINGLE) | s.gain | s.rate | mux | ADS_OS;
    adsWrite(s, 1, config, time);
    // ALERT/RDY as conversion ready: Hi_thresh's top bit 1, Lo_thresh's 0.
    adsWrite(s, 3, 0x8000, time);
    adsWrite(s, 2, 0x0000, time);
  };
  const lastResult = (s: AdsState, time: number) => {
    const raw = adsRead(s, 0, time) ?? 0;
    if (s.shift === 0) return int16(raw);
    const value = raw >> s.shift;
    return value > 0x07ff ? value - 0x1000 : value;
  };
  /** Seconds a single-shot conversion takes at the object's data rate, and the wake-up. */
  const conversionTime = (s: AdsState) => {
    const index = (s.rate >> 5) & 7;
    const sps =
      s.shift === 0 ? ADS1115_RATES[index]! : [128, 250, 490, 920, 1600, 2400, 3300, 3300][index]!;
    return 1 / sps + 30e-6;
  };
  /** A read that starts a conversion, then waits for it (the library's `conversionComplete` loop). */
  const readWaiting = (
    s: AdsState,
    object: number,
    m: string,
    mux: number,
    time: number,
  ): Result => {
    if (pending.get(object)?.method !== m) startReading(s, mux, false, time);
    const wait = after(object, m, time, conversionTime(s));
    if (wait !== null) return wait;
    const config = adsRead(s, 1, time);
    // Nothing answering: the library would spin for ever; this gives 0 instead.
    if (config === null) return 0;
    if ((config & ADS_OS) === 0) {
      pending.set(object, { method: m, until: time + 1e-4 });
      return { wait: time + 1e-4 };
    }
    return lastResult(s, time);
  };

  const ads = (
    cls: string,
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ): Result => {
    const s = adsState(object, cls);
    const a = (i: number, fallback = 0) => num(args[i], fallback);
    switch (m) {
      case 'new':
        return 0;
      case 'begin':
        wire.begin();
        s.address = a(0, 0x48) & 0x7f;
        return answers(s.address, time) ? 1 : 0;
      case 'setGain':
        s.gain = a(0) & 0x0e00;
        return 0;
      case 'getGain':
        return s.gain;
      case 'setDataRate':
        s.rate = a(0) & 0x00e0;
        return 0;
      case 'getDataRate':
        return s.rate;
      case 'readADC_SingleEnded':
        if (a(0) < 0 || a(0) > 3) return 0;
        return readWaiting(s, object, m, ADS_SINGLE[a(0)]!, time);
      case 'readADC_Differential_0_1':
      case 'readADC_Differential_0_3':
      case 'readADC_Differential_1_3':
      case 'readADC_Differential_2_3':
        return readWaiting(s, object, m, ADS_DIFFERENTIAL[m]!, time);
      case 'startADCReading':
        startReading(s, a(0) & 0x7000, a(1) !== 0, time);
        return 0;
      case 'conversionComplete':
        return ((adsRead(s, 1, time) ?? ADS_OS) & ADS_OS) !== 0 ? 1 : 0;
      case 'getLastConversionResults':
        return lastResult(s, time);
      case 'startComparator_SingleEnded': {
        if (a(0) < 0 || a(0) > 3) return 0;
        // One conversion past the threshold, latching, active low, continuous.
        const config = ADS_LATCH | s.gain | s.rate | ADS_SINGLE[a(0)]!;
        adsWrite(s, 3, (a(1) << s.shift) & 0xffff, time);
        adsWrite(s, 1, config, time);
        return 0;
      }
      case 'computeVolts': {
        const range = ADS1115_RANGES[(s.gain >> 9) & 7]!;
        return Math.fround(a(0) * (range / (32768 >> s.shift)));
      }
    }
    return undefined;
  };

  // ---- Adafruit_MCP4725 ----------------------------------------------------------------

  const dac = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    const a = (i: number, fallback = 0) => num(args[i], fallback);
    switch (m) {
      case 'new':
        return 0;
      case 'begin':
        wire.begin();
        addresses.set(object, a(0, 0x62) & 0x7f);
        return answers(addresses.get(object)!, time) ? 1 : 0;
      case 'setVoltage': {
        const output = a(0);
        const packet = [a(1) !== 0 ? 0x60 : 0x40, (output >> 4) & 0xff, (output & 0x0f) << 4];
        return wire.write(addresses.get(object) ?? 0x62, packet, time) === 0 ? 1 : 0;
      }
    }
    return undefined;
  };

  /** Calls made and waiting out their bus time: by object, the method, when and the result. */
  const finishing = new Map<number, { method: string; until: number; result: Result }>();

  /**
   * A call takes as long as its bytes take on the bus at 100 kHz, as `Wire`
   * blocks on a real board: it does its work, then waits, then returns.
   */
  const timed = (object: number, m: string, time: number, act: () => Result): Result => {
    const done = finishing.get(object);
    if (done !== undefined && done.method === m) {
      if (time < done.until - 1e-12) return { wait: done.until };
      finishing.delete(object);
      return done.result;
    }
    busBytes = 0;
    const result = act();
    if (result === undefined || typeof result === 'object' || busBytes === 0) return result;
    const until = time + busBytes * I2C_BYTE_TIME;
    finishing.set(object, { method: m, until, result });
    return { wait: until };
  };

  return {
    /** A call to one of these libraries, or undefined if none has it. */
    call(cls: string, m: string, object: number, args: readonly HostArg[], time: number): Result {
      if (
        cls === 'PCF8574' ||
        cls === 'Adafruit_MCP23X17' ||
        cls === 'Adafruit_ADS1115' ||
        cls === 'Adafruit_ADS1015' ||
        cls === 'Adafruit_MCP4725'
      )
        return timed(object, m, time, () => dispatch(cls, m, object, args, time));
      return undefined;
    },
    reset() {
      pcfs.clear();
      adss.clear();
      addresses.clear();
      pending.clear();
      finishing.clear();
    },
  };

  function dispatch(
    cls: string,
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ): Result {
    switch (cls) {
      case 'PCF8574':
        return pcf(m, object, args, time);
      case 'Adafruit_MCP23X17':
        return mcp(m, object, args, time);
      case 'Adafruit_ADS1115':
      case 'Adafruit_ADS1015':
        return ads(cls, m, object, args, time);
      case 'Adafruit_MCP4725':
        return dac(m, object, args, time);
    }
    return undefined;
  }
}
