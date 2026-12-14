import type { Circuit } from '../../model/circuit';
import { ledBrightness } from '../../scene/led-brightness';
import type { SolutionValues } from '../../sim/results';

/** Brightness at which an LED counts as visibly lit (the tour's "Run it" stop). */
export const LIT_THRESHOLD = 0.05;

/** The LEDs visibly lit by the latest values, using the Bench's brightness curve (#40). */
export function litLeds(circuit: Circuit, latest: SolutionValues | null): string[] {
  if (!latest) return [];
  return circuit.components
    .filter((c) => c.definitionId === 'led')
    .filter(
      (c) => ledBrightness(Math.abs(latest.elements[`${c.id}/d`]?.current ?? 0)) > LIT_THRESHOLD,
    )
    .map((c) => c.id);
}
