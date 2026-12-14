import type { SpiPins } from './board-libraries';
import type { SpiSettings } from './bus';
import {
  AMG8833,
  MAX31865,
  MHZ19,
  MLX90614,
  PMS5003,
  SCD40,
  mhz19Checksum,
  smbusPec,
} from './body-air-sensors';
import { sensirionCrc } from './environment-sensors';
import type { HostArg, HostArray } from './mcu';

/**
 * The board's side of the #281 body, temperature and air sensor libraries,
 * whose calls mirror the real Arduino libraries:
 *
 * - `Adafruit_MLX90614`, `Adafruit_AMG88xx` and Sensirion's
 *   `SensirionI2CScd4x` over the board's `Wire`, byte by byte with the real
 *   commands, PECs and CRCs (the bus hub carries them, ADR-0063, so a wrong
 *   address, swapped lines, missing pull-ups or no common ground lose them);
 * - `Adafruit_MAX31865` on the hardware SPI port or any four Pins (SPI mode 1);
 * - fu-hsi's `PMS` and WifWaf's `MHZ19` on a serial port (`Serial1` …), which
 *   the Program begins at 9600 baud, as with the real libraries.
 *
 * A call the real library makes wait (`delay` while a sensor measures, or
 * waiting for a serial answer) returns `{ wait }`, and the board calls again
 * once that time has come. Python's `mlx90614`, `amg88xx`, `max31865` and
 * `scd4x` modules use these same libraries; `pms5003` and `mhz19` talk to
 * MicroPython's `UART` with the helpers here.
 */

/** What the libraries need from the board. */
export interface BodyAirHost {
  /** `Wire.begin()`. */
  begin(): void;
  begun(): boolean;
  /** A write transaction: 0 sent, 2 nobody answered, 4 the bus failed. */
  write(address: number, bytes: readonly number[], time: number): number;
  /** A read transaction: the bytes, none if nothing answered. */
  read(address: number, count: number, time: number): number[];
  /** The Pin id a Program's Pin number names. */
  pin(number: number): string | undefined;
  /** One SPI transaction (chip select is the caller's); `pins` default to the hardware port's. */
  spiTransfer(
    bytes: readonly number[],
    time: number,
    settings: SpiSettings,
    pins?: SpiPins,
  ): number[];
  /** Drives a Pin (by id) as an output. */
  drive(pin: string, high: boolean, time: number): void;
  /** A serial port's received bytes that have arrived by `time`. */
  serialAvailable(port: number, time: number): number;
  /** Takes one received byte (−1 if none has arrived). */
  serialRead(port: number, time: number): number;
  /** Sends bytes on a serial port's TX. */
  serialWrite(port: number, bytes: readonly number[], time: number): void;
}

type Result = number | { wait: number } | undefined;

const num = (a: HostArg | undefined, fallback = 0): number =>
  typeof a === 'number' ? a : fallback;
const arr = (a: HostArg | undefined): HostArray | undefined =>
  typeof a === 'object' ? a : undefined;
/** A serial port passed as an object (`Serial1`) reaches the host as −1 − its index. */
const serialPort = (a: HostArg | undefined): number | null => {
  const n = num(a, 0);
  return n < 0 ? -1 - n : null;
};

/** Adafruit's PT100 sums (`Adafruit_MAX31865::calculateTemperature`). */
export function max31865Temperature(raw: number, nominal: number, reference: number): number {
  const A = 3.9083e-3;
  const B = -5.775e-7;
  let rt = (raw / 32768) * reference;
  const z1 = -A;
  const z2 = A * A - 4 * B;
  const z3 = (4 * B) / nominal;
  const z4 = 2 * B;
  let temp = (Math.sqrt(z2 + z3 * rt) + z1) / z4;
  if (temp >= 0) return temp;
  // Below 0 °C: Adafruit's polynomial fit.
  rt = (rt / nominal) * 100;
  let rpoly = rt;
  temp = -242.02;
  temp += 2.2228 * rpoly;
  rpoly *= rt;
  temp += 2.5859e-3 * rpoly;
  rpoly *= rt;
  temp -= 4.826e-6 * rpoly;
  rpoly *= rt;
  temp -= 2.8183e-8 * rpoly;
  rpoly *= rt;
  temp += 1.5243e-10 * rpoly;
  return temp;
}

/** The six mass concentrations of a PMS5003 frame, or null if the bytes aren't a good frame. */
export function parsePmsFrame(bytes: readonly number[]): number[] | null {
  if (bytes.length < 32 || bytes[0] !== 0x42 || bytes[1] !== 0x4d) return null;
  const sum = bytes.slice(0, 30).reduce((a, b) => a + b, 0) & 0xffff;
  if (sum !== ((bytes[30]! << 8) | bytes[31]!)) return null;
  return Array.from({ length: 12 }, (_, i) => (bytes[4 + 2 * i]! << 8) | bytes[5 + 2 * i]!);
}

/** A PMS5003 command: 0x42 0x4D, the command and data, the 16-bit sum. */
export function pmsCommand(cmd: number, data: number): number[] {
  const bytes = [0x42, 0x4d, cmd, 0, data];
  const sum = bytes.reduce((a, b) => a + b, 0);
  return [...bytes, (sum >> 8) & 0xff, sum & 0xff];
}

/** An MH-Z19 command: 0xFF 0x01, the command and its five data bytes, and the checksum. */
export function mhz19Command(cmd: number, data: readonly number[] = []): number[] {
  const bytes = [0xff, 0x01, cmd, ...data, 0, 0, 0, 0, 0].slice(0, 8);
  return [...bytes, mhz19Checksum(bytes)];
}

/** WifWaf's MHZ19 error codes. */
export const MHZ19_RESULT = { OK: 1, TIMEOUT: 2, MATCH: 3, CRC: 4, FAILED: 6 } as const;
/** How long WifWaf's library waits for an answer (s). */
export const MHZ19_TIMEOUT = 0.5;
/** Sensirion's error code for a reply that didn't come (a NACK): ReadError | NotEnoughData. */
export const SCD4X_NO_REPLY = 0x0204;
/** A write the sensor didn't take: WriteError | NACK. */
export const SCD4X_NO_ACK = 0x0102;

interface I2cState {
  address: number;
  /** A call that is waiting until `until`, then gives `result`. */
  pending: { method: string; until: number; result: number } | null;
  /** Out-parameter values for `#i` calls. */
  outs: number[];
}

interface Max31865State {
  readonly cs: string | undefined;
  readonly pins: SpiPins | undefined;
  config: number;
  pending: { method: string; until: number } | null;
  lastRaw: number;
}

interface SerialDevice {
  readonly port: number | null;
  /** Bytes taken off the port but not yet a whole frame or answer. */
  buffer: number[];
  pending: { method: string; until: number; started: number } | null;
  /** PMS::DATA objects' values. */
  errorCode: number;
}

export function bodyAirLibraries(host: BodyAirHost) {
  const i2c = new Map<number, I2cState>();
  const rtds = new Map<number, Max31865State>();
  const serials = new Map<number, SerialDevice>();
  /** `PMS::DATA` objects: the last frame read into each. */
  const frames = new Map<number, Record<string, number>>();
  const problems = { max31865NoDevice: false, pmsNoData: false, mhz19NoAnswer: false };

  const send = (address: number, bytes: readonly number[], time: number) =>
    host.begun() ? host.write(address, bytes, time) : 4;
  const receive = (address: number, count: number, time: number) =>
    host.begun() ? host.read(address, count, time) : [];
  const state = (object: number, address: number): I2cState => {
    let s = i2c.get(object);
    if (s === undefined) {
      s = { address, pending: null, outs: [] };
      i2c.set(object, s);
    }
    return s;
  };
  /** Waits `delay` after `act` (which runs at the first call), then gives its result. */
  const delayed = (
    s: { pending: { method: string; until: number; result: number } | null },
    method: string,
    time: number,
    delay: number,
    act: () => number,
  ): Result => {
    if (s.pending?.method === method) {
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

  // ---- Adafruit_MLX90614 -------------------------------------------------------------------

  const mlxWord = (s: I2cState, reg: number, time: number): number | null => {
    if (send(s.address, [reg], time) !== 0) return null;
    const b = receive(s.address, 3, time);
    if (b.length < 3) return null;
    const pec = smbusPec([s.address << 1, reg, (s.address << 1) | 1, b[0]!, b[1]!]);
    if (pec !== b[2]) return null;
    return b[0]! | (b[1]! << 8);
  };
  const mlxTemp = (s: I2cState, reg: number, time: number) => {
    const w = mlxWord(s, reg, time);
    return w === null ? NaN : w * 0.02 - 273.15;
  };
  const mlxWriteEeprom = (s: I2cState, reg: number, value: number, time: number) => {
    const lsb = value & 0xff;
    const msb = (value >> 8) & 0xff;
    send(s.address, [reg, lsb, msb, smbusPec([s.address << 1, reg, lsb, msb])], time);
  };
  const mlx = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    const s = state(object, MLX90614_DEFAULT);
    const f = (c: number) => Math.fround(c * 1.8 + 32);
    switch (m) {
      case 'begin':
        host.begin();
        s.address = num(args[0], MLX90614_DEFAULT) & 0x7f;
        // Adafruit's begin probes the address.
        return send(s.address, [], time) === 0 ? 1 : 0;
      case 'readObjectTempC':
        return Math.fround(mlxTemp(s, MLX90614.TOBJ1, time));
      case 'readAmbientTempC':
        return Math.fround(mlxTemp(s, MLX90614.TA, time));
      case 'readObjectTempF':
        return f(mlxTemp(s, MLX90614.TOBJ1, time));
      case 'readAmbientTempF':
        return f(mlxTemp(s, MLX90614.TA, time));
      case 'readEmissivityReg':
        return mlxWord(s, MLX90614.EMISSIVITY, time) ?? 0;
      case 'readEmissivity': {
        const w = mlxWord(s, MLX90614.EMISSIVITY, time);
        return w === null ? NaN : Math.fround(w / 65535);
      }
      case 'writeEmissivityReg':
      case 'writeEmissivity': {
        const value =
          m === 'writeEmissivity'
            ? Math.round(Math.min(1, Math.max(0.1, num(args[0], 1))) * 65535)
            : num(args[0]) & 0xffff;
        // The library erases the cell (writes 0), waits 10 ms, then writes the value.
        return delayed({ pending: s.pending }, m, time, 0, () => {
          mlxWriteEeprom(s, MLX90614.EMISSIVITY, 0, time);
          mlxWriteEeprom(s, MLX90614.EMISSIVITY, value, time);
          return 0;
        });
      }
    }
    return undefined;
  };

  // ---- Adafruit_AMG88xx ----------------------------------------------------------------------

  const amgRead = (s: I2cState, reg: number, count: number, time: number): number[] => {
    // Wire's buffer holds 32 bytes: the library reads in chunks.
    const out: number[] = [];
    for (let at = 0; at < count; at += 32) {
      const n = Math.min(32, count - at);
      if (send(s.address, [reg + at], time) !== 0) return [];
      const b = receive(s.address, n, time);
      if (b.length < n) return [];
      out.push(...b);
    }
    return out;
  };
  const amg = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    const s = state(object, AMG_DEFAULT);
    switch (m) {
      case 'begin':
        return delayed(s, m, time, 0.1, () => {
          host.begin();
          s.address = num(args[0], AMG_DEFAULT) & 0x7f;
          // Normal mode, initial reset, interrupts off, 10 frames a second; then 100 ms.
          const ok =
            send(s.address, [AMG8833.PCTL, AMG8833.NORMAL], time) === 0 &&
            send(s.address, [AMG8833.RST, AMG8833.INITIAL_RESET], time) === 0 &&
            send(s.address, [AMG8833.INTC, 0], time) === 0 &&
            send(s.address, [AMG8833.FPSC, 0], time) === 0;
          return ok ? 1 : 0;
        });
      case 'readPixels':
      case 'readPixelsRaw': {
        const buf = arr(args[0]);
        const raw = m === 'readPixelsRaw';
        const size = Math.min(num(args[1], raw ? 128 : 64), raw ? 128 : 64, buf?.length ?? 0);
        const b = amgRead(s, AMG8833.PIXEL, raw ? size : size * 2, time);
        if (!buf || b.length === 0) return 0;
        if (raw) {
          for (let i = 0; i < size; i++) buf.set(i, b[i]!);
          return 0;
        }
        for (let i = 0; i < size; i++) {
          let w = b[2 * i]! | (b[2 * i + 1]! << 8);
          // 12-bit two's complement.
          if (w & 0x800) w -= 0x1000;
          buf.set(i, Math.fround(w * 0.25));
        }
        return 0;
      }
      case 'readThermistor': {
        const b = amgRead(s, AMG8833.TTHL, 2, time);
        if (b.length < 2) return NaN;
        const w = b[0]! | (b[1]! << 8);
        const v = (w & 0x7ff) * 0.0625;
        return Math.fround(w & 0x800 ? -v : v);
      }
      case 'setMovingAverageMode':
        send(s.address, [AMG8833.AVE, num(args[0]) ? 0x20 : 0], time);
        return 0;
      case 'enableInterrupt':
      case 'disableInterrupt':
        send(s.address, [AMG8833.INTC, m === 'enableInterrupt' ? 1 : 0], time);
        return 0;
      case 'setInterruptMode':
      case 'setInterruptLevels':
      case 'clearInterrupt':
        return 0;
      case 'getInterrupt': {
        const buf = arr(args[0]);
        if (buf) for (let i = 0; i < Math.min(8, buf.length); i++) buf.set(i, 0);
        return 0;
      }
    }
    return undefined;
  };

  // ---- Adafruit_MAX31865 ---------------------------------------------------------------------

  const SPI_MODE1: SpiSettings = { mode: 1, msbFirst: true, clock: 1_000_000 };
  const rtdTransfer = (s: Max31865State, bytes: readonly number[], time: number): number[] => {
    if (s.cs !== undefined) host.drive(s.cs, false, time);
    const reply = host.spiTransfer(bytes, time, SPI_MODE1, s.pins);
    if (s.cs !== undefined) host.drive(s.cs, true, time);
    return reply;
  };
  const rtdWrite = (s: Max31865State, reg: number, value: number, time: number) => {
    if (reg === MAX31865.CONFIG) s.config = value & ~(MAX31865.FAULT_CLEAR | MAX31865.ONE_SHOT);
    rtdTransfer(s, [reg | 0x80, value & 0xff], time);
  };
  const rtdRead = (s: Max31865State, reg: number, count: number, time: number): number[] =>
    rtdTransfer(s, [reg & 0x7f, ...new Array<number>(count).fill(0)], time).slice(1);
  /** Adafruit's `readRTD`: bias on, 10 ms, one shot, 65 ms, read, bias off. */
  const readRtd = (
    s: Max31865State,
    method: string,
    time: number,
    then: (raw: number) => number,
  ) => {
    if (s.pending?.method === method) {
      if (time < s.pending.until - 1e-12) return { wait: s.pending.until };
      s.pending = null;
      const b = rtdRead(s, MAX31865.RTD_MSB, 2, time);
      rtdWrite(s, MAX31865.CONFIG, s.config & ~MAX31865.BIAS, time);
      const raw = ((b[0]! << 8) | b[1]!) >> 1;
      s.lastRaw = raw;
      return then(raw);
    }
    // clearFault, then the bias, then a one-shot conversion.
    rtdWrite(s, MAX31865.CONFIG, s.config | MAX31865.FAULT_CLEAR, time);
    rtdWrite(s, MAX31865.CONFIG, s.config | MAX31865.BIAS, time);
    const back = rtdRead(s, MAX31865.CONFIG, 1, time)[0] ?? 0;
    problems.max31865NoDevice = (back & MAX31865.BIAS) === 0;
    rtdWrite(s, MAX31865.CONFIG, s.config | MAX31865.ONE_SHOT, time);
    s.pending = { method, until: time + 0.075 };
    return { wait: s.pending.until };
  };
  const max31865 = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    if (m === 'new') {
      const cs = host.pin(num(args[0]));
      const pins =
        args.length >= 4
          ? (() => {
              const mosi = host.pin(num(args[1]));
              const miso = host.pin(num(args[2]));
              const sck = host.pin(num(args[3]));
              return sck !== undefined && mosi !== undefined && miso !== undefined
                ? { sck, mosi, miso }
                : undefined;
            })()
          : undefined;
      rtds.set(object, { cs, pins, config: 0, pending: null, lastRaw: 0 });
      return 0;
    }
    const s = rtds.get(object);
    if (s === undefined) return undefined;
    switch (m) {
      case 'begin': {
        if (s.cs !== undefined) host.drive(s.cs, true, time);
        const three = num(args[0]) === 1;
        rtdWrite(s, MAX31865.CONFIG, three ? MAX31865.THREE_WIRE : 0, time);
        // Thresholds 0 and 0xFFFF, faults cleared.
        rtdTransfer(s, [0x83, 0xff, 0xff, 0x00, 0x00], time);
        rtdWrite(s, MAX31865.CONFIG, s.config | MAX31865.FAULT_CLEAR, time);
        return 1;
      }
      case 'readRTD':
        return readRtd(s, m, time, (raw) => raw);
      case 'temperature': {
        const nominal = num(args[0], 100);
        const reference = num(args[1], 430);
        return readRtd(s, m, time, (raw) =>
          Math.fround(max31865Temperature(raw, nominal, reference)),
        );
      }
      case 'calculateTemperature':
        return Math.fround(max31865Temperature(num(args[0]), num(args[1], 100), num(args[2], 430)));
      case 'readFault':
        return rtdRead(s, MAX31865.FAULT_STATUS, 1, time)[0] ?? 0;
      case 'clearFault':
        rtdWrite(s, MAX31865.CONFIG, s.config | MAX31865.FAULT_CLEAR, time);
        return 0;
      case 'enableBias':
        rtdWrite(
          s,
          MAX31865.CONFIG,
          num(args[0]) ? s.config | MAX31865.BIAS : s.config & ~MAX31865.BIAS,
          time,
        );
        return 0;
      case 'autoConvert':
        rtdWrite(
          s,
          MAX31865.CONFIG,
          num(args[0]) ? s.config | MAX31865.AUTO : s.config & ~MAX31865.AUTO,
          time,
        );
        return 0;
      case 'enable50Hz':
        rtdWrite(
          s,
          MAX31865.CONFIG,
          num(args[0]) ? s.config | MAX31865.FILTER_50HZ : s.config & ~MAX31865.FILTER_50HZ,
          time,
        );
        return 0;
      case 'setWires':
        rtdWrite(
          s,
          MAX31865.CONFIG,
          num(args[0]) === 1 ? s.config | MAX31865.THREE_WIRE : s.config & ~MAX31865.THREE_WIRE,
          time,
        );
        return 0;
      case 'setThresholds': {
        const lower = num(args[0]) & 0xffff;
        const upper = num(args[1]) & 0xffff;
        rtdTransfer(s, [0x83, upper >> 8, upper & 0xff, lower >> 8, lower & 0xff], time);
        return 0;
      }
      case 'getLowerThreshold': {
        const b = rtdRead(s, 0x05, 2, time);
        return (b[0]! << 8) | b[1]!;
      }
      case 'getUpperThreshold': {
        const b = rtdRead(s, 0x03, 2, time);
        return (b[0]! << 8) | b[1]!;
      }
    }
    return undefined;
  };

  // ---- PMS (fu-hsi) --------------------------------------------------------------------------

  const serialDevice = (object: number, port: number | null): SerialDevice => {
    let d = serials.get(object);
    if (d === undefined) {
      d = { port, buffer: [], pending: null, errorCode: 0 };
      serials.set(object, d);
    }
    return d;
  };
  /** Takes every byte that has arrived into the device's buffer. */
  const drain = (d: SerialDevice, time: number) => {
    if (d.port === null) return;
    while (host.serialAvailable(d.port, time) > 0) {
      const b = host.serialRead(d.port, time);
      if (b < 0) break;
      d.buffer.push(b);
    }
  };
  /** A whole PMS frame from the buffer into a `PMS::DATA`, as `PMS::read` parses it. */
  const pmsFrame = (d: SerialDevice, data: number): boolean => {
    for (;;) {
      while (d.buffer.length >= 2 && !(d.buffer[0] === 0x42 && d.buffer[1] === 0x4d))
        d.buffer.shift();
      if (d.buffer.length < 4) return false;
      const len = (d.buffer[2]! << 8) | d.buffer[3]!;
      if (len !== 28) {
        // An 8-byte answer to a mode or sleep command: skip it.
        if (d.buffer.length < 4 + len) return false;
        d.buffer.splice(0, 4 + len);
        continue;
      }
      if (d.buffer.length < 32) return false;
      const values = parsePmsFrame(d.buffer.splice(0, 32));
      if (values === null) continue;
      frames.set(data, {
        PM_SP_UG_1_0: values[0]!,
        PM_SP_UG_2_5: values[1]!,
        PM_SP_UG_10_0: values[2]!,
        PM_AE_UG_1_0: values[3]!,
        PM_AE_UG_2_5: values[4]!,
        PM_AE_UG_10_0: values[5]!,
      });
      problems.pmsNoData = false;
      return true;
    }
  };
  const pms = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    if (m === 'new') {
      serials.set(object, { port: serialPort(args[0]), buffer: [], pending: null, errorCode: 0 });
      return 0;
    }
    const d = serials.get(object);
    if (d === undefined) return undefined;
    const command = (cmd: number, data: number) => {
      if (d.port !== null) host.serialWrite(d.port, pmsCommand(cmd, data), time);
      return 0;
    };
    switch (m) {
      case 'sleep':
        return command(PMS5003.SLEEP, 0);
      case 'wakeUp':
        return command(PMS5003.SLEEP, 1);
      case 'activeMode':
        return command(PMS5003.MODE, 1);
      case 'passiveMode':
        return command(PMS5003.MODE, 0);
      case 'requestRead':
        return command(PMS5003.READ, 0);
      case 'read':
        drain(d, time);
        return pmsFrame(d, num(args[0], -1)) ? 1 : 0;
      case 'readUntil': {
        // Waits up to `timeout` ms for a frame, a little at a time.
        if (d.pending?.method !== m)
          d.pending = { method: m, until: time + num(args[1], 1000) / 1000, started: time };
        drain(d, time);
        if (pmsFrame(d, num(args[0], -1))) {
          d.pending = null;
          return 1;
        }
        if (time >= d.pending.until - 1e-12) {
          d.pending = null;
          problems.pmsNoData = true;
          return 0;
        }
        return { wait: Math.min(d.pending.until, time + 0.005) };
      }
    }
    return undefined;
  };

  // ---- MHZ19 (WifWaf) ------------------------------------------------------------------------

  /** Sends a command and waits for its 9-byte answer; `then` gets the answer, or null on a timeout or bad checksum. */
  const mhzAsk = (
    d: SerialDevice,
    method: string,
    cmd: number,
    data: readonly number[],
    time: number,
    then: (answer: number[] | null) => number,
  ): Result => {
    if (d.port === null) {
      d.errorCode = MHZ19_RESULT.FAILED;
      return then(null);
    }
    if (d.pending?.method !== method) {
      // Anything left over is stale.
      drain(d, time);
      d.buffer = [];
      host.serialWrite(d.port, mhz19Command(cmd, data), time);
      d.pending = { method, until: time + MHZ19_TIMEOUT, started: time };
      return { wait: time + 0.001 };
    }
    drain(d, time);
    while (d.buffer.length > 0 && d.buffer[0] !== 0xff) d.buffer.shift();
    if (d.buffer.length >= 9) {
      d.pending = null;
      const answer = d.buffer.splice(0, 9);
      if (mhz19Checksum(answer) !== answer[8]) {
        d.errorCode = MHZ19_RESULT.CRC;
        return then(null);
      }
      if (answer[1] !== cmd) {
        d.errorCode = MHZ19_RESULT.MATCH;
        return then(null);
      }
      d.errorCode = MHZ19_RESULT.OK;
      problems.mhz19NoAnswer = false;
      return then(answer);
    }
    if (time >= d.pending.until - 1e-12) {
      d.pending = null;
      d.errorCode = MHZ19_RESULT.TIMEOUT;
      problems.mhz19NoAnswer = true;
      return then(null);
    }
    return { wait: Math.min(d.pending.until, time + 0.002) };
  };
  const mhz = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    if (m === 'begin') {
      serials.set(object, { port: serialPort(args[0]), buffer: [], pending: null, errorCode: 0 });
      return 0;
    }
    if (m === 'errorCode') return serials.get(object)?.errorCode ?? 0;
    const d = serialDevice(object, null);
    switch (m) {
      case 'getCO2':
        return mhzAsk(d, m, MHZ19.READ, [], time, (a) => (a ? (a[2]! << 8) | a[3]! : 0));
      case 'getTemperature':
        return mhzAsk(d, m, MHZ19.READ, [], time, (a) => (a ? a[4]! - 40 : NaN));
      case 'autoCalibration':
        return mhzAsk(d, m, MHZ19.ABC, [num(args[0], 1) ? 0xa0 : 0], time, () => 0);
      case 'calibrate':
      case 'calibrateZero':
        return mhzAsk(d, m, MHZ19.ZERO, [], time, () => 0);
      case 'setRange': {
        const r = num(args[0], 2000);
        return mhzAsk(d, m, MHZ19.RANGE, [0, 0, 0, r >> 8, r & 0xff], time, () => 0);
      }
      case 'getRange':
        return mhzAsk(d, m, MHZ19.GET_RANGE, [], time, (a) => (a ? (a[4]! << 8) | a[5]! : 0));
      case 'getABC':
        return 1;
      case 'verify':
        return mhzAsk(d, m, MHZ19.READ, [], time, () => 0);
      case 'getAccuracy':
        return 0;
    }
    return undefined;
  };

  // ---- SensirionI2CScd4x ----------------------------------------------------------------------

  const scdCommand = (s: I2cState, command: number, words: readonly number[], time: number) => {
    const bytes = [command >> 8, command & 0xff];
    for (const w of words) {
      const pair = [(w >> 8) & 0xff, w & 0xff];
      bytes.push(...pair, sensirionCrc(pair));
    }
    return send(s.address, bytes, time) === 0;
  };
  /** Reads `count` words with their CRCs; null when nothing came or a CRC is wrong. */
  const scdWords = (s: I2cState, count: number, time: number): number[] | null => {
    const b = receive(s.address, count * 3, time);
    if (b.length < count * 3) return null;
    const out: number[] = [];
    for (let i = 0; i < count; i++) {
      const pair = b.slice(i * 3, i * 3 + 2);
      if (sensirionCrc(pair) !== b[i * 3 + 2]) return null;
      out.push((pair[0]! << 8) | pair[1]!);
    }
    return out;
  };
  /** A command, its execution time, then (if `words`) its reply into `s.outs`. */
  const scd = (
    s: I2cState,
    method: string,
    command: number,
    time: number,
    wait: number,
    words = 0,
    convert: (w: readonly number[]) => number[] = (w) => [...w],
    args: readonly number[] = [],
  ): Result => {
    if (s.pending?.method === method) {
      if (time < s.pending.until - 1e-12) return { wait: s.pending.until };
      const sent = s.pending.result;
      s.pending = null;
      if (sent !== 0) return sent;
      if (words === 0) return 0;
      const w = scdWords(s, words, time);
      if (w === null) {
        s.outs = [];
        return SCD4X_NO_REPLY;
      }
      s.outs = convert(w);
      return 0;
    }
    const ok = scdCommand(s, command, args, time);
    s.pending = { method, until: time + wait, result: ok ? 0 : SCD4X_NO_ACK };
    return { wait: s.pending.until };
  };
  const scd4x = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    const s = state(object, SCD40_DEFAULT);
    if (m.includes('#')) return s.outs[Number(m.slice(m.indexOf('#') + 1))] ?? 0;
    switch (m) {
      case 'begin':
        host.begin();
        if (args.length >= 2) s.address = num(args[1], SCD40_DEFAULT) & 0x7f;
        return 0;
      case 'startPeriodicMeasurement':
        return scd(s, m, SCD40.START_PERIODIC, time, 0);
      case 'startLowPowerPeriodicMeasurement':
        return scd(s, m, SCD40.START_LOW_POWER, time, 0);
      case 'stopPeriodicMeasurement':
        return scd(s, m, SCD40.STOP_PERIODIC, time, 0.5);
      case 'readMeasurement':
        return scd(s, m, SCD40.READ_MEASUREMENT, time, 0.001, 3, (w) => [
          w[0]!,
          Math.fround(-45 + (175 * w[1]!) / 65535),
          Math.fround((100 * w[2]!) / 65535),
        ]);
      case 'getDataReadyFlag':
        return scd(s, m, SCD40.DATA_READY, time, 0.001, 1, (w) => [(w[0]! & 0x07ff) !== 0 ? 1 : 0]);
      case 'getDataReadyStatus':
        return scd(s, m, SCD40.DATA_READY, time, 0.001, 1);
      case 'getSerialNumber':
        return scd(s, m, SCD40.SERIAL, time, 0.001, 3);
      case 'setTemperatureOffset':
        return scd(s, m, SCD40.SET_TEMPERATURE_OFFSET, time, 0.001, 0, undefined, [
          Math.round((num(args[0]) * 65535) / 175),
        ]);
      case 'getTemperatureOffset':
        return scd(s, m, SCD40.GET_TEMPERATURE_OFFSET, time, 0.001, 1, (w) => [
          Math.fround((175 * w[0]!) / 65535),
        ]);
      case 'setSensorAltitude':
        return scd(s, m, SCD40.SET_ALTITUDE, time, 0.001, 0, undefined, [num(args[0])]);
      case 'getSensorAltitude':
        return scd(s, m, SCD40.GET_ALTITUDE, time, 0.001, 1);
      case 'setAmbientPressure':
        return scd(s, m, SCD40.SET_PRESSURE, time, 0.001, 0, undefined, [num(args[0])]);
      case 'setAutomaticSelfCalibration':
        return scd(s, m, SCD40.SET_ASC, time, 0.001, 0, undefined, [num(args[0])]);
      case 'getAutomaticSelfCalibration':
        return scd(s, m, SCD40.GET_ASC, time, 0.001, 1);
      case 'performSelfTest':
        return scd(s, m, SCD40.SELF_TEST, time, 10, 1);
      case 'performFactoryReset':
        return scd(s, m, SCD40.FACTORY_RESET, time, 1.2);
      case 'reinit':
        return scd(s, m, SCD40.REINIT, time, 0.03);
    }
    return undefined;
  };

  return {
    /** A call on one of these libraries' classes, or undefined if it isn't one. */
    call(cls: string, m: string, object: number, args: readonly HostArg[], time: number): Result {
      switch (cls) {
        case 'Adafruit_MLX90614':
          return mlx(m, object, args, time);
        case 'Adafruit_AMG88xx':
          return amg(m, object, args, time);
        case 'Adafruit_MAX31865':
          return max31865(m, object, args, time);
        case 'PMS':
          return pms(m, object, args, time);
        case 'PMS::DATA':
          return frames.get(object)?.[m] ?? 0;
        case 'MHZ19':
          return mhz(m, object, args, time);
        case 'SensirionI2CScd4x':
          return scd4x(m, object, args, time);
      }
      return undefined;
    },
    reset() {
      i2c.clear();
      rtds.clear();
      serials.clear();
      frames.clear();
      problems.max31865NoDevice = false;
      problems.pmsNoData = false;
      problems.mhz19NoAnswer = false;
    },
    /** What went wrong, for Diagnoses. */
    report(): Record<string, boolean> {
      const out: Record<string, boolean> = {};
      if (problems.max31865NoDevice) out.max31865NoDevice = true;
      if (problems.pmsNoData) out.pmsNoData = true;
      if (problems.mhz19NoAnswer) out.mhz19NoAnswer = true;
      return out;
    },
  };
}

const MLX90614_DEFAULT = 0x5a;
const AMG_DEFAULT = 0x69;
const SCD40_DEFAULT = 0x62;
