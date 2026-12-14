import type { ScopeChannel } from '../../model/circuit';
import type { BusTrace } from '../../sim/bus';
import { busLevels } from './bus-decode';

/**
 * The oscilloscope's display maths (#62): a sample buffer per channel, edge
 * triggering and the mapping from (time, volts) to screen coordinates. Pure
 * and framework-free so it can be unit-tested. Every time here is simulated
 * time (ADR-0015): the trace is drawn from the solver's fixed-interval
 * samples, so a Run that falls behind real time still shows the right shape.
 */

/** The screen is 10 divisions wide and 8 high, like a bench scope. */
export const DIVISIONS_X = 10;
export const DIVISIONS_Y = 8;

/** Time/div settings (s), 1-2-5 from 10 µs to 1 s. */
export const TIME_PER_DIV: readonly number[] = [
  10e-6, 20e-6, 50e-6, 100e-6, 200e-6, 500e-6, 1e-3, 2e-3, 5e-3, 10e-3, 20e-3, 50e-3, 0.1, 0.2, 0.5,
  1,
];

/** Volts/div settings (V), 1-2-5 from 10 mV to 100 V (mains peaks are 325 V, #194). */
export const VOLTS_PER_DIV: readonly number[] = [
  0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100,
];

export type TriggerEdge = 'rising' | 'falling';
/** Auto draws a free-running trace when nothing triggers; normal holds the last triggered one. */
export type TriggerMode = 'auto' | 'normal';

export interface ChannelSettings {
  readonly enabled: boolean;
  readonly voltsPerDiv: number;
  /** Volts added before drawing, moving the trace up (positive) or down. */
  readonly offset: number;
}

export interface TriggerSettings {
  readonly source: ScopeChannel;
  readonly edge: TriggerEdge;
  /** Volts. */
  readonly level: number;
  readonly mode: TriggerMode;
}

export interface ScopeSettings {
  readonly timePerDiv: number;
  readonly channels: Readonly<Record<ScopeChannel, ChannelSettings>>;
  readonly trigger: TriggerSettings;
}

export const defaultScopeSettings: ScopeSettings = {
  timePerDiv: 1e-3,
  channels: {
    ch1: { enabled: true, voltsPerDiv: 1, offset: 0 },
    ch2: { enabled: true, voltsPerDiv: 1, offset: 0 },
  },
  trigger: { source: 'ch1', edge: 'rising', level: 0.5, mode: 'auto' },
};

/**
 * Samples at the solver's fixed interval: times and, per channel, the probed
 * Node voltage (NaN when the channel has no probe or its Node isn't solved).
 * Keeps at most `capacity` points, dropping the oldest.
 */
export class SampleBuffer {
  readonly capacity: number;
  times: number[] = [];
  readonly values: Record<ScopeChannel, number[]> = { ch1: [], ch2: [] };

  constructor(capacity = 40_000) {
    this.capacity = capacity;
  }

  get length(): number {
    return this.times.length;
  }

  push(time: number, ch1: number, ch2: number): void {
    this.times.push(time);
    this.values.ch1.push(ch1);
    this.values.ch2.push(ch2);
    const excess = this.times.length - this.capacity;
    if (excess > this.capacity / 4) {
      this.times.splice(0, excess);
      this.values.ch1.splice(0, excess);
      this.values.ch2.splice(0, excess);
    }
  }

  clear(): void {
    this.times = [];
    this.values.ch1.length = 0;
    this.values.ch2.length = 0;
  }
}

/**
 * The time of the latest trigger crossing that still has a full screen of
 * samples after it, interpolated between samples; null if there is none. A
 * rising edge crosses `level` from below to at-or-above, a falling edge the
 * other way.
 */
export function findTrigger(
  times: readonly number[],
  values: readonly number[],
  trigger: Pick<TriggerSettings, 'edge' | 'level'>,
  span: number,
): number | null {
  const last = times.at(-1);
  if (last === undefined) return null;
  const { level, edge } = trigger;
  for (let i = times.length - 1; i >= 1; i -= 1) {
    const a = values[i - 1]!;
    const b = values[i]!;
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    const crosses = edge === 'rising' ? a < level && b >= level : a > level && b <= level;
    if (!crosses) continue;
    const t0 = times[i - 1]!;
    const t1 = times[i]!;
    const at = t0 + ((level - a) / (b - a)) * (t1 - t0);
    if (at + span <= last + 1e-12) return at;
  }
  return null;
}

/** Where the screen starts, in simulated seconds, and whether it was triggered. */
export interface Sweep {
  readonly start: number;
  readonly triggered: boolean;
}

/**
 * Picks the sweep to show. With a trigger, the screen starts at the latest
 * trigger point with a full screen after it. Without one, auto mode shows the
 * most recent screenful and normal mode keeps the previous sweep (null if
 * there has never been one).
 */
export function chooseSweep(
  buffer: SampleBuffer,
  settings: ScopeSettings,
  previous: Sweep | null,
): Sweep | null {
  const span = settings.timePerDiv * DIVISIONS_X;
  const { trigger } = settings;
  const at = findTrigger(buffer.times, buffer.values[trigger.source], trigger, span);
  if (at !== null) return { start: at, triggered: true };
  if (trigger.mode === 'normal') return previous;
  const last = buffer.times.at(-1);
  if (last === undefined) return null;
  return { start: Math.max(buffer.times[0]!, last - span), triggered: false };
}

/** Screen size in pixels (or SVG user units). */
export interface ScreenSize {
  readonly width: number;
  readonly height: number;
}

/** Screen x for a simulated time, with the sweep starting at the left edge. */
export function timeToX(time: number, start: number, timePerDiv: number, size: ScreenSize): number {
  return ((time - start) / (timePerDiv * DIVISIONS_X)) * size.width;
}

/** Screen y for a voltage: 0 V (plus offset) is the centre line; up is positive. */
export function voltsToY(volts: number, channel: ChannelSettings, size: ScreenSize): number {
  const divisions = (volts + channel.offset) / channel.voltsPerDiv;
  return size.height / 2 - (divisions / DIVISIONS_Y) * size.height;
}

/** One channel's trace for a sweep, as screen points (clamped a little beyond the edges). */
export function tracePoints(
  buffer: SampleBuffer,
  channel: ScopeChannel,
  sweep: Sweep,
  settings: ScopeSettings,
  size: ScreenSize,
): { x: number; y: number }[] {
  const span = settings.timePerDiv * DIVISIONS_X;
  const config = settings.channels[channel];
  const values = buffer.values[channel];
  const points: { x: number; y: number }[] = [];
  const { times } = buffer;
  // Binary search for the first sample at or just before the sweep start.
  let lo = 0;
  let hi = times.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (times[mid]! <= sweep.start) lo = mid;
    else hi = mid - 1;
  }
  const end = sweep.start + span;
  // Long sweeps are thinned to about two points per pixel column.
  const step = Math.max(1, Math.floor(span / estimateInterval(times) / (size.width * 2)));
  for (let i = lo; i < times.length && times[i]! <= end + 1e-12; i += step) {
    const v = values[i]!;
    if (!Number.isFinite(v)) continue;
    const y = voltsToY(v, config, size);
    points.push({
      x: timeToX(times[i]!, sweep.start, settings.timePerDiv, size),
      y: Math.min(size.height + 2, Math.max(-2, y)),
    });
  }
  return points;
}

function estimateInterval(times: readonly number[]): number {
  const n = times.length;
  if (n < 2) return 1;
  return Math.max((times[n - 1]! - times[0]!) / (n - 1), 1e-12);
}

/** The next larger or smaller value in a list of settings (keyboard steps). */
export function stepSetting(list: readonly number[], current: number, direction: 1 | -1): number {
  const index = list.findIndex((v) => Math.abs(v - current) <= current * 1e-9);
  const next = Math.min(list.length - 1, Math.max(0, (index < 0 ? 0 : index) + direction));
  return list[next]!;
}

// ---- Bus messages drawn as waveforms (#221, ADR-0082) -------------------------------------

/**
 * The idealised waveform a bus message makes on one of its Nets (SPI's SCK,
 * MOSI or CS; an LED line's DIN; UART's TX; I2C's SDA and SCL; an IR
 * receiver's OUT; a 1-Wire DQ): the Run passes bus data message by message,
 * faster than the solver samples, so the scope draws each message's bits
 * from its bytes instead (`bus-decode.ts`, shared with the logic
 * analyser, #249).
 */
export { busLevels, type Level } from './bus-decode';

/**
 * A channel's trace from bus messages on its Net within the sweep, as screen
 * points (a step line), or null when no message falls in the sweep, so the
 * sampled trace is drawn instead.
 */
export function busTracePoints(
  traces: readonly BusTrace[],
  net: string | null,
  channel: ScopeChannel,
  sweep: Sweep,
  settings: ScopeSettings,
  size: ScreenSize,
): { x: number; y: number }[] | null {
  if (net === null) return null;
  const end = sweep.start + settings.timePerDiv * DIVISIONS_X;
  const levels = traces
    .flatMap((t) => busLevels(t, net) ?? [])
    .filter(
      (l) => l.time >= sweep.start - settings.timePerDiv && l.time <= end + settings.timePerDiv,
    )
    .sort((a, b) => a.time - b.time);
  if (levels.length === 0) return null;
  const config = settings.channels[channel];
  const y = (v: number) => Math.min(size.height + 2, Math.max(-2, voltsToY(v, config, size)));
  const x = (t: number) => timeToX(t, sweep.start, settings.timePerDiv, size);
  const points: { x: number; y: number }[] = [{ x: x(sweep.start), y: y(0) }];
  let last = 0;
  for (const l of levels) {
    points.push({ x: x(l.time), y: y(last) }, { x: x(l.time), y: y(l.volts) });
    last = l.volts;
  }
  points.push({ x: x(end), y: y(last) });
  return points;
}
