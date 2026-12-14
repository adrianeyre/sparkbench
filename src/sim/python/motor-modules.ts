import type { Runtime } from './interpreter';
import {
  arg,
  checkPin,
  defineClass,
  module,
  object,
  osError,
  pinNumber,
  type Objects,
  type OwnBus,
  type PythonBoard,
  type PythonHost,
} from './modules';
import { arity, asInt, asNumber } from './operations';
import { raise, truthy, type Args, type PyModule, type PyObject, type Value } from './values';

/**
 * Python's motor modules (#243, ADR-0095), on the board's Built-in libraries
 * as the rest are (ADR-0061, ADR-0062):
 *
 * - MicroPython's `pca9685` (`PCA9685`: `freq`, `pwm`, `duty`, `reset`) and
 *   `servo` (`Servos`: `position`, `release`) drive a PCA9685 through the
 *   same `Adafruit_PWMServoDriver` library as C, over the board's I2C (on
 *   the Pi-style board, given no bus, its own: `OwnBus`).
 * - gpiozero's `Servo` (value −1 to 1; a continuous servo's speed) and
 *   `RotaryEncoder` (counts an encoder's quadrature steps, as the N20's; from
 *   the input parts' modules, #242).
 */

/** The PCA9685's oscillator and default address. */
const OSCILLATOR = 25e6;
const PCA9685_ADDRESS = 0x40;

/** A PCA9685 at an address on an `I2C` bus: OSError ENODEV when nothing answers there. */
function pca9685Driver(host: PythonHost, rt: Runtime, objects: Objects, address: number) {
  if (!host.library || !(host.i2cScan?.(rt.now()) ?? []).includes(address))
    return osError(19, 'ENODEV');
  const id = objects.next++;
  const call = (method: string, args: readonly number[] = []) =>
    Number(host.library?.(`Adafruit_PWMServoDriver.${method}`, id, args, rt.now()) ?? 0);
  call('new', [address]);
  // As MicroPython's driver: reset() leaves the chip awake at its power-up prescale.
  call('reset');
  return {
    call,
    freq: () => OSCILLATOR / 4096 / (call('readPrescale') + 1),
    setFreq: (hz: number) => call('setPWMFreq', [hz]),
    pwm: (index: number, on: number, off: number) => call('setPWM', [index, on, off]),
    getPwm: (index: number) => [call('getPWM', [index, 1]), call('getPWM', [index, 0])] as const,
    duty: (index: number, value: number, invert: boolean) =>
      call('setPin', [index, value, invert ? 1 : 0]),
  };
}
type Driver = ReturnType<typeof pca9685Driver>;

const channel = (v: Value | undefined, name: string): number => {
  const n = Number(asInt(v ?? 0n, name));
  if (!(n >= 0 && n <= 15))
    raise('ValueError', 'index must be 0 to 15', 'pyValue', { name: 'index' });
  return n;
};
const addressOf = (a: Args, index: number) =>
  Number(asInt(arg(a, index, 'address') ?? BigInt(PCA9685_ADDRESS), 'address')) & 0x7f;

export function pca9685Module(
  host: PythonHost,
  rt: Runtime,
  objects: Objects,
  ownBus: OwnBus,
): PyModule {
  const PCA9685 = defineClass(
    'PCA9685',
    (a, cls) => {
      const i2c = arg(a, 0, 'i2c');
      if (!ownBus(i2c) && i2c === undefined)
        raise('TypeError', 'PCA9685 needs an I2C bus', 'pyType', { operation: 'PCA9685' });
      return object(cls, { driver: pca9685Driver(host, rt, objects, addressOf(a, 1)) });
    },
    {
      reset: (self) => ((self.state.driver as Driver).call('reset'), null),
      freq: (self, a) => {
        const d = self.state.driver as Driver;
        const hz = arg(a, 0, 'freq');
        if (hz === undefined || hz === null) return d.freq();
        d.setFreq(asNumber(hz, 'freq'));
        return null;
      },
      pwm: (self, a) => {
        const d = self.state.driver as Driver;
        const [index, on, off] = arity('pwm', a, 1, 3);
        const n = channel(index, 'pwm');
        if (on === undefined || off === undefined) {
          const [onCount, offCount] = d.getPwm(n);
          return { kind: 'tuple', items: [BigInt(onCount), BigInt(offCount)] };
        }
        d.pwm(n, Number(asInt(on, 'pwm')), Number(asInt(off, 'pwm')));
        return null;
      },
      duty: (self, a) => {
        const d = self.state.driver as Driver;
        const n = channel(arg(a, 0, 'index'), 'duty');
        const value = arg(a, 1, 'value');
        const invert = truthy(arg(a, 2, 'invert') ?? false);
        if (value === undefined || value === null) {
          const [on, off] = d.getPwm(n);
          if (on & 0x1000) return invert ? 0n : 4095n;
          if (off & 0x1000) return invert ? 4095n : 0n;
          return BigInt(invert ? 4095 - off : off);
        }
        const v = Number(asInt(value, 'duty'));
        if (!(v >= 0 && v <= 4095))
          raise('ValueError', 'duty must be 0 to 4095', 'pyValue', { name: 'duty' });
        d.duty(n, v, invert);
        return null;
      },
    },
  );
  return module('pca9685', { PCA9685 });
}

export function servoModule(
  host: PythonHost,
  rt: Runtime,
  objects: Objects,
  ownBus: OwnBus,
): PyModule {
  const number = (a: Args, key: string, fallback: number) =>
    asNumber(a.keywords.get(key) ?? fallback, key);
  const Servos = defineClass(
    'Servos',
    (a, cls) => {
      const i2c = arg(a, 0, 'i2c');
      if (!ownBus(i2c) && i2c === undefined)
        raise('TypeError', 'Servos needs an I2C bus', 'pyType', { operation: 'Servos' });
      const driver = pca9685Driver(host, rt, objects, addressOf(a, 1));
      const freq = number(a, 'freq', 50);
      driver.setFreq(freq);
      return object(cls, {
        driver,
        period: 1e6 / freq,
        minUs: number(a, 'min_us', 600),
        maxUs: number(a, 'max_us', 2400),
        degrees: number(a, 'degrees', 180),
      });
    },
    {
      position: (self, a) => {
        const s = self.state as {
          driver: Driver;
          period: number;
          minUs: number;
          maxUs: number;
          degrees: number;
        };
        const n = channel(arg(a, 0, 'index'), 'position');
        const span = s.maxUs - s.minUs;
        const toDuty = (us: number) => Math.round((4095 * us) / s.period);
        const given = (key: string, i: number) => {
          const v = arg(a, i, key);
          return v === undefined || v === null ? null : asNumber(v, key);
        };
        const degrees = given('degrees', 1);
        const radians = a.keywords.get('radians');
        const us = a.keywords.get('us');
        const duty = a.keywords.get('duty');
        let value: number;
        if (degrees !== null) value = toDuty(s.minUs + (span * degrees) / s.degrees);
        else if (radians !== undefined && radians !== null)
          value = toDuty(
            s.minUs + (span * asNumber(radians, 'radians')) / ((s.degrees * Math.PI) / 180),
          );
        else if (us !== undefined && us !== null)
          value = toDuty(Math.max(s.minUs, Math.min(s.maxUs, asNumber(us, 'us'))));
        else if (duty !== undefined && duty !== null) value = Number(asInt(duty, 'duty'));
        else {
          const [, off] = s.driver.getPwm(n);
          return BigInt(off & 0x0fff);
        }
        s.driver.duty(n, Math.max(0, Math.min(4095, value)), false);
        return null;
      },
      release: (self, a) => {
        (self.state.driver as Driver).duty(channel(arg(a, 0, 'index'), 'release'), 0, false);
        return null;
      },
    },
  );
  return module('servo', { Servos });
}

/**
 * gpiozero's Servo, for the Pi-style board's `gpiozero` module. Its
 * `RotaryEncoder` (which the N20's encoder uses too) is with the input parts (#242).
 */
export function gpiozeroMotorClasses(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
): Record<string, Value> {
  const gpio = (a: Args, index: number, key: string, name: string) =>
    checkPin(pinNumber(arg(a, index, key), board, name), board, name);
  const seconds = (a: Args, key: string, fallback: number) => {
    const v = a.keywords.get(key);
    return v === undefined || v === null ? fallback : asNumber(v, key);
  };

  // Servo: value −1 (min pulse) to 1 (max pulse), None lets it go limp.
  const setServo = (self: PyObject, value: number | null) => {
    const s = self.state as { pin: number; min: number; max: number; frame: number };
    self.state.value = value;
    if (value === null) {
      host.digitalWrite(s.pin, false, rt.now());
      return;
    }
    if (!(value >= -1 && value <= 1))
      raise('ValueError', 'value must be between -1 and 1', 'pyValue', { name: 'value' });
    const width = s.min + ((value + 1) / 2) * (s.max - s.min);
    if (host.pwm) host.pwm(s.pin, width / s.frame, 1 / s.frame, rt.now());
  };
  const Servo = defineClass(
    'Servo',
    (a, cls) => {
      const pin = gpio(a, 0, 'pin', 'Servo');
      host.pinMode(pin, 'output', rt.now());
      const self = object(cls, {
        pin,
        min: seconds(a, 'min_pulse_width', 1 / 1000),
        max: seconds(a, 'max_pulse_width', 2 / 1000),
        frame: seconds(a, 'frame_width', 20 / 1000),
        value: null,
      });
      const initial = arg(a, 1, 'initial_value');
      setServo(self, initial === null ? null : asNumber(initial ?? 0, 'initial_value'));
      return self;
    },
    {
      min: (self) => (setServo(self, -1), null),
      mid: (self) => (setServo(self, 0), null),
      max: (self) => (setServo(self, 1), null),
      detach: (self) => (setServo(self, null), null),
      close: (self) => (setServo(self, null), null),
    },
    {
      properties: {
        value: {
          get: (self) => (self.state.value as number | null) ?? null,
          set: (self, v) => (setServo(self, v === null ? null : asNumber(v, 'value')), null),
        },
        pulse_width: {
          get: (self) => {
            const s = self.state as { min: number; max: number; value: number | null };
            return s.value === null ? null : s.min + ((s.value + 1) / 2) * (s.max - s.min);
          },
        },
        is_active: { get: (self) => self.state.value !== null },
      },
    },
  );

  return { Servo };
}

/**
 * `adafruit_drv2605` (#288): the DRV2605 haptic driver, as Adafruit's
 * CircuitPython driver has it (and its MicroPython ports): `DRV2605(i2c,
 * address=0x5A)`, `sequence[slot] = Effect(n)` or `Pause(seconds)`,
 * `play()`, `stop()`, the `mode`, `library` and `realtime_value` properties,
 * `use_ERM()` and `use_LRM()`. It drives the chip through the same
 * `Adafruit_DRV2605` library as C, over the board's I2C: with nothing
 * answering (a wiring mistake, the wrong address) it raises RuntimeError, as
 * the real one does.
 */
export function drv2605Module(
  host: PythonHost,
  rt: Runtime,
  objects: Objects,
  ownBus: OwnBus,
): PyModule {
  const REG = { STATUS: 0x00, MODE: 0x01, RTPIN: 0x02, LIBRARY: 0x03, WAVESEQ1: 0x04 } as const;
  const Effect = defineClass(
    'Effect',
    (a, cls) => {
      const id = Number(asInt(arg(a, 0, 'effect_id') ?? 0n, 'effect_id'));
      if (!(id >= 0 && id <= 123))
        raise('ValueError', 'Effect ID must be a value within 0-123!', 'pyValue', {
          name: 'effect_id',
        });
      return object(cls, { id });
    },
    {},
    {
      properties: { id: { get: (self) => BigInt(self.state.id as number) } },
      repr: (self) => `Effect(${self.state.id as number})`,
    },
  );
  const Pause = defineClass(
    'Pause',
    (a, cls) => {
      const duration = asNumber(arg(a, 0, 'duration') ?? 0, 'duration');
      if (!(duration >= 0 && duration <= 1.27))
        raise('ValueError', 'Pause duration must be a value within 0.0-1.27!', 'pyValue', {
          name: 'duration',
        });
      return object(cls, { duration });
    },
    {},
    {
      properties: { duration: { get: (self) => self.state.duration as number } },
      repr: (self) => `Pause(${self.state.duration as number})`,
    },
  );
  const slotOf = (index: Value): number => {
    const n = Number(asInt(index, 'sequence'));
    if (!(n >= 0 && n <= 7)) raise('IndexError', 'Sequence index must be a value within 0-7!');
    return n;
  };
  const Sequence = defineClass(
    '_DRV2605_Sequence',
    () => null,
    {},
    {
      items: {
        get: (self, index) => (self.state.slots as (Value | null)[])[slotOf(index)] ?? null,
        set: (self, index, value) => {
          const n = slotOf(index);
          const call = self.state.call as (m: string, args?: readonly number[]) => number;
          let byte = 0;
          if (value !== null && typeof value === 'object' && value.kind === 'object') {
            if (value.cls === Effect) byte = value.state.id as number;
            else if (value.cls === Pause)
              byte = 0x80 | Math.round((value.state.duration as number) * 100);
          } else
            raise('TypeError', 'expected an Effect or a Pause', 'pyType', { operation: '[ ]=' });
          (self.state.slots as (Value | null)[])[n] = value;
          call('writeRegister8', [REG.WAVESEQ1 + n, byte]);
        },
        length: () => 8,
        values: (self) => (self.state.slots as (Value | null)[]).map((v) => v ?? null),
      },
    },
  );
  const register = (self: PyObject, reg: number, value?: number): number => {
    const call = self.state.call as (m: string, args?: readonly number[]) => number;
    if (value === undefined) return call('readRegister8', [reg]);
    call('writeRegister8', [reg, value]);
    return value;
  };
  const DRV2605 = defineClass(
    'DRV2605',
    (a, cls) => {
      const i2c = arg(a, 0, 'i2c');
      if (!ownBus(i2c) && i2c === undefined)
        raise('TypeError', 'DRV2605 needs an I2C bus', 'pyType', { operation: 'DRV2605' });
      const address =
        Number(asInt(arg(a, 1, 'address') ?? BigInt(DRV2605_ADDRESS), 'address')) & 0x7f;
      const id = objects.next++;
      const call = (method: string, args: readonly number[] = []) =>
        Number(host.library?.(`Adafruit_DRV2605.${method}`, id, args, rt.now()) ?? 0);
      call('new', [address]);
      // As the driver: check the chip's ID (3 or 7) in its status register.
      const found = host.library !== undefined && call('begin') === 1;
      const chip = found ? (call('readRegister8', [REG.STATUS]) >> 5) & 0x07 : 0;
      if (chip !== 3 && chip !== 7) raise('RuntimeError', 'Failed to find DRV2605, check wiring!');
      const sequence = object(Sequence, {
        call,
        slots: [object(Effect, { id: 1 }), null, null, null, null, null, null, null],
      });
      return object(cls, { call, sequence });
    },
    {
      play: (self) => ((self.state.call as (m: string) => number)('go'), null),
      stop: (self) => ((self.state.call as (m: string) => number)('stop'), null),
      use_ERM: (self) => ((self.state.call as (m: string) => number)('useERM'), null),
      use_LRM: (self) => ((self.state.call as (m: string) => number)('useLRA'), null),
      set_waveform: (self, a) => {
        const effect = Number(asInt(arg(a, 0, 'effect_id') ?? 0n, 'effect_id'));
        const slot = slotOf(arg(a, 1, 'slot') ?? 0n);
        register(self, REG.WAVESEQ1 + slot, effect);
        return null;
      },
    },
    {
      attrs: {},
      properties: {
        sequence: { get: (self) => self.state.sequence as PyObject },
        mode: {
          get: (self) => BigInt(register(self, REG.MODE) & 0x07),
          set: (self, v) => {
            const mode = Number(asInt(v, 'mode'));
            if (!(mode >= 0 && mode <= 7))
              raise('ValueError', 'Mode must be a value within 0-7!', 'pyValue', { name: 'mode' });
            register(self, REG.MODE, mode);
            return null;
          },
        },
        library: {
          get: (self) => BigInt(register(self, REG.LIBRARY) & 0x07),
          set: (self, v) => {
            const library = Number(asInt(v, 'library'));
            if (!(library >= 0 && library <= 6))
              raise('ValueError', 'Library must be a value within 0-6!', 'pyValue', {
                name: 'library',
              });
            register(self, REG.LIBRARY, library);
            return null;
          },
        },
        realtime_value: {
          get: (self) => BigInt(register(self, REG.RTPIN)),
          set: (self, v) => {
            const value = Number(asInt(v, 'realtime_value'));
            register(self, REG.RTPIN, value & 0xff);
            return null;
          },
        },
      },
    },
  );
  const int = (n: number) => BigInt(n);
  return module('adafruit_drv2605', {
    DRV2605,
    Effect,
    Pause,
    MODE_INTTRIG: int(0),
    MODE_EXTTRIGEDGE: int(1),
    MODE_EXTTRIGLVL: int(2),
    MODE_PWMANALOG: int(3),
    MODE_AUDIOVIBE: int(4),
    MODE_REALTIME: int(5),
    MODE_DIAGNOS: int(6),
    MODE_AUTOCAL: int(7),
    LIBRARY_EMPTY: int(0),
    LIBRARY_TS2200A: int(1),
    LIBRARY_TS2200B: int(2),
    LIBRARY_TS2200C: int(3),
    LIBRARY_TS2200D: int(4),
    LIBRARY_TS2200E: int(5),
    LIBRARY_LRA: int(6),
  });
}

/** The DRV2605's fixed address. */
const DRV2605_ADDRESS = 0x5a;
