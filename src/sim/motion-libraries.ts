import type { SpiSettings } from './bus';
import type { HostArg } from './mcu';
import { ADXL345, GRAVITY, MPU6050, QMC5883L, VL53L0X } from './motion-sensors';

/**
 * The board's side of the motion and position sensor libraries (#239,
 * ADR-0108), whose calls mirror the real Arduino libraries:
 *
 * - `Adafruit_MPU6050` (with `sensors_event_t` from Adafruit_Sensor) and
 *   jrowberg's `MPU6050` (`getMotion6`).
 * - `Adafruit_ADXL345_Unified`, on I2C or software SPI.
 * - `QMC5883LCompass` (MPrograms), calibration and smoothing included.
 * - `Adafruit_VL53L0X`, with `VL53L0X_RangingMeasurementData_t`.
 *
 * Each talks to its chip register by register over the board's `Wire` (the
 * bus hub carries it, ADR-0063), so a wrong address, swapped lines, missing
 * pull-ups or no common ground lose the message here as on a real board.
 * The GP2Y0A21 needs no library: a Program reads it with `analogRead`.
 *
 * The Python drivers (`python/motion-modules.ts`) work register by register
 * through `machine.I2C`, as the real MicroPython drivers do.
 */

/** What the libraries use of the board's `Wire`. */
export interface MotionWire {
  /** Whether `Wire.begin()` was called. */
  begun(): boolean;
  /** Starts the bus, as the Adafruit libraries' `begin` does. */
  begin(): void;
  /** A write transaction: 0 sent, 2 nothing answered, 4 the bus failed. */
  write(address: number, bytes: readonly number[], time: number): number;
  /** A read transaction: the bytes that came back (none if nothing answered). */
  read(address: number, count: number, time: number): number[];
}

/** Software SPI for the ADXL345: one transaction on Pins by number, CS low around it. */
export interface MotionSpi {
  transfer(
    pins: { readonly clock: number; readonly miso: number; readonly mosi: number },
    cs: number,
    bytes: readonly number[],
    settings: SpiSettings,
    time: number,
  ): number[];
}

type Result = number | { wait: number } | undefined;

const num = (a: HostArg | undefined, fallback = 0): number =>
  typeof a === 'number' ? a : fallback;
const int16 = (n: number) => ((Math.trunc(n) & 0xffff) << 16) >> 16;
const f32 = Math.fround;

/** A struct's fields (`sensors_event_t`, the VL53L0X's ranging data), by library object. */
type Fields = Record<string, number>;

interface Pending {
  readonly method: string;
  readonly until: number;
  readonly result: number;
}

interface ObjectState {
  address: number;
  /** Values an out-parameter method left for `#i` calls. */
  outs: number[];
  pending: Pending | null;
  /** ADXL345 on software SPI: its Pins by number. */
  spi?: { clock: number; miso: number; mosi: number; cs: number };
  /** QMC5883LCompass. */
  raw?: [number, number, number];
  offset?: [number, number, number];
  scale?: [number, number, number];
  declination?: number;
  smooth?: { steps: number; advanced: boolean; history: [number, number, number][] };
  /** Adafruit_VL53L0X: the timing budget (µs) and the last status. */
  budget?: number;
  rangeStatus?: number;
  /** jrowberg's MPU6050: whether the last transaction worked. */
  ok?: boolean;
}

/** QMC5883LCompass's 16 points, three letters each. */
const BEARINGS = [
  '  N',
  'NNE',
  ' NE',
  'ENE',
  '  E',
  'ESE',
  ' SE',
  'SSE',
  '  S',
  'SSW',
  ' SW',
  'WSW',
  '  W',
  'WNW',
  ' NW',
  'NNW',
] as const;

/** QMC5883LCompass `getBearing`: the 16-point bearing (0–15) for an azimuth, as its C works it out. */
export function compassBearing(azimuth: number): number {
  return Math.trunc(azimuth > -0.5 ? azimuth / 22.5 : (azimuth + 360) / 22.5) & 0xff;
}

/** QMC5883LCompass `getAzimuth`: atan2 in degrees plus the declination, truncated, `% 360` as C does. */
export function compassAzimuth(x: number, y: number, declination = 0): number {
  const heading = (Math.atan2(y, x) * 180) / Math.PI + declination;
  return Math.trunc(heading) % 360;
}

/** Accel counts per g (AFS_SEL) and gyro counts per °/s (FS_SEL), as Adafruit_MPU6050 divides. */
const ACCEL_SCALE = [16384, 8192, 4096, 2048] as const;
const GYRO_SCALE = [131, 65.5, 32.8, 16.4] as const;
const DPS_TO_RADS = 0.017453293;

export function motionLibraries(wire: MotionWire, spi?: MotionSpi) {
  const objects = new Map<number, ObjectState>();
  const events = new Map<number, Fields>();

  const state = (object: number, address: number): ObjectState => {
    let s = objects.get(object);
    if (s === undefined) {
      s = { address, outs: [], pending: null };
      objects.set(object, s);
    }
    return s;
  };
  const fields = (object: number): Fields => {
    let f = events.get(object);
    if (f === undefined) {
      f = {};
      events.set(object, f);
    }
    return f;
  };

  const send = (address: number, bytes: readonly number[], time: number) =>
    wire.begun() ? wire.write(address, bytes, time) : 4;
  const receive = (address: number, count: number, time: number) =>
    wire.begun() ? wire.read(address, count, time) : [];
  /** Writes a register pointer, then reads `count` bytes from there. */
  const readRegs = (address: number, reg: number, count: number, time: number) => {
    if (send(address, [reg], time) !== 0) return [];
    return receive(address, count, time);
  };
  const read8 = (address: number, reg: number, time: number) =>
    readRegs(address, reg, 1, time)[0] ?? 0;
  const write8 = (address: number, reg: number, value: number, time: number) =>
    send(address, [reg & 0xff, value & 0xff], time);
  const bits = (
    address: number,
    reg: number,
    mask: number,
    shift: number,
    value: number,
    time: number,
  ) => {
    const now = read8(address, reg, time);
    write8(address, reg, (now & ~(mask << shift)) | ((value & mask) << shift), time);
  };

  /**
   * A call that ends with the library's `delay`: `act` runs once, then the
   * call waits until `delay` has passed and gives `act`'s result.
   */
  const delayed = (
    s: ObjectState,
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

  // ---- Adafruit_MPU6050 --------------------------------------------------------------

  const R = MPU6050;
  const mpuReset = (s: ObjectState, time: number) => {
    write8(s.address, R.PWR_MGMT_1, R.DEVICE_RESET, time);
    write8(s.address, R.SIGNAL_PATH_RESET, 0x07, time);
  };

  const adafruitMpu = (m: string, object: number, args: readonly HostArg[], time: number) => {
    const s = state(object, 0x68);
    switch (m) {
      case 'begin':
        // Reset, wait 100 ms, reset the signal paths, wait 100 ms, set up, wait 100 ms.
        return delayed(s, m, time, 0.3, () => {
          wire.begin();
          s.address = num(args[0], 0x68) & 0x7f;
          if (read8(s.address, R.WHO_AM_I, time) !== R.id) return 0;
          mpuReset(s, time);
          write8(s.address, R.SMPLRT_DIV, 0, time);
          bits(s.address, R.CONFIG, 0x07, 0, 0, time);
          bits(s.address, R.GYRO_CONFIG, 0x03, 3, 1, time);
          bits(s.address, R.ACCEL_CONFIG, 0x03, 3, 0, time);
          // Clock from the X gyro's PLL: also clears SLEEP.
          write8(s.address, R.PWR_MGMT_1, 0x01, time);
          return 1;
        });
      case 'reset':
        return delayed(s, m, time, 0.2, () => (mpuReset(s, time), 0));
      case 'getEvent': {
        const accelRange = (read8(s.address, R.ACCEL_CONFIG, time) >> 3) & 3;
        const gyroRange = (read8(s.address, R.GYRO_CONFIG, time) >> 3) & 3;
        const b = readRegs(s.address, R.ACCEL_XOUT_H, 14, time);
        const word = (i: number) => (b.length === 14 ? int16((b[i]! << 8) | b[i + 1]!) : 0);
        const accel = ACCEL_SCALE[accelRange]!;
        const gyro = GYRO_SCALE[gyroRange]!;
        const stamp = Math.trunc(time * 1000);
        const a = fields(num(args[0]));
        a.type = 1;
        a.timestamp = stamp;
        a['acceleration.x'] = f32((word(0) / accel) * GRAVITY);
        a['acceleration.y'] = f32((word(2) / accel) * GRAVITY);
        a['acceleration.z'] = f32((word(4) / accel) * GRAVITY);
        const t = fields(num(args[2]));
        t.type = 13;
        t.timestamp = stamp;
        t.temperature = f32(word(6) / 340 + 36.53);
        const g = fields(num(args[1]));
        g.type = 4;
        g.timestamp = stamp;
        g['gyro.x'] = f32((word(8) / gyro) * DPS_TO_RADS);
        g['gyro.y'] = f32((word(10) / gyro) * DPS_TO_RADS);
        g['gyro.z'] = f32((word(12) / gyro) * DPS_TO_RADS);
        return 1;
      }
      case 'setAccelerometerRange':
        bits(s.address, R.ACCEL_CONFIG, 0x03, 3, num(args[0]), time);
        return 0;
      case 'getAccelerometerRange':
        return (read8(s.address, R.ACCEL_CONFIG, time) >> 3) & 3;
      case 'setGyroRange':
        bits(s.address, R.GYRO_CONFIG, 0x03, 3, num(args[0]), time);
        return 0;
      case 'getGyroRange':
        return (read8(s.address, R.GYRO_CONFIG, time) >> 3) & 3;
      case 'setFilterBandwidth':
        bits(s.address, R.CONFIG, 0x07, 0, num(args[0]), time);
        return 0;
      case 'getFilterBandwidth':
        return read8(s.address, R.CONFIG, time) & 7;
      case 'setSampleRateDivisor':
        write8(s.address, R.SMPLRT_DIV, num(args[0]), time);
        return 0;
      case 'getSampleRateDivisor':
        return read8(s.address, R.SMPLRT_DIV, time);
      case 'setHighPassFilter':
        bits(s.address, R.ACCEL_CONFIG, 0x07, 0, num(args[0]), time);
        return 0;
      case 'getHighPassFilter':
        return read8(s.address, R.ACCEL_CONFIG, time) & 7;
      case 'setMotionDetectionThreshold':
        write8(s.address, R.MOT_THR, num(args[0]), time);
        return 0;
      case 'setMotionDetectionDuration':
        write8(s.address, R.MOT_DUR, num(args[0]), time);
        return 0;
      case 'setInterruptPinLatch':
        bits(s.address, R.INT_PIN_CFG, 1, 5, num(args[0]) ? 1 : 0, time);
        return 0;
      case 'setInterruptPinPolarity':
        // true is active low.
        bits(s.address, R.INT_PIN_CFG, 1, 7, num(args[0]) ? 1 : 0, time);
        return 0;
      case 'setMotionInterrupt':
        bits(s.address, R.INT_ENABLE, 1, 6, num(args[0]) ? 1 : 0, time);
        return 0;
      case 'getMotionInterruptStatus':
        return (read8(s.address, R.INT_STATUS, time) & R.MOT_INT) !== 0 ? 1 : 0;
      case 'enableSleep':
        bits(s.address, R.PWR_MGMT_1, 1, 6, num(args[0]) ? 1 : 0, time);
        return 1;
    }
    return undefined;
  };

  // ---- jrowberg's MPU6050 ------------------------------------------------------------

  const jrowberg = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    if (m === 'new') {
      state(object, num(args[0], 0x68) & 0x7f);
      return 0;
    }
    const s = state(object, 0x68);
    if (m.includes('#')) return s.outs[Number(m.slice(m.indexOf('#') + 1))] ?? 0;
    const words = (reg: number, n: number) => {
      const b = readRegs(s.address, reg, 2 * n, time);
      s.ok = b.length === 2 * n;
      return Array.from({ length: n }, (_, i) =>
        s.ok ? int16((b[2 * i]! << 8) | b[2 * i + 1]!) : 0,
      );
    };
    switch (m) {
      case 'initialize':
        // Clock from the X gyro, ±250 °/s, ±2 g, awake.
        bits(s.address, R.PWR_MGMT_1, 0x07, 0, 1, time);
        bits(s.address, R.GYRO_CONFIG, 0x03, 3, 0, time);
        bits(s.address, R.ACCEL_CONFIG, 0x03, 3, 0, time);
        bits(s.address, R.PWR_MGMT_1, 1, 6, 0, time);
        return 0;
      case 'getDeviceID':
        return (read8(s.address, R.WHO_AM_I, time) >> 1) & 0x3f;
      case 'testConnection':
        return ((read8(s.address, R.WHO_AM_I, time) >> 1) & 0x3f) === 0x34 ? 1 : 0;
      case 'getMotion6': {
        const w = words(R.ACCEL_XOUT_H, 7);
        s.outs = [w[0]!, w[1]!, w[2]!, w[4]!, w[5]!, w[6]!];
        return 0;
      }
      case 'getAcceleration':
        s.outs = words(R.ACCEL_XOUT_H, 3);
        return 0;
      case 'getRotation':
        s.outs = words(R.GYRO_XOUT_H, 3);
        return 0;
      case 'getAccelerationX':
      case 'getAccelerationY':
      case 'getAccelerationZ':
        return words(R.ACCEL_XOUT_H + 2 * 'XYZ'.indexOf(m.slice(-1)), 1)[0]!;
      case 'getRotationX':
      case 'getRotationY':
      case 'getRotationZ':
        return words(R.GYRO_XOUT_H + 2 * 'XYZ'.indexOf(m.slice(-1)), 1)[0]!;
      case 'getTemperature':
        return words(R.TEMP_OUT_H, 1)[0]!;
      case 'setFullScaleAccelRange':
        bits(s.address, R.ACCEL_CONFIG, 0x03, 3, num(args[0]), time);
        return 0;
      case 'getFullScaleAccelRange':
        return (read8(s.address, R.ACCEL_CONFIG, time) >> 3) & 3;
      case 'setFullScaleGyroRange':
        bits(s.address, R.GYRO_CONFIG, 0x03, 3, num(args[0]), time);
        return 0;
      case 'getFullScaleGyroRange':
        return (read8(s.address, R.GYRO_CONFIG, time) >> 3) & 3;
      case 'setDLPFMode':
        bits(s.address, R.CONFIG, 0x07, 0, num(args[0]), time);
        return 0;
      case 'setSleepEnabled':
        bits(s.address, R.PWR_MGMT_1, 1, 6, num(args[0]) ? 1 : 0, time);
        return 0;
      case 'getSleepEnabled':
        return (read8(s.address, R.PWR_MGMT_1, time) >> 6) & 1;
    }
    return undefined;
  };

  // ---- Adafruit_ADXL345_Unified ----------------------------------------------------------

  const A = ADXL345;
  const SPI_MODE3: SpiSettings = { mode: 3, msbFirst: true, clock: 1_000_000 };
  const adxlTransfer = (s: ObjectState, bytes: readonly number[], time: number) =>
    spi && s.spi ? spi.transfer(s.spi, s.spi.cs, bytes, SPI_MODE3, time) : bytes.map(() => 0);
  const adxlRead = (s: ObjectState, reg: number, count: number, time: number): number[] => {
    if (s.spi) {
      const multi = count > 1 ? 0x40 : 0;
      const back = adxlTransfer(s, [0x80 | multi | reg, ...Array<number>(count).fill(0)], time);
      return back.slice(1);
    }
    return readRegs(s.address, reg, count, time);
  };
  const adxlWrite = (s: ObjectState, reg: number, value: number, time: number) => {
    if (s.spi) adxlTransfer(s, [reg & 0x3f, value & 0xff], time);
    else write8(s.address, reg, value, time);
  };
  const adxl16 = (s: ObjectState, reg: number, time: number) => {
    const b = adxlRead(s, reg, 2, time);
    return b.length === 2 ? int16(b[0]! | (b[1]! << 8)) : 0;
  };

  const adxl = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    if (m === 'new') {
      const s = state(object, 0x53);
      if (args.length >= 4)
        s.spi = { clock: num(args[0]), miso: num(args[1]), mosi: num(args[2]), cs: num(args[3]) };
      return 0;
    }
    const s = state(object, 0x53);
    switch (m) {
      case 'begin': {
        if (!s.spi) {
          wire.begin();
          s.address = num(args[0], 0x53) & 0x7f;
        }
        if ((adxlRead(s, A.DEVID, 1, time)[0] ?? 0) !== A.id) return 0;
        adxlWrite(s, A.POWER_CTL, A.MEASURE, time);
        return 1;
      }
      case 'getDeviceID':
        return adxlRead(s, A.DEVID, 1, time)[0] ?? 0;
      case 'setRange': {
        const format = adxlRead(s, A.DATA_FORMAT, 1, time)[0] ?? 0;
        // The library always sets FULL_RES as well.
        adxlWrite(s, A.DATA_FORMAT, (format & ~0x0f) | (num(args[0]) & 3) | A.FULL_RES, time);
        return 0;
      }
      case 'getRange':
        return (adxlRead(s, A.DATA_FORMAT, 1, time)[0] ?? 0) & 3;
      case 'setDataRate':
        adxlWrite(s, A.BW_RATE, num(args[0]) & 0x0f, time);
        return 0;
      case 'getDataRate':
        return (adxlRead(s, A.BW_RATE, 1, time)[0] ?? 0) & 0x0f;
      case 'getX':
      case 'getY':
      case 'getZ':
        return adxl16(s, A.DATAX0 + 2 * 'XYZ'.indexOf(m.slice(-1)), time);
      case 'getEvent': {
        const e = fields(num(args[0]));
        e.type = 1;
        e.timestamp = Math.trunc(time * 1000);
        for (const [i, c] of ['x', 'y', 'z'].entries())
          e[`acceleration.${c}`] = f32(adxl16(s, A.DATAX0 + 2 * i, time) * 0.004 * GRAVITY);
        return 1;
      }
      case 'writeRegister':
        adxlWrite(s, num(args[0]), num(args[1]), time);
        return 0;
      case 'readRegister':
        return adxlRead(s, num(args[0]), 1, time)[0] ?? 0;
      case 'read16':
        return adxl16(s, num(args[0]), time);
    }
    return undefined;
  };

  // ---- QMC5883LCompass ---------------------------------------------------------------

  const compassState = (object: number) => {
    const s = state(object, 0x0d);
    s.raw ??= [0, 0, 0];
    s.offset ??= [0, 0, 0];
    s.scale ??= [1, 1, 1];
    s.declination ??= 0;
    return s as ObjectState & {
      raw: [number, number, number];
      offset: [number, number, number];
      scale: [number, number, number];
      declination: number;
    };
  };
  /** The calibrated (and smoothed, if on) value on an axis, as the library's `_get`. */
  const compassValue = (s: ReturnType<typeof compassState>, axis: number) => {
    const cal = s.raw.map((v, i) => (v - s.offset[i]!) * s.scale[i]!) as [number, number, number];
    const smooth = s.smooth;
    if (!smooth || smooth.history.length === 0) return cal[axis]!;
    const values = smooth.history.map((h) => h[axis]!);
    if (smooth.advanced && values.length > 2) {
      const sum = values.reduce((a, b) => a + b, 0) - Math.max(...values) - Math.min(...values);
      return sum / (values.length - 2);
    }
    return values.reduce((a, b) => a + b, 0) / values.length;
  };

  const compass = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    const s = compassState(object);
    switch (m) {
      case 'init':
        wire.begin();
        write8(s.address, QMC5883L.SET_RESET, 0x01, time);
        // Continuous, 200 Hz, ±8 G, 512 times oversampling.
        write8(s.address, QMC5883L.CONTROL1, 0x01 | 0x0c | 0x10 | 0x00, time);
        return 0;
      case 'setADDR':
        s.address = num(args[0]) & 0x7f;
        return 0;
      case 'setMode':
        write8(
          s.address,
          QMC5883L.CONTROL1,
          num(args[0]) | num(args[1]) | num(args[2]) | num(args[3]),
          time,
        );
        return 0;
      case 'setReset':
        write8(s.address, QMC5883L.CONTROL2, QMC5883L.SOFT_RST, time);
        return 0;
      case 'setSmoothing': {
        const steps = Math.max(1, Math.min(10, num(args[0])));
        s.smooth = { steps, advanced: num(args[1]) !== 0, history: [] };
        return 0;
      }
      case 'setCalibration': {
        const [xMin, xMax, yMin, yMax, zMin, zMax] = [0, 1, 2, 3, 4, 5].map((i) => num(args[i]));
        s.offset = [(xMin! + xMax!) / 2, (yMin! + yMax!) / 2, (zMin! + zMax!) / 2];
        const d = [(xMax! - xMin!) / 2, (yMax! - yMin!) / 2, (zMax! - zMin!) / 2];
        const avg = (d[0]! + d[1]! + d[2]!) / 3;
        s.scale = d.map((v) => (v === 0 ? 1 : avg / v)) as [number, number, number];
        return 0;
      }
      case 'setCalibrationOffsets':
        s.offset = [num(args[0]), num(args[1]), num(args[2])];
        return 0;
      case 'setCalibrationScales':
        s.scale = [num(args[0]), num(args[1]), num(args[2])];
        return 0;
      case 'getCalibrationOffset':
        return f32(s.offset[num(args[0])] ?? 0);
      case 'getCalibrationScale':
        return f32(s.scale[num(args[0])] ?? 1);
      case 'clearCalibration':
        s.offset = [0, 0, 0];
        s.scale = [1, 1, 1];
        return 0;
      case 'setMagneticDeclination':
        s.declination = num(args[0]) + num(args[1]) / 60;
        return 0;
      case 'read': {
        // A read that fails keeps the last values, as the library does.
        if (send(s.address, [QMC5883L.DATA], time) !== 0) return 0;
        const b = receive(s.address, 6, time);
        if (b.length < 6) return 0;
        s.raw = [0, 2, 4].map((i) => int16(b[i]! | (b[i + 1]! << 8))) as [number, number, number];
        if (s.smooth) {
          const cal = s.raw.map((v, i) => (v - s.offset[i]!) * s.scale[i]!);
          s.smooth.history.push(cal as [number, number, number]);
          if (s.smooth.history.length > s.smooth.steps) s.smooth.history.shift();
        }
        return 0;
      }
      case 'getX':
      case 'getY':
      case 'getZ':
        return Math.trunc(compassValue(s, 'XYZ'.indexOf(m.slice(-1))));
      case 'getAzimuth':
        return compassAzimuth(
          Math.trunc(compassValue(s, 0)),
          Math.trunc(compassValue(s, 1)),
          s.declination,
        );
      case 'getBearing':
        return compassBearing(num(args[0]));
      case 'getDirection': {
        const out = args[0];
        const text = BEARINGS[compassBearing(num(args[1])) % 16]!;
        if (out && typeof out === 'object')
          for (let i = 0; i < 3 && i < out.length; i++) out.set(i, text.charCodeAt(i));
        return 0;
      }
    }
    return undefined;
  };

  // ---- Adafruit_VL53L0X ------------------------------------------------------------------

  const V = VL53L0X;
  const tofState = (object: number) => {
    const s = state(object, 0x29);
    s.budget ??= 33_000;
    s.rangeStatus ??= 0;
    return s as ObjectState & { budget: number; rangeStatus: number };
  };
  /** Reads the result registers into a ranging struct's fields, and clears the interrupt. */
  const tofResult = (s: ObjectState & { rangeStatus: number }, time: number, into?: Fields) => {
    const b = readRegs(s.address, V.RESULT_RANGE_STATUS, 12, time);
    if (b.length < 12) return null;
    write8(s.address, V.SYSTEM_INTERRUPT_CLEAR, 0x01, time);
    const device = (b[0]! & 0x78) >> 3;
    const mm = (b[10]! << 8) | b[11]!;
    s.rangeStatus = device === V.valid ? 0 : 4;
    if (into) {
      into.RangeMilliMeter = mm;
      into.RangeStatus = s.rangeStatus;
      into.TimeStamp = Math.trunc(time * 1000);
      into.MeasurementTimeUsec = s.budget ?? 33_000;
      into.RangeDMaxMilliMeter = 2000;
    }
    return mm;
  };
  const tofComplete = (s: ObjectState, time: number) =>
    (read8(s.address, V.RESULT_INTERRUPT_STATUS, time) & 0x07) !== 0;
  /** Starts one measurement and waits for it, polling every millisecond as the API does. */
  const tofSingle = (
    s: ObjectState & { rangeStatus: number; budget: number },
    method: string,
    time: number,
    finish: (mm: number | null) => number,
  ): Result => {
    if (s.pending === null || s.pending.method !== method) {
      if (write8(s.address, V.SYSRANGE_START, V.SINGLE, time) !== 0) return finish(null);
      // `result` holds when it started, for giving up.
      s.pending = { method, until: time + s.budget / 1e6, result: time };
      return { wait: s.pending.until };
    }
    if (time < s.pending.until - 1e-12) return { wait: s.pending.until };
    if (!tofComplete(s, time)) {
      // Not done yet: look again in 1 ms, giving up after a second (it was unplugged).
      if (time - s.pending.result > 1) {
        s.pending = null;
        return finish(null);
      }
      s.pending = { ...s.pending, until: time + 0.001 };
      return { wait: s.pending.until };
    }
    s.pending = null;
    return finish(0);
  };

  const tof = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    const s = tofState(object);
    switch (m) {
      case 'begin': {
        wire.begin();
        const want = num(args[0], 0x29) & 0x7f;
        s.address = 0x29;
        // A new address is set first, while the sensor is still at 0x29.
        if (want !== 0x29) {
          if (write8(0x29, V.I2C_SLAVE_DEVICE_ADDRESS, want, time) !== 0) return 0;
          s.address = want;
        }
        if (read8(s.address, V.IDENTIFICATION_MODEL_ID, time) !== V.id) return 0;
        // GPIO1: new sample ready, active low.
        write8(s.address, V.SYSTEM_INTERRUPT_CONFIG_GPIO, 0x04, time);
        tofBudget(s, s.budget, time);
        return 1;
      }
      case 'setAddress': {
        const want = num(args[0]) & 0x7f;
        if (write8(s.address, V.I2C_SLAVE_DEVICE_ADDRESS, want, time) !== 0) return 0;
        s.address = want;
        return 1;
      }
      case 'getAddress':
        return s.address;
      case 'rangingTest':
      case 'getSingleRangingMeasurement': {
        const into = fields(num(args[0]));
        return tofSingle(s, m, time, (ok) => {
          if (ok === null) return -20;
          return tofResult(s, time, into) === null ? -20 : 0;
        });
      }
      case 'readRange':
        return tofSingle(s, m, time, (ok) => {
          const mm = ok === null ? null : tofResult(s, time);
          return mm === null ? 0xffff : mm;
        });
      case 'readRangeStatus':
        return s.rangeStatus;
      case 'startRange':
        return write8(s.address, V.SYSRANGE_START, V.SINGLE, time) === 0 ? 1 : 0;
      case 'startRangeContinuous':
        return write8(s.address, V.SYSRANGE_START, V.BACK_TO_BACK, time) === 0 ? 1 : 0;
      case 'stopRangeContinuous':
        write8(s.address, V.SYSRANGE_START, 0x00, time);
        return 0;
      case 'isRangeComplete':
        return tofComplete(s, time) ? 1 : 0;
      case 'waitRangeComplete':
        if (tofComplete(s, time)) return 1;
        return { wait: time + 0.001 };
      case 'readRangeResult':
        return tofResult(s, time) ?? 0xffff;
      case 'configSensor': {
        const budgets = [33_000, 33_000, 20_000, 200_000];
        return tofBudget(s, budgets[num(args[0])] ?? 33_000, time) ? 1 : 0;
      }
      case 'setMeasurementTimingBudgetMicroSeconds':
        return tofBudget(s, num(args[0]), time) ? 1 : 0;
      case 'getMeasurementTimingBudgetMicroSeconds':
        return s.budget;
      case 'timeoutOccurred':
        return 0;
    }
    return undefined;
  };
  /** Sets the timing budget (µs, at least 20 ms): the chip's measurement takes that long. */
  const tofBudget = (s: ObjectState & { budget: number }, us: number, time: number) => {
    if (us < 20_000) return false;
    s.budget = us;
    const ms = Math.round(us / 1000);
    return send(s.address, [V.FINAL_RANGE_TIMEOUT, (ms >> 8) & 0xff, ms & 0xff], time) === 0;
  };

  return {
    /** A call on one of these libraries' classes, or undefined if it isn't one. */
    call(cls: string, m: string, object: number, args: readonly HostArg[], time: number): Result {
      switch (cls) {
        case 'Adafruit_MPU6050':
          return adafruitMpu(m, object, args, time);
        case 'MPU6050':
          return jrowberg(m, object, args, time);
        case 'Adafruit_ADXL345_Unified':
          return adxl(m, object, args, time);
        case 'QMC5883LCompass':
          return compass(m, object, args, time);
        case 'Adafruit_VL53L0X':
          return tof(m, object, args, time);
        case 'sensors_event_t':
        case 'VL53L0X_RangingMeasurementData_t':
          // A struct's field: what the call that filled it left there (0 until then).
          return events.get(object)?.[m] ?? 0;
      }
      return undefined;
    },
    reset() {
      objects.clear();
      events.clear();
    },
  };
}
