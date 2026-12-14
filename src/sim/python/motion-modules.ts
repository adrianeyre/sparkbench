import { ADXL345, GRAVITY, MPU6050, QMC5883L, VL53L0X } from '../motion-sensors';
import type { Runtime } from './interpreter';
import { readOnlyDict } from './micropython-network';
import { arg, defineClass, module, object, osError, type OwnBus, type PythonHost } from './modules';
import { arity, asInt, asNumber } from './operations';
import {
  PyError,
  raise,
  truthy,
  type Gen,
  type PyModule,
  type PyObject,
  type Value,
} from './values';

/**
 * The motion and position sensor drivers (#239, ADR-0108), whose calls
 * mirror the MicroPython drivers people use, register by register through
 * the board's I2C bus as the real ones do through `I2C.writeto_mem` and
 * `readfrom_mem`, so with nothing answering they raise `OSError`:
 *
 * - `mpu6050`: adamjezek98's `accel(i2c)` with `get_values()`, Tim
 *   Hanewich's `MPU6050(i2c)` with `read_accel_data()` and
 *   `read_gyro_data()`, and the Pi's mpu6050-raspberrypi `mpu6050(0x68)`
 *   with `get_accel_data()`.
 * - `adxl345`: `ADXL345(i2c)` with `acceleration`, `range`, `data_rate`,
 *   tap detection and `events` (as Adafruit's driver), plus `xValue` …
 *   and `get_axes()`.
 * - `qmc5883l`: robert-hh's `QMC5883L(i2c)` with `read_raw()` and
 *   `read_scaled()`, plus py_qmc5883l's `get_bearing()`.
 * - `vl53l0x`: `VL53L0X(i2c)` with `ping()`, `start()`, `read()`, `stop()`
 *   and the timing budget, plus `range` and `set_address()`.
 *
 * On the Pi-style board, with no `machine.I2C`, they take no bus and use the
 * board's own (`OwnBus`).
 */

export const MOTION_SENSOR_MODULES = ['mpu6050', 'adxl345', 'qmc5883l', 'vl53l0x'] as const;

/** Registers over the board's I2C bus, raising OSError as `machine.I2C` does. */
function registers(host: PythonHost, rt: Runtime) {
  const lib = (name: string, args: readonly (number | string)[] = []) =>
    host.library?.(name, 0, args, rt.now());
  const write = (address: number, bytes: readonly number[]) => {
    if (!host.library) return osError(5, 'EIO');
    lib('TwoWire.beginTransmission', [address]);
    for (const b of bytes) lib('TwoWire.write', [b & 0xff]);
    const result = lib('TwoWire.endTransmission');
    if (result === 2) osError(19, 'ENODEV');
    if (result !== 0) osError(5, 'EIO');
  };
  const read = (address: number, register: number, count: number): number[] => {
    write(address, [register]);
    const got = Number(lib('TwoWire.requestFrom', [address, count]) ?? 0);
    if (got < count) osError(19, 'ENODEV');
    const out: number[] = [];
    for (let i = 0; i < got; i++) out.push(Number(lib('TwoWire.read')) & 0xff);
    return out;
  };
  return {
    write,
    read,
    read8: (address: number, register: number) => read(address, register, 1)[0]!,
    write8: (address: number, register: number, value: number) =>
      write(address, [register, value & 0xff]),
  };
}

/** The driver's I2C argument: a `machine.I2C` or `SoftI2C`, or none for the board's own. */
function needsI2c(v: Value | undefined, name: string, ownBus: OwnBus): void {
  if (ownBus(v)) return;
  const ok =
    v !== null &&
    typeof v === 'object' &&
    v.kind === 'object' &&
    (v.cls.name === 'I2C' || v.cls.name === 'SoftI2C');
  if (!ok) raise('TypeError', `${name} needs an I2C object`, 'pyType', { operation: name });
}

const int = (n: number): Value => BigInt(Math.trunc(n));
const tuple = (items: readonly Value[]): Value => ({ kind: 'tuple', items });
const list = (items: Value[]): Value => ({ kind: 'list', items });
const s16 = (hi: number, lo: number) => (((hi << 8) | lo) << 16) >> 16;
const s16le = (lo: number, hi: number) => s16(hi, lo);
const addressOf = (v: Value | undefined, fallback: number, name: string) =>
  v === undefined || v === null ? fallback : Number(asInt(v, name)) & 0x7f;

// ---- mpu6050 -----------------------------------------------------------------------------

const ACCEL_LSB = [16384, 8192, 4096, 2048];
const GYRO_LSB = [131, 65.5, 32.8, 16.4];

function mpu6050Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = registers(host, rt);
  const R = MPU6050;
  const addr = (self: PyObject) => self.state.addr as number;
  /** The 14 data bytes from ACCEL_XOUT_H: three accel, temperature, three gyro words. */
  const words = (self: PyObject) => {
    const b = i2c.read(addr(self), R.ACCEL_XOUT_H, 14);
    return Array.from({ length: 7 }, (_, i) => s16(b[2 * i]!, b[2 * i + 1]!));
  };
  const temperature = (raw: number) => raw / 340 + 36.53;
  const range = (self: PyObject, reg: number) => (i2c.read8(addr(self), reg) >> 3) & 3;

  // adamjezek98's MPU6050-ESP8266-MicroPython: `accel(i2c)`.
  const accel = defineClass(
    'accel',
    (a, cls) => {
      arity('accel', a, 1, 2);
      needsI2c(arg(a, 0, 'i2c'), 'accel', ownBus);
      const self = object(cls, { addr: addressOf(arg(a, 1, 'addr'), 0x68, 'accel') });
      // Wakes the chip: PWR_MGMT_1 = 0.
      i2c.write8(addr(self), R.PWR_MGMT_1, 0);
      return self;
    },
    {
      get_raw_values: (self) => ({
        kind: 'bytes',
        data: String.fromCharCode(...i2c.read(addr(self), R.ACCEL_XOUT_H, 14)),
      }),
      get_ints: (self) => list(i2c.read(addr(self), R.ACCEL_XOUT_H, 14).map(int)),
      bytes_toint: (_self, a) => {
        const [hi, lo] = arity('bytes_toint', a, 2);
        return int(s16(Number(asInt(hi!, 'bytes_toint')), Number(asInt(lo!, 'bytes_toint'))));
      },
      get_values: (self) => {
        const w = words(self);
        return readOnlyDict([
          ['AcX', int(w[0]!)],
          ['AcY', int(w[1]!)],
          ['AcZ', int(w[2]!)],
          ['Tmp', temperature(w[3]!)],
          ['GyX', int(w[4]!)],
          ['GyY', int(w[5]!)],
          ['GyZ', int(w[6]!)],
        ]);
      },
    },
  );

  // Tim Hanewich's MPU6050 for MicroPython: `MPU6050(i2c)`, then `wake()`.
  const MPU = defineClass(
    'MPU6050',
    (a, cls) => {
      arity('MPU6050', a, 0, 2);
      needsI2c(arg(a, 0, 'i2c'), 'MPU6050', ownBus);
      return object(cls, { addr: addressOf(arg(a, 1, 'address'), 0x68, 'MPU6050') });
    },
    {
      wake: (self) => (i2c.write8(addr(self), R.PWR_MGMT_1, 0x00), null),
      sleep: (self) => (i2c.write8(addr(self), R.PWR_MGMT_1, 0x40), null),
      who_am_i: (self) => int(i2c.read8(addr(self), R.WHO_AM_I)),
      read_temperature: (self) =>
        temperature(s16(...(i2c.read(addr(self), R.TEMP_OUT_H, 2) as [number, number]))),
      read_gyro_range: (self) => int(range(self, R.GYRO_CONFIG)),
      write_gyro_range: (self, a) => {
        const r = Number(asInt(arity('write_gyro_range', a, 1)[0]!, 'write_gyro_range')) & 3;
        i2c.write8(addr(self), R.GYRO_CONFIG, r << 3);
        return null;
      },
      read_accel_range: (self) => int(range(self, R.ACCEL_CONFIG)),
      write_accel_range: (self, a) => {
        const r = Number(asInt(arity('write_accel_range', a, 1)[0]!, 'write_accel_range')) & 3;
        i2c.write8(addr(self), R.ACCEL_CONFIG, r << 3);
        return null;
      },
      read_lpf_range: (self) => int(i2c.read8(addr(self), R.CONFIG) & 7),
      write_lpf_range: (self, a) => {
        const r = Number(asInt(arity('write_lpf_range', a, 1)[0]!, 'write_lpf_range')) & 7;
        i2c.write8(addr(self), R.CONFIG, r);
        return null;
      },
      read_gyro_data: (self) => {
        const scale = GYRO_LSB[range(self, R.GYRO_CONFIG)]!;
        const w = words(self);
        return tuple([w[4]! / scale, w[5]! / scale, w[6]! / scale]);
      },
      read_accel_data: (self) => {
        const scale = ACCEL_LSB[range(self, R.ACCEL_CONFIG)]!;
        const w = words(self);
        return tuple([w[0]! / scale, w[1]! / scale, w[2]! / scale]);
      },
    },
  );

  // The Pi's mpu6050-raspberrypi: `mpu6050(0x68)`, awake at once.
  const ACCEL_RANGES = { 0x00: 2, 0x08: 4, 0x10: 8, 0x18: 16 } as Record<number, number>;
  const GYRO_RANGES = { 0x00: 250, 0x08: 500, 0x10: 1000, 0x18: 2000 } as Record<number, number>;
  const xyz = (x: number, y: number, z: number) =>
    readOnlyDict([
      ['x', x],
      ['y', y],
      ['z', z],
    ]);
  const piAccel = (self: PyObject, g: boolean) => {
    const scale = ACCEL_LSB[range(self, R.ACCEL_CONFIG)]!;
    const w = words(self);
    const k = g ? 1 : GRAVITY;
    return xyz((w[0]! / scale) * k, (w[1]! / scale) * k, (w[2]! / scale) * k);
  };
  const piGyro = (self: PyObject) => {
    const scale = GYRO_LSB[range(self, R.GYRO_CONFIG)]!;
    const w = words(self);
    return xyz(w[4]! / scale, w[5]! / scale, w[6]! / scale);
  };
  const piTemp = (self: PyObject) =>
    temperature(s16(...(i2c.read(addr(self), R.TEMP_OUT_H, 2) as [number, number])));
  const mpu6050 = defineClass(
    'mpu6050',
    (a, cls) => {
      arity('mpu6050', a, 0, 2);
      // mpu6050(address, bus=1) on the Pi; elsewhere it takes an I2C object first.
      const first = arg(a, 0, 'address');
      const isBus = first !== undefined && first !== null && typeof first === 'object';
      needsI2c(isBus ? first : undefined, 'mpu6050', ownBus);
      const address = isBus ? arg(a, 1, 'address') : first;
      const self = object(cls, { addr: addressOf(address, 0x68, 'mpu6050') });
      i2c.write8(addr(self), R.PWR_MGMT_1, 0x00);
      return self;
    },
    {
      get_temp: (self) => piTemp(self),
      get_accel_data: (self, a) => piAccel(self, truthy(arg(a, 0, 'g') ?? false)),
      get_gyro_data: (self) => piGyro(self),
      get_all_data: (self) => list([piAccel(self, false), piGyro(self), piTemp(self)]),
      set_accel_range: (self, a) => {
        const v = Number(asInt(arity('set_accel_range', a, 1)[0]!, 'set_accel_range'));
        i2c.write8(addr(self), R.ACCEL_CONFIG, 0x00);
        i2c.write8(addr(self), R.ACCEL_CONFIG, v & 0x18);
        return null;
      },
      read_accel_range: (self, a) => {
        const raw = i2c.read8(addr(self), R.ACCEL_CONFIG) & 0x18;
        return truthy(arg(a, 0, 'raw') ?? false) ? int(raw) : int(ACCEL_RANGES[raw] ?? -1);
      },
      set_gyro_range: (self, a) => {
        const v = Number(asInt(arity('set_gyro_range', a, 1)[0]!, 'set_gyro_range'));
        i2c.write8(addr(self), R.GYRO_CONFIG, 0x00);
        i2c.write8(addr(self), R.GYRO_CONFIG, v & 0x18);
        return null;
      },
      read_gyro_range: (self, a) => {
        const raw = i2c.read8(addr(self), R.GYRO_CONFIG) & 0x18;
        return truthy(arg(a, 0, 'raw') ?? false) ? int(raw) : int(GYRO_RANGES[raw] ?? -1);
      },
      set_filter_range: (self, a) => {
        const v = Number(asInt(a.args[0] ?? 0x06n, 'set_filter_range')) & 7;
        const now = i2c.read8(addr(self), R.CONFIG);
        i2c.write8(addr(self), R.CONFIG, (now & 0xf8) | v);
        return null;
      },
    },
    {
      attrs: {
        GRAVITIY_MS2: GRAVITY,
        ACCEL_SCALE_MODIFIER_2G: 16384.0,
        ACCEL_SCALE_MODIFIER_4G: 8192.0,
        ACCEL_SCALE_MODIFIER_8G: 4096.0,
        ACCEL_SCALE_MODIFIER_16G: 2048.0,
        GYRO_SCALE_MODIFIER_250DEG: 131.0,
        GYRO_SCALE_MODIFIER_500DEG: 65.5,
        GYRO_SCALE_MODIFIER_1000DEG: 32.8,
        GYRO_SCALE_MODIFIER_2000DEG: 16.4,
        ACCEL_RANGE_2G: 0x00n,
        ACCEL_RANGE_4G: 0x08n,
        ACCEL_RANGE_8G: 0x10n,
        ACCEL_RANGE_16G: 0x18n,
        GYRO_RANGE_250DEG: 0x00n,
        GYRO_RANGE_500DEG: 0x08n,
        GYRO_RANGE_1000DEG: 0x10n,
        GYRO_RANGE_2000DEG: 0x18n,
        FILTER_BW_256: 0x00n,
        FILTER_BW_188: 0x01n,
        FILTER_BW_98: 0x02n,
        FILTER_BW_42: 0x03n,
        FILTER_BW_20: 0x04n,
        FILTER_BW_10: 0x05n,
        FILTER_BW_5: 0x06n,
      },
    },
  );

  return module('mpu6050', { accel, MPU6050: MPU, mpu6050 });
}

// ---- adxl345 -------------------------------------------------------------------------------

function adxl345Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = registers(host, rt);
  const A = ADXL345;
  const addr = (self: PyObject) => self.state.addr as number;
  const axes = (self: PyObject) => {
    const b = i2c.read(addr(self), A.DATAX0, 6);
    return [s16le(b[0]!, b[1]!), s16le(b[2]!, b[3]!), s16le(b[4]!, b[5]!)];
  };
  const raw = (i: number) => (self: PyObject) => int(axes(self)[i]!);
  const enabled = (self: PyObject) => self.state.enabled as Record<string, boolean>;

  const ADXL = defineClass(
    'ADXL345',
    (a, cls) => {
      arity('ADXL345', a, 0, 2);
      needsI2c(arg(a, 0, 'i2c'), 'ADXL345', ownBus);
      const self = object(cls, {
        addr: addressOf(arg(a, 1, 'address'), 0x53, 'ADXL345'),
        enabled: {},
      });
      if (i2c.read8(addr(self), A.DEVID) !== A.id)
        raise('RuntimeError', 'Failed to find ADXL345!', 'pyRaise', {
          type: 'RuntimeError',
          message: 'Failed to find ADXL345!',
        });
      // Measuring, with every interrupt off.
      i2c.write8(addr(self), A.INT_ENABLE, 0);
      i2c.write8(addr(self), A.POWER_CTL, A.MEASURE);
      return self;
    },
    {
      get_axes: (self, a) => {
        const g = truthy(arg(a, 0, 'gforce') ?? false);
        const [x, y, z] = axes(self).map((v) => v * 0.004 * (g ? 1 : GRAVITY));
        return readOnlyDict([
          ['x', x!],
          ['y', y!],
          ['z', z!],
        ]);
      },
      RP_calculate: (_self, a) => {
        const [x, y, z] = arity('RP_calculate', a, 3).map((v) => asNumber(v, 'RP_calculate'));
        const roll = (Math.atan2(y!, z!) * 180) / Math.PI;
        const pitch = (Math.atan2(-x!, Math.sqrt(y! * y! + z! * z!)) * 180) / Math.PI;
        return tuple([roll, pitch]);
      },
      enable_tap_detection: (self, a) => {
        const n = (name: string, fallback: bigint) =>
          Number(asInt(a.keywords.get(name) ?? fallback, 'enable_tap_detection'));
        const taps = n('tap_count', 1n);
        let active = i2c.read8(addr(self), A.INT_ENABLE);
        i2c.write8(addr(self), A.INT_ENABLE, 0);
        i2c.write8(addr(self), A.TAP_AXES, 0b111);
        i2c.write8(addr(self), A.THRESH_TAP, n('threshold', 20n));
        i2c.write8(addr(self), A.DUR, n('duration', 50n));
        if (taps === 2) {
          i2c.write8(addr(self), 0x22, n('latency', 20n));
          i2c.write8(addr(self), 0x23, n('window', 255n));
          active |= A.DOUBLE_TAP;
        } else active |= A.SINGLE_TAP;
        if (taps !== 1 && taps !== 2)
          raise(
            'ValueError',
            'tap must be 0 to disable, 1 for single tap, or 2 for double tap',
            'pyValue',
            {
              name: 'enable_tap_detection',
            },
          );
        i2c.write8(addr(self), A.INT_ENABLE, active);
        enabled(self).tap = true;
        return null;
      },
      disable_tap_detection: (self) => {
        const active = i2c.read8(addr(self), A.INT_ENABLE);
        i2c.write8(addr(self), A.INT_ENABLE, active & ~(A.SINGLE_TAP | A.DOUBLE_TAP));
        enabled(self).tap = false;
        return null;
      },
    },
    {
      properties: {
        acceleration: {
          get: (self) => tuple(axes(self).map((v) => v * 0.004 * GRAVITY)),
        },
        xValue: { get: raw(0) },
        yValue: { get: raw(1) },
        zValue: { get: raw(2) },
        range: {
          get: (self) => int(i2c.read8(addr(self), A.DATA_FORMAT) & 3),
          set: (self, v) => {
            const now = i2c.read8(addr(self), A.DATA_FORMAT);
            const r = Number(asInt(v, 'range')) & 3;
            i2c.write8(addr(self), A.DATA_FORMAT, (now & ~0x0f) | r | A.FULL_RES);
            return null;
          },
        },
        data_rate: {
          get: (self) => int(i2c.read8(addr(self), A.BW_RATE) & 0x0f),
          set: (self, v) => {
            i2c.write8(addr(self), A.BW_RATE, Number(asInt(v, 'data_rate')) & 0x0f);
            return null;
          },
        },
        events: {
          get: (self) => {
            const source = i2c.read8(addr(self), A.INT_SOURCE);
            const out: [string, Value][] = [];
            if (enabled(self).tap)
              out.push(['tap', (source & (A.SINGLE_TAP | A.DOUBLE_TAP)) !== 0]);
            return readOnlyDict(out);
          },
        },
      },
    },
  );
  return module('adxl345', {
    ADXL345: ADXL,
    RANGE_2_G: 0n,
    RANGE_4_G: 1n,
    RANGE_8_G: 2n,
    RANGE_16_G: 3n,
    DATARATE_3200_HZ: 0b1111n,
    DATARATE_1600_HZ: 0b1110n,
    DATARATE_800_HZ: 0b1101n,
    DATARATE_400_HZ: 0b1100n,
    DATARATE_200_HZ: 0b1011n,
    DATARATE_100_HZ: 0b1010n,
    DATARATE_50_HZ: 0b1001n,
    DATARATE_25_HZ: 0b1000n,
    STANDARD_GRAVITY: GRAVITY,
  });
}

// ---- qmc5883l -----------------------------------------------------------------------------

function qmc5883lModule(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = registers(host, rt);
  const Q = QMC5883L;
  const CONFIG = {
    CONFIG_OS512: 0b00000000,
    CONFIG_OS256: 0b01000000,
    CONFIG_OS128: 0b10000000,
    CONFIG_OS64: 0b11000000,
    CONFIG_2GAUSS: 0b00000000,
    CONFIG_8GAUSS: 0b00010000,
    CONFIG_10HZ: 0b00000000,
    CONFIG_50HZ: 0b00000100,
    CONFIG_100HZ: 0b00001000,
    CONFIG_200HZ: 0b00001100,
    CONFIG_STANDBY: 0,
    CONFIG_CONT: 1,
  } as const;
  const addr = (self: PyObject) => self.state.addr as number;
  function* reconfig(self: PyObject): Gen<void> {
    const s = self.state as Record<string, number>;
    i2c.write8(addr(self), Q.CONTROL1, s.oversampling! | s.range! | s.rate! | s.mode!);
    yield* rt.sleep(0.01);
    // CONFIG2: interrupt off.
    i2c.write8(addr(self), Q.CONTROL2, 0b00000001);
    yield* rt.sleep(0.01);
  }
  function* reset(self: PyObject): Gen<void> {
    i2c.write8(addr(self), Q.SET_RESET, 1);
    yield* rt.sleep(0.1);
    yield* reconfig(self);
  }
  /** x, y, z, temperature, status: the driver re-uses the last values when a read fails. */
  function* readRaw(self: PyObject): Gen<number[]> {
    try {
      let tries = 0;
      while ((i2c.read8(addr(self), Q.STATUS) & Q.DRDY) === 0 && tries++ < 200)
        yield* rt.sleep(0.005);
      const b = i2c.read(addr(self), Q.DATA, 9);
      self.state.last = [
        s16le(b[0]!, b[1]!),
        s16le(b[2]!, b[3]!),
        s16le(b[4]!, b[5]!),
        s16le(b[7]!, b[8]!),
        b[6]!,
      ];
    } catch (e) {
      // An OSError: the driver carries on with the old values.
      if (!(e instanceof PyError) || e.value.type !== 'OSError') throw e;
    }
    return self.state.last as number[];
  }
  const scaleOf = (self: PyObject) =>
    (self.state.range as number) === CONFIG.CONFIG_2GAUSS ? 12000 : 3000;
  const QMC = defineClass(
    'QMC5883L',
    function* (a, cls): Gen<Value> {
      arity('QMC5883L', a, 0, 3);
      needsI2c(arg(a, 0, 'i2c'), 'QMC5883L', ownBus);
      const offset = arg(a, 1, 'offset') ?? a.keywords.get('temp_offset');
      const self = object(cls, {
        addr: addressOf(a.keywords.get('address') ?? arg(a, 2, 'address'), 0x0d, 'QMC5883L'),
        tempOffset: offset === undefined ? 50 : asNumber(offset, 'QMC5883L'),
        oversampling: CONFIG.CONFIG_OS64,
        range: CONFIG.CONFIG_2GAUSS,
        rate: CONFIG.CONFIG_100HZ,
        mode: CONFIG.CONFIG_CONT,
        declination: 0,
        last: [0, 0, 0, 0, 0],
      });
      yield* reset(self);
      return self;
    },
    {
      *reset(self): Gen<Value> {
        yield* reset(self);
        return null;
      },
      *set_oversampling(self, a): Gen<Value> {
        const n = Number(asInt(arity('set_oversampling', a, 1)[0]!, 'set_oversampling'));
        const v = { 512: 0, 256: 0x40, 128: 0x80, 64: 0xc0 }[n];
        if (v === undefined)
          raise('ValueError', 'Invalid parameter', 'pyValue', { name: 'set_oversampling' });
        self.state.oversampling = v;
        yield* reconfig(self);
        return null;
      },
      *set_range(self, a): Gen<Value> {
        const n = Number(asInt(arity('set_range', a, 1)[0]!, 'set_range'));
        if (n !== 2 && n !== 8)
          raise('ValueError', 'Invalid parameter', 'pyValue', { name: 'set_range' });
        self.state.range = n === 2 ? CONFIG.CONFIG_2GAUSS : CONFIG.CONFIG_8GAUSS;
        yield* reconfig(self);
        return null;
      },
      *set_sampling_rate(self, a): Gen<Value> {
        const n = Number(asInt(arity('set_sampling_rate', a, 1)[0]!, 'set_sampling_rate'));
        const v = { 10: 0, 50: 0b100, 100: 0b1000, 200: 0b1100 }[n];
        if (v === undefined)
          raise('ValueError', 'Invalid parameter', 'pyValue', { name: 'set_sampling_rate' });
        self.state.rate = v;
        yield* reconfig(self);
        return null;
      },
      ready: (self) => {
        const status = i2c.read8(addr(self), Q.STATUS);
        return int(status === 4 ? Q.DRDY : status & Q.DRDY);
      },
      *read_raw(self): Gen<Value> {
        const [x, y, z, t, status] = yield* readRaw(self);
        return tuple([int(x!), int(y!), int(z!), int(t!), int(status!)]);
      },
      *read_scaled(self): Gen<Value> {
        const [x, y, z, t] = yield* readRaw(self);
        const scale = scaleOf(self);
        return tuple([
          x! / scale,
          y! / scale,
          z! / scale,
          t! / 100 + (self.state.tempOffset as number),
        ]);
      },
      // py_qmc5883l's names, as on the Pi.
      *get_magnet_raw(self): Gen<Value> {
        const [x, y, z] = yield* readRaw(self);
        return list([int(x!), int(y!), int(z!)]);
      },
      *get_magnet(self): Gen<Value> {
        const [x, y] = yield* readRaw(self);
        return list([x!, y!]);
      },
      *get_bearing(self): Gen<Value> {
        const [x, y] = yield* readRaw(self);
        let b = (Math.atan2(y!, x!) * 180) / Math.PI;
        if (b < 0) b += 360;
        b += self.state.declination as number;
        if (b < 0) b += 360;
        else if (b >= 360) b -= 360;
        return b;
      },
    },
    {
      attrs: Object.fromEntries(Object.entries(CONFIG).map(([k, v]) => [k, BigInt(v)])),
      properties: {
        declination: {
          get: (self) => self.state.declination as number,
          set: (self, v) => {
            self.state.declination = asNumber(v, 'declination');
            return null;
          },
        },
      },
    },
  );
  return module('qmc5883l', { QMC5883L: QMC });
}

// ---- vl53l0x ------------------------------------------------------------------------------

function vl53l0xModule(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = registers(host, rt);
  const V = VL53L0X;
  const addr = (self: PyObject) => self.state.addr as number;
  /** Waits for a result (polling each millisecond), reads it and clears the interrupt. */
  function* result(self: PyObject): Gen<number> {
    const started = rt.now();
    while ((i2c.read8(addr(self), V.RESULT_INTERRUPT_STATUS) & 0x07) === 0) {
      if (rt.now() - started > 0.5) osError(110, 'ETIMEDOUT');
      yield* rt.sleep(0.001);
    }
    const b = i2c.read(addr(self), V.RESULT_RANGE_MM, 2);
    i2c.write8(addr(self), V.SYSTEM_INTERRUPT_CLEAR, 0x01);
    return (b[0]! << 8) | b[1]!;
  }
  function* single(self: PyObject): Gen<number> {
    i2c.write8(addr(self), V.SYSRANGE_START, V.SINGLE);
    yield* rt.sleep((self.state.budget as number) / 1e6);
    return yield* result(self);
  }
  const setBudget = (self: PyObject, us: number) => {
    if (us < 20_000)
      raise('ValueError', 'budget must be at least 20000 us', 'pyValue', {
        name: 'set_measurement_timing_budget',
      });
    self.state.budget = us;
    const ms = Math.round(us / 1000);
    i2c.write(addr(self), [V.FINAL_RANGE_TIMEOUT, (ms >> 8) & 0xff, ms & 0xff]);
  };
  const TOF = defineClass(
    'VL53L0X',
    (a, cls) => {
      arity('VL53L0X', a, 0, 3);
      needsI2c(arg(a, 0, 'i2c'), 'VL53L0X', ownBus);
      const self = object(cls, {
        addr: addressOf(arg(a, 1, 'address'), 0x29, 'VL53L0X'),
        budget: 33_000,
      });
      if (i2c.read8(addr(self), V.IDENTIFICATION_MODEL_ID) !== V.id)
        raise(
          'RuntimeError',
          'Failed to find expected ID register values. Check wiring!',
          'pyRaise',
          {
            type: 'RuntimeError',
            message: 'Failed to find expected ID register values. Check wiring!',
          },
        );
      i2c.write8(addr(self), V.SYSTEM_INTERRUPT_CONFIG_GPIO, 0x04);
      return self;
    },
    {
      *ping(self): Gen<Value> {
        return int(yield* single(self));
      },
      start: (self) => {
        i2c.write8(addr(self), V.SYSRANGE_START, V.BACK_TO_BACK);
        return null;
      },
      start_continuous: (self) => {
        i2c.write8(addr(self), V.SYSRANGE_START, V.BACK_TO_BACK);
        return null;
      },
      *read(self): Gen<Value> {
        return int(yield* result(self));
      },
      stop: (self) => {
        i2c.write8(addr(self), V.SYSRANGE_START, 0x00);
        return null;
      },
      stop_continuous: (self) => {
        i2c.write8(addr(self), V.SYSRANGE_START, 0x00);
        return null;
      },
      set_address: (self, a) => {
        const next = Number(asInt(arity('set_address', a, 1)[0]!, 'set_address')) & 0x7f;
        i2c.write8(addr(self), V.I2C_SLAVE_DEVICE_ADDRESS, next);
        self.state.addr = next;
        return null;
      },
      set_measurement_timing_budget: (self, a) => {
        const us = Number(asInt(arity('set_measurement_timing_budget', a, 1)[0]!, 'budget'));
        setBudget(self, us);
        return true;
      },
      get_measurement_timing_budget: (self) => int(self.state.budget as number),
    },
    {
      properties: {
        range: {
          *get(self): Gen<Value> {
            return int(yield* single(self));
          },
        },
        data_ready: {
          get: (self) => (i2c.read8(addr(self), V.RESULT_INTERRUPT_STATUS) & 0x07) !== 0,
        },
        measurement_timing_budget: {
          get: (self) => int(self.state.budget as number),
          set: (self, v) => {
            setBudget(self, Number(asInt(v, 'measurement_timing_budget')));
            return null;
          },
        },
      },
    },
  );
  return module('vl53l0x', { VL53L0X: TOF });
}

/** The modules by name, for `createModules`. */
export function motionSensorModules(
  host: PythonHost,
  rt: Runtime,
  ownBus: OwnBus,
): Record<string, () => PyModule> {
  return {
    mpu6050: () => mpu6050Module(host, rt, ownBus),
    adxl345: () => adxl345Module(host, rt, ownBus),
    qmc5883l: () => qmc5883lModule(host, rt, ownBus),
    vl53l0x: () => vl53l0xModule(host, rt, ownBus),
  };
}
