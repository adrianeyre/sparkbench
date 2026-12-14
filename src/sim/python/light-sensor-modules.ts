import { colourTemperature } from '../light-sensor-libraries';
import { APDS9960, decodeGesture, TCS34725 } from '../light-sensors';
import type { Runtime } from './interpreter';
import { arg, defineClass, module, object, osError, type OwnBus, type PythonHost } from './modules';
import { arity, asInt, asNumber } from './operations';
import { raise, truthy, type Gen, type PyModule, type PyObject, type Value } from './values';

/**
 * The light and colour sensor drivers for MicroPython boards (#237,
 * ADR-0092), whose calls mirror the drivers people use: `bh1750` (PinkInk's
 * `BH1750`), `tcs34725` (Adafruit's MicroPython `TCS34725`) and `apds9960`
 * (liske's `uAPDS9960`, with its constants also in `apds9960.const`). Each
 * takes a `machine.I2C` and talks to its chip byte by byte through the
 * board's `Wire`, as the real ones do through `I2C.writeto` and
 * `readfrom`, so with nothing answering they raise `OSError`. On the
 * Pi-style board, with no `machine.I2C`, they take no bus and use the board's
 * own (`OwnBus`), as `veml6070` does.
 */

export const LIGHT_SENSOR_MODULES = ['bh1750', 'tcs34725', 'apds9960', 'apds9960.const'] as const;

/** Bytes over the board's I2C bus, raising OSError as `machine.I2C` does. */
function bus(host: PythonHost, rt: Runtime) {
  const lib = (name: string, args: readonly (number | string)[] = []) =>
    host.library?.(name, 0, args, rt.now());
  const write = (address: number, bytes: readonly number[]) => {
    if (!host.library) return osError(5, 'EIO');
    lib('TwoWire.beginTransmission', [address]);
    for (const b of bytes) lib('TwoWire.write', [b & 0xff]);
    const result = lib('TwoWire.endTransmission');
    if (result === 2) osError(19, 'ENODEV');
    if (result !== 0) osError(5, 'EIO');
  };
  const read = (address: number, count: number): number[] => {
    if (!host.library) return osError(5, 'EIO');
    const got = Number(lib('TwoWire.requestFrom', [address, count]) ?? 0);
    if (got === 0 && count > 0) osError(19, 'ENODEV');
    const out: number[] = [];
    for (let i = 0; i < got; i++) out.push(Number(lib('TwoWire.read')) & 0xff);
    return out;
  };
  return { write, read };
}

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

const int = (n: number): Value => BigInt(Math.trunc(n));

// ---- bh1750 ------------------------------------------------------------------------------

function bh1750Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = bus(host, rt);
  const MODES = {
    PWR_OFF: 0x00,
    PWR_ON: 0x01,
    RESET: 0x07,
    CONT_LOWRES: 0x13,
    CONT_HIRES_1: 0x10,
    CONT_HIRES_2: 0x11,
    ONCE_HIRES_1: 0x20,
    ONCE_HIRES_2: 0x21,
    ONCE_LOWRES: 0x23,
  };
  const setMode = (self: PyObject, mode: number) => {
    self.state.mode = mode;
    i2c.write(self.state.addr as number, [mode]);
  };
  const BH1750 = defineClass(
    'BH1750',
    (a, cls) => {
      arity('BH1750', a, 0, 2);
      const b = arg(a, 0, 'bus');
      const addr = arg(a, 1, 'addr');
      needsI2c(b, 'BH1750', ownBus);
      const self = object(cls, {
        addr: addr === undefined ? 0x23 : Number(asInt(addr, 'BH1750')) & 0x7f,
        mode: null,
      });
      // As the driver: off, then reset (power on, then reset).
      setMode(self, MODES.PWR_OFF);
      setMode(self, MODES.PWR_ON);
      setMode(self, MODES.RESET);
      return self;
    },
    {
      off: (self) => (setMode(self, MODES.PWR_OFF), null),
      on: (self) => (setMode(self, MODES.PWR_ON), null),
      reset: (self) => {
        setMode(self, MODES.PWR_ON);
        setMode(self, MODES.RESET);
        return null;
      },
      set_mode: (self, a) => (
        setMode(self, Number(asInt(arity('set_mode', a, 1)[0]!, 'set_mode'))),
        null
      ),
      *luminance(self, a): Gen<Value> {
        const mode = Number(asInt(arity('luminance', a, 1)[0]!, 'luminance'));
        // A continuous mode is set once; a one-time mode every time.
        if (mode & 0x10 && mode !== self.state.mode) setMode(self, mode);
        if (mode & 0x20) setMode(self, mode);
        yield* rt.sleep(mode === 0x13 || mode === 0x23 ? 0.024 : 0.18);
        const data = i2c.read(self.state.addr as number, 2);
        const factor = mode === 0x11 || mode === 0x21 ? 2 : 1;
        return ((data[0]! << 8) | data[1]!) / (1.2 * factor);
      },
    },
    { attrs: Object.fromEntries(Object.entries(MODES).map(([k, v]) => [k, BigInt(v)])) },
  );
  return module('bh1750', { BH1750 });
}

// ---- tcs34725 -------------------------------------------------------------------------------

const TCS_GAINS = [1, 4, 16, 60];

function tcs34725Module(host: PythonHost, rt: Runtime, ownBus: OwnBus): PyModule {
  const i2c = bus(host, rt);
  const reg8 = (self: PyObject, reg: number, value?: number): number | null => {
    const addr = self.state.address as number;
    if (value !== undefined) {
      i2c.write(addr, [TCS34725.command | reg, value & 0xff]);
      return null;
    }
    i2c.write(addr, [TCS34725.command | reg]);
    return i2c.read(addr, 1)[0] ?? 0;
  };
  const reg16 = (self: PyObject, reg: number): number => {
    const addr = self.state.address as number;
    i2c.write(addr, [TCS34725.command | reg]);
    const b = i2c.read(addr, 2);
    return (b[0] ?? 0) | ((b[1] ?? 0) << 8);
  };
  function* active(self: PyObject, value: boolean): Gen<void> {
    if (self.state.active === value) return;
    self.state.active = value;
    const enable = reg8(self, TCS34725.ENABLE)!;
    if (value) {
      reg8(self, TCS34725.ENABLE, enable | TCS34725.PON);
      yield* rt.sleep(0.003);
      reg8(self, TCS34725.ENABLE, enable | TCS34725.PON | TCS34725.AEN);
    } else {
      reg8(self, TCS34725.ENABLE, enable & ~(TCS34725.PON | TCS34725.AEN));
    }
  }
  const integration = (self: PyObject, ms: number) => {
    const value = Math.min(614.4, Math.max(2.4, ms));
    const cycles = Math.trunc(value / 2.4);
    self.state.integration = cycles * 2.4;
    reg8(self, TCS34725.ATIME, 256 - cycles);
  };
  const TCS = defineClass(
    'TCS34725',
    (a, cls) => {
      arity('TCS34725', a, 0, 2);
      const b = arg(a, 0, 'i2c');
      const address = arg(a, 1, 'address');
      needsI2c(b, 'TCS34725', ownBus);
      const self = object(cls, {
        address: address === undefined ? 0x29 : Number(asInt(address, 'TCS34725')) & 0x7f,
        active: false,
        integration: 2.4,
      });
      integration(self, 2.4);
      const id = reg8(self, TCS34725.ID);
      if (id !== 0x44 && id !== 0x10)
        raise('RuntimeError', `wrong sensor id 0x${(id ?? 0).toString(16)}`);
      return self;
    },
    {
      *active(self, a): Gen<Value> {
        const v = arg(a, 0, 'value');
        if (v === undefined || v === null) return self.state.active as boolean;
        yield* active(self, truthy(v));
        return null;
      },
      integration_time: (self, a) => {
        const v = arg(a, 0, 'value');
        if (v === undefined || v === null) return self.state.integration as number;
        integration(self, asNumber(v, 'integration_time'));
        return null;
      },
      gain: (self, a) => {
        const v = arg(a, 0, 'value');
        if (v === undefined || v === null)
          return int(TCS_GAINS[reg8(self, TCS34725.CONTROL)! & 3]!);
        const g = TCS_GAINS.indexOf(Number(asNumber(v, 'gain')));
        if (g < 0) raise('ValueError', 'gain must be 1, 4, 16 or 60', 'pyValue', { name: 'gain' });
        reg8(self, TCS34725.CONTROL, g);
        return null;
      },
      sensor_id: (self) => int(reg8(self, TCS34725.ID)!),
      *read(self, a): Gen<Value> {
        const raw = truthy(arg(a, 0, 'raw') ?? false);
        const was = self.state.active as boolean;
        yield* active(self, true);
        while (!(reg8(self, TCS34725.STATUS)! & TCS34725.AVALID))
          yield* rt.sleep(Math.trunc((self.state.integration as number) + 0.9) / 1000);
        const data = [0x16, 0x18, 0x1a, 0x14].map((r) => reg16(self, r));
        yield* active(self, was);
        if (raw) return { kind: 'tuple', items: data.map(int) };
        const [r, g, b] = data as [number, number, number, number];
        const y = -0.32466 * r + 1.57837 * g + -0.73191 * b;
        return { kind: 'tuple', items: [colourTemperature(r, g, b), y] };
      },
      threshold: (self, a) => {
        const cycles = arg(a, 0, 'cycles');
        const low = arg(a, 1, 'min_value');
        const high = arg(a, 2, 'max_value');
        const addr = TCS34725;
        if (low !== undefined && low !== null) {
          const v = Number(asInt(low, 'threshold'));
          reg8(self, addr.AILTL, v & 0xff);
          reg8(self, addr.AILTL + 1, v >> 8);
        }
        if (high !== undefined && high !== null) {
          const v = Number(asInt(high, 'threshold'));
          reg8(self, addr.AIHTL, v & 0xff);
          reg8(self, addr.AIHTL + 1, v >> 8);
        }
        if (cycles !== undefined && cycles !== null) {
          const enable = reg8(self, addr.ENABLE)!;
          const on = Number(asInt(cycles, 'threshold')) !== -1;
          reg8(self, addr.ENABLE, on ? enable | addr.AIEN : enable & ~addr.AIEN);
        }
        return null;
      },
      interrupt: (self, a) => {
        const v = arg(a, 0, 'value');
        if (v === undefined || v === null)
          return (reg8(self, TCS34725.STATUS)! & TCS34725.AINT) !== 0;
        if (truthy(v))
          raise('ValueError', 'interrupt can only be cleared', 'pyValue', { name: 'interrupt' });
        i2c.write(self.state.address as number, [TCS34725.command | TCS34725.clearInterrupt]);
        return null;
      },
    },
  );
  const rgbc = (v: Value | undefined, name: string): number[] => {
    if (v === null || typeof v !== 'object' || (v.kind !== 'tuple' && v.kind !== 'list'))
      return raise('TypeError', `${name} needs (r, g, b, c)`, 'pyType', { operation: name });
    return v.items.slice(0, 4).map((x) => asNumber(x, name));
  };
  /** The driver's gamma-corrected colour for a web page, 0–255 a channel. */
  const htmlRgb = (data: number[]) => {
    const [r, g, b, c] = data as [number, number, number, number];
    if (c === 0) return [0, 0, 0];
    return [r, g, b].map((x) => (Math.trunc((x / c) * 256) / 255) ** 2.5 * 255);
  };
  const helper = (name: string, call: (a: { args: readonly Value[] }) => Value): Value => ({
    kind: 'builtin',
    name,
    call: (a) => call(a),
  });
  return module('tcs34725', {
    TCS34725: TCS,
    html_rgb: helper('html_rgb', (a) => ({
      kind: 'tuple',
      items: htmlRgb(rgbc(a.args[0], 'html_rgb')),
    })),
    html_hex: helper('html_hex', (a) =>
      htmlRgb(rgbc(a.args[0], 'html_hex'))
        .map((x) => Math.min(255, Math.trunc(x)).toString(16).padStart(2, '0'))
        .join(''),
    ),
  });
}

// ---- apds9960 --------------------------------------------------------------------------------

/** liske's driver's direction constants. */
const DIRS = {
  APDS9960_DIR_NONE: 0,
  APDS9960_DIR_LEFT: 1,
  APDS9960_DIR_RIGHT: 2,
  APDS9960_DIR_UP: 3,
  APDS9960_DIR_DOWN: 4,
  APDS9960_DIR_NEAR: 5,
  APDS9960_DIR_FAR: 6,
} as const;

const APDS_CONSTANTS: Record<string, Value> = Object.fromEntries(
  Object.entries({ ...DIRS, APDS9960_I2C_ADDR: 0x39 }).map(([k, v]) => [k, BigInt(v)]),
);

function apds9960Module(host: PythonHost, rt: Runtime, name: string, ownBus: OwnBus): PyModule {
  if (name === 'apds9960.const') return module(name, APDS_CONSTANTS);
  const i2c = bus(host, rt);
  const write = (self: PyObject, reg: number, value: number) =>
    i2c.write(self.state.address as number, [reg, value & 0xff]);
  const read = (self: PyObject, reg: number, count = 1) => {
    i2c.write(self.state.address as number, [reg]);
    return i2c.read(self.state.address as number, count);
  };
  const modify = (self: PyObject, reg: number, bit: number, on: boolean) => {
    const now = read(self, reg)[0] ?? 0;
    write(self, reg, on ? now | bit : now & ~bit);
  };
  const word = (self: PyObject, reg: number) => {
    const b = read(self, reg, 2);
    return int((b[0] ?? 0) | ((b[1] ?? 0) << 8));
  };
  const cls = defineClass(
    'uAPDS9960',
    (a, c) => {
      const b = arg(a, 0, 'i2c');
      needsI2c(b, 'uAPDS9960', ownBus);
      const address = arg(a, 1, 'address');
      const self = object(c, {
        address: address === undefined ? 0x39 : Number(asInt(address, 'uAPDS9960')) & 0x7f,
      });
      const id = read(self, APDS9960.ID)[0];
      if (id !== APDS9960.id) raise('RuntimeError', 'wrong device id');
      write(self, APDS9960.ENABLE, 0);
      // ADC time and gain as the driver's defaults, then power on.
      write(self, APDS9960.ATIME, 219);
      write(self, APDS9960.CONTROL, 0x01);
      write(self, APDS9960.ENABLE, APDS9960.PON);
      return self;
    },
    {
      enableProximitySensor: (self, a) => {
        modify(self, APDS9960.ENABLE, APDS9960.PEN, true);
        if (truthy(arg(a, 0, 'interrupts') ?? false))
          modify(self, APDS9960.ENABLE, APDS9960.PIEN, true);
        return null;
      },
      disableProximitySensor: (self) => (modify(self, APDS9960.ENABLE, APDS9960.PEN, false), null),
      readProximity: (self) => int(read(self, APDS9960.PDATA)[0] ?? 0),
      setProximityIntLowThreshold: (self, a) => (
        write(
          self,
          APDS9960.PILT,
          Number(
            asInt(arity('setProximityIntLowThreshold', a, 1)[0]!, 'setProximityIntLowThreshold'),
          ),
        ),
        null
      ),
      setProximityIntHighThreshold: (self, a) => (
        write(
          self,
          APDS9960.PIHT,
          Number(
            asInt(arity('setProximityIntHighThreshold', a, 1)[0]!, 'setProximityIntHighThreshold'),
          ),
        ),
        null
      ),
      clearProximityInt: (self) => (
        i2c.write(self.state.address as number, [APDS9960.PICLEAR]),
        null
      ),
      enableLightSensor: (self, a) => {
        modify(self, APDS9960.ENABLE, APDS9960.AEN, true);
        if (truthy(arg(a, 0, 'interrupts') ?? false))
          modify(self, APDS9960.ENABLE, APDS9960.AIEN, true);
        return null;
      },
      disableLightSensor: (self) => (modify(self, APDS9960.ENABLE, APDS9960.AEN, false), null),
      isLightAvailable: (self) => ((read(self, APDS9960.STATUS)[0] ?? 0) & APDS9960.AVALID) !== 0,
      readAmbientLight: (self) => word(self, APDS9960.CDATAL),
      readRedLight: (self) => word(self, APDS9960.CDATAL + 2),
      readGreenLight: (self) => word(self, APDS9960.CDATAL + 4),
      readBlueLight: (self) => word(self, APDS9960.CDATAL + 6),
      enableGestureSensor: (self, a) => {
        modify(self, APDS9960.ENABLE, APDS9960.PEN | APDS9960.GEN, true);
        if (truthy(arg(a, 0, 'interrupts') ?? false))
          modify(self, APDS9960.GCONF4, APDS9960.GIEN, true);
        return null;
      },
      disableGestureSensor: (self) => {
        modify(self, APDS9960.GCONF4, APDS9960.GIEN | APDS9960.GMODE, false);
        modify(self, APDS9960.ENABLE, APDS9960.GEN, false);
        return null;
      },
      isGestureAvailable: (self) =>
        ((read(self, APDS9960.GSTATUS)[0] ?? 0) & APDS9960.GVALID) !== 0,
      *readGesture(self): Gen<Value> {
        if (!((read(self, APDS9960.GSTATUS)[0] ?? 0) & APDS9960.GVALID))
          return int(DIRS.APDS9960_DIR_NONE);
        // As the driver: wait for the swipe's datasets, then read them all.
        yield* rt.sleep(0.03);
        const level = read(self, APDS9960.GFLVL)[0] ?? 0;
        const bytes = level > 0 ? read(self, APDS9960.GFIFO_U, level * 4) : [];
        const sets: number[][] = [];
        for (let i = 0; i + 3 < bytes.length; i += 4) sets.push(bytes.slice(i, i + 4));
        const d = decodeGesture(sets);
        const code =
          d === 'up'
            ? DIRS.APDS9960_DIR_UP
            : d === 'down'
              ? DIRS.APDS9960_DIR_DOWN
              : d === 'left'
                ? DIRS.APDS9960_DIR_LEFT
                : d === 'right'
                  ? DIRS.APDS9960_DIR_RIGHT
                  : DIRS.APDS9960_DIR_NONE;
        return int(code);
      },
    },
  );
  return module('apds9960', { uAPDS9960: cls, APDS9960: cls, ...APDS_CONSTANTS });
}

/** The modules by name, for `createModules`. */
export function lightSensorModules(
  host: PythonHost,
  rt: Runtime,
  ownBus: OwnBus,
): Readonly<Record<string, () => PyModule>> {
  return {
    bh1750: () => bh1750Module(host, rt, ownBus),
    tcs34725: () => tcs34725Module(host, rt, ownBus),
    apds9960: () => apds9960Module(host, rt, 'apds9960', ownBus),
    'apds9960.const': () => apds9960Module(host, rt, 'apds9960.const', ownBus),
  };
}
