import { environmentSpiDevice } from './environment-sensors';
import { bytesToBase64, rgb565To888, type DigitalBlockElement, type ScreenFormat } from '../model';
import type { BusHub } from './bus';
import { glyphColumns } from './gfx';
import type { LogicContext, LogicModel } from './logic';
// #284 displays and meters
import { DISPLAY_SPI_KINDS } from '../model';
import { Apa102, St7920 } from './display-controllers';

/**
 * The screens and displays a board talks to (#229–#233, ADR-0063, ADR-0082):
 * each is a digital block that registers with the Run's bus hub, takes the
 * bytes a library sends as the real controller chip does (command set,
 * address window, RAM layout), and sends its picture to the page as a frame
 * (see `model/screen-frame.ts`), at most `FRAME_RATE` times a second of
 * simulated time.
 *
 * - SPI (`spiDevice`): SSD1306 over SPI, PCD8544 (Nokia 5110), ST7735,
 *   ILI9341, the 2.9" e-paper (SSD1680), the MAX7219 LED matrix driver and
 *   the XPT2046 touch controller (#254).
 * - I2C (`i2cDevice`, from `devices.ts`): SSD1306 128×32, SH1106, the
 *   PCF8574 backpack of a character LCD, the HT16K33 14-segment driver.
 * - HD44780 on its own Pins (`hd44780`), the TM1637 on its two-wire line
 *   (`tm1637`) and addressable LEDs (`ledChain`).
 */

/** Frames a second a screen sends at most (simulated time). */
export const FRAME_RATE = 30;

/** What an SPI device's `device` param says it is. */
export const SPI_DEVICE_KINDS = {
  ssd1306: 1,
  pcd8544: 2,
  st7735: 3,
  ili9341: 4,
  epaper: 5,
  max7219: 6,
  xpt2046: 7,
  // #284 displays and meters
  ...DISPLAY_SPI_KINDS,
} as const;

/** The I2C panels `devices.ts` hands over (its own kinds are registers and the SSD1306 OLED). */
export const I2C_PANEL_KINDS = {
  /** An SSD1306 with full addressing (the 128×32 module). */
  ssd1306: 1306,
  sh1106: 1106,
  /** A PCF8574 I/O expander driving an HD44780 character LCD. */
  lcdBackpack: 8574,
  ht16k33: 16033,
} as const;

// ---- Frames ----------------------------------------------------------------------

interface Frame {
  readonly bytes: ArrayLike<number>;
  readonly width: number;
  readonly height: number;
  readonly format: ScreenFormat;
  readonly palette?: readonly number[];
  readonly on: boolean;
  readonly inverted?: boolean;
  readonly text?: string;
}

/**
 * Sends a panel's frame when it has changed, no more often than
 * `FRAME_RATE`: a change between frames waits for a `frame` wake.
 */
export class FrameSender {
  #dirty = true;
  #next = 0;
  #pending = false;

  touch(): void {
    this.#dirty = true;
  }

  /** Clears the timer (power-up). */
  reset(): void {
    this.#dirty = true;
    this.#next = 0;
    this.#pending = false;
  }

  send(ctx: LogicContext, cause: { type: string; tag?: string }, render: () => Frame): void {
    if (cause.type === 'wake' && cause.tag === 'frame') this.#pending = false;
    if (!this.#dirty) return;
    if (ctx.time + 1e-12 < this.#next) {
      if (!this.#pending) {
        this.#pending = true;
        ctx.wake(this.#next, 'frame');
      }
      return;
    }
    this.#dirty = false;
    this.#next = ctx.time + 1 / FRAME_RATE;
    const f = render();
    ctx.message({
      type: 'screen',
      frame: bytesToBase64(f.bytes),
      width: f.width,
      height: f.height,
      format: f.format,
      ...(f.palette && { palette: f.palette }),
      on: f.on,
      inverted: f.inverted ?? false,
      text: f.text ?? '',
    });
  }
}

/** Mixes two 0xRRGGBB colours: `t` = 0 gives `a`, 1 gives `b`. */
export function mix(a: number, b: number, t: number): number {
  const k = Math.max(0, Math.min(1, t));
  let out = 0;
  for (const shift of [16, 8, 0]) {
    const ca = (a >> shift) & 0xff;
    const cb = (b >> shift) & 0xff;
    out |= Math.round(ca + (cb - ca) * k) << shift;
  }
  return out;
}

/** Monochrome panel colours (background, lit) by the `colour` param. */
export const PANEL_COLOURS: readonly (readonly [number, number])[] = [
  // 0 white OLED, 1 blue OLED
  [0x06070a, 0xe9f6ff],
  [0x06070a, 0x39b4ff],
];
/** The yellow band across the top 16 rows of a yellow/blue OLED. */
const OLED_YELLOW = 0xffd230;

/**
 * A monochrome page-layout buffer (`bytes[x + page × width]`, bit `y & 7`)
 * as a frame: one colour, or (`colour` 2) yellow on the top 16 rows and blue below.
 */
function monoFrame(
  bytes: Uint8Array,
  width: number,
  height: number,
  colour: number,
  on: boolean,
  inverted: boolean,
  text = '',
): Frame {
  if (colour !== 2) {
    return {
      bytes,
      width,
      height,
      format: 'mono',
      palette: PANEL_COLOURS[colour] ?? PANEL_COLOURS[0]!,
      on,
      inverted,
      text,
    };
  }
  const out = new Uint8Array(width * height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const lit = ((bytes[x + (y >> 3) * width]! >> (y & 7)) & 1) === 1;
      out[y * width + x] = lit !== inverted ? (y < 16 ? 1 : 2) : 0;
    }
  return {
    bytes: out,
    width,
    height,
    format: 'indexed',
    palette: [0x06070a, OLED_YELLOW, 0x39b4ff],
    on,
    text,
  };
}

// ---- SSD1306 and SH1106 ----------------------------------------------------------

/** SSD1306 commands followed by argument bytes, and how many. */
const SSD1306_ARGS: Readonly<Record<number, number>> = {
  0x20: 1,
  0x21: 2,
  0x22: 2,
  0x26: 6,
  0x27: 6,
  0x29: 5,
  0x2a: 5,
  0x81: 1,
  0x8d: 1,
  0xa3: 2,
  0xa8: 1,
  0xd3: 1,
  0xd5: 1,
  0xd9: 1,
  0xda: 1,
  0xdb: 1,
};

/**
 * An SSD1306 (`sh1106` false) or SH1106 controller's RAM and commands. The
 * SSD1306 has horizontal, vertical and page addressing (0x20) with column
 * and page windows (0x21, 0x22); the SH1106 has 132 columns, of which the
 * panel shows 2–129, and page addressing only, so it ignores 0x20–0x22. A
 * whole screen sent in one go (as an SSD1306 driver does) fills the SH1106's
 * pages 128 bytes at a time from column 0, so the picture shows 2 pixels to
 * the left, as on real hardware.
 */
export class OledController {
  readonly ram: Uint8Array;
  readonly columns: number;
  on = false;
  inverted = false;
  contrast = 0x7f;
  #mode = 2;
  #col = 0;
  #page = 0;
  #colStart = 0;
  #colEnd: number;
  #pageStart = 0;
  #pageEnd: number;
  #pending: number[] = [];

  constructor(
    readonly width: number,
    readonly height: number,
    readonly sh1106 = false,
  ) {
    this.columns = sh1106 ? 132 : width;
    this.ram = new Uint8Array(this.columns * (height / 8));
    this.#colEnd = this.columns - 1;
    this.#pageEnd = height / 8 - 1;
  }

  reset(): void {
    this.ram.fill(0);
    this.on = false;
    this.inverted = false;
    this.#mode = 2;
    this.#col = 0;
    this.#page = 0;
    this.#colStart = 0;
    this.#colEnd = this.columns - 1;
    this.#pageStart = 0;
    this.#pageEnd = this.height / 8 - 1;
    this.#pending = [];
  }

  command(bytes: ArrayLike<number>): void {
    for (let i = 0; i < bytes.length; i++) this.#pending.push(bytes[i]! & 0xff);
    while (this.#pending.length > 0) {
      const c = this.#pending[0]!;
      const n = this.sh1106
        ? c === 0x81 ||
          c === 0xa8 ||
          c === 0xd3 ||
          c === 0xd5 ||
          c === 0xd9 ||
          c === 0xda ||
          c === 0xdb ||
          c === 0xad
          ? 1
          : 0
        : (SSD1306_ARGS[c] ?? 0);
      if (this.#pending.length < n + 1) return;
      const args = this.#pending.splice(0, n + 1).slice(1);
      this.#run(c, args);
    }
  }

  #run(c: number, a: readonly number[]): void {
    const pages = this.height / 8;
    if (c === 0xae) this.on = false;
    else if (c === 0xaf) this.on = true;
    else if (c === 0xa6) this.inverted = false;
    else if (c === 0xa7) this.inverted = true;
    else if (c === 0x81) this.contrast = a[0] ?? 0x7f;
    else if (c >= 0xb0 && c <= 0xb7) this.#page = (c & 7) % pages;
    else if (c <= 0x0f) this.#col = (this.#col & 0xf0) | c;
    else if (c >= 0x10 && c <= 0x1f) this.#col = ((c & 0x0f) << 4) | (this.#col & 0x0f);
    else if (this.sh1106) return;
    else if (c === 0x20) this.#mode = (a[0] ?? 2) & 3;
    else if (c === 0x21) {
      this.#colStart = Math.min(this.columns - 1, a[0] ?? 0);
      this.#colEnd = Math.min(this.columns - 1, a[1] ?? this.columns - 1);
      this.#col = this.#colStart;
    } else if (c === 0x22) {
      this.#pageStart = (a[0] ?? 0) % pages;
      this.#pageEnd = (a[1] ?? pages - 1) % pages;
      this.#page = this.#pageStart;
    }
  }

  data(bytes: ArrayLike<number>): void {
    const pages = this.height / 8;
    if (this.sh1106 && bytes.length > this.columns) {
      // A whole screen at once (an SSD1306 driver): 128 bytes to each page from column 0.
      for (let i = 0; i < bytes.length; i++) {
        const page = Math.floor(i / 128) % pages;
        this.ram[(i % 128) + page * this.columns] = bytes[i]! & 0xff;
      }
      return;
    }
    for (let i = 0; i < bytes.length; i++) {
      this.ram[(this.#col % this.columns) + this.#page * this.columns] = bytes[i]! & 0xff;
      if (this.sh1106 || this.#mode === 2) {
        this.#col = Math.min(this.columns - 1, this.#col + 1);
        if (this.sh1106 && this.#col >= this.columns - 1) this.#col = this.columns - 1;
        continue;
      }
      if (this.#mode === 0) {
        if (this.#col < this.#colEnd) this.#col++;
        else {
          this.#col = this.#colStart;
          this.#page = this.#page < this.#pageEnd ? this.#page + 1 : this.#pageStart;
        }
      } else {
        if (this.#page < this.#pageEnd) this.#page++;
        else {
          this.#page = this.#pageStart;
          this.#col = this.#col < this.#colEnd ? this.#col + 1 : this.#colStart;
        }
      }
    }
  }

  /** The visible pixels in page layout (`width` × `height`). */
  visible(): Uint8Array {
    if (!this.sh1106) return this.ram;
    const pages = this.height / 8;
    const out = new Uint8Array(this.width * pages);
    for (let p = 0; p < pages; p++)
      for (let x = 0; x < this.width; x++)
        out[x + p * this.width] = this.ram[x + 2 + p * this.columns]!;
    return out;
  }
}

// ---- PCD8544 (Nokia 5110) --------------------------------------------------------

/** The Nokia 5110 module's grey glass and its backlight colours (by the `colour` param). */
const NOKIA_GLASS = 0x8f998a;
const NOKIA_BACKLIGHT = [0x9fe06a, 0x7cc4ff];
const NOKIA_INK = 0x1b2420;

/** A PCD8544: 84×48 in six banks of 8 rows, basic and extended instruction sets. */
export class Pcd8544 {
  readonly ram = new Uint8Array(84 * 6);
  #x = 0;
  #y = 0;
  #extended = false;
  #vertical = false;
  powerDown = true;
  /** 0 blank, 1 all on, 2 normal, 3 inverse. */
  mode = 0;
  vop = 0;
  bias = 4;

  reset(): void {
    this.ram.fill(0);
    this.#x = 0;
    this.#y = 0;
    this.#extended = false;
    this.#vertical = false;
    this.powerDown = true;
    this.mode = 0;
    this.vop = 0;
    this.bias = 4;
  }

  command(bytes: ArrayLike<number>): void {
    for (let i = 0; i < bytes.length; i++) {
      const c = bytes[i]! & 0xff;
      if ((c & 0xf8) === 0x20) {
        this.powerDown = (c & 4) !== 0;
        this.#vertical = (c & 2) !== 0;
        this.#extended = (c & 1) !== 0;
      } else if (this.#extended) {
        if (c & 0x80) this.vop = c & 0x7f;
        else if ((c & 0xf8) === 0x10) this.bias = c & 7;
      } else if ((c & 0xf8) === 0x08) {
        const d = (c >> 2) & 1;
        const e = c & 1;
        this.mode = d * 2 + e;
      } else if ((c & 0xf8) === 0x40) this.#y = (c & 7) % 6;
      else if (c & 0x80) this.#x = (c & 0x7f) % 84;
    }
  }

  data(bytes: ArrayLike<number>): void {
    for (let i = 0; i < bytes.length; i++) {
      this.ram[this.#x + this.#y * 84] = bytes[i]! & 0xff;
      if (this.#vertical) {
        this.#y++;
        if (this.#y >= 6) {
          this.#y = 0;
          this.#x = (this.#x + 1) % 84;
        }
      } else {
        this.#x++;
        if (this.#x >= 84) {
          this.#x = 0;
          this.#y = (this.#y + 1) % 6;
        }
      }
    }
  }

  /**
   * The glass: ink on the backlit (or unlit) grey. The contrast (Vop) sets how
   * dark the ink is: too low and it fades away, too high and the background
   * darkens too, as on the real glass.
   */
  frame(backlight: boolean, colour: number): Frame {
    const glass = backlight ? (NOKIA_BACKLIGHT[colour] ?? NOKIA_BACKLIGHT[0]!) : NOKIA_GLASS;
    const strength = Math.max(0, Math.min(1, (this.vop - 0x20) / 0x20));
    const ink = mix(glass, NOKIA_INK, strength);
    const haze = mix(glass, NOKIA_INK, Math.max(0, (this.vop - 0x58) / 0x27));
    const on = !this.powerDown && this.vop > 0;
    const out = new Uint8Array(84 * 48);
    for (let y = 0; y < 48; y++)
      for (let x = 0; x < 84; x++) {
        const bit = ((this.ram[x + (y >> 3) * 84]! >> (y & 7)) & 1) === 1;
        const lit = this.mode === 1 ? true : this.mode === 0 ? false : this.mode === 3 ? !bit : bit;
        out[y * 84 + x] = lit ? 1 : 0;
      }
    return {
      bytes: out,
      width: 84,
      height: 48,
      format: 'indexed',
      palette: [on ? haze : glass, on ? ink : glass],
      // The glass always shows: lit or not, it isn't dark.
      on: true,
    };
  }
}

// ---- ST7735 and ILI9341 colour TFTs ------------------------------------------------

/** MADCTL bits. */
export const MADCTL = { MY: 0x80, MX: 0x40, MV: 0x20, ML: 0x10, BGR: 0x08 } as const;

/**
 * A colour TFT controller (ST7735, ILI9341): RGB565 RAM in the panel's own
 * orientation, a column/row window (CASET, RASET), memory write (RAMWR),
 * MADCTL rotation and colour order, inversion, sleep and display on/off.
 *
 * MADCTL maps the window's (column, row) to the panel: MV swaps them, MY
 * flips rows, and the panel's columns run right to left unless MX is set,
 * so the common libraries' rotation table (rotation 0 = MX | BGR) shows
 * upright. When the BGR bit doesn't match the panel's colour filter,
 * red and blue swap.
 */
export class TftController {
  readonly ram: Uint16Array;
  madctl = 0;
  inverted = false;
  sleeping = true;
  displayOn = false;
  #x0 = 0;
  #x1: number;
  #y0 = 0;
  #y1: number;
  #x = 0;
  #y = 0;
  #command = -1;
  #args: number[] = [];
  #writing = false;
  #high: number | null = null;
  changed = true;

  constructor(
    readonly width: number,
    readonly height: number,
    /** The panel's colour filter is BGR. */
    readonly bgr: boolean,
    /** An IPS panel (#284: ST7789, GC9A01): it shows true colours only after INVON. */
    readonly ips = false,
  ) {
    this.ram = new Uint16Array(width * height);
    this.#x1 = width - 1;
    this.#y1 = height - 1;
  }

  reset(): void {
    this.ram.fill(0);
    this.madctl = 0;
    this.inverted = false;
    this.sleeping = true;
    this.displayOn = false;
    this.#command = -1;
    this.#writing = false;
    this.#high = null;
    this.changed = true;
  }

  /** The window's size in the current orientation. */
  get #columns(): number {
    return this.madctl & MADCTL.MV ? this.height : this.width;
  }

  command(bytes: ArrayLike<number>): void {
    for (let i = 0; i < bytes.length; i++) {
      const c = bytes[i]! & 0xff;
      this.#command = c;
      this.#args = [];
      this.#writing = false;
      this.#high = null;
      switch (c) {
        case 0x01:
          this.reset();
          break;
        case 0x10:
          this.sleeping = true;
          break;
        case 0x11:
          this.sleeping = false;
          break;
        case 0x20:
          this.inverted = false;
          break;
        case 0x21:
          this.inverted = true;
          break;
        case 0x28:
          this.displayOn = false;
          break;
        case 0x29:
          this.displayOn = true;
          break;
        case 0x2c:
          this.#writing = true;
          this.#x = this.#x0;
          this.#y = this.#y0;
          break;
      }
      this.changed = true;
    }
  }

  data(bytes: ArrayLike<number>): void {
    if (this.#writing) {
      this.#pixels(bytes);
      return;
    }
    for (let i = 0; i < bytes.length; i++) this.#args.push(bytes[i]! & 0xff);
    const a = this.#args;
    if (this.#command === 0x2a && a.length >= 4) {
      this.#x0 = (a[0]! << 8) | a[1]!;
      this.#x1 = (a[2]! << 8) | a[3]!;
    } else if (this.#command === 0x2b && a.length >= 4) {
      this.#y0 = (a[0]! << 8) | a[1]!;
      this.#y1 = (a[2]! << 8) | a[3]!;
    } else if (this.#command === 0x36 && a.length >= 1) {
      this.madctl = a[0]!;
      this.changed = true;
    }
  }

  #pixels(bytes: ArrayLike<number>): void {
    const columns = this.#columns;
    const rows = this.madctl & MADCTL.MV ? this.width : this.height;
    let i = 0;
    if (this.#high !== null && bytes.length > 0) {
      this.#put(columns, rows, (this.#high << 8) | (bytes[0]! & 0xff));
      this.#high = null;
      i = 1;
    }
    for (; i + 1 < bytes.length; i += 2) {
      this.#put(columns, rows, ((bytes[i]! & 0xff) << 8) | (bytes[i + 1]! & 0xff));
    }
    if (i < bytes.length) this.#high = bytes[i]! & 0xff;
    this.changed = true;
  }

  #put(columns: number, rows: number, colour: number): void {
    const x = this.#x;
    const y = this.#y;
    if (x < columns && y < rows) {
      const p = this.toPanel(x, y);
      this.ram[p.y * this.width + p.x] = colour;
    }
    if (this.#x < this.#x1) this.#x++;
    else {
      this.#x = this.#x0;
      this.#y = this.#y < this.#y1 ? this.#y + 1 : this.#y0;
    }
  }

  /** Where the window's (column, row) lands on the panel. */
  toPanel(c: number, r: number): { x: number; y: number } {
    const m = this.madctl;
    let x = c;
    let y = r;
    if (m & MADCTL.MV) [x, y] = [r, c];
    if (!(m & MADCTL.MX)) x = this.width - 1 - x;
    if (m & MADCTL.MY) y = this.height - 1 - y;
    return { x, y };
  }

  /** What the panel shows, RGB565 row by row (high byte first). */
  frame(backlight: boolean): Frame {
    const on = backlight && this.displayOn && !this.sleeping;
    const swap = ((this.madctl & MADCTL.BGR) !== 0) !== this.bgr;
    const out = new Uint8Array(this.width * this.height * 2);
    for (let i = 0; i < this.ram.length; i++) {
      let c = this.ram[i]!;
      if (swap) c = ((c & 0x1f) << 11) | (c & 0x07e0) | (c >> 11);
      if (this.inverted !== this.ips) c = ~c & 0xffff;
      out[2 * i] = c >> 8;
      out[2 * i + 1] = c & 0xff;
    }
    return { bytes: out, width: this.width, height: this.height, format: 'rgb565', on };
  }
}

// ---- E-paper (SSD1680, 2.9" 296×128) -----------------------------------------------

/** The e-paper's ink and paper. */
const EPAPER = [0xe8e6df, 0x1d1d1f] as const;
/** How long a full and a partial refresh take (s). */
export const EPAPER_FULL_REFRESH = 2;
export const EPAPER_PARTIAL_REFRESH = 0.3;

/**
 * An SSD1680-style e-paper controller, 128 × 296 in its RAM (a byte is 8
 * pixels across, 1 white), shown on the Bench as 296 × 128. A refresh
 * (0x22 then 0x20) holds BUSY high: about 2 s for a full one, flashing black
 * and white as real e-paper does, 0.3 s for a partial one. The picture stays
 * when the power goes, and on power-up until the next refresh.
 */
export class EpaperController {
  static readonly W = 128;
  static readonly H = 296;
  readonly ram = new Uint8Array((128 / 8) * 296).fill(0xff);
  /** What the glass shows (same layout). */
  readonly shown = new Uint8Array((128 / 8) * 296).fill(0xff);
  #command = -1;
  #args: number[] = [];
  #x = 0;
  #y = 0;
  #update = 0xf7;
  /** When the refresh under way ends, and whether it is a full one; null when idle. */
  refresh: { start: number; end: number; full: boolean } | null = null;
  asleep = false;

  /** Power-up: the RAM is cleared, the glass keeps its picture. */
  reset(): void {
    this.ram.fill(0xff);
    this.#command = -1;
    this.#x = 0;
    this.#y = 0;
    this.refresh = null;
    this.asleep = false;
  }

  busy(time: number): boolean {
    return this.refresh !== null && time < this.refresh.end;
  }

  command(bytes: ArrayLike<number>, time: number): void {
    for (let i = 0; i < bytes.length; i++) {
      const c = bytes[i]! & 0xff;
      this.#command = c;
      this.#args = [];
      if (c === 0x12) this.ram.fill(0xff);
      else if (c === 0x10) this.#args = [];
      else if (c === 0x20 && !this.asleep) {
        const full = this.#update !== 0xff && this.#update !== 0xcf && this.#update !== 0xfc;
        this.refresh = {
          start: time,
          end: time + (full ? EPAPER_FULL_REFRESH : EPAPER_PARTIAL_REFRESH),
          full,
        };
      }
    }
  }

  data(bytes: ArrayLike<number>): void {
    const c = this.#command;
    if (c === 0x24) {
      for (let i = 0; i < bytes.length; i++) {
        if (this.#y < EpaperController.H && this.#x < 16)
          this.ram[this.#y * 16 + this.#x] = bytes[i]! & 0xff;
        this.#x++;
        if (this.#x >= 16) {
          this.#x = 0;
          this.#y++;
        }
      }
      return;
    }
    for (let i = 0; i < bytes.length; i++) this.#args.push(bytes[i]! & 0xff);
    const a = this.#args;
    if (c === 0x22 && a.length >= 1) this.#update = a[0]!;
    else if (c === 0x4e && a.length >= 1) this.#x = a[0]! % 16;
    else if (c === 0x4f && a.length >= 2) this.#y = (a[0]! | (a[1]! << 8)) % EpaperController.H;
    else if (c === 0x10 && a.length >= 1) this.asleep = (a[0]! & 3) !== 0;
  }

  /** Ends a refresh whose time is up: the glass takes the RAM. */
  settle(time: number): boolean {
    if (this.refresh === null || time + 1e-12 < this.refresh.end) return false;
    this.shown.set(this.ram);
    this.refresh = null;
    return true;
  }

  /** The glass at `time`, landscape 296 × 128, with a full refresh's flashing. */
  frame(time: number): Frame {
    const W = 296;
    const H = 128;
    const out = new Uint8Array(W * H);
    let source: Uint8Array = this.shown;
    let force: 0 | 1 | null = null;
    let invert = false;
    const r = this.refresh;
    if (r !== null && r.full && time < r.end) {
      // Flash: the old picture inverted, black, white, black, then the new one inverted.
      const phase = Math.floor(((time - r.start) / (r.end - r.start)) * 5);
      if (phase === 0) invert = true;
      else if (phase === 1 || phase === 3) force = 1;
      else if (phase === 2) force = 0;
      else {
        source = this.ram;
        invert = true;
      }
    }
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        // Landscape: RAM row = x, RAM column = 127 − y.
        const rx = 127 - y;
        const white = ((source[x * 16 + (rx >> 3)]! >> (7 - (rx & 7))) & 1) === 1;
        const ink = force !== null ? force === 1 : white === invert;
        out[y * W + x] = ink ? 1 : 0;
      }
    return { bytes: out, width: W, height: H, format: 'indexed', palette: [...EPAPER], on: true };
  }
}

// ---- MAX7219 8×8 LED matrix ----------------------------------------------------------

/** Texture pixels per LED in the matrix, and the colours of its glow. */
const DOT = 8;
const LED_OFF = 0x3a0d0b;
const LED_ON = 0xff3b22;

/**
 * A MAX7219 driving an 8×8 matrix: digit registers 1–8 are rows 0–7 (bit 7
 * the left column), with decode mode, intensity (the glow), scan limit,
 * shutdown and display test. A chain passes earlier bytes on through DOUT,
 * so the module first on the chain takes the last two bytes of each frame.
 */
export class Max7219 {
  readonly digits = new Uint8Array(8);
  intensity = 0;
  scanLimit = 7;
  shutdown = true;
  test = false;
  decode = 0;

  reset(): void {
    this.digits.fill(0);
    this.intensity = 0;
    this.scanLimit = 7;
    this.shutdown = true;
    this.test = false;
    this.decode = 0;
  }

  /** One 16-bit word: register then data. */
  write(register: number, value: number): void {
    const r = register & 0x0f;
    const v = value & 0xff;
    if (r >= 1 && r <= 8) this.digits[r - 1] = v;
    else if (r === 9) this.decode = v;
    else if (r === 10) this.intensity = v & 0x0f;
    else if (r === 11) this.scanLimit = v & 7;
    else if (r === 12) this.shutdown = (v & 1) === 0;
    else if (r === 15) this.test = (v & 1) !== 0;
  }

  lit(row: number, col: number): boolean {
    if (this.test) return true;
    if (this.shutdown || row > this.scanLimit) return false;
    return ((this.digits[row]! >> (7 - col)) & 1) === 1;
  }

  frame(): Frame {
    const size = 8 * DOT;
    const out = new Uint8Array(size * size);
    for (let row = 0; row < 8; row++)
      for (let col = 0; col < 8; col++) {
        const index = this.lit(row, col) ? 2 : 1;
        dot(out, size, col * DOT + DOT / 2, row * DOT + DOT / 2, DOT * 0.4, index);
      }
    const level = this.test ? 1 : 0.25 + (0.75 * this.intensity) / 15;
    return {
      bytes: out,
      width: size,
      height: size,
      format: 'indexed',
      palette: [0x111114, LED_OFF, mix(LED_OFF, LED_ON, level)],
      on: true,
    };
  }
}

/** Fills a disc in an indexed bitmap. */
function dot(
  out: Uint8Array,
  width: number,
  cx: number,
  cy: number,
  r: number,
  index: number,
): void {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      if (x < 0 || y < 0 || x >= width || y * width + x >= out.length) continue;
      if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) out[y * width + x] = index;
    }
}

// ---- Segment displays (TM1637, HT16K33) ------------------------------------------------

export type Stroke = readonly [number, number, number, number];
/**
 * Segment shapes as strokes in a 20 × 32 cell (x0, y0, x1, y1), slanted a
 * little as real digits are. 7-segment: a–g; 14-segment: a–f, g1, g2, h–n.
 */
export const SEVEN: readonly Stroke[] = [
  [5, 3, 15, 3],
  [16, 4, 15.5, 14.5],
  [15.5, 17.5, 15, 28],
  [4, 29, 14, 29],
  [4.5, 17.5, 4, 28],
  [5, 4, 4.5, 14.5],
  [5, 16, 15, 16],
];
const FOURTEEN: readonly Stroke[] = [
  ...SEVEN.slice(0, 6),
  [5, 16, 10, 16],
  [10, 16, 15, 16],
  [5.5, 4.5, 9, 14.5],
  [10, 4, 10, 14.5],
  [14.5, 4.5, 11, 14.5],
  [9, 17.5, 5.5, 27.5],
  [10, 17.5, 10, 28],
  [11, 17.5, 14.5, 27.5],
];

/** Distance from a point to a stroke. */
function toStroke(px: number, py: number, [x0, y0, x1, y1]: Stroke): number {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (x0 + t * dx), py - (y0 + t * dy));
}

/**
 * Draws characters of segments into an indexed bitmap: 0 background, 1 an
 * unlit segment, 2 a lit one. `masks[i]` has bit n set for segment n lit;
 * `dots[i]` lights the decimal point; a colon sits after `colonAfter`.
 */
export function segmentBitmap(
  masks: readonly number[],
  strokes: readonly Stroke[],
  dots: readonly boolean[],
  colon: { after: number; lit: boolean } | null,
): { bytes: Uint8Array; width: number; height: number } {
  const cell = 24;
  const scale = 2;
  const width = (masks.length * cell + (colon ? 8 : 0)) * scale;
  const height = 32 * scale;
  const out = new Uint8Array(width * height);
  const thick = 1.4;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      let lx = x / scale;
      const ly = y / scale;
      let i = Math.floor(lx / cell);
      if (colon && lx >= (colon.after + 1) * cell) {
        if (lx < (colon.after + 1) * cell + 8) {
          const cx = (colon.after + 1) * cell + 4;
          for (const cy of [11, 21])
            if ((lx - cx) ** 2 + (ly - cy) ** 2 <= 2.2 ** 2) out[y * width + x] = colon.lit ? 2 : 1;
          continue;
        }
        lx -= 8;
        i = Math.floor(lx / cell);
      }
      if (i >= masks.length) continue;
      const cx = lx - i * cell + 2;
      // A gentle slant: shift by height.
      const sx = cx + (ly - 16) * 0.12;
      for (let s = 0; s < strokes.length; s++) {
        if (toStroke(sx, ly, strokes[s]!) <= thick) {
          out[y * width + x] = ((masks[i]! >> s) & 1) === 1 ? 2 : 1;
          break;
        }
      }
      if ((sx - 18.5) ** 2 + (ly - 29) ** 2 <= 1.6 ** 2) out[y * width + x] = dots[i] ? 2 : 1;
    }
  return { bytes: out, width, height };
}

const SEGMENT_RED = 0xff2a1a;
const SEGMENT_OFF = 0x2a0b09;

/**
 * A TM1637 4-digit display with a colon: 7-segment digits in display RAM
 * (bit 7 of digit 1 is the colon), brightness 0–7 and on/off.
 */
/** The 7-segment patterns of 0–9 and A–F (bit 0 = segment a). */
export const SEVEN_SEGMENT_DIGITS = [
  0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f, 0x77, 0x7c, 0x39, 0x5e, 0x79, 0x71,
];

/** Letters and signs a 7-segment digit can show, for `setChar` and `tm1637.show`. */
export function sevenSegmentChar(ch: string): number {
  const c = ch.toLowerCase();
  if (c >= '0' && c <= '9') return SEVEN_SEGMENT_DIGITS[c.charCodeAt(0) - 48]!;
  const table: Record<string, number> = {
    a: 0x77,
    b: 0x7c,
    c: 0x39,
    d: 0x5e,
    e: 0x79,
    f: 0x71,
    g: 0x3d,
    h: 0x76,
    i: 0x06,
    j: 0x1e,
    l: 0x38,
    n: 0x54,
    o: 0x3f,
    p: 0x73,
    q: 0x67,
    r: 0x50,
    s: 0x6d,
    t: 0x78,
    u: 0x3e,
    y: 0x6e,
    '-': 0x40,
    _: 0x08,
    ' ': 0x00,
    '°': 0x63,
    '.': 0x80,
  };
  return table[c] ?? 0;
}

/**
 * 14-segment patterns for printable ASCII (bit 0 = a … bit 5 = f, 6 = g1,
 * 7 = g2, 8 = h, 9 = i, 10 = j, 11 = k, 12 = l, 13 = m; bit 14 the dot).
 */
export function fourteenSegmentChar(code: number): number {
  const ch = String.fromCharCode(code).toUpperCase();
  const t: Record<string, number> = {
    ' ': 0,
    '0': 0x0c3f,
    '1': 0x0006,
    '2': 0x00db,
    '3': 0x008f,
    '4': 0x00e6,
    '5': 0x2069,
    '6': 0x00fd,
    '7': 0x0007,
    '8': 0x00ff,
    '9': 0x00ef,
    A: 0x00f7,
    B: 0x128f,
    C: 0x0039,
    D: 0x120f,
    E: 0x00f9,
    F: 0x0071,
    G: 0x00bd,
    H: 0x00f6,
    I: 0x1209,
    J: 0x001e,
    K: 0x2470,
    L: 0x0038,
    M: 0x0536,
    N: 0x2136,
    O: 0x003f,
    P: 0x00f3,
    Q: 0x203f,
    R: 0x20f3,
    S: 0x00ed,
    T: 0x1201,
    U: 0x003e,
    V: 0x0c30,
    W: 0x2836,
    X: 0x2d00,
    Y: 0x1500,
    Z: 0x0c09,
    '-': 0x00c0,
    '+': 0x12c0,
    '*': 0x3fc0,
    '/': 0x0c00,
    '\\': 0x2100,
    '=': 0x00c8,
    _: 0x0008,
    '.': 0x4000,
    "'": 0x0200,
    '"': 0x0220,
    '(': 0x2400,
    ')': 0x0900,
    '<': 0x2400,
    '>': 0x0900,
    '?': 0x5083,
    '!': 0x4006,
    '%': 0x0ce4,
    $: 0x12ed,
    '#': 0x12ce,
    '&': 0x235d,
    '@': 0x02bb,
    ':': 0x1200,
    ',': 0x0800,
    '°': 0x00e3,
  };
  return t[ch] ?? 0;
}

/** The characters a 7-segment pattern shows (the first that matches), for Step checks. */
function sevenSegmentText(mask: number): string {
  if ((mask & 0x7f) === 0) return ' ';
  for (const ch of '0123456789AbCdEFHLPrUno-_'.split(''))
    if (sevenSegmentChar(ch) === (mask & 0x7f)) return ch;
  return '?';
}

/** The character a 14-segment pattern shows, for Step checks. */
function fourteenSegmentText(word: number): string {
  const w = word & 0x3fff;
  if (w === 0) return ' ';
  for (let code = 32; code < 127; code++)
    if (fourteenSegmentChar(code) === w) return String.fromCharCode(code).toUpperCase();
  return '?';
}

export class Tm1637 {
  readonly ram = new Uint8Array(6);
  brightness = 7;
  on = false;
  #auto = true;

  reset(): void {
    this.ram.fill(0);
    this.brightness = 7;
    this.on = false;
    this.#auto = true;
  }

  /** One start…stop message: a command, or an address and its data. */
  message(bytes: readonly number[]): void {
    const c = bytes[0];
    if (c === undefined) return;
    if ((c & 0xc0) === 0x40) this.#auto = (c & 0x04) === 0;
    else if ((c & 0xc0) === 0x80) {
      this.on = (c & 0x08) !== 0;
      this.brightness = c & 7;
    } else if ((c & 0xc0) === 0xc0) {
      let address = c & 0x0f;
      for (const b of bytes.slice(1)) {
        if (address < this.ram.length) this.ram[address] = b & 0xff;
        if (this.#auto) address++;
      }
    }
  }

  frame(): Frame {
    const masks = [...this.ram.slice(0, 4)].map((b) => (this.on ? b & 0x7f : 0));
    const colon = this.on && (this.ram[1]! & 0x80) !== 0;
    const { bytes, width, height } = segmentBitmap(masks, SEVEN, [false, false, false, false], {
      after: 1,
      lit: colon,
    });
    const level = 0.35 + (0.65 * this.brightness) / 7;
    const shown = masks.map(sevenSegmentText);
    const text =
      masks.some((m) => m !== 0) || colon
        ? `${shown.slice(0, 2).join('')}${colon ? ':' : ''}${shown.slice(2).join('')}`
        : '';
    return {
      bytes,
      width,
      height,
      format: 'indexed',
      palette: [0x0d0d0f, SEGMENT_OFF, mix(SEGMENT_OFF, SEGMENT_RED, level)],
      on: true,
      text,
    };
  }
}

/** An HT16K33 driving four 14-segment characters (Adafruit's alphanumeric backpack layout). */
export class Ht16k33 {
  readonly ram = new Uint8Array(16);
  oscillator = false;
  on = false;
  blink = 0;
  brightness = 15;

  reset(): void {
    this.ram.fill(0);
    this.oscillator = false;
    this.on = false;
    this.blink = 0;
    this.brightness = 15;
  }

  write(bytes: readonly number[]): void {
    const c = bytes[0];
    if (c === undefined) return;
    if ((c & 0xf0) === 0x20) this.oscillator = (c & 1) !== 0;
    else if ((c & 0xf0) === 0x80) {
      this.on = (c & 1) !== 0;
      this.blink = (c >> 1) & 3;
    } else if ((c & 0xf0) === 0xe0) this.brightness = c & 0x0f;
    else if (c <= 0x0f) {
      let address = c;
      for (const b of bytes.slice(1)) this.ram[address++ & 0x0f] = b & 0xff;
    }
  }

  frame(time: number): Frame {
    const blinkHz = [0, 2, 1, 0.5][this.blink] ?? 0;
    const blankNow = blinkHz > 0 && Math.floor(time * blinkHz * 2) % 2 === 1;
    const lit = this.on && this.oscillator && !blankNow;
    const words = [0, 1, 2, 3].map((i) => this.ram[2 * i]! | (this.ram[2 * i + 1]! << 8));
    const { bytes, width, height } = segmentBitmap(
      words.map((w) => (lit ? w & 0x3fff : 0)),
      FOURTEEN,
      words.map((w) => lit && (w & 0x4000) !== 0),
      null,
    );
    const level = 0.35 + (0.65 * this.brightness) / 15;
    const shown = words.map((w) => (lit ? w & 0x3fff : 0));
    return {
      bytes,
      width,
      height,
      format: 'indexed',
      palette: [0x0d0d0f, SEGMENT_OFF, mix(SEGMENT_OFF, SEGMENT_RED, level)],
      on: true,
      text: shown.some((w) => w !== 0) ? shown.map(fourteenSegmentText).join('') : '',
    };
  }
}

// ---- HD44780 character LCD ----------------------------------------------------------

/**
 * The HD44780's ROM A00 characters beyond ASCII that the subset draws (rows
 * of 5 bits, top first): the arrows, the degree sign and the common Greek
 * and maths symbols. The katakana (0xA1–0xDE) show as a blank box.
 */
const A00_EXTRA: Readonly<Record<number, readonly number[]>> = {
  0x5c: [0x11, 0x0a, 0x1f, 0x04, 0x1f, 0x04, 0x04, 0x00],
  0x7e: [0x00, 0x04, 0x02, 0x1f, 0x02, 0x04, 0x00, 0x00],
  0x7f: [0x00, 0x04, 0x08, 0x1f, 0x08, 0x04, 0x00, 0x00],
  0xa5: [0x00, 0x00, 0x00, 0x0c, 0x0c, 0x00, 0x00, 0x00],
  0xdf: [0x1c, 0x14, 0x1c, 0x00, 0x00, 0x00, 0x00, 0x00],
  0xe0: [0x00, 0x00, 0x09, 0x15, 0x12, 0x12, 0x0d, 0x00],
  0xe1: [0x0a, 0x00, 0x0e, 0x01, 0x0f, 0x11, 0x0f, 0x00],
  0xe2: [0x00, 0x0e, 0x11, 0x1e, 0x11, 0x1e, 0x10, 0x10],
  0xe3: [0x00, 0x00, 0x0e, 0x10, 0x0c, 0x11, 0x0e, 0x00],
  0xe4: [0x00, 0x11, 0x11, 0x11, 0x13, 0x1d, 0x10, 0x10],
  0xe5: [0x00, 0x00, 0x0f, 0x14, 0x12, 0x11, 0x0e, 0x00],
  0xe6: [0x00, 0x06, 0x09, 0x11, 0x11, 0x1e, 0x10, 0x10],
  0xe8: [0x00, 0x07, 0x04, 0x04, 0x14, 0x0c, 0x04, 0x00],
  0xee: [0x0e, 0x00, 0x16, 0x19, 0x11, 0x11, 0x11, 0x00],
  0xef: [0x0a, 0x00, 0x0e, 0x11, 0x11, 0x11, 0x0e, 0x00],
  0xf3: [0x00, 0x00, 0x00, 0x0b, 0x15, 0x1a, 0x00, 0x00],
  0xf4: [0x00, 0x0e, 0x11, 0x11, 0x11, 0x0a, 0x1b, 0x00],
  0xf5: [0x0a, 0x00, 0x11, 0x11, 0x11, 0x13, 0x0d, 0x00],
  0xf6: [0x1f, 0x10, 0x08, 0x04, 0x08, 0x10, 0x1f, 0x00],
  0xf7: [0x00, 0x00, 0x1f, 0x0a, 0x0a, 0x0a, 0x13, 0x00],
  0xfd: [0x00, 0x04, 0x00, 0x1f, 0x00, 0x04, 0x00, 0x00],
  0xff: [0x1f, 0x1f, 0x1f, 0x1f, 0x1f, 0x1f, 0x1f, 0x1f],
};

/** A ROM character's 8 rows of 5 dots. */
export function romGlyph(code: number): readonly number[] {
  const extra = A00_EXTRA[code];
  if (extra) return extra;
  if (code >= 0x20 && code <= 0x7d) {
    const cols = glyphColumns(code);
    const rows: number[] = [];
    for (let r = 0; r < 8; r++) {
      let row = 0;
      for (let c = 0; c < 5; c++) if (((cols[c] ?? 0) >> r) & 1) row |= 1 << (4 - c);
      rows.push(row);
    }
    return rows;
  }
  // Not in the subset's copy of the ROM: a blank box.
  return [0x1f, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1f, 0x00];
}

/** Character LCD colours, by the `colour` param: background, unlit dot, lit dot (backlight on, then off). */
const LCD_COLOURS = [
  // blue: white characters
  { on: [0x2457d6, 0x2d63e3, 0xeef4ff], off: [0x0e1d45, 0x11224f, 0x6d7894] },
  // green (yellow-green): dark characters
  { on: [0xa6d63f, 0x9bcb39, 0x1c2810], off: [0x6e7b4b, 0x697647, 0x1f2617] },
] as const;

/** Texture pixels per dot (a dot is 3 × 3 with a 1-pixel gap). */
const LCD_DOT = 4;

/**
 * An HD44780: DDRAM (80 characters, line 2 at 0x40), CGRAM for 8 custom
 * characters, the instruction set, 8- and 4-bit interfaces (it powers up in
 * 8-bit mode; the usual 0x3, 0x3, 0x3, 0x2 start switches it to 4-bit), and
 * the picture with cursor and blink. Until it has been set up it shows the
 * top row as solid blocks, as an LCD with a wiring fault does.
 */
export class Hd44780 {
  readonly ddram = new Uint8Array(0x80).fill(0x20);
  readonly cgram = new Uint8Array(64);
  #ac = 0;
  #cg = false;
  #increment = true;
  #shiftOnWrite = false;
  displayOn = false;
  cursor = false;
  blink = false;
  #shift = 0;
  fourBit = false;
  twoLines = false;
  /** Set up: a function set has arrived since power-up. */
  initialised = false;
  #high: number | null = null;

  constructor(
    readonly columns: number,
    readonly rows: number,
  ) {}

  reset(): void {
    this.ddram.fill(0x20);
    this.cgram.fill(0);
    this.#ac = 0;
    this.#cg = false;
    this.#increment = true;
    this.#shiftOnWrite = false;
    this.displayOn = false;
    this.cursor = false;
    this.blink = false;
    this.#shift = 0;
    this.fourBit = false;
    this.twoLines = false;
    this.initialised = false;
    this.#high = null;
  }

  /** A write strobed in by E falling: `bits` are D7–D0 (D3–D0 ignored in 4-bit mode). */
  strobe(rs: boolean, bits: number): void {
    if (!this.fourBit) {
      this.#byte(rs, bits & 0xff);
      return;
    }
    const nibble = (bits >> 4) & 0x0f;
    if (this.#high === null) this.#high = nibble;
    else {
      const b = (this.#high << 4) | nibble;
      this.#high = null;
      this.#byte(rs, b);
    }
  }

  #byte(rs: boolean, b: number): void {
    if (rs) this.#data(b);
    else this.#instruction(b);
  }

  #instruction(b: number): void {
    if (b & 0x80) {
      this.#cg = false;
      this.#ac = b & 0x7f;
    } else if (b & 0x40) {
      this.#cg = true;
      this.#ac = b & 0x3f;
    } else if (b & 0x20) {
      this.fourBit = (b & 0x10) === 0;
      this.twoLines = (b & 0x08) !== 0;
      this.initialised = true;
      this.#high = null;
    } else if (b & 0x10) {
      // Cursor or display shift: S/C (bit 3), R/L (bit 2).
      const right = (b & 0x04) !== 0;
      if (b & 0x08) this.#shift += right ? 1 : -1;
      else this.#move(right ? 1 : -1);
    } else if (b & 0x08) {
      this.displayOn = (b & 0x04) !== 0;
      this.cursor = (b & 0x02) !== 0;
      this.blink = (b & 0x01) !== 0;
    } else if (b & 0x04) {
      this.#increment = (b & 0x02) !== 0;
      this.#shiftOnWrite = (b & 0x01) !== 0;
    } else if (b & 0x02) {
      this.#ac = 0;
      this.#cg = false;
      this.#shift = 0;
    } else if (b & 0x01) {
      this.ddram.fill(0x20);
      this.#ac = 0;
      this.#cg = false;
      this.#shift = 0;
      this.#increment = true;
    }
  }

  #move(step: number): void {
    if (this.#cg) this.#ac = (this.#ac + step) & 0x3f;
    else this.#ac = (this.#ac + step) & 0x7f;
  }

  #data(b: number): void {
    if (this.#cg) this.cgram[this.#ac & 0x3f] = b & 0x1f;
    else this.ddram[this.#ac & 0x7f] = b;
    this.#move(this.#increment ? 1 : -1);
    if (this.#shiftOnWrite && !this.#cg) this.#shift += this.#increment ? -1 : 1;
  }

  /** The DDRAM address of a visible row's first character. */
  #rowStart(row: number): number {
    const base = [0x00, 0x40, this.columns, 0x40 + this.columns][row] ?? 0;
    return base;
  }

  /** What each visible row shows now, as text (Step checks and tests). */
  text(): string[] {
    const out: string[] = [];
    for (let r = 0; r < this.rows; r++) {
      let line = '';
      for (let c = 0; c < this.columns; c++) {
        const code = this.ddram[this.#address(r, c)]!;
        line += code < 8 ? '□' : String.fromCharCode(code);
      }
      out.push(line);
    }
    return out;
  }

  #address(row: number, col: number): number {
    const line = row % 2 === 0 ? 0x00 : 0x40;
    const offset = this.#rowStart(row) - line;
    // Each line is 40 characters long and the shift moves the window along it.
    const pos = (((offset + col - this.#shift) % 40) + 40) % 40;
    return line + pos;
  }

  #glyph(code: number): readonly number[] {
    if (code < 16) {
      const i = (code & 7) * 8;
      return [...this.cgram.slice(i, i + 8)];
    }
    return romGlyph(code);
  }

  /**
   * The glass: `contrast` (0–1) sets how dark the dots are (too little and
   * nothing shows, too much and every dot is dark), `backlight` its colour.
   */
  frame(time: number, backlight: boolean, contrast: number, colour: number): Frame {
    const cols = this.columns;
    const rows = this.rows;
    const width = (cols * 6 - 1) * LCD_DOT;
    const height = (rows * 9 - 1) * LCD_DOT;
    const out = new Uint8Array(width * height);
    const blinkOn = Math.floor(time / 0.4096) % 2 === 0;
    const cursorAt = this.#cg ? -1 : this.#ac;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const address = this.#address(r, c);
        let glyph: readonly number[];
        if (!this.initialised) glyph = r === 0 || (r === 2 && rows === 4) ? A00_EXTRA[0xff]! : [];
        else if (!this.displayOn) glyph = [];
        else {
          glyph = this.#glyph(this.ddram[address]!);
          if (address === cursorAt) {
            if (this.blink && blinkOn) glyph = A00_EXTRA[0xff]!;
            else if (this.cursor) glyph = [...glyph.slice(0, 7), 0x1f];
          }
        }
        for (let dy = 0; dy < 8; dy++)
          for (let dx = 0; dx < 5; dx++) {
            const lit = (((glyph[dy] ?? 0) >> (4 - dx)) & 1) === 1;
            const x0 = (c * 6 + dx) * LCD_DOT;
            const y0 = (r * 9 + dy) * LCD_DOT;
            for (let y = y0; y < y0 + LCD_DOT - 1; y++)
              for (let x = x0; x < x0 + LCD_DOT - 1; x++) out[y * width + x] = lit ? 2 : 1;
          }
      }
    const scheme = LCD_COLOURS[colour] ?? LCD_COLOURS[0];
    const [bg, unlit, lit] = backlight ? scheme.on : scheme.off;
    const shown = mix(unlit, lit, (contrast - 0.1) / 0.25);
    const dark = mix(unlit, lit, (contrast - 0.8) / 0.2);
    return {
      bytes: out,
      width,
      height,
      format: 'indexed',
      palette: [bg, dark, shown],
      on: true,
      text: this.text().join('\n'),
    };
  }
}

// ---- Logic models ---------------------------------------------------------------------

type Params = Readonly<Record<string, number>>;

/** Whether an input reads HIGH now. */
const high = (ctx: LogicContext, input: string) => ctx.inputs[input] ?? false;

/** A Net's HIGH, as a block sees one of its own inputs: by voltage, the hub's `level` otherwise. */
function netOf(element: DigitalBlockElement | undefined, input: string): string | undefined {
  return element?.inputs[input]?.node;
}

/**
 * An SPI device: one of `SPI_DEVICE_KINDS` on its SCK, MOSI (DIN), CS and
 * (for screens) DC and RES Pins, with an optional MISO and BUSY.
 */
export function spiDevice(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const kind = params.device ?? SPI_DEVICE_KINDS.ssd1306;
  // The BMP280 and BME280 on SPI (#238): kinds from ENVIRONMENT_DEVICE_KINDS.
  const environment = environmentSpiDevice(params, element, bus);
  if (environment) return environment;
  const sender = new FrameSender();
  const colour = params.colour ?? 0;
  const component = element?.component ?? element?.id ?? '';
  let oled: OledController | null = null;
  let nokia: Pcd8544 | null = null;
  let tft: TftController | null = null;
  let paper: EpaperController | null = null;
  let matrix: Max7219 | null = null;
  let touch: { x: number; y: number; pressed: boolean } | null = null;
  if (kind === SPI_DEVICE_KINDS.ssd1306)
    oled = new OledController(params.width ?? 128, params.height ?? 64);
  else if (kind === SPI_DEVICE_KINDS.pcd8544) nokia = new Pcd8544();
  else if (
    kind === SPI_DEVICE_KINDS.st7735 ||
    kind === SPI_DEVICE_KINDS.ili9341 ||
    // #284: the ST7789 and GC9A01 take the same command set, on IPS panels.
    kind === SPI_DEVICE_KINDS.st7789 ||
    kind === SPI_DEVICE_KINDS.gc9a01
  )
    tft = new TftController(
      params.width ?? 128,
      params.height ?? 160,
      (params.bgr ?? 1) === 1,
      (params.ips ?? 0) === 1,
    );
  else if (kind === SPI_DEVICE_KINDS.epaper) paper = new EpaperController();
  else if (kind === SPI_DEVICE_KINDS.max7219) matrix = new Max7219();
  else if (kind === SPI_DEVICE_KINDS.xpt2046) touch = { x: 0, y: 0, pressed: false };
  // #284: the ST7920 graphic LCD in serial mode, and an APA102 strip.
  const st7920 = kind === SPI_DEVICE_KINDS.st7920 ? new St7920() : null;
  const apa102 =
    kind === SPI_DEVICE_KINDS.apa102
      ? new Apa102(Math.max(1, Math.round(params.count ?? 8)))
      : null;
  let ledsSent = -Infinity;
  let resetHeld = false;
  let lastCtx: LogicContext | null = null;
  // #284: an ST7920's PSB, read at each update: HIGH (its pull-up) is parallel mode.
  let psbHigh = true;
  /** What the Program last sent the screen to show, as text (#253). */
  let shownText = '';

  const dcNet = netOf(element, 'dc');
  const resNet = netOf(element, 'res');
  const sck = netOf(element, 'sck');
  const mosi = netOf(element, 'mosi');
  const miso = netOf(element, 'miso');
  const cs = netOf(element, 'cs');

  const panelReset = () => {
    shownText = '';
    oled?.reset();
    nokia?.reset();
    tft?.reset();
    paper?.reset();
    matrix?.reset();
    st7920?.reset();
    apa102?.reset();
    sender.touch();
  };

  if (element && bus && sck !== undefined && mosi !== undefined) {
    bus.addSpiDevice({
      block: element.id,
      component,
      sck,
      mosi,
      ...(miso !== undefined && { miso }),
      ...(cs !== undefined && { cs }),
      // #284: the ST7920's chip select (RS) is active HIGH.
      ...(st7920 && { csActiveHigh: true }),
      gnd: element.gnd,
      // The XPT2046 reads in mode 0; the screens take mode 0 (and the TFTs mode 3 too).
      modes: tft || st7920 || apa102 ? [0, 3] : [0],
      transfer(bytes, time, level, text) {
        if (resetHeld) return Array.from({ length: bytes.length }, () => 0);
        if (st7920 || apa102) {
          // The ST7920 listens on its serial line only with PSB held LOW.
          if (st7920 && !psbHigh) {
            if (text !== undefined) shownText = text;
            st7920.receive(bytes);
          }
          apa102?.receive(bytes);
          sender.touch();
          return Array.from({ length: bytes.length }, () => 0);
        }
        const isData = dcNet !== undefined ? level(dcNet) : true;
        if (matrix) {
          // The first module on the chain keeps the last word.
          const n = bytes.length;
          if (n >= 2) matrix.write(bytes[n - 2]!, bytes[n - 1]!);
        } else if (touch) {
          return touchTransfer(bytes);
        } else if (isData) {
          if (text !== undefined) shownText = text;
          oled?.data(bytes);
          nokia?.data(bytes);
          tft?.data(bytes);
          paper?.data(bytes);
        } else {
          oled?.command(bytes);
          nokia?.command(bytes);
          tft?.command(bytes);
          paper?.command(bytes, time);
        }
        sender.touch();
        return Array.from({ length: bytes.length }, () => 0);
      },
      ...(matrix && {
        passOn: (bytes: ArrayLike<number>) => Array.from(bytes).slice(0, -2),
        dout: netOf(element, 'dout'),
      }),
    });
  }

  /**
   * An XPT2046 conversion: a command byte (0x90 reads X, 0xD0 Y, 0xB0 Z1, the
   * pressure) and then 16 clocks bring back the 12-bit result, shifted left 3.
   * The result carries on into the next transfer, as when a Program writes the
   * command and then reads (MicroPython's `write` then `readinto`).
   */
  let touchPending: number[] = [];
  const touchTransfer = (bytes: ArrayLike<number>): number[] => {
    const out = Array.from({ length: bytes.length }, () => 0);
    for (let i = 0; i < bytes.length; i++) {
      out[i] = touchPending.shift() ?? 0;
      const b = bytes[i]! & 0xff;
      if ((b & 0x80) === 0) continue;
      const t = touch!;
      const channel = (b >> 4) & 7;
      const value =
        channel === 5 ? t.x : channel === 1 ? t.y : channel === 3 ? (t.pressed ? 1200 : 0) : 0;
      const word = ((t.pressed || channel === 3 ? value : 0) & 0xfff) << 3;
      touchPending = [(word >> 8) & 0xff, word & 0xff];
    }
    return out;
  };

  const render = (ctx: LogicContext): Frame => {
    const f = renderFrame(ctx);
    return f.on && shownText !== '' ? { ...f, text: shownText } : f;
  };
  const renderFrame = (ctx: LogicContext): Frame => {
    const powered = ctx.supply >= 2;
    if (oled) {
      const on = powered && oled.on;
      return monoFrame(oled.visible(), oled.width, oled.height, colour, on, oled.inverted);
    }
    if (nokia) {
      const lit = element?.inputs.light !== undefined ? high(ctx, 'light') : true;
      const f = nokia.frame(powered && lit, colour);
      return powered ? f : { ...f, palette: [NOKIA_GLASS, NOKIA_GLASS] };
    }
    if (tft) {
      const backlight = element?.inputs.led !== undefined ? high(ctx, 'led') : true;
      return tft.frame(powered && backlight);
    }
    if (paper) return paper.frame(ctx.time);
    if (st7920) {
      const lit = element?.inputs.bla !== undefined && element.inputs.blk !== undefined;
      const backlight = lit && ctx.voltage('bla') - ctx.voltage('blk') > 2;
      return st7920.frame(powered, backlight, colour);
    }
    if (matrix) {
      const f = matrix.frame();
      return powered ? f : { ...f, palette: [0x111114, LED_OFF, LED_OFF] };
    }
    return { bytes: [], width: 0, height: 0, format: 'mono', on: false };
  };

  return {
    update(ctx, cause) {
      lastCtx = ctx;
      if (st7920 && element?.inputs.psb !== undefined) psbHigh = high(ctx, 'psb');
      if (touch) {
        // A press on the screen is a Stimulus (#254): where, in 12-bit panel units.
        const s = ctx.stimuli;
        touch.pressed = s.touched === true || s.touched === 1;
        touch.x = Number(s.touchX ?? 0) & 0xfff;
        touch.y = Number(s.touchY ?? 0) & 0xfff;
        if (element?.outputs.irq)
          ctx.set('irq', touch.pressed && ctx.supply >= 2 ? 'low' : 'float');
        return;
      }
      if (apa102) {
        // An APA102 strip (#284): its colours go to the page as a chain's do, at most a frame each time.
        if (cause.type === 'power') {
          if (ctx.supply < 2) apa102.reset();
          apa102.changed = true;
        }
        if (!apa102.changed) return;
        if (ctx.time - ledsSent < 1 / FRAME_RATE - 1e-12) {
          ctx.wake(ledsSent + 1 / FRAME_RATE, 'frame');
          return;
        }
        apa102.changed = false;
        ledsSent = ctx.time;
        ctx.message({
          type: 'leds',
          colours: ctx.supply >= 2 ? [...apa102.colours] : apa102.colours.map(() => 0),
        });
        return;
      }
      if (cause.type === 'power') {
        if (ctx.supply >= 2) {
          panelReset();
          sender.reset();
        } else sender.touch();
      }
      if (resNet !== undefined && element?.inputs.res !== undefined) {
        const held = !high(ctx, 'res');
        if (held && !resetHeld) panelReset();
        resetHeld = held && ctx.supply >= 2;
      }
      if (paper) {
        if (paper.settle(ctx.time)) sender.touch();
        const busy = paper.busy(ctx.time);
        if (element?.outputs.busy) ctx.drive('busy', busy);
        if (paper.refresh !== null) {
          // Flash through a full refresh, then settle at its end.
          const r = paper.refresh;
          const step = r.full ? (r.end - r.start) / 5 : r.end - r.start;
          const next = Math.min(
            r.end,
            r.start + (Math.floor((ctx.time - r.start) / step) + 1) * step,
          );
          ctx.wake(next + 1e-9, 'refresh');
          sender.touch();
        }
      }
      sender.send(ctx, cause, () => render(ctx));
    },
    report(): Record<string, number | boolean> {
      if (paper && lastCtx) return { busy: paper.busy(lastCtx.time) };
      if (tft) return { screenOn: tft.displayOn && !tft.sleeping };
      if (st7920) return { screenOn: st7920.displayOn && st7920.graphics };
      if (apa102) return { lit: apa102.colours.filter((c) => c !== 0).length };
      if (oled) return { screenOn: oled.on };
      return {};
    },
  };
}

/**
 * The I2C panels (from `devices.ts`'s `i2cDevice`): SSD1306 with full
 * addressing, SH1106, a character LCD's PCF8574 backpack and the HT16K33.
 */
export function i2cPanel(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const kind = params.device ?? I2C_PANEL_KINDS.ssd1306;
  const sender = new FrameSender();
  const colour = params.colour ?? 0;
  const component = element?.component ?? element?.id ?? '';
  const oled =
    kind === I2C_PANEL_KINDS.ssd1306 || kind === I2C_PANEL_KINDS.sh1106
      ? new OledController(
          params.width ?? 128,
          params.height ?? 64,
          kind === I2C_PANEL_KINDS.sh1106,
        )
      : null;
  const lcd =
    kind === I2C_PANEL_KINDS.lcdBackpack
      ? new Hd44780(params.columns ?? 16, params.rows ?? 2)
      : null;
  const seg = kind === I2C_PANEL_KINDS.ht16k33 ? new Ht16k33() : null;
  /** The PCF8574's pins: P0 RS, P1 RW, P2 E, P3 backlight, P4–P7 D4–D7. Up at power-on. */
  let pins = 0xff;
  let lastTime = 0;

  if (element && bus) {
    const sda = element.inputs.sda?.node;
    const scl = element.inputs.scl?.node;
    if (sda !== undefined && scl !== undefined) {
      bus.addDevice({
        block: element.id,
        component,
        sda,
        scl,
        gnd: element.gnd,
        address: () => params.address ?? 0x3c,
        write(bytes, time) {
          lastTime = time;
          if (oled) {
            // Control bytes: 0x00 a stream of commands, 0x40 of data, 0x80/0xC0 one byte.
            let i = 0;
            while (i < bytes.length) {
              const control = bytes[i]!;
              const single = (control & 0x80) !== 0;
              const data = (control & 0x40) !== 0;
              const part = single ? bytes.slice(i + 1, i + 2) : bytes.slice(i + 1);
              if (data) oled.data(part);
              else oled.command(part);
              i += single ? 2 : bytes.length;
            }
          } else if (lcd) {
            for (const b of bytes) {
              // E falling latches the nibble on P4–P7.
              if ((pins & 0x04) !== 0 && (b & 0x04) === 0 && (b & 0x02) === 0)
                lcd.strobe((b & 0x01) !== 0, b & 0xf0);
              pins = b & 0xff;
            }
          } else if (seg) seg.write(bytes);
          sender.touch();
        },
        read(count) {
          return Array.from({ length: count }, () => (lcd ? pins : 0));
        },
      });
    }
  }

  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        if (ctx.supply >= 2) {
          oled?.reset();
          lcd?.reset();
          seg?.reset();
          pins = 0xff;
          sender.reset();
        } else sender.touch();
      }
      const powered = ctx.supply >= 2;
      if (lcd && powered && (lcd.blink || seg)) {
        // Blink the cursor in time.
        ctx.wake(ctx.time + 0.2048, 'blink');
        sender.touch();
      }
      if (seg && seg.blink > 0 && powered) {
        ctx.wake(ctx.time + 0.25, 'blink');
        sender.touch();
      }
      sender.send(ctx, cause, () => {
        if (oled)
          return monoFrame(
            oled.visible(),
            oled.width,
            oled.height,
            colour,
            powered && oled.on,
            oled.inverted,
          );
        if (lcd) {
          const backlight = powered && (pins & 0x08) !== 0 && (params.jumper ?? 1) === 1;
          const contrast = powered ? (params.contrast ?? 50) / 100 : 0;
          return lcd.frame(ctx.time, backlight, contrast, colour);
        }
        const f = seg!.frame(ctx.time);
        return powered ? f : { ...f, palette: [0x0d0d0f, SEGMENT_OFF, SEGMENT_OFF] };
      });
      void lastTime;
    },
    report(): Record<string, number | boolean> {
      if (lcd) return { lcdReady: lcd.initialised };
      if (oled) return { screenOn: oled.on };
      return {};
    },
  };
}

/**
 * An HD44780 on its own Pins (#229): RS, E and D0–D7 (D0–D3 unused in 4-bit
 * mode). E falling latches the data lines. V0's voltage below the supply
 * sets the contrast; A and K are the backlight's anode and cathode.
 */
export function hd44780(params: Params, element: DigitalBlockElement | undefined): LogicModel {
  const lcd = new Hd44780(params.columns ?? 16, params.rows ?? 2);
  const sender = new FrameSender();
  const colour = params.colour ?? 0;
  let lastContrast = 0;
  let lastBacklight = false;
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        if (ctx.supply >= 2) {
          lcd.reset();
          sender.reset();
        } else sender.touch();
      }
      const powered = ctx.supply >= 2;
      if (cause.type === 'inputs' && powered) {
        if (ctx.previous.e === true && ctx.inputs.e === false && !high(ctx, 'rw')) {
          let bits = 0;
          for (let i = 0; i < 8; i++) if (high(ctx, `d${i}`)) bits |= 1 << i;
          lcd.strobe(high(ctx, 'rs'), bits);
          sender.touch();
        }
      }
      if (lcd.blink && powered && cause.type !== 'inputs') {
        ctx.wake(ctx.time + 0.2048, 'blink');
        sender.touch();
      }
      // The backlight: the voltage across A–K lights it; V0 a little above ground gives contrast.
      const backlight =
        powered && element?.inputs.a !== undefined
          ? ctx.voltage('a') - ctx.voltage('k') > 2.4
          : false;
      const v0 = element?.inputs.v0 !== undefined ? ctx.voltage('v0') : 0.6;
      // Best contrast with V0 about 0.4–1 V below… the LCD drive is the supply minus V0.
      const drive = ctx.supply - v0;
      const contrast = powered ? Math.max(0, Math.min(1, (drive - 2.6) / 2.2)) : 0;
      if (cause.type === 'inputs' && Math.abs(contrast - lastContrast) > 0.01) sender.touch();
      if (backlight !== lastBacklight) sender.touch();
      lastContrast = contrast;
      lastBacklight = backlight;
      sender.send(ctx, cause, () => lcd.frame(ctx.time, backlight, contrast, colour));
    },
    report() {
      return { lcdReady: lcd.initialised };
    },
  };
}
/** A TM1637 4-digit display on its CLK and DIO Pins (#232), message by message. */
export function tm1637(
  _params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const tm = new Tm1637();
  const sender = new FrameSender();
  const clk = netOf(element, 'clk');
  const dio = netOf(element, 'dio');
  if (element && bus && clk !== undefined && dio !== undefined) {
    bus.addTwoWire({
      block: element.id,
      clk,
      dio,
      gnd: element.gnd,
      message(bytes) {
        tm.message(bytes);
        sender.touch();
      },
    });
  }
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        if (ctx.supply >= 2) {
          tm.reset();
          sender.reset();
        } else sender.touch();
      }
      const powered = ctx.supply >= 2;
      sender.send(ctx, cause, () => {
        const f = tm.frame();
        return powered ? f : { ...f, palette: [0x0d0d0f, SEGMENT_OFF, SEGMENT_OFF] };
      });
    },
  };
}

/** A WS2812B's current at full white (A) and with every LED dark (A). */
export const LED_FULL_CURRENT = 0.06;
export const LED_IDLE_CURRENT = 0.001;
/** Bits of the load the block drives (its binary-weighted current sinks). */
export const LED_LOAD_BITS = 6;

/**
 * A chain of WS2812B-style LEDs (#233) on DIN, passing the rest of a frame
 * on through DOUT. Its draw follows the colours: each channel at full is a
 * third of 60 mA, set through binary-weighted current sinks (`load0`…).
 */
export function ledChain(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const count = Math.max(1, Math.round(params.count ?? 8));
  let colours = new Array<number>(count).fill(0);
  let changed = true;
  let lastSent = -Infinity;
  const component = element?.component ?? element?.id ?? '';
  const din = netOf(element, 'din');
  const vdd = element?.vcc;
  if (element && bus && din !== undefined && vdd !== undefined) {
    bus.addLedChain({
      block: element.id,
      component,
      din,
      dout: element.inputs.dout?.node ?? `${element.id}#dout`,
      vdd,
      gnd: element.gnd,
      count: () => count,
      show(next) {
        colours = Array.from({ length: count }, (_, i) => next[i] ?? colours[i] ?? 0);
        changed = true;
      },
    });
  }
  const load = () => {
    let sum = 0;
    for (const c of colours) sum += ((c >> 16) & 0xff) + ((c >> 8) & 0xff) + (c & 0xff);
    return sum / (255 * 3 * count);
  };
  return {
    update(ctx, cause) {
      if (cause.type === 'power' && ctx.supply < 2) {
        colours = colours.map(() => 0);
        changed = true;
      }
      // The draw, in 1/63 steps of the chain's full-white current.
      const level = Math.round(load() * (2 ** LED_LOAD_BITS - 1));
      for (let b = 0; b < LED_LOAD_BITS; b++) {
        if (element?.outputs[`load${b}`]) ctx.drive(`load${b}`, ((level >> b) & 1) === 1);
      }
      if (!changed) return;
      if (ctx.time - lastSent < 1 / FRAME_RATE - 1e-12) {
        ctx.wake(lastSent + 1 / FRAME_RATE, 'frame');
        return;
      }
      changed = false;
      lastSent = ctx.time;
      ctx.message({ type: 'leds', colours: ctx.supply >= 2 ? colours : colours.map(() => 0) });
    },
    report() {
      let lit = 0;
      for (const c of colours) if (c !== 0) lit++;
      return { lit };
    },
  };
}

export { rgb565To888 };
