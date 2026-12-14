import type { DigitalBlockElement } from '../model';
import type { BusHub } from './bus';
import type { LogicContext, LogicModel } from './logic';

/**
 * Behaviour of the motors and motor drivers (#243, ADR-0095): a stepper's
 * rotor, the A4988/DRV8825 translator, one TB6612FNG channel, the PCA9685's
 * PWM outputs on I2C, an N20's Hall encoder and a continuous-rotation servo.
 * Each is a digital block's logic (ADR-0014); see `motors.ts` in the model
 * for how each reads its Pins.
 */

const rising = (ctx: LogicContext, input: string) =>
  ctx.inputs[input] === true && ctx.previous[input] === false;

/** An angle in degrees wrapped into (−180, 180]. */
function wrap180(degrees: number): number {
  let d = degrees % 360;
  if (d <= -180) d += 360;
  if (d > 180) d -= 360;
  return d;
}

// ---------------------------------------------------------------------------
// Stepper rotor
// ---------------------------------------------------------------------------

/** How long a jitter shows after the last one (s). */
export const JITTER_SHOWN = 0.15;
/** Below this share of its rated current a stepper has too little torque to step. */
export const STALL_CURRENT = 0.15;
/**
 * The rotor answers the field this long after it last changed (s): a Program
 * that sets four Pins one after another passes through in-between fields for
 * a few microseconds, far too briefly to move a rotor.
 */
export const ROTOR_SETTLE = 50e-6;

/**
 * A stepper motor's rotor (ADR-0095). The energised coils give a field
 * direction in 45° steps (electrical degrees: a full step is 90°, two coils
 * on together point between them, a half step). When the field moves, the
 * rotor follows it the short way round, if it can:
 *
 * - a field opposite the rotor pulls it neither way: it **jitters** in place;
 * - a field that moves on sooner than the rotor can follow (faster than its
 *   pull-in rate from rest, or than it can speed up to) leaves the rotor
 *   behind: the step is **skipped**, and the rotor may then jitter or even
 *   turn back as the field comes round;
 * - too little coil current (a driver's current limit set low) lowers the
 *   rate it can follow, and below 15 % of its rated current it can't step;
 * - a dial stepper (`range` > 0) stops at the ends of its dial.
 *
 * It reports the output shaft's `angle` (degrees, + clockwise seen from the
 * shaft), its position in full `steps`, and how many it `skipped` and
 * `jitters` it made.
 */
export function stepperRotor(params: Readonly<Record<string, number>>): LogicModel {
  const bipolar = params.wiring === 1;
  const stepsPerRev = params.stepsPerRev ?? 200;
  const resistance = params.coilResistance ?? 1;
  const rated = params.ratedCurrent ?? 1;
  const pullIn = params.pullIn ?? 500;
  const maxRate = params.maxRate ?? 1000;
  const acceleration = params.acceleration ?? 2000;
  const travel = ((params.range ?? 0) / 360) * stepsPerRev;
  /** The rotor's electrical angle (degrees) and its position in full steps. */
  let theta = 0;
  let position = 0;
  let field: number | null = null;
  let lastMove = -Infinity;
  let rate = 0;
  let skipped = 0;
  let jitters = 0;
  let lastJitter = -Infinity;
  /** Whether a field has held the rotor yet: the first one it lines up with is its zero. */
  let aligned = false;

  /** The field's direction (electrical degrees) and coil current (A), or null when no coil is on. */
  const read = (ctx: LogicContext): { angle: number; current: number } | null => {
    let x = 0;
    let y = 0;
    let current = 0;
    if (bipolar) {
      const a = (ctx.inputs.ap ? 1 : 0) - (ctx.inputs.an ? 1 : 0);
      const b = (ctx.inputs.bp ? 1 : 0) - (ctx.inputs.bn ? 1 : 0);
      x = a;
      y = b;
      if (a !== 0) current = Math.max(current, Math.abs(ctx.voltage('va1')) / resistance);
      if (b !== 0)
        current = Math.max(current, Math.abs(ctx.voltage('vb1') - ctx.voltage('vb2')) / resistance);
    } else {
      for (let k = 0; k < 4; k++) {
        if (!ctx.inputs[`p${k}`]) continue;
        x += [1, 0, -1, 0][k]!;
        y += [0, 1, 0, -1][k]!;
        current = Math.max(current, -ctx.voltage(`v${k}`) / resistance);
      }
    }
    if (x === 0 && y === 0) return null;
    const angle = Math.round((Math.atan2(y, x) * 180) / Math.PI / 45) * 45;
    return { angle: ((angle % 360) + 360) % 360, current };
  };

  const recent = (time: number) => time - lastMove <= 2 / Math.max(rate, pullIn);
  let settle = 0;

  return {
    update(ctx, cause) {
      if (cause.type !== 'wake') {
        settle += 1;
        ctx.wake(ctx.time + ROTOR_SETTLE, `settle:${settle}`);
        return;
      }
      if (cause.tag !== `settle:${settle}`) return;
      const now = read(ctx);
      if (now === null) {
        field = null;
        return;
      }
      if (field === now.angle) return;
      field = now.angle;
      if (!aligned) {
        // At rest the rotor sits at a step; the first field holds it there.
        aligned = true;
        theta = now.angle;
        return;
      }
      const delta = wrap180(now.angle - theta);
      if (Math.abs(delta) < 1) return;
      if (Math.abs(delta) > 179) {
        // Straight opposite: no pull either way.
        jitters += 1;
        lastJitter = ctx.time;
        return;
      }
      const steps = Math.abs(delta) / 90;
      const torque = Math.min(1, now.current / rated);
      if (torque < STALL_CURRENT) {
        skipped += steps;
        return;
      }
      const dt = ctx.time - lastMove;
      const asked = dt > 0 ? steps / dt : Infinity;
      const limit = recent(ctx.time)
        ? Math.max(pullIn, Math.min(maxRate, rate + acceleration * dt)) * torque
        : pullIn * torque;
      if (asked > limit * 1.0001) {
        skipped += steps;
        return;
      }
      const next = position + Math.sign(delta) * steps;
      // A dial's pointer stops against its end stops.
      if (travel > 0 && (next < -1e-9 || next > travel + 1e-9)) return;
      position = next;
      theta = (((theta + delta) % 360) + 360) % 360;
      rate = Math.min(asked, maxRate);
      lastMove = ctx.time;
    },
    report: (time) => ({
      angle: (position * 360) / stepsPerRev,
      steps: position,
      skipped,
      jitters,
      jittering: time - lastJitter < JITTER_SHOWN,
      energised: field !== null,
      rpm: recent(time) ? (rate * 60) / stepsPerRev : 0,
    }),
  };
}

// ---------------------------------------------------------------------------
// A4988 / DRV8825 translator
// ---------------------------------------------------------------------------

/** Microstep positions in a quarter of the electrical cycle (the finest the DRV8825 makes). */
const QUARTER = 32;
const CYCLE = 4 * QUARTER;
/** The translator's home: 45°, both coils at 71 %. */
const HOME = QUARTER / 2;
/** After SLEEP goes high, the chip ignores STEP for this long (s). */
export const WAKE_TIME = 1e-3;

/** Microsteps per full step for the MS Pins (A4988 MS1–MS3, DRV8825 M0–M2). */
export function microsteps(chip: number, a: boolean, b: boolean, c: boolean): number {
  // TMC2208 (#278): MS1 and MS2 pick 1/8 (both low), 1/2, 1/4 or 1/16.
  if (chip === 2) return [8, 2, 4, 16][(a ? 1 : 0) | (b ? 2 : 0)]!;
  if (chip === 1) {
    const mode = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0);
    return [1, 2, 4, 8, 16, 32, 32, 32][mode]!;
  }
  if (c) return 16;
  return [1, 2, 4, 8][(a ? 1 : 0) | (b ? 2 : 0)]!;
}

/**
 * The STEP/DIR translator of an A4988- or DRV8825-style driver (#243). Each
 * rising edge on STEP moves its place in the electrical cycle one microstep,
 * forwards while DIR is high. The two H-bridges then drive each coil the way
 * its share of the current flows (cos and sin of that place). The chopper
 * isn't simulated pulse by pulse (ADR-0095): a coil is on, one way or the
 * other, or off where its current passes through zero, so the motor sees
 * half steps; finer microsteps take more STEP pulses per half step.
 *
 * EN high or SLEEP low turns every output off; RESET low also sends the
 * translator home. Without logic power nothing works.
 */
export function stepDriver(params: Readonly<Record<string, number>>): LogicModel {
  const chip = params.chip ?? 0;
  let place = HOME;
  let wokeAt = -Infinity;
  let resolution = 1;
  let on = false;

  const drive = (ctx: LogicContext) => {
    const logic = ctx.inputs.logic ?? false;
    const awake = (ctx.inputs.slp ?? false) && (ctx.inputs.rst ?? false);
    on = logic && awake && !(ctx.inputs.en ?? false);
    if (!on) {
      for (const output of ['a1', 'a2', 'b1', 'b2']) ctx.release(output);
      return;
    }
    const angle = (place / CYCLE) * 2 * Math.PI;
    const coil = (plus: string, minus: string, share: number) => {
      if (Math.abs(share) < 1e-9) {
        ctx.release(plus);
        ctx.release(minus);
      } else {
        ctx.drive(plus, share > 0);
        ctx.drive(minus, share < 0);
      }
    };
    coil('a1', 'a2', Math.cos(angle));
    coil('b1', 'b2', Math.sin(angle));
  };

  return {
    update(ctx, cause) {
      const i = ctx.inputs;
      resolution = microsteps(chip, i.ms1 ?? false, i.ms2 ?? false, i.ms3 ?? false);
      if (cause.type === 'power') {
        place = HOME;
        wokeAt = -Infinity;
      }
      if (!(i.rst ?? false)) place = HOME;
      if (rising(ctx, 'slp')) wokeAt = ctx.time;
      if (
        cause.type === 'inputs' &&
        rising(ctx, 'step') &&
        (i.logic ?? false) &&
        (i.rst ?? false) &&
        (i.slp ?? false) &&
        ctx.time - wokeAt >= WAKE_TIME
      ) {
        const size = QUARTER / resolution;
        // In a coarser mode the translator moves to that mode's next position.
        const offset = resolution === 1 ? HOME : 0;
        const from = place - offset;
        const snapped =
          (i.dir ?? false)
            ? Math.floor(from / size) * size + size
            : Math.ceil(from / size) * size - size;
        place = (((snapped + offset) % CYCLE) + CYCLE) % CYCLE;
      }
      drive(ctx);
    },
    report: () => ({ microsteps: resolution, place, outputsOn: on }),
  };
}

// ---------------------------------------------------------------------------
// TB6612FNG channel
// ---------------------------------------------------------------------------

/** How a `motorBridge` reads its inputs (its `mode` param). */
export const BRIDGE_MODES = {
  /** TB6612FNG: IN1/IN2 pick the way, PWM low brakes, both low coasts, STBY low turns it off. */
  tb6612: 0,
  /** DRV8833 (#278): as the TB6612FNG with no PWM Pin; nSLEEP (`stby`) low turns it off. */
  drv8833: 1,
  /** L9110S (#278): IA/IB pick the way; both low or both high pull both outputs low. */
  l9110: 2,
  /** BTS7960 (#278): two independent half-bridges, each following its PWM while its EN is high. */
  bts7960: 3,
} as const;

/**
 * One channel of a TB6612FNG-style driver (#243): IN1 and IN2 pick the way,
 * PWM high lets it run (low brakes), both inputs high brakes, both low lets
 * it coast. STBY low, or no logic supply, turns both outputs off. The
 * `mode` param reads the inputs as the DRV8833, L9110S or BTS7960 do
 * (`BRIDGE_MODES`, #278).
 */
/** How long (s) a DRV8833's inputs stay low before it coasts: longer than `analogWrite`'s period. */
export const DRV8833_COAST_DELAY = 5e-3;

export function motorBridge(params: Readonly<Record<string, number>> = {}): LogicModel {
  const mode = params.mode ?? BRIDGE_MODES.tb6612;
  /** When a DRV8833's inputs both went low: it coasts once that outlasts a PWM period. */
  let bothLowSince: number | null = null;
  return {
    update(ctx) {
      const i = ctx.inputs;
      const in1 = i.in1 ?? false;
      const in2 = i.in2 ?? false;
      const logic = i.logic ?? false;
      if (mode === BRIDGE_MODES.drv8833 && logic && (i.stby ?? false) && !in1 && !in2) {
        // PWM on one input: the off part of each period brakes, the winding's
        // current carrying on through the low sides (the averaged effect of the
        // chip's decay); only inputs left low for longer let the motor coast.
        if (bothLowSince === null) {
          bothLowSince = ctx.time;
          ctx.wake(ctx.time + DRV8833_COAST_DELAY, 'coast');
        }
        if (ctx.time - bothLowSince < DRV8833_COAST_DELAY - 1e-9) {
          ctx.drive('o1', false);
          ctx.drive('o2', false);
          return;
        }
      } else bothLowSince = null;
      if (mode === BRIDGE_MODES.bts7960) {
        // Each half-bridge: its EN high lets it follow its PWM input, low lets it float.
        const half = (output: string, en: boolean, high: boolean) =>
          logic && en ? ctx.drive(output, high) : ctx.release(output);
        half('o1', i.en1 ?? false, in1);
        half('o2', i.en2 ?? false, in2);
        return;
      }
      if (mode === BRIDGE_MODES.l9110) {
        if (!logic) {
          ctx.release('o1');
          ctx.release('o2');
          return;
        }
        // Only one input high drives its output high; otherwise both are low.
        ctx.drive('o1', in1 && !in2);
        ctx.drive('o2', in2 && !in1);
        return;
      }
      const pwm = mode === BRIDGE_MODES.drv8833 ? true : (i.pwm ?? false);
      if (!logic || !(i.stby ?? false) || (!in1 && !in2)) {
        ctx.release('o1');
        ctx.release('o2');
        return;
      }
      if ((in1 && in2) || !pwm) {
        // Short brake: both outputs low.
        ctx.drive('o1', false);
        ctx.drive('o2', false);
        return;
      }
      ctx.drive('o1', in1);
      ctx.drive('o2', in2);
    },
  };
}

// ---------------------------------------------------------------------------
// Continuous-rotation servo
// ---------------------------------------------------------------------------

/** How fast a continuous servo changes speed (rpm a second). */
export const CONTINUOUS_SERVO_ACCELERATION = 600;

/**
 * A continuous-rotation servo (#243): each high pulse on its signal sets the
 * speed. 1.5 ms (within the deadband) stops it; shorter turns it one way,
 * longer the other, full speed at 1 ms and 2 ms. With no pulse for
 * `timeout` it stops. It reports its horn's `angle` (degrees, growing as a
 * standard servo's does for longer pulses) and `rpm` (signed).
 */
export function continuousServo(params: Readonly<Record<string, number>>): LogicModel {
  const stop = params.stopPulse ?? 1.5e-3;
  const deadband = params.deadband ?? 30e-6;
  const minPulse = params.minPulse ?? 1e-3;
  const maxPulse = params.maxPulse ?? 2e-3;
  const maxRpm = params.maxRpm ?? 100;
  const timeout = params.timeout ?? 0.1;
  let riseAt: number | null = null;
  let since = 0;
  let angle = 0;
  let rpm = 0;
  let target = 0;
  let pulses = 0;
  /** Speed and angle at `time`, ramping from `rpm` towards `target`. */
  const at = (time: number) => {
    const dt = Math.max(0, time - since);
    const gap = target - rpm;
    const ramp = Math.abs(gap) / CONTINUOUS_SERVO_ACCELERATION;
    const t1 = Math.min(dt, ramp);
    const v1 = rpm + Math.sign(gap) * CONTINUOUS_SERVO_ACCELERATION * t1;
    // Degrees: rpm × 6 a second, averaged over the ramp, then steady.
    const turned = (((rpm + v1) / 2) * t1 + target * Math.max(0, dt - ramp)) * 6;
    return { rpm: dt >= ramp ? target : v1, angle: angle + turned };
  };
  const set = (time: number, speed: number) => {
    const now = at(time);
    angle = now.angle;
    rpm = now.rpm;
    since = time;
    target = speed;
  };
  return {
    update(ctx, cause) {
      if (cause.type === 'wake') {
        if (cause.tag === `timeout:${pulses}`) set(ctx.time, 0);
        return;
      }
      if (cause.type !== 'inputs') return;
      if (rising(ctx, 'signal')) riseAt = ctx.time;
      else if (ctx.previous.signal === true && ctx.inputs.signal === false && riseAt !== null) {
        const width = ctx.time - riseAt;
        riseAt = null;
        if (width < minPulse * 0.5 || width > maxPulse * 1.25) return;
        const off = width - stop;
        const share =
          Math.abs(off) <= deadband
            ? 0
            : Math.max(-1, Math.min(1, off / (off > 0 ? maxPulse - stop : stop - minPulse)));
        if (Math.abs(share * maxRpm - target) > 1e-9) set(ctx.time, share * maxRpm);
        pulses += 1;
        ctx.wake(ctx.time + timeout, `timeout:${pulses}`);
      }
    },
    report: (time) => {
      const now = at(time);
      return { angle: now.angle, rpm: now.rpm, target };
    },
  };
}

// ---------------------------------------------------------------------------
// Hall-effect quadrature encoder
// ---------------------------------------------------------------------------

/** The encoder looks at the motor at least this often (s). */
export const ENCODER_POLL = 1e-3;

/**
 * An N20's Hall encoder (#243): a magnetic disc on the motor shaft passes two
 * Hall sensors a quarter of a pulse apart. Channel A leads B while the motor
 * turns forwards (M1 positive), B leads A backwards; each channel gives
 * `pulsesPerRev` pulses a motor turn, so `pulsesPerRev × gearRatio` a turn of
 * the output shaft. The speed comes from the motor's back-EMF; each edge is
 * placed where the turning shaft reaches it. It reports the output shaft's
 * `rpm` and `angle` and the quadrature `count`.
 */
export function hallEncoder(params: Readonly<Record<string, number>>): LogicModel {
  const k = params.motorConstant ?? 0.002;
  const gear = params.gearRatio ?? 1;
  const ppr = params.pulsesPerRev ?? 7;
  /** Quadrature states a motor turn, per radian. */
  const perRadian = (4 * ppr) / (2 * Math.PI);
  let phase = 0;
  let omega = 0;
  let last = 0;
  let seq = 0;
  const state = () => ((Math.floor(phase + 1e-9) % 4) + 4) % 4;
  const output = (ctx: LogicContext) => {
    const q = state();
    // 0: A low B low, 1: A high, 2: both high, 3: B high.
    ctx.drive('a', q === 1 || q === 2);
    ctx.drive('b', q === 2 || q === 3);
  };
  return {
    update(ctx, cause) {
      // No magnet disc (a Robot chassis with TT motors): both channels stay low.
      if (ppr <= 0) return output(ctx);
      if (cause.type === 'wake' && cause.tag !== `enc:${seq}`) return;
      if (cause.type === 'power') last = ctx.time;
      phase += omega * perRadian * (ctx.time - last);
      const nearest = Math.round(phase);
      if (Math.abs(phase - nearest) < 1e-6) phase = nearest;
      last = ctx.time;
      omega = (ctx.voltage('emfHigh') - ctx.voltage('emfLow')) / k;
      output(ctx);
      const speed = omega * perRadian;
      let wait = ENCODER_POLL;
      if (Math.abs(speed) > 1e-6) {
        const next = speed > 0 ? Math.floor(phase + 1e-9) + 1 : Math.ceil(phase - 1e-9) - 1;
        wait = Math.min(wait, Math.max(1e-7, (next - phase) / speed));
      }
      seq += 1;
      ctx.wake(ctx.time + wait, `enc:${seq}`);
    },
    report: () => ({
      rpm: (omega / gear) * (60 / (2 * Math.PI)),
      angle: ppr > 0 ? ((phase / (4 * ppr * gear)) * 360) % 360 : 0,
      count: Math.floor(phase + 1e-9),
    }),
  };
}

// ---------------------------------------------------------------------------
// PCA9685 PWM driver
// ---------------------------------------------------------------------------

/** PCA9685 registers. */
export const PCA9685 = {
  MODE1: 0x00,
  MODE2: 0x01,
  LED0: 0x06,
  ALL_LED: 0xfa,
  PRESCALE: 0xfe,
  /** MODE1 bits. */
  RESTART: 0x80,
  AI: 0x20,
  SLEEP: 0x10,
  /** MODE2 bits. */
  INVRT: 0x10,
  OUTDRV: 0x04,
  /** The internal oscillator (Hz). */
  oscillator: 25e6,
} as const;

/**
 * A PCA9685-style 16-channel PWM driver on I2C (#243). A Program writes its
 * registers over the bus (ADR-0063); each output is high from its ON count to
 * its OFF count of every 4096-count period, at 25 MHz ÷ 4096 ÷ (PRE_SCALE + 1).
 * It starts asleep, as the chip does: outputs low until MODE1's SLEEP bit is
 * cleared. A new setting takes effect from the next period. OE high lets
 * every output float.
 */
export function pwmDriver(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const regs = new Uint8Array(256);
  let pointer = 0;
  let running = false;
  let generation = 0;
  let periodStart = 0;
  const reset = () => {
    regs.fill(0);
    regs[PCA9685.MODE1] = PCA9685.SLEEP | 0x01;
    regs[PCA9685.MODE2] = PCA9685.OUTDRV;
    regs[PCA9685.PRESCALE] = 0x1e;
    // Every LEDn_OFF_H's full-off bit is set at power-up.
    for (let n = 0; n < 16; n++) regs[PCA9685.LED0 + 4 * n + 3] = 0x10;
  };
  reset();
  const writeReg = (reg: number, value: number) => {
    if (reg === PCA9685.PRESCALE) {
      // Only taken while asleep, and never below 3.
      if (regs[PCA9685.MODE1]! & PCA9685.SLEEP) regs[reg] = Math.max(3, value);
      return;
    }
    if (reg >= PCA9685.ALL_LED && reg < PCA9685.ALL_LED + 4) {
      for (let n = 0; n < 16; n++) regs[PCA9685.LED0 + 4 * n + (reg - PCA9685.ALL_LED)] = value;
      return;
    }
    // RESTART reads back as 0 once it has done its work.
    regs[reg] = reg === PCA9685.MODE1 ? value & ~PCA9685.RESTART : value;
  };
  if (element && bus) {
    const sda = element.inputs.sda?.node;
    const scl = element.inputs.scl?.node;
    if (sda !== undefined && scl !== undefined)
      bus.addDevice({
        block: element.id,
        component: element.component ?? element.id,
        sda,
        scl,
        gnd: element.gnd,
        address: () => params.address ?? 0x40,
        write(bytes) {
          if (bytes.length === 0) return;
          pointer = bytes[0]! & 0xff;
          for (const b of bytes.slice(1)) {
            writeReg(pointer, b & 0xff);
            pointer = (pointer + 1) & 0xff;
          }
        },
        read(count) {
          const out: number[] = [];
          for (let i = 0; i < count; i++) out.push(regs[pointer++ & 0xff]!);
          pointer &= 0xff;
          return out;
        },
      });
  }
  const asleep = () => (regs[PCA9685.MODE1]! & PCA9685.SLEEP) !== 0;
  const period = () => ((regs[PCA9685.PRESCALE]! + 1) * 4096) / PCA9685.oscillator;
  /** A channel's ON and OFF counts, or a steady level. */
  const channel = (n: number): { on: number; off: number } | boolean => {
    const r = PCA9685.LED0 + 4 * n;
    if (regs[r + 3]! & 0x10) return false;
    if (regs[r + 1]! & 0x10) return true;
    const on = regs[r]! | ((regs[r + 1]! & 0x0f) << 8);
    const off = regs[r + 2]! | ((regs[r + 3]! & 0x0f) << 8);
    if (on === off) return false;
    return { on, off };
  };
  const level = (high: boolean) => {
    const out = (regs[PCA9685.MODE2]! & PCA9685.INVRT) !== 0 ? !high : high;
    const totem = (regs[PCA9685.MODE2]! & PCA9685.OUTDRV) !== 0;
    return out ? (totem ? 'high' : 'float') : 'low';
  };
  /** Sets every output for the period starting now; true if any of them pulses. */
  const startPeriod = (ctx: LogicContext): boolean => {
    const t = period();
    let pulsing = false;
    for (let n = 0; n < 16; n++) {
      const output = `p${n}`;
      if (ctx.inputs.oe) {
        ctx.release(output);
        continue;
      }
      const c = asleep() ? false : channel(n);
      if (typeof c === 'boolean') {
        ctx.set(output, level(c));
        continue;
      }
      pulsing = true;
      const onAt = (c.on / 4096) * t;
      const offAt = (c.off / 4096) * t;
      if (c.on < c.off) {
        ctx.set(output, level(c.on === 0));
        if (c.on > 0) ctx.set(output, level(true), onAt);
        ctx.set(output, level(false), offAt);
      } else {
        ctx.set(output, level(c.off === 0 ? false : true));
        if (c.off > 0) ctx.set(output, level(false), offAt);
        ctx.set(output, level(true), onAt);
      }
    }
    return pulsing;
  };
  const run = (ctx: LogicContext) => {
    periodStart = ctx.time;
    running = startPeriod(ctx);
    generation += 1;
    if (running) ctx.wake(ctx.time + period(), `period:${generation}`);
  };
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        reset();
        pointer = 0;
        run(ctx);
        return;
      }
      if (cause.type === 'wake' && cause.tag.startsWith('period:')) {
        if (cause.tag === `period:${generation}`) run(ctx);
        return;
      }
      // A write over I2C, or OE changed: from the next period, or now if nothing pulses.
      if (!running || cause.type === 'inputs') run(ctx);
    },
    report: (time) => ({
      pwmAsleep: asleep(),
      pwmFrequency: 1 / period(),
      pwmPhase: running ? (time - periodStart) / period() : 0,
    }),
  };
}
