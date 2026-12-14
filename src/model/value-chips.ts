/**
 * Value chips (#251, ADR-0086): values in a sample Program (a delay, an
 * angle, a threshold, a colour) that a Template or Mission marks as safe to
 * tweak. The code editor shows each one as a clickable token with a slider,
 * swatch, choice or toggle; the value itself only ever lives in the Program's
 * text.
 *
 * A chip is found by its context, not by a position: the text just before the
 * value (`match.before`, such as `delay(`) and which occurrence of it to use.
 * So a chip still finds its value after the value is changed, after a save and
 * reload, and after an Undo. When the text no longer has that context, or the
 * value there no longer parses as the chip's kind or is out of its range, the
 * chip quietly isn't there: the text stays as it is.
 *
 * Plain data and plain functions: no editor, no DOM, so they run in Node, in
 * the content checks and in the editor alike.
 */

export const VALUE_CHIP_KINDS = ['number', 'colour', 'choice', 'boolean'] as const;
export type ValueChipKind = (typeof VALUE_CHIP_KINDS)[number];

/**
 * What a chip is called. A closed list, so each has a translated message
 * (`code.chips.label.*`) and content carries no user-facing words.
 */
export const VALUE_CHIP_LABELS = [
  'onTime',
  'offTime',
  'pause',
  'angle',
  'startAngle',
  'endAngle',
  'lightThreshold',
  'distance',
  'brightnessDivider',
  'frequency',
  'colour',
  'level',
  'background',
  'width',
  'across',
  'down',
] as const;
export type ValueChipLabel = (typeof VALUE_CHIP_LABELS)[number];

/** The unit a number chip is in (`code.chips.unit.*`). */
export const VALUE_CHIP_UNITS = [
  'milliseconds',
  'degrees',
  'centimetres',
  'hertz',
  'pixels',
] as const;
export type ValueChipUnit = (typeof VALUE_CHIP_UNITS)[number];

export interface ValueChip {
  /** Unique among the chips of one Program. */
  readonly id: string;
  readonly kind: ValueChipKind;
  readonly label: ValueChipLabel;
  /** Where the value is: just after the `occurrence`-th (1-based, default 1) `before`. */
  readonly match: { readonly before: string; readonly occurrence?: number };
  /** A number chip's unit. */
  readonly unit?: ValueChipUnit;
  /** A number chip's range and slider step (default 1). */
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  /** A choice chip's literals, exactly as they are written in the Program. */
  readonly options?: readonly string[];
  /** The Component (by id) the value affects, highlighted on the Bench with the chip. */
  readonly componentId?: string;
}

export type ValueChipValue = number | string | boolean;

/** A chip found in a Program's text. */
export interface PlacedChip {
  readonly chip: ValueChip;
  /** The value's text runs from `from` to `to`. */
  readonly from: number;
  readonly to: number;
  readonly text: string;
  /** A number, a `#rrggbb` colour, a choice's literal, or true/false. */
  readonly value: ValueChipValue;
}

/** Text a chip can be read from: a string (`textOf`) or a CodeMirror document. */
export interface ChipText {
  readonly length: number;
  sliceString(from: number, to?: number): string;
}

export function textOf(text: string): ChipText {
  return { length: text.length, sliceString: (from, to) => text.slice(from, to) };
}

/** How far after its start a value's text may run (enough for any literal). */
const LOOKAHEAD = 64;

const NUMBER = /^-?\d+(?:\.\d+)?/;
const COLOUR = /^(#|0x|0X)([0-9a-fA-F]{6})(?![0-9a-zA-Z_])/;
const BOOLEAN = /^(true|false|True|False|HIGH|LOW)(?![0-9a-zA-Z_])/;
const WORD_CHAR = /[0-9A-Za-z_]/;

/** The value at the start of `rest`, as the chip's kind, or null. */
function parseValue(chip: ValueChip, rest: string): { text: string; value: ValueChipValue } | null {
  switch (chip.kind) {
    case 'number': {
      const found = NUMBER.exec(rest);
      if (!found || WORD_CHAR.test(rest.charAt(found[0].length))) return null;
      const value = Number(found[0]);
      if (chip.min !== undefined && value < chip.min) return null;
      if (chip.max !== undefined && value > chip.max) return null;
      return { text: found[0], value };
    }
    case 'colour': {
      const found = COLOUR.exec(rest);
      return found ? { text: found[0], value: `#${found[2]!.toLowerCase()}` } : null;
    }
    case 'boolean': {
      const found = BOOLEAN.exec(rest);
      if (!found) return null;
      const word = found[1]!;
      return { text: word, value: word === 'true' || word === 'True' || word === 'HIGH' };
    }
    case 'choice': {
      // The longest option that fits, so `INPUT_PULLUP` wins over `INPUT`.
      const options = [...(chip.options ?? [])].sort((a, b) => b.length - a.length);
      for (const option of options) {
        if (!rest.startsWith(option)) continue;
        const next = rest.charAt(option.length);
        const last = option.charAt(option.length - 1);
        if (WORD_CHAR.test(last) && WORD_CHAR.test(next)) continue;
        return { text: option, value: option };
      }
      return null;
    }
  }
}

/**
 * The chip whose value starts at `from`, or null when the text there no longer
 * fits it: its context isn't just before, or the value doesn't parse as its
 * kind or is out of range.
 */
export function readChipAt(doc: ChipText, from: number, chip: ValueChip): PlacedChip | null {
  const before = chip.match.before;
  if (from < before.length || from > doc.length) return null;
  if (doc.sliceString(from - before.length, from) !== before) return null;
  const parsed = parseValue(chip, doc.sliceString(from, Math.min(doc.length, from + LOOKAHEAD)));
  if (!parsed) return null;
  return { chip, from, to: from + parsed.text.length, text: parsed.text, value: parsed.value };
}

/** Finds one chip in a Program by its context, or null. */
export function findChip(doc: ChipText, chip: ValueChip): PlacedChip | null {
  const before = chip.match.before;
  if (before.length === 0) return null;
  const text = doc.sliceString(0, doc.length);
  let at = -1;
  for (let n = 0; n < (chip.match.occurrence ?? 1); n += 1) {
    at = text.indexOf(before, at + 1);
    if (at < 0) return null;
  }
  return readChipAt(doc, at + before.length, chip);
}

/** Every chip that is in the Program, in text order; overlapping ones after the first are left out. */
export function resolveChips(doc: ChipText, chips: readonly ValueChip[]): PlacedChip[] {
  const placed = chips
    .map((chip) => findChip(doc, chip))
    .filter((p): p is PlacedChip => p !== null)
    .sort((a, b) => a.from - b.from);
  const out: PlacedChip[] = [];
  for (const p of placed) {
    const last = out[out.length - 1];
    if (!last || p.from >= last.to) out.push(p);
  }
  return out;
}

/** Decimal places of a step such as 0.5 or 0.01. */
function decimals(step: number): number {
  const text = String(step);
  const dot = text.indexOf('.');
  return dot < 0 ? 0 : text.length - dot - 1;
}

/** A number chip's value, kept in range and on its step. */
export function clampChipNumber(chip: ValueChip, value: number): number {
  const min = chip.min ?? -Infinity;
  const max = chip.max ?? Infinity;
  const step = chip.step ?? 1;
  const base = Number.isFinite(min) ? min : 0;
  const stepped = base + Math.round((value - base) / step) * step;
  const clamped = Math.min(max, Math.max(min, stepped));
  return Number(clamped.toFixed(decimals(step)));
}

/**
 * The text for a new value, written the way the old one was: a colour keeps
 * its `#` or `0x` and its letter case, a true/false keeps `HIGH`/`LOW`,
 * `true`/`false` or `True`/`False`.
 */
export function formatChipValue(placed: PlacedChip, value: ValueChipValue): string {
  const { chip, text } = placed;
  switch (chip.kind) {
    case 'number': {
      const n = clampChipNumber(chip, Number(value));
      return n.toFixed(decimals(chip.step ?? 1));
    }
    case 'colour': {
      const hex = String(value).replace(/^#/, '').slice(0, 6);
      const prefix = text.startsWith('#') ? '#' : text.slice(0, 2);
      const upper = /[A-F]/.test(text.slice(prefix.length));
      return prefix + (upper ? hex.toUpperCase() : hex.toLowerCase());
    }
    case 'boolean': {
      const on = Boolean(value);
      if (text === 'HIGH' || text === 'LOW') return on ? 'HIGH' : 'LOW';
      if (text === 'True' || text === 'False') return on ? 'True' : 'False';
      return on ? 'true' : 'false';
    }
    case 'choice':
      return (chip.options ?? []).includes(String(value)) ? String(value) : text;
  }
}

/** The placed chip containing (or touching) a position, if any. */
export function chipAtPosition(
  placed: readonly PlacedChip[],
  position: number,
): PlacedChip | undefined {
  return placed.find((p) => position >= p.from && position <= p.to);
}

/** Problems with a chip's own fields (not where it is): for the save format and content checks. */
export function chipSpecProblems(chip: ValueChip): string[] {
  const problems: string[] = [];
  const has = (key: keyof ValueChip) => chip[key] !== undefined;
  if (chip.match.before.length === 0) problems.push(`chip ${chip.id}: match.before is empty`);
  if (chip.kind === 'number') {
    if (chip.min === undefined || chip.max === undefined)
      problems.push(`chip ${chip.id}: a number chip needs min and max`);
    else if (chip.min >= chip.max) problems.push(`chip ${chip.id}: min must be below max`);
    if (chip.step !== undefined && chip.step <= 0)
      problems.push(`chip ${chip.id}: step must be above 0`);
  } else if (has('min') || has('max') || has('step') || has('unit')) {
    problems.push(`chip ${chip.id}: only a number chip has min, max, step or unit`);
  }
  if (chip.kind === 'choice') {
    const options = chip.options ?? [];
    if (options.length < 2) problems.push(`chip ${chip.id}: a choice chip needs 2 or more options`);
    if (new Set(options).size !== options.length) problems.push(`chip ${chip.id}: options repeat`);
    if (options.some((o) => o.length === 0)) problems.push(`chip ${chip.id}: an option is empty`);
  } else if (has('options')) {
    problems.push(`chip ${chip.id}: only a choice chip has options`);
  }
  return problems;
}
