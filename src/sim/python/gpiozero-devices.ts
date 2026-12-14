import type { Runtime } from './interpreter';
import {
  arg,
  checkPin,
  defineClass,
  object,
  pinNumber,
  type Method,
  type Property,
  type PythonBoard,
  type PythonHost,
} from './modules';
import { asInt, asNumber, iterate } from './operations';
import { spiTransfer } from './pi-bus';
import {
  raise,
  truthy,
  type Args,
  type Gen,
  type PyClass,
  type PyObject,
  type Value,
} from './values';

/**
 * More gpiozero devices for the Pi-style board (#227), on top of `LED`,
 * `Button`, `PWMOutputDevice` and `Motor` in `modules.ts`:
 *
 * - Inputs: `DistanceSensor` (times the echo pulse from its real edges, as
 *   C's `pulseIn` does), `MotionSensor`, `LineSensor`, `LightSensor` (an LDR
 *   charging a capacitor: the time the Pin takes to read high) and
 *   `RotaryEncoder` (quadrature decoded from every edge of its two Pins).
 * - Outputs: `Servo`, `AngularServo` (50 Hz pulses), `RGBLED`, `Buzzer` and
 *   `TonalBuzzer` (a 50 % square wave at the tone's frequency).
 * - `MCP3008`/`MCP3004`: the analog-to-digital converter on SPI, read through
 *   `spidev`'s path on the SPI bus (#221); with nothing answering it reads 0.
 *
 * Callbacks (`when_pressed`, `when_motion` …) need pin interrupts (#225) and
 * are not there yet: wait with `wait_for_…` or poll the property in a loop.
 */

/** gpiozero's `DistanceSensor` default speed of sound (m/s). */
const SPEED_OF_SOUND = 343.26;
/** How long a distance reading waits for the echo (s): past the sensor's own 38 ms time-out. */
const ECHO_TIMEOUT = 0.04;
/** How often a `wait_for_…` looks at its Pin (s), as gpiozero's own polling thread. */
const POLL = 0.001;

/** Note names to semitones above C. */
const NOTES: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** A note such as `A4`, `C#5` or `Bb3` as a frequency (A4 = 440 Hz). */
export function noteFrequency(note: string): number | null {
  const m = /^([A-Ga-g])([#b♯♭]?)(-?\d)$/.exec(note.trim());
  if (!m) return null;
  const accidental = m[2] === '#' || m[2] === '♯' ? 1 : m[2] === 'b' || m[2] === '♭' ? -1 : 0;
  const midi = 12 * (Number(m[3]) + 1) + NOTES[m[1]!.toUpperCase()]! + accidental;
  return 440 * 2 ** ((midi - 69) / 12);
}

export function gpiozeroDevices(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
): Record<string, PyClass> {
  const gpio = (a: Args, index: number, key: string, name: string) =>
    checkPin(pinNumber(arg(a, index, key), board, name), board, name);
  const flag = (a: Args, key: string, fallback: boolean) => {
    const v = a.keywords.get(key);
    return v === undefined || v === null ? fallback : truthy(v);
  };
  const number = (a: Args, index: number, key: string, fallback: number, name: string) => {
    const v = arg(a, index, key);
    return v === undefined || v === null ? fallback : asNumber(v, name);
  };
  const level = (pin: number, duty: number, frequency: number) => {
    if (host.pwm) host.pwm(pin, duty, frequency, rt.now());
    else host.digitalWrite(pin, duty >= 0.5, rt.now());
  };
  function* read(pin: number): Gen<boolean> {
    yield* rt.settle();
    return host.digitalRead(pin, rt.now());
  }
  const deadlineOf = (timeout: Value | undefined) =>
    timeout === undefined || timeout === null ? Infinity : rt.now() + asNumber(timeout, 'wait');
  /** Polls `test` until it is true or the time-out passes: True if it came true. */
  function* waitFor(test: () => Gen<boolean>, timeout: Value | undefined): Gen<Value> {
    const deadline = deadlineOf(timeout);
    for (;;) {
      if (yield* test()) return true;
      if (rt.now() >= deadline) return false;
      yield* rt.sleep(Math.min(POLL, Math.max(0, deadline - rt.now())));
    }
  }
  const inRange = (v: number, min: number, max: number, message: string, name: string) => {
    if (!(v >= min && v <= max)) raise('ValueError', message, 'pyValue', { name });
    return v;
  };
  const float = (v: boolean) => (v ? 1.0 : 0.0);

  // ---- digital inputs: MotionSensor, LineSensor ------------------------------------
  /** An input that is active when its Pin is at its active level (gpiozero's `active_state`). */
  const makeInput = (a: Args, name: string, pullUpDefault: boolean) => {
    const pin = gpio(a, 0, 'pin', name);
    const pullUp = flag(a, 'pull_up', pullUpDefault);
    const state = a.keywords.get('active_state');
    host.pinMode(pin, pullUp ? 'inputPullup' : 'input', rt.now());
    return {
      pin,
      activeHigh: state === undefined || state === null ? !pullUp : truthy(state),
    };
  };
  function* active(self: PyObject): Gen<boolean> {
    return (yield* read(self.state.pin as number)) === self.state.activeHigh;
  }
  const activeIs = (want: boolean) =>
    function* (self: PyObject): Gen<boolean> {
      return (yield* active(self)) === want;
    };
  const waitActive =
    (want: boolean): Method =>
    (self, a) =>
      waitFor(() => activeIs(want)(self), arg(a, 0, 'timeout'));
  const isActive: Property = { get: (self) => active(self) };
  const activeValue: Property = {
    *get(self): Gen<Value> {
      return float(yield* active(self));
    },
  };

  const MotionSensor = defineClass(
    'MotionSensor',
    (a, cls) => object(cls, makeInput(a, 'MotionSensor', false)),
    {
      wait_for_motion: waitActive(true),
      wait_for_no_motion: waitActive(false),
      wait_for_active: waitActive(true),
      wait_for_inactive: waitActive(false),
      close: () => null,
    },
    { properties: { motion_detected: isActive, is_active: isActive, value: activeValue } },
  );

  // A line sensor's output is low over a dark line: active (high) means no line.
  const LineSensor = defineClass(
    'LineSensor',
    (a, cls) => object(cls, makeInput(a, 'LineSensor', false)),
    {
      wait_for_line: waitActive(false),
      wait_for_no_line: waitActive(true),
      wait_for_active: waitActive(true),
      wait_for_inactive: waitActive(false),
      close: () => null,
    },
    {
      properties: {
        line_detected: { get: (self) => activeIs(false)(self) },
        is_active: isActive,
        value: activeValue,
      },
    },
  );

  // ---- LightSensor: an LDR charging a capacitor --------------------------------------
  /** Empties the capacitor, then times how long the Pin takes to read high (s), up to the limit. */
  function* chargeTime(self: PyObject): Gen<number> {
    const pin = self.state.pin as number;
    const limit = self.state.limit as number;
    host.pinMode(pin, 'output', rt.now());
    host.digitalWrite(pin, false, rt.now());
    yield* rt.sleep(Math.max(0.001, limit / 10));
    host.pinMode(pin, 'input', rt.now());
    const start = rt.now();
    const step = limit / 100;
    while (rt.now() - start < limit) {
      if (yield* read(pin)) return rt.now() - start;
      yield* rt.sleep(step);
    }
    return limit;
  }
  function* lightValue(self: PyObject): Gen<number> {
    const t = yield* chargeTime(self);
    return Math.max(0, Math.min(1, 1 - t / (self.state.limit as number)));
  }
  function* lightDetected(self: PyObject): Gen<boolean> {
    return (yield* lightValue(self)) > (self.state.threshold as number);
  }
  const LightSensor = defineClass(
    'LightSensor',
    (a, cls) => {
      const pin = gpio(a, 0, 'pin', 'LightSensor');
      const limit = number(a, 2, 'charge_time_limit', 0.01, 'LightSensor');
      const threshold = number(a, 3, 'threshold', 0.1, 'LightSensor');
      if (!(limit > 0))
        raise('ValueError', 'charge_time_limit must be positive', 'pyValue', {
          name: 'charge_time_limit',
        });
      return object(cls, { pin, limit, threshold });
    },
    {
      wait_for_light: (self, a) => waitFor(() => lightDetected(self), arg(a, 0, 'timeout')),
      *wait_for_dark(self, a): Gen<Value> {
        return yield* waitFor(
          function* () {
            return !(yield* lightDetected(self));
          },
          arg(a, 0, 'timeout'),
        );
      },
      close: () => null,
    },
    {
      properties: {
        value: { get: (self) => lightValue(self) },
        light_detected: { get: (self) => lightDetected(self) },
        charge_time_limit: { get: (self) => self.state.limit as number },
        threshold: {
          get: (self) => self.state.threshold as number,
          set: (self, v) => ((self.state.threshold = asNumber(v, 'threshold')), null),
        },
      },
    },
  );

  // ---- DistanceSensor: times the echo pulse ------------------------------------------
  /** The length (µs) of the next pulse at `high` on a Pin, through the board's `pulseIn`; 0 if none. */
  function* pulseIn(pin: number, high: boolean, timeout: number): Gen<number> {
    const call = { name: 'pulseIn', object: -1, argCount: 3, returns: true };
    for (;;) {
      const result = host.call?.(call, [pin, high ? 1 : 0, timeout * 1e6], rt.now());
      if (typeof result === 'number') return result;
      if (result === undefined || typeof result !== 'object') return 0;
      // Waiting for the pulse: the board runs the Program again when it ends.
      yield* rt.waitUntil(result.wait);
    }
  }
  function* distance(self: PyObject): Gen<number> {
    const trigger = self.state.trigger as number;
    const max = self.state.max as number;
    // A 10 µs pulse on Trig starts a measurement.
    host.digitalWrite(trigger, true, rt.now());
    yield* rt.sleep(10e-6);
    host.digitalWrite(trigger, false, rt.now());
    const us = yield* pulseIn(self.state.echo as number, true, ECHO_TIMEOUT);
    // No echo: as far as it measures.
    if (!(us > 0)) return max;
    return Math.min(max, (us * 1e-6 * SPEED_OF_SOUND) / 2);
  }
  function* within(self: PyObject): Gen<boolean> {
    return (yield* distance(self)) < (self.state.threshold as number);
  }
  const positive = (v: Value, name: string) =>
    inRange(asNumber(v, name), Number.MIN_VALUE, Infinity, `${name} must be positive`, name);
  const DistanceSensor = defineClass(
    'DistanceSensor',
    (a, cls) => {
      const echo = gpio(a, 0, 'echo', 'DistanceSensor');
      const trigger = gpio(a, 1, 'trigger', 'DistanceSensor');
      host.pinMode(echo, 'input', rt.now());
      host.pinMode(trigger, 'output', rt.now());
      host.digitalWrite(trigger, false, rt.now());
      return object(cls, {
        echo,
        trigger,
        max: positive(arg(a, 3, 'max_distance') ?? 1, 'max_distance'),
        threshold: positive(arg(a, 4, 'threshold_distance') ?? 0.3, 'threshold_distance'),
      });
    },
    {
      wait_for_in_range: (self, a) => waitFor(() => within(self), arg(a, 0, 'timeout')),
      *wait_for_out_of_range(self, a): Gen<Value> {
        return yield* waitFor(
          function* () {
            return !(yield* within(self));
          },
          arg(a, 0, 'timeout'),
        );
      },
      close: () => null,
    },
    {
      properties: {
        distance: { get: (self) => distance(self) },
        value: {
          *get(self): Gen<Value> {
            return (yield* distance(self)) / (self.state.max as number);
          },
        },
        in_range: { get: (self) => within(self) },
        max_distance: {
          get: (self) => self.state.max as number,
          set: (self, v) => ((self.state.max = positive(v, 'max_distance')), null),
        },
        threshold_distance: {
          get: (self) => self.state.threshold as number,
          set: (self, v) => ((self.state.threshold = positive(v, 'threshold_distance')), null),
        },
        echo: { get: (self) => BigInt(self.state.echo as number) },
        trigger: { get: (self) => BigInt(self.state.trigger as number) },
      },
    },
  );

  // ---- Servo and AngularServo: 50 Hz pulses -------------------------------------------
  /** Sends the pulses for the servo's value, or none when it is None (detached). */
  const pulse = (self: PyObject) => {
    const value = self.state.value as number | null;
    const frame = self.state.frame as number;
    if (value === null) {
      level(self.state.pin as number, 0, 1 / frame);
      return;
    }
    const min = self.state.minPulse as number;
    const max = self.state.maxPulse as number;
    level(self.state.pin as number, (min + ((value + 1) / 2) * (max - min)) / frame, 1 / frame);
  };
  const setServo = (self: PyObject, v: Value) => {
    self.state.value =
      v === null
        ? null
        : inRange(
            asNumber(v, 'value'),
            -1,
            1,
            'Servo value must be between -1 and 1, or None',
            'value',
          );
    pulse(self);
  };
  const makeServo = (a: Args, name: string, initial: number | null) => {
    const pin = gpio(a, 0, 'pin', name);
    host.pinMode(pin, 'output', rt.now());
    const minPulse = asNumber(a.keywords.get('min_pulse_width') ?? 1 / 1000, name);
    const maxPulse = asNumber(a.keywords.get('max_pulse_width') ?? 2 / 1000, name);
    const frame = asNumber(a.keywords.get('frame_width') ?? 20 / 1000, name);
    if (!(minPulse > 0 && maxPulse > minPulse && frame > maxPulse))
      raise('ValueError', 'pulse widths must fit inside the frame', 'pyValue', { name });
    return { pin, minPulse, maxPulse, frame, value: initial };
  };
  const servoMethods: Record<string, Method> = {
    min: (self) => (setServo(self, -1), null),
    mid: (self) => (setServo(self, 0), null),
    max: (self) => (setServo(self, 1), null),
    detach: (self) => (setServo(self, null), null),
    close: (self) => (setServo(self, null), null),
  };
  const servoProperties: Record<string, Property> = {
    value: {
      get: (self) => self.state.value as number | null,
      set: (self, v) => (setServo(self, v), null),
    },
    is_active: { get: (self) => self.state.value !== null },
    min_pulse_width: { get: (self) => self.state.minPulse as number },
    max_pulse_width: { get: (self) => self.state.maxPulse as number },
    frame_width: { get: (self) => self.state.frame as number },
    pulse_width: {
      get: (self) => {
        const v = self.state.value as number | null;
        const min = self.state.minPulse as number;
        return v === null ? null : min + ((v + 1) / 2) * ((self.state.maxPulse as number) - min);
      },
    },
  };
  const Servo = defineClass(
    'Servo',
    (a, cls) => {
      const initial = arg(a, 1, 'initial_value');
      const self = object(cls, makeServo(a, 'Servo', null));
      setServo(self, initial === undefined ? 0 : initial);
      return self;
    },
    servoMethods,
    { properties: servoProperties },
  );

  const angleOf = (self: PyObject) => {
    const v = self.state.value as number | null;
    if (v === null) return null;
    const min = self.state.minAngle as number;
    return min + ((v + 1) / 2) * ((self.state.maxAngle as number) - min);
  };
  const setAngle = (self: PyObject, v: Value) => {
    if (v === null) return setServo(self, null);
    const min = self.state.minAngle as number;
    const max = self.state.maxAngle as number;
    const angle = asNumber(v, 'angle');
    if (!(angle >= Math.min(min, max) && angle <= Math.max(min, max)))
      raise('ValueError', `angle must be between ${min} and ${max}, or None`, 'pyValue', {
        name: 'angle',
      });
    setServo(self, ((angle - min) / (max - min)) * 2 - 1);
  };
  const AngularServo = defineClass(
    'AngularServo',
    (a, cls) => {
      const minAngle = asNumber(a.keywords.get('min_angle') ?? -90n, 'AngularServo');
      const maxAngle = asNumber(a.keywords.get('max_angle') ?? 90n, 'AngularServo');
      if (minAngle === maxAngle)
        raise('ValueError', 'min_angle and max_angle must differ', 'pyValue', {
          name: 'AngularServo',
        });
      const self = object(cls, { ...makeServo(a, 'AngularServo', null), minAngle, maxAngle });
      const initial = arg(a, 1, 'initial_angle');
      setAngle(self, initial === undefined ? 0 : initial);
      return self;
    },
    servoMethods,
    {
      properties: {
        ...servoProperties,
        angle: { get: angleOf, set: (self, v) => (setAngle(self, v), null) },
        min_angle: { get: (self) => self.state.minAngle as number },
        max_angle: { get: (self) => self.state.maxAngle as number },
      },
    },
  );

  // ---- RGBLED ------------------------------------------------------------------------
  const setColour = (self: PyObject, v: Value) => {
    const parts = [...iterate(v)].map((c) =>
      inRange(asNumber(c, 'color'), 0, 1, 'each colour must be between 0 and 1', 'color'),
    );
    if (parts.length !== 3)
      raise('ValueError', 'color needs three values (red, green, blue)', 'pyValue', {
        name: 'color',
      });
    if (!self.state.pwm && parts.some((p) => p !== 0 && p !== 1))
      raise('ValueError', 'without PWM each colour must be 0 or 1', 'pyValue', { name: 'color' });
    self.state.colour = parts;
    const pins = self.state.pins as number[];
    parts.forEach((p, i) => level(pins[i]!, self.state.activeHigh ? p : 1 - p, 100));
  };
  const colourTuple = (self: PyObject): Value => ({
    kind: 'tuple',
    items: [...(self.state.colour as number[])].map((p) => p),
  });
  const channel = (index: number): Property => ({
    get: (self) => (self.state.colour as number[])[index]!,
    set: (self, v) => {
      const parts = [...(self.state.colour as number[])];
      parts[index] = asNumber(v, 'color');
      setColour(self, { kind: 'tuple', items: parts });
      return null;
    },
  });
  const RGBLED = defineClass(
    'RGBLED',
    (a, cls) => {
      const pins = [
        gpio(a, 0, 'red', 'RGBLED'),
        gpio(a, 1, 'green', 'RGBLED'),
        gpio(a, 2, 'blue', 'RGBLED'),
      ];
      for (const pin of pins) host.pinMode(pin, 'output', rt.now());
      const self = object(cls, {
        pins,
        activeHigh: flag(a, 'active_high', true),
        pwm: flag(a, 'pwm', true),
        colour: [0, 0, 0],
      });
      setColour(self, a.keywords.get('initial_value') ?? { kind: 'tuple', items: [0, 0, 0] });
      return self;
    },
    {
      on: (self) => (setColour(self, { kind: 'tuple', items: [1, 1, 1] }), null),
      off: (self) => (setColour(self, { kind: 'tuple', items: [0, 0, 0] }), null),
      toggle: (self) => (
        setColour(self, {
          kind: 'tuple',
          items: (self.state.colour as number[]).map((p) => 1 - p),
        }),
        null
      ),
      close: (self) => (setColour(self, { kind: 'tuple', items: [0, 0, 0] }), null),
    },
    {
      properties: {
        color: { get: colourTuple, set: (self, v) => (setColour(self, v), null) },
        value: { get: colourTuple, set: (self, v) => (setColour(self, v), null) },
        red: channel(0),
        green: channel(1),
        blue: channel(2),
        is_lit: { get: (self) => (self.state.colour as number[]).some((p) => p > 0) },
      },
    },
  );

  // ---- Buzzer: on, off, or beeping by itself ----------------------------------------
  const setBuzz = (self: PyObject, on: boolean) => {
    self.state.on = on;
    level(self.state.pin as number, on === self.state.activeHigh ? 1 : 0, 100);
  };
  const Buzzer = defineClass(
    'Buzzer',
    (a, cls) => {
      const pin = gpio(a, 0, 'pin', 'Buzzer');
      host.pinMode(pin, 'output', rt.now());
      const self = object(cls, { pin, activeHigh: flag(a, 'active_high', true), on: false });
      setBuzz(self, flag(a, 'initial_value', false));
      return self;
    },
    {
      on: (self) => (setBuzz(self, true), null),
      off: (self) => (setBuzz(self, false), null),
      toggle: (self) => (setBuzz(self, !self.state.on), null),
      beep: (self, a) => {
        const on = number(a, 0, 'on_time', 1, 'beep');
        const off = number(a, 1, 'off_time', 1, 'beep');
        if (!(on > 0 && off > 0))
          raise('ValueError', 'beep times must be positive', 'pyValue', { name: 'beep' });
        const duty = on / (on + off);
        self.state.on = true;
        level(self.state.pin as number, self.state.activeHigh ? duty : 1 - duty, 1 / (on + off));
        return null;
      },
      close: (self) => (setBuzz(self, false), null),
    },
    {
      properties: {
        value: {
          get: (self) => (self.state.on ? 1n : 0n),
          set: (self, v) => (setBuzz(self, truthy(v)), null),
        },
        is_active: { get: (self) => self.state.on as boolean },
      },
    },
  );

  // ---- TonalBuzzer: a 50 % square wave at the tone --------------------------------------
  const frequencyOf = (v: Value, name: string): number => {
    if (typeof v === 'string') {
      const f = noteFrequency(v);
      if (f === null) return raise('ValueError', `invalid note ${v}`, 'pyValue', { name });
      return f;
    }
    return asNumber(v, name);
  };
  const play = (self: PyObject, v: Value) => {
    if (v === null) {
      self.state.tone = null;
      level(self.state.pin as number, 0, 1);
      return;
    }
    const f = frequencyOf(v, 'play');
    const mid = self.state.mid as number;
    const octaves = self.state.octaves as number;
    // As gpiozero: only tones within `octaves` of the middle tone.
    const low = mid / 2 ** octaves;
    const high = mid * 2 ** octaves;
    if (!(f >= low * 0.999 && f <= high * 1.001))
      raise('ValueError', `tone is outside the buzzer's range (${low}–${high} Hz)`, 'pyValue', {
        name: 'play',
      });
    self.state.tone = f;
    level(self.state.pin as number, 0.5, f);
  };
  const TonalBuzzer = defineClass(
    'TonalBuzzer',
    (a, cls) => {
      const pin = gpio(a, 0, 'pin', 'TonalBuzzer');
      host.pinMode(pin, 'output', rt.now());
      const mid = frequencyOf(arg(a, 2, 'mid_tone') ?? 'A4', 'TonalBuzzer');
      const octaves = Number(asInt(arg(a, 3, 'octaves') ?? 1n, 'TonalBuzzer'));
      if (octaves < 1)
        raise('ValueError', 'octaves must be at least 1', 'pyValue', { name: 'octaves' });
      const self = object(cls, { pin, mid, octaves, tone: null });
      play(self, arg(a, 1, 'initial_value') ?? null);
      return self;
    },
    {
      play: (self, a) => (play(self, arg(a, 0, 'tone') ?? null), null),
      stop: (self) => (play(self, null), null),
      close: (self) => (play(self, null), null),
    },
    {
      properties: {
        tone: {
          get: (self) => self.state.tone as number | null,
          set: (self, v) => (play(self, v), null),
        },
        is_active: { get: (self) => self.state.tone !== null },
        // −1 is the lowest tone, 0 the middle one, 1 the highest.
        value: {
          get: (self) => {
            const tone = self.state.tone as number | null;
            if (tone === null) return null;
            return Math.log2(tone / (self.state.mid as number)) / (self.state.octaves as number);
          },
          set: (self, v) => {
            if (v === null) {
              play(self, null);
              return null;
            }
            const value = inRange(
              asNumber(v, 'value'),
              -1,
              1,
              'value must be between -1 and 1',
              'value',
            );
            play(self, (self.state.mid as number) * 2 ** (value * (self.state.octaves as number)));
            return null;
          },
        },
        mid_tone: { get: (self) => self.state.mid as number },
        min_tone: {
          get: (self) => (self.state.mid as number) / 2 ** (self.state.octaves as number),
        },
        max_tone: {
          get: (self) => (self.state.mid as number) * 2 ** (self.state.octaves as number),
        },
        octaves: { get: (self) => BigInt(self.state.octaves as number) },
      },
    },
  );

  // ---- RotaryEncoder: quadrature decoded from every edge --------------------------------
  /**
   * A step from one A/B state to the next: +1 clockwise (A leads B), −1 back,
   * 0 for no change or a skipped state. States are A·2 + B; idle is 3 (both pulled up).
   */
  const QUARTER: Readonly<Record<string, number>> = {
    '3>1': 1,
    '1>0': 1,
    '0>2': 1,
    '2>3': 1,
    '3>2': -1,
    '2>0': -1,
    '0>1': -1,
    '1>3': -1,
  };
  const decode = (self: PyObject, a: boolean, b: boolean) => {
    const next = (a ? 2 : 0) | (b ? 1 : 0);
    const previous = self.state.ab as number;
    if (next === previous) return;
    self.state.ab = next;
    self.state.quarter = (self.state.quarter as number) + (QUARTER[`${previous}>${next}`] ?? 0);
    // A whole detent: back at rest after most of a turn one way.
    if (next !== 3) return;
    const quarter = self.state.quarter as number;
    self.state.quarter = 0;
    if (Math.abs(quarter) < 2) return;
    step(self, quarter > 0 ? 1 : -1);
  };
  const step = (self: PyObject, by: number) => {
    const max = self.state.maxSteps as number;
    let steps = (self.state.steps as number) + by;
    if (max > 0) {
      if (self.state.wrap) steps = steps > max ? -max : steps < -max ? max : steps;
      else steps = Math.max(-max, Math.min(max, steps));
    }
    self.state.steps = steps;
    self.state.turns = (self.state.turns as number) + 1;
    self.state.last = by;
  };
  /** Without edge reports from the board, decode the Pins' levels now. */
  function* poll(self: PyObject): Gen<void> {
    if (self.state.watched) return;
    const a = yield* read(self.state.a as number);
    const b = yield* read(self.state.b as number);
    decode(self, a, b);
  }
  const waitTurn =
    (direction: number): Method =>
    (self, a) => {
      const from = self.state.turns as number;
      return waitFor(
        function* () {
          yield* poll(self);
          return (
            (self.state.turns as number) !== from &&
            (direction === 0 || (self.state.last as number) === direction)
          );
        },
        arg(a, 0, 'timeout'),
      );
    };
  const RotaryEncoder = defineClass(
    'RotaryEncoder',
    function* (a: Args, cls: PyClass): Gen<Value> {
      const pinA = gpio(a, 0, 'a', 'RotaryEncoder');
      const pinB = gpio(a, 1, 'b', 'RotaryEncoder');
      host.pinMode(pinA, 'inputPullup', rt.now());
      host.pinMode(pinB, 'inputPullup', rt.now());
      const maxSteps = Number(asInt(a.keywords.get('max_steps') ?? 16n, 'RotaryEncoder'));
      if (maxSteps < 0)
        raise('ValueError', 'max_steps must be 0 or more', 'pyValue', { name: 'max_steps' });
      const self = object(cls, {
        a: pinA,
        b: pinB,
        maxSteps,
        wrap: flag(a, 'wrap', false),
        ab: 3,
        quarter: 0,
        steps: 0,
        turns: 0,
        last: 0,
        watched: false,
      });
      self.state.ab = ((yield* read(pinA)) ? 2 : 0) | ((yield* read(pinB)) ? 1 : 0);
      if (host.watchPin) {
        const levels = {
          a: (self.state.ab as number) >= 2,
          b: ((self.state.ab as number) & 1) === 1,
        };
        host.watchPin(pinA, (high) => {
          levels.a = high;
          decode(self, levels.a, levels.b);
        });
        host.watchPin(pinB, (high) => {
          levels.b = high;
          decode(self, levels.a, levels.b);
        });
        self.state.watched = true;
      }
      return self;
    },
    {
      wait_for_rotate: waitTurn(0),
      wait_for_rotate_clockwise: waitTurn(1),
      wait_for_rotate_counter_clockwise: waitTurn(-1),
      close: () => null,
    },
    {
      properties: {
        steps: {
          *get(self): Gen<Value> {
            yield* poll(self);
            return BigInt(self.state.steps as number);
          },
          set: (self, v) => {
            self.state.steps = 0;
            step(self, Number(asInt(v, 'steps')));
            return null;
          },
        },
        value: {
          *get(self): Gen<Value> {
            yield* poll(self);
            const max = self.state.maxSteps as number;
            return max === 0 ? 0.0 : Math.max(-1, Math.min(1, (self.state.steps as number) / max));
          },
          set: (self, v) => {
            const value = inRange(
              asNumber(v, 'value'),
              -1,
              1,
              'value must be between -1 and 1',
              'value',
            );
            self.state.steps = Math.round(value * (self.state.maxSteps as number));
            return null;
          },
        },
        max_steps: { get: (self) => BigInt(self.state.maxSteps as number) },
        wrap: { get: (self) => self.state.wrap as boolean },
        is_active: { get: (self) => (self.state.steps as number) !== 0 },
      },
    },
  );

  // ---- MCP3008 / MCP3004: the ADC on SPI ------------------------------------------------
  const adc = (name: string, channels: number) =>
    defineClass(
      name,
      (a, cls) => {
        const channelValue = Number(asInt(arg(a, 0, 'channel') ?? 0n, name));
        if (channelValue < 0 || channelValue >= channels)
          raise('ValueError', `channel must be 0–${channels - 1}`, 'pyValue', { name: 'channel' });
        const device = Number(asInt(a.keywords.get('device') ?? 0n, name));
        const port = Number(asInt(a.keywords.get('port') ?? 0n, name));
        if (port !== 0 || (device !== 0 && device !== 1))
          raise('ValueError', 'the ADC must be on SPI port 0, device 0 or 1', 'pyValue', { name });
        return object(cls, {
          channel: channelValue,
          differential: flag(a, 'differential', false),
          maxVoltage: number(a, 2, 'max_voltage', 3.3, name),
          device,
        });
      },
      { close: () => null },
      {
        properties: {
          raw_value: { get: (self) => BigInt(rawRead(self)) },
          value: { get: (self) => rawRead(self) / 1023 },
          voltage: { get: (self) => (rawRead(self) / 1023) * (self.state.maxVoltage as number) },
          channel: { get: (self) => BigInt(self.state.channel as number) },
          differential: { get: (self) => self.state.differential as boolean },
          max_voltage: { get: (self) => self.state.maxVoltage as number },
          bits: { get: () => 10n },
        },
      },
    );
  /** One conversion: start bit, single-ended or differential and the channel, then 10 bits back. */
  const rawRead = (self: PyObject): number => {
    const config = (self.state.differential ? 0 : 0x80) | ((self.state.channel as number) << 4);
    const [, high = 0, low = 0] = spiTransfer(host, rt, self.state.device as number, [
      0x01,
      config,
      0x00,
    ]);
    return ((high & 0x03) << 8) | low;
  };

  return {
    MotionSensor,
    LineSensor,
    LightSensor,
    DistanceSensor,
    Servo,
    AngularServo,
    RGBLED,
    Buzzer,
    TonalBuzzer,
    RotaryEncoder,
    MCP3008: adc('MCP3008', 8),
    MCP3004: adc('MCP3004', 4),
  };
}
