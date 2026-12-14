import type { DigitalMessage } from '../../sim/digital';

/**
 * The Serial plotter's data (#250): the numbers each Board prints, one line at
 * a time, as series of points. Framework-free, so it is tested in Node;
 * `serial-plot.svelte.ts` adapts it to Svelte state.
 *
 * A line is read the way the Arduino IDE 2 Serial Plotter reads it:
 *
 * - Values are separated by spaces, tabs or commas: `12 34`, `12,34`, `12\t34`.
 * - A value can be labelled: `temp:21.5 humidity:40`. `temp: 21.5` (a space
 *   after the colon) works too.
 * - An unlabelled value is named by its position in the line: the second value
 *   of `12 34` is series 2 (shown as "value 2").
 * - A line with anything that isn't a number or a `label:number` pair, such as
 *   `Hello` or `Ready, 3 sensors`, is ignored, as is an empty line.
 * - `\r\n`, `\n` and a lone `\r` end a line; text without a line ending is kept
 *   until one arrives, so `Serial.print(a); Serial.print(","); Serial.println(b);`
 *   is one line.
 *
 * Each plotted line is one point on the x axis. Only the last
 * `PLOT_MAX_POINTS` points and the first `PLOT_MAX_SERIES` series are kept.
 */

/** Points kept per Board; older ones are dropped first. */
export const PLOT_MAX_POINTS = 500;
/** Series drawn per Board, one per categorical colour (`--color-plot-1` … `-8`). */
export const PLOT_MAX_SERIES = 8;
/** Text kept for an unfinished line; anything longer can't be a line of numbers worth plotting. */
export const PLOT_MAX_LINE_LENGTH = 1000;

/** One value read from a line. */
export interface PlotValue {
  /** The label before the colon, or null for an unlabelled value. */
  readonly label: string | null;
  /** 1-based position in the line, which names an unlabelled value. */
  readonly position: number;
  readonly value: number;
}

const NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;

function toNumber(text: string): number | null {
  if (!NUMBER.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

/**
 * The values in one line, or null when the line isn't a line of numbers (it
 * has a word that isn't a number or `label:number`, or nothing at all).
 */
export function parsePlotLine(line: string): PlotValue[] | null {
  const tokens = line.split(/[\s,]+/).filter((t) => t !== '');
  const values: PlotValue[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i]!;
    const position = values.length + 1;
    const colon = token.indexOf(':');
    if (colon < 0) {
      const value = toNumber(token);
      if (value === null) return null;
      values.push({ label: null, position, value });
      continue;
    }
    const label = token.slice(0, colon);
    let text = token.slice(colon + 1);
    // `label: 12`: the value is the next word.
    if (text === '' && i + 1 < tokens.length && !tokens[i + 1]!.includes(':')) {
      i += 1;
      text = tokens[i]!;
    }
    const value = toNumber(text);
    if (value === null) return null;
    values.push({ label: label === '' ? null : label, position, value });
  }
  return values.length > 0 ? values : null;
}

/** A series: a labelled value, or the unlabelled value at a position. */
export interface PlotSeries {
  /** Unique within a Board: `label:<name>` or `value:<position>`. */
  readonly key: string;
  readonly label: string | null;
  readonly position: number;
}

/** One plotted line. `values[i]` belongs to series i; null where that line had no such value. */
export interface PlotPoint {
  /** Counts up from 1 for each plotted line since the last clear. */
  readonly index: number;
  /** Simulated time (s) the line started. */
  readonly time: number;
  readonly values: readonly (number | null)[];
}

const keyOf = (value: { label: string | null; position: number }) =>
  value.label === null ? `value:${value.position}` : `label:${value.label}`;

/** One Board's plot: its series and its last `maxPoints` points, plus its unfinished line. */
export class BoardPlot {
  readonly maxPoints: number;
  series: PlotSeries[] = [];
  points: PlotPoint[] = [];
  /** True once a line had more series than can be drawn. */
  overflow = false;
  #partial = '';
  #partialTime = 0;
  #next = 1;

  constructor(maxPoints = PLOT_MAX_POINTS) {
    this.maxPoints = maxPoints;
  }

  clear(): void {
    this.series = [];
    this.points = [];
    this.overflow = false;
    this.#partial = '';
    this.#next = 1;
  }

  /** Adds text as printed; returns true if a point was added. */
  write(text: string, time: number): boolean {
    const parts = text.split(/\r\n|\n|\r/);
    let added = false;
    parts.forEach((part, i) => {
      if (this.#partial === '') this.#partialTime = time;
      this.#partial += part;
      if (this.#partial.length > PLOT_MAX_LINE_LENGTH)
        this.#partial = this.#partial.slice(0, PLOT_MAX_LINE_LENGTH);
      if (i < parts.length - 1) {
        added = this.line(this.#partial, this.#partialTime) || added;
        this.#partial = '';
      }
    });
    return added;
  }

  /** Starts with an unfinished line already printed (when the plotter opens mid-Run). */
  seed(partial: string, time: number): void {
    this.#partial = partial.slice(0, PLOT_MAX_LINE_LENGTH);
    this.#partialTime = time;
  }

  /** Plots one whole line; returns false if it wasn't a line of numbers. */
  line(text: string, time: number): boolean {
    const parsed = parsePlotLine(text);
    if (!parsed) return false;
    const values: (number | null)[] = this.series.map(() => null);
    for (const value of parsed) {
      const key = keyOf(value);
      let index = this.series.findIndex((s) => s.key === key);
      if (index < 0) {
        if (this.series.length >= PLOT_MAX_SERIES) {
          this.overflow = true;
          continue;
        }
        this.series.push({ key, label: value.label, position: value.position });
        index = this.series.length - 1;
        values.push(null);
      }
      values[index] = value.value;
    }
    this.points.push({ index: this.#next++, time, values });
    if (this.points.length > this.maxPoints)
      this.points.splice(0, this.points.length - this.maxPoints);
    return true;
  }
}

/** Every Board's plot, fed with the same messages as the Serial monitor. */
export class SerialPlot {
  readonly maxPoints: number;
  readonly #boards = new Map<string, BoardPlot>();

  constructor(maxPoints = PLOT_MAX_POINTS) {
    this.maxPoints = maxPoints;
  }

  /** The Board's plot (empty if it has printed nothing). */
  board(component: string): BoardPlot {
    let plot = this.#boards.get(component);
    if (!plot) {
      plot = new BoardPlot(this.maxPoints);
      this.#boards.set(component, plot);
    }
    return plot;
  }

  /** Adds messages from one snapshot; returns true if any point was added. */
  append(messages: readonly DigitalMessage[]): boolean {
    let added = false;
    for (const message of messages) {
      if (message.type !== 'serial') continue;
      added = this.board(message.component).write(message.text, message.time) || added;
    }
    return added;
  }

  clear(): void {
    for (const plot of this.#boards.values()) plot.clear();
  }
}

/** A y-axis range. */
export interface PlotRange {
  readonly min: number;
  readonly max: number;
}

/**
 * The y-axis range that fits every value, padded by a twentieth of the span
 * so the lines don't touch the frame; a flat line gets ±1 around it.
 */
export function autoRange(points: readonly PlotPoint[]): PlotRange {
  let min = Infinity;
  let max = -Infinity;
  for (const point of points)
    for (const value of point.values) {
      if (value === null) continue;
      if (value < min) min = value;
      if (value > max) max = value;
    }
  if (min === Infinity) return { min: -1, max: 1 };
  if (min === max) return { min: min - 1, max: max + 1 };
  const pad = (max - min) / 20;
  return { min: min - pad, max: max + pad };
}

/**
 * A fixed range typed by the user, or null if it isn't one (a missing
 * number, or a minimum that isn't below the maximum).
 */
export function fixedRange(min: number | null, max: number | null): PlotRange | null {
  if (min === null || max === null || !Number.isFinite(min) || !Number.isFinite(max)) return null;
  return min < max ? { min, max } : null;
}

/**
 * An SVG path for one series: x by the point's place among `slots` (so a new
 * Run's line grows from the left), y by `range`, clamped to the plot. A
 * missing value breaks the line.
 */
export function seriesPath(
  points: readonly PlotPoint[],
  series: number,
  range: PlotRange,
  size: { width: number; height: number },
  slots = PLOT_MAX_POINTS,
): string {
  const span = range.max - range.min;
  const step = slots > 1 ? size.width / (slots - 1) : 0;
  let path = '';
  let pen = false;
  points.forEach((point, i) => {
    const value = point.values[series] ?? null;
    if (value === null) {
      pen = false;
      return;
    }
    const clamped = Math.min(range.max, Math.max(range.min, value));
    const x = i * step;
    const y = size.height - ((clamped - range.min) / span) * size.height;
    // `h0` after a move draws a lone point as a dot (with round line caps).
    path += pen ? `L${x.toFixed(1)} ${y.toFixed(1)}` : `M${x.toFixed(1)} ${y.toFixed(1)}h0`;
    pen = true;
  });
  return path;
}
