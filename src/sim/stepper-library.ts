/**
 * The board's side of the stepper libraries (#243, ADR-0095): the Arduino
 * `Stepper` library and the core of `AccelStepper`, written in TypeScript as
 * the other Built-in libraries are (ADR-0062). Both drive Pins through the
 * board; a call that would busy-wait on a real board (`Stepper.step`,
 * `AccelStepper.runToPosition`) returns `{ wait }`, so the Program sleeps
 * until its next step is due and the same call carries on (as `pulseIn` does).
 */

/** What the libraries need from the board. */
export interface StepperHost {
  pinMode(pin: number, mode: 'output', time: number): void;
  digitalWrite(pin: number, high: boolean, time: number): void;
}

type Result = number | { wait: number } | undefined;

/** The Arduino Stepper library's coil sequences (pin 1 first). */
const STEPPER_FOUR_WIRE = ['1010', '0110', '0101', '1001'];
const STEPPER_TWO_WIRE = ['01', '11', '10', '00'];

interface StepperState {
  readonly pins: readonly number[];
  readonly steps: number;
  /** Microseconds between steps. */
  delay: number;
  number: number;
  last: number;
  /** A `step(n)` in progress: steps still to take and which way. */
  pending: { left: number; up: boolean } | null;
}

/** AccelStepper's interfaces. */
const DRIVER = 1;
const FULL2WIRE = 2;
const FULL3WIRE = 3;
const FULL4WIRE = 4;
const HALF3WIRE = 6;
const HALF4WIRE = 8;

/** AccelStepper's coil patterns: bit 0 is pin 1, as its `setOutputPins` writes them. */
const FULL4 = [0b0101, 0b0110, 0b1010, 0b1001];
const HALF4 = [0b0001, 0b0101, 0b0100, 0b0110, 0b0010, 0b1010, 0b1000, 0b1001];
const FULL2 = [0b10, 0b11, 0b01, 0b00];
const FULL3 = [0b100, 0b001, 0b010];
const HALF3 = [0b100, 0b101, 0b001, 0b011, 0b010, 0b110];

/** How many Pins an AccelStepper interface uses. */
const pinCount = (iface: number) =>
  iface === DRIVER || iface === FULL2WIRE ? 2 : iface === FULL3WIRE || iface === HALF3WIRE ? 3 : 4;

interface AccelState {
  readonly iface: number;
  readonly pins: number[];
  enable: number | null;
  minPulse: number;
  position: number;
  target: number;
  speed: number;
  maxSpeed: number;
  acceleration: number;
  /** Microseconds between steps, 0 when stopped. */
  interval: number;
  lastStep: number;
  n: number;
  c0: number;
  cn: number;
  cmin: number;
  clockwise: boolean;
  /** A `runToPosition()` in progress. */
  blocking: boolean;
}

export function stepperLibraries(host: StepperHost) {
  const steppers = new Map<number, StepperState>();
  const accels = new Map<number, AccelState>();

  const writePattern = (pins: readonly number[], bits: string, time: number) =>
    pins.forEach((pin, i) => host.digitalWrite(pin, bits[i] === '1', time));

  // ---- Stepper ----------------------------------------------------------------

  const stepperCall = (
    m: string,
    object: number,
    args: readonly number[],
    time: number,
  ): Result => {
    if (m === 'new') {
      const pins = args.length >= 5 ? args.slice(1, 5) : args.slice(1, 3);
      for (const pin of pins) host.pinMode(pin, 'output', time);
      steppers.set(object, {
        pins,
        steps: Math.max(1, Math.abs(args[0]!)),
        delay: 0,
        number: 0,
        last: -Infinity,
        pending: null,
      });
      return 0;
    }
    const s = steppers.get(object);
    if (s === undefined) return undefined;
    switch (m) {
      case 'setSpeed':
        // As the real library: 60 000 000 / steps / rpm microseconds a step.
        s.delay = args[0]! > 0 ? 60e6 / s.steps / args[0]! : Infinity;
        return 0;
      case 'version':
        return 5;
      case 'step': {
        if (s.pending === null) {
          if (args[0] === 0) return 0;
          s.pending = { left: Math.abs(args[0]!), up: args[0]! > 0 };
        }
        const p = s.pending;
        const now = time * 1e6;
        while (p.left > 0) {
          const due = s.last + s.delay;
          if (!Number.isFinite(due) && s.last !== -Infinity) {
            // setSpeed(0): it would wait for ever, as the real one does.
            return { wait: time + 1 };
          }
          if (now < due - 1e-6) return { wait: due / 1e6 };
          s.last = now;
          s.number = p.up ? (s.number + 1) % s.steps : (s.number + s.steps - 1) % s.steps;
          const sequence = s.pins.length === 4 ? STEPPER_FOUR_WIRE : STEPPER_TWO_WIRE;
          writePattern(s.pins, sequence[s.number % 4]!, time);
          p.left -= 1;
          if (p.left > 0) return { wait: (s.last + s.delay) / 1e6 };
        }
        s.pending = null;
        return 0;
      }
    }
    return undefined;
  };

  // ---- AccelStepper -------------------------------------------------------------

  const outputs = (a: AccelState, mask: number, time: number) => {
    const count = pinCount(a.iface);
    for (let i = 0; i < count; i++) host.digitalWrite(a.pins[i]!, (mask & (1 << i)) !== 0, time);
  };

  /** One step to `a.position`, on the Pins of its interface. */
  const step = (a: AccelState, time: number) => {
    const p = a.position;
    switch (a.iface) {
      case DRIVER: {
        // DIR first, then a short STEP pulse (at least the driver's 1 µs).
        host.digitalWrite(a.pins[1]!, a.clockwise, time);
        host.digitalWrite(a.pins[0]!, true, time);
        host.digitalWrite(a.pins[0]!, false, time + Math.max(2, a.minPulse) * 1e-6);
        return;
      }
      case FULL2WIRE:
        return outputs(a, FULL2[p & 3]!, time);
      case FULL3WIRE:
        return outputs(a, FULL3[((p % 3) + 3) % 3]!, time);
      case HALF3WIRE:
        return outputs(a, HALF3[((p % 6) + 6) % 6]!, time);
      case HALF4WIRE:
        return outputs(a, HALF4[p & 7]!, time);
      default:
        return outputs(a, FULL4[p & 3]!, time);
    }
  };

  const distanceToGo = (a: AccelState) => a.target - a.position;

  /** AccelStepper's `computeNewSpeed`: the next step's interval, from David Austin's ramp. */
  const computeNewSpeed = (a: AccelState) => {
    const distance = distanceToGo(a);
    const stepsToStop = Math.trunc((a.speed * a.speed) / (2 * a.acceleration));
    if (distance === 0 && stepsToStop <= 1) {
      a.interval = 0;
      a.speed = 0;
      a.n = 0;
      return;
    }
    if (distance > 0) {
      if (a.n > 0) {
        if (stepsToStop >= distance || !a.clockwise) a.n = -stepsToStop;
      } else if (a.n < 0) {
        if (stepsToStop < distance && a.clockwise) a.n = -a.n;
      }
    } else if (distance < 0) {
      if (a.n > 0) {
        if (stepsToStop >= -distance || a.clockwise) a.n = -stepsToStop;
      } else if (a.n < 0) {
        if (stepsToStop < -distance && !a.clockwise) a.n = -a.n;
      }
    }
    if (a.n === 0) {
      a.cn = a.c0;
      a.clockwise = distance > 0;
    } else {
      a.cn = Math.max(a.cn - (2 * a.cn) / (4 * a.n + 1), a.cmin);
    }
    a.n += 1;
    a.interval = a.cn;
    a.speed = (1e6 / a.cn) * (a.clockwise ? 1 : -1);
  };

  const runSpeed = (a: AccelState, time: number): boolean => {
    if (!a.interval) return false;
    const now = time * 1e6;
    if (now - a.lastStep < a.interval - 1e-6) return false;
    a.position += a.clockwise ? 1 : -1;
    step(a, time);
    a.lastStep = now;
    return true;
  };

  const run = (a: AccelState, time: number): boolean => {
    if (runSpeed(a, time)) computeNewSpeed(a);
    return a.speed !== 0 || distanceToGo(a) !== 0;
  };

  const setAcceleration = (a: AccelState, value: number) => {
    if (value === 0) return;
    const acc = Math.abs(value);
    if (a.acceleration !== acc) {
      a.n = Math.trunc(a.n * (a.acceleration / acc));
      a.c0 = 0.676 * Math.sqrt(2 / acc) * 1e6;
      a.acceleration = acc;
      computeNewSpeed(a);
    }
  };

  const moveTo = (a: AccelState, target: number) => {
    if (a.target !== target) {
      a.target = target;
      computeNewSpeed(a);
    }
  };

  /** `runToPosition()`: steps until there, waiting between steps. */
  const runTo = (a: AccelState, time: number): Result => {
    a.blocking = true;
    for (;;) {
      if (!run(a, time)) {
        a.blocking = false;
        return 0;
      }
      if (a.interval === 0) computeNewSpeed(a);
      if (a.interval === 0) {
        a.blocking = false;
        return 0;
      }
      const due = (a.lastStep + a.interval) / 1e6;
      if (due > time + 1e-12) return { wait: due };
    }
  };

  const accelCall = (m: string, object: number, args: readonly number[], time: number): Result => {
    if (m === 'new') {
      const iface = args[0] ?? FULL4WIRE;
      const pins = [args[1] ?? 2, args[2] ?? 3, args[3] ?? 4, args[4] ?? 5];
      const a: AccelState = {
        iface,
        pins,
        enable: null,
        minPulse: 1,
        position: 0,
        target: 0,
        speed: 0,
        maxSpeed: 1,
        acceleration: 0,
        interval: 0,
        lastStep: 0,
        n: 0,
        c0: 0,
        cn: 0,
        cmin: 1,
        clockwise: false,
        blocking: false,
      };
      accels.set(object, a);
      if (args[5] ?? 1)
        for (const pin of pins.slice(0, pinCount(iface))) host.pinMode(pin, 'output', time);
      // As the real constructor: a slow default acceleration.
      setAcceleration(a, 1);
      return 0;
    }
    const a = accels.get(object);
    if (a === undefined) return undefined;
    const v = args[0] ?? 0;
    switch (m) {
      case 'moveTo':
        moveTo(a, Math.trunc(v));
        return 0;
      case 'move':
        moveTo(a, a.position + Math.trunc(v));
        return 0;
      case 'run':
        return run(a, time) ? 1 : 0;
      case 'runSpeed':
        return runSpeed(a, time) ? 1 : 0;
      case 'runToPosition':
        return runTo(a, time);
      case 'runToNewPosition':
        if (!a.blocking) moveTo(a, Math.trunc(v));
        return runTo(a, time);
      case 'setMaxSpeed': {
        const speed = Math.abs(v);
        if (speed > 0 && a.maxSpeed !== speed) {
          a.maxSpeed = speed;
          a.cmin = 1e6 / speed;
          if (a.n > 0) {
            a.n = Math.trunc((a.speed * a.speed) / (2 * a.acceleration));
            computeNewSpeed(a);
          }
        }
        return 0;
      }
      case 'maxSpeed':
        return a.maxSpeed;
      case 'setAcceleration':
        setAcceleration(a, v);
        return 0;
      case 'setSpeed': {
        if (v === a.speed) return 0;
        const speed = Math.max(-a.maxSpeed, Math.min(a.maxSpeed, v));
        if (speed === 0) a.interval = 0;
        else {
          a.interval = Math.abs(1e6 / speed);
          a.clockwise = speed > 0;
        }
        a.speed = speed;
        return 0;
      }
      case 'speed':
        return a.speed;
      case 'distanceToGo':
        return distanceToGo(a);
      case 'targetPosition':
        return a.target;
      case 'currentPosition':
        return a.position;
      case 'setCurrentPosition':
        a.target = a.position = Math.trunc(v);
        a.n = 0;
        a.interval = 0;
        a.speed = 0;
        return 0;
      case 'stop': {
        if (a.speed !== 0) {
          const toStop = Math.trunc((a.speed * a.speed) / (2 * a.acceleration)) + 1;
          moveTo(a, a.position + (a.speed > 0 ? toStop : -toStop));
        }
        return 0;
      }
      case 'isRunning':
        return a.speed === 0 && a.target === a.position ? 0 : 1;
      case 'setEnablePin':
        a.enable = v;
        host.pinMode(v, 'output', time);
        host.digitalWrite(v, true, time);
        return 0;
      case 'enableOutputs':
      case 'disableOutputs': {
        const on = m === 'enableOutputs';
        if (on)
          for (const pin of a.pins.slice(0, pinCount(a.iface))) host.pinMode(pin, 'output', time);
        else outputs(a, 0, time);
        if (a.enable !== null) host.digitalWrite(a.enable, on, time);
        return 0;
      }
      case 'setMinPulseWidth':
        a.minPulse = Math.max(1, v);
        return 0;
    }
    return undefined;
  };

  return {
    /** A Stepper or AccelStepper call, or undefined if it is for another library. */
    call(name: string, object: number, args: readonly number[], time: number): Result {
      const dot = name.indexOf('.');
      if (dot < 0) return undefined;
      const cls = name.slice(0, dot);
      const m = name.slice(dot + 1);
      if (cls === 'Stepper') return stepperCall(m, object, args, time);
      if (cls === 'AccelStepper') return accelCall(m, object, args, time);
      return undefined;
    },
    /** Back to power-up: no steppers. */
    reset() {
      steppers.clear();
      accels.clear();
    },
  };
}
