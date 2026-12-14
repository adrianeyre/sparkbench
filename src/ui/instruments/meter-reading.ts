import type { ResistorElement } from '../../model/netlist/electrical';
import type { SolutionValues } from '../../sim/results';
import { formatSignificant } from '../number-format';

/**
 * The multimeter's readings and display (PRD §6.5, #41). Volts and amps come
 * from the Run's latest sample; ohms from a separate DC solve
 * (`src/sim/instruments/multimeter.ts`). The display shows three significant
 * figures with an auto-ranged unit, or OL beyond its range.
 */

export type MeterMode = 'volts' | 'amps' | 'ohms' | 'continuity';
export const METER_MODES: readonly MeterMode[] = ['volts', 'amps', 'ohms', 'continuity'];

/** The meter's internal resistance in DC amps mode (Ω). */
export const SHUNT_OHMS = 0.1;
export const SHUNT_ID = 'multimeter/shunt';
/** Continuity sounds below this resistance (Ω). */
export const CONTINUITY_OHMS = 50;

/** Largest values each range can show; beyond them the display reads OL. */
export const RANGE_LIMIT = { volts: 1000, amps: 10, ohms: 40e6 } as const;

/**
 * The 0.1 Ω shunt the meter puts into the derived netlist in DC amps mode,
 * from the red probe to the black one, so current into the red probe reads
 * positive.
 */
export function shuntElement(redNet: string, blackNet: string): ResistorElement {
  return { id: SHUNT_ID, kind: 'resistor', nodes: [redNet, blackNet], resistance: SHUNT_OHMS };
}

/** V(red) − V(black). A Net with no solver Node (nothing attached) reads as 0 V. */
export function readVolts(values: SolutionValues, redNet: string, blackNet: string): number {
  return (values.nodeVoltages[redNet] ?? 0) - (values.nodeVoltages[blackNet] ?? 0);
}

/** Current through the meter's shunt, red to black; 0 if the meter isn't in the circuit. */
export function readAmps(values: SolutionValues): number {
  return values.elements[SHUNT_ID]?.current ?? 0;
}

export interface MeterDisplay {
  /** True when the reading is the RMS of an alternating value (#192), shown with "AC". */
  readonly ac?: boolean;
  /** The number as shown, e.g. "12.3", or "OL". */
  readonly digits: string;
  /** The unit with its prefix, e.g. "mA"; empty for OL. */
  readonly unit: string;
  readonly overload: boolean;
}

const PREFIXES: readonly (readonly [number, string])[] = [
  [1e6, 'M'],
  [1e3, 'k'],
  [1, ''],
  [1e-3, 'm'],
  [1e-6, 'µ'],
];

/** The prefixes each range uses: mV/V, µA/mA/A, Ω/kΩ/MΩ. */
const RANGE_PREFIXES: Record<'volts' | 'amps' | 'ohms', readonly string[]> = {
  volts: ['m', ''],
  amps: ['µ', 'm', ''],
  ohms: ['', 'k', 'M'],
};

/**
 * Formats a reading with three significant figures and an auto-ranged unit,
 * e.g. 0.0123 A → "12.3 mA", 1.5e6 Ω → "1.50 MΩ". `unit` is the base unit
 * symbol (V, A, Ω); the digits follow the locale ("1,50 MΩ" in German).
 */
export function formatReading(
  value: number,
  range: 'volts' | 'amps' | 'ohms',
  unit: string,
  locale?: string,
): MeterDisplay {
  const overload: MeterDisplay = { digits: 'OL', unit: '', overload: true };
  if (!Number.isFinite(value) || Math.abs(value) >= RANGE_LIMIT[range]) return overload;
  const allowed = PREFIXES.filter(([, p]) => RANGE_PREFIXES[range].includes(p));
  // Round to three figures first so 999.6 mV shows as 1.00 V, not 1000 mV.
  const rounded = Number(value.toPrecision(3));
  const magnitude = Math.abs(rounded);
  const [scale, prefix] =
    magnitude === 0
      ? allowed.find(([s]) => s === 1)!
      : (allowed.find(([s]) => magnitude >= s) ?? allowed[allowed.length - 1]!);
  if (Math.abs(rounded) >= RANGE_LIMIT[range]) return overload;
  // Digits and decimal separator in the reader's language (#122): 1.50 kΩ, or 1,50 kΩ in German.
  return {
    digits: formatSignificant(rounded === 0 ? 0 : rounded / scale, 3, locale),
    unit: `${prefix}${unit}`,
    overload: false,
  };
}

/** What the meter's display shows. */
export type MeterView =
  | { readonly kind: 'needsProbes' }
  /** Volts and amps need a Run. */
  | { readonly kind: 'needsRun' }
  /** Ohms and continuity need the Run stopped: the meter can't measure resistance on a powered Circuit. */
  | { readonly kind: 'stopRun' }
  | {
      readonly kind: 'reading';
      readonly display: MeterDisplay;
      /** Continuity mode: whether the meter beeps (below 50 Ω). */
      readonly continuity?: boolean;
    };

export interface MeterInputs {
  readonly mode: MeterMode;
  /** True while a Run exists (running or paused). */
  readonly runActive: boolean;
  readonly redNet: string | null;
  readonly blackNet: string | null;
  /** The Run's latest sample. */
  readonly latest: SolutionValues | null;
  /** The Run's recent samples, oldest first, for RMS on AC (#192). */
  readonly recent?: readonly (SolutionValues & { readonly time: number })[];
  /** The last ohms solve for these probes (made while no Run exists). */
  readonly resistance:
    { readonly status: 'ok'; readonly ohms: number } | { readonly status: 'open' } | null;
  /** Translated base units. */
  readonly units: { readonly volt: string; readonly amp: string; readonly ohm: string };
}

/** Works out the display from the mode, the probes and the Run. Pure. */
export function meterView(input: MeterInputs): MeterView {
  const { mode, redNet, blackNet } = input;
  if (redNet === null || blackNet === null) return { kind: 'needsProbes' };
  if (mode === 'volts' || mode === 'amps') {
    if (!input.runActive || !input.latest) return { kind: 'needsRun' };
    const read =
      mode === 'volts'
        ? (v: SolutionValues) => readVolts(v, redNet, blackNet)
        : (v: SolutionValues) => readAmps(v);
    const rms = acRms(input.recent ?? [], read);
    const range = mode === 'volts' ? 'volts' : 'amps';
    const unit = mode === 'volts' ? input.units.volt : input.units.amp;
    if (rms !== null)
      return { kind: 'reading', display: { ...formatReading(rms, range, unit), ac: true } };
    return { kind: 'reading', display: formatReading(read(input.latest), range, unit) };
  }
  if (input.runActive) return { kind: 'stopRun' };
  const ohms = input.resistance?.status === 'ok' ? input.resistance.ohms : Infinity;
  if (!input.resistance) return { kind: 'needsProbes' };
  return {
    kind: 'reading',
    display: formatReading(ohms, 'ohms', input.units.ohm),
    ...(mode === 'continuity' && { continuity: ohms < CONTINUITY_OHMS }),
  };
}

/**
 * The window a meter takes the RMS over on AC (s): five cycles at 50 Hz and
 * six at 60 Hz, so a whole number of cycles at either mains frequency.
 */
export const AC_WINDOW = 0.1;

/**
 * The RMS of a reading over the last AC_WINDOW of samples, if it alternates
 * (goes well both sides of zero), as a real meter on its AC range shows it;
 * null for a steady (DC) reading or too few samples.
 */
export function acRms(
  recent: readonly (SolutionValues & { readonly time: number })[],
  read: (values: SolutionValues) => number,
): number | null {
  const last = recent.at(-1);
  if (!last) return null;
  const from = last.time - AC_WINDOW;
  // Only a full window: a Run younger than AC_WINDOW reads as DC until then.
  if ((recent[0]?.time ?? last.time) > from + 1e-9) return null;
  let sum = 0;
  let n = 0;
  let max = -Infinity;
  let min = Infinity;
  for (let i = recent.length - 1; i >= 0; i--) {
    const sample = recent[i]!;
    if (sample.time <= from + 1e-9) break;
    const x = read(sample);
    sum += x * x;
    n++;
    max = Math.max(max, x);
    min = Math.min(min, x);
  }
  if (n < 8) return null;
  const peak = Math.max(max, -min);
  if (peak === 0 || max < 0.2 * peak || -min < 0.2 * peak) return null;
  return Math.sqrt(sum / n);
}
