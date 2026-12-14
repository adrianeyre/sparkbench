import { FrameBuffer } from '../gfx';
import type { Runtime } from './interpreter';
import {
  arg,
  defineClass,
  module,
  object,
  osError,
  type Objects,
  type PythonHost,
} from './modules';
import { asInt, asNumber, iterate } from './operations';
import {
  ENOENT,
  EREMOTEIO,
  i2cAddress,
  piI2c,
  PI_I2C_BUS,
  PI_SPI_BUS,
  spiTransfer,
} from './pi-bus';
import {
  raise,
  typeName,
  type Args,
  type PyClass,
  type PyModule,
  type PyObject,
  type Value,
} from './values';

/**
 * luma-style screens on the Pi-style board (#227): `luma.core.interface.serial`
 * (`i2c`, `spi`), `luma.oled.device` (`ssd1306`, `ssd1309`, `sh1106`),
 * `luma.lcd.device` (`st7735`, `ili9341`, `st7789`) and `luma.core.render`
 * (`canvas`), with a drawing object like Pillow's `ImageDraw`:
 *
 *     with canvas(device) as draw:
 *         draw.rectangle(device.bounding_box, outline="white")
 *         draw.text((10, 10), "Hi", fill="white")
 *
 * An OLED on I2C is drawn by the board's SSD1306 library (`Adafruit_SSD1306.*`),
 * as C's `Adafruit_SSD1306` and MicroPython's `ssd1306` are (#173), so it
 * shows on the Circuit's OLED screen. Screens on SPI (the colour TFTs, or an
 * OLED wired for SPI) send their commands and pixels through `spidev`'s path
 * (ADR-0082); the TFT Components arrive with #229 and #231 and SPI itself with
 * #221, so for now nothing shows them. Text uses the 6 × 8 font of the board's
 * graphics library, not Pillow's default font.
 */

/** Pillow's colour names that a Program is likely to use, as 0xRRGGBB. */
const COLOURS: Readonly<Record<string, number>> = {
  black: 0x000000,
  white: 0xffffff,
  red: 0xff0000,
  lime: 0x00ff00,
  green: 0x008000,
  blue: 0x0000ff,
  yellow: 0xffff00,
  cyan: 0x00ffff,
  aqua: 0x00ffff,
  magenta: 0xff00ff,
  fuchsia: 0xff00ff,
  orange: 0xffa500,
  purple: 0x800080,
  pink: 0xffc0cb,
  brown: 0xa52a2a,
  grey: 0x808080,
  gray: 0x808080,
  silver: 0xc0c0c0,
  navy: 0x000080,
  maroon: 0x800000,
  olive: 0x808000,
  teal: 0x008080,
};

/** A colour as 0xRRGGBB: a name, `#rgb`/`#rrggbb`, an `(r, g, b)` tuple or an int. */
function rgb(v: Value, name: string): number {
  if (typeof v === 'string') {
    const text = v.trim().toLowerCase();
    const named = COLOURS[text];
    if (named !== undefined) return named;
    const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(text)?.[1];
    if (hex !== undefined)
      return hex.length === 3
        ? parseInt([...hex].map((c) => c + c).join(''), 16)
        : parseInt(hex, 16);
    return raise('ValueError', `unknown color specifier: ${v}`, 'pyValue', { name });
  }
  if (typeof v === 'bigint' || typeof v === 'boolean') return Number(asInt(v, name)) & 0xffffff;
  if (v !== null && typeof v === 'object' && (v.kind === 'tuple' || v.kind === 'list')) {
    const [r = 0, g = 0, b = 0] = [...iterate(v)].map((c) =>
      Math.max(0, Math.min(255, Math.round(asNumber(c, name)))),
    );
    return (r << 16) | (g << 8) | b;
  }
  return raise('TypeError', `${name} needs a colour`, 'pyType', { operation: name });
}

/** What a screen draws on: an OLED through the board's library, or pixels sent over SPI. */
interface Surface {
  readonly width: number;
  readonly height: number;
  /** One bit a pixel (an OLED): every colour but black lights it. */
  readonly mono: boolean;
  clear(colour: number): void;
  pixel(x: number, y: number, colour: number): void;
  hline(x0: number, x1: number, y: number, colour: number): void;
  line(x0: number, y0: number, x1: number, y1: number, colour: number): void;
  rect(x0: number, y0: number, x1: number, y1: number, colour: number, filled: boolean): void;
  text(x: number, y: number, text: string, colour: number): void;
  /** Sends the frame to the screen. */
  flush(): void;
  power(on: boolean): void;
  contrast(level: number): void;
}

/** A drawing colour on a surface, or null for none. */
function ink(v: Value | undefined, surface: Surface, name: string): number | null {
  if (v === undefined || v === null) return null;
  const colour = rgb(v, name);
  return surface.mono ? (colour === 0 ? 0 : 1) : colour;
}

const white = (surface: Surface) => (surface.mono ? 1 : 0xffffff);

/** `(x, y)` pairs from `[x0, y0, x1, y1]`, `[(x0, y0), (x1, y1)]` or `(x, y)`. */
function points(v: Value, name: string): [number, number][] {
  if (v === null || typeof v !== 'object' || (v.kind !== 'tuple' && v.kind !== 'list'))
    return raise('TypeError', `${name} needs coordinates`, 'pyType', { operation: name });
  const items = [...iterate(v)];
  const coord = (c: Value) => Math.round(asNumber(c, name));
  if (items.every((i) => typeof i === 'bigint' || typeof i === 'number')) {
    if (items.length % 2 !== 0)
      raise('ValueError', 'coordinate list must contain exactly 2 coordinates', 'pyValue', {
        name,
      });
    const out: [number, number][] = [];
    for (let i = 0; i < items.length; i += 2) out.push([coord(items[i]!), coord(items[i + 1]!)]);
    return out;
  }
  return items.map((p) => {
    const xy = [...iterate(p)];
    if (xy.length !== 2)
      raise('ValueError', 'coordinate list must contain exactly 2 coordinates', 'pyValue', {
        name,
      });
    return [coord(xy[0]!), coord(xy[1]!)];
  });
}

/** A box's corners, smallest first. */
function box(v: Value, name: string): [number, number, number, number] {
  const p = points(v, name);
  if (p.length !== 2) raise('ValueError', `${name} needs two corners`, 'pyValue', { name });
  const [[ax, ay], [bx, by]] = p as [[number, number], [number, number]];
  return [Math.min(ax, bx), Math.min(ay, by), Math.max(ax, bx), Math.max(ay, by)];
}

/** Rows of an ellipse inside a box: each row's left and right x. */
function ellipseRows(x0: number, y0: number, x1: number, y1: number): [number, number, number][] {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const rx = (x1 - x0) / 2;
  const ry = (y1 - y0) / 2;
  const rows: [number, number, number][] = [];
  for (let y = y0; y <= y1; y++) {
    const dy = ry === 0 ? 0 : (y - cy) / ry;
    const half = rx * Math.sqrt(Math.max(0, 1 - dy * dy));
    rows.push([y, Math.round(cx - half), Math.round(cx + half)]);
  }
  return rows;
}

/** Fills a polygon by scanlines (even–odd rule). */
function fillPolygon(surface: Surface, p: readonly [number, number][], colour: number): void {
  const ys = p.map(([, y]) => y);
  for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
    const xs: number[] = [];
    for (let i = 0; i < p.length; i++) {
      const [ax, ay] = p[i]!;
      const [bx, by] = p[(i + 1) % p.length]!;
      if (ay === by || y < Math.min(ay, by) || y >= Math.max(ay, by)) continue;
      xs.push(Math.round(ax + ((y - ay) * (bx - ax)) / (by - ay)));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) surface.hline(xs[i]!, xs[i + 1]!, y, colour);
  }
}

/** The `draw` object `canvas` gives: Pillow's `ImageDraw` drawing calls. */
function drawClass(): PyClass {
  const surfaceOf = (self: PyObject) => self.state.surface as Surface;
  const kw = (a: Args, index: number, key: string) => arg(a, index, key);
  const width = (a: Args, index: number) =>
    Math.max(1, Math.round(asNumber(kw(a, index, 'width') ?? 1n, 'width')));
  return defineClass(
    'ImageDraw',
    () => raise('TypeError', 'use canvas(device)', 'pyType', { operation: 'ImageDraw' }),
    {
      point: (self, a) => {
        const s = surfaceOf(self);
        const c = ink(kw(a, 1, 'fill'), s, 'point') ?? white(s);
        for (const [x, y] of points(kw(a, 0, 'xy') ?? null, 'point')) s.pixel(x, y, c);
        return null;
      },
      line: (self, a) => {
        const s = surfaceOf(self);
        const c = ink(kw(a, 1, 'fill'), s, 'line') ?? white(s);
        const w = width(a, 2);
        const p = points(kw(a, 0, 'xy') ?? null, 'line');
        for (let i = 0; i + 1 < p.length; i++) {
          const [ax, ay] = p[i]!;
          const [bx, by] = p[i + 1]!;
          // A thick line: the same line again, offset across its direction.
          const steep = Math.abs(by - ay) > Math.abs(bx - ax);
          for (let o = -Math.floor((w - 1) / 2); o <= Math.ceil((w - 1) / 2); o++)
            if (steep) s.line(ax + o, ay, bx + o, by, c);
            else s.line(ax, ay + o, bx, by + o, c);
        }
        if (p.length === 1) s.pixel(p[0]![0], p[0]![1], c);
        return null;
      },
      rectangle: (self, a) => {
        const s = surfaceOf(self);
        const [x0, y0, x1, y1] = box(kw(a, 0, 'xy') ?? null, 'rectangle');
        const fill = ink(kw(a, 1, 'fill'), s, 'rectangle');
        let outline = ink(kw(a, 2, 'outline'), s, 'rectangle');
        if (fill === null && outline === null) outline = white(s);
        if (fill !== null) s.rect(x0, y0, x1, y1, fill, true);
        if (outline !== null)
          for (let i = 0; i < width(a, 3) && x0 + i <= x1 - i && y0 + i <= y1 - i; i++)
            s.rect(x0 + i, y0 + i, x1 - i, y1 - i, outline, false);
        return null;
      },
      ellipse: (self, a) => {
        const s = surfaceOf(self);
        const [x0, y0, x1, y1] = box(kw(a, 0, 'xy') ?? null, 'ellipse');
        const fill = ink(kw(a, 1, 'fill'), s, 'ellipse');
        let outline = ink(kw(a, 2, 'outline'), s, 'ellipse');
        if (fill === null && outline === null) outline = white(s);
        const rows = ellipseRows(x0, y0, x1, y1);
        if (fill !== null) for (const [y, l, r] of rows) s.hline(l, r, y, fill);
        if (outline !== null)
          rows.forEach(([y, l, r], i) => {
            // Join each row's ends to the next row's, so steep sides have no gaps.
            const next = rows[i + 1] ?? rows[i]!;
            const prev = rows[i - 1] ?? rows[i]!;
            const inner = (edge: number, a: number, b: number, left: boolean) =>
              left ? Math.max(edge, Math.min(a, b) - 1) : Math.min(edge, Math.max(a, b) + 1);
            s.hline(l, Math.max(l, inner(r, prev[1], next[1], true)), y, outline);
            s.hline(Math.min(r, inner(l, prev[2], next[2], false)), r, y, outline);
          });
        return null;
      },
      polygon: (self, a) => {
        const s = surfaceOf(self);
        const p = points(kw(a, 0, 'xy') ?? null, 'polygon');
        const fill = ink(kw(a, 1, 'fill'), s, 'polygon');
        let outline = ink(kw(a, 2, 'outline'), s, 'polygon');
        if (fill === null && outline === null) outline = white(s);
        if (fill !== null) fillPolygon(s, p, fill);
        if (outline !== null)
          for (let i = 0; i < p.length; i++) {
            const [ax, ay] = p[i]!;
            const [bx, by] = p[(i + 1) % p.length]!;
            s.line(ax, ay, bx, by, outline);
          }
        return null;
      },
      text: (self, a) => {
        const s = surfaceOf(self);
        const [x, y] = points(kw(a, 0, 'xy') ?? null, 'text')[0] ?? [0, 0];
        const text = kw(a, 1, 'text');
        if (typeof text !== 'string')
          return raise('TypeError', 'text needs a str', 'pyType', { operation: 'text' });
        const c = ink(kw(a, 2, 'fill'), s, 'text') ?? white(s);
        text.split('\n').forEach((line, i) => s.text(x, y + i * 8, line, c));
        return null;
      },
      textlength: (_self, a) => {
        const text = kw(a, 0, 'text');
        return typeof text === 'string' ? text.length * 6 : 0;
      },
      textbbox: (_self, a) => {
        const [x, y] = points(kw(a, 0, 'xy') ?? null, 'textbbox')[0] ?? [0, 0];
        const text = kw(a, 1, 'text');
        const lines = typeof text === 'string' ? text.split('\n') : [''];
        const w = Math.max(...lines.map((l) => l.length)) * 6;
        return {
          kind: 'tuple',
          items: [BigInt(x), BigInt(y), BigInt(x + w), BigInt(y + lines.length * 8)],
        };
      },
    },
  );
}

/** A screen drawn by the board's SSD1306 library, on the I2C bus (#173). */
function libraryScreen(
  host: PythonHost,
  rt: Runtime,
  id: number,
  width: number,
  height: number,
  address: number,
): Surface {
  const call = (method: string, args: readonly (number | string)[] = []) =>
    host.library?.(`Adafruit_SSD1306.${method}`, id, args, rt.now());
  const i2c = piI2c(host, rt);
  call('new', [width, height]);
  call('begin', [2, address]);
  call('setTextWrap', [0]);
  return {
    width,
    height,
    mono: true,
    clear: (colour) => call('fillScreen', [colour]),
    pixel: (x, y, c) => call('drawPixel', [x, y, c]),
    hline: (x0, x1, y, c) => call('drawFastHLine', [Math.min(x0, x1), y, Math.abs(x1 - x0) + 1, c]),
    line: (x0, y0, x1, y1, c) => call('drawLine', [x0, y0, x1, y1, c]),
    rect: (x0, y0, x1, y1, c, filled) =>
      call(filled ? 'fillRect' : 'drawRect', [x0, y0, x1 - x0 + 1, y1 - y0 + 1, c]),
    text: (x, y, text, c) => {
      call('setCursor', [x, y]);
      call('setTextColor', [c]);
      host.print?.(id, text, rt.now());
    },
    flush: () => call('display'),
    power: (on) => i2c.write(address, [0x00, on ? 0xaf : 0xae]),
    contrast: (level) => i2c.write(address, [0x00, 0x81, level]),
  };
}

/** The SPI link a screen talks over: its chip select, and its data/command and reset Pins. */
interface SpiLink {
  readonly device: number;
  readonly dc: number;
  readonly rst: number | null;
  readonly speed: number;
}

/** Commands (DC low) and data (DC high) over SPI, as luma's `spi` interface sends them. */
function spiSender(host: PythonHost, rt: Runtime, link: SpiLink) {
  host.pinMode(link.dc, 'output', rt.now());
  if (link.rst !== null) {
    host.pinMode(link.rst, 'output', rt.now());
    host.digitalWrite(link.rst, true, rt.now());
  }
  const send = (bytes: readonly number[], data: boolean) => {
    host.digitalWrite(link.dc, data, rt.now());
    // luma sends at most 4096 bytes in one transfer.
    for (let i = 0; i < bytes.length; i += 4096)
      spiTransfer(host, rt, link.device, bytes.slice(i, i + 4096), 0, link.speed);
  };
  return {
    command: (...bytes: number[]) => send(bytes, false),
    data: (bytes: readonly number[]) => send(bytes, true),
  };
}

/** A one-bit screen on SPI (an SSD1306 or SH1106 wired for SPI). */
function spiMonoScreen(
  host: PythonHost,
  rt: Runtime,
  link: SpiLink,
  width: number,
  height: number,
): Surface {
  const out = spiSender(host, rt, link);
  out.command(0xae, 0xd5, 0x80, 0xa8, height - 1, 0x8d, 0x14, 0x20, 0x00, 0xa6, 0xaf);
  const b = new FrameBuffer(width, height);
  b.wrap = false;
  return {
    width,
    height,
    mono: true,
    clear: (c) => b.fill(c),
    pixel: (x, y, c) => b.drawPixel(x, y, c),
    hline: (x0, x1, y, c) => b.drawLine(x0, y, x1, y, c),
    line: (x0, y0, x1, y1, c) => b.drawLine(x0, y0, x1, y1, c),
    rect: (x0, y0, x1, y1, c, filled) =>
      filled
        ? b.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, c)
        : b.drawRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, c),
    text: (x, y, text, c) => {
      b.cursorX = x;
      b.cursorY = y;
      b.textColor = c;
      b.print(text);
    },
    flush: () => {
      out.command(0x21, 0, width - 1, 0x22, 0, height / 8 - 1);
      out.data([...b.bytes]);
    },
    power: (on) => out.command(on ? 0xaf : 0xae),
    contrast: (level) => out.command(0x81, level),
  };
}

/** A colour TFT on SPI (ST7735, ILI9341, ST7789): 16-bit RGB565 pixels. */
function spiColourScreen(
  host: PythonHost,
  rt: Runtime,
  link: SpiLink,
  width: number,
  height: number,
): Surface {
  const out = spiSender(host, rt, link);
  // Software reset, out of sleep, 16 bits a pixel, display on.
  out.command(0x01);
  out.command(0x11);
  out.command(0x3a, 0x05);
  out.command(0x36, 0x00);
  out.command(0x29);
  const pixels = new Uint32Array(width * height);
  const set = (x: number, y: number, c: number) => {
    if (x >= 0 && y >= 0 && x < width && y < height) pixels[x + y * width] = c;
  };
  const line = (x0: number, y0: number, x1: number, y1: number, c: number) => {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      set(x0, y0, c);
      if (x0 === x1 && y0 === y1) return;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y0 += sy;
      }
    }
  };
  return {
    width,
    height,
    mono: false,
    clear: (c) => pixels.fill(c),
    pixel: set,
    hline: (x0, x1, y, c) => {
      for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) set(x, y, c);
    },
    line,
    rect: (x0, y0, x1, y1, c, filled) => {
      if (filled) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c);
        return;
      }
      line(x0, y0, x1, y0, c);
      line(x0, y1, x1, y1, c);
      line(x0, y0, x0, y1, c);
      line(x1, y0, x1, y1, c);
    },
    text: (x, y, text, c) => {
      // The library's font, drawn into a one-bit strip and copied over in colour.
      const glyphs = new FrameBuffer(Math.max(8, text.length * 6), 8);
      glyphs.wrap = false;
      glyphs.print(text);
      for (let gx = 0; gx < text.length * 6; gx++)
        for (let gy = 0; gy < 8; gy++) if (glyphs.pixel(gx, gy)) set(x + gx, y + gy, c);
    },
    flush: () => {
      out.command(0x2a, 0, 0, (width - 1) >> 8, (width - 1) & 0xff);
      out.command(0x2b, 0, 0, (height - 1) >> 8, (height - 1) & 0xff);
      out.command(0x2c);
      const bytes: number[] = [];
      for (const c of pixels) {
        const word = ((c >> 8) & 0xf800) | ((c >> 5) & 0x07e0) | ((c & 0xff) >> 3);
        bytes.push(word >> 8, word & 0xff);
      }
      out.data(bytes);
    },
    power: (on) => out.command(on ? 0x29 : 0x28),
    contrast: () => undefined,
  };
}

/** The luma modules, by name; each is made when a Program first imports one of them. */
export function lumaModules(
  host: PythonHost,
  rt: Runtime,
  objects: Objects,
): Record<string, () => PyModule> {
  let made: Record<string, PyModule> | null = null;
  const get = (name: string) => () => (made ??= makeLuma(host, rt, objects))[name]!;
  return Object.fromEntries(
    ['luma.core.interface.serial', 'luma.oled.device', 'luma.lcd.device', 'luma.core.render'].map(
      (name) => [name, get(name)],
    ),
  );
}

function makeLuma(host: PythonHost, rt: Runtime, objects: Objects): Record<string, PyModule> {
  const int = (a: Args, index: number, key: string, fallback: bigint, name: string) =>
    Number(asInt(arg(a, index, key) ?? fallback, name));

  // ---- luma.core.interface.serial ----------------------------------------------
  const I2cSerial = defineClass(
    'i2c',
    (a, cls) => {
      // luma's i2c(bus=None, port=1, address=0x3C): only /dev/i2c-1 is there.
      if (int(a, 1, 'port', 1n, 'i2c') !== PI_I2C_BUS) osError(ENOENT, 'ENOENT');
      return object(cls, { address: i2cAddress(arg(a, 2, 'address') ?? 0x3cn, 'i2c') });
    },
    { cleanup: () => null },
  );
  const SpiSerial = defineClass(
    'spi',
    (a, cls) => {
      const port = int(a, 2, 'port', 0n, 'spi');
      const device = int(a, 3, 'device', 0n, 'spi');
      if (port !== PI_SPI_BUS || (device !== 0 && device !== 1)) osError(ENOENT, 'ENOENT');
      const rst = a.keywords.get('gpio_RST');
      const link: SpiLink = {
        device,
        dc: Number(asInt(a.keywords.get('gpio_DC') ?? 24n, 'spi')),
        rst: rst === null ? null : Number(asInt(rst ?? 25n, 'spi')),
        speed: Number(asInt(a.keywords.get('bus_speed_hz') ?? 8_000_000n, 'spi')),
      };
      return object(cls, { link });
    },
    { cleanup: () => null },
  );
  const serialModule = module('luma.core.interface.serial', { i2c: I2cSerial, spi: SpiSerial });

  // ---- devices ---------------------------------------------------------------------
  const surfaceOf = (self: PyObject) => self.state.surface as Surface;
  const device = (
    name: string,
    defaults: { readonly width: number; readonly height: number; readonly colour: boolean },
  ) =>
    defineClass(
      name,
      (a, cls) => {
        const serial = arg(a, 0, 'serial_interface') ?? null;
        const width = int(a, 1, 'width', BigInt(defaults.width), name);
        const height = int(a, 2, 'height', BigInt(defaults.height), name);
        const rotate = int(a, 3, 'rotate', 0n, name);
        if (rotate !== 0)
          raise('ValueError', 'rotate is not supported', 'pyValue', { name: 'rotate' });
        if (!(width > 0 && height > 0 && height % 8 === 0))
          raise('ValueError', `unsupported display mode: ${width} x ${height}`, 'pyValue', {
            name,
          });
        const kind =
          serial === null
            ? 'i2c'
            : serial !== null && typeof serial === 'object' && serial.kind === 'object'
              ? serial.cls.name
              : '';
        if (kind !== 'i2c' && kind !== 'spi')
          raise('TypeError', `${name} needs a serial interface`, 'pyType', { operation: name });
        let surface: Surface;
        if (kind === 'spi') {
          const link = (serial as PyObject).state.link as SpiLink;
          surface = defaults.colour
            ? spiColourScreen(host, rt, link, width, height)
            : spiMonoScreen(host, rt, link, width, height);
        } else {
          // The colour TFTs only come with SPI.
          if (defaults.colour)
            raise('TypeError', `${name} needs spi(...)`, 'pyType', { operation: name });
          const address = serial === null ? 0x3c : ((serial as PyObject).state.address as number);
          // Nothing answering the screen's first command: Linux's "Remote I/O error".
          if (!host.library || !(host.i2cScan?.(rt.now()) ?? []).includes(address))
            osError(EREMOTEIO, 'EREMOTEIO');
          surface = libraryScreen(host, rt, objects.next++, width, height, address);
        }
        return object(cls, { surface, visible: true });
      },
      {
        clear: (self) => {
          surfaceOf(self).clear(0);
          surfaceOf(self).flush();
          return null;
        },
        show: (self) => (surfaceOf(self).power(true), null),
        hide: (self) => (surfaceOf(self).power(false), null),
        contrast: (self, a) => {
          const level = int(a, 0, 'level', 0n, 'contrast');
          if (level < 0 || level > 255)
            raise('ValueError', 'contrast must be 0–255', 'pyValue', { name: 'contrast' });
          surfaceOf(self).contrast(level);
          return null;
        },
        cleanup: (self) => {
          surfaceOf(self).clear(0);
          surfaceOf(self).flush();
          surfaceOf(self).power(false);
          return null;
        },
        display: () =>
          raise('TypeError', 'display needs a Pillow image: draw with canvas(device)', 'pyType', {
            operation: 'display',
          }),
      },
      {
        properties: {
          width: { get: (self) => BigInt(surfaceOf(self).width) },
          height: { get: (self) => BigInt(surfaceOf(self).height) },
          size: {
            get: (self) => ({
              kind: 'tuple',
              items: [BigInt(surfaceOf(self).width), BigInt(surfaceOf(self).height)],
            }),
          },
          mode: { get: (self) => (surfaceOf(self).mono ? '1' : 'RGB') },
          bounding_box: {
            get: (self) => ({
              kind: 'tuple',
              items: [
                0n,
                0n,
                BigInt(surfaceOf(self).width - 1),
                BigInt(surfaceOf(self).height - 1),
              ],
            }),
          },
        },
      },
    );
  const oled = { width: 128, height: 64, colour: false };
  const oledModule = module('luma.oled.device', {
    ssd1306: device('ssd1306', oled),
    ssd1309: device('ssd1309', oled),
    sh1106: device('sh1106', oled),
  });
  const lcdModule = module('luma.lcd.device', {
    st7735: device('st7735', { width: 160, height: 128, colour: true }),
    ili9341: device('ili9341', { width: 320, height: 240, colour: true }),
    st7789: device('st7789', { width: 240, height: 240, colour: true }),
  });

  // ---- luma.core.render --------------------------------------------------------------
  const Draw = drawClass();
  const Canvas = defineClass(
    'canvas',
    (a, cls) => {
      const target = arg(a, 0, 'device');
      const surface =
        target !== null &&
        target !== undefined &&
        typeof target === 'object' &&
        target.kind === 'object'
          ? (target.state.surface as Surface | undefined)
          : undefined;
      if (!surface)
        return raise(
          'TypeError',
          `canvas needs a device, not ${typeName(target ?? null)}`,
          'pyType',
          {
            operation: 'canvas',
          },
        );
      return object(cls, { surface, background: arg(a, 1, 'background') ?? null });
    },
    {
      // A fresh, blank image each time, as luma's canvas makes one.
      __enter__: (self) => {
        const surface = surfaceOf(self);
        surface.clear(ink(self.state.background as Value, surface, 'canvas') ?? 0);
        return object(Draw, { surface });
      },
      // Shown on the screen when the block ends, unless it ended with an exception.
      __exit__: (self, a) => {
        if (a.args[0] === null || a.args[0] === undefined) surfaceOf(self).flush();
        return false;
      },
    },
  );
  const renderModule = module('luma.core.render', { canvas: Canvas });

  return {
    'luma.core.interface.serial': serialModule,
    'luma.oled.device': oledModule,
    'luma.lcd.device': lcdModule,
    'luma.core.render': renderModule,
  };
}
