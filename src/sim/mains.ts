import type {
  ElectricalNetlist,
  MainsInfo,
  MainsOutput,
  ProtectionInfo,
  StimulusValue,
} from '../model';
import type { Fault } from './faults';
import type { ElementValues, SolutionValues } from './results';
import type { CircuitChange } from './transient';

/**
 * Household wiring during a Run (#192-#196, #202, ADR-0067). Mains is a real
 * 50 or 60 Hz sine, so moment-by-moment values swing through zero 100 times a
 * second. Everything a person reads or a protective device reacts to is
 * worked out over each whole mains cycle instead:
 *
 * - RMS voltage and current, and average power, of every element (Explain
 *   mode, RMS-rated Components such as a lamp or an extension lead);
 * - fuses and MCBs, which heat up while their RMS current is above their
 *   rating and trip once hot enough (sooner the higher the current, at once
 *   for an MCB at 5× its rating, never at or below the rating);
 * - RCDs, which trip when the live and neutral currents differ by their
 *   threshold (30 mA) or more;
 * - exposed metal at a dangerous voltage, or carrying earth fault current that
 *   nothing cuts off: a shock Fault;
 * - electricity meters, which count energy in kWh as simulated time passes.
 *
 * Like damage, all of this belongs to the Run (ADR-0016): Reset starts afresh.
 */

/** A circuit with no sine source is watched over windows of this length (s). */
export const DC_WINDOW = 0.02;
/** RMS voltage on exposed metal that could give a dangerous shock (V). */
export const SHOCK_VOLTAGE = 50;
/** RMS earth fault current that should have tripped something (A). */
export const EARTH_FAULT_CURRENT = 0.03;
/** How long a danger lasts before it is a shock Fault (s): longer than any protective device takes. */
export const SHOCK_TIME = 0.4;
/** Heat (in rating-multiples squared × seconds) that trips each device; see `MainsMonitor`. */
export const TRIP_HEAT = { mcb: 20, fuse: 2 } as const;
/** An MCB trips magnetically, within a cycle, at this multiple of its rating. */
export const MCB_INSTANT = 5;
/** Joules in a kilowatt-hour. */
export const JOULES_PER_KWH = 3.6e6;

/** A Fault raised by household wiring: a trip, a blown fuse or a shock. */
export type MainsFault = Fault & { readonly kind: 'tripped' | 'fuseBlown' | 'shock' };

/** Values over the last whole cycle: RMS voltage and current, average power. */
export type CycleValues = Readonly<Record<string, ElementValues>>;

interface Accumulator {
  v2: number;
  i2: number;
  p: number;
}

interface ProtectionState {
  readonly info: ProtectionInfo;
  heat: number;
  tripped: boolean;
  /** The reset Stimulus was held at the last change (a press is a rising edge). */
  resetHeld: boolean;
  /** Last cycle's RMS current: through the device, or the residual for an RCD. */
  current: number;
}

export interface MainsStep {
  /** Switch changes to apply now (devices tripping). */
  readonly changes: readonly CircuitChange[];
  /** Values over the cycle that just ended, when one did. */
  readonly cycle?: CycleValues;
  /** True when the household Faults changed. */
  readonly faultsChanged: boolean;
}

export class MainsMonitor {
  readonly #info: MainsInfo;
  #period: number;
  #cycleStart = 0;
  #lastTime = 0;
  #elements: Record<string, Accumulator> = {};
  #residual: number[] = [];
  #metal: number[] = [];
  #bonds: number[] = [];
  #lastCycle: CycleValues | null = null;
  readonly #protections: ProtectionState[];
  readonly #danger: number[];
  readonly #energy: number[];
  readonly #faults = new Map<string, MainsFault>();
  /** Lamps and fans; a lamp's bulb may change during the Run (#291). */
  #outputs: MainsOutput[];
  /** Each bulb's warmth (0–1) and its light over the last cycle (#291), by output index. */
  #warm: number[];
  #levels: number[];

  constructor(netlist: ElectricalNetlist) {
    this.#info = netlist.mains ?? {
      protections: [],
      exposedMetal: [],
      meters: [],
      outputs: [],
    };
    this.#period = cyclePeriod(netlist);
    this.#protections = this.#info.protections.map((info) => ({
      info,
      heat: 0,
      tripped: false,
      resetHeld: false,
      current: 0,
    }));
    this.#danger = this.#info.exposedMetal.map(() => 0);
    this.#energy = this.#info.meters.map(() => 0);
    this.#outputs = [...this.#info.outputs];
    this.#warm = this.#outputs.map(() => 0);
    this.#levels = this.#outputs.map(() => 0);
    this.#resetCycle();
  }

  /**
   * A Setting changed a Component's lamp (its bulb type, #291): its light
   * follows the new bulb from now on. Its warmth carries over.
   */
  setOutputs(component: string, outputs: readonly MainsOutput[]): void {
    for (const output of outputs) {
      const i = this.#outputs.findIndex(
        (o) => o.component === component && o.element === output.element,
      );
      if (i >= 0) this.#outputs[i] = output;
    }
  }

  /** The length of one mains cycle (s). */
  get period(): number {
    return this.#period;
  }

  /** The supply's frequency changed during the Run (a Setting): watch whole cycles of the new one. */
  setPeriod(netlist: ElectricalNetlist): void {
    this.#period = cyclePeriod(netlist);
  }

  get faults(): readonly MainsFault[] {
    return [...this.#faults.values()];
  }

  /** Values over the last whole cycle, or null before the first one ends. */
  get lastCycle(): CycleValues | null {
    return this.#lastCycle;
  }

  /** A fuse in the Component has blown (it stays blown until Reset). */
  isBlown(component: string): boolean {
    return this.#protections.some(
      (p) => p.info.component === component && p.info.type === 'fuse' && p.tripped,
    );
  }

  /**
   * One accepted solver step ending at `time`. Integrates every watched value
   * over the step, splitting it at a cycle boundary, and at the end of each
   * cycle checks the protective devices and exposed metal.
   */
  step(values: SolutionValues, time: number): MainsStep {
    const changes: CircuitChange[] = [];
    let cycle: CycleValues | undefined;
    let faultsChanged = false;
    let from = this.#lastTime;
    if (time <= from) return { changes, faultsChanged };
    this.#meter(values, time - from);
    while (time >= this.#cycleStart + this.#period - 1e-12) {
      const boundary = this.#cycleStart + this.#period;
      this.#add(values, Math.max(0, boundary - from));
      from = boundary;
      cycle = this.#endCycle(boundary, changes);
      faultsChanged = this.#lastChange || faultsChanged;
    }
    this.#add(values, time - from);
    this.#lastTime = time;
    return cycle ? { changes, cycle, faultsChanged } : { changes, faultsChanged };
  }

  /**
   * A Stimulus changed. A press of a device's reset puts it back on (a fuse
   * can't be reset: it has blown). Returns the switch changes to apply.
   */
  stimulus(component: string, name: string, value: StimulusValue): CircuitChange[] {
    const changes: CircuitChange[] = [];
    const pressed = value === true || (typeof value === 'number' && value !== 0);
    for (const p of this.#protections) {
      if (p.info.component !== component || p.info.reset !== name) continue;
      const press = pressed && !p.resetHeld;
      p.resetHeld = pressed;
      if (!press || !p.tripped || p.info.type === 'fuse') continue;
      p.tripped = false;
      p.heat = 0;
      this.#faults.delete(faultId(p.info));
      for (const element of p.info.opens) changes.push({ type: 'switch', element, closed: true });
    }
    return changes;
  }

  /** Switch changes that hold every tripped device open (after a Setting replaced its elements). */
  heldOpen(): CircuitChange[] {
    return this.#protections.flatMap((p) =>
      p.tripped
        ? p.info.opens.map((element): CircuitChange => ({ type: 'switch', element, closed: false }))
        : [],
    );
  }

  /** What each household Component shows: a meter's kWh, a device's trip, a lamp's or fan's power and level (0–1). */
  report(): Readonly<Record<string, Readonly<Record<string, number | boolean>>>> {
    const out: Record<string, Record<string, number | boolean>> = {};
    const entry = (component: string) => (out[component] ??= {});
    this.#info.meters.forEach((meter, i) => {
      entry(meter.component).kWh = this.#energy[i]! / JOULES_PER_KWH;
    });
    for (const p of this.#protections)
      entry(p.info.component)[`tripped:${p.info.id.split(':').pop()}`] = p.tripped;
    this.#outputs.forEach((output, i) => {
      const power = Math.abs(this.#lastCycle?.[output.element]?.power ?? 0);
      const e = entry(output.component);
      e.power = power;
      e.level = output.bulb
        ? this.#levels[i]!
        : output.fullPower > 0
          ? Math.min(1, power / output.fullPower)
          : 0;
    });
    return out;
  }

  /** Energy counted by a meter so far (kWh). */
  kWh(component: string): number {
    const i = this.#info.meters.findIndex((m) => m.component === component);
    return i < 0 ? 0 : this.#energy[i]! / JOULES_PER_KWH;
  }

  // ---- internals ---------------------------------------------------------

  #lastChange = false;

  #resetCycle(): void {
    this.#elements = {};
    this.#residual = this.#protections.map(() => 0);
    this.#metal = this.#info.exposedMetal.map(() => 0);
    this.#bonds = this.#info.exposedMetal.map(() => 0);
  }

  /** Energy through each meter: ∫ v · i dt over the step. */
  #meter(values: SolutionValues, dt: number): void {
    this.#info.meters.forEach((meter, i) => {
      const v =
        (values.nodeVoltages[meter.nodes[0]] ?? 0) - (values.nodeVoltages[meter.nodes[1]] ?? 0);
      const current = values.elements[meter.sense]?.current ?? 0;
      this.#energy[i]! += v * current * dt;
    });
  }

  /** Adds `dt` seconds of these values to the cycle's integrals. */
  #add(values: SolutionValues, dt: number): void {
    if (dt <= 0) return;
    for (const id in values.elements) {
      const e = values.elements[id]!;
      const a = (this.#elements[id] ??= { v2: 0, i2: 0, p: 0 });
      a.v2 += e.voltage * e.voltage * dt;
      a.i2 += e.current * e.current * dt;
      a.p += e.power * dt;
    }
    this.#protections.forEach((p, i) => {
      if (p.info.type !== 'rcd') return;
      const sum =
        (values.elements[p.info.sense[0]]?.current ?? 0) +
        (values.elements[p.info.sense[1]]?.current ?? 0);
      this.#residual[i]! += sum * sum * dt;
    });
    this.#info.exposedMetal.forEach((metal, i) => {
      const v = values.nodeVoltages[metal.node] ?? 0;
      this.#metal[i]! += v * v * dt;
      const bond = metal.bond === undefined ? 0 : (values.elements[metal.bond]?.current ?? 0);
      this.#bonds[i]! += bond * bond * dt;
    });
  }

  #endCycle(time: number, changes: CircuitChange[]): CycleValues {
    const t = this.#period;
    const rms = (x: number) => Math.sqrt(Math.max(0, x) / t);
    const cycle: Record<string, ElementValues> = {};
    for (const [id, a] of Object.entries(this.#elements))
      cycle[id] = { voltage: rms(a.v2), current: rms(a.i2), power: a.p / t };
    this.#lastCycle = cycle;
    this.#bulbs(cycle, t);
    const before = this.#signature();

    this.#protections.forEach((p, i) => {
      if (p.tripped) return;
      const info = p.info;
      if (info.type === 'rcd') {
        p.current = rms(this.#residual[i]!);
        if (p.current >= info.threshold) this.#trip(p, time, changes);
        return;
      }
      p.current = cycle[info.sense]?.current ?? 0;
      const ratio = info.rating > 0 ? p.current / info.rating : 0;
      if (ratio > 1) p.heat += (ratio * ratio - 1) * t;
      else p.heat = Math.max(0, p.heat - (1 - ratio * ratio) * t);
      const instant = info.type === 'mcb' && ratio >= MCB_INSTANT;
      if (instant || p.heat >= TRIP_HEAT[info.type]) this.#trip(p, time, changes);
    });

    this.#info.exposedMetal.forEach((metal, i) => {
      const voltage = rms(this.#metal[i]!);
      const current = rms(this.#bonds[i]!);
      const live = voltage > SHOCK_VOLTAGE;
      const earthFault = !live && current >= EARTH_FAULT_CURRENT;
      this.#danger[i] = live || earthFault ? this.#danger[i]! + t : 0;
      const id = `shock:${metal.component}`;
      if (this.#danger[i]! >= SHOCK_TIME - 1e-9) {
        this.#faults.set(id, {
          id,
          kind: 'shock',
          severity: 'error',
          components: [metal.component],
          definitionId: metal.definitionId,
          time,
          values: { voltage, current, earthed: earthFault },
        });
      } else if (this.#danger[i] === 0) this.#faults.delete(id);
    });

    this.#lastChange = before !== this.#signature();
    this.#cycleStart = time;
    this.#resetCycle();
    return cycle;
  }

  /**
   * Each lamp's light over the cycle that just ended (#291). A filament bulb's
   * follows its power, through its warm-up; a CFL's or an LED's driver holds
   * it steady while the voltage is high enough, and it goes out below that
   * (it can't be dimmed). A CFL starts at about half and warms up over a
   * minute or so; it cools again while off.
   */
  #bulbs(cycle: CycleValues, t: number): void {
    this.#outputs.forEach((output, i) => {
      const bulb = output.bulb;
      if (!bulb) return;
      const values = cycle[output.element];
      const power = Math.abs(values?.power ?? 0);
      const volts = values?.voltage ?? 0;
      const decay = bulb.warmUp > 0 ? Math.exp(-t / bulb.warmUp) : 0;
      const warm = this.#warm[i]!;
      if (bulb.regulated) {
        const lit = volts >= bulb.dropOut;
        this.#warm[i] = lit ? 1 - (1 - warm) * decay : warm * decay;
        this.#levels[i] = lit
          ? Math.min(1, bulb.ratedLevel * (bulb.warmStart + (1 - bulb.warmStart) * this.#warm[i]!))
          : 0;
        return;
      }
      const target = bulb.ratedPower > 0 ? power / bulb.ratedPower : 0;
      this.#warm[i] = target + (warm - target) * decay;
      this.#levels[i] = Math.min(1, Math.max(0, this.#warm[i]! * bulb.ratedLevel));
    });
  }

  #trip(p: ProtectionState, time: number, changes: CircuitChange[]): void {
    p.tripped = true;
    const info = p.info;
    for (const element of info.opens) changes.push({ type: 'switch', element, closed: false });
    const fuse = info.type === 'fuse';
    this.#faults.set(faultId(info), {
      id: faultId(info),
      kind: fuse ? 'fuseBlown' : 'tripped',
      severity: fuse ? 'damage' : 'warning',
      components: [info.component],
      definitionId: info.definitionId,
      time,
      values: {
        current: p.current,
        rating: info.type === 'rcd' ? info.threshold : info.rating,
        device: info.nameKey,
      },
    });
  }

  #signature(): string {
    return [...this.#faults.keys()].sort().join('|');
  }
}

const faultId = (info: ProtectionInfo) =>
  `${info.type === 'fuse' ? 'fuseBlown' : 'tripped'}:${info.id}`;

/** One cycle of the slowest sine source, or `DC_WINDOW` when there is none. */
function cyclePeriod(netlist: ElectricalNetlist): number {
  let slowest = Infinity;
  for (const e of netlist.elements) {
    if (e.kind !== 'voltageSource') continue;
    const f = e.sine?.frequency ?? (e.waveform?.shape === 'sine' ? e.waveform.frequency : 0);
    if (f > 0 && f < slowest) slowest = f;
  }
  return Number.isFinite(slowest) ? 1 / slowest : DC_WINDOW;
}
