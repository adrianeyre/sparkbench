import { hostArray, type HostArray } from '../mcu/machine';
import { crc8 } from '../temperature-sensors';
import type { Runtime } from './interpreter';
import {
  arg,
  checkPin,
  defineClass,
  fn,
  module,
  object,
  pinNumber,
  type Objects,
  type PythonBoard,
  type PythonHost,
} from './modules';
import { arity, asInt, iterate, toBytes } from './operations';
import {
  raise,
  truthy,
  type Gen,
  type PyClass,
  type PyModule,
  type PyObject,
  type Value,
} from './values';

/**
 * MicroPython drivers for the #238 temperature sensors (ADR-0112), on top of
 * the board's Built-in libraries (`temperature-libraries.ts`) as C's are,
 * with the calls of the drivers MicroPython ships and people use:
 *
 * - `onewire`: `OneWire(pin)` with `reset(required=False)`, `readbit`,
 *   `readbyte`, `readinto`, `write`, `writebit`, `writebyte`, `select_rom`,
 *   `scan` and `crc8`, and `OneWireError`, raised by `reset(True)` when no
 *   device answers (no pull-up, the wrong Pin).
 * - `ds18x20`: `DS18X20(ow)` with `scan`, `convert_temp`, `read_scratch`,
 *   `write_scratch`, `read_temp` and `resolution`, byte for byte as the
 *   driver talks to the probes.
 * - `max6675`: `MAX6675(sck, cs, so)` (micropython-hw-lib's driver) with
 *   `read`, `ready`, `refresh` and `error`.
 *
 * The Pi-style board reads 1-Wire through the kernel instead, so these are on
 * the MicroPython boards only. There, `w1thermsensor` reads the probes as the
 * kernel's `w1-gpio` and `w1_therm` drivers do, on GPIO 4:
 *
 * - `w1thermsensor`: `W1ThermSensor()` (the first probe) or
 *   `W1ThermSensor(sensor_id="0316a2795cff")`, `get_available_sensors()`,
 *   `id`, `get_temperature(unit)`, `get_temperatures(units)`, `Unit`, and
 *   `NoSensorFoundError` (no probe answers, as with no pull-up) and
 *   `SensorNotReadyError` (a probe that stops answering), also in
 *   `w1thermsensor.errors`.
 */

export const TEMPERATURE_MODULES = ['onewire', 'ds18x20', 'max6675'] as const;
/** The Pi-style board's 1-Wire drivers (#238). */
export const PI_TEMPERATURE_MODULES = ['w1thermsensor', 'w1thermsensor.errors'] as const;

const SEARCH_ROM = 0xf0;
const MATCH_ROM = 0x55;
const SKIP_ROM = 0xcc;
const CONVERT = 0x44;
const RD_SCRATCH = 0xbe;
const WR_SCRATCH = 0x4e;

const bytesValue = (bytes: readonly number[]): Value => ({
  kind: 'list',
  items: bytes.map((b) => BigInt(b & 0xff)),
});

/** A bytes-like value's bytes. */
const bytesOfValue = (v: Value, name: string): number[] =>
  Array.from(toBytes(v, name), (c) => c.charCodeAt(0) & 0xff);

const OneWireError: Value = { kind: 'exceptionClass', name: 'OneWireError' };

/** The 1-Wire line of a `OneWire` object, through the board's `OneWire` library. */
interface Line {
  reset(): boolean;
  readbit(): number;
  readbyte(): number;
  writebit(v: number): void;
  writebyte(v: number): void;
  select(rom: readonly number[]): void;
  /** Ends the transaction, so its trace is sent. */
  end(): void;
  scan(): number[][];
}

function lineOf(host: PythonHost, rt: Runtime, id: number): Line {
  const call = (method: string, args: (number | HostArray)[] = []) =>
    host.library?.(`OneWire.${method}`, id, args, rt.now());
  return {
    reset: () => call('reset') === 1,
    readbit: () => Number(call('read_bit') ?? 0) & 1,
    readbyte: () => Number(call('read') ?? 0) & 0xff,
    writebit: (v) => void call('write_bit', [v & 1]),
    writebyte: (v) => void call('write', [v & 0xff]),
    select: (rom) => void call('select', [hostArray([...rom])]),
    end: () => void call('depower'),
    scan() {
      call('reset_search');
      const found: number[][] = [];
      for (let i = 0; i < 0xff; i++) {
        const rom = [0, 0, 0, 0, 0, 0, 0, 0];
        if (call('search', [hostArray(rom, (k, v) => (rom[k] = v))]) !== 1) break;
        found.push(rom);
      }
      return found;
    },
  };
}

const lineFrom = (self: PyObject): Line => self.state.line as Line;

/** `reset(required)`: whether a device answered; OneWireError if one is required and none did. */
function resetLine(line: Line, required: boolean): boolean {
  const present = line.reset();
  if (required && !present)
    raise('OneWireError', '', 'pyRaise', { type: 'OneWireError', message: '' });
  return present;
}

// ---- onewire -------------------------------------------------------------------

function onewireModule(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): PyModule {
  const OneWire = defineClass(
    'OneWire',
    (a, cls) => {
      const pin = checkPin(
        pinNumber(arity('OneWire', a, 1)[0], board, 'OneWire'),
        board,
        'OneWire',
      );
      // Open drain: the board lets go of the line and the pull-up resistor lifts it.
      host.pinMode(pin, 'input', rt.now());
      const id = objects.next++;
      host.library?.('OneWire.new', id, [pin], rt.now());
      return object(cls, { pin, id, line: lineOf(host, rt, id) });
    },
    {
      reset: (self, a) => {
        const required = arg(a, 0, 'required');
        return resetLine(lineFrom(self), required !== undefined && truthy(required));
      },
      readbit: (self) => BigInt(lineFrom(self).readbit()),
      readbyte: (self) => BigInt(lineFrom(self).readbyte()),
      readinto: (self, a) => {
        const buf = arity('readinto', a, 1)[0]!;
        if (buf === null || typeof buf !== 'object' || buf.kind !== 'list')
          return raise('TypeError', 'readinto needs a bytearray', 'pyType', {
            operation: 'readinto',
          });
        for (let i = 0; i < buf.items.length; i++) buf.items[i] = BigInt(lineFrom(self).readbyte());
        return null;
      },
      write: (self, a) => {
        for (const b of bytesOfValue(arity('write', a, 1)[0]!, 'write'))
          lineFrom(self).writebyte(b);
        return null;
      },
      writebit: (self, a) => {
        lineFrom(self).writebit(Number(asInt(arity('writebit', a, 1)[0]!, 'writebit')));
        return null;
      },
      writebyte: (self, a) => {
        lineFrom(self).writebyte(Number(asInt(arity('writebyte', a, 1)[0]!, 'writebyte')));
        return null;
      },
      select_rom: (self, a) => {
        const rom = bytesOfValue(arity('select_rom', a, 1)[0]!, 'select_rom');
        const line = lineFrom(self);
        line.reset();
        line.select(rom);
        return null;
      },
      scan: (self) => {
        const line = lineFrom(self);
        const roms = line.scan();
        line.end();
        return { kind: 'list', items: roms.map(bytesValue) };
      },
      crc8: (_self, a) => BigInt(crc8(bytesOfValue(arity('crc8', a, 1)[0]!, 'crc8'))),
    },
    {
      attrs: {
        SEARCH_ROM: BigInt(SEARCH_ROM),
        MATCH_ROM: BigInt(MATCH_ROM),
        SKIP_ROM: BigInt(SKIP_ROM),
      },
    },
  );
  return module('onewire', { OneWire, OneWireError });
}

// ---- ds18x20 -------------------------------------------------------------------

function ds18x20Module(): PyModule {
  const needsOneWire = (v: Value | undefined): PyObject => {
    if (v !== null && typeof v === 'object' && v.kind === 'object' && v.cls.name === 'OneWire')
      return v;
    return raise('TypeError', 'DS18X20 needs a OneWire object', 'pyType', {
      operation: 'DS18X20',
    });
  };
  const owOf = (self: PyObject): Line => lineFrom(self.state.ow as PyObject);
  const readScratch = (self: PyObject, rom: readonly number[]): number[] => {
    const line = owOf(self);
    resetLine(line, true);
    line.reset();
    line.select(rom);
    line.writebyte(RD_SCRATCH);
    const buf = Array.from({ length: 9 }, () => line.readbyte());
    line.end();
    if (crc8(buf) !== 0)
      raise('Exception', 'CRC error', 'pyRaise', { type: 'Exception', message: 'CRC error' });
    return buf;
  };
  const writeScratch = (self: PyObject, rom: readonly number[], buf: readonly number[]) => {
    const line = owOf(self);
    resetLine(line, true);
    line.reset();
    line.select(rom);
    line.writebyte(WR_SCRATCH);
    for (const b of buf) line.writebyte(b);
    line.end();
  };
  const DS18X20 = defineClass(
    'DS18X20',
    (a, cls) => {
      const ow = needsOneWire(arity('DS18X20', a, 1)[0]);
      return object(cls, { ow });
    },
    {
      scan: (self) => {
        const line = owOf(self);
        const roms = line.scan().filter((rom) => [0x10, 0x22, 0x28].includes(rom[0]!));
        line.end();
        return { kind: 'list', items: roms.map(bytesValue) };
      },
      convert_temp: (self) => {
        const line = owOf(self);
        resetLine(line, true);
        line.writebyte(SKIP_ROM);
        line.writebyte(CONVERT);
        line.end();
        return null;
      },
      read_scratch: (self, a) =>
        bytesValue(
          readScratch(self, bytesOfValue(arity('read_scratch', a, 1)[0]!, 'read_scratch')),
        ),
      write_scratch: (self, a) => {
        const [rom, buf] = arity('write_scratch', a, 2);
        writeScratch(
          self,
          bytesOfValue(rom!, 'write_scratch'),
          bytesOfValue(buf!, 'write_scratch'),
        );
        return null;
      },
      read_temp: (self, a) => {
        const rom = bytesOfValue(arity('read_temp', a, 1)[0]!, 'read_temp');
        const buf = readScratch(self, rom);
        if (rom[0] === 0x10) {
          let t = buf[1] ? buf[0]! - 256 : buf[0]!;
          t = (t >> 1) - 0.25 + (buf[7]! - buf[6]!) / buf[7]!;
          return t;
        }
        let t = (buf[1]! << 8) | buf[0]!;
        if (t & 0x8000) t = -((t ^ 0xffff) + 1);
        return t / 16;
      },
      resolution: (self, a) => {
        const [romArg, bitsArg] = arity('resolution', a, 1, 2);
        const rom = bytesOfValue(romArg!, 'resolution');
        const buf = readScratch(self, rom);
        if (bitsArg === undefined || bitsArg === null) return BigInt(9 + ((buf[4]! >> 5) & 3));
        const bits = Number(asInt(bitsArg, 'resolution'));
        if (bits < 9 || bits > 12)
          raise('ValueError', 'resolution must be 9 to 12 bits', 'pyValue', { name: 'resolution' });
        writeScratch(self, rom, [buf[2]!, buf[3]!, ((bits - 9) << 5) | 0x1f]);
        return null;
      },
    },
  );
  return module('ds18x20', { DS18X20 });
}

// ---- w1thermsensor (Pi) ----------------------------------------------------------

/** The `w1-gpio` overlay's default data Pin: GPIO 4 (header Pin 7). */
export const W1_GPIO = 4;
/** How long `w1_therm` waits for a conversion (s), a 12-bit one. */
const W1_CONVERSION = 0.75;
/** The families `w1_therm` reads: DS18S20, DS1822 and DS18B20. */
const W1_FAMILIES = [0x10, 0x22, 0x28];

/** `Unit`'s values, as w1thermsensor's enum has them. */
const UNITS: Readonly<Record<string, (c: number) => number>> = {
  celsius: (c) => c,
  fahrenheit: (c) => (c * 9) / 5 + 32,
  kelvin: (c) => c + 273.15,
};

const W1_ERRORS = {
  W1ThermSensorError: { kind: 'exceptionClass', name: 'W1ThermSensorError' },
  NoSensorFoundError: { kind: 'exceptionClass', name: 'NoSensorFoundError' },
  SensorNotReadyError: { kind: 'exceptionClass', name: 'SensorNotReadyError' },
} satisfies Record<string, Value>;

const w1Raise = (type: string, message: string): never =>
  raise(type, message, 'pyRaise', { type, message });

/** The kernel's name for a probe: its 48-bit serial in hex, high byte first. */
const w1Id = (rom: readonly number[]) =>
  rom
    .slice(1, 7)
    .reverse()
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

function w1thermsensorModule(host: PythonHost, rt: Runtime, objects: Objects): PyModule {
  // The bus master on GPIO 4, made when the Program first looks for a probe.
  let master: Line | null = null;
  const line = (): Line => {
    if (master === null) {
      host.pinMode(W1_GPIO, 'input', rt.now());
      const id = objects.next++;
      host.library?.('OneWire.new', id, [W1_GPIO], rt.now());
      master = lineOf(host, rt, id);
    }
    return master;
  };
  const search = (): number[][] => {
    const l = line();
    const roms = l.scan().filter((rom) => W1_FAMILIES.includes(rom[0]!) && crc8(rom) === 0);
    l.end();
    return roms;
  };
  const notReady = (self: PyObject): never =>
    w1Raise(
      'SensorNotReadyError',
      `Sensor ${self.state.id as string} is not yet ready to read temperature`,
    );
  /** `w1_therm`'s read: Convert T, wait, then the scratchpad, checked by its CRC. */
  function* celsius(self: PyObject): Gen<number> {
    const rom = self.state.rom as number[];
    const l = line();
    if (!l.reset()) {
      l.end();
      return notReady(self);
    }
    l.select(rom);
    l.writebyte(CONVERT);
    l.end();
    yield* rt.sleep(W1_CONVERSION);
    if (!l.reset()) {
      l.end();
      return notReady(self);
    }
    l.select(rom);
    l.writebyte(RD_SCRATCH);
    const buf = Array.from({ length: 9 }, () => l.readbyte());
    l.end();
    if (crc8(buf) !== 0 || buf.every((b) => b === 0xff)) return notReady(self);
    if (rom[0] === 0x10) return (buf[1] ? buf[0]! - 256 : buf[0]!) / 2;
    let t = (buf[1]! << 8) | buf[0]!;
    if (t & 0x8000) t -= 0x10000;
    return t / 16;
  }
  const unitOf = (v: Value | undefined): ((c: number) => number) => {
    const name = v === undefined || v === null ? 'celsius' : v;
    if (typeof name === 'string' && UNITS[name]) return UNITS[name];
    return raise('ValueError', `unsupported unit ${String(name)}`, 'pyValue', {
      name: 'unit',
    });
  };
  const sensorFor = (cls: PyClass, rom: readonly number[]) =>
    object(cls, { rom: [...rom], id: w1Id(rom) });
  const W1ThermSensor: PyClass = defineClass(
    'W1ThermSensor',
    (a, cls) => {
      arity('W1ThermSensor', a, 0, 2);
      const wanted = arg(a, 1, 'sensor_id');
      const roms = search();
      if (wanted === undefined || wanted === null) {
        if (roms.length === 0) w1Raise('NoSensorFoundError', 'No W1 sensor found');
        return sensorFor(cls, roms[0]!);
      }
      const rom = roms.find((r) => w1Id(r) === String(wanted).toLowerCase());
      if (rom === undefined)
        w1Raise('NoSensorFoundError', `Could not find sensor with id ${String(wanted)}`);
      return sensorFor(cls, rom!);
    },
    {
      *get_temperature(self, a): Gen<Value> {
        arity('get_temperature', a, 0, 1);
        const convert = unitOf(arg(a, 0, 'unit'));
        return convert(yield* celsius(self));
      },
      *get_temperatures(self, a): Gen<Value> {
        const [units] = arity('get_temperatures', a, 1);
        const convert = [...iterate(units!)].map(unitOf);
        const c = yield* celsius(self);
        return { kind: 'list', items: convert.map((f) => f(c)) };
      },
      exists: (self) => search().some((r) => w1Id(r) === self.state.id),
    },
    {
      properties: {
        id: { get: (self) => self.state.id as string },
        name: { get: (self) => self.state.id as string },
      },
      repr: (self) => `W1ThermSensor(sensor_type=DS18B20, sensor_id='${self.state.id as string}')`,
      attrs: {
        // A class method: every probe the bus master finds.
        get_available_sensors: fn('get_available_sensors', (a) => {
          arity('get_available_sensors', a, 0, 1);
          return { kind: 'list', items: search().map((rom) => sensorFor(W1ThermSensor, rom)) };
        }),
      },
    },
  );
  const Unit = defineClass(
    'Unit',
    () => raise('TypeError', 'Unit is an enum', 'pyType', {}),
    {},
    {
      attrs: { DEGREES_C: 'celsius', DEGREES_F: 'fahrenheit', KELVIN: 'kelvin' },
    },
  );
  return module('w1thermsensor', { W1ThermSensor, Unit, ...W1_ERRORS });
}

// ---- max6675 -------------------------------------------------------------------

/** The driver's wait between conversions (ms). */
const MAX6675_PERIOD_MS = 220;

function max6675Module(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): PyModule {
  const ms = () => Math.floor(rt.now() * 1000);
  const call = (self: PyObject, method: string) =>
    host.library?.(`MAX6675.${method}`, self.state.id as number, [], rt.now());
  const ready = (self: PyObject) => ms() - (self.state.start as number) > MAX6675_PERIOD_MS;
  const MAX6675 = defineClass(
    'MAX6675',
    (a, cls) => {
      arity('MAX6675', a, 3);
      const pin = (i: number, name: string) =>
        checkPin(pinNumber(arg(a, i, name), board, 'MAX6675'), board, 'MAX6675');
      const sck = pin(0, 'sck');
      const cs = pin(1, 'cs');
      const so = pin(2, 'so');
      host.pinMode(sck, 'output', rt.now());
      host.pinMode(cs, 'output', rt.now());
      host.pinMode(so, 'input', rt.now());
      const id = objects.next++;
      host.library?.('MAX6675.new', id, [sck, cs, so], rt.now());
      // The driver starts a conversion at once (`refresh`).
      return object(cls, { id, start: ms(), data: 0, error: 0 });
    },
    {
      refresh: (self) => {
        self.state.start = ms();
        return null;
      },
      ready: (self) => ready(self),
      error: (self) => BigInt(self.state.error as number),
      read: (self): Value => {
        if (ready(self)) {
          const word = Number(call(self, 'readRaw') ?? 0xffff);
          self.state.start = ms();
          self.state.error = (word & 0x4) >> 2;
          self.state.data = (word >> 3) * 0.25;
        }
        return self.state.data as number;
      },
    },
    { attrs: { MEASUREMENT_PERIOD_MS: BigInt(MAX6675_PERIOD_MS) } },
  );
  return module('max6675', { MAX6675 });
}

export function temperatureModules(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): Record<string, () => PyModule> {
  return {
    onewire: () => onewireModule(host, board, rt, objects),
    ds18x20: () => ds18x20Module(),
    max6675: () => max6675Module(host, board, rt, objects),
    w1thermsensor: () => w1thermsensorModule(host, rt, objects),
    'w1thermsensor.errors': () => module('w1thermsensor.errors', W1_ERRORS),
  };
}
