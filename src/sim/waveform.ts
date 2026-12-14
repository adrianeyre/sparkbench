import type { Waveform } from '../model';

/**
 * Time-varying source values (the function generator, #63). A square wave's
 * edges and a triangle's corners are forced time steps, so the solver never
 * steps across one (ADR-0013); `side` picks the value just before (`left`) or
 * just after (`right`) an edge that falls exactly on `time`.
 */
export type EdgeSide = 'left' | 'right';

/** How close (in periods) a time must be to an edge to count as on it. */
const EDGE_EPSILON = 1e-9;

const dutyOf = (w: Waveform) => Math.min(1, Math.max(0, w.duty ?? 0.5));

/** The source's value at `time`. */
export function waveformValue(w: Waveform, time: number, side: EdgeSide = 'right'): number {
  if (!(w.frequency > 0)) return w.offset;
  const n = time * w.frequency;
  switch (w.shape) {
    case 'sine':
      return w.offset + w.amplitude * Math.sin(2 * Math.PI * n);
    case 'triangle': {
      const p = n - Math.floor(n);
      const unit = p < 0.5 ? 4 * p - 1 : 3 - 4 * p;
      return w.offset + w.amplitude * unit;
    }
    case 'square': {
      const duty = dutyOf(w);
      const period = Math.floor(n + EDGE_EPSILON);
      const p = n - period;
      let high: boolean;
      if (Math.abs(p) < EDGE_EPSILON) high = side === 'right' || time <= 0;
      else if (Math.abs(p - duty) < EDGE_EPSILON) high = side === 'left';
      else high = p < duty;
      return w.offset + (high ? w.amplitude : -w.amplitude);
    }
  }
}

/**
 * The next time after `after` where the waveform has an edge (square) or a
 * corner (triangle), or Infinity. Sine waves have none.
 */
export function nextWaveformBreak(w: Waveform, after: number): number {
  if (!(w.frequency > 0) || w.shape === 'sine') return Infinity;
  const period = 1 / w.frequency;
  const offsets = w.shape === 'square' ? [0, dutyOf(w)] : [0, 0.5];
  const first = Math.floor(after * w.frequency);
  const margin = period * EDGE_EPSILON * 10;
  let best = Infinity;
  for (let k = first; k <= first + 1; k += 1) {
    for (const o of offsets) {
      const t = (k + o) * period;
      if (t > after + margin && t < best) best = t;
    }
  }
  return best;
}

/** Largest internal step that keeps a smooth waveform well resolved, or Infinity. */
export function waveformMaxStep(w: Waveform): number {
  if (!(w.frequency > 0) || w.shape === 'square') return Infinity;
  return 1 / (w.frequency * 50);
}
