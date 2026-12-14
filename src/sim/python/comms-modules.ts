import { hostArray, type HostArg } from '../mcu/machine';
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
import { arity, asInt, toBytes } from './operations';
import {
  raise,
  truthy,
  type Args,
  type Gen,
  type PyModule,
  type PyObject,
  type Value,
} from './values';

/**
 * The radio and sound modules' drivers for MicroPython boards (#245, #247,
 * ADR-0084): `nrf24l01` is MicroPython's own nRF24L01 driver (`NRF24L01`
 * over a `machine.SPI`), which talks to the chip through the same Built-in
 * library as C's `RF24`, so the same registers and the same Radio link carry
 * the payloads. `dfplayermini` is the widely used `Player` driver for the
 * DFPlayer Mini: it writes the player's 8-byte command frames to UART 1
 * (UART 2 where a board has no UART 1) at 9600 baud. The HC-05 needs no
 * module: it is a `machine.UART`.
 */
export const COMMS_PYTHON_MODULES = ['nrf24l01', 'dfplayermini'] as const;
/**
 * The Pi-style board's radio driver: `pyrf24`, the Python binding of the same
 * C++ RF24 library, on SPI0 (`/dev/spidev0.<csn>`, CSN on CE0 or CE1).
 */
export const PI_COMMS_PYTHON_MODULES = ['pyrf24'] as const;

const int = (v: Value, name: string) => Number(asInt(v, name));

/** A library call that may wait (a send in the air): ends slices until it's done. */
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

const bytesValues = (v: Value, name: string) =>
  Array.from(toBytes(v, name), (ch) => ch.charCodeAt(0) & 0xff);

// ---- nrf24l01 --------------------------------------------------------------------------

function nrf24l01Module(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): PyModule {
  const call = (self: PyObject, method: string, args: readonly HostArg[] = []) =>
    libCall(host, rt, `RF24.${method}`, self.state.id as number, args);
  const NRF24L01 = defineClass(
    'NRF24L01',
    function* (a, cls): Gen<Value> {
      const [spi, cs, ce] = arity('NRF24L01', { ...a, args: a.args.slice(0, 3) }, 3);
      const channel = int(arg(a, 3, 'channel') ?? 46n, 'NRF24L01');
      const payload = int(arg(a, 4, 'payload_size') ?? 16n, 'NRF24L01');
      if (payload < 1 || payload > 32)
        raise('ValueError', 'payload_size must be 1 to 32', 'pyValue', { name: 'NRF24L01' });
      const pins = spiBusPins(host, rt, spi, 'NRF24L01');
      const csPin = checkPin(pinNumber(cs, board, 'NRF24L01'), board, 'NRF24L01');
      const cePin = checkPin(pinNumber(ce, board, 'NRF24L01'), board, 'NRF24L01');
      const id = objects.next++;
      const self = object(cls, { id, payload });
      yield* call(self, 'new', [cePin, csPin]);
      yield* call(self, 'pins', pins);
      // The driver checks the address width register; nothing answering reads 0xFF.
      const ok = yield* call(self, 'micropythonInit', [channel, payload]);
      if (ok !== 1) raise('OSError', 'nRF24L01+ Hardware not responding');
      return self;
    },
    {
      *reg_read(self, a): Gen<Value> {
        const [reg] = arity('reg_read', a, 1);
        return BigInt(Number((yield* call(self, 'readRegister', [int(reg!, 'reg_read')])) ?? 0));
      },
      *reg_write(self, a): Gen<Value> {
        const [reg, value] = arity('reg_write', a, 2);
        yield* call(self, 'writeRegister', [int(reg!, 'reg_write'), int(value!, 'reg_write')]);
        return null;
      },
      *flush_rx(self): Gen<Value> {
        yield* call(self, 'flush_rx');
        return null;
      },
      *flush_tx(self): Gen<Value> {
        yield* call(self, 'flush_tx');
        return null;
      },
      *set_power_speed(self, a): Gen<Value> {
        const [power, speed] = arity('set_power_speed', a, 2);
        yield* call(self, 'setPowerSpeed', [
          int(power!, 'set_power_speed'),
          int(speed!, 'set_power_speed'),
        ]);
        return null;
      },
      *set_crc(self, a): Gen<Value> {
        const [length] = arity('set_crc', a, 1);
        yield* call(self, 'setCRCLength', [int(length!, 'set_crc')]);
        return null;
      },
      *set_channel(self, a): Gen<Value> {
        const [channel] = arity('set_channel', a, 1);
        yield* call(self, 'setChannel', [Math.min(int(channel!, 'set_channel'), 125)]);
        return null;
      },
      *open_tx_pipe(self, a): Gen<Value> {
        const [address] = arity('open_tx_pipe', a, 1);
        yield* call(self, 'openWritingPipe', [hostArray(bytesValues(address!, 'open_tx_pipe'))]);
        return null;
      },
      *open_rx_pipe(self, a): Gen<Value> {
        const [pipe, address] = arity('open_rx_pipe', a, 2);
        const p = int(pipe!, 'open_rx_pipe');
        if (p < 0 || p > 5)
          raise('ValueError', 'pipe_id must be 0 to 5', 'pyValue', { name: 'open_rx_pipe' });
        yield* call(self, 'openReadingPipe', [p, hostArray(bytesValues(address!, 'open_rx_pipe'))]);
        return null;
      },
      *start_listening(self): Gen<Value> {
        yield* call(self, 'startListening');
        return null;
      },
      *stop_listening(self): Gen<Value> {
        yield* call(self, 'stopListening');
        return null;
      },
      *any(self): Gen<Value> {
        return (yield* call(self, 'available')) === 1;
      },
      *recv(self): Gen<Value> {
        const values = new Array<number>(self.state.payload as number).fill(0);
        yield* call(self, 'read', [hostArray(values), values.length]);
        return { kind: 'bytes', data: String.fromCharCode(...values.map((v) => v & 0xff)) };
      },
      *send(self, a): Gen<Value> {
        const [buf] = arity('send', a, 1, 2);
        const data = bytesValues(buf!, 'send').slice(0, 32);
        yield* call(self, 'txMode');
        const ok = yield* call(self, 'write', [hostArray(data), data.length]);
        if (ok !== 1) raise('OSError', 'send failed');
        return null;
      },
    },
  );
  return module('nrf24l01', {
    NRF24L01,
    POWER_0: 0x00n,
    POWER_1: 0x02n,
    POWER_2: 0x04n,
    POWER_3: 0x06n,
    SPEED_1M: 0x00n,
    SPEED_2M: 0x08n,
    SPEED_250K: 0x20n,
  });
}

// ---- pyrf24 (Pi) -----------------------------------------------------------------------

/** SPI0's chip selects by `spidev` index: CE0 is GPIO 8, CE1 GPIO 7. */
const PI_CSN = [8, 7];

/** A 5-byte pipe address from bytes, or from an int (low byte first, as RF24's uint64_t). */
function pipeAddress(v: Value, name: string): number[] {
  if (typeof v === 'bigint')
    return Array.from({ length: 5 }, (_, i) => Number((v >> BigInt(8 * i)) & 0xffn));
  return bytesValues(v, name).slice(0, 5);
}

function pyrf24Module(host: PythonHost, rt: Runtime, objects: Objects): PyModule {
  const call = (self: PyObject, method: string, args: readonly HostArg[] = []) =>
    libCall(host, rt, `RF24.${method}`, self.state.id as number, args);
  const none = (method: string, args: (self: PyObject, a: Args) => HostArg[] = () => []) =>
    function* (self: PyObject, a: Args): Gen<Value> {
      yield* call(self, method, args(self, a));
      return null;
    };
  const getter = (method: string, map: (v: number) => Value = BigInt) =>
    function* (self: PyObject): Gen<Value> {
      return map(Number((yield* call(self, method)) ?? 0));
    };
  const one = (name: string) => (_self: PyObject, a: Args) => [int(arity(name, a, 1)[0]!, name)];
  const setter = (method: string, name: string) =>
    function* (self: PyObject, v: Value): Gen<Value> {
      yield* call(self, method, [int(v, name)]);
      return null;
    };
  function* listen(self: PyObject, on: boolean): Gen<Value> {
    yield* call(self, on ? 'startListening' : 'stopListening');
    self.state.listening = on;
    return null;
  }
  function* openTx(self: PyObject, a: Args): Gen<Value> {
    const [address] = arity('open_tx_pipe', a, 1);
    yield* call(self, 'openWritingPipe', [hostArray(pipeAddress(address!, 'open_tx_pipe'))]);
    return null;
  }
  function* openRx(self: PyObject, a: Args): Gen<Value> {
    const [pipe, address] = arity('open_rx_pipe', a, 2);
    const p = int(pipe!, 'open_rx_pipe');
    if (p < 0 || p > 5)
      raise('ValueError', 'pipe number must be 0 to 5', 'pyValue', { name: 'open_rx_pipe' });
    yield* call(self, 'openReadingPipe', [p, hostArray(pipeAddress(address!, 'open_rx_pipe'))]);
    return null;
  }
  function* available(self: PyObject): Gen<Value> {
    return (yield* call(self, 'available')) === 1;
  }
  function* read(self: PyObject, a: Args): Gen<Value> {
    const [length] = arity('read', a, 0, 1);
    let n = length === undefined ? -1 : int(length, 'read');
    if (n < 0)
      n = Number(
        (yield* call(self, self.state.dynamic ? 'getDynamicPayloadSize' : 'getPayloadSize')) ?? 0,
      );
    const values = new Array<number>(Math.min(32, n)).fill(0);
    yield* call(self, 'read', [hostArray(values), values.length]);
    return { kind: 'bytes', data: String.fromCharCode(...values.map((v) => v & 0xff)) };
  }
  function* write(self: PyObject, a: Args): Gen<Value> {
    const [buf] = arity('write', a, 1, 2);
    const data = bytesValues(buf!, 'write').slice(0, 32);
    return (yield* call(self, 'write', [hostArray(data), data.length])) === 1;
  }
  function* begin(self: PyObject): Gen<Value> {
    // No such /dev/spidev0.<csn>: begin() fails, as on a Pi.
    if (self.state.csn === undefined) return false;
    return (yield* call(self, 'begin')) === 1;
  }
  function* chipConnected(self: PyObject): Gen<Value> {
    return (yield* call(self, 'isChipConnected')) === 1;
  }
  function* dynamic(self: PyObject, on: boolean): Gen<Value> {
    yield* call(self, on ? 'enableDynamicPayloads' : 'disableDynamicPayloads');
    self.state.dynamic = on;
    return null;
  }
  function* availablePipe(self: PyObject): Gen<Value> {
    if ((yield* call(self, 'available')) !== 1) return { kind: 'tuple', items: [false, null] };
    const status = Number((yield* call(self, 'readRegister', [7])) ?? 0);
    return { kind: 'tuple', items: [true, BigInt((status >> 1) & 7)] };
  }
  const retries = (_self: PyObject, a: Args) => {
    const [delay, count] = arity('set_retries', a, 2);
    return [int(delay!, 'set_retries'), int(count!, 'set_retries')];
  };
  const autoAck = (_self: PyObject, a: Args) =>
    arity('set_auto_ack', a, 1, 2).map((v) =>
      typeof v === 'boolean' ? (v ? 1 : 0) : int(v!, 'set_auto_ack'),
    );
  const RF24 = defineClass(
    'RF24',
    function* (a, cls): Gen<Value> {
      const [ce, csn] = arity('RF24', { ...a, args: a.args.slice(0, 2) }, 2);
      const cePin = int(ce!, 'RF24');
      const csnPin = PI_CSN[int(csn!, 'RF24')];
      const id = objects.next++;
      const self = object(cls, { id, csn: csnPin, listening: false, dynamic: false });
      yield* call(self, 'new', [cePin, csnPin ?? -1]);
      return self;
    },
    {
      begin,
      isChipConnected: chipConnected,
      open_tx_pipe: openTx,
      openWritingPipe: openTx,
      open_rx_pipe: openRx,
      openReadingPipe: openRx,
      close_rx_pipe: none('closeReadingPipe', one('close_rx_pipe')),
      closeReadingPipe: none('closeReadingPipe', one('closeReadingPipe')),
      startListening: (self) => listen(self, true),
      stopListening: (self) => listen(self, false),
      available,
      available_pipe: availablePipe,
      read,
      write,
      setChannel: none('setChannel', one('setChannel')),
      getChannel: getter('getChannel'),
      setPALevel: none('setPALevel', (_self, a) => [
        int(arity('setPALevel', a, 1, 2)[0]!, 'setPALevel'),
      ]),
      getPALevel: getter('getPALevel'),
      *setDataRate(self, a): Gen<Value> {
        return (yield* call(self, 'setDataRate', one('setDataRate')(self, a))) === 1;
      },
      getDataRate: getter('getDataRate'),
      setPayloadSize: none('setPayloadSize', one('setPayloadSize')),
      getPayloadSize: getter('getPayloadSize'),
      getDynamicPayloadSize: getter('getDynamicPayloadSize'),
      get_dynamic_payload_size: getter('getDynamicPayloadSize'),
      enableDynamicPayloads: (self) => dynamic(self, true),
      disableDynamicPayloads: (self) => dynamic(self, false),
      setRetries: none('setRetries', retries),
      set_retries: none('setRetries', retries),
      setAutoAck: none('setAutoAck', autoAck),
      set_auto_ack: none('setAutoAck', autoAck),
      flush_rx: none('flush_rx'),
      flush_tx: none('flush_tx'),
      powerUp: none('powerUp'),
      powerDown: none('powerDown'),
    },
    {
      properties: {
        listen: {
          get: (self) => self.state.listening as boolean,
          set: (self, v) => listen(self, truthy(v)),
        },
        channel: { get: getter('getChannel'), set: setter('setChannel', 'channel') },
        pa_level: { get: getter('getPALevel'), set: setter('setPALevel', 'pa_level') },
        data_rate: { get: getter('getDataRate'), set: setter('setDataRate', 'data_rate') },
        payload_size: {
          get: getter('getPayloadSize'),
          set: setter('setPayloadSize', 'payload_size'),
        },
        dynamic_payloads: {
          get: (self) => self.state.dynamic as boolean,
          set: (self, v) => dynamic(self, truthy(v)),
        },
        is_chip_connected: { get: chipConnected },
        power: {
          // CONFIG's PWR_UP bit.
          get: function* (self): Gen<Value> {
            return (Number((yield* call(self, 'readRegister', [0])) ?? 0) & 0x02) !== 0;
          },
          set: function* (self, v): Gen<Value> {
            yield* call(self, truthy(v) ? 'powerUp' : 'powerDown');
            return null;
          },
        },
      },
    },
  );
  return module('pyrf24', {
    RF24,
    RF24_PA_MIN: 0n,
    RF24_PA_LOW: 1n,
    RF24_PA_HIGH: 2n,
    RF24_PA_MAX: 3n,
    RF24_1MBPS: 0n,
    RF24_2MBPS: 1n,
    RF24_250KBPS: 2n,
    RF24_CRC_DISABLED: 0n,
    RF24_CRC_8: 1n,
    RF24_CRC_16: 2n,
  });
}

// ---- dfplayermini ----------------------------------------------------------------------

/** The `Player`'s state constants, as the driver names them. */
const IDLE = 0n;
const PAUSED = 1n;
const PLAYING = 2n;
const MAX_VOLUME = 30;

function dfplayerminiModule(host: PythonHost, rt: Runtime): PyModule {
  const cmd = (self: PyObject, command: number, parameter = 0) => {
    // The driver's frame: no checksum, no feedback, the parameter's low byte.
    const frame = [0x7e, 0xff, 0x06, command & 0xff, 0x00, 0x00, parameter & 0xff, 0xef];
    host.uartWrite?.(self.state.port as string, String.fromCharCode(...frame), rt.now());
  };
  const setVolume = (self: PyObject, v: number) => {
    const volume = Math.max(0, Math.min(MAX_VOLUME, Math.trunc(v)));
    self.state.volume = volume;
    cmd(self, 0x06, volume);
    return volume;
  };
  const Player = defineClass(
    'Player',
    (a, cls) => {
      arity('Player', a, 0, 2);
      // The driver opens UART 1 at 9600 baud on the Pins it is given; a board's
      // UART 1 has fixed Pins here, so the Pins are taken as given.
      const port = host.uartOpen?.('UART1', 9600) ?? host.uartOpen?.('UART2', 9600) ?? null;
      if (port === null)
        raise('ValueError', "UART(1) doesn't exist", 'pyValue', { name: 'Player' });
      const self = object(cls, { port, volume: MAX_VOLUME, maxVolume: MAX_VOLUME, state: IDLE });
      // Sends the player its start-up query, as the driver does.
      cmd(self, 0x3f);
      return self;
    },
    {
      cmd: (self, a) => {
        const [command, parameter] = arity('cmd', a, 1, 2);
        cmd(self, int(command!, 'cmd'), parameter === undefined ? 0 : int(parameter, 'cmd'));
        return null;
      },
      play: (self, a) => {
        const [track] = arity('play', a, 0, 1);
        if (track === undefined || track === null || track === false) {
          setVolume(self, self.state.maxVolume as number);
          cmd(self, 0x0d);
        } else if (track === 'next') cmd(self, 0x01);
        else if (track === 'prev') cmd(self, 0x02);
        else cmd(self, 0x03, int(track, 'play'));
        return null;
      },
      pause: (self) => {
        cmd(self, 0x0e);
        return null;
      },
      resume: (self) => {
        setVolume(self, self.state.maxVolume as number);
        cmd(self, 0x0d);
        return null;
      },
      stop: (self) => {
        cmd(self, 0x16);
        return null;
      },
      *fadeout(self, a): Gen<Value> {
        const [ms] = arity('fadeout', a, 1);
        const total = Math.max(0, int(ms!, 'fadeout')) / 1000;
        const from = self.state.volume as number;
        const step = from > 0 ? total / from : 0;
        for (let v = from - 1; v >= 0; v--) {
          yield* rt.sleep(step);
          setVolume(self, v);
        }
        cmd(self, 0x0e);
        return null;
      },
      loop_track: (self, a) => {
        const [track] = arity('loop_track', a, 1);
        cmd(self, 0x08, int(track!, 'loop_track'));
        return null;
      },
      loop: (self) => {
        cmd(self, 0x19);
        return null;
      },
      loop_disable: (self) => {
        cmd(self, 0x19, 0x01);
        return null;
      },
      volume_up: (self) => {
        self.state.maxVolume = setVolume(self, (self.state.volume as number) + 1);
        return null;
      },
      volume_down: (self) => {
        self.state.maxVolume = setVolume(self, (self.state.volume as number) - 1);
        return null;
      },
      volume: (self, a) => {
        const [v] = arity('volume', a, 0, 1);
        if (v !== undefined && truthy(v)) self.state.maxVolume = setVolume(self, int(v, 'volume'));
        return BigInt(self.state.volume as number);
      },
      module_sleep: (self) => {
        cmd(self, 0x0a);
        return null;
      },
      module_wake: (self) => {
        cmd(self, 0x0b);
        return null;
      },
      module_reset: (self) => {
        cmd(self, 0x0c);
        return null;
      },
    },
  );
  return module('dfplayermini', { Player, IDLE, PAUSED, PLAYING });
}

export function commsModules(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): Record<string, () => PyModule> {
  return {
    nrf24l01: () => nrf24l01Module(host, board, rt, objects),
    dfplayermini: () => dfplayerminiModule(host, rt),
    pyrf24: () => pyrf24Module(host, rt, objects),
  };
}
