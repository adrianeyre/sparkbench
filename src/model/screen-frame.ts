/**
 * A screen's picture as the solver sends it to the page (#173, #229–#233):
 * the pixels in one of a few layouts, so every screen, from the OLED to the
 * colour TFTs and the character LCDs, reaches the Bench the same way. The
 * sim makes frames and the scene draws them; both read this module, which
 * is plain data and maths (no DOM, no three.js).
 *
 * - `mono`: SSD1306 page layout (`bytes[x + (y >> 3) × width]`, bit `y & 7`),
 *   lit pixels in `palette[1]` on `palette[0]`.
 * - `indexed`: one byte per pixel, row by row, each a colour in `palette`
 *   (a character LCD's lit and unlit dots, an LED matrix's glow levels).
 * - `rgb565`: two bytes per pixel, row by row, high byte first, as a colour
 *   TFT holds them.
 */
export type ScreenFormat = 'mono' | 'indexed' | 'rgb565';

export interface ScreenFrame {
  /** Base64 of the frame bytes. */
  readonly frame: string;
  readonly width: number;
  readonly height: number;
  /** Absent means `mono`. */
  readonly format?: ScreenFormat;
  /** Colours as 0xRRGGBB: background then lit for `mono`, one per index for `indexed`. */
  readonly palette?: readonly number[];
  readonly on: boolean;
  readonly inverted: boolean;
}

/** An OLED's lit pixel and the dark glass: the `mono` default. */
export const MONO_PALETTE: readonly number[] = [0x06070a, 0xd9f1ff];

export function bytesToBase64(bytes: ArrayLike<number>): string {
  let s = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    const end = Math.min(bytes.length, i + CHUNK);
    const part: number[] = [];
    for (let j = i; j < end; j++) part.push(bytes[j]! & 0xff);
    s += String.fromCharCode(...part);
  }
  return btoa(s);
}

export function base64ToBytes(text: string): Uint8Array {
  const s = atob(text);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

/** RGB565 → 0xRRGGBB, each channel stretched to 8 bits. */
export function rgb565To888(c: number): number {
  const r = (c >> 11) & 0x1f;
  const g = (c >> 5) & 0x3f;
  const b = c & 0x1f;
  return (((r << 3) | (r >> 2)) << 16) | (((g << 2) | (g >> 4)) << 8) | ((b << 3) | (b >> 2));
}

/** 0xRRGGBB (or r, g, b) → RGB565, as `color565` does. */
export function rgb888To565(r: number, g: number, b: number): number {
  return ((r & 0xf8) << 8) | ((g & 0xfc) << 3) | ((b & 0xff) >> 3);
}

/**
 * The frame's pixels as 0xRRGGBB, row by row from the top (`width × height`),
 * or null when the screen shows nothing (off, or no frame).
 */
export function frameColours(frame: ScreenFrame | null): Uint32Array | null {
  if (!frame || !frame.on) return null;
  const { width, height } = frame;
  const bytes = base64ToBytes(frame.frame);
  const out = new Uint32Array(width * height);
  const format = frame.format ?? 'mono';
  if (format === 'mono') {
    const [off, on] = frame.palette ?? MONO_PALETTE;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const lit = ((bytes[x + (y >> 3) * width]! >> (y & 7)) & 1) === 1;
        out[y * width + x] = lit !== frame.inverted ? on! : off!;
      }
    return out;
  }
  if (format === 'indexed') {
    const palette = frame.palette ?? MONO_PALETTE;
    for (let i = 0; i < out.length; i++) out[i] = palette[bytes[i]!] ?? 0;
    return out;
  }
  for (let i = 0; i < out.length; i++) {
    const c = (bytes[2 * i]! << 8) | bytes[2 * i + 1]!;
    out[i] = rgb565To888(frame.inverted ? ~c & 0xffff : c);
  }
  return out;
}

/** Whether a frame shows anything: switched on with a pixel unlike the background. */
export function frameLit(frame: ScreenFrame): boolean {
  if (!frame.on) return false;
  const format = frame.format ?? 'mono';
  if (format === 'mono') {
    if (frame.inverted) return true;
    const bytes = base64ToBytes(frame.frame);
    return bytes.some((b) => b !== 0);
  }
  const colours = frameColours(frame);
  if (!colours || colours.length === 0) return false;
  const first = colours[0]!;
  return colours.some((c) => c !== first) || (format === 'rgb565' && first !== 0);
}
