/**
 * How bright an LED looks for the current through it (#40). Pure and free of
 * three.js so it can be unit-tested in Node.
 */

/** Below this current (0.1 mA) an LED is shown fully off. */
export const LED_MIN_CURRENT = 1e-4;

/** The current an LED is designed for (20 mA): full brightness. */
export const LED_RATED_CURRENT = 0.02;

/**
 * Brightness from 0 (off) to 1 (full) for a forward current in amps.
 *
 * Uses a square-root curve, so equal steps in current look like roughly equal
 * steps in brightness at the dim end. 0 at or below 0.1 mA, exactly 1 at the
 * rated current, and capped at 1 above it (damage, #38, takes over from there).
 * Reverse current and NaN give 0.
 */
export function ledBrightness(currentA: number, rated = LED_RATED_CURRENT): number {
  if (!(currentA > LED_MIN_CURRENT)) return 0;
  if (currentA >= rated) return 1;
  return Math.sqrt((currentA - LED_MIN_CURRENT) / (rated - LED_MIN_CURRENT));
}
