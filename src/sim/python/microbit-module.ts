import type { Runtime } from './interpreter';
import { arg, defineClass, fn, module, object, type PythonBoard, type PythonHost } from './modules';
import { arity, asInt, asNumber, iterate } from './operations';
import {
  raise,
  toStr,
  truthy,
  type Args,
  type Gen,
  type PyClass,
  type PyModule,
  type PyObject,
  type Value,
} from './values';

/**
 * The micro:bit's `microbit` module (#279), as its MicroPython has it, on the
 * micro:bit-style board:
 *
 * - `display`: `show(image | text | number, delay=400, wait=True, loop=False,
 *   clear=False)`, `scroll(text, delay=150, wait=True, loop=False)`,
 *   `set_pixel`, `get_pixel`, `clear`, `on`, `off`, `is_on`. The 25 LEDs are
 *   the board's internal Pins 100–124 (`MICROBIT_LED_FIRST`): brightness 9 is
 *   HIGH, 0 LOW, between them PWM. Text uses a 5 × 5 font.
 * - `Image`: from a string (`'09090:99999:…'`), blank, or a constant
 *   (`Image.HEART` …); `width`, `height`, `get_pixel`, `set_pixel`, `fill`,
 *   `invert`, `copy`, `shift_left/right/up/down`.
 * - `button_a`, `button_b`: `is_pressed`, `was_pressed`, `get_presses`, on
 *   P5 and P11 (LOW when pressed; the board's own pull-ups).
 * - `accelerometer`: `get_x/y/z`, `get_values`, `current_gesture`,
 *   `is_gesture`, `was_gesture`, from the board's tilt and shake Stimuli
 *   (milli-g); `compass`: `heading`, `calibrate`, `is_calibrated`, from its
 *   compass Stimulus.
 * - `pin0`–`pin20`: `read_digital`, `write_digital`, `read_analog`,
 *   `write_analog`, `set_analog_period`, `is_touched`, `set_pull`.
 * - `sleep(ms)`, `running_time()`, `temperature()`.
 */

export const MICROBIT_LED_PIN = 100;

/** The 5 × 5 font: each glyph five rows, each row five bits with the leftmost highest. */
const FONT: Readonly<Record<string, readonly number[]>> = {
  ' ': [0, 0, 0, 0, 0],
  '!': [4, 4, 4, 0, 4],
  '"': [10, 10, 0, 0, 0],
  '#': [10, 31, 10, 31, 10],
  $: [15, 20, 14, 5, 30],
  '%': [25, 18, 4, 9, 19],
  '&': [12, 18, 12, 18, 13],
  "'": [4, 4, 0, 0, 0],
  '(': [2, 4, 4, 4, 2],
  ')': [8, 4, 4, 4, 8],
  '*': [0, 10, 4, 10, 0],
  '+': [0, 4, 14, 4, 0],
  ',': [0, 0, 0, 4, 8],
  '-': [0, 0, 14, 0, 0],
  '.': [0, 0, 0, 0, 4],
  '/': [1, 2, 4, 8, 16],
  '0': [14, 19, 21, 25, 14],
  '1': [4, 12, 4, 4, 14],
  '2': [30, 1, 14, 16, 31],
  '3': [30, 1, 14, 1, 30],
  '4': [18, 18, 31, 2, 2],
  '5': [31, 16, 30, 1, 30],
  '6': [14, 16, 30, 17, 14],
  '7': [31, 1, 2, 4, 8],
  '8': [14, 17, 14, 17, 14],
  '9': [14, 17, 15, 1, 14],
  ':': [0, 4, 0, 4, 0],
  ';': [0, 4, 0, 4, 8],
  '<': [2, 4, 8, 4, 2],
  '=': [0, 14, 0, 14, 0],
  '>': [8, 4, 2, 4, 8],
  '?': [14, 1, 6, 0, 4],
  '@': [14, 17, 23, 16, 14],
  A: [14, 17, 31, 17, 17],
  B: [30, 17, 30, 17, 30],
  C: [15, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 30],
  E: [31, 16, 30, 16, 31],
  F: [31, 16, 30, 16, 16],
  G: [15, 16, 19, 17, 15],
  H: [17, 17, 31, 17, 17],
  I: [14, 4, 4, 4, 14],
  J: [7, 2, 2, 18, 12],
  K: [18, 20, 24, 20, 18],
  L: [16, 16, 16, 16, 31],
  M: [17, 27, 21, 17, 17],
  N: [17, 25, 21, 19, 17],
  O: [14, 17, 17, 17, 14],
  P: [30, 17, 30, 16, 16],
  Q: [14, 17, 17, 18, 13],
  R: [30, 17, 30, 18, 17],
  S: [15, 16, 14, 1, 30],
  T: [31, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 14],
  V: [17, 17, 17, 10, 4],
  W: [17, 17, 21, 27, 17],
  X: [17, 10, 4, 10, 17],
  Y: [17, 10, 4, 4, 4],
  Z: [31, 2, 4, 8, 31],
  '[': [14, 8, 8, 8, 14],
  '\\': [16, 8, 4, 2, 1],
  ']': [14, 2, 2, 2, 14],
  '^': [4, 10, 0, 0, 0],
  _: [0, 0, 0, 0, 31],
  '`': [8, 4, 0, 0, 0],
  a: [0, 14, 18, 18, 15],
  b: [16, 16, 30, 17, 30],
  c: [0, 15, 16, 16, 15],
  d: [1, 1, 15, 17, 15],
  e: [14, 17, 31, 16, 14],
  f: [6, 8, 28, 8, 8],
  g: [15, 17, 15, 1, 14],
  h: [16, 16, 30, 17, 17],
  i: [4, 0, 4, 4, 4],
  j: [2, 0, 2, 18, 12],
  k: [16, 18, 28, 18, 17],
  l: [8, 8, 8, 8, 6],
  m: [0, 26, 21, 21, 17],
  n: [0, 30, 17, 17, 17],
  o: [0, 14, 17, 17, 14],
  p: [30, 17, 30, 16, 16],
  q: [15, 17, 15, 1, 1],
  r: [0, 22, 24, 16, 16],
  s: [0, 14, 24, 6, 28],
  t: [8, 28, 8, 8, 6],
  u: [0, 17, 17, 17, 15],
  v: [0, 17, 17, 10, 4],
  w: [0, 17, 21, 21, 10],
  x: [0, 18, 12, 12, 18],
  y: [17, 17, 15, 1, 14],
  z: [0, 31, 2, 4, 31],
  '{': [6, 4, 8, 4, 6],
  '|': [4, 4, 4, 4, 4],
  '}': [12, 4, 2, 4, 12],
  '~': [0, 8, 21, 2, 0],
};

/** A glyph as 5 × 5 brightnesses (9 lit), row by row; an unknown character is a `?`. */
export function glyph(ch: string): number[] {
  const rows = FONT[ch] ?? FONT['?']!;
  return rows.flatMap((row) => [16, 8, 4, 2, 1].map((bit) => (row & bit ? 9 : 0)));
}

/** The built-in images, as MicroPython writes them: five rows of brightness 0–9. */
export const IMAGES: Readonly<Record<string, string>> = {
  HEART: '09090:99999:99999:09990:00900',
  HEART_SMALL: '00000:09090:09990:00900:00000',
  HAPPY: '00000:09090:00000:90009:09990',
  SMILE: '00000:00000:00000:90009:09990',
  SAD: '00000:09090:00000:09990:90009',
  CONFUSED: '00000:09090:00000:09090:90909',
  ANGRY: '90009:09090:00000:99999:90909',
  ASLEEP: '00000:99099:00000:09990:00000',
  SURPRISED: '09090:00000:00900:09090:00900',
  SILLY: '90009:00000:99999:00909:00999',
  FABULOUS: '99999:99099:00000:09090:09990',
  MEH: '09090:00000:00090:00900:09000',
  YES: '00000:00009:00090:90900:09000',
  NO: '90009:09090:00900:09090:90009',
  CLOCK12: '00900:00900:00900:00000:00000',
  CLOCK1: '00090:00090:00900:00000:00000',
  CLOCK2: '00000:00099:00900:00000:00000',
  CLOCK3: '00000:00000:00999:00000:00000',
  CLOCK4: '00000:00000:00900:00099:00000',
  CLOCK5: '00000:00000:00900:00090:00090',
  CLOCK6: '00000:00000:00900:00900:00900',
  CLOCK7: '00000:00000:00900:09000:09000',
  CLOCK8: '00000:00000:00900:99000:00000',
  CLOCK9: '00000:00000:99900:00000:00000',
  CLOCK10: '00000:99000:00900:00000:00000',
  CLOCK11: '09000:09000:00900:00000:00000',
  ARROW_N: '00900:09990:90909:00900:00900',
  ARROW_NE: '00999:00099:00909:09000:90000',
  ARROW_E: '00900:00090:99999:00090:00900',
  ARROW_SE: '90000:09000:00909:00099:00999',
  ARROW_S: '00900:00900:90909:09990:00900',
  ARROW_SW: '00009:00090:90900:99000:99900',
  ARROW_W: '00900:09000:99999:09000:00900',
  ARROW_NW: '99900:99000:90900:00090:00009',
  TRIANGLE: '00000:00900:09090:99999:00000',
  TRIANGLE_LEFT: '90000:99000:90900:90090:99999',
  CHESSBOARD: '09090:90909:09090:90909:09090',
  DIAMOND: '00900:09090:90009:09090:00900',
  DIAMOND_SMALL: '00000:00900:09090:00900:00000',
  SQUARE: '99999:90009:90009:90009:99999',
  SQUARE_SMALL: '00000:09990:09090:09990:00000',
  RABBIT: '90900:90900:99990:99090:99990',
  COW: '90009:90009:99999:09990:00900',
  MUSIC_CROTCHET: '00900:00900:00900:99900:99900',
  MUSIC_QUAVER: '00900:00990:00909:99900:99900',
  MUSIC_QUAVERS: '09999:09009:09009:99099:99099',
  PITCHFORK: '90909:90909:99999:00900:00900',
  TSHIRT: '99099:99999:09990:09990:09990',
  ROLLERSKATE: '00099:00099:99999:99999:09090',
  DUCK: '09900:99900:09999:09990:00000',
  HOUSE: '00900:09990:99999:09990:09090',
  TORTOISE: '00000:09990:99999:09090:00000',
  BUTTERFLY: '99099:99999:00900:99999:99099',
  STICKFIGURE: '00900:99999:00900:09090:90009',
  GHOST: '99999:90909:99999:99999:90909',
  SWORD: '00900:00900:00900:09990:00900',
  GIRAFFE: '99000:09000:09000:09990:09090',
  SKULL: '09990:90909:99999:09990:09990',
  UMBRELLA: '09990:99999:00900:90900:09900',
  SNAKE: '99000:99099:09090:09990:00000',
  SCISSORS: '99009:99090:00900:99090:99009',
  TARGET: '00900:09990:99099:09990:00900',
  PACMAN: '09999:99090:99900:99990:09999',
};

/** An image's pixels from a MicroPython image string (rows split by `:` or new lines). */
export function parseImage(text: string): { width: number; height: number; pixels: number[] } {
  const rows = text.split(/[:\n]/).filter((r, i, all) => r !== '' || i < all.length - 1);
  const width = Math.max(0, ...rows.map((r) => r.length));
  const pixels: number[] = [];
  for (const row of rows)
    for (let x = 0; x < width; x++) {
      const d = row[x];
      if (d !== undefined && !/[0-9]/.test(d))
        raise('ValueError', 'unexpected character in Image definition', 'pyValue', {
          name: 'Image',
        });
      pixels.push(d === undefined ? 0 : Number(d));
    }
  return { width, height: rows.length, pixels };
}

/** Gestures from the accelerometer, as the micro:bit names them. */
const GESTURES = ['up', 'down', 'left', 'right', 'face up', 'face down', 'shake'] as const;

export function microbitModule(host: PythonHost, board: PythonBoard, rt: Runtime): PyModule {
  // ---- Image ---------------------------------------------------------------

  const imageState = (self: PyObject) =>
    self.state as { width: number; height: number; pixels: number[] };
  const brightness = (v: Value, name: string): number => {
    const b = Number(asInt(v, name));
    if (!(b >= 0 && b <= 9)) raise('ValueError', 'brightness out of bounds', 'pyValue', { name });
    return b;
  };
  const xy = (self: PyObject, a: Args, name: string): number => {
    const s = imageState(self);
    const x = Number(asInt(a.args[0]!, name));
    const y = Number(asInt(a.args[1]!, name));
    if (!(x >= 0 && x < s.width && y >= 0 && y < s.height))
      raise('ValueError', 'index out of bounds', 'pyValue', { name });
    return y * s.width + x;
  };
  const shifted = (self: PyObject, dx: number, dy: number): Value => {
    const s = imageState(self);
    const pixels = s.pixels.map((_, i) => {
      const x = (i % s.width) + dx;
      const y = Math.floor(i / s.width) + dy;
      return x >= 0 && x < s.width && y >= 0 && y < s.height ? s.pixels[y * s.width + x]! : 0;
    });
    return makeImage(s.width, s.height, pixels);
  };
  const Image: PyClass = defineClass(
    'Image',
    (a, cls) => {
      const first = a.args[0];
      if (typeof first === 'string') return object(cls, parseImage(first));
      const width = first === undefined ? 5 : Number(asInt(first, 'Image'));
      const height = a.args[1] === undefined ? width : Number(asInt(a.args[1], 'Image'));
      if (!(width >= 0 && height >= 0))
        raise('ValueError', 'image size must be positive', 'pyValue', { name: 'Image' });
      const buffer = a.args[2];
      const pixels =
        buffer === undefined
          ? Array.from({ length: width * height }, () => 0)
          : [...iterate(buffer)].map((v) => brightness(v, 'Image'));
      return object(cls, { width, height, pixels });
    },
    {
      width: (self) => BigInt(imageState(self).width),
      height: (self) => BigInt(imageState(self).height),
      get_pixel: (self, a) => {
        arity('get_pixel', a, 2);
        return BigInt(imageState(self).pixels[xy(self, a, 'get_pixel')]!);
      },
      set_pixel: (self, a) => {
        arity('set_pixel', a, 3);
        if (self.state.readOnly)
          raise('TypeError', 'image cannot be modified (try copying first)', 'pyType', {
            operation: 'set_pixel',
          });
        imageState(self).pixels[xy(self, a, 'set_pixel')] = brightness(a.args[2]!, 'set_pixel');
        return null;
      },
      fill: (self, a) => {
        if (self.state.readOnly)
          raise('TypeError', 'image cannot be modified (try copying first)', 'pyType', {
            operation: 'fill',
          });
        const b = brightness(arity('fill', a, 1)[0]!, 'fill');
        imageState(self).pixels.fill(b);
        return null;
      },
      invert: (self) => {
        const s = imageState(self);
        return makeImage(
          s.width,
          s.height,
          s.pixels.map((p) => 9 - p),
        );
      },
      copy: (self) => {
        const s = imageState(self);
        return makeImage(s.width, s.height, [...s.pixels]);
      },
      shift_left: (self, a) =>
        shifted(self, Number(asInt(arity('shift_left', a, 1)[0]!, 'shift_left')), 0),
      shift_right: (self, a) =>
        shifted(self, -Number(asInt(arity('shift_right', a, 1)[0]!, 'shift_right')), 0),
      shift_up: (self, a) =>
        shifted(self, 0, Number(asInt(arity('shift_up', a, 1)[0]!, 'shift_up'))),
      shift_down: (self, a) =>
        shifted(self, 0, -Number(asInt(arity('shift_down', a, 1)[0]!, 'shift_down'))),
    },
    {
      repr: (self) => {
        const s = imageState(self);
        const rows: string[] = [];
        for (let y = 0; y < s.height; y++)
          rows.push(s.pixels.slice(y * s.width, (y + 1) * s.width).join(''));
        return `Image('${rows.join(':')}:')`;
      },
    },
  );
  function makeImage(width: number, height: number, pixels: number[], readOnly = false): Value {
    return object(Image, { width, height, pixels, ...(readOnly && { readOnly }) });
  }
  const constants = Object.fromEntries(
    Object.entries(IMAGES).map(([name, text]) => {
      const { width, height, pixels } = parseImage(text);
      return [name, makeImage(width, height, pixels, true)];
    }),
  );
  const list = (names: readonly string[]): Value => ({
    kind: 'list',
    items: names.map((n) => constants[n]!),
  });
  for (const [name, value] of Object.entries(constants))
    (Image.attrs as Map<string, Value>).set(name, value);
  (Image.attrs as Map<string, Value>).set(
    'ALL_CLOCKS',
    list(Array.from({ length: 12 }, (_, i) => `CLOCK${i === 0 ? 12 : i}`)),
  );
  (Image.attrs as Map<string, Value>).set(
    'ALL_ARROWS',
    list([
      'ARROW_N',
      'ARROW_NE',
      'ARROW_E',
      'ARROW_SE',
      'ARROW_S',
      'ARROW_SW',
      'ARROW_W',
      'ARROW_NW',
    ]),
  );

  const isImage = (v: Value | undefined): v is PyObject =>
    v !== null && typeof v === 'object' && v.kind === 'object' && v.cls === Image;

  // ---- display ---------------------------------------------------------------

  /** What each LED shows now (0–9), and whether the display is on. */
  const shown = Array.from({ length: 25 }, () => -1);
  let displayOn = true;
  /** A background animation (wait=False): bumping this stops it. */
  let animation = 0;

  const light = (index: number, b: number) => {
    const level = displayOn ? b : 0;
    if (shown[index] === level) return;
    shown[index] = level;
    const pin = MICROBIT_LED_PIN + index;
    const time = rt.now();
    if (level <= 0) host.digitalWrite(pin, false, time);
    else if (level >= 9 || !host.pwm) host.digitalWrite(pin, true, time);
    else host.pwm(pin, level / 9, 500, time);
  };
  const leds = Array.from({ length: 25 }, () => 0);
  const paint = (pixels: readonly number[]) => {
    for (let i = 0; i < 25; i++) {
      leds[i] = pixels[i] ?? 0;
      light(i, leds[i]!);
    }
  };
  const started = new Set<number>();
  const start = () => {
    if (started.size > 0) return;
    for (let i = 0; i < 25; i++) {
      host.pinMode(MICROBIT_LED_PIN + i, 'output', rt.now());
      started.add(i);
    }
  };
  /** The top-left 5 × 5 of an image. */
  const frameOf = (image: PyObject): number[] => {
    const s = imageState(image);
    return Array.from({ length: 25 }, (_, i) => {
      const x = i % 5;
      const y = Math.floor(i / 5);
      return x < s.width && y < s.height ? s.pixels[y * s.width + x]! : 0;
    });
  };

  /** Each column of text scrolling past, one frame per step, as 5 × 5 frames. */
  const scrollFrames = (text: string): number[][] => {
    const columns: number[][] = [[], [], [], [], []].map(() => []);
    const pad = (n: number) => {
      for (let i = 0; i < n; i++) for (const row of columns) row.push(0);
    };
    pad(5);
    for (const ch of text) {
      const g = glyph(ch);
      for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) columns[y]!.push(g[y * 5 + x]!);
      pad(1);
    }
    pad(4);
    const width = columns[0]!.length;
    const frames: number[][] = [];
    for (let at = 0; at + 5 <= width; at++)
      frames.push(Array.from({ length: 25 }, (_, i) => columns[Math.floor(i / 5)]![at + (i % 5)]!));
    return frames;
  };

  /** Shows frames `delay` s apart: blocking, or in the background with `host.at`. */
  function* play(
    frames: readonly number[][],
    delay: number,
    options: { wait: boolean; loop: boolean; clear: boolean },
  ): Gen<Value> {
    start();
    const id = ++animation;
    if (frames.length === 0) return null;
    if (options.wait && !options.loop) {
      for (const frame of frames) {
        if (id !== animation) return null;
        paint(frame);
        yield* rt.sleep(delay);
      }
      if (options.clear) paint([]);
      return null;
    }
    // In the background (or a loop, which never returns when it waits).
    let i = 0;
    const step = (time: number) => {
      if (id !== animation) return;
      if (i >= frames.length) {
        if (!options.loop) {
          if (options.clear) paint([]);
          return;
        }
        i = 0;
      }
      paint(frames[i++]!);
      host.at?.(time + delay, step);
    };
    step(rt.now());
    if (options.wait) for (;;) yield* rt.sleep(3600);
    return null;
  }

  const playOptions = (a: Args) => ({
    wait: truthy(a.keywords.get('wait') ?? true),
    loop: truthy(a.keywords.get('loop') ?? false),
    clear: truthy(a.keywords.get('clear') ?? false),
  });
  const delayOf = (a: Args, fallback: number) =>
    asNumber(arg(a, 1, 'delay') ?? fallback, 'delay') / 1000;

  const display = module('display', {
    show: fn('show', (a) => {
      const v = arg(a, 0, 'image');
      if (v === undefined)
        return raise('TypeError', 'show needs something to show', 'pyType', { operation: 'show' });
      const options = playOptions(a);
      const delay = delayOf(a, 400);
      if (isImage(v)) {
        start();
        animation++;
        paint(frameOf(v));
        return null;
      }
      if (typeof v === 'string' || typeof v === 'bigint' || typeof v === 'number') {
        const text = toStr(v);
        // One character stays on; several are shown one after another.
        if (text.length === 1) {
          start();
          animation++;
          paint(glyph(text));
          return null;
        }
        return play([...text].map(glyph), delay, options);
      }
      // A list of images (an animation).
      const frames = [...iterate(v)].map((item) =>
        isImage(item) ? frameOf(item) : glyph(toStr(item).slice(0, 1)),
      );
      return play(frames, delay, options);
    }),
    scroll: fn('scroll', (a) => {
      const v = arg(a, 0, 'text');
      if (v === undefined)
        return raise('TypeError', 'scroll needs text', 'pyType', { operation: 'scroll' });
      return play(scrollFrames(toStr(v)), delayOf(a, 150), playOptions(a));
    }),
    clear: fn('clear', () => {
      start();
      animation++;
      paint([]);
      return null;
    }),
    set_pixel: fn('set_pixel', (a) => {
      const [x, y, b] = arity('set_pixel', a, 3);
      const i = pixelIndex(x!, y!, 'set_pixel');
      start();
      leds[i] = brightness(b!, 'set_pixel');
      light(i, leds[i]!);
      return null;
    }),
    get_pixel: fn('get_pixel', (a) => {
      const [x, y] = arity('get_pixel', a, 2);
      return BigInt(leds[pixelIndex(x!, y!, 'get_pixel')]!);
    }),
    on: fn('on', () => {
      displayOn = true;
      start();
      leds.forEach((b, i) => light(i, b));
      return null;
    }),
    off: fn('off', () => {
      displayOn = false;
      start();
      leds.forEach((_, i) => light(i, 0));
      return null;
    }),
    is_on: fn('is_on', () => displayOn),
  });
  function pixelIndex(x: Value, y: Value, name: string): number {
    const col = Number(asInt(x, name));
    const row = Number(asInt(y, name));
    if (!(col >= 0 && col < 5 && row >= 0 && row < 5))
      raise('ValueError', 'index out of bounds', 'pyValue', { name });
    return row * 5 + col;
  }

  // ---- buttons ---------------------------------------------------------------

  const button = (name: string, pin: number): Value => {
    let presses = 0;
    let watching = false;
    const watch = () => {
      if (watching) return;
      watching = true;
      host.pinMode(pin, 'input', rt.now());
      host.watchPin?.(pin, (high) => {
        if (!high) presses += 1;
      });
    };
    // Watch from import, so presses before the first call count.
    watch();
    const Button = defineClass(
      'MicroBitButton',
      () => null,
      {
        is_pressed: function* () {
          yield* rt.settle();
          return !host.digitalRead(pin, rt.now());
        },
        was_pressed: () => {
          const was = presses > 0;
          presses = 0;
          return was;
        },
        get_presses: () => {
          const n = presses;
          presses = 0;
          return BigInt(n);
        },
      },
      { repr: () => name },
    );
    return object(Button, {});
  };

  // ---- accelerometer and compass ---------------------------------------------

  const stimulusNumber = (name: string, fallback: number) => {
    const v = host.stimulus?.(name);
    return typeof v === 'number' ? v : fallback;
  };
  const shaking = () => host.stimulus?.('shake') === true;
  /** The acceleration in milli-g on each axis: gravity by the tilts, plus a shake. */
  const acceleration = (): [number, number, number] => {
    const tx = (stimulusNumber('tiltX', 0) * Math.PI) / 180;
    const ty = (stimulusNumber('tiltY', 0) * Math.PI) / 180;
    let x = Math.round(1024 * Math.sin(tx));
    const y = Math.round(1024 * Math.sin(ty));
    const z = Math.round(-1024 * Math.cos(tx) * Math.cos(ty));
    // A shake swings x hard back and forth, about 5 times a second.
    if (shaking()) x += Math.round(1800 * Math.sin(rt.now() * 2 * Math.PI * 5));
    return [x, y, z];
  };
  const gesture = (): string => {
    if (shaking()) return 'shake';
    const [x, y, z] = acceleration();
    if (y < -600) return 'up';
    if (y > 600) return 'down';
    if (x < -600) return 'left';
    if (x > 600) return 'right';
    return z > 0 ? 'face down' : 'face up';
  };
  const seen = new Set<string>();
  const note = (): string => {
    const g = gesture();
    seen.add(g);
    return g;
  };
  const gestureName = (v: Value | undefined, name: string): string => {
    const g = toStr(v ?? '');
    if (!(GESTURES as readonly string[]).includes(g))
      raise('ValueError', 'invalid gesture', 'pyValue', { name });
    return g;
  };
  const accelerometer = module('accelerometer', {
    get_x: fn('get_x', () => BigInt(acceleration()[0])),
    get_y: fn('get_y', () => BigInt(acceleration()[1])),
    get_z: fn('get_z', () => BigInt(acceleration()[2])),
    get_values: fn('get_values', () => ({
      kind: 'tuple',
      items: acceleration().map((n) => BigInt(n)),
    })),
    get_strength: fn('get_strength', () => BigInt(Math.round(Math.hypot(...acceleration())))),
    current_gesture: fn('current_gesture', () => note()),
    is_gesture: fn(
      'is_gesture',
      (a) => note() === gestureName(arity('is_gesture', a, 1)[0], 'is_gesture'),
    ),
    was_gesture: fn('was_gesture', (a) => {
      const g = gestureName(arity('was_gesture', a, 1)[0], 'was_gesture');
      note();
      const was = seen.has(g);
      seen.delete(g);
      return was;
    }),
    get_gestures: fn('get_gestures', () => {
      note();
      const items = [...seen];
      seen.clear();
      return { kind: 'tuple', items };
    }),
  });
  const heading = () => ((Math.round(stimulusNumber('compass', 0)) % 360) + 360) % 360;
  const compass = module('compass', {
    heading: fn('heading', () => BigInt(heading())),
    calibrate: fn('calibrate', () => null),
    is_calibrated: fn('is_calibrated', () => true),
    clear_calibration: fn('clear_calibration', () => null),
    // The Earth's field, about 50 µT, pointing north (in nT).
    get_x: fn('get_x', () => BigInt(Math.round(50_000 * Math.sin((-heading() * Math.PI) / 180)))),
    get_y: fn('get_y', () => BigInt(Math.round(50_000 * Math.cos((heading() * Math.PI) / 180)))),
    get_z: fn('get_z', () => 0n),
    get_field_strength: fn('get_field_strength', () => 50_000n),
  });

  // ---- pins ------------------------------------------------------------------

  const NO_PULL = 0n;
  const PULL_UP = 1n;
  const PULL_DOWN = 2n;
  const pinObject = (n: number): Value => {
    let mode: 'none' | 'in' | 'out' = 'none';
    let pull = PULL_DOWN;
    let period = 0.02;
    const input = () => {
      if (mode === 'in') return;
      mode = 'in';
      host.pinMode(n, pull === PULL_UP ? 'inputPullup' : 'input', rt.now());
    };
    const Pin = defineClass(
      'MicroBitPin',
      () => null,
      {
        read_digital: function* () {
          input();
          yield* rt.settle();
          return host.digitalRead(n, rt.now()) ? 1n : 0n;
        },
        write_digital: (_self, a) => {
          const v = truthy(arity('write_digital', a, 1)[0]!);
          if (mode !== 'out') host.pinMode(n, 'output', rt.now());
          mode = 'out';
          host.digitalWrite(n, v, rt.now());
          return null;
        },
        read_analog: function* () {
          if (!board.analog(n))
            raise('ValueError', `pin ${n} has no ADC`, 'pin', { pin: n, function: 'read_analog' });
          input();
          yield* rt.settle();
          return BigInt(host.analogRead(n, rt.now()));
        },
        write_analog: (_self, a) => {
          const v = Number(asInt(arity('write_analog', a, 1)[0]!, 'write_analog'));
          if (!(v >= 0 && v <= 1023))
            raise('ValueError', 'value must be between 0 and 1023', 'pyValue', {
              name: 'write_analog',
            });
          mode = 'out';
          if (host.pwm) host.pwm(n, v / 1023, 1 / period, rt.now());
          else host.analogWrite(n, Math.round(v / 4), rt.now());
          return null;
        },
        set_analog_period: (_self, a) => {
          period = Number(asInt(arity('set_analog_period', a, 1)[0]!, 'set_analog_period')) / 1000;
          return null;
        },
        set_analog_period_microseconds: (_self, a) => {
          period =
            Number(asInt(arity('set_analog_period_microseconds', a, 1)[0]!, 'set_analog_period')) /
            1e6;
          return null;
        },
        set_pull: (_self, a) => {
          pull = asInt(arity('set_pull', a, 1)[0]!, 'set_pull');
          mode = 'none';
          input();
          return null;
        },
        get_pull: () => pull,
        is_touched: function* () {
          // Touched: a finger (or a Wire) joins the pin to GND against a weak pull-up.
          host.pinMode(n, 'inputPullup', rt.now());
          mode = 'none';
          yield* rt.settle();
          return !host.digitalRead(n, rt.now());
        },
      },
      { attrs: { NO_PULL, PULL_UP, PULL_DOWN }, repr: () => `MicroBitPin(${n})` },
    );
    return object(Pin, {});
  };
  const pins = Object.fromEntries(
    Array.from({ length: 21 }, (_, n) => n)
      .filter((n) => board.digital(n))
      .map((n) => [`pin${n}`, pinObject(n)]),
  );

  return module('microbit', {
    display,
    Image,
    button_a: button('button_a', 5),
    button_b: button('button_b', 11),
    accelerometer,
    compass,
    ...pins,
    sleep: fn('sleep', (a) => sleepMs(arity('sleep', a, 1)[0]!)),
    running_time: fn('running_time', () => BigInt(Math.floor(rt.now() * 1000))),
    temperature: fn('temperature', () => BigInt(Math.round(stimulusNumber('temperature', 21)))),
  });

  function* sleepMs(v: Value): Gen<Value> {
    yield* rt.sleep(asNumber(v, 'sleep') / 1000);
    return null;
  }
}
