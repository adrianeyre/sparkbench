import { listIndex, type Runtime } from './interpreter';
import {
  arg,
  checkOutput,
  checkPin,
  defineClass,
  module,
  object,
  pinNumber,
  type PythonBoard,
  type PythonHost,
} from './modules';
import { arity, asInt } from './operations';
import { raise, type PyModule, type PyObject, type Value } from './values';

/**
 * MicroPython's `neopixel` module (#226): `NeoPixel(Pin(48), 8)` holds a
 * colour for each addressable LED; `np[i] = (r, g, b)`, `fill`, then `write`
 * sends them down the data line in the strip's order (GRB).
 *
 * `write` hands the bytes to the board's `neopixelWrite` hook, which sends
 * them down the Pin's addressable-LED line (#233), as C's Adafruit_NeoPixel
 * does, and lights the ESP32-S3-style board's own RGB LED.
 */

/** Where red, green, blue (and white) go in each pixel's bytes: GRB(W), as WS2812 LEDs take them. */
const ORDER = [1, 0, 2, 3] as const;

function colour(v: Value, bpp: number, name: string): number[] {
  if (v === null || typeof v !== 'object' || (v.kind !== 'tuple' && v.kind !== 'list'))
    return raise('TypeError', `${name} needs a colour like (255, 0, 0)`, 'pyType', {
      operation: name,
    });
  if (v.items.length !== bpp)
    raise('ValueError', `a colour needs ${bpp} values`, 'pyValue', { name });
  return v.items.map((c) => {
    const n = Number(asInt(c, name));
    if (!(n >= 0 && n <= 255))
      raise('ValueError', 'colour values must be 0–255', 'pyValue', { name });
    return n;
  });
}

const tuple = (items: readonly number[]): Value => ({
  kind: 'tuple',
  items: items.map((n) => BigInt(n)),
});

export function neopixelModule(host: PythonHost, board: PythonBoard, rt: Runtime): PyModule {
  const pixels = (self: PyObject) => self.state.pixels as number[][];
  const NeoPixel = defineClass(
    'NeoPixel',
    (a, cls) => {
      const pin = checkOutput(
        checkPin(pinNumber(arg(a, 0, 'pin'), board, 'NeoPixel'), board, 'NeoPixel'),
        board,
        'NeoPixel',
      );
      const n = Number(asInt(arg(a, 1, 'n') ?? -1n, 'NeoPixel'));
      if (!(n > 0))
        raise('ValueError', 'NeoPixel needs a number of LEDs', 'pyValue', { name: 'n' });
      const bpp = Number(asInt(arg(a, 2, 'bpp') ?? 3n, 'NeoPixel'));
      if (bpp !== 3 && bpp !== 4)
        raise('ValueError', 'bpp must be 3 or 4', 'pyValue', { name: 'bpp' });
      host.pinMode(pin, 'output', rt.now());
      const blank = () => Array.from({ length: bpp }, () => 0);
      return object(cls, { pin, n, bpp, pixels: Array.from({ length: n }, blank) });
    },
    {
      fill: (self, a) => {
        const c = colour(arity('fill', a, 1)[0]!, self.state.bpp as number, 'fill');
        for (const p of pixels(self)) p.splice(0, p.length, ...c);
        return null;
      },
      write: (self) => {
        const bpp = self.state.bpp as number;
        const data: number[] = [];
        for (const p of pixels(self)) {
          const bytes = Array.from({ length: bpp }, () => 0);
          for (let i = 0; i < bpp; i++) bytes[ORDER[i]!] = p[i]!;
          data.push(...bytes);
        }
        host.neopixelWrite?.(self.state.pin as number, data, rt.now(), bpp);
        return null;
      },
    },
    {
      attrs: { ORDER: tuple(ORDER) },
      properties: {
        n: { get: (self) => BigInt(self.state.n as number) },
        bpp: { get: (self) => BigInt(self.state.bpp as number) },
      },
      items: {
        get: (self, index) => tuple(pixels(self)[listIndex(index, self.state.n as number)]!),
        set: (self, index, value) => {
          const i = listIndex(index, self.state.n as number);
          pixels(self)[i] = colour(value, self.state.bpp as number, 'NeoPixel');
        },
        length: (self) => self.state.n as number,
        values: (self) => pixels(self).map(tuple),
      },
      repr: (self) => `NeoPixel(Pin(${self.state.pin as number}), ${self.state.n as number})`,
    },
  );
  return module('neopixel', { NeoPixel });
}
