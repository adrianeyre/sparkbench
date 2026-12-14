import { I2C_BYTE_TIME } from '../expander-libraries';
import { ADS1115_RANGES } from '../expanders';
import type { Runtime } from './interpreter';
import { arg, defineClass, module, object, osError, type OwnBus, type PythonHost } from './modules';
import { arity, asInt } from './operations';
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
 * The #245 drivers for Python boards (ADR-0105), whose calls mirror the
 * MicroPython drivers people use: mcauser's `pcf8574` and `mcp23017`,
 * robert-hh's `ads1x15` and wayoda's `mcp4725`. Each takes a `machine.I2C`
 * and talks to its chip byte by byte through the board's `Wire`, as the real
 * ones do through `I2C.writeto` and `readfrom_into`, so with nothing
 * answering they raise `OSError`. Every call takes its bytes' time on the bus
 * at 100 kHz. On the Pi-style board, with no `machine.I2C`, they take no bus
 * (or None) and use the board's own (`OwnBus`).
 *
 * The 24LC256 needs no driver: `I2C.writeto_mem` and `readfrom_mem` with
 * `addrsize=16` reach it.
 */

export const EXPANDER_PYTHON_MODULES = ['pcf8574', 'mcp23017', 'ads1x15', 'mcp4725'] as const;

const int = (n: number): Value => BigInt(Math.trunc(n));
const hex = (n: number) => `0x${n.toString(16)}`;

/** Bytes over the board's I2C bus, raising OSError as `machine.I2C` does, and their time. */
function busOf(host: PythonHost, rt: Runtime) {
  const lib = (name: string, args: readonly (number | string)[] = []) =>
    host.library?.(name, 0, args, rt.now());
  let bytes = 0;
  const write = (address: number, data: readonly number[]) => {
    if (!host.library) return osError(5, 'EIO');
    bytes += data.length + 1;
    lib('TwoWire.beginTransmission', [address]);
    for (const b of data) lib('TwoWire.write', [b & 0xff]);
    const result = lib('TwoWire.endTransmission');
    if (result === 2) osError(19, 'ENODEV');
    if (result !== 0) osError(5, 'EIO');
  };
  const read = (address: number, count: number): number[] => {
    if (!host.library) return osError(5, 'EIO');
    bytes += count + 1;
    const got = Number(lib('TwoWire.requestFrom', [address, count]) ?? 0);
    if (got === 0 && count > 0) osError(19, 'ENODEV');
    const out: number[] = [];
    for (let i = 0; i < got; i++) out.push(Number(lib('TwoWire.read')) & 0xff);
    return out;
  };
  /** Waits for the bytes sent since the last wait to have crossed the bus. */
  function* settle(): Gen<null> {
    const t = bytes * I2C_BYTE_TIME;
    bytes = 0;
    if (t > 0) yield* rt.sleep(t);
    return null;
  }
  /** Whether a device answers at `address` (`I2C.scan()`). */
  const present = (address: number) => (host.i2cScan?.(rt.now()) ?? []).includes(address);
  return { write, read, settle, present };
}
type Bus = ReturnType<typeof busOf>;

/** The driver's I2C argument: a `machine.I2C` or `SoftI2C`, or none for the board's own. */
function needsI2c(v: Value | undefined, name: string, ownBus: OwnBus): void {
  if (ownBus(v)) return;
  const ok =
    v !== null &&
    typeof v === 'object' &&
    v.kind === 'object' &&
    (v.cls.name === 'I2C' || v.cls.name === 'SoftI2C');
  if (!ok) raise('TypeError', `${name} needs an I2C object`, 'pyType', { operation: name });
}

const notFound = (chip: string, address: number): never =>
  raise('OSError', `${chip} not found at I2C address ${hex(address)}`, 'pyOS', { errno: 19 });

/** A method that talks on the bus, then waits out its bytes. */
const timed = (bus: Bus, f: (self: PyObject, a: Args) => Value) =>
  function* (self: PyObject, a: Args): Gen<Value> {
    const result = f(self, a);
    yield* bus.settle();
    return result;
  };

// ---- pcf8574 -----------------------------------------------------------------------------

function pcf8574Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const bus = busOf(host, rt);
  const address = (self: PyObject) => self.state.address as number;
  const read = (self: PyObject) => {
    self.state.port = bus.read(address(self), 1)[0] ?? 0;
    return self.state.port as number;
  };
  const write = (self: PyObject) => bus.write(address(self), [self.state.port as number]);
  const pinOf = (v: Value | undefined) => {
    const pin = Number(asInt(v ?? 0n, 'pin'));
    if (pin < 0 || pin > 7)
      raise('ValueError', `Invalid pin ${pin}. Use 0-7.`, 'pyValue', { name: 'pin' });
    return pin;
  };
  const PCF8574 = defineClass(
    'PCF8574',
    (a, cls) => {
      arity('PCF8574', a, 0, 2);
      needsI2c(arg(a, 0, 'i2c'), 'PCF8574', ownBus);
      const addr = arg(a, 1, 'address');
      return object(cls, {
        address: addr === undefined ? 0x20 : Number(asInt(addr, 'PCF8574')) & 0x7f,
        port: 0,
      });
    },
    {
      check: (self) => (bus.present(address(self)) ? true : notFound('PCF8574', address(self))),
      pin: timed(bus, (self, a) => {
        const [p, value] = arity('pin', a, 1, 2);
        const pin = pinOf(p);
        if (value === undefined || value === null) return int((read(self) >> pin) & 1);
        const port = self.state.port as number;
        self.state.port = truthy(value) ? port | (1 << pin) : port & ~(1 << pin);
        write(self);
        return null;
      }),
      toggle: timed(bus, (self, a) => {
        const pin = pinOf(arity('toggle', a, 1)[0]);
        self.state.port = (self.state.port as number) ^ (1 << pin);
        write(self);
        return null;
      }),
    },
    {
      properties: {
        port: {
          *get(self): Gen<Value> {
            const value = read(self);
            yield* bus.settle();
            return int(value);
          },
          *set(self, value): Gen<Value> {
            self.state.port = Number(asInt(value, 'port')) & 0xff;
            write(self);
            yield* bus.settle();
            return null;
          },
        },
      },
    },
  );
  return module('pcf8574', { PCF8574 });
}

// ---- mcp23017 ----------------------------------------------------------------------------

const MCP = {
  IODIR: 0x00,
  IPOL: 0x02,
  GPINTEN: 0x04,
  DEFVAL: 0x06,
  INTCON: 0x08,
  IOCON: 0x0a,
  GPPU: 0x0c,
  INTF: 0x0e,
  INTCAP: 0x10,
  GPIO: 0x12,
  OLAT: 0x14,
} as const;

/** The Port properties, by name: the register and whether a Program may write it. */
const PORT_REGISTERS: readonly (readonly [string, number, boolean])[] = [
  ['mode', MCP.IODIR, true],
  ['input_polarity', MCP.IPOL, true],
  ['interrupt_enable', MCP.GPINTEN, true],
  ['default_value', MCP.DEFVAL, true],
  ['interrupt_compare_default', MCP.INTCON, true],
  ['io_config', MCP.IOCON, true],
  ['pullup', MCP.GPPU, true],
  ['interrupt_flag', MCP.INTF, false],
  ['interrupt_captured', MCP.INTCAP, false],
  ['gpio', MCP.GPIO, true],
  ['output_latch', MCP.OLAT, true],
];

function mcp23017Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const bus = busOf(host, rt);
  const chip = (port: PyObject) => port.state.chip as PyObject;
  const readReg = (device: PyObject, register: number) => {
    const at = device.state.address as number;
    bus.write(at, [register]);
    return bus.read(at, 1)[0] ?? 0;
  };
  const writeReg = (device: PyObject, register: number, value: number) =>
    bus.write(device.state.address as number, [register, value & 0xff]);
  const reg = (port: PyObject, register: number) => register + (port.state.port as number);
  /** Sets or clears one bit of a port's register, reading it first (`_flip_bit`). */
  const flip = (port: PyObject, register: number, on: boolean, bit: number) => {
    const old = readReg(chip(port), reg(port, register));
    writeReg(chip(port), reg(port, register), on ? old | (1 << bit) : old & ~(1 << bit));
  };

  const Port = defineClass(
    'Port',
    () => raise('TypeError', 'Port is made by MCP23017', 'pyType', { operation: 'Port' }),
    {},
    {
      properties: Object.fromEntries(
        PORT_REGISTERS.map(([name, register, writable]) => [
          name,
          {
            *get(self: PyObject): Gen<Value> {
              const value = readReg(chip(self), reg(self, register));
              yield* bus.settle();
              return int(value);
            },
            ...(writable && {
              *set(self: PyObject, value: Value): Gen<Value> {
                writeReg(chip(self), reg(self, register), Number(asInt(value, name)));
                yield* bus.settle();
                return null;
              },
            }),
          },
        ]),
      ),
    },
  );

  const portOf = (device: PyObject, pin: number) =>
    (pin < 8 ? device.state.porta : device.state.portb) as PyObject;
  const checkPin = (v: Value | undefined) => {
    const pin = Number(asInt(v ?? 0n, 'pin'));
    if (pin < 0 || pin > 15)
      raise('ValueError', `Invalid pin ${pin}. Use 0-15.`, 'pyValue', { name: 'pin' });
    return pin;
  };
  /** `MCP23017.pin(...)`: each keyword given sets that bit; with no value, it reads the Pin. */
  const pin = (device: PyObject, a: Args) => {
    const n = checkPin(arg(a, 0, 'pin'));
    const port = portOf(device, n);
    const bit = n % 8;
    const set = (index: number, name: string, register: number) => {
      const v = arg(a, index, name);
      if (v !== undefined && v !== null) flip(port, register, truthy(v), bit);
      return v;
    };
    set(1, 'mode', MCP.IODIR);
    const value = set(2, 'value', MCP.GPIO);
    set(3, 'pullup', MCP.GPPU);
    set(4, 'polarity', MCP.IPOL);
    set(5, 'interrupt_enable', MCP.GPINTEN);
    set(6, 'interrupt_compare_default', MCP.INTCON);
    set(7, 'default_value', MCP.DEFVAL);
    if (value === undefined || value === null)
      return ((readReg(device, reg(port, MCP.GPIO)) >> bit) & 1) === 1;
    return null;
  };

  const VirtualPin = defineClass(
    'VirtualPin',
    () =>
      raise('TypeError', 'VirtualPin is made by MCP23017', 'pyType', { operation: 'VirtualPin' }),
    {
      value: timed(bus, (self, a) =>
        pin(self.state.chip as PyObject, {
          args: [int(self.state.pin as number)],
          keywords: new Map(a.args[0] === undefined ? [] : [['value', a.args[0]]]),
        }),
      ),
      input: timed(bus, (self, a) => {
        const pull = arg(a, 0, 'pull');
        pin(self.state.chip as PyObject, {
          args: [int(self.state.pin as number), 1n],
          keywords: new Map(pull === undefined || pull === null ? [] : [['pullup', pull]]),
        });
        return null;
      }),
      output: timed(bus, (self, a) => {
        const v = arg(a, 0, 'val');
        pin(self.state.chip as PyObject, {
          args: [int(self.state.pin as number), 0n],
          keywords: new Map(v === undefined || v === null ? [] : [['value', v]]),
        });
        return null;
      }),
    },
    {
      callable: timed(bus, (self, a) =>
        pin(self.state.chip as PyObject, {
          args: [int(self.state.pin as number)],
          keywords: new Map(a.args[0] === undefined ? [] : [['value', a.args[0]]]),
        }),
      ),
    },
  );

  const IOCON_BITS: readonly (readonly [string, number])[] = [
    ['bank', 0x80],
    ['interrupt_mirror', 0x40],
    ['sequential_operation', 0x20],
    ['sda_slew', 0x10],
    ['interrupt_open_drain', 0x04],
    ['interrupt_polarity', 0x02],
  ];

  const MCP23017: PyClass = defineClass(
    'MCP23017',
    function* (a, cls): Gen<Value> {
      arity('MCP23017', a, 0, 2);
      needsI2c(arg(a, 0, 'i2c'), 'MCP23017', ownBus);
      const addr = arg(a, 1, 'address');
      const address = addr === undefined ? 0x20 : Number(asInt(addr, 'MCP23017')) & 0x7f;
      const self = object(cls, { address, pins: new Map<number, PyObject>() });
      self.state.porta = object(Port, { chip: self, port: 0 });
      self.state.portb = object(Port, { chip: self, port: 1 });
      // As the driver: it must answer, then IOCON goes to its defaults.
      if (!bus.present(address)) notFound('MCP23017', address);
      writeReg(self, MCP.IOCON, 0);
      yield* bus.settle();
      return self;
    },
    {
      init: timed(bus, (self) => {
        const address = self.state.address as number;
        if (!bus.present(address)) notFound('MCP23017', address);
        writeReg(self, MCP.IOCON, 0);
        return null;
      }),
      config: timed(bus, (self, a) => {
        let iocon = readReg(self, MCP.IOCON);
        for (const [name, bit] of IOCON_BITS) {
          const v = a.keywords.get(name);
          if (v === undefined || v === null) continue;
          iocon = truthy(v) ? iocon | bit : iocon & ~bit;
        }
        writeReg(self, MCP.IOCON, iocon);
        return null;
      }),
      pin: timed(bus, (self, a) => pin(self, a)),
      interrupt_triggered_gpio: timed(bus, (self, a) => {
        const p = Number(asInt(arity('interrupt_triggered_gpio', a, 1)[0]!, 'port'));
        return int(readReg(self, MCP.INTF + (p ? 1 : 0)));
      }),
      interrupt_captured_gpio: timed(bus, (self, a) => {
        const p = Number(asInt(arity('interrupt_captured_gpio', a, 1)[0]!, 'port'));
        return int(readReg(self, MCP.INTCAP + (p ? 1 : 0)));
      }),
    },
    {
      properties: {
        porta: { get: (self) => self.state.porta as PyObject },
        portb: { get: (self) => self.state.portb as PyObject },
        // The same registers as 16-bit values: port A low, port B high.
        ...Object.fromEntries(
          PORT_REGISTERS.map(([name, register, writable]) => [
            name,
            {
              *get(self: PyObject): Gen<Value> {
                const value = readReg(self, register) | (readReg(self, register + 1) << 8);
                yield* bus.settle();
                return int(value);
              },
              ...(writable && {
                *set(self: PyObject, value: Value): Gen<Value> {
                  const v = Number(asInt(value, name));
                  writeReg(self, register, v & 0xff);
                  writeReg(self, register + 1, (v >> 8) & 0xff);
                  yield* bus.settle();
                  return null;
                },
              }),
            },
          ]),
        ),
      },
      items: {
        get(self, index) {
          const n = checkPin(index);
          const pins = self.state.pins as Map<number, PyObject>;
          let p = pins.get(n);
          if (p === undefined) {
            p = object(VirtualPin, { chip: self, pin: n });
            pins.set(n, p);
          }
          return p;
        },
        length: () => 16,
        values: (self) =>
          Array.from({ length: 16 }, (_, n) => object(VirtualPin, { chip: self, pin: n })),
      },
    },
  );
  return module('mcp23017', { MCP23017 });
}

// ---- ads1x15 -----------------------------------------------------------------------------

/** `(channel1, channel2)` → MUX bits, as the driver's `_CHANNELS`. */
const ADS_CHANNELS: Readonly<Record<string, number>> = {
  '0,': 0x4000,
  '1,': 0x5000,
  '2,': 0x6000,
  '3,': 0x7000,
  '0,1': 0x0000,
  '0,3': 0x1000,
  '1,3': 0x2000,
  '2,3': 0x3000,
};
const ADS_OS = 0x8000;
const ADS_SINGLE = 0x0100;
const ADS_QUE_NONE = 0x0003;
const ADS_LATCH = 0x0004;

function ads1x15Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const bus = busOf(host, rt);
  const writeRegister = (self: PyObject, register: number, value: number) =>
    bus.write(self.state.address as number, [register, (value >> 8) & 0xff, value & 0xff]);
  const readRegister = (self: PyObject, register: number) => {
    const at = self.state.address as number;
    bus.write(at, [register]);
    const [hi = 0, lo = 0] = bus.read(at, 2);
    return (hi << 8) | lo;
  };
  const mux = (a: Args, first: number) => {
    const c1 = Number(asInt(arg(a, first, 'channel1') ?? 0n, 'channel1'));
    const v2 = arg(a, first + 1, 'channel2');
    const c2 = v2 === undefined || v2 === null ? '' : String(asInt(v2, 'channel2'));
    const bits = ADS_CHANNELS[`${c1},${c2}`];
    if (bits === undefined)
      raise('KeyError', `(${c1}, ${c2 || 'None'})`, 'pyValue', { name: 'channel1' });
    return bits!;
  };
  const rateOf = (a: Args) => {
    const r = Number(asInt(arg(a, 0, 'rate') ?? 4n, 'rate'));
    if (r < 0 || r > 7)
      raise('IndexError', 'tuple index out of range', 'pyValue', { name: 'rate' });
    return r << 5;
  };
  const gainOf = (self: PyObject) => (self.state.gain as number) << 9;
  /** The driver's result: 16 bits signed, or the ADS1015's top 12. */
  const result = (self: PyObject, raw: number) => {
    const shift = self.state.shift as number;
    if (shift === 0) return raw < 32768 ? raw : raw - 65536;
    const v = raw >> shift;
    return v > 0x7ff ? v - 0x1000 : v;
  };

  const ads = (name: string, shift: number) =>
    defineClass(
      name,
      (a, cls) => {
        arity(name, a, 0, 3);
        needsI2c(arg(a, 0, 'i2c'), name, ownBus);
        const addr = arg(a, 1, 'address');
        const gain = Number(asInt(arg(a, 2, 'gain') ?? 1n, name));
        if (gain < 0 || gain > 5)
          raise('IndexError', 'tuple index out of range', 'pyValue', { name: 'gain' });
        return object(cls, {
          address: addr === undefined ? 0x48 : Number(asInt(addr, name)) & 0x7f,
          gain,
          shift,
          mode: 0,
        });
      },
      {
        raw_to_v: (self, a) => {
          const raw = Number(asInt(arity('raw_to_v', a, 1)[0]!, 'raw_to_v'));
          return (raw * ADS1115_RANGES[self.state.gain as number]!) / (32768 >> shift);
        },
        *read(self, a): Gen<Value> {
          arity('read', a, 0, 3);
          writeRegister(
            self,
            1,
            ADS_QUE_NONE | rateOf(a) | ADS_SINGLE | ADS_OS | gainOf(self) | mux(a, 1),
          );
          yield* bus.settle();
          // As the driver: wait 1 ms at a time until the conversion is done.
          while (!(readRegister(self, 1) & ADS_OS)) {
            yield* bus.settle();
            yield* rt.sleep(1e-3);
          }
          const raw = readRegister(self, 0);
          yield* bus.settle();
          return int(result(self, raw));
        },
        set_conv: (self, a) => {
          arity('set_conv', a, 0, 3);
          self.state.mode =
            ADS_QUE_NONE | rateOf(a) | ADS_SINGLE | ADS_OS | gainOf(self) | mux(a, 1);
          return null;
        },
        read_rev: timed(bus, (self) => {
          // The last conversion's result, then the next one started.
          const raw = readRegister(self, 0);
          writeRegister(self, 1, self.state.mode as number);
          return int(result(self, raw));
        }),
        alert_start: timed(bus, (self, a) => {
          arity('alert_start', a, 0, 6);
          const high = Number(asInt(arg(a, 3, 'threshold_high') ?? 0x4000n, 'alert_start'));
          const low = Number(asInt(arg(a, 4, 'threshold_low') ?? 0n, 'alert_start'));
          const latched = truthy(arg(a, 5, 'latched') ?? false);
          writeRegister(self, 2, low & 0xffff);
          writeRegister(self, 3, high & 0xffff);
          writeRegister(self, 1, (latched ? ADS_LATCH : 0) | rateOf(a) | gainOf(self) | mux(a, 1));
          return null;
        }),
        conversion_start: timed(bus, (self, a) => {
          arity('conversion_start', a, 0, 3);
          writeRegister(self, 2, 0);
          writeRegister(self, 3, 0x8000);
          writeRegister(self, 1, rateOf(a) | gainOf(self) | mux(a, 1));
          return null;
        }),
        alert_read: timed(bus, (self) => int(result(self, readRegister(self, 0)))),
      },
      {
        properties: {
          gain: {
            get: (self) => int(self.state.gain as number),
            set: (self, v) => {
              self.state.gain = Math.max(0, Math.min(5, Number(asInt(v, 'gain'))));
              return null;
            },
          },
        },
      },
    );
  return module('ads1x15', { ADS1115: ads('ADS1115', 0), ADS1015: ads('ADS1015', 4) });
}

// ---- mcp4725 -----------------------------------------------------------------------------

const POWER_DOWN = ['Off', '1k', '100k', '500k'] as const;

function mcp4725Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const bus = busOf(host, rt);
  const BUS_ADDRESS = [0x62, 0x63, 0x64, 0x65, 0x66, 0x67];
  const MCP4725 = defineClass(
    'MCP4725',
    (a, cls) => {
      arity('MCP4725', a, 0, 2);
      needsI2c(arg(a, 0, 'i2c'), 'MCP4725', ownBus);
      const addr = arg(a, 1, 'address');
      return object(cls, {
        address: addr === undefined ? BUS_ADDRESS[0] : Number(asInt(addr, 'MCP4725')) & 0x7f,
      });
    },
    {
      write: timed(bus, (self, a) => {
        let value = Number(asInt(arity('write', a, 1)[0]!, 'write'));
        if (value < 0) value = 0;
        value &= 0xfff;
        bus.write(self.state.address as number, [(value >> 8) & 0xff, value & 0xff]);
        return true;
      }),
      read: timed(bus, (self) => {
        const [b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0] = bus.read(self.state.address as number, 5);
        return {
          kind: 'tuple',
          items: [
            (b0 & 0x80) === 0,
            POWER_DOWN[(b0 >> 1) & 3]!,
            int(((b1 << 8) | b2) >> 4),
            POWER_DOWN[(b3 >> 5) & 3]!,
            int(((b3 & 0x0f) << 8) | b4),
          ],
        };
      }),
      config: timed(bus, (self, a) => {
        arity('config', a, 0, 3);
        const pd = arg(a, 0, 'power_down') ?? 'Off';
        const mode = POWER_DOWN.indexOf(String(pd) as (typeof POWER_DOWN)[number]);
        if (mode < 0) raise('KeyError', String(pd), 'pyValue', { name: 'power_down' });
        const value = Number(asInt(arg(a, 1, 'value') ?? 0n, 'config'));
        let conf = 0x40 | (mode << 1);
        if (truthy(arg(a, 2, 'eeprom') ?? false)) conf |= 0x60;
        bus.write(self.state.address as number, [conf, (value >> 4) & 0xff, (value & 0x0f) << 4]);
        return true;
      }),
    },
  );
  return module('mcp4725', {
    MCP4725,
    BUS_ADDRESS: { kind: 'list', items: BUS_ADDRESS.map((n) => int(n)) },
  });
}

/** The modules by name, for `createModules`. */
export function expanderModules(
  host: PythonHost,
  rt: Runtime,
  ownBus: OwnBus,
): Readonly<Record<string, () => PyModule>> {
  return {
    pcf8574: () => pcf8574Module(host, rt, ownBus),
    mcp23017: () => mcp23017Module(host, rt, ownBus),
    ads1x15: () => ads1x15Module(host, rt, ownBus),
    mcp4725: () => mcp4725Module(host, rt, ownBus),
  };
}
