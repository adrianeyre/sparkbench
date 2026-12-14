import { listIndex, type Runtime } from './interpreter';
import { arg, defineClass, module, object, type PythonHost, type SpiBus } from './modules';
import { arity, asInt, asNumber } from './operations';
import { raise, truthy, type PyModule, type PyObject, type Value } from './values';

/**
 * `micropython_dotstar` (#284): the MicroPython driver for APA102 ("DotStar")
 * LEDs on a `machine.SPI` bus. `DotStar(spi, n, brightness=1.0,
 * auto_write=True)` holds a colour for each LED; `dots[i] = (r, g, b)`,
 * `fill`, then `show()` clocks the frames out on the bus: 32 zero bits, each
 * LED's 111 + 5-bit brightness and its blue, green and red, then an end
 * frame of ones, as the real strip takes them.
 */

function colour(v: Value, name: string): number[] {
  if (v === null || typeof v !== 'object' || (v.kind !== 'tuple' && v.kind !== 'list'))
    return raise('TypeError', `${name} needs a colour like (255, 0, 0)`, 'pyType', {
      operation: name,
    });
  if (v.items.length < 3 || v.items.length > 4)
    raise('ValueError', 'a colour needs 3 values', 'pyValue', { name });
  return v.items.slice(0, 3).map((c) => {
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

/** The bytes one `show()` sends for these colours at this brightness (0–1). */
export function dotstarBytes(pixels: readonly (readonly number[])[], brightness: number): number[] {
  const level = Math.max(0, Math.min(31, Math.round(brightness * 31)));
  const out = [0, 0, 0, 0];
  for (const [r, g, b] of pixels) out.push(0xe0 | level, b ?? 0, g ?? 0, r ?? 0);
  for (let i = 0; i < 4 + Math.ceil(pixels.length / 16); i++) out.push(0xff);
  return out;
}

export function dotstarModule(host: PythonHost, rt: Runtime): PyModule {
  const pixels = (self: PyObject) => self.state.pixels as number[][];
  const show = (self: PyObject) => {
    host.spiTransfer?.(
      self.state.bus as SpiBus,
      dotstarBytes(pixels(self), self.state.brightness as number),
      rt.now(),
    );
  };
  const written = (self: PyObject) => {
    if (self.state.autoWrite === true) show(self);
  };
  const DotStar = defineClass(
    'DotStar',
    (a, cls) => {
      const spi = arg(a, 0, 'spi');
      if (
        spi === null ||
        spi === undefined ||
        typeof spi !== 'object' ||
        spi.kind !== 'object' ||
        typeof spi.state.bus !== 'object'
      )
        return raise('TypeError', 'DotStar needs a machine.SPI', 'pyType', {
          operation: 'DotStar',
        });
      const n = Number(asInt(arg(a, 1, 'n') ?? -1n, 'DotStar'));
      if (!(n > 0)) raise('ValueError', 'DotStar needs a number of LEDs', 'pyValue', { name: 'n' });
      const b = arg(a, 2, 'brightness');
      const autoWrite = arg(a, 3, 'auto_write');
      return object(cls, {
        bus: spi.state.bus,
        n,
        pixels: Array.from({ length: n }, () => [0, 0, 0]),
        brightness: b === undefined ? 1 : Math.max(0, Math.min(1, asNumber(b, 'DotStar'))),
        autoWrite: autoWrite === undefined ? true : truthy(autoWrite),
      });
    },
    {
      fill: (self, a) => {
        const c = colour(arity('fill', a, 1)[0]!, 'fill');
        for (const p of pixels(self)) p.splice(0, 3, ...c);
        written(self);
        return null;
      },
      show: (self) => {
        show(self);
        return null;
      },
      deinit: (self) => {
        for (const p of pixels(self)) p.fill(0);
        show(self);
        return null;
      },
    },
    {
      properties: {
        n: { get: (self) => BigInt(self.state.n as number) },
        brightness: {
          get: (self) => self.state.brightness as number,
          set: (self, v) => {
            self.state.brightness = Math.max(0, Math.min(1, asNumber(v, 'brightness')));
            written(self);
            return null;
          },
        },
        auto_write: {
          get: (self) => self.state.autoWrite === true,
          set: (self, v) => {
            self.state.autoWrite = truthy(v);
            return null;
          },
        },
      },
      items: {
        get: (self, index) => tuple(pixels(self)[listIndex(index, self.state.n as number)]!),
        set: (self, index, value) => {
          const i = listIndex(index, self.state.n as number);
          pixels(self)[i] = colour(value, 'DotStar');
          written(self);
        },
        length: (self) => self.state.n as number,
        values: (self) => pixels(self).map(tuple),
      },
      repr: (self) => `DotStar(${self.state.n as number})`,
    },
  );
  return module('micropython_dotstar', { DotStar });
}
