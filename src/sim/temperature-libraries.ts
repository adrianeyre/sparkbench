import type { BoardHost } from './board-libraries';
import {
  noOneWireProblems,
  noSpiProblems,
  type OneWireController,
  type OneWireProblems,
  type SpiController,
  type SpiProblems,
} from './bus';
import type { HostArg, HostArray } from './mcu';
import { crc8, DS18B20, DS18B20_FAMILY, MAX6675 } from './temperature-sensors';

/**
 * The board's side of the temperature sensor libraries (#238, ADR-0112),
 * whose calls mirror the real Arduino libraries:
 *
 * - `OneWire` (Paul Stoffregen's): `reset`, `write`, `read`, `select`,
 *   `skip`, `search`, `reset_search`, `crc8` … Each call is time slots on the
 *   board's Pin, carried by the bus hub to the DS18B20s on its Net, so a
 *   missing pull-up, no common ground or the wrong Pin loses them.
 * - `DallasTemperature`, built on a `OneWire` object exactly as the real one
 *   is: `begin` searches the line, `requestTemperatures` sends SKIP ROM and
 *   CONVERT T and waits the conversion time, `getTempCByIndex` searches for
 *   the probe, MATCHes its ROM and reads its scratchpad, checking the CRC.
 *   With nothing answering it gives `DEVICE_DISCONNECTED_C` (−127).
 * - `MAX6675` (Adafruit's MAX6675 library): software SPI on any three Pins
 *   (SCK, CS, SO); `readCelsius` gives `NAN` when the thermocouple is open.
 *
 * Python's `onewire`, `ds18x20` and `max6675` modules use these same calls.
 */

const num = (a: HostArg | undefined, fallback = 0): number =>
  typeof a === 'number' ? a : fallback;
const array = (a: HostArg | undefined): HostArray | null =>
  typeof a === 'object' && a !== null ? a : null;

/** DallasTemperature's values for a probe that didn't answer. */
export const DEVICE_DISCONNECTED_C = -127;
export const DEVICE_DISCONNECTED_F = -196.6;
export const DEVICE_DISCONNECTED_RAW = -7040;

/** `millisToWaitForConversion`: the library's wait for a resolution (ms). */
export function millisToWaitForConversion(bits: number): number {
  switch (bits) {
    case 9:
      return 94;
    case 10:
      return 188;
    case 11:
      return 375;
    default:
      return 750;
  }
}

/** The OneWire library's search state, as in `OneWire::search`. */
interface SearchState {
  rom: number[];
  lastDiscrepancy: number;
  lastFamilyDiscrepancy: number;
  lastDevice: boolean;
}

const newSearch = (): SearchState => ({
  rom: [0, 0, 0, 0, 0, 0, 0, 0],
  lastDiscrepancy: 0,
  lastFamilyDiscrepancy: 0,
  lastDevice: false,
});

interface OneWireState {
  /** The Pin number the Program gave. */
  pin: number;
  search: SearchState;
}

interface DallasState {
  /** The OneWire object it was built on (`DallasTemperature sensors(&oneWire)`). */
  wire: number;
  devices: number;
  parasite: boolean;
  bitResolution: number;
  waitForConversion: boolean;
  /** A call waiting out a conversion: it finishes when called again after `until`. */
  pending: { method: string; until: number; result: number } | null;
}

interface Max6675State {
  sck: number;
  cs: number;
  so: number;
}

/** Why a MAX6675 read got nothing, for Diagnoses. */
export interface Max6675Report {
  readonly sck: number;
  readonly cs: number;
  readonly so: number;
}

export function temperatureLibraries(host: BoardHost) {
  const { profile, bus } = host;
  const highAt = profile.logicVoltage * profile.inputThreshold.high;
  const wires = new Map<number, OneWireState>();
  const dallas = new Map<number, DallasState>();
  const thermocouples = new Map<number, Max6675State>();
  let oneWireProblems: OneWireProblems = noOneWireProblems();
  /** The Pin number of the last 1-Wire line used, for Diagnoses. */
  let oneWirePin: number | null = null;
  let spiProblems: SpiProblems = noSpiProblems();
  /** The last MAX6675 read that found nothing. */
  let lostMax6675: Max6675Report | null = null;

  // ---- OneWire ------------------------------------------------------------------

  const controller = (w: OneWireState): OneWireController | null => {
    const pin = host.pinOf(w.pin);
    if (pin === undefined || host.damaged(pin)) return null;
    const dq = host.node(pin);
    if (dq === undefined) return null;
    return { block: host.block, dq, gnd: host.gnd, highAt, high: profile.logicVoltage };
  };

  const line = (w: OneWireState) => {
    const c = controller(w);
    oneWirePin = w.pin;
    return {
      reset(time: number): boolean {
        if (!bus || c === null) {
          oneWireProblems.noDevice = true;
          return false;
        }
        return bus.oneWireReset(c, time, oneWireProblems);
      },
      writeBit(bit: number, time: number) {
        if (bus && c !== null) bus.oneWireWriteBit(c, bit, time);
      },
      readBit(time: number): number {
        return bus && c !== null ? bus.oneWireReadBit(c, time) : 0;
      },
      writeByte(b: number, time: number) {
        for (let k = 0; k < 8; k++) this.writeBit((b >> k) & 1, time);
      },
      readByte(time: number): number {
        let b = 0;
        for (let k = 0; k < 8; k++) b |= this.readBit(time) << k;
        return b;
      },
      end() {
        if (bus && c !== null) bus.oneWireEnd(c);
      },
    };
  };
  type Line = ReturnType<typeof line>;

  const select = (l: Line, rom: ArrayLike<number>, time: number) => {
    l.writeByte(DS18B20.matchRom, time);
    for (let i = 0; i < 8; i++) l.writeByte(rom[i]! & 0xff, time);
  };

  /**
   * `OneWire::search`: the next ROM code on the line, or null when there are
   * no more (the search then starts over). `alarm` searches only devices
   * whose alarm is set (ALARM SEARCH).
   */
  const search = (w: OneWireState, time: number, alarm = false): number[] | null => {
    const s = w.search;
    const l = line(w);
    let found = false;
    if (!s.lastDevice) {
      if (!l.reset(time)) {
        w.search = newSearch();
        return null;
      }
      l.writeByte(alarm ? DS18B20.alarmSearch : DS18B20.searchRom, time);
      let lastZero = 0;
      let bitNumber = 1;
      let byte = 0;
      let mask = 1;
      do {
        const idBit = l.readBit(time);
        const cmpBit = l.readBit(time);
        if (idBit === 1 && cmpBit === 1) break;
        let direction: number;
        if (idBit !== cmpBit) direction = idBit;
        else {
          direction =
            bitNumber < s.lastDiscrepancy
              ? (s.rom[byte]! & mask) !== 0
                ? 1
                : 0
              : bitNumber === s.lastDiscrepancy
                ? 1
                : 0;
          if (direction === 0) {
            lastZero = bitNumber;
            if (lastZero < 9) s.lastFamilyDiscrepancy = lastZero;
          }
        }
        if (direction === 1) s.rom[byte] = s.rom[byte]! | mask;
        else s.rom[byte] = s.rom[byte]! & ~mask & 0xff;
        l.writeBit(direction, time);
        bitNumber += 1;
        mask <<= 1;
        if (mask === 0x100) {
          byte += 1;
          mask = 1;
        }
      } while (byte < 8);
      if (bitNumber >= 65) {
        s.lastDiscrepancy = lastZero;
        if (s.lastDiscrepancy === 0) s.lastDevice = true;
        found = true;
      }
    }
    l.end();
    if (!found || s.rom[0] === 0) {
      w.search = newSearch();
      return null;
    }
    return [...s.rom];
  };

  const wireState = (object: number): OneWireState | undefined => wires.get(object);

  const oneWireCall = (m: string, object: number, args: readonly HostArg[], time: number) => {
    if (m === 'new') {
      wires.set(object, { pin: num(args[0], -1), search: newSearch() });
      return 0;
    }
    // A static method: `ds.crc8(…)` or `OneWire::crc8(…)`, with no object needed.
    if (m === 'crc8' || m === 'OneWire::crc8') {
      const buf = array(args[0]);
      if (!buf) return 0;
      const n = Math.min(buf.length, Math.max(0, num(args[1], buf.length)));
      return crc8(Array.from({ length: n }, (_, i) => buf.get(i)));
    }
    const w = wireState(object);
    if (w === undefined) return undefined;
    const l = line(w);
    switch (m) {
      case 'begin':
        w.pin = num(args[0], w.pin);
        w.search = newSearch();
        return 0;
      case 'reset':
        return l.reset(time) ? 1 : 0;
      case 'write':
        l.writeByte(num(args[0]) & 0xff, time);
        return 0;
      case 'write_bytes': {
        const buf = array(args[0]);
        const count = Math.max(0, num(args[1]));
        for (let i = 0; buf && i < Math.min(count, buf.length); i++)
          l.writeByte(buf.get(i) & 0xff, time);
        return 0;
      }
      case 'read':
        return l.readByte(time);
      case 'read_bytes': {
        const buf = array(args[0]);
        const count = Math.max(0, num(args[1]));
        for (let i = 0; buf && i < Math.min(count, buf.length); i++) buf.set(i, l.readByte(time));
        return 0;
      }
      case 'write_bit':
        l.writeBit(num(args[0]) & 1, time);
        return 0;
      case 'read_bit':
        return l.readBit(time);
      case 'select': {
        const rom = array(args[0]);
        select(l, rom ? Array.from({ length: 8 }, (_, i) => rom.get(i)) : [], time);
        return 0;
      }
      case 'skip':
        l.writeByte(DS18B20.skipRom, time);
        return 0;
      case 'depower':
        l.end();
        return 0;
      case 'reset_search':
        w.search = newSearch();
        return 0;
      case 'target_search':
        w.search = newSearch();
        w.search.rom[0] = num(args[0]) & 0xff;
        w.search.lastDiscrepancy = 64;
        return 0;
      case 'search': {
        const out = array(args[0]);
        const alarm = args.length >= 2 && num(args[1]) === 0;
        const rom = search(w, time, alarm);
        if (rom === null) return 0;
        for (let i = 0; out && i < Math.min(8, out.length); i++) out.set(i, rom[i]!);
        return 1;
      }
    }
    return undefined;
  };

  // ---- DallasTemperature ----------------------------------------------------------

  const validAddress = (rom: readonly number[]) => crc8(rom, 7) === rom[7];
  const validFamily = (rom: readonly number[]) =>
    [DS18B20_FAMILY, 0x10, 0x22, 0x3b, 0x42].includes(rom[0]!);

  const readScratchpad = (w: OneWireState, rom: readonly number[], time: number) => {
    const l = line(w);
    if (!l.reset(time)) return null;
    select(l, rom, time);
    l.writeByte(DS18B20.readScratchpad, time);
    const bytes = Array.from({ length: 9 }, () => l.readByte(time));
    const present = l.reset(time);
    l.end();
    return present ? bytes : null;
  };

  /** `isConnected(addr, scratchPad)`: the scratchpad read back whole, its CRC right. */
  const connected = (w: OneWireState, rom: readonly number[], time: number) => {
    const sp = readScratchpad(w, rom, time);
    if (sp === null || sp.every((b) => b === 0)) return null;
    return crc8(sp, 8) === sp[8] ? sp : null;
  };

  /** The temperature in 1/128 °C, as DallasTemperature's `getTemp`, or DEVICE_DISCONNECTED_RAW. */
  const rawTemperature = (w: OneWireState, rom: readonly number[], time: number) => {
    const sp = connected(w, rom, time);
    if (sp === null) return DEVICE_DISCONNECTED_RAW;
    const t16 = (((sp[1]! << 8) | sp[0]!) << 16) >> 16;
    return t16 * 8;
  };
  const rawToC = (raw: number) => (raw <= DEVICE_DISCONNECTED_RAW ? -127 : raw * 0.0078125);
  const rawToF = (raw: number) =>
    raw <= DEVICE_DISCONNECTED_RAW ? DEVICE_DISCONNECTED_F : raw * 0.0140625 + 32;

  /** `getAddress(addr, index)`: the index'th valid ROM code a search finds. */
  const addressAt = (w: OneWireState, index: number, time: number): number[] | null => {
    w.search = newSearch();
    for (let depth = 0; depth <= index; depth++) {
      const rom = search(w, time);
      if (rom === null) return null;
      if (depth === index && validAddress(rom)) return rom;
    }
    return null;
  };

  const romOf = (a: HostArg | undefined): number[] => {
    const buf = array(a);
    return Array.from({ length: 8 }, (_, i) => (buf ? buf.get(i) & 0xff : 0));
  };

  const resolutionOf = (w: OneWireState, rom: readonly number[], time: number) => {
    const sp = connected(w, rom, time);
    return sp === null ? 0 : 9 + ((sp[4]! >> 5) & 3);
  };

  const writeResolution = (w: OneWireState, rom: readonly number[], bits: number, time: number) => {
    const sp = connected(w, rom, time);
    if (sp === null) return false;
    const config = (((Math.max(9, Math.min(12, bits)) - 9) & 3) << 5) | 0x1f;
    if (sp[4] === config) return true;
    const l = line(w);
    l.reset(time);
    select(l, rom, time);
    l.writeByte(DS18B20.writeScratchpad, time);
    l.writeByte(sp[2]!, time);
    l.writeByte(sp[3]!, time);
    l.writeByte(config, time);
    // And into EEPROM, so it survives the probe losing power.
    l.reset(time);
    select(l, rom, time);
    l.writeByte(DS18B20.copyScratchpad, time);
    l.end();
    return true;
  };

  /** A call that ends by waiting out a conversion: `act` runs once, then the call waits. */
  const delayed = (
    d: DallasState,
    method: string,
    time: number,
    act: () => { result: number; wait: number },
  ): number | { wait: number } => {
    if (d.pending !== null && d.pending.method === method) {
      if (time < d.pending.until - 1e-12) return { wait: d.pending.until };
      const { result } = d.pending;
      d.pending = null;
      return result;
    }
    const { result, wait } = act();
    if (wait <= 0) return result;
    d.pending = { method, until: time + wait, result };
    return { wait: d.pending.until };
  };

  const dallasCall = (m: string, object: number, args: readonly HostArg[], time: number) => {
    if (m === 'new') {
      dallas.set(object, {
        wire: num(args[0], -1),
        devices: 0,
        parasite: false,
        bitResolution: 9,
        waitForConversion: true,
        pending: null,
      });
      return 0;
    }
    const d = dallas.get(object);
    if (d === undefined) return undefined;
    const w = wires.get(d.wire);
    // Methods that need no line.
    switch (m) {
      case 'setWaitForConversion':
        d.waitForConversion = num(args[0]) !== 0;
        return 0;
      case 'getWaitForConversion':
        return d.waitForConversion ? 1 : 0;
      case 'millisToWaitForConversion':
        return millisToWaitForConversion(num(args[0], d.bitResolution));
      case 'isParasitePowerMode':
        return d.parasite ? 1 : 0;
      case 'toFahrenheit':
        return Math.fround(num(args[0]) * 1.8 + 32);
      case 'toCelsius':
        return Math.fround((num(args[0]) - 32) * 0.555555556);
      case 'validAddress':
        return validAddress(romOf(args[0])) ? 1 : 0;
      case 'validFamily':
        return validFamily(romOf(args[0])) ? 1 : 0;
    }
    if (w === undefined) {
      // Built on no OneWire: nothing ever answers.
      if (m.startsWith('getTempF')) return DEVICE_DISCONNECTED_F;
      if (m.startsWith('getTemp')) return DEVICE_DISCONNECTED_C;
      return 0;
    }
    switch (m) {
      case 'begin': {
        w.search = newSearch();
        d.devices = 0;
        d.parasite = false;
        d.bitResolution = 9;
        for (;;) {
          const rom = search(w, time);
          if (rom === null) break;
          if (!validAddress(rom)) continue;
          // READ POWER SUPPLY: a parasite-powered probe pulls the slot low.
          const l = line(w);
          if (l.reset(time)) {
            select(l, rom, time);
            l.writeByte(DS18B20.readPowerSupply, time);
            if (l.readBit(time) === 0) d.parasite = true;
            l.reset(time);
            l.end();
          }
          d.bitResolution = Math.max(d.bitResolution, resolutionOf(w, rom, time));
          d.devices += 1;
        }
        return 0;
      }
      case 'getDeviceCount':
        return d.devices;
      case 'getDS18Count': {
        let n = 0;
        w.search = newSearch();
        for (let rom = search(w, time); rom !== null; rom = search(w, time))
          if (validAddress(rom) && validFamily(rom)) n += 1;
        return n;
      }
      case 'getAddress': {
        const out = array(args[0]);
        const rom = addressAt(w, num(args[1]), time);
        if (rom === null) return 0;
        for (let i = 0; out && i < Math.min(8, out.length); i++) out.set(i, rom[i]!);
        return 1;
      }
      case 'isConnected':
        return connected(w, romOf(args[0]), time) !== null ? 1 : 0;
      case 'isConversionComplete': {
        const l = line(w);
        return l.readBit(time) === 1 ? 1 : 0;
      }
      case 'requestTemperatures':
        return delayed(d, m, time, () => {
          const l = line(w);
          if (l.reset(time)) {
            l.writeByte(DS18B20.skipRom, time);
            l.writeByte(DS18B20.convertT, time);
          }
          l.end();
          const wait = d.waitForConversion ? millisToWaitForConversion(d.bitResolution) / 1000 : 0;
          return { result: 1, wait };
        });
      case 'requestTemperaturesByAddress':
      case 'requestTemperaturesByIndex':
        return delayed(d, m, time, () => {
          const rom = m.endsWith('Index') ? addressAt(w, num(args[0]), time) : romOf(args[0]);
          const bits = rom === null ? 0 : resolutionOf(w, rom, time);
          if (rom === null || bits === 0) return { result: 0, wait: 0 };
          const l = line(w);
          l.reset(time);
          select(l, rom, time);
          l.writeByte(DS18B20.convertT, time);
          l.end();
          const wait = d.waitForConversion ? millisToWaitForConversion(bits) / 1000 : 0;
          return { result: 1, wait };
        });
      case 'getTempC':
        return Math.fround(rawToC(rawTemperature(w, romOf(args[0]), time)));
      case 'getTempF':
        return Math.fround(rawToF(rawTemperature(w, romOf(args[0]), time)));
      case 'getTemp':
        return rawTemperature(w, romOf(args[0]), time);
      case 'getTempCByIndex':
      case 'getTempFByIndex': {
        const rom = addressAt(w, num(args[0]), time);
        const raw = rom === null ? DEVICE_DISCONNECTED_RAW : rawTemperature(w, rom, time);
        return Math.fround(m === 'getTempCByIndex' ? rawToC(raw) : rawToF(raw));
      }
      case 'getResolution':
        return args.length === 0 ? d.bitResolution : resolutionOf(w, romOf(args[0]), time);
      case 'setResolution': {
        if (args.length >= 2 && typeof args[0] === 'object')
          return writeResolution(w, romOf(args[0]), num(args[1]), time) ? 1 : 0;
        d.bitResolution = Math.max(9, Math.min(12, num(args[0], 12)));
        w.search = newSearch();
        for (let rom = search(w, time); rom !== null; rom = search(w, time))
          if (validAddress(rom)) writeResolution(w, rom, d.bitResolution, time);
        return 0;
      }
    }
    return undefined;
  };

  // ---- MAX6675 ----------------------------------------------------------------------

  /** Each Net's board Pins (ids). */
  const pinsOn = (net: string): string[] =>
    profile.io.flatMap((io) => (host.node(io.pin) === net ? [io.pin] : []));

  const max6675Controller = (s: Max6675State): SpiController | null => {
    const sck = host.pinOf(s.sck);
    const so = host.pinOf(s.so);
    const sckNet = sck !== undefined ? host.node(sck) : undefined;
    const soNet = so !== undefined && !host.damaged(so) ? host.node(so) : undefined;
    if (sckNet === undefined || soNet === undefined) return null;
    return {
      block: host.block,
      sck: sckNet,
      // The library only reads: no MOSI.
      mosi: `${host.block}#nomosi`,
      miso: soNet,
      gnd: host.gnd,
      high: profile.logicVoltage,
      level(net) {
        for (const pin of pinsOn(net)) {
          const own = host.levelOf?.(pin);
          if (own !== undefined) return own;
        }
        const first = pinsOn(net)[0];
        return first !== undefined ? (host.read?.(first) ?? false) : false;
      },
      drives(net) {
        return pinsOn(net).some((pin) => host.levelOf?.(pin) !== undefined);
      },
    };
  };

  /** One read: the 16-bit word, or null when nothing answered (SO floats high). */
  const max6675Read = (s: Max6675State, time: number): number | null => {
    const cs = host.pinOf(s.cs);
    if (cs !== undefined) host.drivePin?.(cs, false, time);
    const c = max6675Controller(s);
    let word: number | null = null;
    if (bus && c !== null) {
      const problems = noSpiProblems();
      // The library clocks SO in at about 50 kHz, mode 0, MSB first.
      const back = bus.spiTransfer(
        c,
        { mode: 0, msbFirst: true, clock: 50_000 },
        [0, 0],
        time,
        problems,
      );
      if (!problems.noDevice) word = ((back[0]! << 8) | back[1]!) & 0xffff;
      for (const k of Object.keys(problems) as (keyof SpiProblems)[])
        spiProblems[k] ||= problems[k];
    }
    if (cs !== undefined) host.drivePin?.(cs, true, time);
    if (word === null) lostMax6675 = { sck: s.sck, cs: s.cs, so: s.so };
    else lostMax6675 = null;
    return word;
  };

  const max6675Call = (m: string, object: number, args: readonly HostArg[], time: number) => {
    if (m === 'new') {
      // MAX6675(SCLK, CS, MISO): CS idles HIGH and the clock LOW.
      const s = { sck: num(args[0], -1), cs: num(args[1], -1), so: num(args[2], -1) };
      thermocouples.set(object, s);
      const cs = host.pinOf(s.cs);
      const sck = host.pinOf(s.sck);
      if (cs !== undefined) host.drivePin?.(cs, true, time);
      if (sck !== undefined) host.drivePin?.(sck, false, time);
      return 0;
    }
    const s = thermocouples.get(object);
    if (s === undefined) return undefined;
    switch (m) {
      case 'readCelsius':
      case 'readFahrenheit':
      case 'readFarenheit': {
        const word = max6675Read(s, time) ?? 0xffff;
        if (word & MAX6675.openBit) return NaN;
        const c = (word >> 3) * MAX6675.resolution;
        return Math.fround(m === 'readCelsius' ? c : c * 1.8 + 32);
      }
      case 'readRaw':
        return max6675Read(s, time) ?? 0xffff;
    }
    return undefined;
  };

  return {
    /** A call to one of these libraries, or undefined if none has it. */
    call(cls: string, m: string, object: number, args: readonly HostArg[], time: number) {
      switch (cls) {
        case 'OneWire':
          return oneWireCall(m, object, args, time);
        case 'DallasTemperature':
          return dallasCall(m, object, args, time);
        case 'MAX6675':
          return max6675Call(m, object, args, time);
      }
      return undefined;
    },
    reset() {
      wires.clear();
      dallas.clear();
      thermocouples.clear();
      oneWireProblems = noOneWireProblems();
      oneWirePin = null;
      spiProblems = noSpiProblems();
      lostMax6675 = null;
    },
    /** For Diagnoses: why 1-Wire and MAX6675 reads got nothing, and the Pins the Program gave. */
    report(): Record<string, number | boolean> {
      const out: Record<string, number | boolean> = {};
      if (oneWirePin !== null) {
        out.oneWirePin = oneWirePin;
        if (oneWireProblems.noPullup) out.oneWireNoPullup = true;
        else if (oneWireProblems.noDevice) out.oneWireNoDevice = true;
        if (oneWireProblems.noGround) out.oneWireNoGround = true;
      }
      if (lostMax6675 !== null) {
        out.max6675Lost = true;
        out.max6675Sck = lostMax6675.sck;
        out.max6675Cs = lostMax6675.cs;
        out.max6675So = lostMax6675.so;
        if (spiProblems.noGround) out.max6675NoGround = true;
        if (spiProblems.csNotDriven) out.max6675CsNotDriven = true;
        if (spiProblems.noSck) out.max6675NoSck = true;
      }
      return out;
    },
  };
}

export type TemperatureLibraries = ReturnType<typeof temperatureLibraries>;
