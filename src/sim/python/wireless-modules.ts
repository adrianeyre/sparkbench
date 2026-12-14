import { hostArray, type HostArg } from '../mcu/machine';
import { ASK_MAX_PAYLOAD } from '../wireless-radio';
import { spiBusPins } from './display-modules';
import type { Runtime } from './interpreter';
import {
  arg,
  checkPin,
  defineClass,
  module,
  object,
  pinNumber,
  type Objects,
  type PythonBoard,
  type PythonHost,
} from './modules';
import { asInt, toBytes } from './operations';
import { PyError, raise, type Gen, type PyModule, type PyObject, type Value } from './values';

/**
 * The #285 wireless module drivers for Python boards:
 *
 * - `rh_ask`: RadioHead's `RH_ASK` by the same names (`RH_ASK(speed, rx_pin,
 *   tx_pin)`, `init()`, `send(data)`, `wait_packet_sent()`, `available()`,
 *   `recv()`), for a 433 MHz transmitter and receiver. MicroPython has no
 *   common driver for these, so it mirrors the Arduino library the Templates
 *   use. It keys and decodes the Pins through the same `RH_ASK` Built-in
 *   library as C (`wireless-libraries.ts`).
 * - `lora`: micropython-lib's `lora` package for SX127x radios
 *   (`SX1278(spi, cs, dio0=…, reset=…)`, `send(data)`, `recv(timeout_ms)`,
 *   `start_recv()`, `poll_recv()`, `standby()`, `sleep()`), through the same
 *   `LoRa` library as C, register by register over the SPI bus it is given.
 *   With no `lora_cfg` (a dict, which this subset hasn't got) the chip keeps
 *   its reset settings: 434 MHz, spreading factor 7, 125 kHz, sync word 0x12.
 *
 * The HC-06 and HM-10 need no module: each is a serial port (`machine.UART`).
 */

export const WIRELESS_PYTHON_MODULES = ['rh_ask', 'lora'] as const;

/** An OSError with a message, as the drivers raise it. */
const osErrorText = (message: string): never => {
  throw new PyError({
    kind: 'exception',
    type: 'OSError',
    args: [message],
    report: { code: 'pyOS', data: { errno: 5 } },
  });
};

/** A library call that may wait (a packet still being sent), made again until it is done. */
function* call(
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

const bytesArray = (v: Value, name: string) => {
  const data = toBytes(v, name);
  return hostArray(Array.from(data, (c) => c.charCodeAt(0) & 0xff));
};

const bytesValue = (values: readonly number[]): Value => ({
  kind: 'bytes',
  data: String.fromCharCode(...values.map((v) => v & 0xff)),
});

// ---- rh_ask ------------------------------------------------------------------------------

function rhAskModule(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): PyModule {
  const lib = (self: PyObject, method: string, args: readonly HostArg[] = []) =>
    call(host, rt, `RH_ASK.${method}`, self.state.id as number, args);
  const pinArg = (v: Value | undefined, fallback: number) =>
    v === undefined || v === null
      ? fallback
      : checkPin(pinNumber(v, board, 'RH_ASK'), board, 'RH_ASK');

  const RH_ASK = defineClass(
    'RH_ASK',
    function* (a, cls): Gen<Value> {
      const speedArg = arg(a, 0, 'speed');
      const speed = speedArg === undefined ? 2000 : Number(asInt(speedArg, 'RH_ASK'));
      const rx = pinArg(arg(a, 1, 'rx_pin'), 11);
      const tx = pinArg(arg(a, 2, 'tx_pin'), 12);
      const ptt = pinArg(arg(a, 3, 'ptt_pin'), -1);
      const self = object(cls, { id: objects.next++ });
      if (!host.library) return osErrorText('RH_ASK needs a board');
      yield* lib(self, 'new', [speed, rx, tx, ptt]);
      return self;
    },
    {
      *init(self) {
        return Number(yield* lib(self, 'init')) !== 0;
      },
      *send(self, a) {
        const data = bytesArray(arg(a, 0, 'data')!, 'send');
        if (data.length > ASK_MAX_PAYLOAD)
          raise('ValueError', 'message too long', 'pyValue', { name: 'send' });
        return Number(yield* lib(self, 'send', [data, data.length])) !== 0;
      },
      *wait_packet_sent(self) {
        yield* lib(self, 'waitPacketSent');
        return true;
      },
      *available(self) {
        return Number(yield* lib(self, 'available')) !== 0;
      },
      /** The payload heard, or None. */
      *recv(self) {
        const values = Array.from({ length: ASK_MAX_PAYLOAD }, () => 0);
        if (Number(yield* lib(self, 'recv', [hostArray(values)])) === 0) return null;
        const n = Number(yield* lib(self, 'recv#0'));
        return bytesValue(values.slice(0, n));
      },
      *set_this_address(self, a) {
        yield* lib(self, 'setThisAddress', [
          Number(asInt(arg(a, 0, 'address')!, 'set_this_address')),
        ]);
        return null;
      },
      *set_header_to(self, a) {
        yield* lib(self, 'setHeaderTo', [Number(asInt(arg(a, 0, 'to')!, 'set_header_to'))]);
        return null;
      },
      *header_from(self) {
        return BigInt(Number(yield* lib(self, 'headerFrom')));
      },
    },
  );
  return module('rh_ask', { RH_ASK, RH_BROADCAST_ADDRESS: 0xffn });
}

// ---- lora (micropython-lib) --------------------------------------------------------------

/** How often a blocking `recv` looks for a packet (s). */
const LORA_RECV_POLL = 0.005;

function loraModule(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
  ownBus: boolean,
): PyModule {
  const lib = (self: PyObject, method: string, args: readonly HostArg[] = []) =>
    call(host, rt, `LoRaClass.${method}`, self.state.id as number, args);
  const pin = (v: Value | undefined, name: string) =>
    v === undefined || v === null ? -1 : checkPin(pinNumber(v, board, name), board, name);

  /** Reads a packet that has arrived into bytes, or None. */
  function* take(self: PyObject): Gen<Value> {
    const n = Number(yield* lib(self, 'parsePacket'));
    if (n <= 0) return null;
    const values: number[] = [];
    for (let i = 0; i < n; i++) values.push(Number(yield* lib(self, 'read')) & 0xff);
    return bytesValue(values);
  }

  const make = (name: string) =>
    defineClass(
      name,
      function* (a, cls): Gen<Value> {
        const spi = arg(a, 0, 'spi');
        const cs = pin(arg(a, 1, 'cs'), name);
        const dio0 = pin(arg(a, 2, 'dio0'), name);
        const reset = pin(a.keywords.get('reset'), name);
        const cfg = a.keywords.get('lora_cfg');
        if (cfg !== undefined && cfg !== null)
          raise('TypeError', 'lora_cfg needs a dict', 'pyType', { operation: name });
        const self = object(cls, { id: objects.next++ });
        if (!host.library) return osErrorText('LoRa needs a board');
        yield* lib(self, 'new');
        if (!(ownBus && (spi === undefined || spi === null))) {
          const [sck, mosi, miso] = spiBusPins(host, rt, spi, name);
          yield* lib(self, 'pins', [sck!, mosi!, miso!]);
        }
        yield* lib(self, 'setPins', [cs, reset, dio0]);
        if (Number(yield* lib(self, 'beginKeep')) === 0)
          return osErrorText('Unexpected silicon version');
        return self;
      },
      {
        /** Sends a packet and waits until it has gone; gives the time it went (ms). */
        *send(self, a) {
          const data = bytesArray(arg(a, 0, 'packet')!, 'send');
          if (data.length > 255)
            raise('ValueError', 'packet too long', 'pyValue', { name: 'send' });
          yield* lib(self, 'beginPacket');
          yield* lib(self, 'write', [data, data.length]);
          yield* lib(self, 'endPacket');
          return BigInt(Math.round(rt.now() * 1000));
        },
        /** Waits for a packet (up to `timeout_ms`, or for ever): its bytes, or None. */
        *recv(self, a) {
          const t = arg(a, 0, 'timeout_ms');
          const deadline =
            t === undefined || t === null ? Infinity : rt.now() + Number(asInt(t, 'recv')) / 1000;
          for (;;) {
            const packet = yield* take(self);
            if (packet !== null) return packet;
            if (rt.now() >= deadline) return null;
            yield* rt.sleep(LORA_RECV_POLL);
          }
        },
        *start_recv(self) {
          yield* lib(self, 'receive');
          return null;
        },
        /** A packet if one has come (its bytes), else True while it still listens. */
        *poll_recv(self) {
          const packet = yield* take(self);
          return packet ?? true;
        },
        *standby(self) {
          yield* lib(self, 'idle');
          return null;
        },
        *sleep(self) {
          yield* lib(self, 'sleep');
          return null;
        },
      },
    );

  return module('lora', { SX1276: make('SX1276'), SX1278: make('SX1278') });
}

/** The modules, by name, for `createModules`. */
export function wirelessModules(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
  onPi: boolean,
): Record<string, () => PyModule> {
  return {
    rh_ask: () => rhAskModule(host, board, rt, objects),
    lora: () => loraModule(host, board, rt, objects, onPi),
  };
}
