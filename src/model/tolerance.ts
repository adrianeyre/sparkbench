import type { Circuit, Component, SettingValue } from './circuit';
import type { ComponentDefinition } from './definitions/types';
import { createPrng } from './prng';

/**
 * Component tolerances (#78, ADR-0003). With tolerances on, a Component's
 * actual value is its nominal value × (1 + δ), with δ drawn uniformly from
 * ±tolerance by the seeded PRNG. The draw is keyed by the Circuit seed and the
 * Component id only, so the same Circuit always gets the same values (on
 * reload, in a share link, in every Run) and changing one Component never
 * changes another's. With tolerances off, the actual value is the nominal one.
 */

/** FNV-1a hash of a string, mixed with a 32-bit seed. */
function hash(seed: number, text: string): number {
  let h = (0x811c9dc5 ^ seed) >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** The relative deviation δ (−fraction ≤ δ < fraction) for one Component. */
export function toleranceDeviation(seed: number, componentId: string, fraction: number): number {
  const random = createPrng(hash(seed >>> 0, componentId));
  return random.range(-fraction, fraction);
}

/** Actual and nominal values of the Component's toleranced Setting, or undefined if it has none. */
export function toleranceValues(
  component: Component,
  definition: ComponentDefinition,
  seed: number,
):
  | {
      readonly setting: string;
      readonly nominal: number;
      readonly actual: number;
      readonly fraction: number;
    }
  | undefined {
  const tolerance = definition.tolerance;
  if (!tolerance) return undefined;
  const value =
    component.settings[tolerance.setting] ?? definition.settings[tolerance.setting]?.default;
  if (typeof value !== 'number') return undefined;
  const deviation = toleranceDeviation(seed, component.id, tolerance.fraction);
  return {
    setting: tolerance.setting,
    nominal: value,
    actual: value * (1 + deviation),
    fraction: tolerance.fraction,
  };
}

/** The Component's Settings with the toleranced one replaced by its actual value. */
export function actualSettings(
  component: Component,
  definition: ComponentDefinition,
  seed: number,
): Readonly<Record<string, SettingValue>> {
  const values = toleranceValues(component, definition, seed);
  return values ? { ...component.settings, [values.setting]: values.actual } : component.settings;
}

/** The Circuit's tolerance seed (0 when it has none). */
export const circuitSeed = (circuit: Circuit): number => circuit.seed ?? 0;
