import { LOGIC_CHANNELS, type LogicChannel } from '../../model/circuit';
import type { BusTrace } from '../../sim/bus';
import { busLevels, decodedOn, traceSpan, type DecodedByte, type Level } from './bus-decode';

/**
 * The logic analyser's capture maths (#249, ADR-0102): eight channels of
 * logic levels over simulated time, from the solver's fixed-interval samples
 * with bus messages drawn over them, a view that zooms and pans, two cursors,
 * and CSV export. Pure and framework-free so it can be unit-tested.
 */

/** A level from `time` on: HIGH (1), LOW (0), or unknown (null: no probe or the Net isn't solved). */
export interface LogicStep {
  readonly time: number;
  readonly level: 0 | 1 | null;
}

/** Logic thresholds (V): 1.8 V logic, TTL, 3.3 V CMOS and 5 V CMOS. */
export const THRESHOLDS: readonly number[] = [0.9, 1.4, 1.65, 2.5];

export interface LogicSettings {
  /** A Net at or above this voltage reads HIGH. */
  readonly threshold: number;
}

export const defaultLogicSettings: LogicSettings = { threshold: 1.4 };

/** What the screen shows: `span` seconds of simulated time from `start`. */
export interface LogicView {
  readonly start: number;
  readonly span: number;
}

/** Screen widths (s), 1-2-5 from 10 µs to 10 s. */
export const SPANS: readonly number[] = [
  10e-6, 20e-6, 50e-6, 100e-6, 200e-6, 500e-6, 1e-3, 2e-3, 5e-3, 10e-3, 20e-3, 50e-3, 0.1, 0.2, 0.5,
  1, 2, 5, 10,
];

export const DEFAULT_SPAN = 10e-3;

/** Samples per channel, keeping at most `capacity` points and dropping the oldest. */
export class LogicCapture {
  readonly capacity: number;
  times: number[] = [];
  readonly values: Record<LogicChannel, number[]> = Object.fromEntries(
    LOGIC_CHANNELS.map((c) => [c, []]),
  ) as unknown as Record<LogicChannel, number[]>;

  constructor(capacity = 40_000) {
    this.capacity = capacity;
  }

  get length(): number {
    return this.times.length;
  }

  /** One sample: each channel's Net voltage (NaN for no probe). */
  push(time: number, volts: Readonly<Record<LogicChannel, number>>): void {
    this.times.push(time);
    for (const c of LOGIC_CHANNELS) this.values[c].push(volts[c]);
    const excess = this.times.length - this.capacity;
    if (excess > this.capacity / 4) {
      this.times.splice(0, excess);
      for (const c of LOGIC_CHANNELS) this.values[c].splice(0, excess);
    }
  }

  clear(): void {
    this.times = [];
    for (const c of LOGIC_CHANNELS) this.values[c].length = 0;
  }
}

const levelOf = (volts: number, threshold: number): 0 | 1 | null =>
  Number.isFinite(volts) ? (volts >= threshold ? 1 : 0) : null;

/** The index of the last sample at or before `time` (0 if none). */
function sampleAt(times: readonly number[], time: number): number {
  let lo = 0;
  let hi = times.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (times[mid]! <= time) lo = mid;
    else hi = mid - 1;
  }
  return Math.max(0, lo);
}

/**
 * A channel's levels from `from` to `to` as steps, changes only. The samples
 * give the level, except while a bus message on the Net is on the line: then
 * the message's own bits are drawn (they are faster than the samples).
 */
export function channelSteps(
  capture: LogicCapture,
  channel: LogicChannel,
  net: string | null,
  traces: readonly BusTrace[],
  threshold: number,
  from: number,
  to: number,
): LogicStep[] {
  const { times } = capture;
  const values = capture.values[channel];
  const sampled: LogicStep[] = [];
  if (times.length > 0) {
    for (let i = sampleAt(times, from); i < times.length && times[i]! <= to; i += 1)
      sampled.push({ time: times[i]!, level: levelOf(values[i]!, threshold) });
  }
  const messages: { levels: Level[]; span: { start: number; end: number } }[] = [];
  if (net !== null) {
    for (const t of traces) {
      const span = traceSpan(t);
      if (span.end < from || span.start > to) continue;
      const levels = busLevels(t, net);
      if (levels !== null) messages.push({ levels, span });
    }
  }
  const inside = (time: number) => messages.some((m) => time >= m.span.start && time <= m.span.end);
  /** The sampled level at a time. */
  const sampledAt = (time: number): 0 | 1 | null => {
    let level: 0 | 1 | null = null;
    for (const s of sampled) {
      if (s.time > time) break;
      level = s.level;
    }
    return level;
  };
  const steps: LogicStep[] = sampled.filter((s) => !inside(s.time));
  for (const m of messages) {
    for (const l of m.levels) steps.push({ time: l.time, level: levelOf(l.volts, threshold) });
    steps.push({ time: m.span.end + 1e-12, level: sampledAt(m.span.end) ?? 1 });
  }
  steps.sort((a, b) => a.time - b.time);
  // Changes only, plus the level at the left edge.
  const out: LogicStep[] = [];
  for (const s of steps) {
    if (s.time < from) {
      if (out.length === 0) out.push({ time: from, level: s.level });
      else out[0] = { time: from, level: s.level };
      continue;
    }
    if (s.time > to) break;
    if (out.at(-1)?.level === s.level) continue;
    out.push(s);
  }
  return out;
}

/** The time a capture covers: its samples and its bus messages; null when empty. */
export function captureRange(
  capture: LogicCapture,
  traces: readonly BusTrace[],
): { readonly start: number; readonly end: number } | null {
  let start = capture.times[0] ?? Infinity;
  let end = capture.times.at(-1) ?? -Infinity;
  for (const t of traces) {
    const span = traceSpan(t);
    start = Math.min(start, span.start);
    end = Math.max(end, span.end);
  }
  return Number.isFinite(start) && Number.isFinite(end) ? { start, end } : null;
}

/** The next wider (1) or narrower (−1) screen width. */
export function stepSpan(span: number, direction: 1 | -1): number {
  const index = SPANS.findIndex((s) => s >= span * (1 - 1e-9));
  const i = index < 0 ? SPANS.length - 1 : index;
  const next = direction > 0 && SPANS[i]! > span * (1 + 1e-9) ? i : i + direction;
  return SPANS[Math.min(SPANS.length - 1, Math.max(0, next))]!;
}

/** Zooms about `centre` (default the middle of the view), keeping that time where it is. */
export function zoomView(view: LogicView, direction: 1 | -1, centre?: number): LogicView {
  const span = stepSpan(view.span, direction > 0 ? -1 : 1);
  const at = centre ?? view.start + view.span / 2;
  const share = (at - view.start) / view.span;
  return { start: at - share * span, span };
}

/** Moves the view by a share of its width (negative: earlier). */
export function panView(view: LogicView, share: number): LogicView {
  return { start: view.start + share * view.span, span: view.span };
}

/** The smallest screen width that shows the whole capture, from its start. */
export function viewAll(range: { readonly start: number; readonly end: number }): LogicView {
  const length = range.end - range.start;
  const span = SPANS.find((s) => s >= length) ?? SPANS.at(-1)!;
  return { start: range.start, span };
}

/** The latest `span` seconds of the capture. */
export function followView(range: { readonly end: number } | null, span: number): LogicView {
  return { start: (range?.end ?? 0) - span, span };
}

/** A decoded byte on one channel. */
export interface ChannelByte extends DecodedByte {
  readonly channel: LogicChannel;
}

/** Every byte decoded on the probed channels, in time order. */
export function decodedBytes(
  nets: Readonly<Record<LogicChannel, string | null>>,
  traces: readonly BusTrace[],
): ChannelByte[] {
  return LOGIC_CHANNELS.flatMap((channel) => {
    const net = nets[channel];
    return net === null ? [] : decodedOn(traces, net).map((d) => ({ ...d, channel }));
  }).sort((a, b) => a.time - b.time);
}

/** A byte as two hex digits: `0x41`. */
export const hex = (value: number): string =>
  `0x${value.toString(16).toUpperCase().padStart(2, '0')}`;

/** The character a byte prints as, if it is printable ASCII. */
export const printable = (value: number): string | null =>
  value >= 0x20 && value < 0x7f ? String.fromCharCode(value) : null;

/** A CSV field, quoted when it holds a comma, quote or line break. */
export function csvField(value: string | number): string {
  const text = String(value);
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

const csv = (rows: readonly (readonly (string | number)[])[]) =>
  rows.map((r) => r.map(csvField).join(',')).join('\r\n') + '\r\n';

/**
 * The capture's levels as CSV: a row at every change of any channel, with
 * each channel's level then (1, 0, or empty when unknown or not probed).
 */
export function levelsCsv(
  steps: Readonly<Record<LogicChannel, readonly LogicStep[] | null>>,
  header: { readonly time: string; readonly channel: (c: LogicChannel) => string },
): string {
  const times = [
    ...new Set(LOGIC_CHANNELS.flatMap((c) => (steps[c] ?? []).map((s) => s.time))),
  ].sort((a, b) => a - b);
  const index = Object.fromEntries(LOGIC_CHANNELS.map((c) => [c, 0])) as Record<
    LogicChannel,
    number
  >;
  const rows = times.map((time) => [
    time.toPrecision(9),
    ...LOGIC_CHANNELS.map((c) => {
      const list = steps[c];
      if (!list) return '';
      while (index[c] + 1 < list.length && list[index[c] + 1]!.time <= time) index[c] += 1;
      const s = list[index[c]];
      return s && s.time <= time && s.level !== null ? s.level : '';
    }),
  ]);
  return csv([[header.time, ...LOGIC_CHANNELS.map(header.channel)], ...rows]);
}

/** Column names and words for `decodedCsv`. */
export interface DecodedCsvText {
  readonly columns: readonly string[];
  readonly channel: (c: LogicChannel) => string;
  readonly protocol: (d: DecodedByte) => string;
  readonly role: (d: DecodedByte) => string;
}

/** Decoded bytes as CSV: start, end, channel, bus, kind, value (hex and decimal), character. */
export function decodedCsv(bytes: readonly ChannelByte[], text: DecodedCsvText): string {
  return csv([
    text.columns,
    ...bytes.map((d) => [
      d.time.toPrecision(9),
      d.end.toPrecision(9),
      text.channel(d.channel),
      text.protocol(d),
      text.role(d),
      d.value === null ? '' : hex(d.value),
      d.value === null ? '' : d.value,
      d.value === null ? '' : (printable(d.value) ?? ''),
    ]),
  ]);
}
