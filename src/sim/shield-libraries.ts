/**
 * The board's side of `AFMotor.h` (#280), the motor shield library, written
 * in TypeScript as the other Built-in libraries are (ADR-0062). It does what
 * the real library does on the Pins: the motor directions go out as a byte to
 * the shield's 74HC595-style latch (data D8, clock D4, latch D12, enable D7
 * low), and each motor's speed is PWM on its L293D enable (M1 D11, M2 D3, M3
 * D6, M4 D5). The latch and the L293Ds are real parts on the shield, so a
 * motor turns only if they get the edges.
 */

/** What the library needs from the board. */
export interface ShieldHost {
  pinMode(pin: number, mode: 'output', time: number): void;
  digitalWrite(pin: number, high: boolean, time: number): void;
  analogWrite(pin: number, value: number, time: number): void;
}

type Result = number | { wait: number } | undefined;

/** The latch Pins, as the real library names them. */
export const MOTORLATCH = 12;
export const MOTORCLK = 4;
export const MOTORENABLE = 7;
export const MOTORDATA = 8;

/** Each motor's latch bits (A, B) and PWM Pin, motor 1 first. */
export const AF_MOTORS: readonly { a: number; b: number; pwm: number }[] = [
  { a: 2, b: 3, pwm: 11 },
  { a: 1, b: 4, pwm: 3 },
  { a: 5, b: 7, pwm: 6 },
  { a: 0, b: 6, pwm: 5 },
];

const FORWARD = 1;
const BACKWARD = 2;
const BRAKE = 3;
const RELEASE = 4;
const SINGLE = 1;
const DOUBLE = 2;
const INTERLEAVE = 3;

/** One latch edge every microsecond, so the shift register sees each in turn. */
const EDGE = 1e-6;

interface StepperState {
  readonly revsteps: number;
  /** Motors (0-based) of its two coils. */
  readonly coils: readonly [number, number];
  usPerStep: number;
  /** Position in the 8-phase half-step cycle. */
  phase: number;
  last: number;
  pending: { left: number; dir: number; style: number } | null;
}

export function shieldLibraries(host: ShieldHost) {
  let enabled = false;
  let latchState = 0;
  /** When the latch is free again: a new byte goes out after the last one. */
  let busyUntil = 0;
  const motors = new Map<number, number>();
  const steppers = new Map<number, StepperState>();

  /** Shifts `latchState` out MSB first and latches it, one edge a microsecond. */
  const latchTx = (now: number) => {
    let t = Math.max(now, busyUntil);
    host.digitalWrite(MOTORLATCH, false, t);
    host.digitalWrite(MOTORDATA, false, t);
    for (let i = 0; i < 8; i++) {
      t += EDGE;
      host.digitalWrite(MOTORCLK, false, t);
      host.digitalWrite(MOTORDATA, (latchState & (1 << (7 - i))) !== 0, t);
      t += EDGE;
      host.digitalWrite(MOTORCLK, true, t);
    }
    t += EDGE;
    host.digitalWrite(MOTORLATCH, true, t);
    busyUntil = t + EDGE;
  };

  /** AFMotorController::enable(): the latch Pins out, all motors off, outputs on. */
  const enable = (time: number) => {
    if (enabled) return;
    enabled = true;
    for (const pin of [MOTORLATCH, MOTORENABLE, MOTORDATA, MOTORCLK])
      host.pinMode(pin, 'output', time);
    latchState = 0;
    latchTx(time);
    host.digitalWrite(MOTORENABLE, false, time);
  };

  const setBits = (motor: number, a: boolean, b: boolean) => {
    const m = AF_MOTORS[motor]!;
    latchState = a ? latchState | (1 << m.a) : latchState & ~(1 << m.a);
    latchState = b ? latchState | (1 << m.b) : latchState & ~(1 << m.b);
  };

  /** Drives a stepper's two coils for an 8-phase position: even phases one coil, odd both. */
  const coils = (s: StepperState, time: number) => {
    // Phase p (0–7): coil A then coil B, each +1, 0 or −1 (half-step order).
    const pattern: readonly (readonly [number, number])[] = [
      [1, 0],
      [1, 1],
      [0, 1],
      [-1, 1],
      [-1, 0],
      [-1, -1],
      [0, -1],
      [1, -1],
    ];
    const [a, b] = pattern[s.phase]!;
    setBits(s.coils[0], a > 0, a < 0);
    setBits(s.coils[1], b > 0, b < 0);
    latchTx(time);
  };

  const onestep = (s: StepperState, dir: number, style: number, time: number) => {
    const by = style === INTERLEAVE ? 1 : 2;
    let next = s.phase + (dir === FORWARD ? by : -by);
    // SINGLE lands on one coil (even phases), DOUBLE on both (odd).
    if (style === SINGLE && next % 2 !== 0) next += dir === FORWARD ? -1 : 1;
    if (style === DOUBLE && next % 2 === 0) next += dir === FORWARD ? 1 : -1;
    s.phase = ((next % 8) + 8) % 8;
    coils(s, time);
    return s.phase;
  };

  const dcCall = (m: string, object: number, args: readonly number[], time: number): Result => {
    if (m === 'new') {
      const motor = Math.min(4, Math.max(1, args[0]!)) - 1;
      motors.set(object, motor);
      enable(time);
      setBits(motor, false, false);
      latchTx(time);
      host.pinMode(AF_MOTORS[motor]!.pwm, 'output', time);
      host.analogWrite(AF_MOTORS[motor]!.pwm, 0, time);
      return 0;
    }
    const motor = motors.get(object);
    if (motor === undefined) return undefined;
    switch (m) {
      case 'setSpeed':
        host.analogWrite(AF_MOTORS[motor]!.pwm, Math.max(0, Math.min(255, args[0]!)), time);
        return 0;
      case 'run': {
        const cmd = args[0]!;
        if (cmd === FORWARD) setBits(motor, true, false);
        else if (cmd === BACKWARD) setBits(motor, false, true);
        else if (cmd === RELEASE) setBits(motor, false, false);
        else if (cmd === BRAKE)
          return 0; // As the real v1 library: BRAKE does nothing.
        else return 0;
        latchTx(time);
        return 0;
      }
    }
    return undefined;
  };

  const stepperCall = (
    m: string,
    object: number,
    args: readonly number[],
    time: number,
  ): Result => {
    if (m === 'new') {
      const second = args[1] === 2;
      const coilsOf: [number, number] = second ? [2, 3] : [0, 1];
      steppers.set(object, {
        revsteps: Math.max(1, args[0]!),
        coils: coilsOf,
        usPerStep: 60e6 / Math.max(1, args[0]!) / 60,
        phase: 0,
        last: -Infinity,
        pending: null,
      });
      enable(time);
      for (const c of coilsOf) {
        setBits(c, false, false);
        host.pinMode(AF_MOTORS[c]!.pwm, 'output', time);
        // A stepper's coils run at full power.
        host.analogWrite(AF_MOTORS[c]!.pwm, 255, time);
      }
      latchTx(time);
      return 0;
    }
    const s = steppers.get(object);
    if (s === undefined) return undefined;
    switch (m) {
      case 'setSpeed':
        s.usPerStep = args[0]! > 0 ? 60e6 / (s.revsteps * args[0]!) : Infinity;
        return 0;
      case 'release':
        for (const c of s.coils) setBits(c, false, false);
        latchTx(time);
        return 0;
      case 'onestep':
        return onestep(s, args[0]!, args[1]!, time);
      case 'step': {
        if (s.pending === null) {
          if (args[0]! <= 0) return 0;
          const style = args[2] ?? SINGLE;
          // INTERLEAVE takes half steps: twice as many, each half as long.
          s.pending = {
            left: style === INTERLEAVE ? args[0]! * 2 : args[0]!,
            dir: args[1]!,
            style,
          };
        }
        const p = s.pending;
        const delay = p.style === INTERLEAVE ? s.usPerStep / 2 : s.usPerStep;
        const now = time * 1e6;
        if (!Number.isFinite(delay)) return { wait: time + 1 };
        const due = s.last + delay;
        if (now < due - 1e-6) return { wait: due / 1e6 };
        s.last = now;
        onestep(s, p.dir, p.style === DOUBLE || p.style === INTERLEAVE ? p.style : SINGLE, time);
        p.left -= 1;
        if (p.left > 0) return { wait: (s.last + delay) / 1e6 };
        s.pending = null;
        return 0;
      }
    }
    return undefined;
  };

  return {
    call(name: string, object: number, args: readonly number[], time: number): Result {
      const dot = name.indexOf('.');
      if (dot < 0) return undefined;
      const cls = name.slice(0, dot);
      const m = name.slice(dot + 1);
      if (cls === 'AF_DCMotor') return dcCall(m, object, args, time);
      if (cls === 'AF_Stepper') return stepperCall(m, object, args, time);
      return undefined;
    },
    /** Back to power-up. */
    reset() {
      enabled = false;
      latchState = 0;
      busyUntil = 0;
      motors.clear();
      steppers.clear();
    },
  };
}

export { BACKWARD as AF_BACKWARD, DOUBLE as AF_DOUBLE, FORWARD as AF_FORWARD };
