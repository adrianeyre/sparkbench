import type { HostArg } from './mcu';
import { signed16, type MotionWire } from './sensor-bytes';
import {
  AK8963,
  AS7341,
  AS7341_CHANNELS,
  BNO055,
  INA226,
  MPU9250,
  MPU9250_ACCEL_SCALE,
  MPU9250_GYRO_SCALE,
  PAJ7620,
  TF_LUNA_REG,
  TF_LUNA_WEAK,
  TSL2561,
  TSL2561_INTEGRATION,
  VEML7700,
  VEML7700_IT_MS,
  tsl2561Lux,
  veml7700Correct,
  veml7700Resolution,
} from './precision-sensors';

/**
 * The board's side of the #282 sensor libraries, whose calls mirror the
 * real Arduino libraries: `Adafruit_TSL2561_Unified`, `Adafruit_VEML7700`,
 * `Adafruit_AS7341`, hideakitai's `MPU9250`, `Adafruit_BNO055`,
 * `RevEng_PAJ7620`, Bud Ryerson's `TFLI2C` and Rob Tillaart's `INA226`.
 * Each talks to its chip byte by byte over the board's `Wire` (the bus hub
 * carries it, ADR-0063), so a wrong address, swapped lines, missing pull-ups
 * or no common ground lose the message here as they would on a real board.
 * Calls that wait on the real chip (an integration time, a start-up) return
 * `{ wait }` and finish when called again after it, as the #239 libraries'
 * do. The GUVA-S12SD, ADXL335, JSN-SR04T and slotted speed sensor need no
 * library: `analogRead`, `pulseIn` and interrupts read them.
 */

type Result = number | { wait: number } | undefined;

const num = (a: HostArg | undefined, fallback = 0): number =>
  typeof a === 'number' ? a : fallback;

const DEG = 180 / Math.PI;

/** A sensor object's state: whatever its class keeps. */
interface State {
  address: number;
  /** Values a method with out-parameters left for `#i` calls. */
  outs: number[];
  /** A call that is waiting: it finishes when called again after `until`. */
  pending: { method: string; until: number; started: number } | null;
  /** TSL2561: integration (0–2), 16× gain, auto range. */
  integ: number;
  gain16: boolean;
  autoRange: boolean;
  /** AS7341: the last 12 channel counts. */
  channels: number[];
  phase: number;
  /** MPU9250: the latest readings (g, °/s, mG, °C) and the declination. */
  acc: [number, number, number];
  gyro: [number, number, number];
  mag: [number, number, number];
  temp: number;
  declination: number;
  /** INA226: current LSB (A) and shunt (Ω). */
  currentLsb: number;
  shunt: number;
  maxCurrent: number;
  /** PAJ7620: the waves counted. */
  waves: number;
}

export function precisionSensorLibraries(wire: MotionWire) {
  const states = new Map<number, State>();
  /** `sensors_event_t` fields this library filled, by object. */
  const fields = new Map<number, Record<string, number>>();

  const state = (object: number, address: number): State => {
    let s = states.get(object);
    if (s === undefined) {
      s = {
        address,
        outs: [],
        pending: null,
        integ: 0,
        gain16: false,
        autoRange: false,
        channels: new Array<number>(12).fill(0),
        phase: 0,
        acc: [0, 0, 0],
        gyro: [0, 0, 0],
        mag: [0, 0, 0],
        temp: 0,
        declination: 0,
        currentLsb: 0,
        shunt: 0,
        maxCurrent: 0,
        waves: 0,
      };
      states.set(object, s);
    }
    return s;
  };

  const setFields = (object: number, values: Record<string, number>) =>
    fields.set(object, { ...fields.get(object), ...values });

  const send = (address: number, bytes: readonly number[], time: number) =>
    wire.begun() ? wire.write(address, bytes, time) : 4;
  const receive = (address: number, count: number, time: number) =>
    wire.begun() ? wire.read(address, count, time) : [];
  const writeReg = (s: State, reg: number, value: number, time: number) =>
    send(s.address, [reg, value & 0xff], time);
  const readRegs = (s: State, reg: number, count: number, time: number): number[] => {
    if (send(s.address, [reg], time) !== 0) return [];
    return receive(s.address, count, time);
  };

  /** A call that waits as the library's `delay` does (see the #239 libraries). */
  const waiting = (
    s: State,
    method: string,
    time: number,
    delay: number,
    act: () => number,
    finish: (started: number) => number,
  ): Result => {
    if (s.pending?.method === method) {
      if (time < s.pending.until - 1e-12) return { wait: s.pending.until };
      const { started } = s.pending;
      s.pending = null;
      return finish(started);
    }
    s.pending = { method, until: time + delay, started: act() };
    return { wait: s.pending.until };
  };

  const outCall = (s: State, m: string) => s.outs[Number(m.slice(m.indexOf('#') + 1))] ?? 0;

  // ---- Adafruit_TSL2561_Unified -----------------------------------------------------------

  const tsl = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    if (m === 'new') {
      state(object, num(args[0], 0x39) & 0x7f);
      return 0;
    }
    const s = state(object, 0x39);
    if (m.includes('#')) return outCall(s, m);
    const cmd = (reg: number) => TSL2561.COMMAND | reg;
    const timing = () => writeReg(s, cmd(TSL2561.TIMING), s.integ | (s.gain16 ? 0x10 : 0), time);
    /** Enable, wait the integration time (plus the library's margin), read both channels, disable. */
    const luminosity = (method: string, done: (ch0: number, ch1: number) => number): Result =>
      waiting(
        s,
        method,
        time,
        TSL2561_INTEGRATION[s.integ]! + 0.002,
        () => writeReg(s, cmd(TSL2561.CONTROL), TSL2561.POWER_ON, time),
        (ok) => {
          if (ok !== 0) return done(-1, -1);
          const b = readRegs(s, cmd(TSL2561.WORD | TSL2561.DATA0), 4, time);
          writeReg(s, cmd(TSL2561.CONTROL), 0, time);
          if (b.length < 4) return done(-1, -1);
          let ch0 = b[0]! | (b[1]! << 8);
          let ch1 = b[2]! | (b[3]! << 8);
          // Auto range, as the library's getLuminosity does: 16× in the dark, 1× in bright light.
          if (s.autoRange) {
            const hi = [4850, 36000, 63000][s.integ]!;
            const lo = [100, 200, 500][s.integ]!;
            if (!s.gain16 && ch0 < lo) {
              s.gain16 = true;
              timing();
              ch0 *= 16;
              ch1 *= 16;
            } else if (s.gain16 && ch0 > hi) {
              s.gain16 = false;
              timing();
              ch0 = Math.round(ch0 / 16);
              ch1 = Math.round(ch1 / 16);
            }
          }
          return done(Math.min(65535, ch0), Math.min(65535, ch1));
        },
      );
    switch (m) {
      case 'begin':
      case 'init': {
        wire.begin();
        const id = readRegs(s, cmd(TSL2561.ID), 1, time)[0];
        if (id === undefined || (id & 0xf0) !== TSL2561.id) return 0;
        timing();
        writeReg(s, cmd(TSL2561.CONTROL), 0, time);
        return 1;
      }
      case 'enable':
        writeReg(s, cmd(TSL2561.CONTROL), TSL2561.POWER_ON, time);
        return 0;
      case 'disable':
        writeReg(s, cmd(TSL2561.CONTROL), 0, time);
        return 0;
      case 'enableAutoRange':
        s.autoRange = num(args[0]) !== 0;
        return 0;
      case 'setIntegrationTime':
        s.integ = Math.min(2, num(args[0]) & 3);
        timing();
        return 0;
      case 'setGain':
        s.gain16 = (num(args[0]) & 0x10) !== 0;
        timing();
        return 0;
      case 'getLuminosity':
        return luminosity(m, (ch0, ch1) => {
          s.outs = [Math.max(0, ch0), Math.max(0, ch1)];
          return 0;
        });
      case 'calculateLux': {
        const lux = tsl2561Lux(num(args[0]), num(args[1]), s.integ, s.gain16);
        return lux === 65536 ? 65536 : lux;
      }
      case 'getEvent':
        return luminosity(m, (ch0, ch1) => {
          // Nothing answered, or saturated: the library reports 0 lx and false.
          const lux = ch0 < 0 ? 65536 : tsl2561Lux(ch0, ch1, s.integ, s.gain16);
          setFields(num(args[0], -1), {
            light: lux === 65536 ? 0 : lux,
            timestamp: Math.round(time * 1000),
          });
          return lux === 65536 ? 0 : 1;
        });
      case 'setInterruptControl':
        writeReg(
          s,
          cmd(TSL2561.INTERRUPT),
          ((num(args[0]) & 3) << 4) | (num(args[1]) & 0x0f),
          time,
        );
        return 0;
      case 'setInterruptThreshold': {
        const lo = num(args[0]) & 0xffff;
        const hi = num(args[1]) & 0xffff;
        send(s.address, [cmd(TSL2561.THRESHLOW), lo & 0xff, lo >> 8, hi & 0xff, hi >> 8], time);
        return 0;
      }
      case 'clearLevelInterrupt':
        send(s.address, [TSL2561.COMMAND | TSL2561.CLEAR], time);
        return 0;
    }
    return undefined;
  };

  // ---- Adafruit_VEML7700 -------------------------------------------------------------------

  const read16 = (s: State, reg: number, time: number) => {
    const b = readRegs(s, reg, 2, time);
    return b.length < 2 ? null : b[0]! | (b[1]! << 8);
  };
  const write16 = (s: State, reg: number, value: number, time: number) =>
    send(s.address, [reg, value & 0xff, (value >> 8) & 0xff], time);
  const vemlConf = (s: State, time: number) => read16(s, VEML7700.ALS_CONF, time) ?? 0;
  const vemlSetBits = (s: State, mask: number, value: number, time: number) =>
    write16(s, VEML7700.ALS_CONF, (vemlConf(s, time) & ~mask) | (value & mask), time);

  /** Lux from a raw count at the chip's gain and time; with the app note's correction if asked. */
  const vemlLux = (s: State, raw: number, corrected: boolean, time: number) => {
    const conf = vemlConf(s, time);
    const lux = raw * veml7700Resolution((conf >> 11) & 3, (conf >> 6) & 0x0f);
    return corrected ? veml7700Correct(lux) : lux;
  };
  const itMs = (s: State, time: number) => VEML7700_IT_MS[(vemlConf(s, time) >> 6) & 0x0f] ?? 100;

  const veml = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    const s = state(object, 0x10);
    switch (m) {
      case 'begin': {
        wire.begin();
        if (read16(s, VEML7700.ID, time) === null) return 0;
        // The library's defaults: shut down while set up, gain 1, 100 ms, then on.
        write16(s, VEML7700.ALS_CONF, VEML7700.SD, time);
        write16(s, VEML7700.POWER_SAVING, 0, time);
        write16(s, VEML7700.ALS_CONF, 0, time);
        return 1;
      }
      case 'enable':
        vemlSetBits(s, VEML7700.SD, num(args[0]) !== 0 ? 0 : VEML7700.SD, time);
        return 0;
      case 'enabled':
        return vemlConf(s, time) & VEML7700.SD ? 0 : 1;
      case 'setGain':
        vemlSetBits(s, 0x1800, (num(args[0]) & 3) << 11, time);
        return 0;
      case 'getGain':
        return (vemlConf(s, time) >> 11) & 3;
      case 'setIntegrationTime':
        vemlSetBits(s, 0x03c0, (num(args[0]) & 0x0f) << 6, time);
        return 0;
      case 'getIntegrationTime':
        return (vemlConf(s, time) >> 6) & 0x0f;
      case 'getIntegrationTimeValue':
        return itMs(s, time);
      case 'setPersistence':
        vemlSetBits(s, 0x0030, (num(args[0]) & 3) << 4, time);
        return 0;
      case 'getPersistence':
        return (vemlConf(s, time) >> 4) & 3;
      case 'interruptEnable':
        vemlSetBits(s, VEML7700.INT_EN, num(args[0]) !== 0 ? VEML7700.INT_EN : 0, time);
        return 0;
      case 'interruptEnabled':
        return vemlConf(s, time) & VEML7700.INT_EN ? 1 : 0;
      case 'setLowThreshold':
        write16(s, VEML7700.ALS_WL, num(args[0]), time);
        return 0;
      case 'getLowThreshold':
        return read16(s, VEML7700.ALS_WL, time) ?? 0;
      case 'setHighThreshold':
        write16(s, VEML7700.ALS_WH, num(args[0]), time);
        return 0;
      case 'getHighThreshold':
        return read16(s, VEML7700.ALS_WH, time) ?? 0;
      case 'interruptStatus':
        return read16(s, VEML7700.ALS_INT, time) ?? 0;
      case 'powerSaveEnable': {
        const ps = read16(s, VEML7700.POWER_SAVING, time) ?? 0;
        write16(s, VEML7700.POWER_SAVING, num(args[0]) !== 0 ? ps | 1 : ps & ~1, time);
        return 0;
      }
      case 'powerSaveEnabled':
        return (read16(s, VEML7700.POWER_SAVING, time) ?? 0) & 1;
      case 'setPowerSaveMode': {
        const ps = read16(s, VEML7700.POWER_SAVING, time) ?? 0;
        write16(s, VEML7700.POWER_SAVING, (ps & 1) | ((num(args[0]) & 3) << 1), time);
        return 0;
      }
      case 'getPowerSaveMode':
        return ((read16(s, VEML7700.POWER_SAVING, time) ?? 0) >> 1) & 3;
      case 'getResolution': {
        const conf = vemlConf(s, time);
        return veml7700Resolution((conf >> 11) & 3, (conf >> 6) & 0x0f);
      }
      case 'readALS':
      case 'readWhite': {
        const reg = m === 'readALS' ? VEML7700.ALS : VEML7700.WHITE;
        if (num(args[0]) === 0) return read16(s, reg, time) ?? 0;
        // wait: one integration time (twice, as the library waits for a fresh one).
        return waiting(
          s,
          m,
          time,
          (2 * itMs(s, time)) / 1000,
          () => 0,
          () => read16(s, reg, time) ?? 0,
        );
      }
      case 'readLux': {
        const method = num(args[0], 0);
        const read = () => {
          const raw = read16(s, VEML7700.ALS, time) ?? 0;
          return vemlLux(s, raw, method === 1 || method === 4, time);
        };
        if (method === 3 || method === 4) return read();
        if (method === 2) {
          // Vishay's app-note auto range: start at gain 1/8, 100 ms, and climb until the count is useful.
          return waiting(
            s,
            m,
            time,
            0.8,
            () => 0,
            () => {
              const tries: [number, number][] = [
                [2, 0x00],
                [3, 0x00],
                [0, 0x00],
                [1, 0x00],
                [1, 0x01],
                [1, 0x02],
                [1, 0x03],
              ];
              let raw = 0;
              for (const [g, it] of tries) {
                vemlSetBits(s, 0x1bc0, (g << 11) | (it << 6), time);
                raw = read16(s, VEML7700.ALS, time) ?? 0;
                if (raw > 100) break;
              }
              if (raw > 10000) {
                for (const it of [0x0c, 0x08]) {
                  vemlSetBits(s, 0x03c0, it << 6, time);
                  raw = read16(s, VEML7700.ALS, time) ?? 0;
                  if (raw <= 10000) break;
                }
              }
              const lux = vemlLux(s, raw, false, time);
              return lux > 1000 ? veml7700Correct(lux) : lux;
            },
          );
        }
        return waiting(s, m, time, (2 * itMs(s, time)) / 1000, () => 0, read);
      }
    }
    return undefined;
  };

  // ---- Adafruit_AS7341 -----------------------------------------------------------------------

  /** The 20 SMUX RAM bytes for F1–F4, Clear, NIR and for F5–F8, Clear, NIR, as the library writes them. */
  const SMUX_LOW = [
    0x30, 0x01, 0x00, 0x00, 0x00, 0x42, 0x00, 0x00, 0x50, 0x00, 0x00, 0x00, 0x20, 0x04, 0x00, 0x30,
    0x01, 0x50, 0x00, 0x06,
  ];
  const SMUX_HIGH = [
    0x00, 0x00, 0x00, 0x40, 0x02, 0x00, 0x10, 0x03, 0x50, 0x10, 0x03, 0x00, 0x00, 0x00, 0x24, 0x00,
    0x00, 0x50, 0x00, 0x06,
  ];
  const asSmux = (s: State, ram: readonly number[], time: number) => {
    writeReg(s, AS7341.ENABLE, AS7341.PON, time);
    writeReg(s, AS7341.CFG6, AS7341.SMUX_WRITE, time);
    send(s.address, [0x00, ...ram], time);
    writeReg(s, AS7341.ENABLE, AS7341.PON | AS7341.SMUXEN, time);
    return writeReg(s, AS7341.ENABLE, AS7341.PON | AS7341.SP_EN, time);
  };
  const asTint = (s: State, time: number) => {
    const at = readRegs(s, AS7341.ATIME, 1, time)[0] ?? 0;
    const st = readRegs(s, AS7341.ASTEP_L, 2, time);
    const astep = st.length < 2 ? 999 : st[0]! | (st[1]! << 8);
    return (at + 1) * (astep + 1) * AS7341.step;
  };
  const asRead6 = (s: State, time: number) => {
    const b = readRegs(s, AS7341.CH0_DATA_L, 12, time);
    return Array.from({ length: 6 }, (_, i) =>
      b.length < 12 ? 0 : b[2 * i]! | (b[2 * i + 1]! << 8),
    );
  };

  const as7341 = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    const s = state(object, 0x39);
    switch (m) {
      case 'begin': {
        wire.begin();
        s.address = num(args[0], 0x39) & 0x7f;
        const id = readRegs(s, AS7341.ID, 1, time)[0];
        if (id === undefined || (id & 0xfc) !== (AS7341.id & 0xfc)) return 0;
        return writeReg(s, AS7341.ENABLE, AS7341.PON, time) === 0 ? 1 : 0;
      }
      case 'setATIME':
        return writeReg(s, AS7341.ATIME, num(args[0]), time) === 0 ? 1 : 0;
      case 'getATIME':
        return readRegs(s, AS7341.ATIME, 1, time)[0] ?? 0;
      case 'setASTEP': {
        const v = num(args[0]) & 0xffff;
        return send(s.address, [AS7341.ASTEP_L, v & 0xff, v >> 8], time) === 0 ? 1 : 0;
      }
      case 'getASTEP': {
        const b = readRegs(s, AS7341.ASTEP_L, 2, time);
        return b.length < 2 ? 0 : b[0]! | (b[1]! << 8);
      }
      case 'setGain':
        return writeReg(s, AS7341.CFG1, num(args[0]) & 0x1f, time) === 0 ? 1 : 0;
      case 'getGain':
        return (readRegs(s, AS7341.CFG1, 1, time)[0] ?? 0) & 0x1f;
      case 'getTINT':
        return asTint(s, time) * 1000;
      case 'toBasicCounts': {
        const gain = 2 ** (((readRegs(s, AS7341.CFG1, 1, time)[0] ?? 9) & 0x1f) - 1);
        return num(args[0]) / (gain * asTint(s, time) * 1000);
      }
      case 'enableSpectralMeasurement':
        return writeReg(
          s,
          AS7341.ENABLE,
          AS7341.PON | (num(args[0]) !== 0 ? AS7341.SP_EN : 0),
          time,
        ) === 0
          ? 1
          : 0;
      case 'powerEnable':
        writeReg(s, AS7341.ENABLE, num(args[0]) !== 0 ? AS7341.PON : 0, time);
        return 0;
      case 'readAllChannels':
      case 'startReading':
      case 'checkReadingProgress': {
        // Two measurements: F1–F4 (with Clear and NIR), then F5–F8, each one integration time.
        if (m === 'checkReadingProgress' && s.pending?.method !== 'readAllChannels') return 1;
        const name = 'readAllChannels';
        const tint = asTint(s, time) + 1e-4;
        if (s.pending?.method === name) {
          if (time < s.pending.until - 1e-12)
            return m === 'readAllChannels' ? { wait: s.pending.until } : 0;
          if (s.phase === 0) {
            s.channels.splice(0, 6, ...asRead6(s, time));
            asSmux(s, SMUX_HIGH, time);
            s.phase = 1;
            s.pending = { method: name, until: time + tint, started: 0 };
            return m === 'readAllChannels' ? { wait: s.pending.until } : 0;
          }
          s.channels.splice(6, 6, ...asRead6(s, time));
          s.pending = null;
          s.phase = 0;
          return 1;
        }
        if (asSmux(s, SMUX_LOW, time) !== 0) return 0;
        s.phase = 0;
        s.pending = { method: name, until: time + tint, started: 0 };
        return m === 'readAllChannels' ? { wait: s.pending.until } : 0;
      }
      case 'getChannel':
        return s.channels[num(args[0]) % AS7341_CHANNELS.length] ?? 0;
      case 'enableLED': {
        const on = num(args[0]) !== 0;
        writeReg(s, AS7341.CFG0, 0x10, time);
        writeReg(s, AS7341.CONFIG, on ? 0x08 : 0, time);
        const led = readRegs(s, AS7341.LED, 1, time)[0] ?? 0;
        writeReg(s, AS7341.LED, on ? led | 0x80 : led & 0x7f, time);
        writeReg(s, AS7341.CFG0, 0, time);
        return 1;
      }
      case 'setLEDCurrent': {
        const ma = num(args[0]);
        if (ma < 4 || ma > 258) return 0;
        writeReg(s, AS7341.CFG0, 0x10, time);
        const led = readRegs(s, AS7341.LED, 1, time)[0] ?? 0;
        writeReg(s, AS7341.LED, (led & 0x80) | Math.round((ma - 4) / 2), time);
        writeReg(s, AS7341.CFG0, 0, time);
        return 1;
      }
      case 'getLEDCurrent':
        return ((readRegs(s, AS7341.LED, 1, time)[0] ?? 0) & 0x7f) * 2 + 4;
    }
    return undefined;
  };

  // ---- MPU9250 (hideakitai) -------------------------------------------------------------------

  const mpu = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    const s = state(object, 0x68);
    const mag = (reg: number, count: number) => {
      if (send(0x0c, [reg], time) !== 0) return [];
      return receive(0x0c, count, time);
    };
    const roll = () => Math.atan2(s.acc[1], s.acc[2]) * DEG;
    const pitch = () => Math.atan2(-s.acc[0], Math.hypot(s.acc[1], s.acc[2])) * DEG;
    /** Yaw (°, −180 to 180) from the compass: its Y is the board's X, its X the board's Y. */
    const yaw = () => {
      const h = Math.atan2(s.mag[0], s.mag[1]) * DEG + s.declination;
      return ((((h + 180) % 360) + 360) % 360) - 180;
    };
    const axis = (v: [number, number, number], i: number) => v[Math.max(0, Math.min(2, i))] ?? 0;
    switch (m) {
      case 'setup':
        return waiting(
          s,
          m,
          time,
          0.25,
          () => {
            wire.begin();
            s.address = num(args[0], 0x68) & 0x7f;
            const who = readRegs(s, MPU9250.WHO_AM_I, 1, time)[0];
            if (who !== MPU9250.id && who !== 0x73) return 0;
            // Reset, wake on the gyro's clock, ±16 g and ±2000 °/s, and bypass to the AK8963.
            writeReg(s, MPU9250.PWR_MGMT_1, 0x00, time);
            writeReg(s, MPU9250.PWR_MGMT_1, 0x01, time);
            writeReg(s, MPU9250.CONFIG, 0x03, time);
            writeReg(s, MPU9250.SMPLRT_DIV, 0x04, time);
            writeReg(s, MPU9250.GYRO_CONFIG, 3 << 3, time);
            writeReg(s, MPU9250.ACCEL_CONFIG, 3 << 3, time);
            writeReg(s, MPU9250.INT_PIN_CFG, 0x22, time);
            writeReg(s, MPU9250.INT_ENABLE, 0x01, time);
            // The compass: power down, fuse ROM, then 16-bit continuous at 100 Hz.
            if (send(0x0c, [AK8963.CNTL1, 0x00], time) !== 0) return 0;
            send(0x0c, [AK8963.CNTL1, AK8963.FUSE_ROM], time);
            mag(AK8963.ASAX, 3);
            send(0x0c, [AK8963.CNTL1, 0x00], time);
            send(0x0c, [AK8963.CNTL1, AK8963.BIT16 | 0x06], time);
            return 1;
          },
          (ok) => ok,
        );
      case 'isConnected':
        return readRegs(s, MPU9250.WHO_AM_I, 1, time)[0] === MPU9250.id &&
          mag(AK8963.WIA, 1)[0] === AK8963.id
          ? 1
          : 0;
      case 'isConnectedMPU9250':
        return readRegs(s, MPU9250.WHO_AM_I, 1, time)[0] === MPU9250.id ? 1 : 0;
      case 'isConnectedAK8963':
        return mag(AK8963.WIA, 1)[0] === AK8963.id ? 1 : 0;
      case 'available':
        return ((readRegs(s, MPU9250.INT_STATUS, 1, time)[0] ?? 0) & 0x01) !== 0 ? 1 : 0;
      case 'update': {
        const b = readRegs(s, MPU9250.ACCEL_XOUT_H, 14, time);
        if (b.length < 14) return 0;
        const word = (i: number) => signed16(b[i]!, b[i + 1]!);
        const aRange = ((readRegs(s, MPU9250.ACCEL_CONFIG, 1, time)[0] ?? 0) >> 3) & 3;
        const gRange = ((readRegs(s, MPU9250.GYRO_CONFIG, 1, time)[0] ?? 0) >> 3) & 3;
        const a = MPU9250_ACCEL_SCALE[aRange]!;
        const g = MPU9250_GYRO_SCALE[gRange]!;
        s.acc = [word(0) / a, word(2) / a, word(4) / a];
        s.temp = word(6) / MPU9250.tempSensitivity + 21;
        s.gyro = [word(8) / g, word(10) / g, word(12) / g];
        const st1 = mag(AK8963.ST1, 1)[0] ?? 0;
        if (st1 & 0x01) {
          const d = mag(AK8963.HXL, 7);
          if (d.length === 7) {
            // µT a count in 16-bit mode, as milligauss (×10).
            const k = AK8963.per16 * 10;
            s.mag = [
              signed16(d[1]!, d[0]!) * k,
              signed16(d[3]!, d[2]!) * k,
              signed16(d[5]!, d[4]!) * k,
            ];
          }
        }
        return 1;
      }
      case 'getRoll':
      case 'getEulerX':
        return roll();
      case 'getPitch':
      case 'getEulerY':
        return pitch();
      case 'getYaw':
      case 'getEulerZ':
        return yaw();
      case 'getAccX':
      case 'getAccY':
      case 'getAccZ':
        return axis(s.acc, m.charCodeAt(m.length - 1) - 88);
      case 'getGyroX':
      case 'getGyroY':
      case 'getGyroZ':
        return axis(s.gyro, m.charCodeAt(m.length - 1) - 88);
      case 'getMagX':
      case 'getMagY':
      case 'getMagZ':
        return axis(s.mag, m.charCodeAt(m.length - 1) - 88);
      case 'getLinearAccX':
      case 'getLinearAccY':
      case 'getLinearAccZ':
        // At rest all the acceleration is gravity, which the filter takes away.
        return 0;
      case 'getAcc':
        return axis(s.acc, num(args[0]));
      case 'getGyro':
        return axis(s.gyro, num(args[0]));
      case 'getMag':
        return axis(s.mag, num(args[0]));
      case 'getLinearAcc':
        return 0;
      case 'getTemperature':
        return s.temp;
      case 'getQuaternionW':
      case 'getQuaternionX':
      case 'getQuaternionY':
      case 'getQuaternionZ': {
        const [r, p, y] = [roll() / DEG / 2, pitch() / DEG / 2, yaw() / DEG / 2];
        const q = {
          W: Math.cos(r) * Math.cos(p) * Math.cos(y) + Math.sin(r) * Math.sin(p) * Math.sin(y),
          X: Math.sin(r) * Math.cos(p) * Math.cos(y) - Math.cos(r) * Math.sin(p) * Math.sin(y),
          Y: Math.cos(r) * Math.sin(p) * Math.cos(y) + Math.sin(r) * Math.cos(p) * Math.sin(y),
          Z: Math.cos(r) * Math.cos(p) * Math.sin(y) - Math.sin(r) * Math.sin(p) * Math.cos(y),
        };
        return q[m.at(-1) as 'W'];
      }
      case 'setMagneticDeclination':
        s.declination = num(args[0]);
        return 0;
      case 'sleep': {
        const now = readRegs(s, MPU9250.PWR_MGMT_1, 1, time)[0] ?? 0;
        writeReg(
          s,
          MPU9250.PWR_MGMT_1,
          num(args[0]) !== 0 ? now | MPU9250.SLEEP : now & ~MPU9250.SLEEP,
          time,
        );
        return 0;
      }
      case 'isSleeping':
        return (readRegs(s, MPU9250.PWR_MGMT_1, 1, time)[0] ?? 0) & MPU9250.SLEEP ? 1 : 0;
      case 'verbose':
      case 'calibrateAccelGyro':
      case 'calibrateMag':
      case 'selectFilter':
      case 'setFilterIterations':
        // The readings here have no bias or noise to calibrate away.
        return 0;
    }
    return undefined;
  };

  // ---- Adafruit_BNO055 -----------------------------------------------------------------------

  const bno = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    if (m === 'new') {
      state(object, num(args[1], 0x28) & 0x7f);
      return 0;
    }
    const s = state(object, 0x28);
    if (m.includes('#')) return outCall(s, m);
    const vector = (reg: number) => {
      const b = readRegs(s, reg, 6, time);
      return [0, 2, 4].map((i) => (b.length < 6 ? 0 : signed16(b[i + 1]!, b[i]!)));
    };
    switch (m) {
      case 'begin':
        // The chip takes 650 ms to boot; the library resets it and waits as long again.
        return waiting(
          s,
          m,
          time,
          0.8,
          () => {
            wire.begin();
            return 0;
          },
          () => {
            if (readRegs(s, BNO055.CHIP_ID, 1, time)[0] !== BNO055.id) return 0;
            writeReg(s, BNO055.OPR_MODE, BNO055.CONFIG, time);
            writeReg(s, BNO055.PWR_MODE, 0x00, time);
            writeReg(s, BNO055.PAGE_ID, 0, time);
            writeReg(s, BNO055.SYS_TRIGGER, 0x00, time);
            return writeReg(s, BNO055.OPR_MODE, num(args[0], BNO055.NDOF) & 0x0f, time) === 0
              ? 1
              : 0;
          },
        );
      case 'setMode':
        writeReg(s, BNO055.OPR_MODE, num(args[0]) & 0x0f, time);
        return 0;
      case 'getMode':
        return (readRegs(s, BNO055.OPR_MODE, 1, time)[0] ?? 0) & 0x0f;
      case 'setExtCrystalUse':
        writeReg(s, BNO055.SYS_TRIGGER, num(args[0]) !== 0 ? 0x80 : 0, time);
        return 0;
      case 'getTemp': {
        const t = readRegs(s, BNO055.TEMP, 1, time)[0] ?? 0;
        return t >= 128 ? t - 256 : t;
      }
      case 'getCalibration': {
        const c = readRegs(s, BNO055.CALIB_STAT, 1, time)[0] ?? 0;
        s.outs = [(c >> 6) & 3, (c >> 4) & 3, (c >> 2) & 3, c & 3];
        return 0;
      }
      case 'isFullyCalibrated': {
        const c = readRegs(s, BNO055.CALIB_STAT, 1, time)[0] ?? 0;
        return c === 0xff ? 1 : 0;
      }
      case 'getSystemStatus': {
        const st = readRegs(s, BNO055.SYS_STATUS, 2, time);
        const self = readRegs(s, BNO055.ST_RESULT, 1, time)[0] ?? 0;
        s.outs = [st[0] ?? 0, self, st[1] ?? 0];
        return 0;
      }
      case 'enterSuspendMode':
      case 'enterNormalMode':
        writeReg(s, BNO055.PWR_MODE, m === 'enterSuspendMode' ? 0x02 : 0x00, time);
        return 0;
      case 'getEvent': {
        const type = num(args[1], BNO055.EUL_DATA);
        const v = vector(type);
        const event = num(args[0], -1);
        const stamp = Math.round(time * 1000);
        if (type === BNO055.EUL_DATA) {
          setFields(event, {
            'orientation.x': v[0]! / BNO055.perDegree,
            'orientation.y': v[1]! / BNO055.perDegree,
            'orientation.z': v[2]! / BNO055.perDegree,
            timestamp: stamp,
          });
        } else if (type === BNO055.GYR_DATA) {
          const k = Math.PI / 180 / BNO055.perDegree;
          setFields(event, {
            'gyro.x': v[0]! * k,
            'gyro.y': v[1]! * k,
            'gyro.z': v[2]! * k,
            timestamp: stamp,
          });
        } else if (type === BNO055.MAG_DATA) {
          const k = 1 / BNO055.perUt;
          setFields(event, {
            'magnetic.x': v[0]! * k,
            'magnetic.y': v[1]! * k,
            'magnetic.z': v[2]! * k,
            timestamp: stamp,
          });
        } else {
          const k = 1 / BNO055.perMs2;
          setFields(event, {
            'acceleration.x': v[0]! * k,
            'acceleration.y': v[1]! * k,
            'acceleration.z': v[2]! * k,
            timestamp: stamp,
          });
        }
        return 1;
      }
    }
    return undefined;
  };

  // ---- RevEng_PAJ7620 -----------------------------------------------------------------------

  const paj = (m: string, object: number, _args: readonly HostArg[], time: number): Result => {
    const s = state(object, 0x73);
    const bank = (b: number) => writeReg(s, PAJ7620.BANK_SEL, b, time);
    switch (m) {
      case 'begin': {
        wire.begin();
        // Wake it, then check the part id in bank 0.
        readRegs(s, PAJ7620.PART_ID_L, 1, time);
        bank(0);
        const id = readRegs(s, PAJ7620.PART_ID_L, 2, time);
        if (id[0] !== PAJ7620.id[0] || id[1] !== PAJ7620.id[1]) return 0;
        // The library's gesture-mode set-up (the long register list, here only its last steps).
        bank(1);
        writeReg(s, 0x72, 0x01, time);
        bank(0);
        writeReg(s, 0x41, 0xff, time);
        writeReg(s, 0x42, 0x01, time);
        return 1;
      }
      case 'setGestureMode':
      case 'enable':
        bank(1);
        writeReg(s, 0x72, 0x01, time);
        bank(0);
        return 0;
      case 'disable':
        bank(1);
        writeReg(s, 0x72, 0x00, time);
        bank(0);
        return 0;
      case 'isInterruptEnabled':
        return (readRegs(s, 0x41, 1, time)[0] ?? 0) !== 0 ? 1 : 0;
      case 'clearGesture':
        readRegs(s, PAJ7620.INT_FLAG_1, 2, time);
        return 0;
      case 'readGesture': {
        const flags = readRegs(s, PAJ7620.INT_FLAG_1, 2, time);
        const f1 = flags[0] ?? 0;
        const f2 = flags[1] ?? 0;
        if (f2 & 0x01) {
          s.waves += 1;
          return 9;
        }
        for (let i = 0; i < 8; i++) if (f1 & (1 << i)) return i + 1;
        return 0;
      }
      case 'getWaveCount':
        return s.waves;
      case 'setGestureEntryTime':
      case 'setGestureExitTime':
      case 'invertXAxis':
      case 'invertYAxis':
        return 0;
    }
    return undefined;
  };

  // ---- TFLI2C --------------------------------------------------------------------------------

  const tfl = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    const s = state(object, 0x10);
    if (m.includes('#')) return outCall(s, m);
    const addr = () => num(args[0], 0x10) & 0x7f;
    const cmd = (reg: number, value: number) => {
      wire.begin();
      return send(addr(), [reg, value & 0xff], time) === 0 ? 1 : 0;
    };
    switch (m) {
      case 'getData': {
        wire.begin();
        const b = (() => {
          if (send(addr(), [TF_LUNA_REG.DIST_LOW], time) !== 0) return [];
          return receive(addr(), 6, time);
        })();
        if (b.length < 6) {
          s.outs = [0, 0, 0];
          return 0;
        }
        const dist = b[0]! | (b[1]! << 8);
        const flux = b[2]! | (b[3]! << 8);
        const temp = signed16(b[5]!, b[4]!);
        s.outs = [dist, flux, temp];
        // A weak signal is an error: the distance can't be trusted.
        return flux < TF_LUNA_WEAK ? 0 : 1;
      }
      case 'Get_Frame_Rate':
      case 'Get_Time': {
        wire.begin();
        const reg = m === 'Get_Frame_Rate' ? TF_LUNA_REG.FPS_LOW : TF_LUNA_REG.TICK_LOW;
        if (send(addr(), [reg], time) !== 0) return 0;
        const b = receive(addr(), 2, time);
        s.outs = [b.length < 2 ? 0 : b[0]! | (b[1]! << 8)];
        return b.length < 2 ? 0 : 1;
      }
      case 'Soft_Reset':
        return cmd(TF_LUNA_REG.SHUTDOWN_REBOOT, 0x02);
      case 'Hard_Reset':
        return cmd(0x29, 0x01);
      case 'Save_Settings':
        return cmd(TF_LUNA_REG.SAVE, 0x01);
      case 'Set_I2C_Addr': {
        wire.begin();
        const old = num(args[1], 0x10) & 0x7f;
        return send(old, [TF_LUNA_REG.SLAVE_ADDR, num(args[0]) & 0x7f], time) === 0 ? 1 : 0;
      }
      case 'Set_Enable':
        return cmd(TF_LUNA_REG.ENABLE, 1);
      case 'Set_Disable':
        return cmd(TF_LUNA_REG.ENABLE, 0);
      case 'Set_Cont_Mode':
        return cmd(TF_LUNA_REG.MODE, 0);
      case 'Set_Trig_Mode':
        return cmd(TF_LUNA_REG.MODE, 1);
      case 'Set_Trigger':
        return cmd(TF_LUNA_REG.TRIG_ONE_SHOT, 1);
      case 'printStatus':
        return 0;
    }
    return undefined;
  };

  // ---- INA226 (Rob Tillaart) -----------------------------------------------------------------

  const ina = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    if (m === 'new') {
      state(object, num(args[0], 0x40) & 0x7f);
      return 0;
    }
    const s = state(object, 0x40);
    const reg = (r: number) => {
      const b = readRegs(s, r, 2, time);
      return b.length < 2 ? 0 : ((b[0]! << 8) | b[1]!) & 0xffff;
    };
    const sreg = (r: number) => {
      const v = reg(r);
      return v >= 0x8000 ? v - 0x10000 : v;
    };
    const write = (r: number, v: number) =>
      send(s.address, [r, (v >> 8) & 0xff, v & 0xff], time) === 0 ? 1 : 0;
    const bits = (mask: number, v: number) =>
      write(INA226.CONFIG, (reg(INA226.CONFIG) & ~mask) | (v & mask));
    switch (m) {
      case 'begin':
        wire.begin();
        return send(s.address, [], time) === 0 ? 1 : 0;
      case 'isConnected':
        return send(s.address, [], time) === 0 ? 1 : 0;
      case 'getAddress':
        return s.address;
      case 'reset': {
        const ok = write(INA226.CONFIG, 0x8000);
        s.currentLsb = 0;
        s.maxCurrent = 0;
        s.shunt = 0;
        return ok;
      }
      case 'getBusVoltage':
        return reg(INA226.BUS) * INA226.busLsb;
      case 'getBusVoltage_mV':
        return reg(INA226.BUS) * INA226.busLsb * 1e3;
      case 'getShuntVoltage':
        return sreg(INA226.SHUNT) * INA226.shuntLsb;
      case 'getShuntVoltage_mV':
        return sreg(INA226.SHUNT) * INA226.shuntLsb * 1e3;
      case 'getShuntVoltage_uV':
        return sreg(INA226.SHUNT) * INA226.shuntLsb * 1e6;
      case 'getCurrent':
        return sreg(INA226.CURRENT) * s.currentLsb;
      case 'getCurrent_mA':
        return sreg(INA226.CURRENT) * s.currentLsb * 1e3;
      case 'getCurrent_uA':
        return sreg(INA226.CURRENT) * s.currentLsb * 1e6;
      case 'getPower':
        return reg(INA226.POWER) * 25 * s.currentLsb;
      case 'getPower_mW':
        return reg(INA226.POWER) * 25 * s.currentLsb * 1e3;
      case 'getPower_uW':
        return reg(INA226.POWER) * 25 * s.currentLsb * 1e6;
      case 'isConversionReady':
        return reg(INA226.MASK_ENABLE) & INA226.CVRF ? 1 : 0;
      case 'setMaxCurrentShunt': {
        const maxCurrent = num(args[0], 20);
        const shunt = num(args[1], 0.002);
        const normalize = args.length < 3 || num(args[2]) !== 0;
        if (shunt < 0.001) return 0x8002;
        if (maxCurrent < 0.001) return 0x8001;
        if (maxCurrent * shunt > 0.0819) return 0x8000;
        let lsb = maxCurrent / 32768;
        if (normalize) {
          // Rounded up to 1, 2, 2.5 or 5 times a power of ten, as the library does.
          const decade = 10 ** Math.floor(Math.log10(lsb));
          const step = [1, 2, 2.5, 5, 10].find((k) => k * decade >= lsb - 1e-15) ?? 10;
          lsb = step * decade;
        }
        let cal = Math.round(0.00512 / (lsb * shunt));
        while (cal > 0x7fff) {
          lsb *= 2;
          cal = Math.round(0.00512 / (lsb * shunt));
        }
        s.currentLsb = lsb;
        s.shunt = shunt;
        s.maxCurrent = lsb * 32768;
        write(INA226.CALIBRATION, cal);
        return 0;
      }
      case 'isCalibrated':
        return s.currentLsb > 0 ? 1 : 0;
      case 'getCurrentLSB':
        return s.currentLsb;
      case 'getCurrentLSB_mA':
        return s.currentLsb * 1e3;
      case 'getShunt':
        return s.shunt;
      case 'getMaxCurrent':
        return s.maxCurrent;
      case 'setAverage':
        if (num(args[0]) > 7) return 0;
        return bits(0x0e00, num(args[0]) << 9);
      case 'getAverage':
        return (reg(INA226.CONFIG) >> 9) & 7;
      case 'setMode':
        if (num(args[0]) > 7) return 0;
        return bits(0x0007, num(args[0]));
      case 'getMode':
        return reg(INA226.CONFIG) & 7;
      case 'shutDown':
        return bits(0x0007, 0);
      case 'setModeShuntBusContinuous':
        return bits(0x0007, 7);
      case 'setAlertRegister':
        return write(INA226.MASK_ENABLE, num(args[0]) & 0xfc03);
      case 'getAlertFlag':
        return reg(INA226.MASK_ENABLE) & 0x001f;
      case 'setAlertLimit':
        return write(INA226.ALERT_LIMIT, num(args[0]));
      case 'getAlertLimit':
        return reg(INA226.ALERT_LIMIT);
      case 'getManufacturerID':
        return reg(INA226.MANUFACTURER);
      case 'getDieID':
        return reg(INA226.DIE_ID);
      case 'getRegister':
        return reg(num(args[0]) & 0xff);
    }
    return undefined;
  };

  return {
    /** A call on one of these libraries' classes, or undefined if it isn't one. */
    call(cls: string, m: string, object: number, args: readonly HostArg[], time: number): Result {
      switch (cls) {
        case 'sensors_event_t':
          // Only events these libraries filled; others are the #239 libraries'.
          return fields.get(object)?.[m];
        case 'Adafruit_TSL2561_Unified':
          return tsl(m, object, args, time);
        case 'Adafruit_VEML7700':
          return veml(m, object, args, time);
        case 'Adafruit_AS7341':
          return as7341(m, object, args, time);
        case 'MPU9250':
          return mpu(m, object, args, time);
        case 'Adafruit_BNO055':
          return bno(m, object, args, time);
        case 'RevEng_PAJ7620':
          return paj(m, object, args, time);
        case 'TFLI2C':
          return tfl(m, object, args, time);
        case 'INA226':
          return ina(m, object, args, time);
      }
      return undefined;
    },
    reset() {
      states.clear();
      fields.clear();
    },
  };
}
