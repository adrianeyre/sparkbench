import {
  ADS1115,
  EEPROM_24LC256,
  MCP23017,
  MCP4725,
  PCF8574,
  type DigitalBlockElement,
} from '../model';
import type { BusHub, I2cDevice } from './bus';
import type { OutputLevel } from './digital';
import type { LogicContext, LogicModel } from './logic';

/**
 * The #245 I2C chips (ADR-0105), each a register model on the bus
 * (ADR-0063) over real Pins:
 *
 * - **PCF8574**: one quasi-bidirectional port. A write sets the port latch (1
 *   a weak pull-up, 0 a strong low); a read gives the Pins' levels. INT goes
 *   low when an input changes and is released when the port is read or
 *   written, or the input changes back.
 * - **MCP23017**: two 8-bit ports in the BANK 0 register map, with direction,
 *   polarity, pull-ups, interrupt-on-change or against DEFVAL, INTF and
 *   INTCAP, and INTA/INTB (push-pull or open drain, mirrored or not).
 * - **ADS1115**: single-shot and continuous conversions at the configured
 *   gain, rate and input pair, from the solved Circuit's voltages, with the
 *   ALERT/RDY Pin as comparator or conversion-ready.
 * - **MCP4725**: fast, DAC and DAC-plus-EEPROM writes and the 5-byte read;
 *   its EEPROM code is what it starts with after a power cycle.
 * - **24LC256**: 32 KB kept for the Run, two address bytes, 64-byte pages
 *   that wrap, and a 5 ms write cycle during which it doesn't answer.
 *
 * Addresses set by Pins (A0–A2, ADDR) are read from the Pins' voltages at
 * each transaction, so rewiring them during a Run moves the chip.
 */

/** What reading a block's Pins needs. */
function pins(element: DigitalBlockElement | undefined, bus: BusHub | null) {
  const v = (input: string): number => {
    const node = element?.inputs[input]?.node;
    return node === undefined || !bus || !element
      ? 0
      : bus.voltage(node) - bus.voltage(element.gnd);
  };
  const supply = () => (!bus || !element ? 0 : bus.voltage(element.vcc) - bus.voltage(element.gnd));
  /** A logic input is HIGH above half the supply. */
  const high = (input: string) => v(input) > supply() / 2;
  return { v, supply, high };
}

/** Registers an I2C device with the bus hub, as `i2cDevice` does. */
function addI2c(
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
  device: Pick<I2cDevice, 'address' | 'write' | 'read' | 'busy'>,
): void {
  if (!element || !bus) return;
  const sda = element.inputs.sda?.node;
  const scl = element.inputs.scl?.node;
  if (sda === undefined || scl === undefined) return;
  bus.addDevice({
    block: element.id,
    component: element.component ?? element.id,
    sda,
    scl,
    gnd: element.gnd,
    ...device,
  });
}

/** The three address Pins A0–A2 as a number 0–7. */
const addressPins = (high: (input: string) => boolean) =>
  (high('a0') ? 1 : 0) | (high('a1') ? 2 : 0) | (high('a2') ? 4 : 0);

/** Sets an output only when its level changes, so the engine isn't sent the same level again. */
function outputs() {
  const applied = new Map<string, OutputLevel>();
  return {
    set(ctx: LogicContext, output: string, level: OutputLevel) {
      if (applied.get(output) === level) return;
      applied.set(output, level);
      ctx.set(output, level);
    },
    clear() {
      applied.clear();
    },
  };
}

// ---------------------------------------------------------------------------
// PCF8574
// ---------------------------------------------------------------------------

/** How long an expander's Pins take to settle after power-up or a write (s). */
const EXPANDER_SETTLE = 20e-6;

export function pcf8574Device(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const { high } = pins(element, bus);
  const base = params.address ?? PCF8574.baseAddress;
  let latch = 0xff;
  /** The port as last read or written: INT compares the inputs with it. */
  let snapshot = 0xff;
  let interrupt = false;
  /** Until when the Pins are still settling after power-up or a write: not a change on an input. */
  let settleUntil = 0;
  const out = outputs();
  const port = () => {
    let value = 0;
    for (let n = 0; n < 8; n++) if (high(`p${n}`)) value |= 1 << n;
    return value;
  };
  addI2c(element, bus, {
    address: () => base | addressPins(high),
    write(bytes, time) {
      if (bytes.length === 0) return;
      settleUntil = time + EXPANDER_SETTLE;
      const old = latch;
      latch = bytes[bytes.length - 1]! & 0xff;
      // Pins just let go of will read high: they aren't a change on an input.
      snapshot = latch & (port() | ~old) & 0xff;
      interrupt = false;
    },
    read(count, time) {
      const value = port();
      snapshot = value;
      if (interrupt && element && bus) bus.wake(element.id, time, 'i2cRead');
      interrupt = false;
      return new Array<number>(count).fill(value);
    },
  });
  const apply = (ctx: LogicContext) => {
    for (let n = 0; n < 8; n++) out.set(ctx, `q${n}`, latch & (1 << n) ? 'pullup' : 'low');
    out.set(ctx, 'int', interrupt ? 'low' : 'float');
  };
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        latch = 0xff;
        snapshot = 0xff;
        interrupt = false;
        settleUntil = ctx.time + EXPANDER_SETTLE;
        out.clear();
      } else if (cause.type === 'inputs') {
        let now = 0;
        for (let n = 0; n < 8; n++) if (ctx.inputs[`p${n}`]) now |= 1 << n;
        // Its own Pins rising or falling after a write: the port as it now is.
        if (ctx.time <= settleUntil) snapshot = now;
        // Asserted on a change; released when the inputs go back to how they were.
        interrupt = now !== snapshot;
      }
      apply(ctx);
    },
    report: () => ({ address: base | addressPins(high), port: latch, interrupt }),
  };
}

// ---------------------------------------------------------------------------
// MCP23017
// ---------------------------------------------------------------------------

/** MCP23017 registers in the BANK 0 map; port B is the next address. */
export const MCP23017_REGISTERS = {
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

/** IOCON bits. */
export const MCP23017_IOCON = { MIRROR: 0x40, SEQOP: 0x20, ODR: 0x04, INTPOL: 0x02 } as const;

const MCP_REGISTER_COUNT = 0x16;

export function mcp23017Device(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const R = MCP23017_REGISTERS;
  const { high } = pins(element, bus);
  const base = params.address ?? MCP23017.baseAddress;
  const regs = new Uint8Array(MCP_REGISTER_COUNT);
  let pointer = 0;
  /** Each port's input levels when the block last ran, for interrupt-on-change. */
  const last = [0, 0];
  /** Until when its Pins are settling after a write: their changes aren't inputs changing. */
  let settleUntil = 0;
  const out = outputs();
  const reset = () => {
    regs.fill(0);
    regs[R.IODIR] = 0xff;
    regs[R.IODIR + 1] = 0xff;
    pointer = 0;
  };
  reset();
  const letter = (p: number) => (p === 0 ? 'a' : 'b');
  /** A port's Pin levels now, from their voltages. */
  const levels = (p: number) => {
    let value = 0;
    for (let n = 0; n < 8; n++) if (high(`gp${letter(p)}${n}`)) value |= 1 << n;
    return value;
  };
  /** GPIO as read: the Pins, inverted on inputs whose IPOL bit is set. */
  const gpio = (p: number, pinLevels = levels(p)) =>
    (pinLevels ^ (regs[R.IPOL + p]! & regs[R.IODIR + p]!)) & 0xff;
  const inReset = () => !high('reset');
  let cleared = false;
  const clear = (p: number) => {
    if (regs[R.INTF + p] !== 0) cleared = true;
    regs[R.INTF + p] = 0;
  };
  const readRegister = (r: number): number => {
    if (r === R.GPIO || r === R.GPIO + 1) {
      const p = r - R.GPIO;
      clear(p);
      return gpio(p);
    }
    if (r === R.INTCAP || r === R.INTCAP + 1) {
      const value = regs[r]!;
      clear(r - R.INTCAP);
      return value;
    }
    return regs[r]!;
  };
  const writeRegister = (r: number, value: number) => {
    if (r === R.IOCON || r === R.IOCON + 1) {
      // One register at two addresses; bit 0 isn't there.
      regs[R.IOCON] = regs[R.IOCON + 1] = value & 0xfe;
    } else if (r === R.GPIO || r === R.GPIO + 1) {
      regs[R.OLAT + (r - R.GPIO)] = value;
    } else if (r !== R.INTF && r !== R.INTF + 1 && r !== R.INTCAP && r !== R.INTCAP + 1) {
      regs[r] = value;
    }
  };
  const next = (r: number) =>
    regs[R.IOCON]! & MCP23017_IOCON.SEQOP ? r : (r + 1) % MCP_REGISTER_COUNT;
  addI2c(element, bus, {
    // In reset it answers nothing.
    address: () => (inReset() ? -1 : base | addressPins(high)),
    write(bytes, time) {
      if (bytes.length === 0) return;
      settleUntil = time + EXPANDER_SETTLE;
      pointer = bytes[0]! % MCP_REGISTER_COUNT;
      for (const b of bytes.slice(1)) {
        writeRegister(pointer, b & 0xff);
        pointer = next(pointer);
      }
    },
    read(count, time) {
      cleared = false;
      const data: number[] = [];
      for (let i = 0; i < count; i++) {
        data.push(readRegister(pointer));
        pointer = next(pointer);
      }
      if (cleared && element && bus) bus.wake(element.id, time, 'i2cRead');
      return data;
    },
  });

  /** Raises INTF and captures the port where an enabled input changed or differs from DEFVAL. */
  const interrupts = (ctx: LogicContext) => {
    const settling = ctx.time < settleUntil - 1e-12;
    // Look again once the Pins have settled.
    if (settling) ctx.wake(settleUntil, 'settled');
    for (const p of [0, 1]) {
      let now = 0;
      for (let n = 0; n < 8; n++) if (ctx.inputs[`gp${letter(p)}${n}`]) now |= 1 << n;
      if (settling) {
        last[p] = now;
        continue;
      }
      const enabled = regs[R.GPINTEN + p]! & regs[R.IODIR + p]!;
      const intcon = regs[R.INTCON + p]!;
      const changed = (now ^ last[p]!) & enabled & ~intcon;
      const differs = (now ^ regs[R.DEFVAL + p]!) & enabled & intcon;
      last[p] = now;
      const fired = (changed | differs) & 0xff;
      if (fired !== 0 && regs[R.INTF + p] === 0) {
        regs[R.INTF + p] = fired;
        regs[R.INTCAP + p] = gpio(p, now);
      }
    }
  };

  const intLevel = (active: boolean): OutputLevel => {
    const iocon = regs[R.IOCON]!;
    if (iocon & MCP23017_IOCON.ODR) return active ? 'low' : 'float';
    const activeHigh = (iocon & MCP23017_IOCON.INTPOL) !== 0;
    return active === activeHigh ? 'high' : 'low';
  };

  const apply = (ctx: LogicContext) => {
    for (const p of [0, 1]) {
      const l = letter(p);
      const dir = regs[R.IODIR + p]!;
      const pullup = regs[R.GPPU + p]!;
      const latch = regs[R.OLAT + p]!;
      for (let n = 0; n < 8; n++) {
        const bit = 1 << n;
        const level: OutputLevel =
          dir & bit ? (pullup & bit ? 'pullup' : 'float') : latch & bit ? 'high' : 'low';
        out.set(ctx, `o${l}${n}`, level);
      }
    }
    const a = regs[R.INTF]! !== 0;
    const b = regs[R.INTF + 1]! !== 0;
    const mirror = (regs[R.IOCON]! & MCP23017_IOCON.MIRROR) !== 0;
    out.set(ctx, 'inta', intLevel(mirror ? a || b : a));
    out.set(ctx, 'intb', intLevel(mirror ? a || b : b));
  };

  return {
    update(ctx, cause) {
      if (cause.type === 'power' || !ctx.inputs.reset) {
        reset();
        out.clear();
        for (const p of [0, 1]) last[p] = 0;
        settleUntil = ctx.time + EXPANDER_SETTLE;
      }
      interrupts(ctx);
      apply(ctx);
    },
    report: () => ({
      address: base | addressPins(high),
      inReset: inReset(),
      gpioA: regs[R.OLAT]!,
      gpioB: regs[R.OLAT + 1]!,
    }),
  };
}

// ---------------------------------------------------------------------------
// ADS1115
// ---------------------------------------------------------------------------

export const ADS1115_REGISTERS = { conversion: 0, config: 1, loThresh: 2, hiThresh: 3 } as const;
/** Full-scale range (V) for each PGA setting. */
export const ADS1115_RANGES = [6.144, 4.096, 2.048, 1.024, 0.512, 0.256, 0.256, 0.256] as const;
/** Samples a second for each data-rate setting. */
export const ADS1115_RATES = [8, 16, 32, 64, 128, 250, 475, 860] as const;
/** The input pair (positive, negative; -1 for GND) for each MUX setting. */
const ADS_MUX: readonly (readonly [number, number])[] = [
  [0, 1],
  [0, 3],
  [1, 3],
  [2, 3],
  [0, -1],
  [1, -1],
  [2, -1],
  [3, -1],
];
const ADS_DEFAULT_CONFIG = 0x8583;
/** How long the chip takes to wake from power-down before converting (s). */
const ADS_WAKE = 25e-6;
const int16 = (n: number) => ((n & 0xffff) << 16) >> 16;

export function ads1115Device(
  _params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const { v, supply, high } = pins(element, bus);
  let pointer = 0;
  let config = ADS_DEFAULT_CONFIG;
  let lo = 0x8000;
  let hi = 0x7fff;
  let conversion = 0;
  /** A single-shot conversion in progress: when it ends. */
  let converting: number | null = null;
  /** When continuous conversions began (null in single-shot mode). */
  let continuousFrom: number | null = null;
  /** The comparator: whether ALERT is asserted, and conversions in a row past a threshold. */
  let alert = false;
  let beyond = 0;
  let generation = 0;
  const out = outputs();

  const single = () => (config & 0x100) !== 0;
  const period = () => 1 / ADS1115_RATES[(config >> 5) & 7]!;
  const address = () => {
    const node = element?.inputs.addr?.node;
    const sda = element?.inputs.sda?.node;
    const scl = element?.inputs.scl?.node;
    if (node !== undefined && node === sda) return ADS1115.addresses[2];
    if (node !== undefined && node === scl) return ADS1115.addresses[3];
    return high('addr') ? ADS1115.addresses[1] : ADS1115.addresses[0];
  };
  /** One conversion of the selected pair now. */
  const convert = () => {
    const [p, n] = ADS_MUX[(config >> 12) & 7]!;
    const top = supply() + 0.3;
    const input = (i: number) => (i < 0 ? 0 : Math.max(-0.3, Math.min(top, v(`a${i}`))));
    const range = ADS1115_RANGES[(config >> 9) & 7]!;
    const code = Math.round(((input(p) - input(n)) / range) * 32768);
    return Math.max(-32768, Math.min(32767, code));
  };
  /** Brings the conversion register up to `time`. */
  const settle = (time: number) => {
    if (converting !== null && time >= converting - 1e-12) {
      conversion = convert();
      converting = null;
    }
    if (continuousFrom !== null && time >= continuousFrom + period() - 1e-12)
      conversion = convert();
  };
  /** The comparator's view of a finished conversion (COMP_QUE 11 disables it). */
  const compare = (value: number) => {
    const queue = config & 3;
    if (queue === 3) {
      alert = false;
      beyond = 0;
      return;
    }
    const readyMode = (hi & 0x8000) !== 0 && (lo & 0x8000) === 0;
    if (readyMode) return;
    const window = (config & 0x10) !== 0;
    const over = int16(value) > int16(hi);
    const under = int16(value) < int16(lo);
    if (window ? over || under : over) {
      beyond += 1;
      if (beyond >= [1, 2, 4][queue]!) alert = true;
    } else {
      beyond = 0;
      const latched = (config & 0x04) !== 0;
      if (!latched && (window || int16(value) <= int16(lo))) alert = false;
    }
  };
  addI2c(element, bus, {
    address,
    write(bytes, time) {
      if (bytes.length === 0) return;
      pointer = bytes[0]! & 3;
      if (bytes.length < 3) return;
      const value = ((bytes[1]! & 0xff) << 8) | (bytes[2]! & 0xff);
      if (pointer === ADS1115_REGISTERS.config) {
        settle(time);
        config = value & 0x7fff;
        beyond = 0;
        generation += 1;
        if (single()) {
          continuousFrom = null;
          if (value & 0x8000) {
            converting = time + ADS_WAKE + period();
            if (element && bus) bus.wake(element.id, converting, `convert:${generation}`);
          }
        } else {
          converting = null;
          continuousFrom = time;
          if (element && bus) bus.wake(element.id, time + period(), `convert:${generation}`);
        }
      } else if (pointer === ADS1115_REGISTERS.loThresh) lo = value;
      else if (pointer === ADS1115_REGISTERS.hiThresh) hi = value;
    },
    read(count, time) {
      settle(time);
      let value: number;
      if (pointer === ADS1115_REGISTERS.conversion) {
        value = conversion & 0xffff;
        // Reading the result clears a latched comparator.
        if (alert && config & 0x04) {
          alert = false;
          if (element && bus) bus.wake(element.id, time, 'i2cRead');
        }
      } else if (pointer === ADS1115_REGISTERS.config) {
        const busy = converting !== null || continuousFrom !== null;
        value = config | (busy ? 0 : 0x8000);
      } else value = pointer === ADS1115_REGISTERS.loThresh ? lo : hi;
      const data: number[] = [];
      for (let i = 0; i < count; i++) data.push(i % 2 === 0 ? (value >> 8) & 0xff : value & 0xff);
      return data;
    },
  });

  /** ALERT/RDY: low when asserted (COMP_POL 0), open drain. */
  const alertLevel = (asserted: boolean): OutputLevel => {
    const activeHigh = (config & 0x08) !== 0;
    return asserted !== activeHigh ? 'low' : 'float';
  };
  const readyMode = () => (hi & 0x8000) !== 0 && (lo & 0x8000) === 0 && (config & 3) !== 3;

  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        pointer = 0;
        config = ADS_DEFAULT_CONFIG;
        lo = 0x8000;
        hi = 0x7fff;
        conversion = 0;
        converting = null;
        continuousFrom = null;
        alert = false;
        beyond = 0;
        generation += 1;
        out.clear();
        out.set(ctx, 'alrt', 'float');
        return;
      }
      if (cause.type === 'wake' && cause.tag === `convert:${generation}`) {
        settle(ctx.time);
        compare(conversion);
        if (readyMode()) {
          // Conversion ready: low until the next one starts (single-shot), or an 8 µs pulse.
          out.set(ctx, 'alrt', alertLevel(true));
          if (!single()) {
            ctx.set('alrt', alertLevel(false), 8e-6);
            out.clear();
          }
        } else out.set(ctx, 'alrt', alertLevel(alert));
        // Continuous conversions go on; the comparator needs to see each one.
        if (!single() && (config & 3) !== 3) {
          continuousFrom = ctx.time;
          ctx.wake(ctx.time + period(), `convert:${generation}`);
        }
        return;
      }
      if (cause.type === 'wake' && cause.tag === 'i2c' && readyMode() && single()) {
        // A new conversion: RDY goes back up.
        if (converting !== null) out.set(ctx, 'alrt', alertLevel(false));
        return;
      }
      if (!readyMode()) out.set(ctx, 'alrt', alertLevel(alert));
    },
    report: () => ({ address: address(), conversion: int16(conversion), alert }),
  };
}

// ---------------------------------------------------------------------------
// MCP4725
// ---------------------------------------------------------------------------

/** How long an EEPROM write takes in the MCP4725 (s). */
export const MCP4725_EEPROM_TIME = 25e-3;

export function mcp4725Device(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const { high } = pins(element, bus);
  const base = params.address ?? MCP4725.baseAddress;
  let code = 0;
  let powerDown = 0;
  /** The EEPROM's code and power-down bits: kept for the whole Run. */
  const eeprom = { code: 0, powerDown: 0 };
  let eepromBusyUntil = -Infinity;
  const out = outputs();
  addI2c(element, bus, {
    address: () => base | (high('a0') ? 1 : 0),
    write(bytes, time) {
      if (bytes.length === 0) return;
      const first = bytes[0]! & 0xff;
      if ((first & 0xc0) === 0) {
        // Fast mode: two bytes a value, repeated.
        for (let i = 0; i + 1 < bytes.length; i += 2) {
          powerDown = (bytes[i]! >> 4) & 3;
          code = ((bytes[i]! & 0x0f) << 8) | (bytes[i + 1]! & 0xff);
        }
        return;
      }
      const command = (first >> 5) & 7;
      if ((command !== 2 && command !== 3) || bytes.length < 3) return;
      powerDown = (first >> 1) & 3;
      code = ((bytes[1]! & 0xff) << 4) | ((bytes[2]! & 0xff) >> 4);
      if (command === 3 && time >= eepromBusyUntil) {
        eeprom.code = code;
        eeprom.powerDown = powerDown;
        eepromBusyUntil = time + MCP4725_EEPROM_TIME;
      }
    },
    read(count, time) {
      const ready = time >= eepromBusyUntil ? 0x80 : 0;
      const data = [
        ready | 0x40 | (powerDown << 1),
        code >> 4,
        (code & 0x0f) << 4,
        (eeprom.powerDown << 5) | (eeprom.code >> 8),
        eeprom.code & 0xff,
      ];
      return data.slice(0, count);
    },
  });
  return {
    update(ctx, cause) {
      if (cause.type === 'power') {
        // It starts with what its EEPROM holds.
        code = eeprom.code;
        powerDown = eeprom.powerDown;
        out.clear();
      }
      // Powered down, the output is pulled to ground.
      const value = powerDown === 0 ? code : 0;
      for (let n = 0; n < MCP4725.bits; n++)
        out.set(ctx, `b${n}`, value & (1 << n) ? 'high' : 'low');
    },
    report: () => ({ address: base | (high('a0') ? 1 : 0), dacCode: code, powerDown }),
  };
}

// ---------------------------------------------------------------------------
// 24LC256
// ---------------------------------------------------------------------------

export function eepromDevice(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const { high } = pins(element, bus);
  const base = params.address ?? EEPROM_24LC256.baseAddress;
  const { size, page, writeTime } = EEPROM_24LC256;
  // Erased, it reads 0xFF; what is written stays for the whole Run, power cycles too.
  const memory = new Uint8Array(size).fill(0xff);
  let pointer = 0;
  let busyUntil = -Infinity;
  let writes = 0;
  addI2c(element, bus, {
    address: () => base | addressPins(high),
    busy: (time) => time < busyUntil - 1e-12,
    write(bytes, time) {
      if (bytes.length < 2) return;
      pointer = (((bytes[0]! & 0x7f) << 8) | (bytes[1]! & 0xff)) % size;
      const data = bytes.slice(2);
      // Only the address: the next read starts there.
      if (data.length === 0) return;
      // WP high: acknowledged but not written, and no write cycle.
      if (high('wp')) return;
      const start = pointer - (pointer % page);
      let offset = pointer % page;
      for (const b of data) {
        memory[start + offset] = b & 0xff;
        offset = (offset + 1) % page;
      }
      pointer = start + offset;
      busyUntil = time + writeTime;
      writes += 1;
    },
    read(count) {
      const data: number[] = [];
      for (let i = 0; i < count; i++) {
        data.push(memory[pointer]!);
        pointer = (pointer + 1) % size;
      }
      return data;
    },
  });
  return {
    update() {
      // Nothing to drive: SDA is the bus's.
    },
    report: (time) => ({
      address: base | addressPins(high),
      writing: time < busyUntil,
      writes,
    }),
  };
}

/** The #245 devices by `I2C_DEVICE_KINDS`, or null for another kind. */
export function expanderDevice(
  kind: number,
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel | null {
  switch (kind) {
    case 85740:
      return pcf8574Device(params, element, bus);
    case 23017:
      return mcp23017Device(params, element, bus);
    case 1115:
      return ads1115Device(params, element, bus);
    case 4725:
      return mcp4725Device(params, element, bus);
    case 24256:
      return eepromDevice(params, element, bus);
  }
  return null;
}
