import type { DigitalBlockElement } from '../model';
import type { BusHub } from './bus';
import type { LogicContext, LogicModel } from './logic';

/**
 * Motors and actuators from bigger projects (#288): a brushless motor's ESC,
 * a 4-pin PWM PC fan, a motor's speed sensed from its back-EMF (pumps, the
 * brushless motor, a linear actuator's travel and end stops) and the DRV2605
 * haptic driver on I2C. Each is a digital block's logic (ADR-0014); see
 * `big-actuators.ts` in the model for how each reads its Pins.
 */

const rising = (ctx: LogicContext, input: string) =>
  ctx.inputs[input] === true && ctx.previous[input] === false;
const falling = (ctx: LogicContext, input: string) =>
  ctx.inputs[input] === false && ctx.previous[input] === true;

// ---------------------------------------------------------------------------
// ESC
// ---------------------------------------------------------------------------

/** The ESC's timing (s) and tones (Hz), as a typical 30 A hobby ESC's (ADR-0100). */
export const ESC = {
  /** The motor PWM period: 2 ms (500 Hz), averaged over by the motor's winding. */
  pwmPeriod: 2e-3,
  /** Pulses at or below this arm it and mean zero throttle. */
  armPulse: 1.1e-3,
  /** Full throttle. */
  fullPulse: 1.9e-3,
  /** Pulses outside this range aren't servo pulses. */
  minValid: 0.8e-3,
  maxValid: 2.2e-3,
  /** Low throttle must be held this long to arm. */
  armTime: 0.3,
  /** No pulse for this long: the signal is lost and the motor stops. */
  signalTimeout: 0.25,
  /** How fast the drive follows the throttle (share a second). */
  slew: 2,
  /** The power-on tune: three rising notes, each this long. */
  startupNotes: [1047, 1319, 1568],
  noteTime: 0.12,
  /** After the tune it listens for a signal. */
  listenAt: 0.5,
  /** The armed beep. */
  armedTone: 1568,
  armedTime: 0.4,
  /** With no signal, or throttle high before arming, a short beep this often. */
  warnTone: 880,
  warnTime: 0.1,
  warnEvery: 1,
} as const;

/** What the ESC is doing (`state` in its report). */
export const ESC_STATES = { starting: 0, waiting: 1, armed: 2, refused: 3 } as const;

/**
 * A brushless motor's ESC (#288, ADR-0100), averaged: the motor's commutation
 * isn't simulated, only its average drive. Each servo pulse on SIGNAL is a
 * throttle: 1.1 ms or less is zero, 1.9 ms full. On power-up it plays three
 * rising notes, then waits for low throttle held for 0.3 s before it arms
 * (one long beep); a high throttle first, or no signal, keeps it disarmed,
 * beeping every second. Armed, it drives phase A high for the throttle's
 * share of each 2 ms period and B low, ramping the share at most 2 a second,
 * so the motor sees an average voltage of throttle × battery. Losing the
 * signal stops the motor. It reports `state`, `throttle`, `duty` and `tone`.
 */
export function esc(): LogicModel {
  let poweredAt = 0;
  let state: number = ESC_STATES.starting;
  let riseAt: number | null = null;
  let lastPulse = -Infinity;
  let lowSince: number | null = null;
  let throttle = 0;
  let duty = 0;
  let dutyAt = 0;
  let pulses = 0;
  let pwmSeq = 0;
  let pwmRunning = false;
  /** Beeps as [start, end, Hz]. */
  const beeps: [number, number, number][] = [];

  const dutyNow = (time: number) => {
    const dt = Math.max(0, time - dutyAt);
    const step = ESC.slew * dt;
    return throttle > duty ? Math.min(throttle, duty + step) : Math.max(throttle, duty - step);
  };
  const toneAt = (time: number) => beeps.find(([a, b]) => time >= a && time < b)?.[2] ?? 0;
  const beep = (ctx: LogicContext, at: number, length: number, hz: number) => {
    beeps.push([at, at + length, hz]);
    while (beeps.length > 8) beeps.shift();
    ctx.wake(at, 'beep');
    ctx.wake(at + length, 'beep');
  };

  const stopMotor = (ctx: LogicContext) => {
    ctx.release('a');
    ctx.release('b');
    pwmRunning = false;
  };

  /** One PWM period from now, at the current duty. */
  const period = (ctx: LogicContext) => {
    duty = dutyNow(ctx.time);
    dutyAt = ctx.time;
    if (state !== ESC_STATES.armed || (duty <= 0.005 && throttle <= 0.005)) {
      duty = 0;
      stopMotor(ctx);
      return;
    }
    pwmRunning = true;
    ctx.drive('b', false);
    if (duty >= 0.995) ctx.drive('a', true);
    else {
      ctx.drive('a', true);
      ctx.set('a', 'float', duty * ESC.pwmPeriod);
    }
    pwmSeq += 1;
    ctx.wake(ctx.time + ESC.pwmPeriod, `pwm:${pwmSeq}`);
  };

  const pulse = (ctx: LogicContext, width: number) => {
    lastPulse = ctx.time;
    pulses += 1;
    ctx.wake(ctx.time + ESC.signalTimeout, `timeout:${pulses}`);
    if (state === ESC_STATES.starting) return;
    const low = width <= ESC.armPulse;
    if (state !== ESC_STATES.armed) {
      if (!low) {
        lowSince = null;
        state = ESC_STATES.refused;
        return;
      }
      state = ESC_STATES.waiting;
      lowSince ??= ctx.time;
      if (ctx.time - lowSince >= ESC.armTime) {
        state = ESC_STATES.armed;
        beep(ctx, ctx.time, ESC.armedTime, ESC.armedTone);
      }
      return;
    }
    const share = Math.max(0, Math.min(1, (width - ESC.armPulse) / (ESC.fullPulse - ESC.armPulse)));
    if (Math.abs(share - throttle) > 1e-9) {
      duty = dutyNow(ctx.time);
      dutyAt = ctx.time;
      throttle = share;
    }
    if (!pwmRunning && throttle > 0.005) period(ctx);
  };

  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        poweredAt = ctx.time;
        state = ESC_STATES.starting;
        throttle = 0;
        duty = 0;
        dutyAt = ctx.time;
        lowSince = null;
        beeps.length = 0;
        stopMotor(ctx);
        ESC.startupNotes.forEach((hz, i) =>
          beep(ctx, ctx.time + i * ESC.noteTime, ESC.noteTime * 0.9, hz),
        );
        ctx.wake(ctx.time + ESC.listenAt, 'listen');
        return;
      }
      if (!(ctx.inputs.logic ?? false)) {
        stopMotor(ctx);
        return;
      }
      if (cause.type === 'wake') {
        if (cause.tag === 'listen') {
          if (state === ESC_STATES.starting) state = ESC_STATES.waiting;
          ctx.wake(ctx.time + ESC.warnEvery, 'warn');
          return;
        }
        if (cause.tag === 'warn') {
          // Disarmed, and no signal or the throttle isn't low: a short beep every second.
          if (state !== ESC_STATES.armed) {
            if (state === ESC_STATES.refused || ctx.time - lastPulse > ESC.signalTimeout)
              beep(ctx, ctx.time, ESC.warnTime, ESC.warnTone);
            ctx.wake(ctx.time + ESC.warnEvery, 'warn');
          }
          return;
        }
        if (cause.tag === `timeout:${pulses}`) {
          // The signal is lost: stop the motor and disarm.
          throttle = 0;
          duty = 0;
          stopMotor(ctx);
          if (state === ESC_STATES.armed) {
            state = ESC_STATES.waiting;
            lowSince = null;
            ctx.wake(ctx.time + ESC.warnEvery, 'warn');
          }
          return;
        }
        if (cause.tag === `pwm:${pwmSeq}`) period(ctx);
        return;
      }
      if (cause.type !== 'inputs') return;
      if (rising(ctx, 'signal')) riseAt = ctx.time;
      else if (falling(ctx, 'signal') && riseAt !== null) {
        const width = ctx.time - riseAt;
        riseAt = null;
        if (width >= ESC.minValid && width <= ESC.maxValid) pulse(ctx, width);
      }
    },
    report: (time) => {
      const tone = toneAt(time);
      return {
        state,
        armed: state === ESC_STATES.armed,
        throttle,
        duty: state === ESC_STATES.armed ? dutyNow(time) : 0,
        tone,
        ...(tone > 0 && { powered: true }),
        upFor: time - poweredAt,
      };
    },
  };
}

// ---------------------------------------------------------------------------
// 4-pin PWM PC fan
// ---------------------------------------------------------------------------

/** How long the PWM input must stay still before it counts as steady (s). */
export const FAN_DUTY_TIMEOUT = 0.05;
/** The fan's tach is looked at least this often (s). */
export const FAN_POLL = 0.02;

/**
 * A 4-pin PWM PC fan's controller (#288). The PWM wire (pulled up inside the
 * fan, so a fan with nothing on it runs flat out) sets the speed: the duty
 * from the last full period, or the level once it has stopped changing. The
 * speed is `minShare` of full at 0 % and rises in a straight line to
 * `maxRpm` at 100 %, reached with a time constant of `spinUp`. The tach
 * output (open collector) pulls low twice a turn. The fan draws more from
 * its supply as it speeds up (`load1`, `load2`). It reports `rpm`, `duty`
 * and its blades' `angle`.
 */
export function pcFan(params: Readonly<Record<string, number>>): LogicModel {
  const maxRpm = params.maxRpm ?? 2000;
  const minShare = params.minShare ?? 0.2;
  const tau = params.spinUp ?? 1.5;
  const perRev = params.pulsesPerRev ?? 2;
  let duty = 1;
  let rise: number | null = null;
  let high: number | null = null;
  let edges = 0;
  let rpm = 0;
  let target = 0;
  let since = 0;
  /** Tach half-pulses passed (4 a turn at 2 pulses a turn). */
  let phase = 0;
  let seq = 0;
  let on = false;

  const speedAt = (time: number) => {
    const dt = Math.max(0, time - since);
    const decay = Math.exp(-dt / tau);
    return {
      rpm: target + (rpm - target) * decay,
      // Turns: the integral of the speed (rpm ÷ 60) over dt.
      turns: (target * dt + (rpm - target) * tau * (1 - decay)) / 60,
    };
  };
  const advance = (time: number) => {
    const now = speedAt(time);
    phase += now.turns * 2 * perRev;
    rpm = now.rpm;
    since = time;
  };
  const retarget = (ctx: LogicContext) => {
    advance(ctx.time);
    target = on ? maxRpm * (minShare + (1 - minShare) * duty) : 0;
  };
  const outputs = (ctx: LogicContext) => {
    const q = ((Math.floor(phase + 1e-9) % 2) + 2) % 2;
    ctx.drive('tach', q === 1 ? false : true);
    const share = rpm / maxRpm;
    ctx.drive('load1', share > 0.25);
    ctx.drive('load2', share > 0.7);
  };
  const poll = (ctx: LogicContext) => {
    advance(ctx.time);
    outputs(ctx);
    const halfPulsesPerSecond = (rpm / 60) * 2 * perRev;
    let wait = FAN_POLL;
    if (halfPulsesPerSecond > 1e-3) {
      const next = Math.floor(phase + 1e-9) + 1;
      wait = Math.min(wait, Math.max(1e-6, (next - phase) / halfPulsesPerSecond));
    }
    seq += 1;
    ctx.wake(ctx.time + wait, `tach:${seq}`);
  };

  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        since = ctx.time;
        rpm = 0;
        phase = 0;
        on = ctx.inputs.logic ?? false;
        duty = (ctx.inputs.pwm ?? true) ? 1 : 0;
        retarget(ctx);
        poll(ctx);
        return;
      }
      if (cause.type === 'wake') {
        if (cause.tag === `tach:${seq}`) poll(ctx);
        else if (cause.tag === `duty:${edges}`) {
          duty = (ctx.inputs.pwm ?? false) ? 1 : 0;
          retarget(ctx);
        }
        return;
      }
      if (cause.type !== 'inputs') return;
      const powered = ctx.inputs.logic ?? false;
      if (powered !== on) {
        on = powered;
        retarget(ctx);
      }
      if (rising(ctx, 'pwm')) {
        if (rise !== null && high !== null) {
          const periodLength = ctx.time - rise;
          if (periodLength > 0) duty = Math.max(0, Math.min(1, high / periodLength));
          retarget(ctx);
        }
        rise = ctx.time;
        high = null;
      } else if (falling(ctx, 'pwm') && rise !== null) high = ctx.time - rise;
      if (rising(ctx, 'pwm') || falling(ctx, 'pwm')) {
        edges += 1;
        ctx.wake(ctx.time + FAN_DUTY_TIMEOUT, `duty:${edges}`);
      }
    },
    report: (time) => {
      const now = speedAt(time);
      return {
        rpm: now.rpm,
        duty,
        angle: ((((phase / (2 * perRev) + now.turns) * 360) % 360) + 360) % 360,
      };
    },
  };
}

// ---------------------------------------------------------------------------
// Motor speed from back-EMF: pumps, brushless motors, linear actuators
// ---------------------------------------------------------------------------

/** A motor's speed is looked at this often (s). */
export const MOTOR_SENSE_POLL = 5e-3;

/**
 * Reads a DC (or averaged brushless) motor's back-EMF: its two ends are
 * `emfHigh` and `emfLow`, and their difference is k × ω. Reports the output
 * shaft's `rpm` and `angle` (after `gearRatio`), and, with `mlPerTurn`, a
 * pump's `flow` (mL a minute).
 *
 * A linear actuator (`stroke` > 0, mm) moves its rod `mmPerTurn` each turn of
 * the output, from 0 (in) to `stroke` (out), starting at `start`. At either
 * end it drives that end stop's output (`out`, `in`) high, which opens the
 * end-stop switch in series with the motor: the motor stops there, and a
 * diode across the switch still lets it run back. It reports `position` (mm)
 * and `extended` (0–1).
 */
export function motorSense(params: Readonly<Record<string, number>>): LogicModel {
  const k = params.motorConstant ?? 0.01;
  const gear = params.gearRatio ?? 1;
  const stroke = params.stroke ?? 0;
  const mmPerTurn = params.mmPerTurn ?? 0;
  const mlPerTurn = params.mlPerTurn ?? 0;
  let position = Math.max(0, Math.min(stroke, params.start ?? 0));
  /** Output shaft turns. */
  let turns = 0;
  let omega = 0;
  let last = 0;
  let seq = 0;

  const outputRps = () => omega / (2 * Math.PI) / gear;
  const ends = (ctx: LogicContext) => {
    if (stroke <= 0) return;
    ctx.drive('out', position >= stroke - 1e-6);
    ctx.drive('in', position <= 1e-6);
  };

  return {
    update(ctx, cause) {
      if (cause.type === 'wake' && cause.tag !== `sense:${seq}`) return;
      if (cause.type === 'power') last = ctx.time;
      const dt = Math.max(0, ctx.time - last);
      last = ctx.time;
      const moved = outputRps() * dt;
      turns += moved;
      if (stroke > 0) position = Math.max(0, Math.min(stroke, position + moved * mmPerTurn));
      omega = (ctx.voltage('emfHigh') - ctx.voltage('emfLow')) / k;
      ends(ctx);
      let wait = MOTOR_SENSE_POLL;
      // Land on an end stop when the rod reaches it.
      const speed = outputRps() * mmPerTurn;
      if (stroke > 0 && Math.abs(speed) > 1e-9) {
        const to = speed > 0 ? stroke - position : position;
        if (to > 1e-6) wait = Math.min(wait, Math.max(1e-6, to / Math.abs(speed)));
      }
      seq += 1;
      ctx.wake(ctx.time + wait, `sense:${seq}`);
    },
    report: () => ({
      rpm: outputRps() * 60,
      angle: (((turns * 360) % 360) + 360) % 360,
      ...(mlPerTurn > 0 && { flow: outputRps() * 60 * mlPerTurn }),
      ...(stroke > 0 && { position, extended: position / stroke }),
    }),
  };
}

// ---------------------------------------------------------------------------
// DRV2605 haptic driver (I2C)
// ---------------------------------------------------------------------------

/** DRV2605 registers and bits (#288), as Adafruit's library names them. */
export const DRV2605 = {
  ADDRESS: 0x5a,
  STATUS: 0x00,
  MODE: 0x01,
  RTPIN: 0x02,
  LIBRARY: 0x03,
  WAVESEQ1: 0x04,
  GO: 0x0c,
  OVERDRIVE: 0x0d,
  FEEDBACK: 0x1a,
  CONTROL3: 0x1d,
  /** MODE values. */
  MODE_INTTRIG: 0x00,
  MODE_EXTTRIGEDGE: 0x01,
  MODE_EXTTRIGLVL: 0x02,
  MODE_REALTIME: 0x05,
  STANDBY: 0x40,
  /** The device ID the STATUS register reads (DRV2605: 3, in bits 7–5). */
  DEVICE_ID: 3,
} as const;

/**
 * How long a library effect plays (s) and how hard (0–1), by effect number
 * (1–123), from the ERM library's groups: clicks are short, buzzes and alerts
 * long, ramps in between.
 */
export function drv2605Effect(effect: number): {
  readonly time: number;
  readonly strength: number;
} {
  if (effect <= 0 || effect > 123) return { time: 0, strength: 0 };
  // Strong, sharp and soft clicks, double and triple clicks.
  if (effect <= 13) return { time: 0.06 + (effect % 3) * 0.02, strength: effect <= 6 ? 1 : 0.6 };
  if (effect <= 14) return { time: 0.6, strength: 1 };
  // 750 ms and 1000 ms alerts.
  if (effect === 15) return { time: 0.75, strength: 1 };
  if (effect === 16) return { time: 1, strength: 1 };
  if (effect <= 46) return { time: 0.08, strength: effect <= 27 ? 0.8 : 0.5 };
  // Buzzes and pulsing.
  if (effect <= 69) return { time: 0.3, strength: effect <= 51 ? 1 - (effect - 47) * 0.2 : 0.8 };
  // Ramps up and down, long then short.
  if (effect <= 117) return { time: effect <= 93 ? 0.5 : 0.25, strength: 0.7 };
  // Long buzz for programmatic stopping, smooth hums.
  if (effect === 118) return { time: 2, strength: 1 };
  return { time: 0.2, strength: 0.5 - (effect - 119) * 0.1 };
}

/**
 * A DRV2605 haptic driver (#288) on I2C at 0x5A. A Program writes its
 * registers (ADR-0063) as Adafruit's library does: an effect number into each
 * of WAVESEQ1–8 (0 ends the list; with bit 7 set, a pause of 10 ms a count),
 * then GO. It then plays the sequence, driving its OUT+ and OUT− H-bridge one
 * way for each effect's length, and clears GO at the end. In real-time mode
 * the RTP register's value turns the motor on while it is above 0. STANDBY
 * keeps it still. IN/TRIG high starts the sequence in the external trigger
 * modes. It reports `playing`, `effect` and `strength`.
 */
export function drv2605(element: DigitalBlockElement | undefined, bus: BusHub | null): LogicModel {
  const regs = new Uint8Array(256);
  let pointer = 0;
  let playing = false;
  let effect = 0;
  let strength = 0;
  let seq = 0;
  let pendingGo = false;
  /** The sequence being played: [effect, start, end] times. */
  let plan: { effect: number; from: number; to: number }[] = [];

  const reset = () => {
    regs.fill(0);
    regs[DRV2605.STATUS] = (DRV2605.DEVICE_ID << 5) & 0xe0;
    regs[DRV2605.MODE] = DRV2605.STANDBY;
    regs[DRV2605.LIBRARY] = 1;
    regs[DRV2605.WAVESEQ1] = 1;
    regs[DRV2605.FEEDBACK] = 0x36;
    regs[DRV2605.CONTROL3] = 0xa0;
    pointer = 0;
    playing = false;
    plan = [];
  };
  reset();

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
        address: () => DRV2605.ADDRESS,
        write(bytes) {
          if (bytes.length === 0) return;
          pointer = bytes[0]! & 0xff;
          for (const b of bytes.slice(1)) {
            if (pointer === DRV2605.MODE && (b & 0x80) !== 0) reset();
            else if (pointer === DRV2605.STATUS) {
              // Read only.
            } else {
              regs[pointer] = b & 0xff;
              if (pointer === DRV2605.GO && (b & 1) === 1) pendingGo = true;
            }
            pointer = (pointer + 1) & 0xff;
          }
        },
        read(count) {
          const out: number[] = [];
          for (let i = 0; i < count; i++) {
            const r = pointer & 0xff;
            out.push(r === DRV2605.GO ? (playing ? 1 : 0) : regs[r]!);
            pointer = (pointer + 1) & 0xff;
          }
          return out;
        },
      });
  }

  const mode = () => regs[DRV2605.MODE]! & 0x07;
  const standby = () => (regs[DRV2605.MODE]! & DRV2605.STANDBY) !== 0;
  const motor = (ctx: LogicContext, share: number) => {
    strength = share;
    if (share > 0) {
      ctx.drive('outPlus', true);
      ctx.drive('outMinus', false);
    } else {
      // Braked between effects, as the chip's H-bridge does.
      ctx.drive('outPlus', false);
      ctx.drive('outMinus', false);
    }
  };
  const start = (ctx: LogicContext) => {
    plan = [];
    let t = ctx.time;
    for (let i = 0; i < 8; i++) {
      const v = regs[DRV2605.WAVESEQ1 + i]!;
      if (v === 0) break;
      if (v & 0x80) {
        t += (v & 0x7f) * 0.01;
        continue;
      }
      const e = drv2605Effect(v);
      plan.push({ effect: v, from: t, to: t + e.time });
      t += e.time;
    }
    playing = true;
    regs[DRV2605.GO] = 1;
    seq += 1;
    step(ctx);
  };
  /** Plays whichever effect is due now, and wakes at the next change. */
  const step = (ctx: LogicContext) => {
    const now = ctx.time + 1e-12;
    const current = plan.find((p) => now >= p.from && now < p.to);
    const next = plan.map((p) => (now < p.from ? p.from : p.to)).filter((t) => t > now);
    if (current) {
      effect = current.effect;
      motor(ctx, drv2605Effect(current.effect).strength);
    } else motor(ctx, 0);
    if (next.length === 0) {
      playing = false;
      effect = 0;
      regs[DRV2605.GO] = 0;
      motor(ctx, 0);
      return;
    }
    ctx.wake(Math.min(...next), `play:${seq}`);
  };

  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        reset();
        motor(ctx, 0);
        return;
      }
      if (standby()) {
        playing = false;
        regs[DRV2605.GO] = 0;
        pendingGo = false;
        motor(ctx, 0);
        return;
      }
      if (mode() === DRV2605.MODE_REALTIME) {
        pendingGo = false;
        const rtp = regs[DRV2605.RTPIN]!;
        motor(ctx, rtp > 0 ? rtp / 127 : 0);
        return;
      }
      const trigger =
        (mode() === DRV2605.MODE_EXTTRIGEDGE || mode() === DRV2605.MODE_EXTTRIGLVL) &&
        cause.type === 'inputs' &&
        rising(ctx, 'trig');
      if (pendingGo || trigger) {
        pendingGo = false;
        start(ctx);
        return;
      }
      if (cause.type === 'wake' && cause.tag === `play:${seq}`) step(ctx);
      else if (regs[DRV2605.GO] === 0 && playing) {
        // GO cleared by the Program: stop.
        playing = false;
        plan = [];
        motor(ctx, 0);
      } else if (!playing) motor(ctx, 0);
    },
    report: () => ({ playing, effect, strength, mode: mode(), standby: standby() }),
  };
}
