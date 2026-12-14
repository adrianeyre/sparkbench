import { hostArray, type HostArg } from '../mcu/machine';
import { FP, FP_PID, FP_START, fpPacket, fpParse } from '../more-sensors';
import type { Runtime } from './interpreter';
import {
  arg,
  defineClass,
  module,
  object,
  osError,
  pinNumber,
  type Objects,
  type PythonBoard,
  type PythonHost,
} from './modules';
import { asInt } from './operations';
import {
  raise,
  truthy,
  type Args,
  type Gen,
  type PyClass,
  type PyModule,
  type PyObject,
  type Value,
} from './values';

/**
 * The #283 sensors' Python drivers, whose calls mirror the drivers people use:
 *
 * - `adafruit_fingerprint`: Adafruit's `Adafruit_Fingerprint(uart)`, which
 *   speaks the reader's packets on a `machine.UART` (or, on the Pi-style
 *   board, a `serial.Serial`) itself, with its 1 s timeout. A reader that
 *   never answers raises `RuntimeError`, as the real driver does.
 * - `ov7670`: Adafruit's `OV7670` (`adafruit_ov7670`) on a `machine.I2C` and
 *   the camera's parallel Pins, through the same Built-in library as C's
 *   `Arduino_OV767X` (`more-sensor-libraries.ts`).
 * - `machine.I2S` (`i2sClass`): MicroPython's I2S on the board's I2S host,
 *   `readinto` and `write` blocking for as long as the samples take.
 */

export const MORE_SENSOR_MODULES = ['adafruit_fingerprint', 'ov7670'] as const;

const int = (n: number): Value => BigInt(Math.trunc(n));

/** A library call that may wait, made again until it doesn't. */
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

const listOf = (v: Value | undefined, name: string): Value[] => {
  if (v !== null && typeof v === 'object' && (v.kind === 'list' || v.kind === 'tuple'))
    return [...v.items];
  return raise('TypeError', `${name} needs a list`, 'pyType', { operation: name });
};

const bufferOf = (v: Value | undefined, name: string): Value[] => {
  if (v !== null && typeof v === 'object' && v.kind === 'list') return v.items;
  return raise('TypeError', `${name} needs a bytearray`, 'pyType', { operation: name });
};

// ---- adafruit_fingerprint ----------------------------------------------------------------

/** How long the driver waits for an answer (s). */
const FP_TIMEOUT = 1;

function fingerprintModule(host: PythonHost, rt: Runtime): PyModule {
  const portOf = (uart: Value | undefined): string => {
    if (
      uart !== null &&
      typeof uart === 'object' &&
      uart.kind === 'object' &&
      typeof uart.state.port === 'string'
    )
      return uart.state.port;
    return raise('TypeError', 'Adafruit_Fingerprint needs a UART', 'pyType', {
      operation: 'Adafruit_Fingerprint',
    });
  };

  /** Sends a command and waits for its acknowledgement's payload; RuntimeError on a timeout. */
  function* exchange(self: PyObject, payload: readonly number[]): Gen<number[]> {
    const port = self.state.port as string;
    host.uartTake?.(port, host.uartBuffer?.(port).length ?? 0);
    host.uartWrite?.(port, String.fromCharCode(...fpPacket(FP_PID.command, payload)), rt.now());
    const deadline = rt.now() + FP_TIMEOUT;
    let buffer: number[] = [];
    while (rt.now() < deadline) {
      yield* rt.sleep(0.005);
      const got = host.uartTake?.(port, host.uartBuffer?.(port).length ?? 0) ?? '';
      buffer = [...buffer, ...Array.from(got, (c) => c.charCodeAt(0) & 0xff)];
      const { packets, rest } = fpParse(buffer);
      buffer = rest;
      const ack = packets.find((p) => p.pid === FP_PID.ack);
      if (ack) return ack.payload;
    }
    // For the Diagnosis: the reader never answered.
    host.library?.('Adafruit_Fingerprint.noReply', 0, [], rt.now());
    return raise('RuntimeError', 'Failed to read data from sensor');
  }

  const word = (p: readonly number[], i: number) => ((p[i] ?? 0) << 8) | (p[i + 1] ?? 0);
  const code = (p: readonly number[]): Value => int(p[0] ?? 0xff);
  const n = (v: Value | undefined, fallback: number, name: string) =>
    v === undefined || v === null ? fallback : Number(asInt(v, name));

  const simple = (payload: (self: PyObject, a: Args) => number[]) =>
    function* (self: PyObject, a: Args): Gen<Value> {
      return code(yield* exchange(self, payload(self, a)));
    };

  const readSysparam = function* (self: PyObject): Gen<Value> {
    const r = yield* exchange(self, [FP.READSYSPARAM]);
    if (r[0] !== FP.OK) return code(r);
    self.state.status_register = word(r, 1);
    self.state.system_id = word(r, 3);
    self.state.library_size = word(r, 5);
    self.state.security_level = word(r, 7);
    self.state.device_address = ((word(r, 9) << 16) | word(r, 11)) >>> 0;
    self.state.data_packet_size = [32, 64, 128, 256][word(r, 13)] ?? 64;
    self.state.baudrate = word(r, 15) * 9600;
    return code(r);
  };

  const ATTRS = [
    'finger_id',
    'confidence',
    'template_count',
    'status_register',
    'system_id',
    'library_size',
    'security_level',
    'device_address',
    'data_packet_size',
    'baudrate',
  ];

  const Adafruit_Fingerprint: PyClass = defineClass(
    'Adafruit_Fingerprint',
    function* (a, cls): Gen<Value> {
      const self = object(cls, { port: portOf(arg(a, 0, 'uart')), templates: [] });
      // The reader takes a moment to start after power-up.
      if (rt.now() < FP_START + 0.05) yield* rt.waitUntil(FP_START + 0.05);
      for (const name of ATTRS) self.state[name] = 0;
      const r = yield* exchange(self, [FP.VERIFYPASSWORD, 0, 0, 0, 0]);
      if (r[0] !== FP.OK) raise('RuntimeError', 'Failed to find sensor, check wiring!');
      yield* readSysparam(self);
      return self;
    },
    {
      *verify_password(self) {
        const r = yield* exchange(self, [FP.VERIFYPASSWORD, 0, 0, 0, 0]);
        return r[0] === FP.OK;
      },
      read_sysparam: readSysparam,
      get_image: simple(() => [FP.GETIMAGE]),
      image_2_tz: simple((_s, a) => [FP.IMAGE2TZ, n(a.args[0], 1, 'image_2_tz')]),
      create_model: simple(() => [FP.REGMODEL]),
      store_model: simple((_s, a) => {
        const at = n(a.args[0], 1, 'store_model');
        return [FP.STORE, n(a.args[1], 1, 'store_model'), (at >> 8) & 0xff, at & 0xff];
      }),
      load_model: simple((_s, a) => {
        const at = n(a.args[0], 1, 'load_model');
        return [FP.LOAD, n(a.args[1], 1, 'load_model'), (at >> 8) & 0xff, at & 0xff];
      }),
      delete_model: simple((_s, a) => {
        const at = n(a.args[0], 1, 'delete_model');
        return [FP.DELETE, (at >> 8) & 0xff, at & 0xff, 0x00, 0x01];
      }),
      empty_library: simple(() => [FP.EMPTY]),
      set_led: simple((_s, a) => [
        FP.AURALEDCONFIG,
        n(a.args[1], 3, 'set_led'),
        n(a.args[2], 128, 'set_led'),
        n(a.args[0], 1, 'set_led'),
        n(a.args[3], 0, 'set_led'),
      ]),
      *count_templates(self) {
        const r = yield* exchange(self, [FP.TEMPLATECOUNT]);
        self.state.template_count = word(r, 1);
        return code(r);
      },
      *read_templates(self) {
        const found: Value[] = [];
        let last: number[] = [FP.OK];
        for (let page = 0; page < 4; page++) {
          last = yield* exchange(self, [FP.READINDEXTABLE, page]);
          if (last[0] !== FP.OK) break;
          for (let i = 0; i < 32; i++)
            for (let bit = 0; bit < 8; bit++)
              if ((last[1 + i]! >> bit) & 1) found.push(int(page * 256 + i * 8 + bit));
        }
        self.state.templates = found;
        return code(last);
      },
      *finger_search(self) {
        const r = yield* exchange(self, [FP.SEARCH, 0x01, 0x00, 0x00, 0x00, 0xa3]);
        self.state.finger_id = word(r, 1);
        self.state.confidence = word(r, 3);
        return code(r);
      },
      *finger_fast_search(self) {
        const r = yield* exchange(self, [FP.HISPEEDSEARCH, 0x01, 0x00, 0x00, 0x00, 0xa3]);
        self.state.finger_id = word(r, 1);
        self.state.confidence = word(r, 3);
        return code(r);
      },
    },
    {
      properties: {
        ...Object.fromEntries(
          ATTRS.map((name) => [name, { get: (self: PyObject) => int(Number(self.state[name])) }]),
        ),
        templates: {
          get: (self) => ({ kind: 'list', items: [...(self.state.templates as Value[])] }),
        },
      },
    },
  );

  return module('adafruit_fingerprint', {
    Adafruit_Fingerprint,
    OK: int(FP.OK),
    PACKETRECIEVEERR: int(FP.PACKETRECIEVEERR),
    NOFINGER: int(FP.NOFINGER),
    IMAGEFAIL: int(FP.IMAGEFAIL),
    IMAGEMESS: int(0x06),
    FEATUREFAIL: int(FP.FEATUREFAIL),
    NOMATCH: int(FP.NOMATCH),
    NOTFOUND: int(FP.NOTFOUND),
    ENROLLMISMATCH: int(FP.ENROLLMISMATCH),
    BADLOCATION: int(FP.BADLOCATION),
    DBREADFAIL: int(FP.DBREADFAIL),
    INVALIDIMAGE: int(FP.INVALIDIMAGE),
    FLASHERR: int(0x18),
  });
}

// ---- ov7670 ------------------------------------------------------------------------------

/** adafruit_ov7670's sizes: the frame divided by 1, 2, 4, 8 or 16 (to the library's resolution index). */
const OV7670_SIZES: readonly number[] = [0, 2, 4, 5, 6];
const OV7670_COLOR_RGB = 0;
const OV7670_COLOR_YUV = 1;

function ov7670Module(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): PyModule {
  const pin = (v: Value | undefined, name: string) =>
    v === undefined || v === null ? -1 : pinNumber(v, board, name);

  function* start(self: PyObject): Gen<void> {
    const format = self.state.colorspace === OV7670_COLOR_YUV ? 0 : 2;
    const ok = yield* call(host, rt, 'OV767X.begin', self.state.id as number, [
      OV7670_SIZES[self.state.size as number] ?? 5,
      format,
      30,
    ]);
    if (Number(ok) !== 1) osError(19, 'ENODEV');
  }

  const dimension = (self: PyObject, which: 'width' | 'height') =>
    int(Number(host.library?.(`OV767X.${which}`, self.state.id as number, [], rt.now()) ?? 0));

  const OV7670 = defineClass(
    'OV7670',
    function* (a, cls): Gen<Value> {
      const i2c = arg(a, 0, 'i2c_bus');
      const okBus =
        i2c !== null &&
        typeof i2c === 'object' &&
        i2c.kind === 'object' &&
        (i2c.cls.name === 'I2C' || i2c.cls.name === 'SoftI2C');
      if (!okBus)
        raise('TypeError', 'OV7670 needs an I2C object', 'pyType', { operation: 'OV7670' });
      const data = listOf(arg(a, 1, 'data_pins'), 'OV7670').map((p) => pin(p, 'OV7670'));
      if (data.length !== 8)
        raise('ValueError', 'OV7670 needs 8 data pins', 'pyValue', { name: 'OV7670' });
      const self = object(cls, {
        id: objects.next++,
        size: Number(asInt((a.keywords.get('size') ?? 3n) as Value, 'OV7670')),
        colorspace: Number(
          asInt((a.keywords.get('colorspace') ?? BigInt(OV7670_COLOR_RGB)) as Value, 'OV7670'),
        ),
        test: false,
      });
      host.library?.(
        'OV767X.setPins',
        self.state.id as number,
        [
          pin(arg(a, 3, 'vsync'), 'OV7670'),
          pin(arg(a, 4, 'href'), 'OV7670'),
          pin(arg(a, 2, 'clock'), 'OV7670'),
          pin(a.keywords.get('mclk'), 'OV7670'),
          hostArray(data),
        ],
        rt.now(),
      );
      yield* start(self);
      return self;
    },
    {
      *capture(self, a) {
        const buf = bufferOf(arg(a, 0, 'buf'), 'capture');
        const values = Array.from({ length: buf.length }, () => 0);
        const got = Number(
          yield* call(host, rt, 'OV767X.readFrame', self.state.id as number, [hostArray(values)]),
        );
        for (let i = 0; i < got && i < buf.length; i++) buf[i] = BigInt(values[i]! & 0xff);
        return null;
      },
      deinit(self) {
        host.library?.('OV767X.end', self.state.id as number, [], rt.now());
        return null;
      },
    },
    {
      properties: {
        width: { get: (self) => dimension(self, 'width') },
        height: { get: (self) => dimension(self, 'height') },
        size: {
          get: (self) => int(self.state.size as number),
          *set(self, v) {
            self.state.size = Math.max(0, Math.min(4, Number(asInt(v, 'size'))));
            yield* start(self);
            return null;
          },
        },
        colorspace: {
          get: (self) => int(self.state.colorspace as number),
          *set(self, v) {
            self.state.colorspace = Number(asInt(v, 'colorspace'));
            yield* start(self);
            return null;
          },
        },
        test_pattern: {
          get: (self) => int(self.state.test ? 1 : 0),
          set: (self, v) => {
            self.state.test = truthy(v);
            host.library?.(
              self.state.test ? 'OV767X.testPattern' : 'OV767X.noTestPattern',
              self.state.id as number,
              [],
              rt.now(),
            );
            return null;
          },
        },
        flip_x: { get: () => false, set: () => null },
        flip_y: { get: () => false, set: () => null },
      },
    },
  );

  return module('ov7670', {
    OV7670,
    OV7670_SIZE_DIV1: 0n,
    OV7670_SIZE_DIV2: 1n,
    OV7670_SIZE_DIV4: 2n,
    OV7670_SIZE_DIV8: 3n,
    OV7670_SIZE_DIV16: 4n,
    OV7670_COLOR_RGB: BigInt(OV7670_COLOR_RGB),
    OV7670_COLOR_YUV: BigInt(OV7670_COLOR_YUV),
    OV7670_TEST_PATTERN_NONE: 0n,
    OV7670_TEST_PATTERN_COLOR_BAR: 2n,
  });
}

// ---- machine.I2S -----------------------------------------------------------------------

/**
 * MicroPython's `machine.I2S(id, sck=, ws=, sd=, mode=I2S.RX, bits=16,
 * format=I2S.MONO, rate=16000, ibuf=…)`: `readinto(buf)` fills a bytearray
 * with little-endian signed samples and returns how many bytes; `write(buf)`
 * sends one. Both wait for as long as the samples take.
 */
export function i2sClass(host: PythonHost, board: PythonBoard, rt: Runtime): PyClass {
  const RX = 0n;
  const TX = 1n;
  const MONO = 0n;
  const STEREO = 1n;
  return defineClass(
    'I2S',
    (a, cls) => {
      const id = Number(asInt(arg(a, 0, 'id') ?? 0n, 'I2S'));
      const kw = (name: string, fallback: Value) => a.keywords.get(name) ?? fallback;
      const pinOf = (name: string) => {
        const v = a.keywords.get(name);
        if (v === undefined)
          return raise('TypeError', `I2S needs ${name}=`, 'pyType', { operation: 'I2S' });
        return pinNumber(v, board, 'I2S');
      };
      const bits = Number(asInt(kw('bits', 16n), 'I2S'));
      const channels = asInt(kw('format', MONO), 'I2S') === STEREO ? 2 : 1;
      const rx = asInt(kw('mode', RX), 'I2S') === RX;
      const rate = Number(asInt(kw('rate', 16000n), 'I2S'));
      if (![16, 32].includes(bits)) raise('ValueError', 'invalid bits', 'pyValue', { name: 'I2S' });
      const ok = host.library?.(
        'MachineI2S.init',
        id,
        [pinOf('sck'), pinOf('ws'), pinOf('sd'), rx ? 1 : 0, bits, channels, rate],
        rt.now(),
      );
      if (Number(ok) !== 1) raise('ValueError', 'invalid pins', 'pyValue', { name: 'I2S' });
      return object(cls, { id, bits, channels, rx });
    },
    {
      *readinto(self, a) {
        const buf = bufferOf(arg(a, 0, 'buf'), 'readinto');
        const bytes = (self.state.bits as number) / 8;
        const values = Array.from({ length: Math.floor(buf.length / bytes) }, () => 0);
        const got = Number(
          yield* call(host, rt, 'MachineI2S.readinto', self.state.id as number, [
            hostArray(values),
          ]),
        );
        for (let i = 0; i < got; i++) {
          let v = values[i]! >>> 0;
          for (let k = 0; k < bytes; k++) {
            buf[i * bytes + k] = BigInt(v & 0xff);
            v >>>= 8;
          }
        }
        return int(got * bytes);
      },
      *write(self, a) {
        const buf = bufferOf(arg(a, 0, 'buf'), 'write');
        const bytes = (self.state.bits as number) / 8;
        const samples: number[] = [];
        for (let i = 0; i + bytes <= buf.length; i += bytes) {
          let v = 0;
          for (let k = bytes - 1; k >= 0; k--) v = v * 256 + Number(buf[i + k] as bigint);
          if (v >= 2 ** (8 * bytes - 1)) v -= 2 ** (8 * bytes);
          samples.push(v);
        }
        yield* call(host, rt, 'MachineI2S.write', self.state.id as number, [hostArray(samples)]);
        return int(samples.length * bytes);
      },
      deinit(self) {
        host.library?.('MachineI2S.deinit', self.state.id as number, [], rt.now());
        return null;
      },
    },
    { attrs: { RX, TX, MONO, STEREO } },
  );
}

/** The modules, by name, for `createModules`. */
export function moreSensorModules(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): Record<string, () => PyModule> {
  return {
    adafruit_fingerprint: () => fingerprintModule(host, rt),
    ov7670: () => ov7670Module(host, board, rt, objects),
  };
}
