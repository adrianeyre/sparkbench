import type {
  ComponentRatingInfo,
  DiodeElement,
  ElectricalElement,
  ElectricalNetlist,
} from '../model';
import { diodeThermalVoltage, MIN_RESISTANCE } from './mna';
import type { ElementValues, SolutionValues } from './results';

/**
 * Fault detection during a Run (PRD SIM-7, §6.4). Each step, every Component's
 * current, voltage and power is compared with its ratings:
 *
 * - 80–100% of a rating gives a warning ("getting hot");
 * - above the rating the Component is damaged for the rest of the Run
 *   (ADR-0016), and its electrical model changes (e.g. a burnt LED goes open).
 *
 * Faults carry plain data (numbers and ids); the UI turns them into translated
 * explanations and suggested fixes.
 */
export type FaultKind =
  | 'overCurrent'
  | 'overVoltage'
  | 'overPower'
  | 'shortCircuit'
  | 'singular'
  | 'couldNotSolve'
  /** An MCB or RCD has tripped (#196): a warning until it is reset. */
  | 'tripped'
  /** A plug or lead fuse has blown (#195): damage until Reset. */
  | 'fuseBlown'
  /** Exposed metal that would give a shock if touched (#196). */
  | 'shock'
  /**
   * A module's motor supply is on while its logic supply is off (#243): a
   * stepper driver can be damaged this way. A warning while it lasts.
   */
  | 'noLogicSupply';

/** `warning`: in the 80–100% band. `damage`: rating exceeded, Component damaged. `error`: the Circuit can't run properly. */
export type FaultSeverity = 'warning' | 'damage' | 'error';

export interface Fault {
  /** Stable while the Fault is active: `${kind}:${component}`. */
  readonly id: string;
  readonly kind: FaultKind;
  readonly severity: FaultSeverity;
  /** The Component(s) involved. */
  readonly components: readonly string[];
  /** Definition id of the first Component, for wording (e.g. 'led'). */
  readonly definitionId?: string;
  /**
   * For a Component rated channel by channel (a display segment, an RGB
   * channel, one diode of a bridge): the primitive id of the channel.
   */
  readonly channel?: string;
  /** The rated element was a diode with a design current: an LED, so it can burn out. */
  readonly led?: boolean;
  /** Simulated time the Fault was raised or last updated. */
  readonly time: number;
  /** Live numbers for the explanation. */
  readonly values: FaultValues;
}

export interface FaultValues {
  readonly current?: number;
  readonly voltage?: number;
  readonly power?: number;
  /** The rating that was approached or exceeded. */
  readonly rating?: number;
  /** For an over-voltage Fault: the part is connected the wrong way round. */
  readonly reverse?: boolean;
  /** Highest source voltage in the Circuit. */
  readonly supplyVoltage?: number;
  /** Suggested series resistor (Ω), from the actual supply voltage. */
  readonly suggestedResistance?: number;
  /** Current the Component is designed for (A). */
  readonly designCurrent?: number;
  /** Floating Nodes, for a singular Circuit. */
  readonly floatingNodes?: readonly string[];
  /** For an over-voltage Fault on a board's I/O Pin (#164): the Pin and the board's Logic voltage. */
  readonly pin?: string;
  readonly logicVoltage?: number;
  /** For a trip or a blown fuse (#195, #196): translation key naming the device. */
  readonly device?: string;
  /** For a shock Fault (#196): the metal is earthed, but nothing cut off the fault current. */
  readonly earthed?: boolean;
}

export const WARNING_FRACTION = 0.8;
/** How far above its rated maximum a module's supply Pin is damaged (#243): its absolute maximum. */
export const SUPPLY_DAMAGE_FRACTION = 1.2;
/** A source delivering more than this into less than SHORT_RESISTANCE is short-circuited. */
export const SHORT_CURRENT = 1;
export const SHORT_RESISTANCE = 1;

const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];

/** The smallest E12 resistor value that is at least `ohms`. */
export function nextE12AtLeast(ohms: number): number {
  if (!(ohms > 0)) return 1;
  let decade = 10 ** Math.floor(Math.log10(ohms));
  for (;;) {
    for (const base of E12) {
      // Round to avoid 3.3 × 100 = 329.99999999999994.
      const value = Number((base * decade).toPrecision(6));
      if (value >= ohms * (1 - 1e-12)) return value;
    }
    decade *= 10;
  }
}

/** A diode's forward voltage at a given current. */
export function forwardVoltageAt(diode: DiodeElement, current: number): number {
  const vt = diodeThermalVoltage(diode.emissionCoefficient);
  return vt * Math.log1p(current / diode.saturationCurrent) + current * diode.seriesResistance;
}

/** One thing that is rated: a whole Component, or one channel of it. */
interface RatedUnit {
  readonly info: ComponentRatingInfo;
  /** `componentId`, or `componentId:primitiveId` for a channel. */
  readonly key: string;
  readonly channel?: string;
  readonly ratedElement?: string;
  /** The channel's own current limit, if it has one. */
  readonly maxCurrent?: number;
  /** Seconds the current is averaged over before it is compared (a fused supply). */
  readonly surgeTime?: number;
  /** Elements damaged together. */
  readonly elements: readonly string[];
}

export interface FaultCheck {
  /** Active Faults after this check. */
  readonly faults: readonly Fault[];
  /** Components newly damaged by this check, with what they become. */
  readonly damaged: readonly {
    readonly component: string;
    readonly elements: readonly string[];
    readonly mode: 'open' | 'short';
    /** A board's I/O Pin damaged with it (#164): the block that reads it then reads unknown. */
    readonly pin?: { readonly block: string; readonly pin: string };
  }[];
  /** True if the active list changed. */
  readonly changed: boolean;
}

/** Tracks Faults over one Run. Create a new one on Reset. */
export class FaultMonitor {
  private readonly netlist: ElectricalNetlist;
  private readonly rated: readonly RatedUnit[];
  private readonly supplyVoltage: number;
  private readonly active = new Map<string, Fault>();
  /** Damaged units (`componentId` or `componentId:channel`). */
  private readonly damagedUnits = new Set<string>();
  /** A fused supply's averaged current and when it was last updated, by unit key. */
  private readonly averaged = new Map<string, { current: number; time: number }>();

  constructor(netlist: ElectricalNetlist) {
    this.netlist = netlist;
    this.rated = (netlist.components ?? []).flatMap((info): RatedUnit[] =>
      info.channels
        ? info.channels.map((c) => ({
            info,
            key: `${info.id}:${c.primitive}`,
            channel: c.primitive,
            ratedElement: c.element,
            ...(c.maxCurrent !== undefined && { maxCurrent: c.maxCurrent }),
            ...(c.surgeTime !== undefined && { surgeTime: c.surgeTime }),
            elements: [c.element],
          }))
        : [
            {
              info,
              key: info.id,
              ...(info.ratedElement !== undefined && { ratedElement: info.ratedElement }),
              elements: netlist.elements.filter((e) => e.component === info.id).map((e) => e.id),
            },
          ],
    );
    this.supplyVoltage = Math.max(
      0,
      ...netlist.elements.flatMap((e) => (e.kind === 'voltageSource' ? [peakVoltage(e)] : [])),
    );
  }

  get faults(): readonly Fault[] {
    return [...this.active.values()];
  }

  /** Whether the Component, or any channel of it, is damaged. */
  isDamaged(component: string): boolean {
    for (const key of this.damagedUnits)
      if (key === component || key.startsWith(`${component}:`)) return true;
    return false;
  }

  /** Reports a solve failure as a Fault. */
  solverFailure(
    kind: 'singular' | 'couldNotSolve',
    components: readonly string[],
    time: number,
    floatingNodes?: readonly string[],
  ): Fault {
    const fault: Fault = {
      id: `${kind}`,
      kind,
      severity: 'error',
      components,
      time,
      values: floatingNodes ? { floatingNodes } : {},
    };
    this.active.set(fault.id, fault);
    return fault;
  }

  /**
   * A fused supply's current averaged over its surge time (an exponential
   * average), so a brief charging spike doesn't count; the step's own current
   * for everything else.
   */
  private surgeAveraged(unit: RatedUnit, current: number, time: number): number {
    if (unit.surgeTime === undefined) return current;
    const last = this.averaged.get(unit.key);
    const dt = last === undefined ? 0 : Math.max(0, time - last.time);
    const weight = last === undefined ? 0 : Math.min(1, dt / unit.surgeTime);
    const averaged = (last?.current ?? 0) + (current - (last?.current ?? 0)) * weight;
    this.averaged.set(unit.key, { current: averaged, time });
    return averaged;
  }

  /**
   * Compares one step's values with every rating. Components rated in RMS
   * (#192) are checked only when a mains cycle has just ended, against that
   * cycle's RMS values (`cycle`); in between their Faults stand.
   */
  check(
    values: SolutionValues,
    time: number,
    cycle?: Readonly<Record<string, ElementValues>>,
  ): FaultCheck {
    const before = this.signature();
    const damaged: {
      component: string;
      elements: readonly string[];
      mode: 'open' | 'short';
      pin?: { block: string; pin: string };
    }[] = [];
    const seen = new Set<string>();

    // A board's I/O Pin above its Logic voltage (#164): damaged for the rest of the Run.
    for (const info of this.netlist.components ?? []) {
      for (const rating of info.pinVoltages ?? []) {
        const key = `${info.id}:${rating.primitive}`;
        if (this.damagedUnits.has(key)) continue;
        const voltage =
          (values.nodeVoltages[rating.node] ?? 0) - (values.nodeVoltages[rating.reference] ?? 0);
        if (!(voltage > rating.limit)) continue;
        const id = `overVoltage:${key}`;
        seen.add(id);
        this.clearUnit(key, id);
        this.active.set(id, {
          id,
          kind: 'overVoltage',
          severity: 'damage',
          components: [info.id],
          definitionId: info.definitionId,
          channel: rating.primitive,
          time,
          values: {
            voltage,
            rating: rating.limit,
            pin: rating.pin,
            logicVoltage: rating.logicVoltage,
            supplyVoltage: this.supplyVoltage,
          },
        });
        this.damagedUnits.add(key);
        damaged.push({
          component: info.id,
          elements: [`${info.id}/${rating.primitive}`],
          mode: 'open',
          pin: { block: rating.block, pin: rating.pin },
        });
      }
    }

    // Supply Pins rated on their own (#243): over-voltage, reversed, or motor power without logic power.
    for (const info of this.netlist.components ?? []) {
      for (const supply of info.supplies ?? []) {
        const key = `${info.id}:${supply.pin}`;
        if (this.damagedUnits.has(key)) continue;
        const at = (node: string) =>
          (values.nodeVoltages[node] ?? 0) - (values.nodeVoltages[supply.reference] ?? 0);
        const v = at(supply.node);
        const reverse = v < 0 && supply.maxReverse !== undefined;
        const ratio = reverse ? -v / supply.maxReverse! : v / supply.max;
        const base = {
          components: [info.id],
          definitionId: info.definitionId,
          channel: supply.pin,
          time,
        };
        // A supply's rating is its working maximum: above it warns, and well above it
        // (past the chip's absolute maximum) damages.
        if (ratio > 1) {
          const severity: FaultSeverity = ratio > SUPPLY_DAMAGE_FRACTION ? 'damage' : 'warning';
          const id = `overVoltage:${key}`;
          seen.add(id);
          this.active.set(id, {
            id,
            kind: 'overVoltage',
            severity,
            ...base,
            values: {
              voltage: Math.abs(v),
              rating: reverse ? supply.maxReverse! : supply.max,
              reverse,
              supplyVoltage: this.supplyVoltage,
            },
          });
          if (severity === 'damage') {
            this.damagedUnits.add(key);
            damaged.push({
              component: info.id,
              elements: this.netlist.elements
                .filter((e) => e.component === info.id)
                .map((e) => e.id),
              mode: 'open',
            });
          }
          continue;
        }
        const needs = supply.needs;
        if (needs && v > needs.above && at(needs.node) < needs.min) {
          const id = `noLogicSupply:${key}`;
          seen.add(id);
          this.active.set(id, {
            id,
            kind: 'noLogicSupply',
            severity: 'warning',
            ...base,
            values: { voltage: v, rating: needs.min, pin: needs.pin },
          });
        }
      }
    }

    for (const unit of this.rated) {
      const { info, elements } = unit;
      if (this.damagedUnits.has(unit.key)) continue; // Damage Faults stay until Reset.
      if (info.rms && !cycle) {
        for (const id of this.active.keys()) if (id.endsWith(`:${unit.key}`)) seen.add(id);
        continue;
      }
      const source = info.rms && cycle ? cycle : values.elements;
      const rated = unit.ratedElement !== undefined ? source[unit.ratedElement] : undefined;
      const componentPower =
        info.rms && cycle
          ? elements.reduce((sum, e) => sum + (cycle[e]?.power ?? 0), 0)
          : values.components[info.id]?.power;
      const power = Math.abs((unit.channel !== undefined ? rated?.power : componentPower) ?? 0);
      const checks: { kind: FaultKind; ratio: number; values: FaultValues }[] = [];

      const maxCurrent = unit.maxCurrent ?? info.maxCurrent;
      if (rated && maxCurrent !== undefined) {
        const current = this.surgeAveraged(unit, Math.abs(rated.current), time);
        checks.push({
          kind: 'overCurrent',
          ratio: current / maxCurrent,
          values: { current, rating: maxCurrent, ...this.currentFix(info, unit) },
        });
      }
      if (rated && info.maxVoltage !== undefined && rated.voltage > 0) {
        checks.push({
          kind: 'overVoltage',
          ratio: rated.voltage / info.maxVoltage,
          values: {
            voltage: rated.voltage,
            rating: info.maxVoltage,
            reverse: false,
            supplyVoltage: this.supplyVoltage,
          },
        });
      }
      if (rated && info.maxReverseVoltage !== undefined && rated.voltage < 0) {
        checks.push({
          kind: 'overVoltage',
          ratio: -rated.voltage / info.maxReverseVoltage,
          values: {
            voltage: -rated.voltage,
            rating: info.maxReverseVoltage,
            reverse: true,
            supplyVoltage: this.supplyVoltage,
          },
        });
      }
      if (info.maxPower !== undefined) {
        const resistorVoltage = rated ? Math.abs(rated.voltage) : 0;
        checks.push({
          kind: 'overPower',
          ratio: power / info.maxPower,
          values: {
            power,
            rating: info.maxPower,
            voltage: resistorVoltage,
            // P = V²/R, so R ≥ V²/Pmax keeps it within its rating.
            suggestedResistance: nextE12AtLeast(
              (resistorVoltage * resistorVoltage) / info.maxPower,
            ),
          },
        });
      }

      // The worst check decides; each Component has at most one active Fault.
      const worst = checks.reduce<(typeof checks)[number] | undefined>(
        (a, b) => (!a || b.ratio > a.ratio ? b : a),
        undefined,
      );
      if (!worst || worst.ratio < WARNING_FRACTION) continue;
      const severity: FaultSeverity = worst.ratio > 1 ? 'damage' : 'warning';
      const id = `${worst.kind}:${unit.key}`;
      seen.add(id);
      this.clearUnit(unit.key, id);
      const led = this.isLed(info, unit);
      this.active.set(id, {
        id,
        kind: worst.kind,
        severity,
        components: [info.id],
        definitionId: info.definitionId,
        ...(unit.channel !== undefined && { channel: unit.channel }),
        ...(led && { led }),
        time,
        values: worst.values,
      });
      if (severity === 'damage') {
        this.damagedUnits.add(unit.key);
        damaged.push({ component: info.id, elements, mode: info.whenDamaged ?? 'open' });
      }
    }

    // Short circuits: a source delivering a large current into almost no resistance.
    for (const element of this.netlist.elements) {
      if (element.kind !== 'voltageSource') continue;
      const v = values.elements[element.id];
      if (!v) continue;
      const current = Math.abs(v.current);
      const external = Math.abs(v.voltage) / Math.max(current, MIN_RESISTANCE);
      if (current > SHORT_CURRENT && external < SHORT_RESISTANCE) {
        const component = element.component ?? element.id;
        const id = `shortCircuit:${component}`;
        seen.add(id);
        this.active.set(id, {
          id,
          kind: 'shortCircuit',
          severity: 'error',
          components: [component],
          time,
          values: {
            current,
            voltage: Math.abs(v.voltage),
            supplyVoltage: peakVoltage(element),
          },
        });
      }
    }

    // Warnings and shorts that have cleared are no longer active.
    for (const [id, fault] of this.active) {
      const persistent =
        fault.severity === 'damage' || fault.kind === 'singular' || fault.kind === 'couldNotSolve';
      if (!persistent && !seen.has(id)) this.active.delete(id);
    }

    return { faults: this.faults, damaged, changed: before !== this.signature() };
  }

  /** Removes the unit's other Faults (each unit has at most one). */
  private clearUnit(key: string, keep: string): void {
    for (const [id, fault] of this.active) {
      if (id !== keep && fault.kind !== 'shortCircuit' && id === `${fault.kind}:${key}`)
        this.active.delete(id);
    }
  }

  /** An LED (or LED segment or channel): a diode rated with a design current. */
  private isLed(info: ComponentRatingInfo, unit: RatedUnit): boolean {
    const element = this.netlist.elements.find((e) => e.id === unit.ratedElement);
    return element?.kind === 'diode' && info.continuousCurrent !== undefined;
  }

  /** For an over-current LED: the series resistor that brings it to its design current. */
  private currentFix(info: ComponentRatingInfo, unit: RatedUnit): FaultValues {
    const element = this.netlist.elements.find((e) => e.id === unit.ratedElement);
    const design = info.continuousCurrent;
    if (!element || element.kind !== 'diode' || design === undefined)
      return { supplyVoltage: this.supplyVoltage };
    const forward = forwardVoltageAt(element, design);
    const headroom = Math.max(this.supplyVoltage - forward, 0);
    return {
      supplyVoltage: this.supplyVoltage,
      designCurrent: design,
      suggestedResistance: nextE12AtLeast(headroom / design),
    };
  }

  private signature(): string {
    return [...this.active.values()]
      .map((f) => `${f.id}/${f.severity}`)
      .sort()
      .join('|');
  }
}

/** The largest voltage a source reaches: its DC value, or a waveform's offset plus amplitude. */
function peakVoltage(source: Extract<ElectricalElement, { kind: 'voltageSource' }>): number {
  return source.waveform
    ? Math.abs(source.waveform.offset) + Math.abs(source.waveform.amplitude)
    : Math.abs(source.voltage);
}
