import { signed16 } from '../sensor-bytes';
import {
  AK8963,
  AS7341,
  BNO055,
  INA226,
  MPU9250,
  MPU9250_ACCEL_SCALE,
  MPU9250_GYRO_SCALE,
  PAJ7620,
  TF_LUNA_REG,
  TSL2561,
  TSL2561_INTEGRATION,
  VEML7700,
  VEML7700_IT_MS,
  tsl2561Lux,
  veml7700Resolution,
} from '../precision-sensors';
import type { Runtime } from './interpreter';
import { bus, busAndAddress } from './i2c-driver';
import { arg, defineClass, module, object, type OwnBus, type PythonHost } from './modules';
import { arity, asInt, asNumber } from './operations';
import { raise, type Gen, type PyModule, type PyObject, type Value } from './values';

/**
 * The #282 sensor drivers for MicroPython boards, whose calls mirror the
 * drivers people use:
 *
 * - `tsl2561`: Radomir Dopieralski's `TSL2561` (`read()` in lux, `gain()`,
 *   `integration_time()`, `active()`).
 * - `veml7700`: the common `VEML7700(address, i2c, it, gain)` driver
 *   (`read_lux()`).
 * - `as7341`: Rob Hamerling's `AS7341` (`set_measure_mode`, `set_atime`,
 *   `set_astep`, `set_again`, `start_measure("F1F4CN")`,
 *   `get_spectral_data()`).
 * - `mpu9250`: Mika Tuupola's `MPU9250` (`acceleration` in m/s², `gyro` in
 *   rad/s, `magnetic` in µT, `temperature`).
 * - `bno055`: Peter Hinch's `BNO055` (`euler()`, `quaternion()`, `accel()`,
 *   `gyro()`, `mag()`, `temperature()`, `calibrated()`).
 * - `paj7620`: a `PAJ7620(i2c)` driver whose `gesture()` returns RevEng's
 *   gesture numbers (`GES_UP` … `GES_WAVE`).
 * - `tfluna`: a `TFLuna(i2c)` driver for the TF-Luna's I2C registers
 *   (`distance()` in cm, `read()` for distance, strength and temperature).
 * - `ina226`: the common `INA226(i2c, addr)` driver (`set_calibration()`,
 *   `bus_voltage`, `shunt_voltage`, `current`, `power`).
 *
 * Each takes a `machine.I2C` and talks to its chip byte by byte through the
 * board's `Wire` (OSError when nothing answers), or on the Pi-style board no
 * bus and the board's own (`OwnBus`).
 */

export const PRECISION_SENSOR_MODULES = [
  'tsl2561',
  'veml7700',
  'as7341',
  'mpu9250',
  'bno055',
  'paj7620',
  'tfluna',
  'ina226',
] as const;

const int = (n: number): Value => BigInt(Math.trunc(n));
const tuple = (items: readonly Value[]): Value => ({ kind: 'tuple', items: [...items] });
const addressOf = (self: PyObject) => self.state.address as number;
const intArg = (v: Value | undefined, name: string, fallback: number) =>
  v === undefined || v === null ? fallback : Number(asInt(v, name));

// ---- tsl2561 --------------------------------------------------------------------------------

function tsl2561Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = bus(host, rt);
  const cmd = (reg: number) => TSL2561.COMMAND | reg;
  const timing = (self: PyObject) =>
    i2c.writeReg(
      addressOf(self),
      cmd(TSL2561.TIMING),
      (self.state.integ as number) | (self.state.gain16 ? 0x10 : 0),
    );
  const INTEG_MS = [13, 101, 402];
  const TSL = defineClass(
    'TSL2561',
    (a, cls) => {
      arity('TSL2561', a, 1, 2);
      const self = object(cls, {
        address: busAndAddress(a, 'TSL2561', 'address', 0x39, ownBus),
        integ: 2,
        gain16: false,
      });
      const id = i2c.readRegs(addressOf(self), cmd(TSL2561.ID), 1)[0] ?? 0;
      if ((id & 0xf0) !== TSL2561.id) raise('RuntimeError', 'bad sensor id', 'pyValue', {});
      timing(self);
      return self;
    },
    {
      active: (self, a) => {
        const v = arity('active', a, 0, 1)[0];
        if (v === undefined) {
          const c = i2c.readRegs(addressOf(self), cmd(TSL2561.CONTROL), 1)[0] ?? 0;
          return (c & 3) === TSL2561.POWER_ON;
        }
        i2c.writeReg(addressOf(self), cmd(TSL2561.CONTROL), v ? TSL2561.POWER_ON : 0);
        return null;
      },
      gain: (self, a) => {
        const v = arity('gain', a, 0, 1)[0];
        if (v === undefined) return int(self.state.gain16 ? 16 : 1);
        const g = Number(asInt(v, 'gain'));
        if (g !== 1 && g !== 16) raise('ValueError', 'gain must be 1 or 16', 'pyValue', {});
        self.state.gain16 = g === 16;
        timing(self);
        return null;
      },
      integration_time: (self, a) => {
        const v = arity('integration_time', a, 0, 1)[0];
        if (v === undefined) return INTEG_MS[self.state.integ as number]! as number;
        const ms = asNumber(v, 'integration_time');
        const i = INTEG_MS.findIndex((t) => Math.abs(t - ms) < 1);
        if (i < 0) raise('ValueError', 'integration time must be 13, 101 or 402', 'pyValue', {});
        self.state.integ = i;
        timing(self);
        return null;
      },
      *read(self, a): Gen<Value> {
        arity('read', a, 0, 2);
        const autogain = Boolean(arg(a, 0, 'autogain'));
        const raw = Boolean(arg(a, 1, 'raw'));
        const at = addressOf(self);
        const sample = function* (): Gen<[number, number]> {
          i2c.writeReg(at, cmd(TSL2561.CONTROL), TSL2561.POWER_ON);
          yield* rt.sleep(TSL2561_INTEGRATION[self.state.integ as number]! + 0.002);
          const b = i2c.readRegs(at, cmd(TSL2561.WORD | TSL2561.DATA0), 4);
          return [(b[0] ?? 0) | ((b[1] ?? 0) << 8), (b[2] ?? 0) | ((b[3] ?? 0) << 8)];
        };
        let [ch0, ch1] = yield* sample();
        if (autogain) {
          const max = [5047, 37177, 65535][self.state.integ as number]!;
          if (!self.state.gain16 && ch0 < max / 16) {
            self.state.gain16 = true;
            timing(self);
            [ch0, ch1] = yield* sample();
          } else if (self.state.gain16 && ch0 >= max) {
            self.state.gain16 = false;
            timing(self);
            [ch0, ch1] = yield* sample();
          }
        }
        if (raw) return tuple([int(ch0), int(ch1)]);
        const lux = tsl2561Lux(ch0, ch1, self.state.integ as number, Boolean(self.state.gain16));
        if (lux === 65536) raise('ValueError', 'sensor saturated', 'pyValue', {});
        return lux;
      },
    },
  );
  return module('tsl2561', { TSL2561: TSL });
}

// ---- veml7700 -------------------------------------------------------------------------------

function veml7700Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = bus(host, rt);
  const IT_CODE: Readonly<Record<number, number>> = {
    25: 0x0c,
    50: 0x08,
    100: 0x00,
    200: 0x01,
    400: 0x02,
    800: 0x03,
  };
  const GAIN_CODE: readonly [number, number][] = [
    [1, 0],
    [2, 1],
    [0.125, 2],
    [0.25, 3],
  ];
  const write16 = (address: number, reg: number, v: number) =>
    i2c.write(address, [reg, v & 0xff, (v >> 8) & 0xff]);
  const read16 = (address: number, reg: number) => {
    const b = i2c.readRegs(address, reg, 2);
    return (b[0] ?? 0) | ((b[1] ?? 0) << 8);
  };
  const VEML = defineClass(
    'VEML7700',
    (a, cls) => {
      arity('VEML7700', a, 0, 4);
      const address = intArg(arg(a, 0, 'address'), 'VEML7700', 0x10);
      const bus0 = arg(a, 1, 'i2c');
      busAndAddress(
        { args: [bus0 ?? null], keywords: new Map() },
        'VEML7700',
        'address',
        0x10,
        ownBus,
      );
      const it = intArg(arg(a, 2, 'it'), 'it', 25);
      const gainValue = arg(a, 3, 'gain');
      const gain =
        gainValue === undefined || gainValue === null ? 0.125 : asNumber(gainValue, 'gain');
      const itCode = IT_CODE[it];
      const gainCode = GAIN_CODE.find(([g]) => Math.abs(g - gain) < 1e-9)?.[1];
      if (itCode === undefined || gainCode === undefined)
        raise('ValueError', 'Wrong gain or integration time', 'pyValue', {});
      const self = object(cls, { address, itCode, gainCode });
      write16(address, VEML7700.ALS_CONF, ((gainCode ?? 2) << 11) | ((itCode ?? 0x0c) << 6));
      write16(address, VEML7700.POWER_SAVING, 0);
      return self;
    },
    {
      *read_lux(self): Gen<Value> {
        const ms = VEML7700_IT_MS[self.state.itCode as number] ?? 100;
        yield* rt.sleep(ms / 1000);
        const raw = read16(addressOf(self), VEML7700.ALS);
        return raw * veml7700Resolution(self.state.gainCode as number, self.state.itCode as number);
      },
      read_raw: (self) => int(read16(addressOf(self), VEML7700.ALS)),
      read_white: (self) => int(read16(addressOf(self), VEML7700.WHITE)),
    },
  );
  return module('veml7700', { VEML7700: VEML });
}

// ---- as7341 ---------------------------------------------------------------------------------

function as7341Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = bus(host, rt);
  const SMUX: Readonly<Record<string, readonly number[]>> = {
    F1F4CN: [
      0x30, 0x01, 0x00, 0x00, 0x00, 0x42, 0x00, 0x00, 0x50, 0x00, 0x00, 0x00, 0x20, 0x04, 0x00,
      0x30, 0x01, 0x50, 0x00, 0x06,
    ],
    F5F8CN: [
      0x00, 0x00, 0x00, 0x40, 0x02, 0x00, 0x10, 0x03, 0x50, 0x10, 0x03, 0x00, 0x00, 0x00, 0x24,
      0x00, 0x00, 0x50, 0x00, 0x06,
    ],
  };
  const reg = (self: PyObject, r: number) => i2c.readRegs(addressOf(self), r, 1)[0] ?? 0;
  const tint = (self: PyObject) => {
    const astep = reg(self, AS7341.ASTEP_L) | (reg(self, AS7341.ASTEP_H) << 8);
    return (reg(self, AS7341.ATIME) + 1) * (astep + 1) * AS7341.step;
  };
  const AS = defineClass(
    'AS7341',
    (a, cls) => {
      arity('AS7341', a, 1, 2);
      const self = object(cls, { address: busAndAddress(a, 'AS7341', 'addr', 0x39, ownBus) });
      i2c.writeReg(addressOf(self), AS7341.ENABLE, AS7341.PON);
      return self;
    },
    {
      isconnected: (self) => {
        try {
          return (reg(self, AS7341.ID) & 0xfc) === (AS7341.id & 0xfc);
        } catch {
          return false;
        }
      },
      set_measure_mode: (_self, a) => (arity('set_measure_mode', a, 1), null),
      set_atime: (self, a) => {
        i2c.writeReg(
          addressOf(self),
          AS7341.ATIME,
          Number(asInt(arity('set_atime', a, 1)[0]!, 'atime')),
        );
        return null;
      },
      set_astep: (self, a) => {
        const v = Number(asInt(arity('set_astep', a, 1)[0]!, 'astep')) & 0xffff;
        i2c.write(addressOf(self), [AS7341.ASTEP_L, v & 0xff, v >> 8]);
        return null;
      },
      set_again: (self, a) => {
        const code = Number(asInt(arity('set_again', a, 1)[0]!, 'again'));
        if (code < 0 || code > 10) raise('ValueError', 'gain code must be 0 to 10', 'pyValue', {});
        i2c.writeReg(addressOf(self), AS7341.CFG1, code);
        return null;
      },
      set_again_factor: (self, a) => {
        const f = asNumber(arity('set_again_factor', a, 1)[0]!, 'factor');
        const code = Math.max(0, Math.min(10, Math.round(Math.log2(f)) + 1));
        i2c.writeReg(addressOf(self), AS7341.CFG1, code);
        return null;
      },
      get_again_factor: (self) => 2 ** ((reg(self, AS7341.CFG1) & 0x1f) - 1),
      get_integration_time: (self) => tint(self) * 1000,
      set_led_current: (self, a) => {
        const ma = Number(asInt(arity('set_led_current', a, 1)[0]!, 'current'));
        const at = addressOf(self);
        i2c.writeReg(at, AS7341.CFG0, 0x10);
        i2c.writeReg(at, AS7341.CONFIG, ma > 0 ? 0x08 : 0);
        i2c.writeReg(at, AS7341.LED, ma >= 4 ? 0x80 | Math.round((Math.min(258, ma) - 4) / 2) : 0);
        i2c.writeReg(at, AS7341.CFG0, 0);
        return null;
      },
      *start_measure(self, a): Gen<Value> {
        const which = arity('start_measure', a, 1)[0];
        const ram = typeof which === 'string' ? SMUX[which] : undefined;
        if (!ram) raise('ValueError', 'selection must be "F1F4CN" or "F5F8CN"', 'pyValue', {});
        const at = addressOf(self);
        i2c.writeReg(at, AS7341.ENABLE, AS7341.PON);
        i2c.writeReg(at, AS7341.CFG6, AS7341.SMUX_WRITE);
        i2c.write(at, [0x00, ...(ram ?? [])]);
        i2c.writeReg(at, AS7341.ENABLE, AS7341.PON | AS7341.SMUXEN);
        i2c.writeReg(at, AS7341.ENABLE, AS7341.PON | AS7341.SP_EN);
        yield* rt.sleep(tint(self) + 1e-4);
        return null;
      },
      get_spectral_data: (self) => {
        const b = i2c.readRegs(addressOf(self), AS7341.CH0_DATA_L, 12);
        return tuple(
          Array.from({ length: 6 }, (_, i) => int((b[2 * i] ?? 0) | ((b[2 * i + 1] ?? 0) << 8))),
        );
      },
      disable: (self) => (i2c.writeReg(addressOf(self), AS7341.ENABLE, 0), null),
    },
  );
  return module('as7341', {
    AS7341: AS,
    AS7341_MODE_SPM: 0n,
    AS7341_MODE_SYNS: 1n,
    AS7341_MODE_SYND: 3n,
  });
}

// ---- mpu9250 --------------------------------------------------------------------------------

function mpu9250Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = bus(host, rt);
  const G = 9.80665;
  const words = (address: number, at: number, count: number, bigEndian = true) => {
    const b = i2c.readRegs(address, at, count * 2);
    return Array.from({ length: count }, (_, i) =>
      bigEndian
        ? signed16(b[2 * i] ?? 0, b[2 * i + 1] ?? 0)
        : signed16(b[2 * i + 1] ?? 0, b[2 * i] ?? 0),
    );
  };
  const MPU = defineClass(
    'MPU9250',
    (a, cls) => {
      arity('MPU9250', a, 1, 2);
      const address = busAndAddress(a, 'MPU9250', 'address', 0x68, ownBus);
      const who = i2c.readRegs(address, MPU9250.WHO_AM_I, 1)[0];
      if (who !== MPU9250.id && who !== 0x73)
        raise('RuntimeError', 'MPU9250 not found in I2C bus.', 'pyValue', {});
      // Awake, ±2 g, ±250 °/s, and the bypass that puts the AK8963 on the bus.
      i2c.writeReg(address, MPU9250.PWR_MGMT_1, 0x01);
      i2c.writeReg(address, MPU9250.ACCEL_CONFIG, 0);
      i2c.writeReg(address, MPU9250.GYRO_CONFIG, 0);
      i2c.writeReg(address, MPU9250.INT_PIN_CFG, 0x02);
      if (i2c.readRegs(AK8963_ADDRESS, AK8963.WIA, 1)[0] !== AK8963.id)
        raise('RuntimeError', 'AK8963 not found in I2C bus.', 'pyValue', {});
      i2c.writeReg(AK8963_ADDRESS, AK8963.CNTL1, AK8963.BIT16 | 0x06);
      return object(cls, { address });
    },
    {},
    {
      properties: {
        whoami: { get: (self) => int(i2c.readRegs(addressOf(self), MPU9250.WHO_AM_I, 1)[0] ?? 0) },
        acceleration: {
          get: (self) => {
            const at = addressOf(self);
            const range = ((i2c.readRegs(at, MPU9250.ACCEL_CONFIG, 1)[0] ?? 0) >> 3) & 3;
            const k = G / MPU9250_ACCEL_SCALE[range]!;
            return tuple(words(at, MPU9250.ACCEL_XOUT_H, 3).map((v) => v * k));
          },
        },
        gyro: {
          get: (self) => {
            const at = addressOf(self);
            const range = ((i2c.readRegs(at, MPU9250.GYRO_CONFIG, 1)[0] ?? 0) >> 3) & 3;
            const k = Math.PI / 180 / MPU9250_GYRO_SCALE[range]!;
            return tuple(words(at, MPU9250.GYRO_XOUT_H, 3).map((v) => v * k));
          },
        },
        temperature: {
          get: (self) =>
            words(addressOf(self), MPU9250.TEMP_OUT_H, 1)[0]! / MPU9250.tempSensitivity + 21,
        },
        magnetic: {
          get: () => {
            const raw = words(AK8963_ADDRESS, AK8963.HXL, 3, false);
            // Reading ST2 ends the reading, as the driver does.
            i2c.readRegs(AK8963_ADDRESS, AK8963.ST2, 1);
            return tuple(raw.map((v) => v * AK8963.per16));
          },
        },
      },
    },
  );
  return module('mpu9250', { MPU9250: MPU });
}

const AK8963_ADDRESS = 0x0c;

// ---- bno055 ---------------------------------------------------------------------------------

function bno055Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = bus(host, rt);
  const vec = (self: PyObject, reg: number, scale: number, count = 3) => {
    const b = i2c.readRegs(addressOf(self), reg, count * 2);
    return tuple(
      Array.from({ length: count }, (_, i) => signed16(b[2 * i + 1] ?? 0, b[2 * i] ?? 0) / scale),
    );
  };
  const BNO = defineClass(
    'BNO055',
    function* (a, cls): Gen<Value> {
      arity('BNO055', a, 1, 5);
      const address = busAndAddress(a, 'BNO055', 'address', 0x28, ownBus);
      // It may still be starting up: try for a second, as the driver's reset waits.
      let id: number | undefined;
      for (let i = 0; i < 20 && id !== BNO055.id; i++) {
        try {
          id = i2c.readRegs(address, BNO055.CHIP_ID, 1)[0];
        } catch {
          id = undefined;
        }
        if (id !== BNO055.id) yield* rt.sleep(0.05);
      }
      if (id !== BNO055.id) raise('RuntimeError', 'bad chip id', 'pyValue', {});
      i2c.writeReg(address, BNO055.OPR_MODE, BNO055.CONFIG);
      i2c.writeReg(address, BNO055.PWR_MODE, 0);
      i2c.writeReg(address, BNO055.PAGE_ID, 0);
      i2c.writeReg(address, BNO055.SYS_TRIGGER, 0x80);
      i2c.writeReg(address, BNO055.OPR_MODE, BNO055.NDOF);
      yield* rt.sleep(0.02);
      return object(cls, { address });
    },
    {
      euler: (self) => vec(self, BNO055.EUL_DATA, BNO055.perDegree),
      quaternion: (self) => vec(self, BNO055.QUA_DATA, BNO055.perUnit, 4),
      accel: (self) => vec(self, BNO055.ACC_DATA, BNO055.perMs2),
      lin_acc: (self) => vec(self, BNO055.LIA_DATA, BNO055.perMs2),
      gravity: (self) => vec(self, BNO055.GRV_DATA, BNO055.perMs2),
      gyro: (self) => vec(self, BNO055.GYR_DATA, BNO055.perDegree),
      mag: (self) => vec(self, BNO055.MAG_DATA, BNO055.perUt),
      temperature: (self) => {
        const t = i2c.readRegs(addressOf(self), BNO055.TEMP, 1)[0] ?? 0;
        return int(t >= 128 ? t - 256 : t);
      },
      cal_status: (self) => {
        const c = i2c.readRegs(addressOf(self), BNO055.CALIB_STAT, 1)[0] ?? 0;
        return tuple([(c >> 6) & 3, (c >> 4) & 3, (c >> 2) & 3, c & 3].map(int));
      },
      calibrated: (self) => (i2c.readRegs(addressOf(self), BNO055.CALIB_STAT, 1)[0] ?? 0) === 0xff,
      mode: (self, a) => {
        const v = arity('mode', a, 0, 1)[0];
        const at = addressOf(self);
        const old = (i2c.readRegs(at, BNO055.OPR_MODE, 1)[0] ?? 0) & 0x0f;
        if (v !== undefined) i2c.writeReg(at, BNO055.OPR_MODE, Number(asInt(v, 'mode')) & 0x0f);
        return int(old);
      },
    },
  );
  return module('bno055', {
    BNO055: BNO,
    CONFIG_MODE: 0n,
    IMUPLUS_MODE: 8n,
    COMPASS_MODE: 9n,
    NDOF_MODE: 12n,
  });
}

// ---- paj7620 --------------------------------------------------------------------------------

/** RevEng's gesture numbers, as the paj7620 module's constants. */
const GESTURES = [
  'GES_NONE',
  'GES_UP',
  'GES_DOWN',
  'GES_LEFT',
  'GES_RIGHT',
  'GES_FORWARD',
  'GES_BACKWARD',
  'GES_CLOCKWISE',
  'GES_ANTICLOCKWISE',
  'GES_WAVE',
] as const;

function paj7620Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = bus(host, rt);
  const PAJ = defineClass(
    'PAJ7620',
    (a, cls) => {
      arity('PAJ7620', a, 1, 2);
      const address = busAndAddress(a, 'PAJ7620', 'address', 0x73, ownBus);
      i2c.writeReg(address, PAJ7620.BANK_SEL, 0);
      const id = i2c.readRegs(address, PAJ7620.PART_ID_L, 2);
      if (id[0] !== PAJ7620.id[0] || id[1] !== PAJ7620.id[1])
        raise('RuntimeError', 'PAJ7620 not found', 'pyValue', {});
      i2c.writeReg(address, PAJ7620.BANK_SEL, 1);
      i2c.writeReg(address, 0x72, 0x01);
      i2c.writeReg(address, PAJ7620.BANK_SEL, 0);
      return object(cls, { address });
    },
    {
      gesture: (self) => {
        const f = i2c.readRegs(addressOf(self), PAJ7620.INT_FLAG_1, 2);
        if ((f[1] ?? 0) & 0x01) return int(9);
        for (let i = 0; i < 8; i++) if ((f[0] ?? 0) & (1 << i)) return int(i + 1);
        return int(0);
      },
    },
  );
  return module('paj7620', {
    PAJ7620: PAJ,
    ...Object.fromEntries(GESTURES.map((n, i) => [n, int(i)])),
    GESTURE_NAMES: {
      kind: 'list',
      items: [
        'none',
        'up',
        'down',
        'left',
        'right',
        'forward',
        'backward',
        'clockwise',
        'anticlockwise',
        'wave',
      ],
    } as Value,
  });
}

// ---- tfluna ---------------------------------------------------------------------------------

function tflunaModule(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = bus(host, rt);
  const data = (self: PyObject) => {
    const b = i2c.readRegs(addressOf(self), TF_LUNA_REG.DIST_LOW, 6);
    return {
      dist: (b[0] ?? 0) | ((b[1] ?? 0) << 8),
      amp: (b[2] ?? 0) | ((b[3] ?? 0) << 8),
      temp: signed16(b[5] ?? 0, b[4] ?? 0) / 100,
    };
  };
  const TF = defineClass(
    'TFLuna',
    (a, cls) => {
      arity('TFLuna', a, 1, 2);
      return object(cls, { address: busAndAddress(a, 'TFLuna', 'address', 0x10, ownBus) });
    },
    {
      distance: (self) => int(data(self).dist),
      amplitude: (self) => int(data(self).amp),
      temperature: (self) => data(self).temp,
      read: (self) => {
        const d = data(self);
        return tuple([int(d.dist), int(d.amp), d.temp]);
      },
      set_frame_rate: (self, a) => {
        const fps = Number(asInt(arity('set_frame_rate', a, 1)[0]!, 'fps')) & 0xffff;
        i2c.write(addressOf(self), [TF_LUNA_REG.FPS_LOW, fps & 0xff, fps >> 8]);
        return null;
      },
    },
  );
  return module('tfluna', { TFLuna: TF });
}

// ---- ina226 ---------------------------------------------------------------------------------

function ina226Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = bus(host, rt);
  const reg = (self: PyObject, r: number) => {
    const b = i2c.readRegs(addressOf(self), r, 2);
    return (((b[0] ?? 0) << 8) | (b[1] ?? 0)) & 0xffff;
  };
  const sreg = (self: PyObject, r: number) => {
    const v = reg(self, r);
    return v >= 0x8000 ? v - 0x10000 : v;
  };
  const INA = defineClass(
    'INA226',
    (a, cls) => {
      arity('INA226', a, 1, 2);
      return object(cls, {
        address: busAndAddress(a, 'INA226', 'addr', 0x40, ownBus),
        currentLsb: 0,
      });
    },
    {
      set_calibration: (self, a) => {
        arity('set_calibration', a, 0, 2);
        const maxCurrent = a.args[0] === undefined ? 0.8 : asNumber(a.args[0], 'max_current');
        const shunt = a.args[1] === undefined ? 0.1 : asNumber(a.args[1], 'shunt');
        const lsb = maxCurrent / 32768;
        const cal = Math.min(0x7fff, Math.round(0.00512 / (lsb * shunt)));
        const at = addressOf(self);
        i2c.write(at, [INA226.CALIBRATION, cal >> 8, cal & 0xff]);
        self.state.currentLsb = lsb;
        return null;
      },
    },
    {
      properties: {
        bus_voltage: { get: (self) => reg(self, INA226.BUS) * INA226.busLsb },
        shunt_voltage: { get: (self) => sreg(self, INA226.SHUNT) * INA226.shuntLsb },
        current: { get: (self) => sreg(self, INA226.CURRENT) * (self.state.currentLsb as number) },
        power: { get: (self) => reg(self, INA226.POWER) * 25 * (self.state.currentLsb as number) },
      },
    },
  );
  return module('ina226', { INA226: INA });
}

/** The modules by name, for `createModules`. */
export function precisionSensorModules(
  host: PythonHost,
  rt: Runtime,
  ownBus: OwnBus,
): Readonly<Record<string, () => PyModule>> {
  return {
    tsl2561: () => tsl2561Module(host, rt, ownBus),
    veml7700: () => veml7700Module(host, rt, ownBus),
    as7341: () => as7341Module(host, rt, ownBus),
    mpu9250: () => mpu9250Module(host, rt, ownBus),
    bno055: () => bno055Module(host, rt, ownBus),
    paj7620: () => paj7620Module(host, rt, ownBus),
    tfluna: () => tflunaModule(host, rt, ownBus),
    ina226: () => ina226Module(host, rt, ownBus),
  };
}
