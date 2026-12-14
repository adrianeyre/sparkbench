import type { ScreenFormat } from '../model';

/**
 * The #284 screens' controller chips, as `spiDevice` (`panels.ts`) drives
 * them from the bytes a library sends: the ST7920 graphic LCD in its serial
 * mode, and an APA102 LED strip's frames. Plain state machines over bytes,
 * so they are tested on their own.
 */

/** A picture as `panels.ts` sends it (its `Frame`). */
export interface ControllerFrame {
  readonly bytes: ArrayLike<number>;
  readonly width: number;
  readonly height: number;
  readonly format: ScreenFormat;
  readonly palette?: readonly number[];
  readonly on: boolean;
}

// ---- ST7920 (128×64 graphic LCD, serial) ------------------------------------------------

/** The ST7920's glass and pixels, backlight on and off, by the `colour` param (blue, green). */
export const ST7920_COLOURS: readonly {
  readonly lit: readonly [number, number];
  readonly dark: readonly [number, number];
}[] = [
  { lit: [0x2346d8, 0xeaf2ff], dark: [0x0d1a4a, 0x55607a] },
  { lit: [0xa4cf3a, 0x1d2a12], dark: [0x4a5a2a, 0x1d2a12] },
];

/**
 * An ST7920 in serial mode: each transfer starts with a sync byte (five 1s,
 * R/W, RS, 0: 0xF8 for a command, 0xFA for data), then each byte as two,
 * its high nibble then its low nibble, each in the top four bits. The
 * extended instruction set (function set with RE = 1) turns on graphics
 * (G = 1) and takes a GDRAM address: vertical (0–31) then horizontal word
 * (0–15); the 16-bit words of the upper half's rows come first (words 0–7),
 * the lower half's (rows 32–63) after (words 8–15).
 */
export class St7920 {
  /** One byte per pixel, row by row: 1 dark. */
  readonly pixels = new Uint8Array(128 * 64);
  extended = false;
  graphics = false;
  displayOn = false;
  #rs = false;
  /** 0: waiting for a sync byte; 1: the high nibble; 2: the low nibble. */
  #phase = 0;
  #high = 0;
  #y = 0;
  #x = 0;
  /** The next GDRAM address byte is the vertical one. */
  #addressVertical = true;
  /** The next data byte is a word's high byte. */
  #highByte = true;
  changed = true;

  reset(): void {
    this.pixels.fill(0);
    this.extended = false;
    this.graphics = false;
    this.displayOn = false;
    this.#phase = 0;
    this.#y = 0;
    this.#x = 0;
    this.#addressVertical = true;
    this.#highByte = true;
    this.changed = true;
  }

  /** Bytes as they arrive on SID while CS is high. */
  receive(bytes: ArrayLike<number>): void {
    for (let i = 0; i < bytes.length; i++) {
      const b = bytes[i]! & 0xff;
      // A sync byte: 11111, R/W, RS, 0. Nibble bytes never have their low four bits set.
      if ((b & 0xf9) === 0xf8) {
        this.#rs = (b & 0x02) !== 0;
        this.#phase = (b & 0x04) === 0 ? 1 : 0;
        continue;
      }
      if (this.#phase === 1) {
        this.#high = b & 0xf0;
        this.#phase = 2;
      } else if (this.#phase === 2) {
        const value = this.#high | ((b >> 4) & 0x0f);
        this.#phase = 1;
        if (this.#rs) this.#data(value);
        else this.#command(value);
      }
    }
  }

  #command(c: number): void {
    this.changed = true;
    // Function set: 001 DL x RE G x (G only in the extended set).
    if ((c & 0xe0) === 0x20) {
      this.extended = (c & 0x04) !== 0;
      if (this.extended) this.graphics = (c & 0x02) !== 0;
      return;
    }
    if (this.extended) {
      if ((c & 0x80) !== 0) {
        if (this.#addressVertical) this.#y = c & 0x3f;
        else {
          this.#x = c & 0x0f;
          this.#highByte = true;
        }
        this.#addressVertical = !this.#addressVertical;
      }
      return;
    }
    // Basic set: display control 00001 D C B, clear (text RAM only).
    if ((c & 0xf8) === 0x08) this.displayOn = (c & 0x04) !== 0;
    this.#addressVertical = true;
  }

  #data(v: number): void {
    this.#addressVertical = true;
    const row = this.#y + (this.#x >= 8 ? 32 : 0);
    const col = (this.#x & 7) * 16 + (this.#highByte ? 0 : 8);
    if (row < 64)
      for (let bit = 0; bit < 8; bit++) this.pixels[row * 128 + col + bit] = (v >> (7 - bit)) & 1;
    if (this.#highByte) this.#highByte = false;
    else {
      this.#highByte = true;
      this.#x = (this.#x + 1) & 0x0f;
    }
    this.changed = true;
  }

  /** Whether the pixel at (x, y) is dark (tests). */
  pixel(x: number, y: number): boolean {
    return this.pixels[y * 128 + x] === 1;
  }

  /** What the glass shows: SSD1306-style page bytes in the panel's colours. */
  frame(powered: boolean, backlight: boolean, colour: number): ControllerFrame {
    const out = new Uint8Array(128 * 8);
    const shown = this.displayOn && this.graphics;
    if (shown)
      for (let y = 0; y < 64; y++)
        for (let x = 0; x < 128; x++)
          if (this.pixels[y * 128 + x]) out[x + (y >> 3) * 128]! |= 1 << (y & 7);
    const scheme = ST7920_COLOURS[colour] ?? ST7920_COLOURS[0]!;
    return {
      bytes: out,
      width: 128,
      height: 64,
      format: 'mono',
      palette: backlight ? scheme.lit : scheme.dark,
      on: powered,
    };
  }
}

// ---- APA102 (DotStar) LED strip ---------------------------------------------------------

/**
 * An APA102 strip's view of its data line: a start frame of at least 32
 * zero bits, then a 32-bit frame per LED (111, a 5-bit global brightness,
 * then blue, green and red), the first LED taking the first frame. The
 * colours it shows are scaled by each LED's brightness.
 */
export class Apa102 {
  readonly colours: number[];
  #zeros = 0;
  #index = -1;
  #frame: number[] = [];
  changed = true;

  constructor(readonly count: number) {
    this.colours = new Array<number>(count).fill(0);
  }

  reset(): void {
    this.colours.fill(0);
    this.#zeros = 0;
    this.#index = -1;
    this.#frame = [];
    this.changed = true;
  }

  receive(bytes: ArrayLike<number>): void {
    for (let i = 0; i < bytes.length; i++) {
      const b = bytes[i]! & 0xff;
      if (this.#frame.length === 0) {
        if (b === 0) {
          this.#zeros++;
          if (this.#zeros >= 4) this.#index = 0;
          continue;
        }
        this.#zeros = 0;
      }
      if (this.#index < 0) continue;
      this.#frame.push(b);
      if (this.#frame.length < 4) continue;
      const [head, blue, green, red] = this.#frame as [number, number, number, number];
      this.#frame = [];
      if ((head & 0xe0) !== 0xe0) {
        // An end frame (all 1s) or noise: wait for the next start frame.
        this.#index = -1;
        continue;
      }
      if (this.#index < this.count) {
        const k = (head & 0x1f) / 31;
        const s = (c: number) => Math.round(c * k);
        const colour = (s(red) << 16) | (s(green) << 8) | s(blue);
        if (this.colours[this.#index] !== colour) this.changed = true;
        this.colours[this.#index] = colour;
      }
      this.#index++;
      // Past the last LED the frames go nowhere: wait for the next start frame,
      // so the end frame's spare bytes don't shift the next one out of line.
      if (this.#index >= this.count) this.#index = -1;
    }
  }
}
