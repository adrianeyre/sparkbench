/**
 * A small animated-GIF encoder for Bench recordings (#111). Everything runs in
 * the browser; nothing is uploaded. Frames are mapped to a fixed 6×7×6 colour
 * cube (252 colours) without dithering, which keeps frames stable and small,
 * and LZW-compressed as GIF89a requires.
 *
 * Framework-free and DOM-free, so it is unit-tested in Node.
 */

/** Recording limits, shown to the user and enforced by `GifRecorder`. */
export const GIF_LIMITS = {
  /** Longest recording, in seconds. */
  maxSeconds: 5,
  /** Frames per second. */
  fps: 10,
  /** Frames are scaled down to at most this width (pixels). */
  maxWidth: 480,
  /** Largest file: no frame is added that would take it past this (bytes). */
  maxBytes: 8 * 1024 * 1024,
} as const;

const LEVELS = { r: 6, g: 7, b: 6 } as const;

/** The fixed palette: 252 colours of the 6×7×6 cube, padded to 256 with black. */
export function palette(): Uint8Array {
  const out = new Uint8Array(256 * 3);
  let i = 0;
  for (let r = 0; r < LEVELS.r; r++)
    for (let g = 0; g < LEVELS.g; g++)
      for (let b = 0; b < LEVELS.b; b++) {
        out[i++] = Math.round((r * 255) / (LEVELS.r - 1));
        out[i++] = Math.round((g * 255) / (LEVELS.g - 1));
        out[i++] = Math.round((b * 255) / (LEVELS.b - 1));
      }
  return out;
}

/** Palette index of each RGBA pixel. */
export function indexPixels(rgba: Uint8Array | Uint8ClampedArray): Uint8Array {
  const out = new Uint8Array(rgba.length / 4);
  for (let p = 0, i = 0; p < out.length; p++, i += 4) {
    const r = Math.round((rgba[i]! * (LEVELS.r - 1)) / 255);
    const g = Math.round((rgba[i + 1]! * (LEVELS.g - 1)) / 255);
    const b = Math.round((rgba[i + 2]! * (LEVELS.b - 1)) / 255);
    out[p] = (r * LEVELS.g + g) * LEVELS.b + b;
  }
  return out;
}

/** Growable byte buffer. */
class Bytes {
  #data = new Uint8Array(4096);
  length = 0;

  push(...bytes: number[]): void {
    for (const b of bytes) this.byte(b);
  }

  byte(b: number): void {
    if (this.length === this.#data.length) {
      const bigger = new Uint8Array(this.#data.length * 2);
      bigger.set(this.#data);
      this.#data = bigger;
    }
    this.#data[this.length++] = b & 0xff;
  }

  word(w: number): void {
    this.byte(w & 0xff);
    this.byte(w >> 8);
  }

  bytes(): Uint8Array {
    return this.#data.slice(0, this.length);
  }
}

/** LZW-compresses palette indices into GIF data sub-blocks (min code size 8). */
export function lzw(indices: Uint8Array, minCodeSize = 8): Uint8Array {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const out = new Bytes();
  let block: number[] = [];
  const flushBlock = () => {
    if (block.length === 0) return;
    out.byte(block.length);
    out.push(...block);
    block = [];
  };
  let acc = 0;
  let bits = 0;
  let codeSize = minCodeSize + 1;
  const emit = (code: number) => {
    acc |= code << bits;
    bits += codeSize;
    while (bits >= 8) {
      block.push(acc & 0xff);
      if (block.length === 255) flushBlock();
      acc >>>= 8;
      bits -= 8;
    }
  };

  let nextCode = eoiCode + 1;
  let table = new Map<number, number>();
  emit(clearCode);
  if (indices.length === 0) {
    emit(eoiCode);
  } else {
    let prefix = indices[0]!;
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i]!;
      const key = (prefix << 8) | k;
      const code = table.get(key);
      if (code !== undefined) {
        prefix = code;
        continue;
      }
      emit(prefix);
      if (nextCode === 4096) {
        emit(clearCode);
        nextCode = eoiCode + 1;
        codeSize = minCodeSize + 1;
        table = new Map();
      } else {
        if (nextCode >= 1 << codeSize) codeSize++;
        table.set(key, nextCode++);
      }
      prefix = k;
    }
    emit(prefix);
    emit(eoiCode);
  }
  if (bits > 0) block.push(acc & 0xff);
  flushBlock();
  out.byte(0); // block terminator
  return out.bytes();
}

/** Builds an animated GIF frame by frame, refusing frames that would pass the size cap. */
export class GifEncoder {
  readonly width: number;
  readonly height: number;
  readonly maxBytes: number;
  readonly #frames: Uint8Array[] = [];
  #size: number;

  constructor(width: number, height: number, maxBytes: number = GIF_LIMITS.maxBytes) {
    this.width = width;
    this.height = height;
    this.maxBytes = maxBytes;
    this.#size = this.#header().length + 1;
  }

  get frameCount(): number {
    return this.#frames.length;
  }

  /** Bytes the finished file would have now. */
  get size(): number {
    return this.#size;
  }

  /**
   * Adds a frame (RGBA, `width` × `height`) shown for `delayMs`. Returns false,
   * adding nothing, if the file would grow past `maxBytes`.
   */
  addFrame(rgba: Uint8Array | Uint8ClampedArray, delayMs: number): boolean {
    if (rgba.length !== this.width * this.height * 4) throw new Error('Frame size mismatch');
    const frame = new Bytes();
    // Graphic control extension: no transparency, frame delay in hundredths of a second.
    const delay = Math.max(2, Math.round(delayMs / 10));
    frame.push(0x21, 0xf9, 0x04, 0x04);
    frame.word(delay);
    frame.push(0x00, 0x00);
    // Image descriptor: the whole canvas, global palette.
    frame.byte(0x2c);
    frame.word(0);
    frame.word(0);
    frame.word(this.width);
    frame.word(this.height);
    frame.byte(0x00);
    frame.byte(8); // LZW minimum code size
    const data = frame.bytes();
    const pixels = lzw(indexPixels(rgba));
    const length = data.length + pixels.length;
    if (this.#size + length > this.maxBytes) return false;
    const whole = new Uint8Array(length);
    whole.set(data);
    whole.set(pixels, data.length);
    this.#frames.push(whole);
    this.#size += length;
    return true;
  }

  #header(): Uint8Array {
    const h = new Bytes();
    for (const c of 'GIF89a') h.byte(c.charCodeAt(0));
    h.word(this.width);
    h.word(this.height);
    h.push(0xf7, 0x00, 0x00); // global colour table, 256 entries
    for (const b of palette()) h.byte(b);
    // NETSCAPE2.0 application extension: loop forever.
    h.push(0x21, 0xff, 0x0b);
    for (const c of 'NETSCAPE2.0') h.byte(c.charCodeAt(0));
    h.push(0x03, 0x01, 0x00, 0x00, 0x00);
    return h.bytes();
  }

  /** The finished GIF file. */
  finish(): Uint8Array<ArrayBuffer> {
    const header = this.#header();
    const out = new Uint8Array(this.#size);
    out.set(header);
    let at = header.length;
    for (const f of this.#frames) {
      out.set(f, at);
      at += f.length;
    }
    out[at] = 0x3b; // trailer
    return out;
  }
}

/** Frame size for a recording: the Bench's aspect ratio, at most `maxWidth` wide, even dimensions. */
export function recordingSize(
  canvasWidth: number,
  canvasHeight: number,
  maxWidth: number = GIF_LIMITS.maxWidth,
): { width: number; height: number } {
  const scale = Math.min(1, maxWidth / Math.max(1, canvasWidth));
  const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);
  return { width: even(canvasWidth * scale), height: even(canvasHeight * scale) };
}
