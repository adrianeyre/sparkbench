import type { DigitalState } from '../../sim/digital';
import type { Sample } from '../../sim/transient';

/**
 * How long the eye blends light (persistence of vision), in wall-clock
 * seconds. An LED flickering faster than this looks steadily lit, at its
 * average brightness (#63).
 */
export const PERSISTENCE_SECONDS = 0.04;

export interface AveragedValues {
  readonly elements: Readonly<
    Record<string, { readonly voltage: number; readonly current: number; readonly power: number }>
  >;
  /** Digital block state (e.g. a servo's arm angle) from the latest sample, not averaged. */
  readonly digital?: Readonly<Record<string, DigitalState>>;
}

/**
 * Element values averaged over the samples in the last `window` simulated
 * seconds (at least the latest sample), with the latest digital state. Used for how bright LEDs look, so a
 * 50 Hz square wave gives a steady, dimmer glow while 1 Hz visibly blinks.
 */
export function averageRecent(samples: readonly Sample[], window: number): AveragedValues | null {
  const latest = samples.at(-1);
  if (!latest) return null;
  const from = latest.time - window;
  const totals: Record<string, { voltage: number; current: number; power: number }> = {};
  let count = 0;
  for (let i = samples.length - 1; i >= 0; i -= 1) {
    const sample = samples[i]!;
    if (count > 0 && sample.time <= from) break;
    count += 1;
    for (const [id, v] of Object.entries(sample.elements)) {
      const t = (totals[id] ??= { voltage: 0, current: 0, power: 0 });
      t.voltage += v.voltage;
      t.current += v.current;
      t.power += v.power;
    }
  }
  for (const t of Object.values(totals)) {
    t.voltage /= count;
    t.current /= count;
    t.power /= count;
  }
  return latest.digital ? { elements: totals, digital: latest.digital } : { elements: totals };
}
