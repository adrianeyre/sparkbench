import { rgb888To565 } from '../model';
import type { SpiSettings } from './bus';
import type { BoardHost, SpiPins } from './board-libraries';
import { ColorBuffer, FrameBuffer, GFX_INVERSE, type Gfx } from './gfx';
import type { HostArg, HostArray } from './mcu';
import { HostError } from './mcu';
import { MADCTL, SEVEN_SEGMENT_DIGITS, fourteenSegmentChar, sevenSegmentChar } from './panels';

export { SEVEN_SEGMENT_DIGITS, fourteenSegmentChar, sevenSegmentChar };

/**
 * The board's side of the screen and LED libraries (#229–#233, #254), shared
 * by C (`Adafruit_ST7735` …) and the Python modules (`st7735` …), which call
 * them through the board's host as `ssd1306` already does (ADR-0062). Each
 * speaks its chip's real protocol through the bus hub: an SPI or I2C
 * transaction per drawing call, TM1637 messages, an addressable-LED frame
 * per `show()`, or (the parallel LCD) edges on the board's own Pins. So a
 * wiring mistake loses the message as it would on a real board, and a
 * Diagnosis can say why (ADR-0063, ADR-0082).
 */

/** What the libraries need from the board. */
export interface DisplayHost {
  readonly host: BoardHost;
  /** `Wire` to an address; 0 sent, 2 no device, 4 bus error. */
  i2cWrite(address: number, bytes: readonly number[], time: number, text?: string): number;
  /** One SPI transaction (chip select is the caller's), on a port's Pins or software ones. */
  /** `text` is what a screen was sent to show (with its data), for Step checks (#253). */
  spiTransfer(
    bytes: ArrayLike<number>,
    time: number,
    settings: SpiSettings,
    pins?: SpiPins,
    text?: string,
  ): number[];
  /** A hardware SPI port's Pins. */
  spiPins(port: number): SpiPins | undefined;
  /** A frame of colours out of a Pin (by id) to addressable LEDs. */
  ledShow(pin: string, colours: readonly number[], time: number): void;
  /** TM1637 start…stop messages on CLK and DIO (Pin ids). */
  twoWire(clk: string, dio: string, messages: number[][], time: number): boolean;
}

const num = (a: HostArg | undefined): number => (typeof a === 'number' ? a : 0);
const str = (a: HostArg | undefined): string => (typeof a === 'string' ? a : '');
const arr = (a: HostArg | undefined): HostArray | null => (typeof a === 'object' ? a : null);

const MODE0: SpiSettings = { mode: 0, msbFirst: true, clock: 8_000_000 };

/** 0xRRGGBB of a hue (0–65535 round the wheel), saturation and value (0–255), as Adafruit's `ColorHSV`. */
export function hsvColour(hue: number, sat = 255, val = 255): number {
  const h = (((hue % 65536) + 65536) % 65536) / 65536;
  const s = Math.max(0, Math.min(255, sat)) / 255;
  const v = Math.max(0, Math.min(255, val)) / 255;
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const u = v * (1 - (1 - f) * s);
  const [r, g, b] = [
    [v, u, p],
    [q, v, p],
    [p, v, u],
    [p, q, v],
    [u, p, v],
    [v, p, q],
  ][i % 6]!;
  return (Math.round(r! * 255) << 16) | (Math.round(g! * 255) << 8) | Math.round(b! * 255);
}

/** Adafruit's `gamma32`: each channel through a 2.6 gamma curve. */
export function gamma32(colour: number): number {
  const g = (c: number) => Math.round(255 * (c / 255) ** 2.6);
  return (g((colour >> 16) & 0xff) << 16) | (g((colour >> 8) & 0xff) << 8) | g(colour & 0xff);
}

/** A colour scaled by a brightness (0–255), as `setBrightness` does when shown. */
export function scaleColour(colour: number, brightness: number): number {
  const k = Math.max(0, Math.min(255, brightness)) / 255;
  const s = (c: number) => Math.round(c * k);
  return (s((colour >> 16) & 0xff) << 16) | (s((colour >> 8) & 0xff) << 8) | s(colour & 0xff);
}

/** FastLED's named colours (`CRGB::Red` …). */
export const CRGB_NAMES: Readonly<Record<string, number>> = {
  Black: 0x000000,
  White: 0xffffff,
  Red: 0xff0000,
  Green: 0x008000,
  Lime: 0x00ff00,
  Blue: 0x0000ff,
  Yellow: 0xffff00,
  Orange: 0xffa500,
  Purple: 0x800080,
  Cyan: 0x00ffff,
  Aqua: 0x00ffff,
  Magenta: 0xff00ff,
  Pink: 0xffc0cb,
  HotPink: 0xff69b4,
  Gold: 0xffd700,
  Indigo: 0x4b0082,
  Violet: 0xee82ee,
  Teal: 0x008080,
  Navy: 0x000080,
  Gray: 0x808080,
  Grey: 0x808080,
  Brown: 0xa52a2a,
  DarkGreen: 0x006400,
  SkyBlue: 0x87ceeb,
  Warmwhite: 0xfff4e5,
};

/** FastLED's `CHSV(h, s, v)`: hue 0–255 round the wheel. */
export function chsv(hue: number, sat: number, val: number): number {
  return hsvColour(((hue & 0xff) * 65536) / 256, sat & 0xff, val & 0xff);
}

// ---- Screens ---------------------------------------------------------------------------

/** How a screen is reached: I2C at an address, or SPI with its control Pins (ids). */
type Link =
  | { readonly kind: 'i2c'; address: number }
  | {
      readonly kind: 'spi';
      readonly cs?: string;
      readonly dc?: string;
      readonly rst?: string;
      /** Software SPI's Pins; hardware port 0's otherwise. */
      readonly pins?: SpiPins;
    };

type Controller =
  | 'ssd1306'
  | 'sh1106'
  | 'pcd8544'
  | 'st7735'
  | 'ili9341'
  | 'epaper'
  // #284 displays and meters
  | 'st7789'
  | 'gc9a01'
  | 'st7920';

/** The colour TFTs: RGB565, drawn as they go (#231, #284). */
const TFTS: ReadonlySet<Controller> = new Set(['st7735', 'ili9341', 'st7789', 'gc9a01']);
/** #284: the IPS panels, which the libraries switch to true colours with INVON. */
const IPS: ReadonlySet<Controller> = new Set(['st7789', 'gc9a01']);

interface Screen {
  readonly controller: Controller;
  readonly link: Link;
  /** The drawing: page-layout mono for the OLEDs, Nokia and e-paper, RGB565 for the TFTs. */
  readonly gfx: Gfx;
  /** For the TFTs, which draw straight to the screen: the part of the buffer drawn since the last send. */
  dirty: { x0: number; y0: number; x1: number; y1: number } | null;
  /** `GxEPD2`: a refresh asked for and the BUSY Pin; a partial window. */
  busy?: string;
  partial?: boolean;
  /** The refresh under way: when it may end at the latest. */
  waiting?: number | null;
  /** When the refresh under way was asked for. */
  refreshFrom?: number;
  /** A reset pulse on RST under way (`hardReset`). */
  reset?: { high: boolean; until: number } | undefined;
  /** The Nokia's contrast and bias. */
  contrast?: number;
  bgr?: boolean;
  /** What was printed since the screen was last cleared (Step checks). */
  text: string;
  /** #284: the SPI mode it is clocked in (`init(240, 240, SPI_MODE3)`). */
  mode?: SpiSettings['mode'];
  /** #284 U8g2: the draw colour, and whether text positions are its top (else its baseline). */
  drawColour?: number;
  fontTop?: boolean;
}

/** Colour TFT colours (RGB565) the libraries name. */
const TFT_COLOURS = {
  BLACK: 0x0000,
  WHITE: 0xffff,
  RED: 0xf800,
  GREEN: 0x07e0,
  BLUE: 0x001f,
  CYAN: 0x07ff,
  MAGENTA: 0xf81f,
  YELLOW: 0xffe0,
  ORANGE: 0xfc00,
} as const;
export { TFT_COLOURS };

/** MADCTL for each rotation, as the common libraries send it (MX | BGR is upright). */
const ROTATION_MADCTL = [
  MADCTL.MX,
  MADCTL.MV,
  MADCTL.MY,
  MADCTL.MX | MADCTL.MY | MADCTL.MV,
] as const;

/** The bytes in one SPI transaction the libraries send at most (a burst of pixels). */
const SPI_CHUNK = 4096;
/** The most characters of a screen's printed text kept for Step checks: a TFT never clears it. */
const SCREEN_TEXT_KEPT = 400;

export function displayLibraries(dh: DisplayHost) {
  const { host } = dh;
  const pin = (n: number): string | undefined => (n < 0 ? undefined : host.pinOf(n));
  /** SPI Pins by number, or undefined (the hardware port's) when SCK or MOSI isn't a Pin. */
  const spiPinsOf = (sck: number, mosi: number, miso = -1): SpiPins | undefined => {
    const c = pin(sck);
    const o = pin(mosi);
    if (c === undefined || o === undefined) return undefined;
    const i = pin(miso);
    return { sck: c, mosi: o, ...(i !== undefined && { miso: i }) };
  };
  const screens = new Map<number, Screen>();
  const lcds = new Map<number, LcdState>();
  const matrices = new Map<number, MatrixState>();
  const parolas = new Map<number, ParolaState>();
  const segs = new Map<number, Tm1637State>();
  const alphas = new Map<number, AlphaState>();
  const pixels = new Map<number, PixelState>();
  const touches = new Map<number, TouchState>();
  const fast = { leds: [] as { pin: string; array: HostArray; count: number }[], brightness: 255 };
  /** #284: APA102 strips FastLED clocks out on a data and a clock Pin. */
  const dotstars: { pins: SpiPins; array: HostArray; count: number; order: number }[] = [];

  // ---- Transports ------------------------------------------------------------------

  const drive = (p: string | undefined, high: boolean, time: number) => {
    if (p !== undefined) host.drivePin?.(p, high, time);
  };

  /** Sends bytes to a screen: commands (DC low, I2C control 0x00) or data (DC high, 0x40). */
  const send = (s: Screen, isData: boolean, bytes: ArrayLike<number>, time: number) => {
    const link = s.link;
    if (link.kind === 'i2c') {
      // I2C carries at most a chunk per transaction, as the libraries' buffers do.
      for (let i = 0; i < bytes.length || i === 0; i += SPI_CHUNK) {
        const part = Array.from(
          { length: Math.min(SPI_CHUNK, bytes.length - i) },
          (_, k) => bytes[i + k]! & 0xff,
        );
        dh.i2cWrite(
          link.address,
          [isData ? 0x40 : 0x00, ...part],
          time,
          isData ? s.text : undefined,
        );
        if (bytes.length === 0) break;
      }
      return;
    }
    drive(link.cs, false, time);
    drive(link.dc, isData, time);
    for (let i = 0; i < bytes.length; i += SPI_CHUNK) {
      const part =
        bytes.length <= SPI_CHUNK ? bytes : Array.prototype.slice.call(bytes, i, i + SPI_CHUNK);
      dh.spiTransfer(
        part as ArrayLike<number>,
        time,
        s.mode === undefined ? MODE0 : { ...MODE0, mode: s.mode },
        link.pins,
        isData ? s.text : undefined,
      );
    }
  };
  const command = (s: Screen, bytes: readonly number[], time: number) =>
    send(s, false, bytes, time);
  const data = (s: Screen, bytes: ArrayLike<number>, time: number) => send(s, true, bytes, time);
  const release = (s: Screen, time: number) => {
    if (s.link.kind === 'spi') drive(s.link.cs, true, time);
  };

  /** A reset pulse on RST, if the screen has one. */
  /**
   * The libraries' reset on RST: low for 1 ms, then high and 10 ms for the
   * chip to wake, before anything is sent. The Program waits meanwhile (the
   * call ends the slice and is made again), so the panel sees the pulse
   * before the commands, as it would on a real board. Null once done.
   */
  const hardReset = (s: Screen, time: number): { wait: number } | null => {
    if (s.link.kind !== 'spi' || s.link.rst === undefined) return null;
    const r = s.reset;
    if (r === undefined) {
      drive(s.link.rst, false, time);
      s.reset = { high: false, until: time + 1e-3 };
      return { wait: s.reset.until };
    }
    if (time < r.until - 1e-12) return { wait: r.until };
    if (!r.high) {
      drive(s.link.rst, true, time);
      s.reset = { high: true, until: time + 10e-3 };
      return { wait: s.reset.until };
    }
    s.reset = undefined;
    return null;
  };

  // ---- Monochrome: SSD1306, SH1106, PCD8544, e-paper -------------------------------------

  const monoBytes = (s: Screen): Uint8Array => (s.gfx as FrameBuffer).bytes;

  const showMono = (s: Screen, time: number) => {
    const b = monoBytes(s);
    const { rawWidth: w, rawHeight: h } = s.gfx;
    switch (s.controller) {
      case 'ssd1306':
        command(s, [0x21, 0, w - 1, 0x22, 0, h / 8 - 1], time);
        data(s, b, time);
        break;
      case 'sh1106':
        // Page addressing only: each page from column 2.
        for (let p = 0; p < h / 8; p++) {
          command(s, [0xb0 + p, 0x02, 0x10], time);
          data(s, b.subarray(p * w, (p + 1) * w), time);
        }
        break;
      case 'pcd8544':
        command(s, [0x20, 0x40, 0x80], time);
        data(s, b, time);
        break;
    }
    release(s, time);
  };

  const startMono = (s: Screen, time: number, height: number) => {
    switch (s.controller) {
      case 'ssd1306':
        command(
          s,
          [
            0xae,
            0xd5,
            0x80,
            0xa8,
            height - 1,
            0x8d,
            0x14,
            0x20,
            0x00,
            0xda,
            height === 32 ? 0x02 : 0x12,
            0xa6,
            0xaf,
          ],
          time,
        );
        break;
      case 'sh1106':
        command(
          s,
          [
            0xae, 0xd5, 0x80, 0xa8, 0x3f, 0xad, 0x8b, 0xa1, 0xc8, 0xda, 0x12, 0x81, 0x80, 0xa6,
            0xaf,
          ],
          time,
        );
        break;
      case 'pcd8544': {
        const contrast = s.contrast ?? 40;
        command(s, [0x21, 0x80 | (contrast & 0x7f), 0x04, 0x10 | 0x04, 0x20, 0x0c], time);
        break;
      }
    }
    release(s, time);
  };

  // ---- Colour TFTs: ST7735, ILI9341 ------------------------------------------------------

  const startTft = (s: Screen, time: number) => {
    command(s, [0x01], time);
    command(s, [0x11], time);
    command(s, [0x3a], time);
    data(s, [0x05], time);
    command(s, [0x36], time);
    data(s, [madctl(s)], time);
    // #284: an IPS panel shows true colours once inverted.
    if (IPS.has(s.controller)) command(s, [0x21], time);
    command(s, [0x29], time);
    release(s, time);
    s.gfx.fill(0);
    markAll(s);
  };

  const madctl = (s: Screen) => ROTATION_MADCTL[s.gfx.rotation & 3]! | (s.bgr ? MADCTL.BGR : 0);

  const mark = (s: Screen, x: number, y: number) => {
    const d = s.dirty;
    if (d === null) s.dirty = { x0: x, y0: y, x1: x, y1: y };
    else {
      d.x0 = Math.min(d.x0, x);
      d.y0 = Math.min(d.y0, y);
      d.x1 = Math.max(d.x1, x);
      d.y1 = Math.max(d.y1, y);
    }
  };
  const markAll = (s: Screen) => {
    s.dirty = { x0: 0, y0: 0, x1: s.gfx.rawWidth - 1, y1: s.gfx.rawHeight - 1 };
  };

  /**
   * Sends the part of a TFT's buffer drawn since the last send: the window
   * (in the rotated coordinates the screen's MADCTL uses), then its pixels.
   */
  const flushTft = (s: Screen, time: number) => {
    const d = s.dirty;
    if (d === null) return;
    s.dirty = null;
    const g = s.gfx as ColorBuffer;
    const [ax, ay] = g.fromRaw(d.x0, d.y0);
    const [bx, by] = g.fromRaw(d.x1, d.y1);
    const x0 = Math.min(ax, bx);
    const x1 = Math.max(ax, bx);
    const y0 = Math.min(ay, by);
    const y1 = Math.max(ay, by);
    command(s, [0x2a], time);
    data(s, [x0 >> 8, x0 & 0xff, x1 >> 8, x1 & 0xff], time);
    command(s, [0x2b], time);
    data(s, [y0 >> 8, y0 & 0xff, y1 >> 8, y1 & 0xff], time);
    command(s, [0x2c], time);
    const out = new Uint8Array((x1 - x0 + 1) * (y1 - y0 + 1) * 2);
    let k = 0;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const c = g.getPixel(x, y);
        out[k++] = c >> 8;
        out[k++] = c & 0xff;
      }
    data(s, out, time);
    release(s, time);
  };

  /** A TFT drawing call: what it changed goes to the screen straight away. */
  const drawTft = (s: Screen, time: number, draw: () => void) => {
    const g = s.gfx as ColorBuffer;
    const before = g.pixels.slice();
    draw();
    const w = g.rawWidth;
    for (let i = 0; i < before.length; i++)
      if (before[i] !== g.pixels[i]) mark(s, i % w, Math.floor(i / w));
    flushTft(s, time);
  };

  // ---- E-paper (GxEPD2-style, SSD1680) ------------------------------------------------------

  /** The e-paper's buffer (landscape, 1 = black) as its RAM wants it: 128 across, 1 = white. */
  const paperRam = (s: Screen): Uint8Array => {
    const g = s.gfx as FrameBuffer;
    const out = new Uint8Array(16 * 296).fill(0xff);
    for (let y = 0; y < 128; y++)
      for (let x = 0; x < 296; x++) {
        if (!g.pixel(x, y)) continue;
        // Landscape (x, y) is RAM row x, RAM column 127 − y.
        const rx = 127 - y;
        out[x * 16 + (rx >> 3)]! &= ~(0x80 >> (rx & 7));
      }
    return out;
  };

  /** Sends the picture and starts a refresh; the library then waits on BUSY. */
  const paperRefresh = (s: Screen, time: number) => {
    command(s, [0x12], time);
    command(s, [0x11], time);
    data(s, [0x03], time);
    command(s, [0x4e], time);
    data(s, [0x00], time);
    command(s, [0x4f], time);
    data(s, [0x00, 0x00], time);
    command(s, [0x24], time);
    data(s, paperRam(s), time);
    command(s, [0x22], time);
    data(s, [s.partial ? 0xff : 0xf7], time);
    command(s, [0x20], time);
    release(s, time);
    s.waiting = time + 10;
    s.refreshFrom = time;
  };

  /** Waits for BUSY to go low (or 10 s, as GxEPD2 gives up), ending the slice meanwhile. */
  const paperWait = (s: Screen, time: number): number | { wait: number } => {
    if (s.waiting === null || s.waiting === undefined) return 0;
    // GxEPD2 gives the panel a moment to raise BUSY before it starts watching it.
    const from = (s.refreshFrom ?? time) + 1e-3;
    if (time < from - 1e-12) return { wait: from };
    const busy = s.busy !== undefined && (host.read?.(s.busy) ?? false);
    if (busy && time < s.waiting) return { wait: Math.min(s.waiting, time + 0.02) };
    s.waiting = null;
    return 0;
  };

  // ---- Making screens ---------------------------------------------------------------------

  const makeScreen = (
    object: number,
    controller: Controller,
    link: Link,
    width: number,
    height: number,
  ): Screen => {
    const colour = TFTS.has(controller);
    const s: Screen = {
      controller,
      link,
      gfx: colour ? new ColorBuffer(width, height) : new FrameBuffer(width, height),
      dirty: null,
      text: '',
      ...(controller === 'ili9341' && { bgr: true }),
      ...(controller === 'st7735' && { bgr: true }),
      ...(controller === 'gc9a01' && { bgr: true }),
    };
    screens.set(object, s);
    return s;
  };

  /** Drawing calls every screen has (the GFX library's); undefined if `m` isn't one. */
  const gfxCall = (
    s: Screen,
    m: string,
    args: readonly HostArg[],
    time: number,
  ): number | undefined => {
    const n = (i: number) => num(args[i]);
    const g = s.gfx;
    const tft = TFTS.has(s.controller);
    // On the e-paper a colour is GxEPD_BLACK (0) or GxEPD_WHITE (0xFFFF): store black as 1.
    const c = (v: number) => (s.controller === 'epaper' ? (v === 0xffff ? 0 : 1) : v);
    const draw = (fn: () => void) => {
      if (tft) drawTft(s, time, fn);
      else fn();
      return 0;
    };
    switch (m) {
      case 'drawPixel':
        return draw(() => g.drawPixel(n(0), n(1), c(n(2))));
      case 'drawLine':
        return draw(() => g.drawLine(n(0), n(1), n(2), n(3), c(n(4))));
      case 'drawFastHLine':
        return draw(() => g.drawLine(n(0), n(1), n(0) + n(2) - 1, n(1), c(n(3))));
      case 'drawFastVLine':
        return draw(() => g.drawLine(n(0), n(1), n(0), n(1) + n(2) - 1, c(n(3))));
      case 'drawRect':
        return draw(() => g.drawRect(n(0), n(1), n(2), n(3), c(n(4))));
      case 'fillRect':
        return draw(() => g.fillRect(n(0), n(1), n(2), n(3), c(n(4))));
      case 'drawCircle':
        return draw(() => g.circle(n(0), n(1), n(2), c(n(3)), false));
      case 'fillCircle':
        return draw(() => g.circle(n(0), n(1), n(2), c(n(3)), true));
      case 'drawRoundRect':
        return draw(() => g.drawRoundRect(n(0), n(1), n(2), n(3), n(4), c(n(5))));
      case 'fillRoundRect':
        return draw(() => g.drawRoundRect(n(0), n(1), n(2), n(3), n(4), c(n(5)), true));
      case 'drawTriangle':
        return draw(() => g.triangle(n(0), n(1), n(2), n(3), n(4), n(5), c(n(6)), false));
      case 'fillTriangle':
        return draw(() => g.triangle(n(0), n(1), n(2), n(3), n(4), n(5), c(n(6)), true));
      case 'fillScreen':
        if (!tft && c(n(0)) === 0) s.text = '';
        return draw(() => g.fill(c(n(0))));
      case 'drawBitmap': {
        const bits = arr(args[2]);
        if (bits)
          return draw(() =>
            g.drawBitmap(
              n(0),
              n(1),
              toArray(bits),
              n(3),
              n(4),
              c(n(5)),
              args.length > 6 ? c(n(6)) : null,
            ),
          );
        return 0;
      }
      // framebuf's poly and scroll, for the Python screen drivers (#230); C has no such call.
      case 'poly': {
        const points = arr(args[2]);
        if (points) return draw(() => g.poly(n(0), n(1), toArray(points), c(n(3)), n(4) !== 0));
        return 0;
      }
      case 'scroll':
        return draw(() => g.scroll(n(0), n(1)));
      case 'drawRGBBitmap': {
        const colours = arr(args[2]);
        if (colours) return draw(() => g.drawRGBBitmap(n(0), n(1), toArray(colours), n(3), n(4)));
        return 0;
      }
      case 'setCursor':
        g.cursorX = n(0);
        g.cursorY = n(1);
        return 0;
      case 'setTextSize':
        g.textSize = Math.max(1, n(0));
        return 0;
      case 'setTextColor':
        g.textColor = c(n(0));
        g.textBackground = args.length > 1 ? c(n(1)) : null;
        return 0;
      case 'setTextWrap':
        g.wrap = n(0) !== 0;
        return 0;
      case 'cp437':
        return 0;
      case 'width':
        return g.width;
      case 'height':
        return g.height;
      case 'getRotation':
        return g.rotation;
      case 'color565':
        return rgb888To565(n(0), n(1), n(2));
      case 'setRotation': {
        g.rotation = n(0) & 3;
        if (tft) {
          command(s, [0x36], time);
          data(s, [madctl(s)], time);
          release(s, time);
        }
        return 0;
      }
    }
    return undefined;
  };

  /** A screen library call; undefined if `m` isn't one. */
  const screenCall = (
    cls: string,
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ): number | { wait: number } | undefined => {
    const n = (i: number) => num(args[i]);
    if (m === 'new') {
      switch (cls) {
        case 'Adafruit_SSD1306': {
          const w = n(0) || 128;
          const h = n(1) || 64;
          // (w, h, &SPI, dc, rst, cs) on hardware SPI; (w, h, mosi, sclk, dc, rst, cs) in software.
          const link: Link =
            args.length >= 7
              ? {
                  kind: 'spi',
                  pins: { sck: pin(n(3))!, mosi: pin(n(2))! },
                  dc: pin(n(4)),
                  rst: pin(n(5)),
                  cs: pin(n(6)),
                }
              : { kind: 'spi', dc: pin(n(3)), rst: pin(n(4)), cs: pin(n(5)) };
          makeScreen(object, 'ssd1306', link, w, h);
          return 0;
        }
        case 'Adafruit_SH1106G':
          makeScreen(object, 'sh1106', { kind: 'i2c', address: 0x3c }, n(0) || 128, n(1) || 64);
          return 0;
        case 'Adafruit_PCD8544': {
          // (dc, cs, rst) on hardware SPI; (sclk, din, dc, cs, rst) in software.
          const link: Link =
            args.length >= 5
              ? {
                  kind: 'spi',
                  pins: { sck: pin(n(0))!, mosi: pin(n(1))! },
                  dc: pin(n(2)),
                  cs: pin(n(3)),
                  rst: pin(n(4)),
                }
              : { kind: 'spi', dc: pin(n(0)), cs: pin(n(1)), rst: pin(n(2)) };
          makeScreen(object, 'pcd8544', link, 84, 48);
          return 0;
        }
        case 'Adafruit_ST7735':
        case 'Adafruit_ILI9341': {
          const ili = cls === 'Adafruit_ILI9341';
          // (cs, dc, rst) on hardware SPI; (cs, dc, mosi, sclk, rst[, miso]) in software.
          const link: Link =
            args.length >= 5
              ? {
                  kind: 'spi',
                  cs: pin(n(0)),
                  dc: pin(n(1)),
                  pins: { mosi: pin(n(2))!, sck: pin(n(3))! },
                  rst: pin(n(4)),
                }
              : {
                  kind: 'spi',
                  cs: pin(n(0)),
                  dc: pin(n(1)),
                  rst: args.length > 2 ? pin(n(2)) : undefined,
                };
          makeScreen(object, ili ? 'ili9341' : 'st7735', link, ili ? 240 : 128, ili ? 320 : 160);
          return 0;
        }
        // #284: the 1.3" ST7789 (CS −1 on the module with none) and the round GC9A01A.
        case 'Adafruit_ST7789':
        case 'Adafruit_GC9A01A': {
          const link: Link =
            args.length >= 5
              ? {
                  kind: 'spi',
                  cs: pin(n(0)),
                  dc: pin(n(1)),
                  pins: { mosi: pin(n(2))!, sck: pin(n(3))! },
                  rst: pin(n(4)),
                }
              : {
                  kind: 'spi',
                  cs: pin(n(0)),
                  dc: pin(n(1)),
                  rst: args.length > 2 ? pin(n(2)) : undefined,
                };
          makeScreen(object, cls === 'Adafruit_ST7789' ? 'st7789' : 'gc9a01', link, 240, 240);
          return 0;
        }
        case 'GxEPD2_BW': {
          // (cs, dc, rst, busy); Python adds (sck, mosi) of its SPI object.
          const pins = args.length >= 6 ? spiPinsOf(n(4), n(5)) : undefined;
          const s = makeScreen(
            object,
            'epaper',
            { kind: 'spi', cs: pin(n(0)), dc: pin(n(1)), rst: pin(n(2)), ...(pins && { pins }) },
            296,
            128,
          );
          const busy = pin(n(3));
          if (busy !== undefined) s.busy = busy;
          s.waiting = null;
          return 0;
        }
      }
      return undefined;
    }
    const s = screens.get(object);
    if (s === undefined) return undefined;
    const drawn = gfxCall(s, m, args, time);
    if (drawn !== undefined) return drawn;
    const tft = TFTS.has(s.controller);
    switch (m) {
      case 'begin': {
        const resetting = hardReset(s, time);
        if (resetting) return resetting;
        if (s.controller === 'sh1106') {
          if (s.link.kind === 'i2c' && args.length >= 1 && n(0) > 0) s.link.address = n(0) & 0x7f;
          startMono(s, time, s.gfx.rawHeight);
          return 1;
        }
        if (s.controller === 'pcd8544') {
          if (args.length >= 1) s.contrast = n(0);
          startMono(s, time, 48);
          return 1;
        }
        if (s.controller === 'ssd1306') {
          startMono(s, time, s.gfx.rawHeight);
          return 1;
        }
        if (tft) {
          startTft(s, time);
          return 0;
        }
        return 0;
      }
      case 'initR': {
        const resetting = hardReset(s, time);
        if (resetting) return resetting;
        // The tab colour says the panel's colour order: green is RGB, the rest BGR.
        s.bgr = n(0) !== 0;
        startTft(s, time);
        return 0;
      }
      case 'display':
        if (s.controller === 'epaper') {
          // The call is made again after each wait: refresh only the first time.
          if (s.waiting === null || s.waiting === undefined) {
            s.partial = n(0) !== 0;
            paperRefresh(s, time);
          }
          return paperWait(s, time);
        }
        showMono(s, time);
        return 0;
      case 'clearDisplay':
        s.gfx.fill(0);
        s.text = '';
        return 0;
      case 'invertDisplay':
        if (tft) command(s, [(n(0) !== 0) !== IPS.has(s.controller) ? 0x21 : 0x20], time);
        else if (s.controller === 'pcd8544') command(s, [0x20, n(0) ? 0x0d : 0x0c], time);
        else command(s, [n(0) ? 0xa7 : 0xa6], time);
        release(s, time);
        return 0;
      case 'setContrast':
        s.contrast = n(0);
        if (s.controller === 'pcd8544') command(s, [0x21, 0x80 | (n(0) & 0x7f), 0x20], time);
        else command(s, [0x81, n(0) & 0xff], time);
        release(s, time);
        return 0;
      case 'setBias':
        command(s, [0x21, 0x10 | (n(0) & 7), 0x20], time);
        release(s, time);
        return 0;
      case 'enableDisplay':
        command(s, [n(0) ? 0x29 : 0x28], time);
        release(s, time);
        return 0;
      case 'enableSleep':
        command(s, [n(0) ? 0x10 : 0x11], time);
        release(s, time);
        return 0;
      // GxEPD2: paged drawing (one page here), windows and power.
      case 'init': {
        // #284: `init(240, 240[, SPI_MODE3])` on the ST7789.
        if (s.controller === 'st7789') {
          const resetting = hardReset(s, time);
          if (resetting) return resetting;
          if (args.length > 2) s.mode = (n(2) & 3) as SpiSettings['mode'];
          const w = n(0) || 240;
          const h = n(1) || 240;
          if (w !== s.gfx.rawWidth || h !== s.gfx.rawHeight)
            screens.set(object, { ...s, gfx: new ColorBuffer(w, h) });
          startTft(screens.get(object)!, time);
          return 0;
        }
        const resetting = hardReset(s, time);
        if (resetting) return resetting;
        s.gfx.fill(0);
        return 0;
      }
      case 'setFullWindow':
        s.partial = false;
        return 0;
      case 'setPartialWindow':
        s.partial = true;
        return 0;
      case 'firstPage':
        s.gfx.fill(0);
        s.text = '';
        return 0;
      case 'nextPage': {
        if (s.waiting === null || s.waiting === undefined) paperRefresh(s, time);
        const r = paperWait(s, time);
        return typeof r === 'object' ? r : 0;
      }
      case 'hibernate':
      case 'powerOff':
        command(s, [0x10], time);
        data(s, [0x01], time);
        release(s, time);
        return 0;
    }
    return undefined;
  };

  // ---- Character LCDs (#229) ----------------------------------------------------------

  interface LcdState {
    /** The PCF8574 backpack's address, or the board's Pins (RS, RW, E, D0–D7 or D4–D7). */
    readonly i2c?: { address: number };
    readonly pins?: { rs?: string; rw?: string; e?: string; data: (string | undefined)[] };
    cols: number;
    rows: number;
    backlight: boolean;
    /** Display control: display, cursor, blink. */
    control: number;
    /** Entry mode. */
    entry: number;
    /** When the parallel bus is free for the next write (edges queue after earlier ones). */
    free: number;
  }

  const LCD_ROW_OFFSETS = (cols: number) => [0x00, 0x40, cols, 0x40 + cols];

  /** One nibble (D4–D7) or byte to the LCD, with RS. */
  const lcdWrite = (l: LcdState, rs: boolean, value: number, nibble: boolean, time: number) => {
    if (l.i2c) {
      const bl = l.backlight ? 0x08 : 0;
      const sendNibble = (v: number) => {
        const b = ((v & 0x0f) << 4) | bl | (rs ? 1 : 0);
        dh.i2cWrite(l.i2c!.address, [b, b | 0x04, b], time);
      };
      if (nibble) sendNibble(value);
      else {
        sendNibble(value >> 4);
        sendNibble(value);
      }
      return;
    }
    const p = l.pins!;
    const fourBit = p.data.length === 4;
    const strobe = (bits: number, width: number) => {
      const t = Math.max(time, l.free);
      drive(p.rs, rs, t);
      drive(p.rw, false, t);
      for (let i = 0; i < width; i++) drive(p.data[i], ((bits >> i) & 1) === 1, t);
      drive(p.e, true, t + 1e-6);
      drive(p.e, false, t + 2e-6);
      l.free = t + 3e-6;
    };
    if (nibble) strobe(value & 0x0f, 4);
    else if (fourBit) {
      strobe(value >> 4, 4);
      strobe(value & 0x0f, 4);
    } else strobe(value, 8);
  };
  const lcdCommand = (l: LcdState, c: number, time: number) => lcdWrite(l, false, c, false, time);

  const lcdStart = (l: LcdState, time: number) => {
    const fourBit = l.i2c !== undefined || l.pins!.data.length === 4;
    if (l.i2c) dh.i2cWrite(l.i2c.address, [l.backlight ? 0x08 : 0], time);
    if (fourBit) {
      // The datasheet's start into 4-bit mode: 0x3 three times, then 0x2.
      for (const v of [0x3, 0x3, 0x3, 0x2]) lcdWrite(l, false, v, true, time);
      lcdCommand(l, 0x20 | (l.rows > 1 ? 0x08 : 0), time);
    } else lcdCommand(l, 0x30 | (l.rows > 1 ? 0x08 : 0), time);
    l.control = 0x04;
    lcdCommand(l, 0x08 | l.control, time);
    lcdCommand(l, 0x01, time);
    l.entry = 0x02;
    lcdCommand(l, 0x04 | l.entry, time);
  };

  const lcdCall = (
    cls: string,
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ): number | undefined => {
    const n = (i: number) => num(args[i]);
    if (m === 'new') {
      if (cls === 'LiquidCrystal_I2C') {
        lcds.set(object, {
          i2c: { address: n(0) & 0x7f },
          cols: n(1) || 16,
          rows: n(2) || 2,
          backlight: true,
          control: 0x04,
          entry: 0x02,
          free: 0,
        });
        return 0;
      }
      // (rs, en, d4–d7), (rs, rw, en, d4–d7), (rs, en, d0–d7) or (rs, rw, en, d0–d7).
      const p = args.map((a) => pin(num(a)));
      const withRw = args.length === 7 || args.length === 11;
      const rs = p[0];
      const rw = withRw ? p[1] : undefined;
      const e = withRw ? p[2] : p[1];
      const dataPins = p.slice(withRw ? 3 : 2);
      lcds.set(object, {
        pins: { rs, rw, e, data: dataPins },
        cols: 16,
        rows: 2,
        backlight: true,
        control: 0x04,
        entry: 0x02,
        free: 0,
      });
      return 0;
    }
    const l = lcds.get(object);
    if (l === undefined) return undefined;
    switch (m) {
      case 'begin':
        if (args.length >= 2) {
          l.cols = n(0);
          l.rows = n(1);
        }
        lcdStart(l, time);
        return 0;
      case 'init':
        lcdStart(l, time);
        return 0;
      case 'clear':
        lcdCommand(l, 0x01, time);
        return 0;
      case 'home':
        lcdCommand(l, 0x02, time);
        return 0;
      case 'setCursor': {
        const row = Math.max(0, Math.min(l.rows - 1, n(1)));
        lcdCommand(l, 0x80 | ((LCD_ROW_OFFSETS(l.cols)[row]! + n(0)) & 0x7f), time);
        return 0;
      }
      case 'write':
        lcdWrite(l, true, n(0) & 0xff, false, time);
        return 1;
      case 'createChar': {
        const bitmap = arr(args[1]);
        lcdCommand(l, 0x40 | ((n(0) & 7) << 3), time);
        for (let i = 0; i < 8; i++) lcdWrite(l, true, (bitmap?.get(i) ?? 0) & 0x1f, false, time);
        return 0;
      }
      case 'backlight':
      case 'noBacklight':
        l.backlight = m === 'backlight';
        if (l.i2c) dh.i2cWrite(l.i2c.address, [l.backlight ? 0x08 : 0], time);
        return 0;
      case 'display':
      case 'noDisplay':
      case 'cursor':
      case 'noCursor':
      case 'blink':
      case 'noBlink': {
        const bit = m.endsWith('isplay') ? 0x04 : m.endsWith('ursor') ? 0x02 : 0x01;
        l.control = m.startsWith('no') ? l.control & ~bit : l.control | bit;
        lcdCommand(l, 0x08 | l.control, time);
        return 0;
      }
      case 'scrollDisplayLeft':
        lcdCommand(l, 0x18, time);
        return 0;
      case 'scrollDisplayRight':
        lcdCommand(l, 0x1c, time);
        return 0;
      case 'leftToRight':
      case 'rightToLeft':
        l.entry = m === 'leftToRight' ? l.entry | 0x02 : l.entry & ~0x02;
        lcdCommand(l, 0x04 | l.entry, time);
        return 0;
      case 'autoscroll':
      case 'noAutoscroll':
        l.entry = m === 'autoscroll' ? l.entry | 0x01 : l.entry & ~0x01;
        lcdCommand(l, 0x04 | l.entry, time);
        return 0;
    }
    return undefined;
  };

  // ---- MAX7219: LedControl and MD_Parola-lite (#232) -----------------------------------------

  interface MatrixState {
    readonly pins: SpiPins;
    readonly cs: string | undefined;
    readonly devices: number;
    /** Each module's rows, as LedControl keeps them. */
    readonly rows: Uint8Array[];
  }

  /** One register write to module `index` (0 is first on the chain), no-ops to the others. */
  const matrixWrite = (
    mx: MatrixState,
    index: number,
    register: number,
    value: number,
    time: number,
  ) => {
    const bytes: number[] = [];
    // The first bytes shifted in end up furthest along the chain.
    for (let d = mx.devices - 1; d >= 0; d--)
      bytes.push(...(d === index ? [register, value] : [0, 0]));
    drive(mx.cs, false, time);
    dh.spiTransfer(bytes, time, MODE0, mx.pins);
    drive(mx.cs, true, time);
  };
  /** One register on every module in the chain at once. */
  const matrixAll = (
    mx: MatrixState,
    register: number,
    values: readonly number[],
    time: number,
  ) => {
    const bytes: number[] = [];
    for (let d = mx.devices - 1; d >= 0; d--) bytes.push(register, values[d] ?? 0);
    drive(mx.cs, false, time);
    dh.spiTransfer(bytes, time, MODE0, mx.pins);
    drive(mx.cs, true, time);
  };
  const matrixStart = (mx: MatrixState, time: number) => {
    const zeros = mx.rows.map(() => 0);
    matrixAll(mx, 15, zeros, time);
    matrixAll(
      mx,
      11,
      mx.rows.map(() => 7),
      time,
    );
    matrixAll(mx, 9, zeros, time);
    for (let r = 0; r < 8; r++) matrixAll(mx, r + 1, zeros, time);
    matrixAll(mx, 12, zeros, time);
  };
  const newMatrix = (pins: SpiPins, cs: string | undefined, devices: number): MatrixState => ({
    pins,
    cs,
    devices: Math.max(1, Math.min(8, devices)),
    rows: Array.from({ length: Math.max(1, Math.min(8, devices)) }, () => new Uint8Array(8)),
  });

  const ledControlCall = (
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ): number | undefined => {
    const n = (i: number) => num(args[i]);
    if (m === 'new') {
      const mx = newMatrix({ mosi: pin(n(0))!, sck: pin(n(1))! }, pin(n(2)), n(3) || 1);
      matrices.set(object, mx);
      matrixStart(mx, time);
      return 0;
    }
    const mx = matrices.get(object);
    if (mx === undefined) return undefined;
    const addr = n(0);
    if (m === 'getDeviceCount') return mx.devices;
    if (addr < 0 || addr >= mx.devices) return 0;
    const rows = mx.rows[addr]!;
    switch (m) {
      case 'shutdown':
        matrixWrite(mx, addr, 12, n(1) ? 0 : 1, time);
        return 0;
      case 'setScanLimit':
        matrixWrite(mx, addr, 11, n(1) & 7, time);
        return 0;
      case 'setIntensity':
        matrixWrite(mx, addr, 10, n(1) & 15, time);
        return 0;
      case 'clearDisplay':
        rows.fill(0);
        for (let r = 0; r < 8; r++) matrixWrite(mx, addr, r + 1, 0, time);
        return 0;
      case 'setLed': {
        const row = n(1) & 7;
        const bit = 0x80 >> (n(2) & 7);
        rows[row] = n(3) ? rows[row]! | bit : rows[row]! & ~bit;
        matrixWrite(mx, addr, row + 1, rows[row]!, time);
        return 0;
      }
      case 'setRow':
        rows[n(1) & 7] = n(2) & 0xff;
        matrixWrite(mx, addr, (n(1) & 7) + 1, n(2) & 0xff, time);
        return 0;
      case 'setColumn': {
        const bit = 0x80 >> (n(1) & 7);
        for (let r = 0; r < 8; r++) {
          const on = (n(2) >> (7 - r)) & 1;
          rows[r] = on ? rows[r]! | bit : rows[r]! & ~bit;
          matrixWrite(mx, addr, r + 1, rows[r]!, time);
        }
        return 0;
      }
      case 'setDigit':
      case 'setChar': {
        const v =
          m === 'setDigit'
            ? (SEVEN_SEGMENT_DIGITS[n(2) & 15] ?? 0)
            : sevenSegmentChar(String.fromCharCode(n(2) & 0xff));
        // LedControl's segment order: DP a b c d e f g from the top bit.
        let code = n(3) ? 0x80 : 0;
        for (let seg = 0; seg < 7; seg++) if ((v >> seg) & 1) code |= 0x40 >> seg;
        rows[n(1) & 7] = code;
        matrixWrite(mx, addr, (n(1) & 7) + 1, code, time);
        return 0;
      }
    }
    return undefined;
  };

  interface ParolaState {
    readonly matrix: MatrixState;
    text: string;
    align: number;
    speed: number;
    pause: number;
    effectIn: number;
    effectOut: number;
    /** Columns of the whole message, and how far it has scrolled. */
    columns: number[];
    position: number;
    lastStep: number;
    phase: 'in' | 'pause' | 'out' | 'done';
    pauseUntil: number;
  }

  /** The message's columns in the 5×7 font, one column between characters. */
  const textColumns = (text: string): number[] => {
    const out: number[] = [];
    for (const ch of text) {
      const g = FrameBufferGlyph(ch.charCodeAt(0) & 0xff);
      for (const col of g.slice(0, 5)) out.push(col);
      out.push(0);
    }
    return out;
  };

  /** Draws a window of columns across the chain (module 0 on the left). */
  const parolaDraw = (p: ParolaState, columns: readonly number[], time: number) => {
    const mx = p.matrix;
    for (let r = 0; r < 8; r++) {
      const values = mx.rows.map((_, d) => {
        let row = 0;
        for (let c = 0; c < 8; c++) if (((columns[d * 8 + c] ?? 0) >> r) & 1) row |= 0x80 >> c;
        return row;
      });
      values.forEach((v, d) => (mx.rows[d]![r] = v));
      matrixAll(mx, r + 1, values, time);
    }
  };

  /** Parola's effects (the subset's): print, scroll left, scroll right. */
  const PA = { NO_EFFECT: 0, PRINT: 1, SCROLL_LEFT: 2, SCROLL_RIGHT: 3 } as const;

  const parolaStatic = (p: ParolaState) => {
    const width = p.matrix.devices * 8;
    const cols = p.columns.slice(0, width);
    const pad = width - cols.length;
    const left = p.align === 0 ? 0 : p.align === 2 ? pad : Math.floor(pad / 2);
    return [...new Array<number>(Math.max(0, left)).fill(0), ...cols];
  };

  const parolaCall = (
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ): number | undefined => {
    const n = (i: number) => num(args[i]);
    if (m === 'new') {
      // (type, cs, devices) on hardware SPI; (type, data, clk, cs, devices) in software.
      const mx =
        args.length >= 5
          ? newMatrix({ mosi: pin(n(1))!, sck: pin(n(2))! }, pin(n(3)), n(4))
          : newMatrix(dh.spiPins(0) ?? { sck: '', mosi: '' }, pin(n(1)), n(2));
      parolas.set(object, {
        matrix: mx,
        text: '',
        align: 1,
        speed: 50,
        pause: 1000,
        effectIn: PA.SCROLL_LEFT,
        effectOut: PA.SCROLL_LEFT,
        columns: [],
        position: 0,
        lastStep: 0,
        phase: 'done',
        pauseUntil: 0,
      });
      return 0;
    }
    const p = parolas.get(object);
    if (p === undefined) return undefined;
    const width = p.matrix.devices * 8;
    switch (m) {
      case 'begin':
        matrixStart(p.matrix, time);
        // Out of shutdown: Parola starts the display running.
        matrixAll(
          p.matrix,
          12,
          p.matrix.rows.map(() => 1),
          time,
        );
        matrixAll(
          p.matrix,
          10,
          p.matrix.rows.map(() => 7),
          time,
        );
        return 1;
      case 'setIntensity':
        matrixAll(
          p.matrix,
          10,
          p.matrix.rows.map(() => n(0) & 15),
          time,
        );
        return 0;
      case 'displayClear':
        parolaDraw(p, [], time);
        return 0;
      case 'setSpeed':
        p.speed = Math.max(1, n(0));
        return 0;
      case 'setPause':
        p.pause = Math.max(0, n(0));
        return 0;
      case 'setTextAlignment':
        p.align = n(0);
        return 0;
      case 'displayText':
        p.text = str(args[0]);
        p.align = n(1);
        p.speed = Math.max(1, n(2));
        p.pause = Math.max(0, n(3));
        p.effectIn = n(4);
        p.effectOut = args.length > 5 ? n(5) : n(4);
        p.columns = textColumns(p.text);
        p.phase = 'in';
        p.position = 0;
        p.lastStep = time;
        return 0;
      case 'displayReset':
        p.phase = 'in';
        p.position = 0;
        p.lastStep = time;
        return 0;
      case 'displayAnimate': {
        if (p.phase === 'done') return 1;
        const scrolling = p.effectIn === PA.SCROLL_LEFT || p.effectIn === PA.SCROLL_RIGHT;
        if (!scrolling) {
          parolaDraw(p, parolaStatic(p), time);
          if (p.phase === 'in') {
            p.phase = 'pause';
            p.pauseUntil = time + p.pause / 1000;
          }
          if (p.phase === 'pause' && time >= p.pauseUntil) p.phase = 'done';
          return p.phase === 'done' ? 1 : 0;
        }
        // One column each `speed` ms: the text comes in from one side and goes out the other.
        const steps = Math.floor((time - p.lastStep) / (p.speed / 1000));
        if (steps <= 0) return 0;
        p.lastStep += (steps * p.speed) / 1000;
        p.position += steps;
        const total = p.columns.length + width;
        if (p.position >= total) {
          p.phase = 'done';
          parolaDraw(p, [], time);
          return 1;
        }
        const left = p.effectIn === PA.SCROLL_LEFT;
        const view: number[] = [];
        for (let c = 0; c < width; c++) {
          const i = left ? p.position - width + c : p.columns.length - p.position + c;
          view.push(p.columns[i] ?? 0);
        }
        parolaDraw(p, view, time);
        return 0;
      }
    }
    return undefined;
  };

  // ---- TM1637 (#232) ------------------------------------------------------------------

  interface Tm1637State {
    readonly clk: string | undefined;
    readonly dio: string | undefined;
    brightness: number;
    on: boolean;
  }

  const tmSend = (t: Tm1637State, segments: readonly number[], pos: number, time: number) => {
    if (t.clk === undefined || t.dio === undefined) return;
    dh.twoWire(
      t.clk,
      t.dio,
      [
        [0x40],
        [0xc0 | (pos & 3), ...segments.map((s) => s & 0xff)],
        [0x80 | (t.on ? 0x08 : 0) | (t.brightness & 7)],
      ],
      time,
    );
  };

  /** A number as TM1637Display shows it: right-aligned digits, a minus, leading zeros if asked. */
  const numberSegments = (
    value: number,
    dots: number,
    leadingZero: boolean,
    length: number,
  ): number[] => {
    const out = new Array<number>(length).fill(0);
    const negative = value < 0;
    let v = Math.abs(Math.trunc(value));
    for (let i = length - 1; i >= 0; i--) {
      const digit = v % 10;
      if (digit === 0 && v === 0 && !leadingZero && i !== length - 1) {
        out[i] = 0;
      } else out[i] = SEVEN_SEGMENT_DIGITS[digit]!;
      v = Math.floor(v / 10);
    }
    if (negative) {
      const first = out.findIndex((s) => s !== 0);
      if (first > 0) out[first - 1] = 0x40;
      else out[0] = 0x40;
    }
    // Dots (and the colon): bit 7 of each digit, from the top bit of `dots` for the first.
    for (let i = 0; i < length; i++) if ((dots << i) & 0x80) out[i]! |= 0x80;
    return out;
  };

  const tm1637Call = (
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ): number | undefined => {
    const n = (i: number) => num(args[i]);
    if (m === 'new') {
      segs.set(object, { clk: pin(n(0)), dio: pin(n(1)), brightness: 7, on: true });
      return 0;
    }
    const t = segs.get(object);
    if (t === undefined) return undefined;
    switch (m) {
      case 'setBrightness':
        t.brightness = n(0) & 7;
        t.on = args.length < 2 || n(1) !== 0;
        return 0;
      case 'setSegments': {
        const a = arr(args[0]);
        const length = args.length > 1 ? n(1) : 4;
        const pos = args.length > 2 ? n(2) : 0;
        tmSend(
          t,
          Array.from({ length: Math.min(length, a?.length ?? 0) }, (_, i) => a!.get(i)),
          pos,
          time,
        );
        return 0;
      }
      case 'clear':
        tmSend(t, [0, 0, 0, 0], 0, time);
        return 0;
      case 'showNumberDec':
      case 'showNumberDecEx': {
        const ex = m === 'showNumberDecEx';
        const dots = ex ? n(1) : 0;
        const leading = (ex ? n(2) : n(1)) !== 0;
        const length = Math.max(1, Math.min(4, args.length > (ex ? 3 : 2) ? n(ex ? 3 : 2) : 4));
        const pos = args.length > (ex ? 4 : 3) ? n(ex ? 4 : 3) : 0;
        tmSend(t, numberSegments(n(0), dots, leading, length), pos, time);
        return 0;
      }
      case 'encodeDigit':
        return SEVEN_SEGMENT_DIGITS[n(0) & 15] ?? 0;
    }
    return undefined;
  };

  // ---- HT16K33 14-segment (#232) --------------------------------------------------------

  interface AlphaState {
    address: number;
    readonly words: number[];
  }

  const alphaCall = (
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ): number | undefined => {
    const n = (i: number) => num(args[i]);
    if (m === 'new') {
      alphas.set(object, { address: 0x70, words: [0, 0, 0, 0, 0, 0, 0, 0] });
      return 0;
    }
    const a = alphas.get(object);
    if (a === undefined) return undefined;
    switch (m) {
      case 'begin':
        if (args.length > 0) a.address = n(0) & 0x7f;
        if (dh.i2cWrite(a.address, [0x21], time) !== 0) return 0;
        dh.i2cWrite(a.address, [0x81], time);
        dh.i2cWrite(a.address, [0xef], time);
        return 1;
      case 'setBrightness':
        dh.i2cWrite(a.address, [0xe0 | (n(0) & 15)], time);
        return 0;
      case 'blinkRate':
        dh.i2cWrite(a.address, [0x81 | ((n(0) & 3) << 1)], time);
        return 0;
      case 'writeDigitRaw':
        a.words[n(0) & 7] = n(1) & 0xffff;
        return 0;
      case 'writeDigitAscii':
        a.words[n(0) & 7] = fourteenSegmentChar(n(1) & 0xff) | (n(2) ? 0x4000 : 0);
        return 0;
      case 'clear':
        a.words.fill(0);
        return 0;
      case 'writeDisplay':
        dh.i2cWrite(a.address, [0x00, ...a.words.flatMap((w) => [w & 0xff, w >> 8])], time);
        return 0;
    }
    return undefined;
  };

  // ---- Addressable LEDs: Adafruit_NeoPixel and FastLED-lite (#233) ------------------------------

  interface PixelState {
    pin: string | undefined;
    colours: number[];
    brightness: number;
    /** Colour order in the type (`NEO_GRB` …): the subset sends colours, so this is noted only. */
    readonly type: number;
  }

  const pixelCall = (
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ): number | undefined => {
    const n = (i: number) => num(args[i]);
    if (m === 'new') {
      pixels.set(object, {
        pin: pin(n(1)),
        colours: new Array<number>(Math.max(0, n(0))).fill(0),
        brightness: 255,
        type: n(2),
      });
      return 0;
    }
    const p = pixels.get(object);
    if (p === undefined) return undefined;
    switch (m) {
      case 'begin':
        if (p.pin !== undefined) drive(p.pin, false, time);
        return 0;
      case 'show':
        if (p.pin !== undefined)
          dh.ledShow(
            p.pin,
            p.colours.map((c) => scaleColour(c, p.brightness)),
            time,
          );
        return 0;
      case 'setPixelColor': {
        const i = n(0);
        if (i < 0 || i >= p.colours.length) return 0;
        p.colours[i] =
          args.length >= 4
            ? ((n(1) & 0xff) << 16) | ((n(2) & 0xff) << 8) | (n(3) & 0xff)
            : n(1) & 0xffffff;
        return 0;
      }
      case 'getPixelColor':
        return p.colours[n(0)] ?? 0;
      case 'fill': {
        const colour = n(0) & 0xffffff;
        const first = Math.max(0, n(1));
        const count = args.length > 2 && n(2) > 0 ? n(2) : p.colours.length - first;
        for (let i = first; i < Math.min(p.colours.length, first + count); i++)
          p.colours[i] = colour;
        return 0;
      }
      case 'clear':
        p.colours.fill(0);
        return 0;
      case 'setBrightness':
        p.brightness = n(0) & 0xff;
        return 0;
      case 'getBrightness':
        return p.brightness;
      case 'numPixels':
        return p.colours.length;
      case 'setPin':
        p.pin = pin(n(0));
        return 0;
      case 'updateLength':
        p.colours = new Array<number>(Math.max(0, n(0))).fill(0);
        return 0;
      case 'Color':
        return (((n(0) & 0xff) << 16) | ((n(1) & 0xff) << 8) | (n(2) & 0xff)) >>> 0;
      case 'ColorHSV':
        return hsvColour(n(0), args.length > 1 ? n(1) : 255, args.length > 2 ? n(2) : 255);
      case 'gamma32':
        return gamma32(n(0));
    }
    return undefined;
  };

  const fastCall = (m: string, args: readonly HostArg[], time: number): number | undefined => {
    const n = (i: number) => num(args[i]);
    switch (m) {
      case 'addLeds': {
        // #284: addLeds<APA102, data, clock, order>(leds, count) clocks out on two Pins.
        if (args.length >= 6) {
          const array = arr(args[4]);
          const pins = spiPinsOf(n(2), n(1));
          if (array && pins)
            dotstars.push({ pins, array, count: Math.min(array.length, n(5)), order: n(3) });
          return 0;
        }
        // addLeds<chipset, pin, order>(leds, count): the template's values come first.
        const array = arr(args[3]);
        const p = pin(n(1));
        if (array && p !== undefined)
          fast.leds.push({ pin: p, array, count: Math.min(array.length, n(4)) });
        return 0;
      }
      case 'show':
        for (const l of fast.leds)
          dh.ledShow(
            l.pin,
            Array.from({ length: l.count }, (_, i) => scaleColour(l.array.get(i), fast.brightness)),
            time,
          );
        for (const d of dotstars)
          dh.spiTransfer(apa102Frame(d, fast.brightness), time, MODE0, d.pins);
        return 0;
      case 'clear':
        for (const l of [...fast.leds, ...dotstars])
          for (let i = 0; i < l.count; i++) l.array.set(i, 0);
        if (n(0)) return fastCall('show', [], time);
        return 0;
      case 'setBrightness':
        fast.brightness = n(0) & 0xff;
        return 0;
      case 'getBrightness':
        return fast.brightness;
    }
    return undefined;
  };

  /** Library functions outside a class. */
  const functionCall = (name: string, args: readonly HostArg[]): number | undefined => {
    const n = (i: number) => num(args[i]);
    switch (name) {
      case 'SPISettings':
        return packSettings(n(0), n(1) !== 0, n(2));
      case 'CRGB':
        return (((n(0) & 0xff) << 16) | ((n(1) & 0xff) << 8) | (n(2) & 0xff)) >>> 0;
      case 'CHSV':
        return chsv(n(0), n(1), n(2));
      case 'fill_solid': {
        const a = arr(args[0]);
        if (a) for (let i = 0; i < Math.min(a.length, n(1)); i++) a.set(i, n(2) >>> 0);
        return 0;
      }
      case 'fill_rainbow': {
        const a = arr(args[0]);
        if (a)
          for (let i = 0; i < Math.min(a.length, n(1)); i++)
            a.set(i, chsv((n(2) + i * n(3)) & 0xff, 255, 255));
        return 0;
      }
    }
    return undefined;
  };

  // ---- U8g2 on the ST7920 128×64 graphic LCD (#284) ---------------------------------------

  /**
   * Bytes to an ST7920 in serial mode: chip select (RS) HIGH, a sync byte
   * (0xF8 instructions, 0xFA data), then each byte as its high nibble and its
   * low nibble, each in the top four bits; chip select LOW again.
   */
  const st7920Send = (s: Screen, isData: boolean, bytes: readonly number[], time: number) => {
    if (s.link.kind !== 'spi') return;
    const out = [isData ? 0xfa : 0xf8];
    for (const b of bytes) out.push(b & 0xf0, (b << 4) & 0xf0);
    drive(s.link.cs, true, time);
    dh.spiTransfer(out, time, MODE0, s.link.pins, isData ? s.text : undefined);
    drive(s.link.cs, false, time);
  };

  /** U8g2's `sendBuffer()`: every GDRAM row, its upper half's words then its lower half's. */
  const st7920Show = (s: Screen, time: number) => {
    const g = s.gfx as FrameBuffer;
    for (let y = 0; y < 32; y++)
      for (const half of [0, 1]) {
        st7920Send(s, false, [0x80 | y, 0x80 | (half * 8)], time);
        const row = y + half * 32;
        const bytes: number[] = [];
        for (let x = 0; x < 128; x += 8) {
          let b = 0;
          for (let bit = 0; bit < 8; bit++) if (g.pixel(x + bit, row)) b |= 0x80 >> bit;
          bytes.push(b);
        }
        st7920Send(s, true, bytes, time);
      }
  };

  const u8g2Call = (
    cls: string,
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ): number | { wait: number } | undefined => {
    const n = (i: number) => num(args[i]);
    if (m === 'new') {
      // (rotation, clock, data, cs[, reset]) in software SPI; (rotation, cs[, reset]) on the port.
      const sw = cls.endsWith('SW_SPI');
      const reset = n(sw ? 4 : 2);
      const link: Link = sw
        ? {
            kind: 'spi',
            pins: { sck: pin(n(1))!, mosi: pin(n(2))! },
            cs: pin(n(3)),
            rst: args.length > 4 && reset !== 255 ? pin(reset) : undefined,
          }
        : {
            kind: 'spi',
            cs: pin(n(1)),
            rst: args.length > 2 && reset !== 255 ? pin(reset) : undefined,
          };
      const s = makeScreen(object, 'st7920', link, 128, 64);
      s.gfx.rotation = n(0) & 3;
      s.drawColour = 1;
      return 0;
    }
    const s = screens.get(object);
    if (s === undefined) return undefined;
    const g = s.gfx;
    const c = () => s.drawColour ?? 1;
    const str = (i: number) => (typeof args[i] === 'string' ? (args[i] as string) : '');
    const size = () => Math.max(1, g.textSize);
    /** A text position: its top, from U8g2's baseline unless `setFontPosTop`. */
    const top = (y: number) => (s.fontTop ? y : y - 7 * size());
    switch (m) {
      case 'begin': {
        const resetting = hardReset(s, time);
        if (resetting) return resetting;
        // Basic set, display on, then the extended set with graphics on.
        st7920Send(s, false, [0x30, 0x0c, 0x34, 0x36], time);
        g.fill(0);
        return 1;
      }
      case 'clear':
      case 'clearDisplay':
        g.fill(0);
        s.text = '';
        st7920Show(s, time);
        return 0;
      case 'clearBuffer':
      case 'firstPage':
        g.fill(0);
        s.text = '';
        return 0;
      case 'sendBuffer':
        st7920Show(s, time);
        return 0;
      case 'nextPage':
        // One page holds the whole picture here: draw once, then send it.
        st7920Show(s, time);
        return 0;
      case 'setPowerSave':
        st7920Send(s, false, [0x30, n(0) ? 0x08 : 0x0c, 0x34, 0x36], time);
        return 0;
      case 'setContrast':
        return 0;
      case 'setFont':
        g.textSize = Math.max(1, n(0));
        return 0;
      case 'setFontPosTop':
        s.fontTop = true;
        return 0;
      case 'setFontPosBaseline':
        s.fontTop = false;
        return 0;
      case 'setDrawColor':
        s.drawColour = n(0) & 3;
        g.textColor = s.drawColour;
        return 0;
      case 'setCursor':
        g.cursorX = n(0);
        g.cursorY = top(n(1));
        return 0;
      case 'drawStr':
      case 'drawUTF8': {
        const text = str(2);
        g.cursorX = n(0);
        g.cursorY = top(n(1));
        g.textColor = c();
        g.textBackground = null;
        const wrap = g.wrap;
        g.wrap = false;
        g.print(text);
        g.wrap = wrap;
        s.text = (s.text + text).slice(-SCREEN_TEXT_KEPT);
        return text.length * 6 * size();
      }
      case 'getStrWidth':
        return str(0).length * 6 * size();
      case 'drawPixel':
        g.drawPixel(n(0), n(1), c());
        return 0;
      case 'drawLine':
        g.drawLine(n(0), n(1), n(2), n(3), c());
        return 0;
      case 'drawHLine':
        g.drawLine(n(0), n(1), n(0) + n(2) - 1, n(1), c());
        return 0;
      case 'drawVLine':
        g.drawLine(n(0), n(1), n(0), n(1) + n(2) - 1, c());
        return 0;
      case 'drawBox':
        g.fillRect(n(0), n(1), n(2), n(3), c());
        return 0;
      case 'drawFrame':
        g.drawRect(n(0), n(1), n(2), n(3), c());
        return 0;
      case 'drawRBox':
        g.drawRoundRect(n(0), n(1), n(2), n(3), n(4), c(), true);
        return 0;
      case 'drawRFrame':
        g.drawRoundRect(n(0), n(1), n(2), n(3), n(4), c());
        return 0;
      case 'drawCircle':
        g.circle(n(0), n(1), n(2), c(), false);
        return 0;
      case 'drawDisc':
        g.circle(n(0), n(1), n(2), c(), true);
        return 0;
      case 'drawTriangle':
        g.triangle(n(0), n(1), n(2), n(3), n(4), n(5), c(), true);
        return 0;
      case 'getDisplayWidth':
        return g.width;
      case 'getDisplayHeight':
        return g.height;
      // The Python driver's framebuf calls (`st7920.ST7920`): GFX's drawing, then `show()`.
      case 'display':
        st7920Show(s, time);
        return 0;
    }
    return gfxCall(s, m, args, time);
  };

  // ---- XPT2046 touch (#254) ------------------------------------------------------------

  interface TouchState {
    readonly cs: string | undefined;
    readonly irq: string | undefined;
    /** Its own SPI Pins (Python passes them); hardware port 0's otherwise. */
    readonly pins?: SpiPins;
    x: number;
    y: number;
    z: number;
  }

  /** Reads X, Y and the pressure: a command byte and two bytes back for each (mode 0, 2 MHz). */
  const touchRead = (t: TouchState, time: number) => {
    drive(t.cs, false, time);
    const r = dh.spiTransfer(
      [0xb1, 0, 0, 0xd1, 0, 0, 0x91, 0, 0],
      time,
      { mode: 0, msbFirst: true, clock: 2_000_000 },
      t.pins,
    );
    drive(t.cs, true, time);
    const word = (i: number) => (((r[i] ?? 0) << 8) | (r[i + 1] ?? 0)) >> 3;
    // 0xD1 converts X and 0x91 Y (the datasheet's channels).
    t.z = word(1);
    t.x = word(4);
    t.y = word(7);
  };

  const touchCall = (
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ): number | undefined => {
    const n = (i: number) => num(args[i]);
    if (m === 'new') {
      // (cs[, irq]); Python adds (sck, mosi, miso) of its SPI object.
      const pins = args.length >= 5 ? spiPinsOf(n(2), n(3), n(4)) : undefined;
      touches.set(object, {
        cs: pin(n(0)),
        irq: args.length > 1 && n(1) !== 255 ? pin(n(1)) : undefined,
        ...(pins && { pins }),
        x: 0,
        y: 0,
        z: 0,
      });
      return 0;
    }
    const t = touches.get(object);
    if (t === undefined) return undefined;
    switch (m) {
      case 'begin':
        drive(t.cs, true, time);
        return 1;
      case 'setRotation':
        return 0;
      case 'tirqTouched':
        return t.irq !== undefined ? (host.read?.(t.irq) ? 0 : 1) : 1;
      case 'touched':
        touchRead(t, time);
        return t.z > 300 ? 1 : 0;
      case 'getX':
        touchRead(t, time);
        return t.x;
      case 'getY':
        touchRead(t, time);
        return t.y;
      case 'getZ':
        touchRead(t, time);
        return t.z;
    }
    return undefined;
  };

  return {
    /** A library call: undefined if none of these libraries has it. */
    call(cls: string, m: string, object: number, args: readonly HostArg[], time: number) {
      switch (cls) {
        // Functions outside a class, named by their header (`FastLED.fill_solid`, #221).
        case 'SPI':
        case 'FastLED':
          return functionCall(m, args);
        case 'Adafruit_SSD1306':
        case 'Adafruit_SH1106G':
        case 'Adafruit_PCD8544':
        case 'Adafruit_ST7735':
        case 'Adafruit_ILI9341':
        case 'GxEPD2_BW':
          return screenCall(cls, m, object, args, time);
        case 'LiquidCrystal':
        case 'LiquidCrystal_I2C':
          return lcdCall(cls, m, object, args, time);
        case 'LedControl':
          return ledControlCall(m, object, args, time);
        case 'MD_Parola':
          return parolaCall(m, object, args, time);
        case 'TM1637Display':
          return tm1637Call(m, object, args, time);
        case 'Adafruit_AlphaNum4':
          return alphaCall(m, object, args, time);
        case 'Adafruit_NeoPixel':
          return pixelCall(m, object, args, time);
        case 'CFastLED':
          return fastCall(m, args, time);
        case 'XPT2046_Touchscreen':
          return touchCall(m, object, args, time);
        // #284 displays and meters
        case 'Adafruit_ST7789':
        case 'Adafruit_GC9A01A':
          return screenCall(cls, m, object, args, time);
      }
      if (cls.startsWith('U8G2_ST7920_')) return u8g2Call(cls, m, object, args, time);
      return undefined;
    },
    /** Whether `object` is one of these libraries' screens (so the SSD1306 over SPI goes here). */
    owns(object: number): boolean {
      return screens.has(object);
    },
    /** Text printed to a screen, an LCD or a Parola matrix; false if `object` isn't one. */
    print(object: number, text: string, time: number): boolean {
      const s = screens.get(object);
      if (s) {
        const tft = TFTS.has(s.controller);
        // A colour TFT draws as it goes: its text goes with the pixels, and keeps only the latest.
        s.text = (s.text + text).slice(-SCREEN_TEXT_KEPT);
        if (tft) drawTft(s, time, () => s.gfx.print(text));
        else s.gfx.print(text);
        return true;
      }
      const l = lcds.get(object);
      if (l) {
        for (let i = 0; i < text.length; i++) {
          const c = text.charCodeAt(i);
          if (c === 13 || c === 10) continue;
          lcdWrite(l, true, c & 0xff, false, time);
        }
        return true;
      }
      const p = parolas.get(object);
      if (p) {
        p.text = text;
        p.columns = textColumns(text);
        parolaDraw(p, parolaStatic(p), time);
        return true;
      }
      return false;
    },
    reset() {
      screens.clear();
      lcds.clear();
      matrices.clear();
      parolas.clear();
      segs.clear();
      alphas.clear();
      pixels.clear();
      touches.clear();
      fast.leds = [];
      fast.brightness = 255;
      dotstars.length = 0;
    },
    /** The screen's buffer (tests). */
    screen(object: number): Gfx | undefined {
      return screens.get(object)?.gfx;
    },
  };
}

/**
 * #284: the bytes FastLED clocks out to an APA102 strip: a start frame of 32
 * zeros, then each LED's 0xFF (full global brightness; FastLED scales the
 * colour instead) and its colour in the order given (`BGR` is the chip's
 * own), then an end frame of ones.
 */
export function apa102Frame(
  strip: { readonly array: HostArray; readonly count: number; readonly order: number },
  brightness: number,
): number[] {
  const out = [0, 0, 0, 0];
  for (let i = 0; i < strip.count; i++) {
    const c = scaleColour(strip.array.get(i), brightness);
    const rgb = [(c >> 16) & 0xff, (c >> 8) & 0xff, c & 0xff];
    // FastLED's order: each hex digit, from the top, is the channel (0 R, 1 G, 2 B) sent next.
    const order = strip.order || 0x012;
    out.push(0xff, rgb[(order >> 8) & 3] ?? 0, rgb[(order >> 4) & 3] ?? 0, rgb[order & 3] ?? 0);
  }
  for (let i = 0; i < 4 + Math.ceil(strip.count / 16); i++) out.push(0xff);
  return out;
}

/** `SPISettings(clock, bitOrder, mode)` packed, as `board-libraries.ts` unpacks it. */
function packSettings(clock: number, msbFirst: boolean, mode: number): number {
  return (mode & 3) | (msbFirst ? 4 : 0) | (Math.max(1, Math.round(clock / 1000)) << 3);
}

function toArray(a: HostArray): number[] {
  return Array.from({ length: a.length }, (_, i) => a.get(i));
}

/** The 5×7 font's columns (for Parola), from the GFX font. */
function FrameBufferGlyph(code: number): readonly number[] {
  const fb = new FrameBuffer(8, 8);
  fb.drawChar(0, 0, code, 1, null);
  return Array.from({ length: 6 }, (_, x) => {
    let col = 0;
    for (let y = 0; y < 8; y++) if (fb.pixel(x, y)) col |= 1 << y;
    return col;
  });
}

export { GFX_INVERSE };
void HostError;
