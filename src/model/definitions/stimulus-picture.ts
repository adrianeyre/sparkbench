/**
 * The picture Stimulus (#279, ADR-0114): what a camera sees.
 *
 * A camera's Stimulus is one of a small set of built-in pictures, chosen
 * during a Run. Its value is a plain number, the picture's index in
 * `PICTURES`, so it travels every Stimulus path unchanged (the worker
 * message, the engine's event log, content and Mission plays). The list is
 * append-only: a picture keeps its index for ever.
 *
 * Each picture is drawn procedurally, as a function from a point (`u` across,
 * `v` down, both 0–1) to an sRGB colour, so a camera of any resolution reads
 * it: `renderPicture` gives the frame a sensor would send (greyscale, RGB565
 * or RGB888), and `pictureStimulus` reads the Stimulus from a digital block's
 * Stimuli. The UI draws the same function into its thumbnails.
 */
import type { Rgb } from './lights';
import type { StimulusValue } from './types';

/** A built-in picture: its id (the UI names it) and how it looks at a point. */
export interface Picture {
  readonly id: string;
  /** The colour at (`u`, `v`): `u` 0 (left) to 1 (right), `v` 0 (top) to 1 (bottom). */
  readonly at: (u: number, v: number) => Rgb;
}

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const inCircle = (u: number, v: number, cu: number, cv: number, r: number) =>
  (u - cu) ** 2 + (v - cv) ** 2 <= r * r;

/** A plain wall: the empty view. */
const wall = (u: number, v: number): Rgb =>
  mix([214, 210, 200], [182, 178, 168], v * 0.8 + u * 0.1);

/** A smiling face, close up, on a blue background. */
function face(u: number, v: number): Rgb {
  if (!inCircle(u, v, 0.5, 0.52, 0.36)) return mix([70, 120, 190], [40, 80, 150], v);
  if (inCircle(u, v, 0.37, 0.42, 0.045) || inCircle(u, v, 0.63, 0.42, 0.045)) return [40, 30, 28];
  // The smile: a band of a circle below the eyes.
  const d = Math.hypot(u - 0.5, v - 0.5);
  if (v > 0.6 && d > 0.17 && d < 0.21) return [150, 50, 50];
  // Hair across the top.
  if (v < 0.3) return [80, 50, 30];
  return [222, 176, 140];
}

/** A person standing at a door: a dark figure against a pale door. */
function person(u: number, v: number): Rgb {
  const door = mix([226, 214, 186], [196, 184, 158], v);
  const head = inCircle(u, v, 0.5, 0.27, 0.11);
  const body = v > 0.38 && Math.abs(u - 0.5) < 0.2 + (v - 0.38) * 0.25;
  if (head) return [70, 52, 44];
  if (body) return [38, 52, 88];
  return u < 0.08 || u > 0.92 ? [120, 92, 60] : door;
}

/** A red ball on grass. */
function redBall(u: number, v: number): Rgb {
  if (inCircle(u, v, 0.5, 0.55, 0.22)) {
    // A highlight up and to the left.
    const light = 1 - Math.min(1, Math.hypot(u - 0.43, v - 0.47) / 0.3);
    return mix([170, 20, 20], [250, 120, 110], light * 0.7);
  }
  return v < 0.35
    ? mix([150, 200, 240], [200, 225, 245], v / 0.35)
    : mix([70, 150, 60], [40, 110, 40], v);
}

/** A sunset over the sea: warm sky, a low sun, dark water. */
function sunset(u: number, v: number): Rgb {
  if (v > 0.68) return mix([40, 40, 80], [16, 16, 40], (v - 0.68) / 0.32);
  if (inCircle(u, v, 0.5, 0.62, 0.12)) return [255, 214, 120];
  return mix([120, 60, 140], [250, 140, 60], v / 0.68);
}

/** Night: almost black, with a few dim lights. */
function night(u: number, v: number): Rgb {
  const star =
    inCircle(u, v, 0.2, 0.2, 0.01) ||
    inCircle(u, v, 0.7, 0.15, 0.01) ||
    inCircle(u, v, 0.45, 0.35, 0.008);
  if (star) return [120, 120, 110];
  return mix([12, 14, 26], [6, 6, 10], v);
}

/** Seven colour bars, as a test card: white, yellow, cyan, green, magenta, red, blue. */
const BARS: readonly Rgb[] = [
  [235, 235, 235],
  [235, 235, 16],
  [16, 235, 235],
  [16, 235, 16],
  [235, 16, 235],
  [235, 16, 16],
  [16, 16, 235],
];
const colourBars = (u: number): Rgb => BARS[Math.min(6, Math.max(0, Math.floor(u * 7)))]!;

/**
 * The built-in pictures, in index order. Append only: a picture's index is
 * its Stimulus value, in saved content and Mission plays.
 */
export const PICTURES: readonly Picture[] = [
  { id: 'wall', at: wall },
  { id: 'face', at: face },
  { id: 'person', at: person },
  { id: 'redBall', at: redBall },
  { id: 'sunset', at: sunset },
  { id: 'night', at: night },
  { id: 'colourBars', at: (u) => colourBars(u) },
];

export type PictureId = 'wall' | 'face' | 'person' | 'redBall' | 'sunset' | 'night' | 'colourBars';

/** A picture's index by id (for content and tests); throws on an unknown id. */
export function pictureIndex(id: PictureId): number {
  const index = PICTURES.findIndex((p) => p.id === id);
  if (index < 0) throw new Error(`No picture ${id}`);
  return index;
}

/** Whether a value is a picture Stimulus value: a whole number naming a built-in picture. */
export function isPictureValue(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) < PICTURES.length;
}

/** The pixel formats a camera sends a frame in. */
export type PixelFormat = 'grayscale' | 'rgb565' | 'rgb888';

/** Bytes per pixel in each format. */
export const BYTES_PER_PIXEL: Readonly<Record<PixelFormat, number>> = {
  grayscale: 1,
  rgb565: 2,
  rgb888: 3,
};

/** Rec. 601 luma (0–255), as a camera's greyscale mode gives it. */
export const luma = ([r, g, b]: Rgb): number => 0.299 * r + 0.587 * g + 0.114 * b;

/**
 * A frame of a picture, `width` × `height` pixels, row by row from the top
 * left: one byte per pixel for greyscale, two (big-endian RGB565, as an
 * OV2640 or OV7670 sends them) or three (R, G, B). Each pixel is the average
 * of four samples, so small frames don't alias the edges.
 */
export function renderPicture(
  index: number,
  width: number,
  height: number,
  format: PixelFormat = 'grayscale',
): Uint8Array {
  const picture = PICTURES[isPictureValue(index) ? index : 0]!;
  const w = Math.max(1, Math.floor(width));
  const h = Math.max(1, Math.floor(height));
  const out = new Uint8Array(w * h * BYTES_PER_PIXEL[format]);
  let o = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (const [dx, dy] of [
        [0.25, 0.25],
        [0.75, 0.25],
        [0.25, 0.75],
        [0.75, 0.75],
      ] as const) {
        const c = picture.at((x + dx) / w, (y + dy) / h);
        r += c[0] / 4;
        g += c[1] / 4;
        b += c[2] / 4;
      }
      const c: Rgb = [Math.round(r), Math.round(g), Math.round(b)];
      if (format === 'grayscale') out[o++] = Math.round(luma(c));
      else if (format === 'rgb888') {
        out[o++] = c[0];
        out[o++] = c[1];
        out[o++] = c[2];
      } else {
        const v = ((c[0] >> 3) << 11) | ((c[1] >> 2) << 5) | (c[2] >> 3);
        out[o++] = v >> 8;
        out[o++] = v & 0xff;
      }
    }
  return out;
}

/** What a camera reads of its picture Stimulus. */
export interface PictureReading {
  readonly index: number;
  readonly id: string;
  /** The colour at a point (`u`, `v` 0–1). */
  at(u: number, v: number): Rgb;
  /** A frame of it (see `renderPicture`). */
  render(width: number, height: number, format?: PixelFormat): Uint8Array;
  /** Its average brightness, 0–255 (Rec. 601 luma over a 16 × 16 grid). */
  readonly brightness: number;
}

/**
 * A picture Stimulus as a camera's logic reads it from its Stimuli (a digital
 * block's `ctx.stimuli`): the chosen picture, or `fallback`'s (the wall) when
 * the Stimulus is missing or not a picture.
 */
export function pictureStimulus(
  stimuli: Readonly<Record<string, StimulusValue>> | undefined,
  name = 'picture',
  fallback = 0,
): PictureReading {
  const value = stimuli?.[name];
  const index = isPictureValue(value) ? value : fallback;
  const picture = PICTURES[index]!;
  const grid = renderPicture(index, 16, 16, 'grayscale');
  return {
    index,
    id: picture.id,
    at: picture.at,
    render: (width, height, format = 'grayscale') => renderPicture(index, width, height, format),
    brightness: grid.reduce((a, b) => a + b, 0) / grid.length,
  };
}
