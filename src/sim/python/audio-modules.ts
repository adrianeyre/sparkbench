import { hostArray, type HostArg } from '../mcu/machine';
import type { Runtime } from './interpreter';
import { spiBusPins } from './display-modules';
import {
  arg,
  checkPin,
  defineClass,
  module,
  object,
  osError,
  pinNumber,
  type Objects,
  type PythonBoard,
  type PythonHost,
} from './modules';
import { asInt, asNumber, toBytes } from './operations';
import { raise, truthy, type Gen, type PyClass, type PyModule, type Value } from './values';

/**
 * The audio modules' MicroPython drivers (#287):
 *
 * - **`machine.I2S`**, as MicroPython has it: `I2S(0, sck=Pin(26),
 *   ws=Pin(25), sd=Pin(22), mode=I2S.TX, bits=16, format=I2S.MONO,
 *   rate=8000, ibuf=20000)`, `write(buf)` (little-endian samples; it waits
 *   while the buffer is full, as the real one blocks), `readinto(buf)` and
 *   `deinit()`. It goes through the same I2S library as C's `ESP_I2S`
 *   (`audio-module-libraries.ts`) and the board's I2S host (ADR-0100).
 * - **`vs1053_syn`**: Peter Hinch's synchronous VS1053 driver, `VS1053(spi,
 *   reset, dreq, xdcs, xcs, sdcs=None, mp=None)`, `volume(left, right,
 *   powerdown=False)` in dB (0 loudest, −63.5 quietest), `play(s)` (a file
 *   on the card, by name: it returns when the track ends), `sine_test(
 *   seconds=10)`, `cancel()`, `reset()`, `version()`, `decode_time()`,
 *   `mode()`, `mode_set(bits)` and `mode_clear(bits)`. The real driver's
 *   `play` takes an open file; here it takes the file's name, as there is
 *   no file system on the card to open. It reaches the decoder through the
 *   same Built-in library as C's `Adafruit_VS1053`, on the SPI object's
 *   Pins, so a wiring mistake loses it as in C: a decoder that doesn't
 *   answer raises OSError(19) (ENODEV), as the driver checks its version.
 */

export const AUDIO_MODULES = ['vs1053_syn'] as const;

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

const int = (v: Value | undefined, fallback: number, name: string) =>
  v === undefined || v === null ? fallback : Number(asInt(v, name));

// ---- machine.I2S ---------------------------------------------------------------------------

/** `machine.I2S`, added to the `machine` module. */
export function machineI2s(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): PyClass {
  const RX = 0n;
  const TX = 1n;
  const MONO = 0n;
  const STEREO = 1n;
  const pinOf = (v: Value | undefined, name: string) =>
    v === undefined || v === null ? -1 : checkPin(pinNumber(v, board, 'I2S'), board, name);

  return defineClass(
    'I2S',
    function* (a, cls): Gen<Value> {
      const id = int(arg(a, 0, 'id'), 0, 'I2S');
      const sck = pinOf(a.keywords.get('sck'), 'I2S');
      const ws = pinOf(a.keywords.get('ws'), 'I2S');
      const sd = pinOf(a.keywords.get('sd'), 'I2S');
      if (sck < 0 || ws < 0 || sd < 0)
        return raise('TypeError', 'I2S needs sck, ws and sd Pins', 'pyType', {
          operation: 'I2S',
        });
      const mode = a.keywords.get('mode') ?? TX;
      const bits = int(a.keywords.get('bits'), 16, 'I2S');
      const format = a.keywords.get('format') ?? MONO;
      const rate = int(a.keywords.get('rate'), 22_050, 'I2S');
      if (![8, 16, 24, 32].includes(bits))
        return raise('ValueError', 'invalid bits', 'pyValue', { name: 'bits' });
      const self = object(cls, { id: objects.next++, bits, port: id });
      const object_ = self.state.id as number;
      yield* libCall(host, rt, 'I2SClass.new', object_);
      const tx = mode === TX;
      yield* libCall(host, rt, 'I2SClass.setPins', object_, [sck, ws, tx ? sd : -1, tx ? -1 : sd]);
      const ok = yield* libCall(host, rt, 'I2SClass.begin', object_, [
        0,
        rate,
        bits,
        format === STEREO ? 2 : 1,
      ]);
      if (ok !== 1) return raise('ValueError', 'I2S could not start', 'pyValue', { name: 'I2S' });
      return self;
    },
    {
      *write(self, a): Gen<Value> {
        const data = Array.from(toBytes(arg(a, 0, 'buf') ?? null, 'write'), (c) => c.charCodeAt(0));
        const n = yield* libCall(host, rt, 'I2SClass.write', self.state.id as number, [
          hostArray(data),
          data.length,
        ]);
        return BigInt(typeof n === 'number' ? n : 0);
      },
      *readinto(self, a): Gen<Value> {
        const buf = arg(a, 0, 'buf');
        if (buf === null || typeof buf !== 'object' || buf.kind !== 'list')
          return raise('TypeError', 'readinto needs a bytearray', 'pyType', {
            operation: 'readinto',
          });
        const values = buf.items.map(() => 0);
        const n = yield* libCall(host, rt, 'I2SClass.readBytes', self.state.id as number, [
          hostArray(values, (i, v) => {
            buf.items[i] = BigInt(v & 0xff);
          }),
          values.length,
        ]);
        return BigInt(typeof n === 'number' ? n : 0);
      },
      *deinit(self): Gen<Value> {
        yield* libCall(host, rt, 'I2SClass.end', self.state.id as number);
        return null;
      },
    },
    { attrs: { RX, TX, MONO, STEREO } },
  );
}

// ---- vs1053_syn ----------------------------------------------------------------------------

/** The decoder's SCI registers the driver reads. */
const REG = { mode: 0, status: 1 } as const;

function vs1053Module(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): PyModule {
  const pinOf = (v: Value | undefined, name: string) =>
    v === undefined || v === null ? -1 : checkPin(pinNumber(v, board, 'VS1053'), board, name);
  const call = (self: { state: Record<string, unknown> }, m: string, args: HostArg[] = []) =>
    libCall(host, rt, `Adafruit_VS1053_FilePlayer.${m}`, self.state.id as number, args);

  const VS1053 = defineClass(
    'VS1053',
    function* (a, cls): Gen<Value> {
      const [sck, mosi, miso] = spiBusPins(host, rt, arg(a, 0, 'spi'), 'VS1053');
      const reset = pinOf(arg(a, 1, 'reset'), 'VS1053');
      const dreq = pinOf(arg(a, 2, 'dreq'), 'VS1053');
      const xdcs = pinOf(arg(a, 3, 'xdcs'), 'VS1053');
      const xcs = pinOf(arg(a, 4, 'xcs'), 'VS1053');
      const sdcs = pinOf(arg(a, 5, 'sdcs'), 'VS1053');
      const mp = arg(a, 6, 'mp');
      const self = object(cls, {
        id: objects.next++,
        mount: typeof mp === 'string' ? mp : '/fc',
      });
      const id = self.state.id as number;
      yield* libCall(host, rt, 'Adafruit_VS1053_FilePlayer.new', id, [
        reset,
        xcs,
        xdcs,
        dreq,
        sdcs,
      ]);
      yield* libCall(host, rt, 'Adafruit_VS1053_FilePlayer.spiPins', id, [
        sck ?? -1,
        mosi ?? -1,
        miso ?? -1,
      ]);
      // As the driver does: reset, then check the version is 4 (a VS1053).
      if ((yield* call(self, 'begin')) !== 1) osError(19, 'ENODEV');
      return self;
    },
    {
      *volume(self, a): Gen<Value> {
        const step = (v: Value | undefined) =>
          Math.max(0, Math.min(254, Math.round(-asNumber(v ?? 0, 'volume') * 2)));
        const off = truthy(arg(a, 2, 'powerdown') ?? false);
        const left = off ? 255 : step(arg(a, 0, 'left'));
        const right = off ? 255 : step(arg(a, 1, 'right'));
        yield* call(self, 'setVolume', [left, right]);
        return true;
      },
      *play(self, a): Gen<Value> {
        const s = arg(a, 0, 's');
        if (typeof s !== 'string')
          return raise('TypeError', 'play needs a file name on the card', 'pyType', {
            operation: 'play',
          });
        const ok = yield* call(self, 'playFullFile', [s]);
        if (ok !== 1) osError(2, 'ENOENT');
        return null;
      },
      *sine_test(self, a): Gen<Value> {
        const seconds = asNumber(arg(a, 0, 'seconds') ?? 10n, 'sine_test');
        // n = 0x44: 32 kHz × 4 / 128, a 1 kHz tone.
        yield* call(self, 'sineTest', [0x44, Math.round(seconds * 1000)]);
        return null;
      },
      *cancel(self): Gen<Value> {
        yield* call(self, 'stopPlaying');
        return null;
      },
      *reset(self): Gen<Value> {
        yield* call(self, 'reset');
        return null;
      },
      *version(self): Gen<Value> {
        const status = yield* call(self, 'sciRead', [REG.status]);
        return BigInt(((typeof status === 'number' ? status : 0) >> 4) & 0x0f);
      },
      *decode_time(self): Gen<Value> {
        const t = yield* call(self, 'decodeTime');
        return BigInt(typeof t === 'number' ? t : 0);
      },
      *mode(self): Gen<Value> {
        const m = yield* call(self, 'sciRead', [REG.mode]);
        return BigInt(typeof m === 'number' ? m : 0);
      },
      *mode_set(self, a): Gen<Value> {
        const m = yield* call(self, 'sciRead', [REG.mode]);
        const bits = Number(asInt(arg(a, 0, 'bits') ?? 0n, 'mode_set'));
        yield* call(self, 'sciWrite', [REG.mode, (typeof m === 'number' ? m : 0) | bits]);
        return null;
      },
      *mode_clear(self, a): Gen<Value> {
        const m = yield* call(self, 'sciRead', [REG.mode]);
        const bits = Number(asInt(arg(a, 0, 'bits') ?? 0n, 'mode_clear'));
        yield* call(self, 'sciWrite', [REG.mode, (typeof m === 'number' ? m : 0) & ~bits]);
        return null;
      },
    },
  );
  return module('vs1053_syn', { VS1053 });
}

export function audioModules(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): Record<string, () => PyModule> {
  return { vs1053_syn: () => vs1053Module(host, board, rt, objects) };
}
