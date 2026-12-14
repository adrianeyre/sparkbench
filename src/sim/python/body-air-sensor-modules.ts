import { hostArray } from '../mcu/machine';
import { mhz19Command, parsePmsFrame, pmsCommand } from '../body-air-libraries';
import { mhz19Checksum, MHZ19, PMS5003 } from '../body-air-sensors';
import { spiBusPins } from './display-modules';
import type { Runtime } from './interpreter';
import {
  arg,
  checkPin,
  defineClass,
  module,
  object,
  osError,
  pinNumber,
  type Objects,
  type OwnBus,
  type PythonBoard,
  type PythonHost,
} from './modules';
import { arity, asInt, asNumber } from './operations';
import { raise, truthy, type Gen, type PyModule, type PyObject, type Value } from './values';

/**
 * MicroPython modules for the #281 body, temperature and air sensors, with
 * the calls of the drivers people use. The I2C and SPI ones sit on the
 * board's Built-in libraries (`body-air-libraries.ts`) as C's do; the two
 * serial ones talk to a `machine.UART` (or, on the Pi-style board, a port
 * name such as `/dev/serial0`) themselves, byte by byte, as the real ones do.
 *
 * - `mlx90614` (mcauser's): `MLX90614(i2c, address=0x5A)` with
 *   `read_ambient_temp()`, `read_object_temp()` and the `ambient_temp` and
 *   `object_temp` properties.
 * - `amg88xx` (peterhinch's): `AMG88XX(i2c, address=0x69)`; `refresh()`
 *   reads a picture, `sensor[row, col]` is a pixel (°C), `temperature()` the
 *   chip's own and `ma_mode(on)` its moving average.
 * - `max31865`: `MAX31865(spi, cs, wires=2, rtd_nominal=100,
 *   ref_resistor=430)` with `temperature`, `resistance`, `read_rtd()`,
 *   `fault` and `clear_faults()`.
 * - `pms5003` (after Pimoroni's): `PMS5003(uart)`; `read()` waits for a frame
 *   and gives a `PMS5003Data` with `pm_ug_per_m3(size,
 *   atmospheric_environment=False)` and `pm_per_1l_air(size)`.
 * - `mhz19`: `MHZ19(uart)` with `read_co2()` (ppm), `read_temperature()`,
 *   `get_data()` (then `ppm` and `temp`), `zero_calibration()` and
 *   `abc_on()` / `abc_off()`.
 * - `scd4x` (peter-l5's): `SCD4X(i2c)` with `start_periodic_measurement()`,
 *   `stop_periodic_measurement()`, `data_ready`, `CO2`, `temperature` and
 *   `relative_humidity`.
 *
 * With nothing answering, the I2C ones raise `OSError`; the serial ones raise
 * `RuntimeError` when no answer comes in time.
 */

export const BODY_AIR_SENSOR_MODULES = [
  'mlx90614',
  'amg88xx',
  'max31865',
  'pms5003',
  'mhz19',
  'scd4x',
] as const;

type Call = (
  method: string,
  args?: readonly (number | string | ReturnType<typeof hostArray>)[],
) => unknown;

const libCall =
  (host: PythonHost, rt: Runtime, cls: string, id: number): Call =>
  (method, args = []) =>
    host.library?.(`${cls}.${method}`, id, args, rt.now());

/** A library call that may have to wait: waits, then asks again. */
function* waitFor(rt: Runtime, call: () => unknown): Gen<number> {
  for (;;) {
    const r = call();
    if (r !== null && typeof r === 'object' && 'wait' in r) {
      yield* rt.waitUntil(Number((r as { wait: number }).wait));
      continue;
    }
    return typeof r === 'number' ? r : 0;
  }
}

function needsI2c(v: Value | undefined, name: string, ownBus: OwnBus): void {
  if (ownBus(v)) return;
  const ok =
    v !== null &&
    typeof v === 'object' &&
    v.kind === 'object' &&
    (v.cls.name === 'I2C' || v.cls.name === 'SoftI2C');
  if (!ok) raise('TypeError', `${name} needs an I2C object`, 'pyType', { operation: name });
}

const call = (self: PyObject): Call => self.state.call as Call;
const int = (v: Value | undefined, fallback: number, name: string): number =>
  v === undefined || v === null ? fallback : Number(asInt(v, name));
const tuple = (items: Value[]): Value => ({ kind: 'tuple', items });

// ---- mlx90614 -----------------------------------------------------------------------------

function mlx90614Module(host: PythonHost, rt: Runtime, objects: Objects, ownBus: OwnBus) {
  const read = (self: PyObject, m: string): number => {
    const t = Number(call(self)(m));
    if (Number.isNaN(t)) osError(5, 'EIO');
    return t;
  };
  const MLX = defineClass(
    'MLX90614',
    (a, cls) => {
      arity('MLX90614', a, 0, 2);
      needsI2c(arg(a, 0, 'i2c'), 'MLX90614', ownBus);
      const c = libCall(host, rt, 'Adafruit_MLX90614', objects.next++);
      if (c('begin', [int(arg(a, 1, 'address'), 0x5a, 'MLX90614')]) !== 1) osError(19, 'ENODEV');
      return object(cls, { call: c });
    },
    {
      read_ambient_temp: (self) => read(self, 'readAmbientTempC'),
      read_object_temp: (self) => read(self, 'readObjectTempC'),
    },
    {
      properties: {
        ambient_temp: { get: (self) => read(self, 'readAmbientTempC') },
        object_temp: { get: (self) => read(self, 'readObjectTempC') },
      },
    },
  );
  return module('mlx90614', { MLX90614: MLX });
}

// ---- amg88xx ------------------------------------------------------------------------------

function amg88xxModule(host: PythonHost, rt: Runtime, objects: Objects, ownBus: OwnBus) {
  const AMG = defineClass(
    'AMG88XX',
    function* (a, cls): Gen<Value> {
      arity('AMG88XX', a, 0, 2);
      needsI2c(arg(a, 0, 'i2c'), 'AMG88XX', ownBus);
      const c = libCall(host, rt, 'Adafruit_AMG88xx', objects.next++);
      const address = int(arg(a, 1, 'address'), 0x69, 'AMG88XX');
      if ((yield* waitFor(rt, () => c('begin', [address]))) !== 1) osError(19, 'ENODEV');
      return object(cls, { call: c, pixels: new Array<number>(64).fill(0) });
    },
    {
      refresh: (self) => {
        const pixels = new Array<number>(64).fill(NaN);
        call(self)('readPixels', [hostArray(pixels), 64]);
        if (pixels.some((p) => Number.isNaN(p))) osError(5, 'EIO');
        self.state.pixels = pixels;
        return null;
      },
      temperature: (self) => {
        const t = Number(call(self)('readThermistor'));
        if (Number.isNaN(t)) osError(5, 'EIO');
        return t;
      },
      ma_mode: (self, a) => {
        call(self)('setMovingAverageMode', [truthy(arity('ma_mode', a, 1)[0]!) ? 1 : 0]);
        return null;
      },
      __getitem__: (self, a) => {
        const index = a.args[0];
        if (index === null || typeof index !== 'object' || index.kind !== 'tuple')
          return raise('TypeError', 'AMG88XX needs [row, col]', 'pyType', {
            operation: 'AMG88XX',
          });
        const row = Number(asInt(index.items[0]!, 'AMG88XX'));
        const col = Number(asInt(index.items[1]!, 'AMG88XX'));
        if (row < 0 || row > 7 || col < 0 || col > 7)
          raise('IndexError', 'pixel out of range', 'pyIndex');
        // peterhinch's driver gives whole degrees.
        return BigInt(Math.round((self.state.pixels as number[])[row * 8 + col]!));
      },
    },
    { attrs: { width: 8n, height: 8n } },
  );
  return module('amg88xx', { AMG88XX: AMG });
}

// ---- max31865 -----------------------------------------------------------------------------

function max31865Module(host: PythonHost, board: PythonBoard, rt: Runtime, objects: Objects) {
  const MAX = defineClass(
    'MAX31865',
    (a, cls) => {
      arity('MAX31865', a, 1, 5);
      const id = objects.next++;
      const c = libCall(host, rt, 'Adafruit_MAX31865', id);
      const spi = arg(a, 0, 'spi');
      const isSpi = spi !== null && typeof spi === 'object' && spi.kind === 'object';
      // On the Pi-style board there's no machine.SPI: `MAX31865(cs)` uses the hardware port.
      const csArg = isSpi ? arg(a, 1, 'cs') : spi;
      const cs = checkPin(pinNumber(csArg, board, 'MAX31865'), board, 'MAX31865');
      if (isSpi) {
        const [sck, mosi, miso] = spiBusPins(host, rt, spi, 'MAX31865');
        c('new', [cs, mosi ?? -1, miso ?? -1, sck ?? -1]);
      } else c('new', [cs]);
      const first = isSpi ? 2 : 1;
      const wires = int(arg(a, first, 'wires'), 2, 'MAX31865');
      c('begin', [wires === 3 ? 1 : 0]);
      return object(cls, {
        call: c,
        nominal: asNumber(arg(a, first + 1, 'rtd_nominal') ?? 100, 'MAX31865'),
        reference: asNumber(arg(a, first + 2, 'ref_resistor') ?? 430, 'MAX31865'),
      });
    },
    {
      *read_rtd(self): Gen<Value> {
        return BigInt(yield* waitFor(rt, () => call(self)('readRTD')));
      },
      clear_faults: (self) => (call(self)('clearFault'), null),
    },
    {
      properties: {
        resistance: {
          *get(self): Gen<Value> {
            const raw = yield* waitFor(rt, () => call(self)('readRTD'));
            return (raw / 32768) * (self.state.reference as number);
          },
        },
        temperature: {
          *get(self): Gen<Value> {
            const s = self.state;
            return yield* waitFor(rt, () =>
              call(self)('temperature', [s.nominal as number, s.reference as number]),
            );
          },
        },
        fault: {
          get: (self) => {
            const f = Number(call(self)('readFault'));
            return tuple([0x80, 0x40, 0x20, 0x10, 0x08, 0x04].map((bit) => (f & bit) !== 0));
          },
        },
      },
    },
  );
  return module('max31865', { MAX31865: MAX });
}

// ---- pms5003 and mhz19: on a UART -----------------------------------------------------------

/** A UART to talk on: a `machine.UART` or pyserial `Serial`, or (on the Pi) a port's name. */
function uartPort(host: PythonHost, v: Value | undefined, name: string): string {
  if (
    v !== null &&
    typeof v === 'object' &&
    v.kind === 'object' &&
    typeof v.state.port === 'string'
  )
    return v.state.port;
  const device = v === undefined || v === null ? '/dev/serial0' : v;
  if (typeof device === 'string') {
    const port = host.uartOpen?.(device, 9600) ?? null;
    if (port !== null) return port;
  }
  return raise('TypeError', `${name} needs a UART`, 'pyType', { operation: name });
}

const bytesIn = (host: PythonHost, port: string): number[] =>
  Array.from(host.uartBuffer?.(port) ?? '', (c) => c.charCodeAt(0));
const takeBytes = (host: PythonHost, port: string, n: number) => host.uartTake?.(port, n);
const write = (host: PythonHost, rt: Runtime, port: string, bytes: readonly number[]) =>
  host.uartWrite?.(port, String.fromCharCode(...bytes), rt.now());

/** Waits (in short slices) until `ready` or `timeout` seconds have passed. */
function* waitBytes(rt: Runtime, ready: () => boolean, timeout: number): Gen<boolean> {
  const until = rt.now() + timeout;
  while (!ready()) {
    if (rt.now() >= until - 1e-12) return false;
    yield* rt.waitUntil(Math.min(until, rt.now() + 0.01));
  }
  return true;
}

function pms5003Module(host: PythonHost, rt: Runtime) {
  const sizes: Record<string, number> = { '1.0': 0, '2.5': 1, '10': 2, '10.0': 2 };
  const Data = defineClass(
    'PMS5003Data',
    () => raise('TypeError', 'PMS5003Data comes from read()', 'pyType', { operation: 'read' }),
    {
      pm_ug_per_m3: (self, a) => {
        const [size, atmospheric] = arity('pm_ug_per_m3', a, 1, 2);
        const env = truthy(atmospheric ?? a.keywords.get('atmospheric_environment') ?? false);
        const key = String(typeof size === 'number' ? size.toFixed(1) : size).replace(/\.0$/, '');
        const i = sizes[key] ?? sizes[`${key}.0`];
        if (i === undefined) raise('ValueError', 'size must be 1.0, 2.5 or 10', 'pyValue');
        return BigInt((self.state.values as number[])[(env ? 3 : 0) + i!]!);
      },
      pm_per_1l_air: (self, a) => {
        const size = asNumber(arity('pm_per_1l_air', a, 1)[0]!, 'pm_per_1l_air');
        const order = [0.3, 0.5, 1, 2.5, 5, 10];
        const i = order.indexOf(size);
        if (i < 0) raise('ValueError', 'size must be 0.3, 0.5, 1.0, 2.5, 5 or 10', 'pyValue');
        // The frame counts per 0.1 L.
        return BigInt((self.state.values as number[])[6 + i]! * 10);
      },
    },
  );
  const PMS = defineClass(
    'PMS5003',
    (a, cls) => {
      arity('PMS5003', a, 0, 1);
      const port = uartPort(host, arg(a, 0, 'uart') ?? a.keywords.get('device'), 'PMS5003');
      return object(cls, { port });
    },
    {
      *read(self): Gen<Value> {
        const port = self.state.port as string;
        let frame: number[] | null = null;
        const found = yield* waitBytes(
          rt,
          () => {
            const b = bytesIn(host, port);
            const start = b.findIndex((x, i) => x === 0x42 && b[i + 1] === 0x4d);
            if (start < 0) {
              if (b.length > 1) takeBytes(host, port, b.length - 1);
              return false;
            }
            if (start > 0) takeBytes(host, port, start);
            const rest = b.slice(start);
            if (rest.length < 4) return false;
            const len = (rest[2]! << 8) | rest[3]!;
            if (rest.length < 4 + len) return false;
            takeBytes(host, port, 4 + len);
            frame = len === 28 ? parsePmsFrame(rest.slice(0, 32)) : null;
            return frame !== null;
          },
          3,
        );
        if (!found || frame === null) raise('RuntimeError', 'PMS5003 read timeout', 'pyRuntime');
        return object(Data, { values: frame });
      },
      sleep: (self) => (
        write(host, rt, self.state.port as string, pmsCommand(PMS5003.SLEEP, 0)),
        null
      ),
      wake: (self) => (
        write(host, rt, self.state.port as string, pmsCommand(PMS5003.SLEEP, 1)),
        null
      ),
      passive_mode: (self) => (
        write(host, rt, self.state.port as string, pmsCommand(PMS5003.MODE, 0)),
        null
      ),
      active_mode: (self) => (
        write(host, rt, self.state.port as string, pmsCommand(PMS5003.MODE, 1)),
        null
      ),
      request: (self) => (
        write(host, rt, self.state.port as string, pmsCommand(PMS5003.READ, 0)),
        null
      ),
    },
  );
  return module('pms5003', { PMS5003: PMS, PMS5003Data: Data });
}

function mhz19Module(host: PythonHost, rt: Runtime) {
  /** Sends a command and waits up to 0.5 s for its answer. */
  function* ask(self: PyObject, cmd: number, data: readonly number[] = []): Gen<number[]> {
    const port = self.state.port as string;
    takeBytes(host, port, bytesIn(host, port).length);
    write(host, rt, port, mhz19Command(cmd, data));
    let answer: number[] | null = null;
    const ok = yield* waitBytes(
      rt,
      () => {
        const b = bytesIn(host, port);
        const start = b.indexOf(0xff);
        if (start > 0) takeBytes(host, port, start);
        if (start < 0 || b.length - start < 9) return false;
        answer = b.slice(start, start + 9);
        takeBytes(host, port, 9);
        return true;
      },
      0.5,
    );
    if (!ok || answer === null) raise('RuntimeError', 'MH-Z19 timeout', 'pyRuntime');
    const a = answer as number[];
    if (mhz19Checksum(a) !== a[8] || a[1] !== cmd)
      raise('RuntimeError', 'MH-Z19 checksum error', 'pyRuntime');
    return a;
  }
  function* read(self: PyObject): Gen<number[]> {
    const a = yield* ask(self, MHZ19.READ);
    self.state.ppm = (a[2]! << 8) | a[3]!;
    self.state.temp = a[4]! - 40;
    self.state.co2status = a[5]!;
    return a;
  }
  const M = defineClass(
    'MHZ19',
    (a, cls) => {
      arity('MHZ19', a, 0, 1);
      const port = uartPort(host, arg(a, 0, 'uart'), 'MHZ19');
      return object(cls, { port, ppm: 0, temp: 0, co2status: 0 });
    },
    {
      *get_data(self): Gen<Value> {
        yield* read(self);
        return 1n;
      },
      *read_co2(self): Gen<Value> {
        yield* read(self);
        return BigInt(self.state.ppm as number);
      },
      *read_temperature(self): Gen<Value> {
        yield* read(self);
        return BigInt(self.state.temp as number);
      },
      *zero_calibration(self): Gen<Value> {
        yield* ask(self, MHZ19.ZERO);
        return null;
      },
      *abc_on(self): Gen<Value> {
        yield* ask(self, MHZ19.ABC, [0xa0]);
        return null;
      },
      *abc_off(self): Gen<Value> {
        yield* ask(self, MHZ19.ABC, [0]);
        return null;
      },
    },
    {
      properties: {
        ppm: { get: (self) => BigInt(self.state.ppm as number) },
        temp: { get: (self) => BigInt(self.state.temp as number) },
        co2status: { get: (self) => BigInt(self.state.co2status as number) },
      },
    },
  );
  return module('mhz19', { MHZ19: M });
}

// ---- scd4x --------------------------------------------------------------------------------

function scd4xModule(host: PythonHost, rt: Runtime, objects: Objects, ownBus: OwnBus) {
  function* run(self: PyObject, m: string, args: readonly number[] = []): Gen<void> {
    if ((yield* waitFor(rt, () => call(self)(m, args))) !== 0) osError(5, 'EIO');
  }
  /** Reads a measurement if one is ready; the last one otherwise, as peter-l5's driver does. */
  function* measure(self: PyObject): Gen<number[]> {
    yield* run(self, 'getDataReadyFlag');
    if (Number(call(self)('getDataReadyFlag#0')) === 1) {
      yield* run(self, 'readMeasurement');
      self.state.last = [0, 1, 2].map((i) => Number(call(self)(`readMeasurement#${i}`)));
    }
    return self.state.last as number[];
  }
  const SCD = defineClass(
    'SCD4X',
    (a, cls) => {
      arity('SCD4X', a, 0, 2);
      needsI2c(arg(a, 0, 'i2c'), 'SCD4X', ownBus);
      const c = libCall(host, rt, 'SensirionI2CScd4x', objects.next++);
      c('begin', [0, int(arg(a, 1, 'address'), 0x62, 'SCD4X')]);
      return object(cls, { call: c, last: [0, 0, 0] });
    },
    {
      *start_periodic_measurement(self): Gen<Value> {
        yield* run(self, 'startPeriodicMeasurement');
        return null;
      },
      *start_low_periodic_measurement(self): Gen<Value> {
        yield* run(self, 'startLowPowerPeriodicMeasurement');
        return null;
      },
      *stop_periodic_measurement(self): Gen<Value> {
        yield* run(self, 'stopPeriodicMeasurement');
        return null;
      },
      *reinit(self): Gen<Value> {
        yield* run(self, 'reinit');
        return null;
      },
    },
    {
      properties: {
        data_ready: {
          *get(self): Gen<Value> {
            yield* run(self, 'getDataReadyFlag');
            return Number(call(self)('getDataReadyFlag#0')) === 1;
          },
        },
        CO2: {
          *get(self): Gen<Value> {
            return BigInt((yield* measure(self))[0]!);
          },
        },
        temperature: {
          *get(self): Gen<Value> {
            return (yield* measure(self))[1]!;
          },
        },
        relative_humidity: {
          *get(self): Gen<Value> {
            return (yield* measure(self))[2]!;
          },
        },
      },
    },
  );
  return module('scd4x', { SCD4X: SCD });
}

/** The modules by name, for `createModules`. */
export function bodyAirSensorModules(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
  ownBus: OwnBus,
): Readonly<Record<string, () => PyModule>> {
  return {
    mlx90614: () => mlx90614Module(host, rt, objects, ownBus),
    amg88xx: () => amg88xxModule(host, rt, objects, ownBus),
    max31865: () => max31865Module(host, board, rt, objects),
    pms5003: () => pms5003Module(host, rt),
    mhz19: () => mhz19Module(host, rt),
    scd4x: () => scd4xModule(host, rt, objects, ownBus),
  };
}
