import type { Runtime } from './interpreter';
import { isEsp32 } from './micropython-esp32';
import {
  arg,
  bytesOf,
  checkPin,
  defineClass,
  object,
  pinNumber,
  type PythonBoard,
  type PythonHost,
  type SpiBus,
} from './modules';
import { arity, asInt } from './operations';
import { raise, type Args, type PyClass, type PyObject, type Value } from './values';

/**
 * `machine.SPI` and `machine.SoftSPI` (#226), as MicroPython has them. Each
 * transfer goes to the board's `spiTransfer` hook, onto the SPI bus (#221,
 * ADR-0082). With nothing answering, every byte read is 0xFF, as from a
 * floating MISO line on a real board.
 */

const MSB = 0n;
const LSB = 1n;

/** The hardware SPI buses: 1 and 2 on the ESP32s (HSPI, VSPI), 0 and 1 on the RP2040. */
const busIds = (board: PythonBoard): readonly number[] => (isEsp32(board) ? [1, 2] : [0, 1]);

const int = (v: Value | undefined, fallback: number, name: string): number =>
  v === undefined || v === null ? fallback : Number(asInt(v, name));

/** The bus settings from `SPI(...)` or `init(...)`, over the ones it had. */
function settings(a: Args, board: PythonBoard, name: string, was?: SpiBus): Omit<SpiBus, 'id'> {
  const pin = (key: string, before: number | undefined) => {
    const v = a.keywords.get(key);
    return v === undefined || v === null
      ? before
      : checkPin(pinNumber(v, board, name), board, name);
  };
  const firstbit = a.keywords.get('firstbit');
  if (firstbit !== undefined && firstbit !== MSB && firstbit !== LSB)
    raise('ValueError', 'firstbit must be MSB or LSB', 'pyValue', { name: 'firstbit' });
  const sck = pin('sck', was?.sck);
  const mosi = pin('mosi', was?.mosi);
  const miso = pin('miso', was?.miso);
  const out: Omit<SpiBus, 'id'> = {
    baudrate: int(a.keywords.get('baudrate'), was?.baudrate ?? 1_000_000, name),
    polarity: int(a.keywords.get('polarity'), was?.polarity ?? 0, name),
    phase: int(a.keywords.get('phase'), was?.phase ?? 0, name),
    bits: int(a.keywords.get('bits'), was?.bits ?? 8, name),
    firstbit: firstbit === undefined ? (was?.firstbit ?? 'msb') : firstbit === LSB ? 'lsb' : 'msb',
    ...(sck !== undefined && { sck }),
    ...(mosi !== undefined && { mosi }),
    ...(miso !== undefined && { miso }),
  };
  if (!(out.baudrate > 0))
    raise('ValueError', 'baudrate must be positive', 'pyValue', { name: 'baudrate' });
  if ((out.polarity !== 0 && out.polarity !== 1) || (out.phase !== 0 && out.phase !== 1))
    raise('ValueError', 'polarity and phase must be 0 or 1', 'pyValue', { name });
  return out;
}

/** The bytes of a list or bytes buffer as numbers. */
const bytesFrom = (v: Value, name: string): number[] =>
  [...bytesOf(v, name)].map((ch) => ch.charCodeAt(0));

/** A list to read into, as `readinto` and `write_readinto` take. */
function intoList(v: Value | undefined, name: string): Value[] {
  if (v === null || v === undefined || typeof v !== 'object' || v.kind !== 'list')
    return raise('TypeError', `${name} needs a list to read into`, 'pyType', { operation: name });
  return v.items;
}

export function spiClass(
  name: 'SPI' | 'SoftSPI',
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
): PyClass {
  const bus = (self: PyObject) => self.state.bus as SpiBus;
  /** Sends `data` and gives the byte read back for each. */
  const transfer = (self: PyObject, data: readonly number[]): number[] => {
    if (self.state.closed) raise('OSError', 'SPI bus is deinitialised');
    return host.spiTransfer?.(bus(self), data, rt.now()) ?? data.map(() => 0xff);
  };
  return defineClass(
    name,
    (a, cls) => {
      let id: number | null = null;
      if (name === 'SPI') {
        id = Number(asInt(arg(a, 0, 'id') ?? -1n, 'SPI'));
        if (!busIds(board).includes(id))
          raise('ValueError', `SPI(${id}) doesn't exist`, 'pyValue', { name: 'SPI' });
      }
      const bus: SpiBus = { id, ...settings(a, board, name) };
      if (
        name === 'SoftSPI' &&
        (bus.sck === undefined || bus.mosi === undefined || bus.miso === undefined)
      )
        raise('TypeError', 'SoftSPI needs sck, mosi and miso Pins', 'pyType', {
          operation: 'SoftSPI',
        });
      return object(cls, { bus, closed: false });
    },
    {
      init: (self, a) => {
        self.state.bus = { id: bus(self).id, ...settings(a, board, 'init', bus(self)) };
        self.state.closed = false;
        return null;
      },
      deinit: (self) => {
        self.state.closed = true;
        return null;
      },
      read: (self, a) => {
        const n = Number(asInt(arity('read', a, 1, 2)[0]!, 'read'));
        const fill = int(arg(a, 1, 'write'), 0, 'read') & 0xff;
        const got = transfer(
          self,
          Array.from({ length: Math.max(0, n) }, () => fill),
        );
        return { kind: 'bytes', data: String.fromCharCode(...got.map((b) => b & 0xff)) };
      },
      readinto: (self, a) => {
        const into = intoList(arity('readinto', a, 1, 2)[0], 'readinto');
        const fill = int(arg(a, 1, 'write'), 0, 'readinto') & 0xff;
        const got = transfer(
          self,
          into.map(() => fill),
        );
        got.forEach((b, i) => (into[i] = BigInt(b & 0xff)));
        return null;
      },
      write: (self, a) => {
        transfer(self, bytesFrom(arity('write', a, 1)[0]!, 'write'));
        return null;
      },
      write_readinto: (self, a) => {
        const [out, into] = arity('write_readinto', a, 2);
        const data = bytesFrom(out!, 'write_readinto');
        const list = intoList(into, 'write_readinto');
        if (list.length !== data.length)
          raise('ValueError', 'buffers must be the same length', 'pyValue', {
            name: 'write_readinto',
          });
        transfer(self, data).forEach((b, i) => (list[i] = BigInt(b & 0xff)));
        return null;
      },
    },
    { attrs: { MSB, LSB } },
  );
}
