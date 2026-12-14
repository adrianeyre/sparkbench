import type { LogicCause, LogicContext, LogicModel } from './logic';

/**
 * Analogue and power chips (#276) and the Li-ion charger module (#246): the
 * parts of their behaviour the solver's primitives can't hold, each a digital
 * block's logic (ADR-0005, ADR-0014). The analogue side (references, error
 * amplifiers, pass transistors, current mirrors, timing currents) is ordinary
 * primitives in each definition; these blocks only decide.
 *
 * - `thermalLimit`: a linear regulator's die temperature, from the power its
 *   pass transistor turns into heat, and its thermal shutdown.
 * - `barGraph`: the LM3914's ten comparators deciding which LED outputs sink
 *   current, as a bar or a dot.
 * - `toneDecoder`: the NE567's RC oscillator and its lock detector.
 * - `bridgeVco`: the CD4046's and XR2206's VCO, which charges the timing
 *   capacitor from one end and then the other.
 * - `phaseComparator`: the CD4046's XOR and edge-triggered phase comparators.
 * - `liIonCharger`: the TP4056's charge states and LEDs, and the DW01-style
 *   protection of the cell on the module's OUT terminals.
 */

/** Room temperature (°C) a die starts at and cools to. */
export const AMBIENT_C = 25;

const changed = (ctx: LogicContext, input: string) =>
  ctx.inputs[input] !== undefined && ctx.inputs[input] !== ctx.previous[input];
const rose = (ctx: LogicContext, input: string) =>
  ctx.inputs[input] === true && ctx.previous[input] === false;

/**
 * A regulator's die temperature. Every `poll` s it reads the pass transistor's
 * power, (V_in − V_out) × I with I from the sense resistor (`rs` Ω, between
 * the inputs `sa` and `sb`), and moves
 * the temperature exactly as τ·dT/dt = T_ambient + P·R_th − T says (the update
 * ADR-0069 uses for heat), so it doesn't depend on the step size. At `trip` °C
 * it shuts the regulator down by pulling its reference to the reference Pin
 * (`kill` output: driven low, or high when `killHigh` is 1, for a negative
 * regulator), and lets go once the die has cooled to `reset` °C.
 */
export function thermalLimit(params: Readonly<Record<string, number>>): LogicModel {
  const rs = params.rs ?? 0.3;
  const rth = params.rth ?? 50;
  const tau = params.tau ?? 20;
  const trip = params.trip ?? 150;
  const reset = params.reset ?? 130;
  const poll = params.poll ?? 0.02;
  const killHigh = (params.killHigh ?? 0) !== 0;
  let temperature = AMBIENT_C;
  let shutdown = false;
  let last: number | null = null;
  let power = 0;

  const drive = (ctx: LogicContext) => {
    if (shutdown) ctx.drive('kill', killHigh);
    else ctx.set('kill', 'float');
  };
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        last = ctx.time;
        drive(ctx);
        ctx.wake(ctx.time + poll, 'poll');
        return;
      }
      if (cause.type !== 'wake' || last === null) return;
      const h = ctx.time - last;
      last = ctx.time;
      const vin = ctx.voltage('in');
      const vout = ctx.voltage('out');
      const current = Math.abs(ctx.voltage('sa') - ctx.voltage('sb')) / rs;
      power = Math.abs(vin - vout) * current;
      const target = AMBIENT_C + power * rth;
      temperature = target + (temperature - target) * Math.exp(-h / tau);
      if (!shutdown && temperature >= trip) {
        shutdown = true;
        drive(ctx);
      } else if (shutdown && temperature <= reset) {
        shutdown = false;
        drive(ctx);
      }
      ctx.wake(ctx.time + poll, 'poll');
    },
    report: () => ({ temperature, shutdown, power }),
  };
}

/** How many LED outputs the LM3914 has. */
export const BAR_GRAPH_STEPS = 10;

/**
 * The LM3914: comparator k is true while SIG is above the k-th tap of the
 * divider from RLO to RHI. In bar mode (MODE high) every output up to the
 * highest true comparator sinks current; in dot mode (MODE low or open) only
 * that one does. An output that sinks closes the switch under its current
 * mirror, so the LED current is set by the reference, not by the LED.
 */
export function barGraph(): LogicModel {
  let level = 0;
  let bar = false;
  return {
    update(ctx) {
      bar = ctx.inputs.mode ?? false;
      level = 0;
      for (let k = 1; k <= BAR_GRAPH_STEPS; k += 1) if (ctx.inputs[`s${k}`]) level = k;
      for (let k = 1; k <= BAR_GRAPH_STEPS; k += 1) {
        const on = bar ? k <= level : k === level;
        // Open drain: 'low' closes the output's switch.
        ctx.drive(`o${k}`, !on);
      }
    },
    report: () => ({ level, bar }),
  };
}

/**
 * The NE567 tone decoder. Its oscillator is a push-pull output (pin 5, R1 to
 * the timing capacitor on pin 6) that turns over when pin 6 crosses the upper
 * (`ch`) or lower (`cl`) threshold, so it runs at f0 ≈ 1/(1.1·R1·C1). The
 * input counts a cycle each time it swings above (`hi`) and then below (`lo`)
 * its bias by more than about 20 mV. A cycle whose period is within
 * ±`bandwidth`/2 of the oscillator's is in band; after `cycles` in-band
 * cycles in a row OUT (open collector) sinks, and it lets go once no in-band
 * cycle has come for `hold` oscillator periods.
 */
export function toneDecoder(params: Readonly<Record<string, number>>): LogicModel {
  const bandwidth = params.bandwidth ?? 0.14;
  const cycles = params.cycles ?? 4;
  const hold = params.hold ?? 4;
  let oscHigh = true;
  let oscRise: number | null = null;
  let oscPeriod = 0;
  let armed = false;
  let inRise: number | null = null;
  let good = 0;
  let lastGood = -Infinity;
  let locked = false;
  let inputHz = 0;

  const oscillate = (ctx: LogicContext, high: boolean) => {
    oscHigh = high;
    ctx.drive('osc', high);
    if (high) {
      if (oscRise !== null) oscPeriod = ctx.time - oscRise;
      oscRise = ctx.time;
    }
  };
  const lock = (ctx: LogicContext, on: boolean) => {
    locked = on;
    // Open collector: 'low' sinks.
    ctx.drive('out', !on);
  };
  return {
    update(ctx, cause: LogicCause) {
      if (cause.type === 'power') {
        oscRise = null;
        oscPeriod = 0;
        good = 0;
        inRise = null;
        oscillate(ctx, true);
        lock(ctx, false);
        return;
      }
      if (cause.type === 'wake') {
        if (locked && ctx.time - lastGood > hold * oscPeriod) {
          good = 0;
          lock(ctx, false);
        } else if (locked) ctx.wake(ctx.time + hold * oscPeriod, 'hold');
        return;
      }
      if (cause.type !== 'inputs') return;
      if (rose(ctx, 'ch') && oscHigh) oscillate(ctx, false);
      else if (rose(ctx, 'cl') && !oscHigh) oscillate(ctx, true);
      if (rose(ctx, 'lo')) armed = true;
      if (rose(ctx, 'hi') && armed) {
        armed = false;
        if (inRise !== null) {
          const period = ctx.time - inRise;
          inputHz = period > 0 ? 1 / period : 0;
          if (oscPeriod > 0 && Math.abs(period / oscPeriod - 1) <= bandwidth / 2) {
            good += 1;
            lastGood = ctx.time;
            if (!locked && good >= cycles) {
              lock(ctx, true);
              ctx.wake(ctx.time + hold * oscPeriod, 'hold');
            }
          } else {
            good = 0;
            if (locked) lock(ctx, false);
          }
        }
        inRise = ctx.time;
      }
    },
    report: () => ({
      locked,
      frequency: oscPeriod > 0 ? 1 / oscPeriod : 0,
      inputFrequency: inputHz,
    }),
  };
}

/**
 * A bridge VCO (CD4046, XR2206). The timing capacitor sits between pins A and
 * B, each fed with the same timing current. In half A the block grounds B
 * (open drain `db`) and A charges until it crosses the threshold (`a`); then
 * it grounds A and lets B charge from minus the threshold up, and so on. Each
 * half takes 2·V_th·C/I, so f = I / (4·V_th·C). `out` is high in half A.
 *
 * `inh` high (CD4046 INHIBIT) stops it with both ends grounded. With `fsk` 1
 * (XR2206) the FSK input picks which timing resistor feeds the current: high
 * (or open) grounds the follower of the second one (`s2`), low the first
 * (`s1`).
 */
export function bridgeVco(params: Readonly<Record<string, number>>): LogicModel {
  const fsk = (params.fsk ?? 0) !== 0;
  let halfA = true;
  let lastRise: number | null = null;
  let period = 0;
  let inhibited = false;

  const set = (ctx: LogicContext, a: boolean) => {
    halfA = a;
    ctx.drive('da', a);
    ctx.drive('db', !a);
    ctx.drive('out', a);
    if (a) {
      if (lastRise !== null) period = ctx.time - lastRise;
      lastRise = ctx.time;
    }
  };
  const keying = (ctx: LogicContext) => {
    if (!fsk) return;
    const first = ctx.inputs.fsk ?? true;
    ctx.drive('s1', first);
    ctx.drive('s2', !first);
  };
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        lastRise = null;
        period = 0;
        keying(ctx);
        set(ctx, true);
        return;
      }
      if (cause.type !== 'inputs') return;
      if (changed(ctx, 'fsk')) keying(ctx);
      const inhibit = ctx.inputs.inh ?? false;
      if (inhibit !== inhibited) {
        inhibited = inhibit;
        if (inhibit) {
          ctx.drive('da', false);
          ctx.drive('db', false);
          ctx.drive('out', false);
          lastRise = null;
          period = 0;
        } else set(ctx, true);
        return;
      }
      if (inhibited) return;
      if (halfA && rose(ctx, 'a')) set(ctx, false);
      else if (!halfA && rose(ctx, 'b')) set(ctx, true);
    },
    report: () => ({ frequency: period > 0 ? 1 / period : 0 }),
  };
}

/**
 * The CD4046's phase comparators. PC1 is SIG IN XOR COMP IN. PC2 is
 * edge-triggered: a rising SIG edge first pulls it high, a rising COMP edge
 * first pulls it low, and the other's edge then lets it float again, so it
 * only corrects the VCO while the two are out of step. PCP (phase pulses) is
 * high while PC2 floats: in lock.
 */
export function phaseComparator(): LogicModel {
  let state: -1 | 0 | 1 = 0;
  const pc2 = (ctx: LogicContext) => {
    if (state === 0) ctx.set('pc2', 'float');
    else ctx.drive('pc2', state > 0);
    ctx.drive('pcp', state === 0);
  };
  return {
    update(ctx, cause) {
      const sig = ctx.inputs.sig ?? false;
      const comp = ctx.inputs.comp ?? false;
      ctx.drive('pc1', sig !== comp);
      if (cause.type === 'power') {
        state = 0;
        pc2(ctx);
        return;
      }
      if (cause.type !== 'inputs') return;
      if (rose(ctx, 'sig')) state = state < 0 ? 0 : 1;
      if (rose(ctx, 'comp')) state = state > 0 ? 0 : -1;
      pc2(ctx);
    },
    report: () => ({ pc2: state }),
  };
}

/** The TP4056's charge thresholds (V) and how often its control looks (s). */
export const CHARGER = {
  full: 4.2,
  /** Charging ends once the cell is above this and the current has fallen to a tenth. */
  terminate: 4.1,
  /** It starts again when a charged cell falls below this. */
  recharge: 4.05,
  /** Input below this (or not above the cell) is no input: it doesn't charge. */
  minInput: 4,
  /** The protection opens the OUT terminals below this, and above `overCharge`. */
  overDischarge: 2.5,
  /** And closes them again above this. */
  release: 3,
  overCharge: 4.3,
  poll: 0.05,
} as const;

/**
 * The TP4056 charger's control and the cell's protection. Every 50 ms it reads
 * the input, the cell and the charge current (through the sense resistor,
 * `rs` Ω). It charges while there is input; once the cell is near full and the
 * current has fallen to a tenth of the set current (`iset` A) it stops (the
 * reference is pulled down by `kill`) until the cell falls back. CHRG (red)
 * sinks while charging and STDBY (blue) once charged; with no input neither
 * does. The protection (`prot`, the switch between B− and OUT−) opens when
 * the cell is over-discharged or over-charged.
 */
export function liIonCharger(params: Readonly<Record<string, number>>): LogicModel {
  const rs = params.rs ?? 0.68;
  const iset = params.iset ?? 1;
  let charging = false;
  let done = false;
  let connected = true;
  let current = 0;

  const look = (ctx: LogicContext) => {
    const vin = ctx.voltage('inp');
    const vbat = ctx.voltage('bat');
    current = Math.max(ctx.voltage('sa') - ctx.voltage('sb'), 0) / rs;
    if (connected && (vbat < CHARGER.overDischarge || vbat > CHARGER.overCharge)) connected = false;
    else if (!connected && vbat > CHARGER.release && vbat <= CHARGER.overCharge) connected = true;
    const input = vin >= CHARGER.minInput && vin > vbat + 0.1;
    if (!input) {
      charging = false;
      done = false;
    } else if (done) {
      if (vbat < CHARGER.recharge) done = false;
    } else if (charging && vbat >= CHARGER.terminate && current < iset / 10) {
      done = true;
    }
    charging = input && !done;
    // Open drain: 'low' sinks (LED on, protection switch closed).
    ctx.drive('chrg', !charging);
    ctx.drive('stdby', !(input && done));
    ctx.drive('prot', !connected);
    if (charging) ctx.set('kill', 'float');
    else ctx.drive('kill', false);
    ctx.wake(ctx.time + CHARGER.poll, 'poll');
  };
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        charging = false;
        done = false;
        connected = true;
        look(ctx);
      } else if (cause.type === 'wake') look(ctx);
    },
    report: () => ({ charging, charged: done, connected, current }),
  };
}
