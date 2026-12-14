import type { Component } from '../../model/circuit';
import { evaluateParam } from '../../model/definitions/params';
import type { ComponentDefinition, Ratings } from '../../model/definitions/types';
import { pinKey, type Netlist } from '../../model/netlist/deriveNetlist';
import type { SolutionValues } from '../../sim/results';
import { formatSignificant } from '../number-format';

/**
 * The live numbers on an Explain card (#42): the voltage across a Component,
 * the current through it, the power it dissipates, and how close it is to its
 * ratings.
 */
export interface ExplainValues {
  /** Across the Component: its rated element, or first Pin to last Pin. */
  readonly voltage: number;
  /** Magnitude of the current through it (A). */
  readonly current: number;
  /** Magnitude of the power it dissipates (or, for a source, delivers) (W). */
  readonly power: number;
  /**
   * True on mains (#192): the voltage and current are RMS over the last whole
   * cycle and the power is the average, as an AC meter shows them.
   */
  readonly rms?: boolean;
  /** The rating it is closest to, as a fraction (1 = at the rating). */
  readonly rating: {
    readonly kind: 'current' | 'power' | 'voltage';
    readonly limit: number;
    readonly fraction: number;
  } | null;
}

/** The element whose current and voltage are rated: `ratings.ratedPrimitive`, else the first primitive. */
export function ratedElementId(
  component: Component,
  definition: ComponentDefinition,
): string | null {
  const primitive = definition.ratings?.ratedPrimitive ?? definition.electrical[0]?.id;
  return primitive === undefined ? null : `${component.id}/${primitive}`;
}

export function explainValues(
  component: Component,
  definition: ComponentDefinition,
  netlist: Netlist,
  values: SolutionValues & {
    readonly rms?: Readonly<Record<string, { voltage: number; current: number; power: number }>>;
  },
): ExplainValues {
  const elementId = ratedElementId(component, definition);
  const cycle = elementId ? values.rms?.[elementId] : undefined;
  if (cycle) {
    const power = Math.abs(cycle.power);
    return {
      voltage: cycle.voltage,
      current: cycle.current,
      power,
      rms: true,
      rating: closestRating(component, definition, cycle.voltage, cycle.current, power),
    };
  }
  const element = elementId ? values.elements[elementId] : undefined;
  let voltage = element?.voltage ?? 0;
  if (definition.electrical.length > 1 && definition.pins.length > 1) {
    // e.g. a potentiometer: across its two ends.
    const node = (pinId: string) => {
      const net = netlist.pinNet.get(pinKey(component.id, pinId));
      return net === undefined ? 0 : (values.nodeVoltages[net] ?? 0);
    };
    voltage = node(definition.pins[0]!.id) - node(definition.pins.at(-1)!.id);
  }
  const current = Math.abs(element?.current ?? 0);
  const power = Math.abs(values.components[component.id]?.power ?? 0);
  return {
    voltage,
    current,
    power,
    rating: closestRating(component, definition, voltage, current, power),
  };
}

function closestRating(
  component: Component,
  definition: ComponentDefinition,
  voltage: number,
  current: number,
  power: number,
): ExplainValues['rating'] {
  const ratings: Ratings | undefined = definition.ratings;
  if (!ratings) return null;
  const limit = (key: 'maxCurrent' | 'maxPower' | 'maxVoltage' | 'maxReverseVoltage') => {
    const param = ratings[key];
    return param === undefined ? undefined : evaluateParam(param, definition, component.settings);
  };
  const candidates: NonNullable<ExplainValues['rating']>[] = [];
  const maxCurrent = limit('maxCurrent');
  if (maxCurrent)
    candidates.push({ kind: 'current', limit: maxCurrent, fraction: current / maxCurrent });
  const maxPower = limit('maxPower');
  if (maxPower) candidates.push({ kind: 'power', limit: maxPower, fraction: power / maxPower });
  const maxVoltage = voltage >= 0 ? limit('maxVoltage') : limit('maxReverseVoltage');
  if (maxVoltage)
    candidates.push({
      kind: 'voltage',
      limit: maxVoltage,
      fraction: Math.abs(voltage) / maxVoltage,
    });
  return candidates.reduce<ExplainValues['rating']>(
    (worst, c) => (!worst || c.fraction > worst.fraction ? c : worst),
    null,
  );
}

const PREFIXES: readonly (readonly [number, string])[] = [
  [1e6, 'M'],
  [1e3, 'k'],
  [1, ''],
  [1e-3, 'm'],
  [1e-6, 'µ'],
  [1e-9, 'n'],
];

/**
 * A value with three significant figures and an SI prefix, keeping trailing
 * zeros: 9 V → "9.00 V", 0.081 W → "81.0 mW" ("81,0 mW" in German, #122).
 */
export function formatSig(value: number, unit: string, locale?: string): string {
  if (!Number.isFinite(value)) return `– ${unit}`;
  const rounded = Number(value.toPrecision(3));
  const magnitude = Math.abs(rounded);
  if (magnitude === 0) return `${formatSignificant(0, 3, locale)} ${unit}`;
  const [scale, prefix] = PREFIXES.find(([s]) => magnitude >= s) ?? PREFIXES.at(-1)!;
  return `${formatSignificant(rounded / scale, 3, locale)} ${prefix}${unit}`;
}
