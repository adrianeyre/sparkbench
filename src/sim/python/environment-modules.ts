import { altitude, parseCalibration } from '../environment-libraries';
import {
  AHT20,
  BMX280,
  bmxMeasureTime,
  bmxPressure,
  bmxTFine,
  sensirionCrc,
  SGP30,
  type Bmx280Calibration,
} from '../environment-sensors';
import type { Runtime } from './interpreter';
import { arg, defineClass, module, object, osError, type OwnBus, type PythonHost } from './modules';
import { arity, asInt, asNumber } from './operations';
import { raise, truthy, type Gen, type PyModule, type PyObject, type Value } from './values';

/**
 * The weather and air sensor drivers for MicroPython boards (#238,
 * ADR-0103), whose calls mirror the drivers people use:
 *
 * - `bmp280`: dafvid's `BMP280(i2c, addr=0x76)`, with `temperature`,
 *   `pressure` (Pa), `use_case`, `oversample`, `power_mode` and the rest;
 * - `bme280`: robert-hh's `BME280(i2c=i2c)` (bme280_float), with `values`,
 *   `read_compensated_data()`, `altitude`, `sealevel` and `dew_point`, and the
 *   `temperature`, `pressure` and `humidity` strings of the copy in many
 *   tutorials;
 * - `sht31`: kfricke's `SHT31(i2c, addr=0x44)` with `get_temp_humi()`;
 * - `ahtx0`: targetblank's `AHT20(i2c)` and `AHT10(i2c)` with `temperature`
 *   and `relative_humidity`;
 * - `sgp30`: the port of Adafruit's `Adafruit_SGP30(i2c)` (also as `SGP30`)
 *   with `eCO2`, `TVOC`, `iaq_measure()` and the baselines.
 *
 * Each talks to its chip byte by byte through the board's `Wire`, as the real
 * ones do through `I2C.writeto`, `readfrom` and `readfrom_mem`, and does the
 * chip's sums itself, so with nothing answering they raise `OSError`. On the
 * Pi-style board, with no `machine.I2C`, they take no bus and use the board's
 * own (`OwnBus`), as the light sensors do.
 */

export const ENVIRONMENT_SENSOR_MODULES = ['bmp280', 'bme280', 'sht31', 'ahtx0', 'sgp30'] as const;

/** Bytes over the board's I2C bus, raising OSError as `machine.I2C` does. */
function bus(host: PythonHost, rt: Runtime) {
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
  const read = (address: number, count: number): number[] => {
    if (!host.library) return osError(5, 'EIO');
    const got = Number(lib('TwoWire.requestFrom', [address, count]) ?? 0);
    if (got === 0 && count > 0) osError(19, 'ENODEV');
    const out: number[] = [];
    for (let i = 0; i < got; i++) out.push(Number(lib('TwoWire.read')) & 0xff);
    return out;
  };
  /** `readfrom_mem`: the register, then the bytes from it. */
  const readMem = (address: number, register: number, count: number) => {
    write(address, [register]);
    return read(address, count);
  };
  return { write, read, readMem };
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
const address = (v: Value | undefined, fallback: number, name: string) =>
  v === undefined || v === null ? fallback : Number(asInt(v, name)) & 0x7f;
const tuple = (items: readonly Value[]): Value => ({ kind: 'tuple', items });
const list = (items: Value[]): Value => ({ kind: 'list', items });
const attrs = (table: Readonly<Record<string, number>>) =>
  Object.fromEntries(Object.entries(table).map(([k, v]) => [k, BigInt(v)]));

// ---- bmp280 ------------------------------------------------------------------------------

const BMP280_CONSTANTS = {
  BMP280_OS_NONE: 0,
  BMP280_OS_ULTRALOW: 1,
  BMP280_OS_LOW: 2,
  BMP280_OS_STANDARD: 3,
  BMP280_OS_HIGH: 4,
  BMP280_OS_ULTRAHIGH: 5,
  BMP280_POWER_SLEEP: 0,
  BMP280_POWER_FORCED: 1,
  BMP280_POWER_NORMAL: 3,
  BMP280_CASE_HANDHELD_LOW: 0,
  BMP280_CASE_HANDHELD_DYN: 1,
  BMP280_CASE_WEATHER: 2,
  BMP280_CASE_FLOOR: 3,
  BMP280_CASE_DROP: 4,
  BMP280_CASE_INDOOR: 5,
  BMP280_STANDBY_0_5: 0,
  BMP280_STANDBY_62_5: 1,
  BMP280_STANDBY_125: 2,
  BMP280_STANDBY_250: 3,
  BMP280_STANDBY_500: 4,
  BMP280_STANDBY_1000: 5,
  BMP280_STANDBY_2000: 6,
  BMP280_STANDBY_4000: 7,
  BMP280_IIR_FILTER_OFF: 0,
  BMP280_IIR_FILTER_2: 1,
  BMP280_IIR_FILTER_4: 2,
  BMP280_IIR_FILTER_8: 3,
  BMP280_IIR_FILTER_16: 4,
  BMP280_SPI3W_ON: 1,
  BMP280_SPI3W_OFF: 0,
} as const;

/** Oversampling settings (`oversample`): pressure's code, then temperature's. */
const BMP280_OS = [
  [0, 0],
  [1, 1],
  [2, 1],
  [3, 1],
  [4, 1],
  [5, 2],
] as const;

/** Bosch's use cases: oversampling setting, IIR filter, standby, power mode. */
const BMP280_CASES = [
  [5, 2, 1, 3],
  [3, 4, 0, 3],
  [1, 0, 5, 1],
  [3, 2, 2, 3],
  [2, 0, 0, 3],
  [5, 4, 0, 3],
] as const;

function bmp280Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = bus(host, rt);
  const addr = (self: PyObject) => self.state.addr as number;
  const reg = (self: PyObject, r: number) => i2c.readMem(addr(self), r, 1)[0] ?? 0;
  const setReg = (self: PyObject, r: number, v: number) => i2c.write(addr(self), [r, v & 0xff]);
  /** Writes bits [shift, shift+width) of a register. */
  const bits = (self: PyObject, r: number, shift: number, width: number, v: number) => {
    const mask = ((1 << width) - 1) << shift;
    setReg(self, r, (reg(self, r) & ~mask) | ((v << shift) & mask));
  };
  const field = (self: PyObject, r: number, shift: number, width: number) =>
    (reg(self, r) >> shift) & ((1 << width) - 1);
  /** All six data bytes at once, as the datasheet says; a forced or sleeping chip measures first. */
  function* gauge(self: PyObject): Gen<{ t: number; p: number }> {
    const meas = reg(self, BMX280.ctrlMeas);
    if ((meas & 3) !== 3) {
      setReg(self, BMX280.ctrlMeas, (meas & 0xfc) | 1);
      yield* rt.sleep(bmxMeasureTime(meas >> 5, (meas >> 2) & 7) + 0.001);
    }
    const d = i2c.readMem(addr(self), BMX280.pressMsb, 6);
    const raw = (i: number) =>
      ((d[i] ?? 0) << 12) | ((d[i + 1] ?? 0) << 4) | ((d[i + 2] ?? 0) >> 4);
    return { p: raw(0), t: raw(3) };
  }
  const calibration = (self: PyObject) => self.state.calibration as Bmx280Calibration;
  const BMP280 = defineClass(
    'BMP280',
    (a, cls) => {
      arity('BMP280', a, 0, 3);
      needsI2c(arg(a, 0, 'i2c_bus'), 'BMP280', ownBus);
      const self = object(cls, { addr: address(arg(a, 1, 'addr'), 0x76, 'BMP280') });
      self.state.calibration = parseCalibration(i2c.readMem(addr(self), BMX280.calibration, 24));
      const useCase = arg(a, 2, 'use_case');
      if (useCase !== null)
        useCaseOf(self, useCase === undefined ? 1 : Number(asInt(useCase, 'use_case')));
      return self;
    },
    {
      reset: (self) => (setReg(self, BMX280.reset, BMX280.resetCode), null),
      use_case: (self, a) => {
        useCaseOf(self, Number(asInt(arity('use_case', a, 1)[0]!, 'use_case')));
        return null;
      },
      oversample: (self, a) => {
        const oss = Number(asInt(arity('oversample', a, 1)[0]!, 'oversample'));
        const os = BMP280_OS[oss];
        if (os === undefined)
          raise('ValueError', 'oversampling must be 0 to 5', 'pyValue', { name: 'oversample' });
        bits(self, BMX280.ctrlMeas, 2, 3, os![0]);
        bits(self, BMX280.ctrlMeas, 5, 3, os![1]);
        return null;
      },
      force_measure: (self) => (bits(self, BMX280.ctrlMeas, 0, 2, 1), null),
      normal_measure: (self) => (bits(self, BMX280.ctrlMeas, 0, 2, 3), null),
      sleep: (self) => (bits(self, BMX280.ctrlMeas, 0, 2, 0), null),
      in_normal_mode: (self) => field(self, BMX280.ctrlMeas, 0, 2) === 3,
      in_forced_mode: (self) => [1, 2].includes(field(self, BMX280.ctrlMeas, 0, 2)),
      in_sleep_mode: (self) => field(self, BMX280.ctrlMeas, 0, 2) === 0,
    },
    {
      attrs: attrs(BMP280_CONSTANTS),
      properties: {
        temperature: {
          *get(self) {
            const { t } = yield* gauge(self);
            return Math.floor((bmxTFine(t, calibration(self)) * 5 + 128) / 256) / 100;
          },
        },
        pressure: {
          *get(self) {
            const { t, p } = yield* gauge(self);
            return bmxPressure(p, bmxTFine(t, calibration(self)), calibration(self));
          },
        },
        chip_id: { get: (self) => int(reg(self, BMX280.chipId)) },
        is_measuring: { get: (self) => (reg(self, BMX280.status) & 0x08) !== 0 },
        is_updating: { get: (self) => (reg(self, BMX280.status) & 0x01) !== 0 },
        power_mode: {
          get: (self) => int(field(self, BMX280.ctrlMeas, 0, 2)),
          set: (self, v) => (
            bits(self, BMX280.ctrlMeas, 0, 2, Number(asInt(v, 'power_mode'))),
            null
          ),
        },
        standby: {
          get: (self) => int(field(self, BMX280.config, 5, 3)),
          set: (self, v) => (bits(self, BMX280.config, 5, 3, Number(asInt(v, 'standby'))), null),
        },
        iir: {
          get: (self) => int(field(self, BMX280.config, 2, 3)),
          set: (self, v) => (bits(self, BMX280.config, 2, 3, Number(asInt(v, 'iir'))), null),
        },
        spi3w: {
          get: (self) => int(field(self, BMX280.config, 0, 1)),
          set: (self, v) => (bits(self, BMX280.config, 0, 1, Number(asInt(v, 'spi3w'))), null),
        },
        temp_os: {
          get: (self) => int(field(self, BMX280.ctrlMeas, 5, 3)),
          set: (self, v) => (bits(self, BMX280.ctrlMeas, 5, 3, Number(asInt(v, 'temp_os'))), null),
        },
        press_os: {
          get: (self) => int(field(self, BMX280.ctrlMeas, 2, 3)),
          set: (self, v) => (bits(self, BMX280.ctrlMeas, 2, 3, Number(asInt(v, 'press_os'))), null),
        },
      },
    },
  );
  function useCaseOf(self: PyObject, uc: number) {
    const c = BMP280_CASES[uc];
    if (c === undefined)
      raise('ValueError', 'use case must be 0 to 5', 'pyValue', { name: 'use_case' });
    const [oss, iir, standby, power] = c!;
    const os = BMP280_OS[oss]!;
    setReg(self, BMX280.ctrlMeas, 0);
    setReg(self, BMX280.config, (standby << 5) | (iir << 2));
    setReg(self, BMX280.ctrlMeas, (os[1] << 5) | (os[0] << 2) | power);
  }
  return module('bmp280', { BMP280, ...attrs(BMP280_CONSTANTS) });
}

// ---- bme280 ------------------------------------------------------------------------------

const BME280_CONSTANTS = {
  BME280_OSAMPLE_1: 1,
  BME280_OSAMPLE_2: 2,
  BME280_OSAMPLE_4: 3,
  BME280_OSAMPLE_8: 4,
  BME280_OSAMPLE_16: 5,
  BME280_I2CADDR: 0x76,
} as const;

/** bme280_float's sums: temperature (°C), pressure (Pa) and humidity (%) from raw readings. */
export function bme280Float(
  c: Bmx280Calibration,
  rawT: number,
  rawP: number,
  rawH: number,
): { t: number; p: number; h: number; tFine: number } {
  let var1 = (rawT / 16384 - c.T1 / 1024) * c.T2;
  let var2 = rawT / 131072 - c.T1 / 8192;
  var2 = var2 * var2 * c.T3;
  const tFine = Math.trunc(var1 + var2);
  const t = Math.max(-40, Math.min(85, (var1 + var2) / 5120));
  var1 = tFine / 2 - 64000;
  var2 = (var1 * var1 * c.P6) / 32768 + var1 * c.P5 * 2;
  var2 = var2 / 4 + c.P4 * 65536;
  var1 = ((c.P3 * var1 * var1) / 524288 + c.P2 * var1) / 524288;
  var1 = (1 + var1 / 32768) * c.P1;
  let p = 30000;
  if (var1 !== 0) {
    let q = ((1048576 - rawP - var2 / 4096) * 6250) / var1;
    const v1 = (c.P9 * q * q) / 2147483648;
    const v2 = (q * c.P8) / 32768;
    q += (v1 + v2 + c.P7) / 16;
    p = Math.max(30000, Math.min(110000, q));
  }
  let h = tFine - 76800;
  h =
    (rawH - (c.H4 * 64 + (c.H5 / 16384) * h)) *
    ((c.H2 / 65536) * (1 + (c.H6 / 67108864) * h * (1 + (c.H3 / 67108864) * h)));
  h = Math.max(0, Math.min(100, h * (1 - (c.H1 * h) / 524288)));
  return { t, p, h, tFine };
}

function bme280Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = bus(host, rt);
  const addr = (self: PyObject) => self.state.address as number;
  /** `read_raw_data`: a forced measurement, wait for it, then 0xF7–0xFE in one read. */
  function* raw(self: PyObject): Gen<{ t: number; p: number; h: number }> {
    const [mh, mt, mp] = self.state.modes as [number, number, number];
    i2c.write(addr(self), [BMX280.ctrlHum, mh]);
    i2c.write(addr(self), [BMX280.ctrlMeas, (mt << 5) | (mp << 2) | 1]);
    yield* rt.sleep(bmxMeasureTime(mt, mp, mh) + 0.0005);
    for (let i = 0; i < 100; i++) {
      if (((i2c.readMem(addr(self), BMX280.status, 1)[0] ?? 0) & 0x08) === 0) break;
      if (i === 99) raise('RuntimeError', 'Sensor BME280 not ready');
      yield* rt.sleep(0.01);
    }
    const d = i2c.readMem(addr(self), BMX280.pressMsb, 8);
    const b = (i: number) => d[i] ?? 0;
    return {
      p: ((b(0) << 16) | (b(1) << 8) | b(2)) >> 4,
      t: ((b(3) << 16) | (b(4) << 8) | b(5)) >> 4,
      h: (b(6) << 8) | b(7),
    };
  }
  function* compensated(self: PyObject) {
    const r = yield* raw(self);
    const out = bme280Float(self.state.calibration as Bmx280Calibration, r.t, r.p, r.h);
    self.state.tFine = out.tFine;
    return out;
  }
  const dewPoint = (t: number, h: number) => {
    const x = Math.log(Math.max(h, 1e-6) / 100) + (17.62 * t) / (243.12 + t);
    return (243.12 * x) / (17.62 - x);
  };
  const BME280 = defineClass(
    'BME280',
    (a, cls) => {
      arity('BME280', a, 0, 3);
      const mode = arg(a, 0, 'mode') ?? BigInt(BME280_CONSTANTS.BME280_OSAMPLE_8);
      let modes: [number, number, number];
      if (
        typeof mode === 'object' &&
        mode !== null &&
        mode.kind === 'tuple' &&
        mode.items.length === 3
      ) {
        modes = mode.items.map((v) => Number(asInt(v, 'BME280'))) as [number, number, number];
      } else {
        const m = Number(asInt(mode, 'BME280'));
        modes = [m, m, m];
      }
      if (modes.some((m) => m < 1 || m > 5))
        raise(
          'ValueError',
          'Unexpected mode value. Set mode to one of BME280_OSAMPLE_1 … 16',
          'pyValue',
          {
            name: 'BME280',
          },
        );
      const b = arg(a, 2, 'i2c');
      if (!ownBus(b ?? undefined)) {
        if (b === undefined || b === null)
          raise('ValueError', 'An I2C object is required.', 'pyValue', { name: 'BME280' });
        needsI2c(b, 'BME280', ownBus);
      }
      const self = object(cls, {
        address: address(arg(a, 1, 'address'), BME280_CONSTANTS.BME280_I2CADDR, 'BME280'),
        modes,
        sealevel: 101325,
        tFine: 0,
      });
      const low = i2c.readMem(addr(self), BMX280.calibration, 26);
      const high = i2c.readMem(addr(self), BMX280.humidityCalibration, 7);
      self.state.calibration = parseCalibration(low, high);
      i2c.write(addr(self), [BMX280.ctrlMeas, 0x24]);
      return self;
    },
    {
      *read_raw_data(self): Gen<Value> {
        const r = yield* raw(self);
        return list([int(r.t), int(r.p), int(r.h)]);
      },
      *read_compensated_data(self): Gen<Value> {
        const r = yield* compensated(self);
        return tuple([r.t, r.p, r.h]);
      },
    },
    {
      attrs: attrs(BME280_CONSTANTS),
      properties: {
        values: {
          *get(self) {
            const r = yield* compensated(self);
            return tuple([
              `${r.t.toFixed(2)}C`,
              `${(r.p / 100).toFixed(2)}hPa`,
              `${r.h.toFixed(2)}%`,
            ]);
          },
        },
        temperature: {
          *get(self) {
            return `${(yield* compensated(self)).t.toFixed(2)}C`;
          },
        },
        pressure: {
          *get(self) {
            return `${((yield* compensated(self)).p / 100).toFixed(2)}hPa`;
          },
        },
        humidity: {
          *get(self) {
            return `${(yield* compensated(self)).h.toFixed(2)}%`;
          },
        },
        sealevel: {
          get: (self) => self.state.sealevel as number,
          set: (self, v) => {
            const pa = asNumber(v, 'sealevel');
            // As the driver: 300–1100 hPa only.
            if (pa > 30000 && pa < 120000) self.state.sealevel = pa;
            return null;
          },
        },
        altitude: {
          *get(self) {
            const r = yield* compensated(self);
            return altitude(r.p, self.state.sealevel as number);
          },
        },
        dew_point: {
          *get(self) {
            const r = yield* compensated(self);
            return dewPoint(r.t, r.h);
          },
        },
      },
    },
  );
  return module('bme280', { BME280, ...attrs(BME280_CONSTANTS) });
}

// ---- sht31 -------------------------------------------------------------------------------

function sht31Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = bus(host, rt);
  const R_HIGH = 1;
  const R_MEDIUM = 2;
  const R_LOW = 3;
  /** The measurement commands by clock stretching, then repeatability. */
  const COMMANDS: Readonly<Record<string, readonly [number, number]>> = {
    [`true${R_HIGH}`]: [0x2c, 0x06],
    [`true${R_MEDIUM}`]: [0x2c, 0x0d],
    [`true${R_LOW}`]: [0x2c, 0x10],
    [`false${R_HIGH}`]: [0x24, 0x00],
    [`false${R_MEDIUM}`]: [0x24, 0x0b],
    [`false${R_LOW}`]: [0x24, 0x16],
  };
  const SHT31 = defineClass(
    'SHT31',
    (a, cls) => {
      arity('SHT31', a, 0, 2);
      needsI2c(arg(a, 0, 'i2c'), 'SHT31', ownBus);
      return object(cls, { addr: address(arg(a, 1, 'addr'), 0x44, 'SHT31') });
    },
    {
      *get_temp_humi(self, a): Gen<Value> {
        const resolution = Number(
          asInt(arg(a, 0, 'resolution') ?? BigInt(R_HIGH), 'get_temp_humi'),
        );
        const stretch = truthy(arg(a, 1, 'clock_stretch') ?? true);
        const celsius = truthy(arg(a, 2, 'celsius') ?? true);
        const command = COMMANDS[`${stretch}${resolution}`];
        if (command === undefined)
          raise('ValueError', 'Wrong repeatabillity value given!', 'pyValue', {
            name: 'get_temp_humi',
          });
        const at = self.state.addr as number;
        i2c.write(at, command!);
        yield* rt.sleep(0.05);
        const raw = i2c.read(at, 6);
        const t = ((raw[0] ?? 0) << 8) + (raw[1] ?? 0);
        const h = ((raw[3] ?? 0) << 8) + (raw[4] ?? 0);
        const temp = celsius ? -45 + 175 * (t / 65535) : -49 + 315 * (t / 65535);
        return tuple([temp, 100 * (h / 65535)]);
      },
    },
    { attrs: { R_HIGH: BigInt(R_HIGH), R_MEDIUM: BigInt(R_MEDIUM), R_LOW: BigInt(R_LOW) } },
  );
  return module('sht31', {
    SHT31,
    R_HIGH: BigInt(R_HIGH),
    R_MEDIUM: BigInt(R_MEDIUM),
    R_LOW: BigInt(R_LOW),
  });
}

// ---- ahtx0 -------------------------------------------------------------------------------

function ahtx0Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = bus(host, rt);
  const at = (self: PyObject) => self.state.address as number;
  const status = (self: PyObject) => i2c.read(at(self), 1)[0] ?? 0;
  function* idle(self: PyObject): Gen<void> {
    while (status(self) & AHT20.busy) yield* rt.sleep(0.005);
  }
  function* measure(self: PyObject): Gen<number[]> {
    i2c.write(at(self), [AHT20.trigger, 0x33, 0x00]);
    yield* idle(self);
    const buf = i2c.read(at(self), 6);
    if (!((buf[0] ?? 0) & AHT20.calibrated)) raise('RuntimeError', 'Sensor not calibrated');
    return buf;
  }
  const make = (name: string, initialise: number) =>
    defineClass(
      name,
      function* (a, cls): Gen<Value> {
        arity(name, a, 0, 2);
        needsI2c(arg(a, 0, 'i2c'), name, ownBus);
        yield* rt.sleep(0.02);
        const self = object(cls, { address: address(arg(a, 1, 'address'), 0x38, name) });
        i2c.write(at(self), [AHT20.softReset]);
        yield* rt.sleep(0.02);
        i2c.write(at(self), [initialise, 0x08, 0x00]);
        yield* idle(self);
        if (!(status(self) & AHT20.calibrated)) raise('RuntimeError', 'Could not initialize');
        return self;
      },
      {
        *reset(self): Gen<Value> {
          i2c.write(at(self), [AHT20.softReset]);
          yield* rt.sleep(0.02);
          return true;
        },
        *initialize(self): Gen<Value> {
          i2c.write(at(self), [initialise, 0x08, 0x00]);
          yield* idle(self);
          return (status(self) & AHT20.calibrated) !== 0;
        },
      },
      {
        properties: {
          status: { get: (self) => int(status(self)) },
          relative_humidity: {
            *get(self) {
              const b = yield* measure(self);
              return (
                ((((b[1] ?? 0) << 12) | ((b[2] ?? 0) << 4) | ((b[3] ?? 0) >> 4)) * 100) / 0x100000
              );
            },
          },
          temperature: {
            *get(self) {
              const b = yield* measure(self);
              const raw = (((b[3] ?? 0) & 0x0f) << 16) | ((b[4] ?? 0) << 8) | (b[5] ?? 0);
              return (raw * 200) / 0x100000 - 50;
            },
          },
        },
      },
    );
  return module('ahtx0', {
    AHT10: make('AHT10', AHT20.initialiseAht10),
    AHT20: make('AHT20', AHT20.initialise),
    AHTX0_I2CADDR_DEFAULT: 0x38n,
  });
}

// ---- sgp30 -------------------------------------------------------------------------------

function sgp30Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = bus(host, rt);
  const withCrc = (v: number) => {
    const b = [(v >> 8) & 0xff, v & 0xff];
    return [...b, sensirionCrc(b)];
  };
  /** `_run_profile`: a command, a delay, then `count` words, each checked against its CRC. */
  function* profile(
    self: PyObject,
    command: readonly number[],
    count: number,
    delay: number,
  ): Gen<number[]> {
    const at = self.state.address as number;
    i2c.write(at, command);
    yield* rt.sleep(delay);
    if (count === 0) return [];
    const b = i2c.read(at, count * 3);
    const out: number[] = [];
    for (let i = 0; i < count; i++) {
      const w = b.slice(i * 3, i * 3 + 2);
      if (w.length < 2 || sensirionCrc(w) !== b[i * 3 + 2]) raise('RuntimeError', 'CRC Error');
      out.push((w[0]! << 8) | w[1]!);
    }
    return out;
  }
  const measure = (self: PyObject) => profile(self, [0x20, 0x08], 2, 0.05);
  const baseline = (self: PyObject) => profile(self, [0x20, 0x15], 2, 0.01);
  const raw = (self: PyObject) => profile(self, [0x20, 0x50], 2, 0.025);
  function* setHumidity(self: PyObject, grams: number): Gen<void> {
    yield* profile(self, [0x20, 0x61, ...withCrc(Math.trunc(grams * 256) & 0xffff)], 0, 0.01);
  }
  const cls = defineClass(
    'Adafruit_SGP30',
    function* (a, c): Gen<Value> {
      arity('Adafruit_SGP30', a, 0, 2);
      needsI2c(arg(a, 0, 'i2c'), 'Adafruit_SGP30', ownBus);
      const self = object(c, { address: address(arg(a, 1, 'address'), 0x58, 'Adafruit_SGP30') });
      self.state.serial = (yield* profile(self, [0x36, 0x82], 3, 0.01)).map(int);
      const features = yield* profile(self, [0x20, 0x2f], 1, 0.01);
      if (![SGP30.features, 0x0022].includes(features[0]!))
        raise('RuntimeError', 'SGP30 Not detected');
      yield* profile(self, [0x20, 0x03], 0, 0.01);
      return self;
    },
    {
      *iaq_init(self): Gen<Value> {
        yield* profile(self, [0x20, 0x03], 0, 0.01);
        return list([]);
      },
      *iaq_measure(self): Gen<Value> {
        return list((yield* measure(self)).map(int));
      },
      *raw_measure(self): Gen<Value> {
        return list((yield* raw(self)).map(int));
      },
      *get_iaq_baseline(self): Gen<Value> {
        return list((yield* baseline(self)).map(int));
      },
      *set_iaq_baseline(self, a): Gen<Value> {
        const [e, t] = arity('set_iaq_baseline', a, 2).map((v) =>
          Number(asInt(v, 'set_iaq_baseline')),
        );
        if (e === 0 && t === 0) raise('RuntimeError', 'Invalid baseline');
        yield* profile(self, [0x20, 0x1e, ...withCrc(t!), ...withCrc(e!)], 0, 0.01);
        return null;
      },
      *set_iaq_humidity(self, a): Gen<Value> {
        yield* setHumidity(self, asNumber(arity('set_iaq_humidity', a, 1)[0]!, 'set_iaq_humidity'));
        return null;
      },
      *set_iaq_relative_humidity(self, a): Gen<Value> {
        const [c, rh] = arity('set_iaq_relative_humidity', a, 2).map((v) =>
          asNumber(v, 'set_iaq_relative_humidity'),
        );
        const numerator = (rh! / 100) * 6.112 * Math.exp((17.62 * c!) / (243.12 + c!));
        yield* setHumidity(self, 216.7 * (numerator / (273.15 + c!)));
        return null;
      },
    },
    {
      properties: {
        serial: { get: (self) => list([...(self.state.serial as Value[])]) },
        eCO2: {
          *get(self) {
            return int((yield* measure(self))[0]!);
          },
        },
        TVOC: {
          *get(self) {
            return int((yield* measure(self))[1]!);
          },
        },
        baseline_eCO2: {
          *get(self) {
            return int((yield* baseline(self))[0]!);
          },
        },
        baseline_TVOC: {
          *get(self) {
            return int((yield* baseline(self))[1]!);
          },
        },
        H2: {
          *get(self) {
            return int((yield* raw(self))[0]!);
          },
        },
        Ethanol: {
          *get(self) {
            return int((yield* raw(self))[1]!);
          },
        },
      },
    },
  );
  return module('sgp30', { Adafruit_SGP30: cls, SGP30: cls });
}

/** The modules by name, for `createModules`. */
export function environmentSensorModules(
  host: PythonHost,
  rt: Runtime,
  ownBus: OwnBus,
): Readonly<Record<string, () => PyModule>> {
  return {
    bmp280: () => bmp280Module(host, rt, ownBus),
    bme280: () => bme280Module(host, rt, ownBus),
    sht31: () => sht31Module(host, rt, ownBus),
    ahtx0: () => ahtx0Module(host, rt, ownBus),
    sgp30: () => sgp30Module(host, rt, ownBus),
  };
}
