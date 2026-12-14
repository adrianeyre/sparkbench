import { hostArray, type HostArg } from '../mcu/machine';
import { ByteFrameBuffer, FRAMEBUF, FrameBuffer, framebufSize, type Gfx } from '../gfx';
import { sevenSegmentChar, SEVEN_SEGMENT_DIGITS } from '../panels';
import type { Runtime } from './interpreter';
import { arity, asInt, asNumber, toBytes } from './operations';
import {
  arg,
  checkPin,
  defineClass,
  fn,
  module,
  object,
  osError,
  pinNumber,
  type Method,
  type Objects,
  type PythonBoard,
  type PythonHost,
  type SpiBus,
} from './modules';
import {
  raise,
  truthy,
  type Args,
  type Gen,
  type PyList,
  type PyModule,
  type PyObject,
  type Value,
} from './values';

/**
 * The screen and display modules a Pico-style board offers MicroPython
 * Programs (#229–#233, #254): each draws through the same Built-in library
 * as its C counterpart (`display-libraries.ts`), so a frame looks the same
 * from either language. `framebuf` draws into a Program's own `bytearray`.
 *
 * The screens share MicroPython's `framebuf` drawing methods (`fill`,
 * `pixel`, `text`, `rect` …) and `show()`; see
 * docs/microcontroller-python-subset.md for each module's calls.
 */

export const DISPLAY_MODULES = [
  'framebuf',
  'sh1106',
  'pcd8544',
  'st7735',
  'ili9341',
  'epaper',
  'max7219',
  'tm1637',
  'ht16k33_seg',
  'lcd_api',
  'i2c_lcd',
  'gpio_lcd',
  'xpt2046',
  // #284 displays and meters
  'st7789',
  'gc9a01',
  'st7920',
] as const;

/** A library call that may wait (a reset pulse, the e-paper's BUSY): ends slices until it's done. */
function* libCall(
  host: PythonHost,
  rt: Runtime,
  name: string,
  id: number,
  args: readonly HostArg[] = [],
): Gen<unknown> {
  for (;;) {
    const r = host.library?.(name, id, args, rt.now());
    if (r !== null && typeof r === 'object' && 'wait' in r && typeof r.wait === 'number') {
      yield* rt.waitUntil(r.wait);
      continue;
    }
    return r;
  }
}

const int = (v: Value, name: string) => Number(asInt(v, name));

/** framebuf's `poly` coordinates: a list, tuple or bytes of x, y pairs. */
function coords(v: Value | undefined, name: string): number[] {
  if (v !== null && typeof v === 'object' && (v.kind === 'list' || v.kind === 'tuple'))
    return v.items.map((i) => int(i, name));
  if (v !== null && typeof v === 'object' && v.kind === 'bytes')
    return Array.from(v.data, (ch) => ch.charCodeAt(0));
  return raise('TypeError', `${name} needs a list of coordinates`, 'pyType', { operation: name });
}
const ints = (name: string, a: Args, min: number, max = min) =>
  arity(name, a, min, max).map((v) => int(v, name));

/** A Pin argument (a `Pin` or a number), or -1 when left out or None. */
function optionalPin(v: Value | undefined, board: PythonBoard, name: string): number {
  if (v === undefined || v === null) return -1;
  return checkPin(pinNumber(v, board, name), board, name);
}

/** The Pin numbers of a `machine.SPI` or `SoftSPI` object: [sck, mosi, miso]. */
export function spiBusPins(
  host: PythonHost,
  rt: Runtime,
  spi: Value | undefined,
  name: string,
): number[] {
  if (
    spi === null ||
    typeof spi !== 'object' ||
    spi.kind !== 'object' ||
    typeof spi.state.bus !== 'object'
  )
    return raise('TypeError', `${name} needs a machine.SPI`, 'pyType', { operation: name });
  return [...(host.spiPins?.(spi.state.bus as SpiBus, rt.now()) ?? [-1, -1, -1])];
}

/** A `framebuf` object's drawing, for `blit`. */
function gfxOf(v: Value | undefined, name: string): Gfx {
  if (v !== null && typeof v === 'object' && v.kind === 'object' && v.state.gfx !== undefined)
    return v.state.gfx as Gfx;
  return raise('TypeError', `${name} needs a FrameBuffer`, 'pyType', { operation: name });
}

/** Draws an ellipse on any target with a pixel and a line, as `framebuf.ellipse` does. */
function ellipse(
  plot: (x: number, y: number) => void,
  hline: (x: number, y: number, w: number) => void,
  cx: number,
  cy: number,
  xr: number,
  yr: number,
  filled: boolean,
) {
  if (xr <= 0 && yr <= 0) return plot(cx, cy);
  for (let dy = -yr; dy <= yr; dy++) {
    const w = Math.round(xr * Math.sqrt(Math.max(0, 1 - (dy * dy) / Math.max(1, yr * yr))));
    if (filled) hline(cx - w, cy + dy, 2 * w + 1);
    else {
      plot(cx - w, cy + dy);
      plot(cx + w, cy + dy);
    }
  }
  if (!filled)
    for (let dx = -xr; dx <= xr; dx++) {
      const h = Math.round(yr * Math.sqrt(Math.max(0, 1 - (dx * dx) / Math.max(1, xr * xr))));
      plot(cx + dx, cy - h);
      plot(cx + dx, cy + h);
    }
}

// ---- framebuf ---------------------------------------------------------------------

function framebufModule(): PyModule {
  const own = (self: PyObject) => self.state.gfx as Gfx;
  const FrameBuffer_ = defineClass(
    'FrameBuffer',
    (a, cls) => {
      const [buf, w, h, f, stride] = arity('FrameBuffer', a, 4, 5);
      if (buf === null || typeof buf !== 'object' || buf.kind !== 'list')
        return raise('TypeError', 'FrameBuffer needs a bytearray', 'pyType', {
          operation: 'FrameBuffer',
        });
      const list: PyList = buf;
      const width = int(w!, 'FrameBuffer');
      const height = int(h!, 'FrameBuffer');
      const format = int(f!, 'FrameBuffer');
      const st = stride === undefined ? width : int(stride, 'FrameBuffer');
      if (list.items.length < framebufSize(format, width, height, st))
        raise('ValueError', 'buffer too small', 'pyValue', { name: 'FrameBuffer' });
      const store = {
        get length() {
          return list.items.length;
        },
        get: (i: number) => Number(list.items[i] ?? 0n),
        set: (i: number, v: number) => {
          if (i >= 0 && i < list.items.length) list.items[i] = BigInt(v & 0xff);
        },
      };
      return object(cls, { gfx: new ByteFrameBuffer(store, width, height, format, st) });
    },
    {
      fill: (self, a) => (own(self).fill(ints('fill', a, 1)[0]!), null),
      pixel: (self, a) => {
        const [x, y, c] = ints('pixel', a, 2, 3);
        if (c === undefined) return BigInt(own(self).getPixel(x!, y!));
        own(self).drawPixel(x!, y!, c);
        return null;
      },
      hline: (self, a) => {
        const [x, y, w, c] = ints('hline', a, 4);
        own(self).fillRect(x!, y!, w!, 1, c!);
        return null;
      },
      vline: (self, a) => {
        const [x, y, h, c] = ints('vline', a, 4);
        own(self).fillRect(x!, y!, 1, h!, c!);
        return null;
      },
      line: (self, a) => {
        const [x0, y0, x1, y1, c] = ints('line', a, 5);
        own(self).drawLine(x0!, y0!, x1!, y1!, c!);
        return null;
      },
      rect: (self, a) => {
        const [x, y, w, h, c, f] = arity('rect', a, 5, 6);
        const n = [x, y, w, h, c].map((v) => int(v!, 'rect')) as [
          number,
          number,
          number,
          number,
          number,
        ];
        if (f !== undefined && truthy(f)) own(self).fillRect(...n);
        else own(self).drawRect(...n);
        return null;
      },
      fill_rect: (self, a) => {
        const [x, y, w, h, c] = ints('fill_rect', a, 5);
        own(self).fillRect(x!, y!, w!, h!, c!);
        return null;
      },
      ellipse: (self, a) => {
        const [x, y, xr, yr, c, f] = arity('ellipse', a, 5, 7);
        const g = own(self);
        const colour = int(c!, 'ellipse');
        ellipse(
          (px, py) => g.drawPixel(px, py, colour),
          (px, py, w) => g.fillRect(px, py, w, 1, colour),
          int(x!, 'ellipse'),
          int(y!, 'ellipse'),
          int(xr!, 'ellipse'),
          int(yr!, 'ellipse'),
          f !== undefined && truthy(f),
        );
        return null;
      },
      text: (self, a) => {
        const [s, x, y, c] = arity('text', a, 3, 4);
        if (typeof s !== 'string')
          return raise('TypeError', 'text needs a str', 'pyType', { operation: 'text' });
        own(self).text(s, int(x!, 'text'), int(y!, 'text'), c === undefined ? 1 : int(c, 'text'));
        return null;
      },
      poly: (self, a) => {
        const [x, y, points, c, f] = arity('poly', a, 4, 5);
        own(self).poly(
          int(x!, 'poly'),
          int(y!, 'poly'),
          coords(points, 'poly'),
          int(c!, 'poly'),
          f !== undefined && truthy(f),
        );
        return null;
      },
      scroll: (self, a) => {
        const [dx, dy] = ints('scroll', a, 2);
        own(self).scroll(dx!, dy!);
        return null;
      },
      blit: (self, a) => {
        const [source, x, y, key] = arity('blit', a, 3, 5);
        own(self).blit(
          gfxOf(source, 'blit'),
          int(x!, 'blit'),
          int(y!, 'blit'),
          key === undefined ? -1 : int(key, 'blit'),
        );
        return null;
      },
    },
  );
  return module('framebuf', {
    FrameBuffer: FrameBuffer_,
    MONO_VLSB: BigInt(FRAMEBUF.MONO_VLSB),
    MVLSB: BigInt(FRAMEBUF.MONO_VLSB),
    MONO_HLSB: BigInt(FRAMEBUF.MONO_HLSB),
    MONO_HMSB: BigInt(FRAMEBUF.MONO_HMSB),
    RGB565: BigInt(FRAMEBUF.RGB565),
    GS2_HMSB: BigInt(FRAMEBUF.GS2_HMSB),
    GS4_HMSB: BigInt(FRAMEBUF.GS4_HMSB),
    GS8: BigInt(FRAMEBUF.GS8),
  });
}

// ---- graphic screens ------------------------------------------------------------------

/**
 * The `framebuf`-style drawing every graphic screen module offers, sent to
 * the board's library for the screen's C class (`self.state.cls`). `white`
 * is the colour `text` uses when none is given.
 */
export function screenMethods(
  host: PythonHost,
  rt: Runtime,
  white: number,
): Record<string, Method> {
  const send = (self: PyObject, method: string, args: readonly HostArg[] = []) =>
    libCall(host, rt, `${self.state.cls as string}.${method}`, self.state.id as number, args);
  /**
   * A colour as the library takes it. The e-paper's Python driver (#253)
   * follows Waveshare's: 0 is black ink and anything else white paper, which
   * GxEPD2 calls GxEPD_BLACK (0) and GxEPD_WHITE (0xFFFF).
   */
  const paint = (self: PyObject, colour: number) =>
    self.state.cls === 'GxEPD2_BW' ? (colour === 0 ? 0 : 0xffff) : colour;
  /** Draws with the colour last, as framebuf's methods take it. */
  const draw = (name: string, method: string, count: number) =>
    function* (self: PyObject, a: Args): Gen<Value> {
      const n = ints(name, a, count);
      n[n.length - 1] = paint(self, n[n.length - 1]!);
      yield* send(self, method, n);
      return null;
    };
  return {
    fill: draw('fill', 'fillScreen', 1),
    pixel: draw('pixel', 'drawPixel', 3),
    hline: draw('hline', 'drawFastHLine', 4),
    vline: draw('vline', 'drawFastVLine', 4),
    line: draw('line', 'drawLine', 5),
    fill_rect: draw('fill_rect', 'fillRect', 5),
    *rect(self, a): Gen<Value> {
      const [x, y, w, h, c, f] = arity('rect', a, 5, 6);
      const n = [x, y, w, h, c].map((v) => int(v!, 'rect'));
      n[4] = paint(self, n[4]!);
      yield* send(self, f !== undefined && truthy(f) ? 'fillRect' : 'drawRect', n);
      return null;
    },
    *ellipse(self, a): Gen<Value> {
      const [x, y, xr, yr, c, f] = arity('ellipse', a, 5, 7);
      const [cx, cy, rx, ry, c0] = [x, y, xr, yr, c].map((v) => int(v!, 'ellipse')) as number[];
      const colour = paint(self, c0!);
      const filled = f !== undefined && truthy(f);
      if (rx === ry) {
        yield* send(self, filled ? 'fillCircle' : 'drawCircle', [cx!, cy!, rx!, colour!]);
        return null;
      }
      const calls: [string, number[]][] = [];
      ellipse(
        (px, py) => calls.push(['drawPixel', [px, py, colour!]]),
        (px, py, w) => calls.push(['drawFastHLine', [px, py, w, colour!]]),
        cx!,
        cy!,
        rx!,
        ry!,
        filled,
      );
      for (const [m, args] of calls) yield* send(self, m, args);
      return null;
    },
    *poly(self, a): Gen<Value> {
      const [x, y, points, c, f] = arity('poly', a, 4, 5);
      yield* send(self, 'poly', [
        int(x!, 'poly'),
        int(y!, 'poly'),
        hostArray(coords(points, 'poly')),
        paint(self, int(c!, 'poly')),
        f !== undefined && truthy(f) ? 1 : 0,
      ]);
      return null;
    },
    scroll: function* (self: PyObject, a: Args): Gen<Value> {
      yield* send(self, 'scroll', ints('scroll', a, 2));
      return null;
    },
    *text(self, a): Gen<Value> {
      const [s, x, y, c] = arity('text', a, 3, 4);
      if (typeof s !== 'string')
        return raise('TypeError', 'text needs a str', 'pyType', { operation: 'text' });
      yield* send(self, 'setCursor', [int(x!, 'text'), int(y!, 'text')]);
      yield* send(self, 'setTextColor', [paint(self, c === undefined ? white : int(c, 'text'))]);
      host.print?.(self.state.id as number, s, rt.now());
      return null;
    },
    *blit(self, a): Gen<Value> {
      const [source, x, y, key] = arity('blit', a, 3, 4);
      const g = gfxOf(source, 'blit');
      const at = [int(x!, 'blit'), int(y!, 'blit')] as const;
      const skip = key === undefined ? -1 : int(key, 'blit');
      for (let sy = 0; sy < g.height; sy++)
        for (let sx = 0; sx < g.width; sx++) {
          const c = g.getPixel(sx, sy);
          if (c !== skip) yield* send(self, 'drawPixel', [at[0] + sx, at[1] + sy, paint(self, c)]);
        }
      return null;
    },
    *show(self): Gen<Value> {
      // The colour TFTs draw as they go; the others send their buffer now.
      if (self.state.buffered === true) yield* send(self, 'display');
      return null;
    },
    *invert(self, a): Gen<Value> {
      yield* send(self, 'invertDisplay', [truthy(arity('invert', a, 1)[0]!) ? 1 : 0]);
      return null;
    },
    *contrast(self, a): Gen<Value> {
      if (self.state.contrast === true) yield* send(self, 'setContrast', ints('contrast', a, 1));
      return null;
    },
    *rotation(self, a): Gen<Value> {
      yield* send(self, 'setRotation', ints('rotation', a, 1));
      return null;
    },
    poweron: () => null,
    poweroff: () => null,
  };
}

export const sizeProperties = {
  width: { get: (self: PyObject) => BigInt(self.state.width as number) },
  height: { get: (self: PyObject) => BigInt(self.state.height as number) },
};

interface ScreenSpec {
  readonly module: string;
  readonly name: string;
  readonly cls: string;
  readonly white: number;
  readonly buffered: boolean;
  readonly contrast?: boolean;
  readonly extra?: Record<string, Method>;
  readonly attrs?: Record<string, Value>;
  /** Makes the screen: its size, and the library calls that start it. */
  start(a: Args, self: PyObject): Gen<void>;
}

export function displayModules(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): Record<string, () => PyModule> {
  const call = (self: PyObject, method: string, args: readonly HostArg[] = []) =>
    libCall(host, rt, `${self.state.cls as string}.${method}`, self.state.id as number, args);
  const pinArg = (a: Args, index: number, key: string, name: string) =>
    optionalPin(arg(a, index, key), board, name);
  const ready = (address: number) => (host.i2cScan?.(rt.now()) ?? []).includes(address);

  const screenClass = (spec: ScreenSpec) =>
    defineClass(
      spec.name,
      function* (a, cls): Gen<Value> {
        if (!host.library) return osError(19, 'ENODEV');
        const self = object(cls, {
          id: objects.next++,
          cls: spec.cls,
          buffered: spec.buffered,
          contrast: spec.contrast === true,
        });
        yield* spec.start(a, self);
        return self;
      },
      { ...screenMethods(host, rt, spec.white), ...spec.extra },
      { properties: sizeProperties, ...(spec.attrs && { attrs: spec.attrs }) },
    );

  const sized = (self: PyObject, w: number, h: number) => {
    self.state.width = w;
    self.state.height = h;
  };

  const color565 = fn('color565', (a) => {
    const [r, g, b] = ints('color565', a, 3);
    return BigInt(((r! & 0xf8) << 8) | ((g! & 0xfc) << 3) | (b! >> 3));
  });

  // SH1106 over I2C.
  const sh1106 = () => {
    const SH1106_I2C = screenClass({
      module: 'sh1106',
      name: 'SH1106_I2C',
      cls: 'Adafruit_SH1106G',
      white: 1,
      buffered: true,
      contrast: true,
      *start(a, self) {
        const [w, h] = [
          int(arg(a, 0, 'width')!, 'SH1106_I2C'),
          int(arg(a, 1, 'height')!, 'SH1106_I2C'),
        ];
        const addr = arg(a, 4, 'addr');
        const at = addr === undefined || addr === null ? 0x3c : int(addr, 'SH1106_I2C') & 0x7f;
        if (!ready(at)) osError(5, 'EIO');
        sized(self, w, h);
        yield* call(self, 'new', [w, h]);
        yield* call(self, 'begin', [at]);
      },
    });
    return module('sh1106', { SH1106_I2C });
  };

  // The Nokia 5110's PCD8544 over SPI.
  const pcd8544 = () => {
    const screen = screenClass({
      module: 'pcd8544',
      name: 'PCD8544_FRAMEBUF',
      cls: 'Adafruit_PCD8544',
      white: 1,
      buffered: true,
      contrast: true,
      *start(a, self) {
        const [sck, mosi] = spiBusPins(host, rt, arg(a, 0, 'spi'), 'PCD8544');
        const cs = pinArg(a, 1, 'cs', 'PCD8544');
        const dc = pinArg(a, 2, 'dc', 'PCD8544');
        const rst = pinArg(a, 3, 'rst', 'PCD8544');
        sized(self, 84, 48);
        yield* call(self, 'new', [sck!, mosi!, dc, cs, rst]);
        yield* call(self, 'begin');
      },
    });
    return module('pcd8544', { PCD8544_FRAMEBUF: screen, PCD8544: screen });
  };

  // Colour TFTs: they draw as they go, so show() has nothing to send.
  const tft = (
    moduleName: string,
    name: string,
    cls: string,
    w: number,
    h: number,
    extra: Record<string, Method> = {},
  ) =>
    screenClass({
      module: moduleName,
      name,
      cls,
      white: 0xffff,
      buffered: false,
      extra,
      *start(a, self) {
        const [sck, mosi] = spiBusPins(host, rt, arg(a, 0, 'spi'), name);
        const cs = pinArg(a, 1, 'cs', name);
        const dc = pinArg(a, 2, 'dc', name);
        const rst = pinArg(a, 3, 'rst', name);
        const width = a.keywords.get('width') ?? a.args[4];
        const height = a.keywords.get('height') ?? a.args[5];
        sized(
          self,
          width === undefined ? w : int(width, name),
          height === undefined ? h : int(height, name),
        );
        yield* call(self, 'new', [cs, dc, mosi!, sck!, rst]);
        if (cls === 'Adafruit_ST7735') {
          const bgr = a.keywords.get('bgr');
          yield* call(self, 'initR', [bgr === undefined || truthy(bgr) ? 2 : 0]);
        } else yield* call(self, 'begin');
        const rotation = a.keywords.get('rotation') ?? a.args[6];
        if (rotation !== undefined) {
          const r = int(rotation, name);
          // ili9341's Display takes degrees; the rest a quarter-turn count.
          yield* call(self, 'setRotation', [r >= 90 ? Math.round(r / 90) & 3 : r & 3]);
        }
      },
    });

  const st7735 = () =>
    module('st7735', { ST7735: tft('st7735', 'ST7735', 'Adafruit_ST7735', 128, 160), color565 });

  const ili9341 = () => {
    // The ILI9341 `Display` driver's own names, beside framebuf's.
    const alias = (method: string, args: (a: Args) => number[]): Method =>
      function* (self, a): Gen<Value> {
        yield* call(self, method, args(a));
        return null;
      };
    const Display = tft('ili9341', 'Display', 'Adafruit_ILI9341', 240, 320, {
      clear: alias('fillScreen', (a) => [a.args[0] === undefined ? 0 : int(a.args[0], 'clear')]),
      draw_pixel: alias('drawPixel', (a) => ints('draw_pixel', a, 3)),
      draw_line: alias('drawLine', (a) => ints('draw_line', a, 5)),
      draw_hline: alias('drawFastHLine', (a) => ints('draw_hline', a, 4)),
      draw_vline: alias('drawFastVLine', (a) => ints('draw_vline', a, 4)),
      draw_rectangle: alias('drawRect', (a) => ints('draw_rectangle', a, 5)),
      fill_rectangle: alias('fillRect', (a) => ints('fill_rectangle', a, 5)),
      draw_circle: alias('drawCircle', (a) => ints('draw_circle', a, 4)),
      fill_circle: alias('fillCircle', (a) => ints('fill_circle', a, 4)),
      /** An RGB565 buffer: 2 bytes a pixel, high byte first, as the panel takes it. */
      *blit_buffer(self, a): Gen<Value> {
        const [buffer, x, y, w, h] = arity('blit_buffer', a, 5);
        const bytes = toBytes(buffer!, 'blit_buffer');
        const width = int(w!, 'blit_buffer');
        const height = int(h!, 'blit_buffer');
        const colours = Array.from(
          { length: Math.min(width * height, bytes.length >> 1) },
          (_, i) => (bytes.charCodeAt(2 * i) << 8) | bytes.charCodeAt(2 * i + 1),
        );
        yield* call(self, 'drawRGBBitmap', [
          int(x!, 'blit_buffer'),
          int(y!, 'blit_buffer'),
          hostArray(colours),
          width,
          height,
        ]);
        return null;
      },
      *draw_text8x8(self, a): Gen<Value> {
        const [x, y, s, c] = arity('draw_text8x8', a, 4, 5);
        if (typeof s !== 'string')
          return raise('TypeError', 'draw_text8x8 needs a str', 'pyType', {
            operation: 'draw_text8x8',
          });
        yield* call(self, 'setCursor', [int(x!, 'draw_text8x8'), int(y!, 'draw_text8x8')]);
        yield* call(self, 'setTextColor', [int(c!, 'draw_text8x8')]);
        host.print?.(self.state.id as number, s, rt.now());
        return null;
      },
    });
    return module('ili9341', { Display, color565 });
  };

  // The 2.9" e-paper: show() is a full refresh and waits for BUSY, as the panel takes seconds.
  const epaper = () => {
    const EPD_2in9 = screenClass({
      module: 'epaper',
      name: 'EPD_2in9',
      cls: 'GxEPD2_BW',
      // Text is black ink unless a colour is given (0 is black, as Waveshare's driver has it).
      white: 0,
      buffered: true,
      extra: {
        *display_partial(self): Gen<Value> {
          yield* call(self, 'display', [1]);
          return null;
        },
        *sleep(self): Gen<Value> {
          yield* call(self, 'hibernate');
          return null;
        },
      },
      *start(a, self) {
        const [sck, mosi] = spiBusPins(host, rt, arg(a, 0, 'spi'), 'EPD_2in9');
        const cs = pinArg(a, 1, 'cs', 'EPD_2in9');
        const dc = pinArg(a, 2, 'dc', 'EPD_2in9');
        const rst = pinArg(a, 3, 'rst', 'EPD_2in9');
        const busy = pinArg(a, 4, 'busy', 'EPD_2in9');
        if (busy >= 0) host.pinMode(busy, 'input', rt.now());
        sized(self, 296, 128);
        yield* call(self, 'new', [cs, dc, rst, busy, sck!, mosi!]);
        yield* call(self, 'init');
      },
    });
    return module('epaper', { EPD_2in9 });
  };

  // MAX7219 8×8 matrices: a framebuf of 8 × num by 8, sent row by row on show().
  const max7219 = () => {
    const Matrix8x8 = defineClass(
      'Matrix8x8',
      function* (a, cls): Gen<Value> {
        const [sck, mosi] = spiBusPins(host, rt, arg(a, 0, 'spi'), 'Matrix8x8');
        const cs = pinArg(a, 1, 'cs', 'Matrix8x8');
        const num = int(arg(a, 2, 'num') ?? 1n, 'Matrix8x8');
        const self = object(cls, {
          id: objects.next++,
          cls: 'LedControl',
          num,
          gfx: new FrameBuffer(8 * num, 8),
        });
        yield* call(self, 'new', [mosi!, sck!, cs, num]);
        for (let d = 0; d < num; d++) {
          yield* call(self, 'shutdown', [d, 0]);
          yield* call(self, 'clearDisplay', [d]);
        }
        return self;
      },
      {
        ...framebufMethods(),
        *brightness(self, a): Gen<Value> {
          const v = ints('brightness', a, 1)[0]!;
          for (let d = 0; d < (self.state.num as number); d++)
            yield* call(self, 'setIntensity', [d, v & 15]);
          return null;
        },
        *show(self): Gen<Value> {
          const g = self.state.gfx as FrameBuffer;
          const num = self.state.num as number;
          // As the usual driver: the leftmost 8 columns go to the far end of the chain.
          for (let m = 0; m < num; m++)
            for (let y = 0; y < 8; y++) {
              let byte = 0;
              for (let x = 0; x < 8; x++) if (g.pixel(8 * m + x, y)) byte |= 0x80 >> x;
              yield* call(self, 'setRow', [num - 1 - m, y, byte]);
            }
          return null;
        },
      },
    );
    return module('max7219', { Matrix8x8 });
  };

  // TM1637 4-digit display (the common `tm1637` driver's calls).
  const tm1637 = () => {
    const encode = (s: string) => Array.from(s, (ch) => sevenSegmentChar(ch));
    const TM1637 = defineClass(
      'TM1637',
      function* (a, cls): Gen<Value> {
        const clk = pinArg(a, 0, 'clk', 'TM1637');
        const dio = pinArg(a, 1, 'dio', 'TM1637');
        const self = object(cls, { id: objects.next++, cls: 'TM1637Display' });
        yield* call(self, 'new', [clk, dio]);
        yield* call(self, 'setBrightness', [7]);
        return self;
      },
      {
        *brightness(self, a): Gen<Value> {
          const v = arity('brightness', a, 0, 1)[0];
          if (v !== undefined) yield* call(self, 'setBrightness', [int(v, 'brightness') & 7]);
          return null;
        },
        *write(self, a): Gen<Value> {
          const [segments, pos] = arity('write', a, 1, 2);
          const bytes = Array.from(toBytes(segments!, 'write'), (c) => c.charCodeAt(0));
          yield* call(self, 'setSegments', [
            hostArray(bytes),
            bytes.length,
            pos === undefined ? 0 : int(pos, 'write'),
          ]);
          return null;
        },
        encode_digit: (_self, a) =>
          BigInt(SEVEN_SEGMENT_DIGITS[ints('encode_digit', a, 1)[0]! & 15] ?? 0),
        encode_char: (_self, a) => {
          const c = arity('encode_char', a, 1)[0];
          return BigInt(typeof c === 'string' ? (sevenSegmentChar(c) ?? 0) : 0);
        },
        encode_string: (_self, a) => {
          const s = arity('encode_string', a, 1)[0];
          return {
            kind: 'bytes',
            data: String.fromCharCode(...encode(typeof s === 'string' ? s : '')),
          };
        },
        *number(self, a): Gen<Value> {
          const v = Math.max(-999, Math.min(9999, ints('number', a, 1)[0]!));
          yield* call(self, 'showNumberDec', [v, 0]);
          return null;
        },
        *numbers(self, a): Gen<Value> {
          const [x, y, colon] = arity('numbers', a, 2, 3);
          const v = (int(x!, 'numbers') % 100) * 100 + (int(y!, 'numbers') % 100);
          const dots = colon === undefined || truthy(colon) ? 0x40 : 0;
          yield* call(self, 'showNumberDecEx', [v, dots, 1]);
          return null;
        },
        *hex(self, a): Gen<Value> {
          const v = ints('hex', a, 1)[0]! & 0xffff;
          const segs = encode(v.toString(16).padStart(4, '0'));
          yield* call(self, 'setSegments', [hostArray(segs), 4, 0]);
          return null;
        },
        *show(self, a): Gen<Value> {
          const [s, colon] = arity('show', a, 1, 2);
          if (typeof s !== 'string')
            return raise('TypeError', 'show needs a str', 'pyType', { operation: 'show' });
          const segs = encode(s.padEnd(4).slice(0, 4));
          if (colon !== undefined && truthy(colon)) segs[1] = (segs[1] ?? 0) | 0x80;
          yield* call(self, 'setSegments', [hostArray(segs), 4, 0]);
          return null;
        },
      },
    );
    return module('tm1637', { TM1637 });
  };

  // HT16K33 14-segment backpack (the `ht16k33_seg` driver's Seg14x4).
  const ht16k33 = () => {
    const writeText = function* (self: PyObject, text: string): Gen<void> {
      const chars: { code: number; dot: boolean }[] = [];
      for (const ch of text) {
        if (ch === '.' && chars.length > 0 && !chars.at(-1)!.dot) chars.at(-1)!.dot = true;
        else chars.push({ code: ch.charCodeAt(0), dot: false });
      }
      yield* call(self, 'clear');
      for (let i = 0; i < 4 && i < chars.length; i++)
        yield* call(self, 'writeDigitAscii', [i, chars[i]!.code, chars[i]!.dot ? 1 : 0]);
      if (self.state.auto !== false) yield* call(self, 'writeDisplay');
    };
    const Seg14x4 = defineClass(
      'Seg14x4',
      function* (a, cls): Gen<Value> {
        const address = int(arg(a, 1, 'address') ?? 0x70n, 'Seg14x4') & 0x7f;
        if (!host.library || !ready(address)) return osError(19, 'ENODEV');
        const self = object(cls, { id: objects.next++, cls: 'Adafruit_AlphaNum4', auto: true });
        yield* call(self, 'new');
        yield* call(self, 'begin', [address]);
        return self;
      },
      {
        *print(self, a): Gen<Value> {
          const v = arity('print', a, 1)[0]!;
          yield* writeText(
            self,
            typeof v === 'string'
              ? v
              : typeof v === 'bigint'
                ? v.toString()
                : String(asNumber(v, 'print')),
          );
          return null;
        },
        *fill(self, a): Gen<Value> {
          const on = truthy(arity('fill', a, 1)[0]!);
          for (let i = 0; i < 4; i++) yield* call(self, 'writeDigitRaw', [i, on ? 0x7fff : 0]);
          if (self.state.auto !== false) yield* call(self, 'writeDisplay');
          return null;
        },
        *show(self): Gen<Value> {
          yield* call(self, 'writeDisplay');
          return null;
        },
        *set_digit_raw(self, a): Gen<Value> {
          const [i, v] = ints('set_digit_raw', a, 2);
          yield* call(self, 'writeDigitRaw', [i! & 3, v! & 0xffff]);
          if (self.state.auto !== false) yield* call(self, 'writeDisplay');
          return null;
        },
      },
      {
        properties: {
          auto_write: {
            get: (self) => self.state.auto !== false,
            set: (self, v) => ((self.state.auto = truthy(v)), null),
          },
          brightness: {
            get: (self) => (self.state.brightness as number | undefined) ?? 1,
            *set(self, v): Gen<Value> {
              const b = Math.max(0, Math.min(1, asNumber(v, 'brightness')));
              self.state.brightness = b;
              yield* call(self, 'setBrightness', [Math.round(b * 15)]);
              return null;
            },
          },
        },
      },
    );
    return module('ht16k33_seg', { Seg14x4 });
  };

  // Character LCDs: the common lcd_api / i2c_lcd / gpio_lcd drivers.
  const lcdMethods: Record<string, Method> = {
    *clear(self): Gen<Value> {
      yield* call(self, 'clear');
      self.state.x = 0;
      self.state.y = 0;
      return null;
    },
    *home(self): Gen<Value> {
      yield* call(self, 'home');
      self.state.x = 0;
      self.state.y = 0;
      return null;
    },
    *move_to(self, a): Gen<Value> {
      const [x, y] = ints('move_to', a, 2);
      self.state.x = x;
      self.state.y = y;
      yield* call(self, 'setCursor', [x!, y!]);
      return null;
    },
    *putchar(self, a): Gen<Value> {
      const c = arity('putchar', a, 1)[0];
      yield* putText(self, typeof c === 'string' ? c.slice(0, 1) : '');
      return null;
    },
    *putstr(self, a): Gen<Value> {
      const s = arity('putstr', a, 1)[0];
      if (typeof s !== 'string')
        return raise('TypeError', 'putstr needs a str', 'pyType', { operation: 'putstr' });
      yield* putText(self, s);
      return null;
    },
    *custom_char(self, a): Gen<Value> {
      const [location, charmap] = arity('custom_char', a, 2);
      const rows = Array.from(toBytes(charmap!, 'custom_char'), (c) => c.charCodeAt(0));
      yield* call(self, 'createChar', [int(location!, 'custom_char') & 7, hostArray(rows)]);
      yield* call(self, 'setCursor', [self.state.x as number, self.state.y as number]);
      return null;
    },
    ...Object.fromEntries(
      (
        [
          ['backlight_on', 'backlight'],
          ['backlight_off', 'noBacklight'],
          ['display_on', 'display'],
          ['display_off', 'noDisplay'],
          ['show_cursor', 'cursor'],
          ['hide_cursor', 'noCursor'],
          ['blink_cursor_on', 'blink'],
          ['blink_cursor_off', 'noBlink'],
        ] as const
      ).map(([name, method]): [string, Method] => [
        name,
        function* (self): Gen<Value> {
          yield* call(self, method);
          return null;
        },
      ]),
    ),
  };
  /** Text at the cursor, wrapping at the end of a line and on '\n', as lcd_api does. */
  function* putText(self: PyObject, text: string): Gen<void> {
    const cols = self.state.cols as number;
    const lines = self.state.lines as number;
    for (const ch of text) {
      if (ch !== '\n') {
        host.print?.(self.state.id as number, ch, rt.now());
        self.state.x = (self.state.x as number) + 1;
      }
      if (ch === '\n' || (self.state.x as number) >= cols) {
        self.state.x = 0;
        self.state.y = ((self.state.y as number) + 1) % lines;
        yield* call(self, 'setCursor', [0, self.state.y as number]);
      }
    }
  }
  const lcdState = (cls: string, lines: number, cols: number) => ({
    id: objects.next++,
    cls,
    lines,
    cols,
    x: 0,
    y: 0,
  });
  const I2cLcd = defineClass(
    'I2cLcd',
    function* (a, cls): Gen<Value> {
      const address = int(arg(a, 1, 'i2c_addr')!, 'I2cLcd') & 0x7f;
      const lines = int(arg(a, 2, 'num_lines') ?? 2n, 'I2cLcd');
      const cols = int(arg(a, 3, 'num_columns') ?? 16n, 'I2cLcd');
      if (!host.library || !ready(address)) return osError(19, 'ENODEV');
      const self = object(cls, lcdState('LiquidCrystal_I2C', lines, cols));
      yield* call(self, 'new', [address, cols, lines]);
      yield* call(self, 'init');
      yield* call(self, 'backlight');
      return self;
    },
    lcdMethods,
  );
  const GpioLcd = defineClass(
    'GpioLcd',
    function* (a, cls): Gen<Value> {
      const p = (key: string) => optionalPin(a.keywords.get(key), board, 'GpioLcd');
      const rs = optionalPin(a.keywords.get('rs_pin') ?? a.args[0], board, 'GpioLcd');
      const en = optionalPin(a.keywords.get('enable_pin') ?? a.args[1], board, 'GpioLcd');
      const lines = int(a.keywords.get('num_lines') ?? 2n, 'GpioLcd');
      const cols = int(a.keywords.get('num_columns') ?? 16n, 'GpioLcd');
      const eight = p('d0_pin') >= 0;
      const data = (eight ? [0, 1, 2, 3, 4, 5, 6, 7] : [4, 5, 6, 7]).map((i) => p(`d${i}_pin`));
      const self = object(cls, lcdState('LiquidCrystal', lines, cols));
      yield* call(self, 'new', [rs, en, ...data]);
      yield* call(self, 'begin', [cols, lines]);
      return self;
    },
    lcdMethods,
  );

  // XPT2046 touch on the ILI9341 module.
  const xpt2046 = () => {
    function* point(self: PyObject): Gen<[number, number] | null> {
      if ((yield* call(self, 'touched')) !== 1) return null;
      const x = Number(yield* call(self, 'getX'));
      const y = Number(yield* call(self, 'getY'));
      return [x, y];
    }
    const Touch = defineClass(
      'Touch',
      function* (a, cls): Gen<Value> {
        const [sck, mosi, miso] = spiBusPins(host, rt, arg(a, 0, 'spi'), 'Touch');
        const cs = pinArg(a, 1, 'cs', 'Touch');
        const irq = pinArg(a, 2, 'int_pin', 'Touch');
        if (irq >= 0) host.pinMode(irq, 'inputPullup', rt.now());
        const w = a.keywords.get('width');
        const h = a.keywords.get('height');
        const self = object(cls, {
          id: objects.next++,
          cls: 'XPT2046_Touchscreen',
          width: w === undefined ? 240 : int(w, 'Touch'),
          height: h === undefined ? 320 : int(h, 'Touch'),
        });
        yield* call(self, 'new', [cs, irq < 0 ? 255 : irq, sck!, mosi!, miso!]);
        yield* call(self, 'begin');
        return self;
      },
      {
        *is_touched(self): Gen<Value> {
          return (yield* call(self, 'touched')) === 1;
        },
        *raw_touch(self): Gen<Value> {
          const p = yield* point(self);
          return p === null ? null : { kind: 'tuple', items: p.map((v) => BigInt(v)) };
        },
        *get_touch(self): Gen<Value> {
          const p = yield* point(self);
          if (p === null) return null;
          const scale = (v: number, size: number) =>
            BigInt(Math.min(size - 1, Math.floor((v * size) / 4096)));
          return {
            kind: 'tuple',
            items: [
              scale(p[0], self.state.width as number),
              scale(p[1], self.state.height as number),
            ],
          };
        },
      },
    );
    return module('xpt2046', { Touch });
  };

  // ---- #284: the ST7789 and GC9A01 (russhughes' st7789py / gc9a01py) and the ST7920 ----

  /** The colours st7789py and gc9a01py name (RGB565). */
  const tftColours = {
    BLACK: 0x0000n,
    BLUE: 0x001fn,
    RED: 0xf800n,
    GREEN: 0x07e0n,
    CYAN: 0x07ffn,
    MAGENTA: 0xf81fn,
    YELLOW: 0xffe0n,
    WHITE: 0xffffn,
  };

  /** A keyword Pin, or −1 when left out. */
  const keyPin = (a: Args, key: string, name: string) =>
    optionalPin(a.keywords.get(key), board, name);

  /** The rotation keyword (0–3) after the screen has started. */
  function* rotate(self: PyObject, a: Args, name: string): Gen<void> {
    const rotation = a.keywords.get('rotation');
    if (rotation !== undefined) yield* call(self, 'setRotation', [int(rotation, name) & 3]);
  }

  const st7789 = () => {
    // ST7789(spi, width, height, reset=Pin, dc=Pin, cs=Pin, backlight=Pin, rotation=0)
    const ST7789 = screenClass({
      module: 'st7789',
      name: 'ST7789',
      cls: 'Adafruit_ST7789',
      white: 0xffff,
      buffered: false,
      *start(a, self) {
        const [sck, mosi] = spiBusPins(host, rt, arg(a, 0, 'spi'), 'ST7789');
        const w = arg(a, 1, 'width');
        const h = arg(a, 2, 'height');
        const width = w === undefined ? 240 : int(w, 'ST7789');
        const height = h === undefined ? 240 : int(h, 'ST7789');
        sized(self, width, height);
        yield* call(self, 'new', [
          keyPin(a, 'cs', 'ST7789'),
          keyPin(a, 'dc', 'ST7789'),
          mosi!,
          sck!,
          keyPin(a, 'reset', 'ST7789'),
        ]);
        // A module with no CS takes SPI mode 3, as st7789py sets its bus.
        yield* call(self, 'init', [width, height, a.keywords.has('cs') ? 0 : 3]);
        yield* rotate(self, a, 'ST7789');
      },
    });
    return module('st7789', { ST7789, color565, ...tftColours });
  };

  const gc9a01 = () => {
    // GC9A01(spi, dc=Pin, cs=Pin, reset=Pin, backlight=Pin, rotation=0)
    const GC9A01 = screenClass({
      module: 'gc9a01',
      name: 'GC9A01',
      cls: 'Adafruit_GC9A01A',
      white: 0xffff,
      buffered: false,
      *start(a, self) {
        const [sck, mosi] = spiBusPins(host, rt, arg(a, 0, 'spi'), 'GC9A01');
        sized(self, 240, 240);
        yield* call(self, 'new', [
          pinArg(a, 2, 'cs', 'GC9A01'),
          pinArg(a, 1, 'dc', 'GC9A01'),
          mosi!,
          sck!,
          pinArg(a, 3, 'reset', 'GC9A01'),
        ]);
        yield* call(self, 'begin');
        yield* rotate(self, a, 'GC9A01');
      },
    });
    return module('gc9a01', { GC9A01, color565, ...tftColours });
  };

  const st7920 = () => {
    // ST7920(spi, cs, rst=None): a 128×64 framebuf, sent by show(); 1 is a dark pixel.
    const ST7920 = screenClass({
      module: 'st7920',
      name: 'ST7920',
      cls: 'U8G2_ST7920_128X64_F_SW_SPI',
      white: 1,
      buffered: true,
      *start(a, self) {
        const [sck, mosi] = spiBusPins(host, rt, arg(a, 0, 'spi'), 'ST7920');
        const cs = pinArg(a, 1, 'cs', 'ST7920');
        const rst = pinArg(a, 2, 'rst', 'ST7920');
        sized(self, 128, 64);
        yield* call(self, 'new', [0, sck!, mosi!, cs, rst < 0 ? 255 : rst]);
        yield* call(self, 'begin');
        yield* call(self, 'setFontPosTop');
      },
    });
    return module('st7920', { ST7920 });
  };

  return {
    // #284 displays and meters
    st7789,
    gc9a01,
    st7920,
    framebuf: framebufModule,
    sh1106,
    pcd8544,
    st7735,
    ili9341,
    epaper,
    max7219,
    tm1637,
    ht16k33_seg: ht16k33,
    lcd_api: () => module('lcd_api', { LcdApi: I2cLcd }),
    i2c_lcd: () => module('i2c_lcd', { I2cLcd }),
    gpio_lcd: () => module('gpio_lcd', { GpioLcd }),
    xpt2046,
  };
}

/** framebuf's drawing on an object's own `gfx` (the MAX7219 module's buffer). */
function framebufMethods(): Record<string, Method> {
  const own = (self: PyObject) => self.state.gfx as Gfx;
  return {
    fill: (self, a) => (own(self).fill(ints('fill', a, 1)[0]!), null),
    pixel: (self, a) => {
      const [x, y, c] = ints('pixel', a, 2, 3);
      if (c === undefined) return BigInt(own(self).getPixel(x!, y!));
      own(self).drawPixel(x!, y!, c);
      return null;
    },
    hline: (self, a) => {
      const [x, y, w, c] = ints('hline', a, 4);
      own(self).fillRect(x!, y!, w!, 1, c!);
      return null;
    },
    vline: (self, a) => {
      const [x, y, h, c] = ints('vline', a, 4);
      own(self).fillRect(x!, y!, 1, h!, c!);
      return null;
    },
    line: (self, a) => {
      const [x0, y0, x1, y1, c] = ints('line', a, 5);
      own(self).drawLine(x0!, y0!, x1!, y1!, c!);
      return null;
    },
    rect: (self, a) => {
      const [x, y, w, h, c] = ints('rect', a, 5);
      own(self).drawRect(x!, y!, w!, h!, c!);
      return null;
    },
    fill_rect: (self, a) => {
      const [x, y, w, h, c] = ints('fill_rect', a, 5);
      own(self).fillRect(x!, y!, w!, h!, c!);
      return null;
    },
    text: (self, a) => {
      const [s, x, y, c] = arity('text', a, 3, 4);
      if (typeof s !== 'string')
        return raise('TypeError', 'text needs a str', 'pyType', { operation: 'text' });
      own(self).text(s, int(x!, 'text'), int(y!, 'text'), c === undefined ? 1 : int(c, 'text'));
      return null;
    },
    poly: (self, a) => {
      const [x, y, points, c, f] = arity('poly', a, 4, 5);
      own(self).poly(
        int(x!, 'poly'),
        int(y!, 'poly'),
        coords(points, 'poly'),
        int(c!, 'poly'),
        f !== undefined && truthy(f),
      );
      return null;
    },
    scroll: (self, a) => {
      const [dx, dy] = ints('scroll', a, 2);
      own(self).scroll(dx!, dy!);
      return null;
    },
  };
}
