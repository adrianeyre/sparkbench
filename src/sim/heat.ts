import type { HeatElement, StimulusValue, WarmingLink } from '../model';
import { ROOM_TEMPERATURE, WARMED_STIMULUS, responseResistance, thermostatClosed } from '../model';
import type { DigitalState } from './digital';
import type { MnaSystem } from './mna';
import { OPEN_CONDUCTANCE, SWITCH_ON_RESISTANCE } from './mna';

/** The share of its rated temperature rise at which a filament has its whole, hot resistance. */
const FILAMENT_HOT_RISE = 0.2;

/**
 * Heat (ADR-0069): heating elements, lamp filaments and the thermostats that
 * follow them.
 *
 * A resistor with `heat` has one lumped temperature (an inrush-limiting
 * thermistor's resistance follows it, #274). Over each accepted time
 * step its power P is averaged (trapezoidal, from the solutions at both ends)
 * and the temperature moves exactly as the first-order model
 * τ · dT/dt = T_room + P · R_th − T says over that step, so the result does
 * not depend on the step size or the Time scale, only on simulated time.
 *
 * A tungsten filament with a cold resistance (#273) starts the Run cold, at
 * that resistance, and after each step its resistance follows its temperature
 * in a straight line up to its hot resistance at its rated temperature, so a
 * cold lamp draws a surge (its inrush) that falls away as it lights.
 *
 * A thermostat's contacts follow the heating element wired in series with
 * it: one whose Node it shares, preferring a Node nothing else touches. With
 * no heating element there, it follows its temperature Stimulus (the air
 * around it). The contacts change at the first accepted point past the
 * switching temperature, like a relay's (ADR-0041).
 *
 * A heat part warms the temperature Stimulus of Components near it (#288,
 * `warming.ts` in the model): each reads its own Stimulus (the air) plus its
 * share of the heat part's rise, or, near a Peltier module's cold face, less.
 * The new temperature reaches it as a Stimulus change each time it has moved
 * by `WARMED_STEP`.
 */

/** A warmed Component's temperature is passed on once it has moved this far (°C). */
export const WARMED_STEP = 0.25;

interface Warmed {
  link: WarmingLink;
  readonly heated: Heated | undefined;
  /** The temperature last sent to it. */
  sent: number;
  /** Whether the Peltier's current runs into its + Pin (its near face is cold). */
  forward: boolean;
}

/** A Stimulus change for a warmed Component (structurally the solver's `CircuitChange`). */
export interface WarmedChange {
  readonly type: 'stimulus';
  readonly component: string;
  readonly stimulus: string;
  readonly value: number;
  readonly fromHeat: true;
}

interface Heated {
  readonly index: number;
  readonly component: string | undefined;
  temperature: number;
}

interface Thermostat {
  readonly index: number;
  readonly component: string | undefined;
  readonly sensor: Heated | null;
  /** The Stimulus temperature (°C), used when there is no sensor. */
  air: number;
}

/** A switch change for the transient solver (structurally its `CircuitChange`). */
export interface ContactChange {
  readonly type: 'switch';
  readonly element: string;
  readonly closed: boolean;
}

export class HeatModel {
  readonly #system: MnaSystem;
  readonly #heated: Heated[];
  readonly #thermostats: Thermostat[];
  readonly #warmed: Warmed[];

  constructor(system: MnaSystem) {
    this.#system = system;
    this.#heated = system.compiled.flatMap((c, index) =>
      c.element.kind === 'resistor' && c.element.heat
        ? [{ index, component: c.element.component, temperature: ROOM_TEMPERATURE }]
        : [],
    );
    for (const heated of this.#heated) this.#retune(heated);
    // How many elements touch each Node (leaks to 0 V aside), to find a heating element's own Node.
    const touches = new Map<string, number>();
    for (const element of system.netlist.elements) {
      if (element.id.includes(':leak:') || element.id.startsWith('junction-leak:')) continue;
      for (const node of element.nodes) touches.set(node, (touches.get(node) ?? 0) + 1);
    }
    this.#thermostats = system.compiled.flatMap((c, index) => {
      const element = c.element;
      if (element.kind !== 'switch' || !element.thermostat) return [];
      const candidates = this.#heated
        .filter((h) => {
          const e = system.compiled[h.index]!.element;
          return e.kind === 'resistor' && e.heat?.kind === 'element';
        })
        .map((h) => {
          const nodes = system.compiled[h.index]!.element.nodes;
          const shared = element.nodes.filter((n) => nodes.includes(n));
          const own = shared.some((n) => touches.get(n) === 2);
          return { h, shared: shared.length > 0, own };
        })
        .filter((x) => x.shared)
        .sort((a, b) => Number(b.own) - Number(a.own));
      return [
        {
          index,
          component: element.component,
          sensor: candidates[0]?.h ?? null,
          air: element.thermostat.temperature,
        },
      ];
    });
    this.#warmed = (system.netlist.warming ?? []).map((link) => {
      const index = system.byId.get(link.element);
      return {
        link,
        heated: this.#heated.find((h) => h.index === index),
        sent: link.air,
        forward: true,
      };
    });
  }

  /** The temperature a warmed Component reads now (°C). */
  #warmedTemperature(w: Warmed): number {
    const rise = (w.heated?.temperature ?? ROOM_TEMPERATURE) - ROOM_TEMPERATURE;
    const share = w.link.pump && w.forward ? w.link.pump.coolShare : w.link.share;
    return w.link.air + share * rise;
  }

  get empty(): boolean {
    return this.#heated.length === 0 && this.#thermostats.length === 0 && this.#warmed.length === 0;
  }

  /** Moves every temperature from `t0` to `t1`, with the solutions at both ends of the step. */
  advance(t0: number, x0: Float64Array, t1: number, x1: Float64Array): void {
    const h = t1 - t0;
    if (!(h > 0)) return;
    for (const heated of this.#heated) {
      const heat = this.#heat(heated);
      if (!heat) continue;
      const power = (this.#power(heated, x0) + this.#power(heated, x1)) / 2;
      const target = ROOM_TEMPERATURE + power * heat.thermalResistance;
      heated.temperature =
        target + (heated.temperature - target) * Math.exp(-h / Math.max(heat.timeConstant, 1e-9));
      this.#retune(heated);
      // An inrush thermistor (#274): its resistance follows its own temperature.
      if (heat.ntc) {
        const state = this.#system.states[heated.index]!;
        const element = state.element;
        if (element.kind === 'resistor')
          state.element = {
            ...element,
            resistance: responseResistance({ type: 'beta', ...heat.ntc }, heated.temperature),
          };
      }
      this.#follow(heated, heat);
    }
    for (const w of this.#warmed) {
      const pump = w.link.pump;
      if (!pump) continue;
      const v = this.#nodeVoltage(pump.plus, x1) - this.#nodeVoltage(pump.minus, x1);
      if (Math.abs(v) > 0.05) w.forward = v > 0;
    }
  }

  #nodeVoltage(node: string, x: Float64Array): number {
    const index = this.#system.nodeIndex.get(node);
    return index === undefined || index < 0 ? 0 : (x[index] ?? 0);
  }

  /** Stimulus changes for warmed Components whose temperature has moved on. */
  warmedChanges(): WarmedChange[] {
    const out: WarmedChange[] = [];
    for (const w of this.#warmed) {
      const t = this.#warmedTemperature(w);
      if (Math.abs(t - w.sent) < WARMED_STEP) continue;
      w.sent = t;
      out.push({
        type: 'stimulus',
        component: w.link.component,
        stimulus: WARMED_STIMULUS,
        value: Math.round(t * 100) / 100,
        fromHeat: true,
      });
    }
    return out;
  }

  /** A filament's resistance at its temperature now (#273): cold to hot in a straight line. */
  #retune(heated: Heated): void {
    const state = this.#system.states[heated.index]!;
    const element = state.element;
    if (element.kind !== 'resistor' || !element.heat) return;
    const { coldResistance: cold, hotResistance: hot, ratedRise } = element.heat;
    if (cold === undefined || hot === undefined) return;
    const rise = Math.max(0, heated.temperature - ROOM_TEMPERATURE) / Math.max(ratedRise, 1e-9);
    const resistance = Math.max(cold, cold + (hot - cold) * rise);
    if (resistance !== element.resistance) state.element = { ...element, resistance };
  }

  /**
   * A filament's resistance follows its temperature (#291): from its cold
   * fraction at room temperature up to its whole (hot) resistance once it has
   * risen a fifth of the way to its rated temperature, so a lamp switched on
   * draws a brief inrush, while a dimmed lamp's filament, still glowing, keeps
   * the resistance it always had (#194).
   */
  #follow(heated: Heated, heat: HeatElement): void {
    const cold = heat.cold;
    const state = this.#system.states[heated.index]!;
    if (!cold || state.element.kind !== 'resistor') return;
    const rise = (heated.temperature - ROOM_TEMPERATURE) / Math.max(heat.ratedRise, 1e-9);
    const f = Math.min(1, Math.max(0, rise / FILAMENT_HOT_RISE));
    const resistance = cold.hot * (cold.ratio + (1 - cold.ratio) * f);
    if (resistance !== state.element.resistance) state.element = { ...state.element, resistance };
  }

  /** Thermostat contacts that should move now. Updates the solver's switch positions' targets only. */
  changes(): ContactChange[] {
    const out: ContactChange[] = [];
    for (const t of this.#thermostats) {
      const state = this.#system.states[t.index]!;
      const element = state.element;
      if (element.kind !== 'switch' || !element.thermostat) continue;
      const closed = thermostatClosed(element.thermostat, this.#sensed(t), state.closed);
      if (closed !== state.closed) out.push({ type: 'switch', element: element.id, closed });
    }
    return out;
  }

  /** A Stimulus changed: a thermostat with no heating element reads the new air temperature. */
  stimulus(component: string, name: string, value: StimulusValue): void {
    // A warmed Component's own temperature (the air around it) moved.
    for (const w of this.#warmed) {
      if (w.link.component !== component || name !== WARMED_STIMULUS || typeof value !== 'number')
        continue;
      w.link = { ...w.link, air: value };
      w.sent = this.#warmedTemperature(w);
    }
    for (const t of this.#thermostats) {
      const element = this.#system.states[t.index]!.element;
      if (t.component !== component || element.kind !== 'switch') continue;
      if (element.thermostat?.stimulus === name && typeof value === 'number') t.air = value;
    }
  }

  /**
   * Each heated Component's `temperature` (°C) and `glow` (0–1: its rise over
   * the rise at its rated power), and each thermostat's `closed` and `sensed`
   * temperature, by Component id.
   */
  report(): Record<string, DigitalState> {
    const out: Record<string, Record<string, number | boolean>> = {};
    for (const heated of this.#heated) {
      const heat = this.#heat(heated);
      if (!heat || heated.component === undefined) continue;
      const rise = heated.temperature - ROOM_TEMPERATURE;
      out[heated.component] = {
        ...out[heated.component],
        temperature: heated.temperature,
        glow: Math.min(1, Math.max(0, rise / Math.max(heat.ratedRise, 1e-9))),
      };
    }
    for (const w of this.#warmed) {
      out[w.link.component] = { ...out[w.link.component], warmedTo: this.#warmedTemperature(w) };
    }
    for (const t of this.#thermostats) {
      if (t.component === undefined) continue;
      out[t.component] = {
        ...out[t.component],
        closed: this.#system.states[t.index]!.closed,
        sensed: this.#sensed(t),
      };
    }
    return out;
  }

  #sensed(t: Thermostat): number {
    return t.sensor ? t.sensor.temperature : t.air;
  }

  #heat(heated: Heated): HeatElement | undefined {
    const element = this.#system.states[heated.index]!.element;
    return element.kind === 'resistor' ? element.heat : undefined;
  }

  /** Power in a heated resistor for solution `x` (W), as its stamp conducts it. */
  #power(heated: Heated, x: Float64Array): number {
    const c = this.#system.compiled[heated.index]!;
    const state = this.#system.states[heated.index]!;
    if (state.element.kind !== 'resistor') return 0;
    const v = (c.a >= 0 ? x[c.a]! : 0) - (c.b >= 0 ? x[c.b]! : 0);
    const g =
      state.damage === 'open'
        ? OPEN_CONDUCTANCE
        : state.damage === 'short'
          ? 1 / SWITCH_ON_RESISTANCE
          : 1 / state.element.resistance;
    return v * v * g;
  }
}
