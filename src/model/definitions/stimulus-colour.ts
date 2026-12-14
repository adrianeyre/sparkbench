/**
 * The colour Stimulus (#222, ADR-0088): a colour in front of a colour sensor.
 *
 * The value is plain data (`ColourValue`): sRGB `r`, `g`, `b` as whole
 * numbers 0–255 and a `brightness` 0–1, so it crosses to the solver worker
 * unchanged and content can write it as JSON. Sensor logic reads it with
 * `colourStimulus`, which also works out the linear-light channels.
 */
import { isPictureValue } from './stimulus-picture';
import type { ColourValue, StimulusSchema, StimulusValue } from './types';

/** Whether a value is a well-formed colour: whole-number channels 0–255, brightness 0–1. */
export function isColourValue(value: unknown): value is ColourValue {
  if (typeof value !== 'object' || value === null) return false;
  const c = value as Record<string, unknown>;
  const channel = (x: unknown) => Number.isInteger(x) && (x as number) >= 0 && (x as number) <= 255;
  return (
    channel(c.r) &&
    channel(c.g) &&
    channel(c.b) &&
    typeof c.brightness === 'number' &&
    c.brightness >= 0 &&
    c.brightness <= 1
  );
}

const clamp = (x: number, lo: number, hi: number) =>
  Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : lo;

/** A colour value, channels rounded and clamped to 0–255 and brightness to 0–1. */
export function colourValue(r: number, g: number, b: number, brightness = 1): ColourValue {
  return Object.freeze({
    r: Math.round(clamp(r, 0, 255)),
    g: Math.round(clamp(g, 0, 255)),
    b: Math.round(clamp(b, 0, 255)),
    brightness: clamp(brightness, 0, 1),
  });
}

/** `#rrggbb` (lower case) for a colour's sRGB channels; brightness is left out. */
export function colourHex(colour: ColourValue): string {
  const two = (x: number) =>
    Math.round(clamp(x, 0, 255))
      .toString(16)
      .padStart(2, '0');
  return `#${two(colour.r)}${two(colour.g)}${two(colour.b)}`;
}

/** Reads `#rrggbb` or `#rgb` (any case), or null when it isn't one. */
export function parseColourHex(
  hex: string,
): { readonly r: number; readonly g: number; readonly b: number } | null {
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(hex.trim());
  if (short) {
    const [r, g, b] = short.slice(1).map((d) => parseInt(d + d, 16)) as [number, number, number];
    return { r, g, b };
  }
  const long = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!long) return null;
  const [r, g, b] = long.slice(1).map((d) => parseInt(d, 16)) as [number, number, number];
  return { r, g, b };
}

/** One sRGB channel (0–255) as linear light (0–1): the IEC 61966-2-1 transfer function. */
export function srgbToLinear(channel: number): number {
  const c = clamp(channel, 0, 255) / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/**
 * What a colour sensor sees of a colour Stimulus. `r`, `g`, `b` and
 * `brightness` are the value as set; `red`, `green` and `blue` are linear
 * light 0–1 already scaled by `brightness` (what a photodiode behind a
 * colour filter measures, before the sensor's own gain), and `clear` is the
 * same for an unfiltered photodiode: the relative luminance (Rec. 709 weights).
 */
export interface ColourReading extends ColourValue {
  readonly red: number;
  readonly green: number;
  readonly blue: number;
  readonly clear: number;
}

export function colourReading(colour: ColourValue): ColourReading {
  const k = clamp(colour.brightness, 0, 1);
  const red = srgbToLinear(colour.r) * k;
  const green = srgbToLinear(colour.g) * k;
  const blue = srgbToLinear(colour.b) * k;
  return {
    r: colour.r,
    g: colour.g,
    b: colour.b,
    brightness: k,
    red,
    green,
    blue,
    clear: 0.2126 * red + 0.7152 * green + 0.0722 * blue,
  };
}

const BLACK_UNLIT: ColourValue = Object.freeze({ r: 0, g: 0, b: 0, brightness: 0 });

/**
 * A colour Stimulus as a sensor's logic reads it from its Stimuli (a digital
 * block's `ctx.stimuli` or `element.stimuli`): the reading, or `fallback`'s
 * (default black, unlit) when the Stimulus is missing or not a colour.
 */
export function colourStimulus(
  stimuli: Readonly<Record<string, StimulusValue>> | undefined,
  name = 'colour',
  fallback: ColourValue = BLACK_UNLIT,
): ColourReading {
  const value = stimuli?.[name];
  return colourReading(isColourValue(value) ? value : fallback);
}

/** The swatch picker's presets (#222), fully lit. The UI names them. */
export const COLOUR_PRESETS = [
  { id: 'red', value: colourValue(0xd3, 0x2f, 0x2f) },
  { id: 'green', value: colourValue(0x2e, 0x9e, 0x44) },
  { id: 'blue', value: colourValue(0x1e, 0x5b, 0xd6) },
  { id: 'yellow', value: colourValue(0xf5, 0xd9, 0x0a) },
  { id: 'white', value: colourValue(0xff, 0xff, 0xff) },
  { id: 'black', value: colourValue(0x1a, 0x1a, 0x1a) },
  { id: 'skin', value: colourValue(0xc5, 0x8c, 0x6b) },
  { id: 'ripeTomato', value: colourValue(0xd8, 0x34, 0x1f) },
  { id: 'unripeTomato', value: colourValue(0x7f, 0xa8, 0x3a) },
] as const;

export type ColourPresetId = (typeof COLOUR_PRESETS)[number]['id'];

/** The preset with exactly this colour's channels (any brightness), if any. */
export function colourPresetOf(colour: ColourValue): ColourPresetId | undefined {
  return COLOUR_PRESETS.find(
    (p) => p.value.r === colour.r && p.value.g === colour.g && p.value.b === colour.b,
  )?.id;
}

/** Whether two colour values are the same. */
export function sameColour(a: ColourValue, b: ColourValue): boolean {
  return a.r === b.r && a.g === b.g && a.b === b.b && a.brightness === b.brightness;
}

/**
 * Why a value can't be given to a Stimulus with this schema (content and
 * Mission plays, #222), or null when it can: `type` for the wrong kind of
 * value, `range` for a number outside the slider or a malformed colour.
 */
export function stimulusValueProblem(
  schema: StimulusSchema,
  value: unknown,
): 'type' | 'range' | null {
  switch (schema.type) {
    case 'boolean':
      return typeof value === 'boolean' ? null : 'type';
    case 'number':
      if (typeof value !== 'number') return 'type';
      return value < schema.min || value > schema.max ? 'range' : null;
    case 'colour':
      if (typeof value !== 'object' || value === null) return 'type';
      return isColourValue(value) ? null : 'range';
    case 'keys':
      // A key's index, or −1 for none held (#234).
      if (typeof value !== 'number') return 'type';
      return Number.isInteger(value) && value >= -1 && value < schema.keys.length ? null : 'range';
    case 'choice':
      // An option's index (#241).
      if (typeof value !== 'number') return 'type';
      return Number.isInteger(value) && value >= 0 && value < schema.options.length
        ? null
        : 'range';
    case 'picture':
      // A built-in picture's index (#279, ADR-0114).
      if (typeof value !== 'number') return 'type';
      return isPictureValue(value) ? null : 'range';
  }
}

/** A Stimulus value as short text, for the digital engine's event log: `#rrggbb@0.8` for a colour. */
export function stimulusText(value: StimulusValue): boolean | number | string {
  return typeof value === 'object' ? `${colourHex(value)}@${value.brightness}` : value;
}
