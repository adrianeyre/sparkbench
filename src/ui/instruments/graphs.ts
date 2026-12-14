import type { Component } from '../../model/circuit';
import type { ComponentDefinition } from '../../model/definitions/types';
import type { Netlist } from '../../model/netlist/deriveNetlist';
import type { SolutionValues } from '../../sim/results';
import { explainValues } from '../explain/explain-values';

/**
 * The live graph panel's data (#64): voltage, current or power of one
 * Component over a rolling window of simulated time, read from the same
 * per-sample values as Explain mode. Pure, so it can be unit-tested.
 */

export const GRAPH_QUANTITIES = ['voltage', 'current', 'power'] as const;
export type GraphQuantity = (typeof GRAPH_QUANTITIES)[number];

/** The SI unit symbol id for each quantity (translated by the UI). */
export const QUANTITY_UNIT: Readonly<Record<GraphQuantity, 'V' | 'A' | 'W'>> = {
  voltage: 'V',
  current: 'A',
  power: 'W',
};

/** How much simulated time a graph shows (s). */
export const GRAPH_WINDOW = 10;
/** At most this many points per graph; older or denser samples are thinned. */
export const GRAPH_MAX_POINTS = 2000;

/**
 * Voltage across, current through, and power of a Component in one sample,
 * exactly as Explain mode shows them: power is V × I for the sample.
 */
export function graphValue(
  component: Component,
  definition: ComponentDefinition,
  netlist: Netlist,
  values: SolutionValues,
  quantity: GraphQuantity,
): number {
  const v = explainValues(component, definition, netlist, values);
  return quantity === 'voltage' ? v.voltage : quantity === 'current' ? v.current : v.power;
}

/** A rolling series of (simulated time, value) points. */
export class GraphSeries {
  times: number[] = [];
  values: number[] = [];

  push(time: number, value: number): void {
    // Keep the point spacing at least window / max points, so a fast Run doesn't grow without
    // bound: a sample too close to the point before the latest replaces the latest.
    const n = this.times.length;
    const kept = n >= 2 ? this.times[n - 2]! : undefined;
    if (
      kept !== undefined &&
      time > this.times[n - 1]! &&
      time - kept < GRAPH_WINDOW / GRAPH_MAX_POINTS
    ) {
      this.times[this.times.length - 1] = time;
      this.values[this.values.length - 1] = value;
    } else {
      this.times.push(time);
      this.values.push(value);
    }
    const from = time - GRAPH_WINDOW;
    let drop = 0;
    while (drop < this.times.length - 1 && this.times[drop]! < from) drop += 1;
    if (drop > 0) {
      this.times.splice(0, drop);
      this.values.splice(0, drop);
    }
  }

  clear(): void {
    this.times = [];
    this.values = [];
  }

  get latest(): number | null {
    return this.values.at(-1) ?? null;
  }
}

/**
 * The y-axis range for a series: its minimum and maximum, padded and always
 * including 0, rounded out to 1, 2 or 5 × 10ⁿ so the labels read well.
 */
export function autoScale(values: readonly number[]): { min: number; max: number } {
  let min = 0;
  let max = 0;
  for (const v of values) {
    if (!Number.isFinite(v)) continue;
    if (v < min) min = v;
    if (v > max) max = v;
  }
  if (max === min) return { min: min - 1e-3, max: max + 1e-3 };
  const nice = (x: number) => {
    if (x === 0) return 0;
    const sign = Math.sign(x);
    const magnitude = Math.abs(x);
    const decade = 10 ** Math.floor(Math.log10(magnitude));
    const step = [1, 2, 5, 10].map((k) => k * decade).find((v) => v >= magnitude * (1 - 1e-9))!;
    return sign * step;
  };
  return { min: nice(min), max: nice(max) };
}

/** Points for an SVG polyline: x from the window's start, y scaled to the range. */
export function graphPoints(
  series: GraphSeries,
  range: { min: number; max: number },
  size: { width: number; height: number },
): string {
  const end = series.times.at(-1) ?? 0;
  const start = end - GRAPH_WINDOW;
  const span = range.max - range.min;
  return series.times
    .map((t, i) => {
      const x = ((t - start) / GRAPH_WINDOW) * size.width;
      const y = size.height - ((series.values[i]! - range.min) / span) * size.height;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}
