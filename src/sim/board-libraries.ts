import type { BoardProfile } from '../model';
import {
  HTTP_LATENCY,
  WIFI_JOIN_TIME,
  noLedProblems,
  noSpiProblems,
  type BusHub,
  type I2cController,
  type I2cProblems,
  type LedProblems,
  type SpiController,
  type SpiMode,
  type SpiProblems,
  type SpiSettings,
  type TwoWireProblems,
  type UartPort,
} from './bus';
import { clockGpsRfidLibraries } from './clock-gps-rfid-libraries';
import { commsLibraries, type CommsStream } from './comms-libraries';
import { displayLibraries } from './display-libraries';
import { DHT_MODELS } from './devices';
import { forceSensorLibraries } from './force-libraries';
import { environmentLibraries } from './environment-libraries';
import { motionLibraries } from './motion-libraries';
// #283 liquid, weather, sound and other sensors
import { moreSensorLibraries } from './more-sensor-libraries';
// #282 light, motion and distance sensors.
import { precisionSensorLibraries } from './precision-sensor-libraries';
// #281 body, temperature and air sensors
import { bodyAirLibraries } from './body-air-libraries';
import { FrameBuffer } from './gfx';
import { i2sHost } from './i2s';
import { lightSensorLibraries } from './light-sensor-libraries';
import { dataConverterLibraries } from './data-converter-libraries';
// #286 RS-485, CAN, Ethernet, NFC, RFID and FM radio libraries
import { wiredCommsLibraries } from './wired-comms-libraries';
// #287 audio modules
import { audioModuleLibraries } from './audio-module-libraries';
// #285 wireless modules: RH_ASK and LoRa
import { wirelessLibraries } from './wireless-libraries';
import { sdCardLibraries } from './sd-card-libraries';
import { temperatureLibraries } from './temperature-libraries';
import { irLibrary } from './ir-library';
import { pca9685Library } from './pca9685-library';
import { expanderLibraries } from './expander-libraries';
import { DEFAULT_RUN_CLOCK } from './run-clock';
import { drv2605Library } from './drv2605-library';
import type { LogicContext } from './logic';
import type { HostArg, HostCall } from './mcu';
import { HostError, serialPortNames } from './mcu';
import { veml6070Library } from './veml6070-library';
import { usbHidLibrary } from './usb-hid-library';

/**
 * The board's side of the Built-in libraries that talk to other things
 * (ADR-0062, ADR-0063, ADR-0064): serial ports with input (#171), `Wire`
 * (#172), the SSD1306 screen library (#173), the DHT library (#174), and
 * `WiFi` with `HTTPClient` (#179). Each keeps its state for the Run and goes
 * through the bus hub to reach other boards and devices.
 */

/**
 * A Pin's level changed (#225, ADR-0087): its new level, and the exact
 * simulated time (s) of the edge, as the solver located the crossing.
 */
export type PinEdgeListener = (high: boolean, time: number) => void;

/** What the board's block gives its libraries. */
export interface BoardHost {
  readonly component: string;
  readonly block: string;
  readonly profile: BoardProfile;
  readonly bus: BusHub | null;
  /** The board's ground Net. */
  readonly gnd: string;
  /** A Pin's Net, by Pin id. */
  node(pin: string): string | undefined;
  /** The Pin id a Program's Pin number names. */
  pinOf(number: number): string | undefined;
  /** Whether a Pin (by id) was damaged by over-voltage (#164). */
  damaged(pin: string): boolean;
  /** Drives a Pin (by id) HIGH as an output: a serial port's TX line idles HIGH. */
  idleHigh(pin: string, time: number): void;
  /**
   * Makes a Pin (by id) an output driven HIGH or LOW from `time` (s), which
   * may be later in the slice than now: an IR sender's marks (#234).
   */
  write?(pin: string, high: boolean, time: number): void;
  /** The slice running now. */
  ctx(): LogicContext;
  /** Bytes sent on a port also go out on its TX Pin as edges, where the board does that (#185). */
  transmit?(index: number, text: string, time: number): void;
  /**
   * Calls `listener` at every edge of a Pin (by id), input or output, with the
   * edge's exact simulated time (#225): decoding an IR pulse train, counting
   * pulses. The listener runs with `ctx()` set, so it may drive Pins or call
   * `at`. Returns a function that stops it. Everything stops at power-up.
   */
  watchPin(pin: string, listener: PinEdgeListener): () => void;
  /** Calls `fn` at simulated time `time` (s), with `ctx()` set. Returns a function that cancels it. */
  at(time: number, fn: (time: number) => void): () => void;
  /** The level the board itself drives a Pin (by id) at: true HIGH, false LOW, undefined if it isn't an output. */
  levelOf?(pin: string): boolean | undefined;
  /** Whether a Pin (by id) reads HIGH now. */
  read?(pin: string): boolean;
  /** Makes a Pin (by id) an output and drives it, at `time` (which may be ahead of now). */
  drivePin?(pin: string, high: boolean, time: number): void;
  /** #286: runs a Program's function (by index) before the Program goes on: a library's callback. */
  handler?(fn: number): void;
}

/** SPI's clock before a Program sets one (Hz): the Arduino core's 4 MHz. */
export const SPI_DEFAULT_CLOCK = 4_000_000;

/** `SPISettings(clock, bitOrder, mode)` packed into one number (#221): mode, bit order, then kHz. */
export function packSpiSettings(clock: number, msbFirst: boolean, mode: number): number {
  return (mode & 3) | (msbFirst ? 4 : 0) | (Math.max(1, Math.round(clock / 1000)) << 3);
}

export function unpackSpiSettings(packed: number): SpiSettings {
  const v = Math.trunc(packed) >>> 0;
  return { mode: (v & 3) as SpiMode, msbFirst: (v & 4) !== 0, clock: (v >>> 3) * 1000 };
}

/** The Pins of an SPI link, by Pin id: a hardware port's or a software one's. */
export interface SpiPins {
  readonly sck: string;
  readonly mosi: string;
  readonly miso?: string;
}

/** The C names of a board's serial ports, `Serial` first. */
export { serialPortNames };

/** Bytes a serial port holds before more are lost, as in the Arduino core. */
export const SERIAL_RX_BUFFER = 64;
/**
 * Bytes not yet sent may queue this far ahead (s) before new ones are dropped from
 * the line. A Program printing in a tight loop prints far faster than 9600 baud
 * sends; without a limit its TX edges would pile up without end.
 */
export const TX_BACKLOG = 1;
/** `Serial.setTimeout`'s default (ms). */
const SERIAL_TIMEOUT = 1000;
/** Object numbers for the receive-only SoftwareSerials a library makes itself (#286, Rdm6300). */
const SOFT_STREAM_BASE = 1_000_000;
/** Bytes `Wire` buffers for one transaction. */
const WIRE_BUFFER = 32;

interface SerialState {
  readonly index: number;
  baud: number | null;
  /** Bytes received, each with the time it arrives. */
  readonly rx: { readonly char: string; readonly at: number }[];
  timeout: number;
  /** A read waiting for more bytes (readStringUntil, readString, parseInt …). */
  wait: { text: string; deadline: number } | null;
  readonly uart: UartPort | null;
  /** When the last byte sent has gone out (s): `Serial.flush()` waits for it (#270). */
  txDoneAt: number;
}

interface ScreenState {
  readonly buffer: FrameBuffer;
  address: number;
  /** What was printed since the screen was last cleared, for Step checks (#184). */
  text: string;
}

interface DhtState {
  readonly pin: string | undefined;
  /** 11 or 22, as the Program says (`DHT dht(2, DHT22)`). */
  readonly type: number;
  lastRead: number | null;
  temperature: number;
  humidity: number;
}

interface HttpState {
  url: string | null;
  /** A request sent and waiting for its reply. */
  pending: { status: number; response: string; readyAt: number } | null;
  response: string;
}

/** `WiFi.status()` values. */
const WL_IDLE_STATUS = 0;
const WL_CONNECTED = 3;
const WL_DISCONNECTED = 6;

const num = (a: HostArg | undefined): number => (typeof a === 'number' ? a : 0);
const str = (a: HostArg | undefined): string => (typeof a === 'string' ? a : '');

/**
 * The bytes a DHT sends (#174): a DHT11 whole numbers only, a DHT22 tenths,
 * each within its real range.
 */
function dhtBytes(model: number, temperature: number, humidity: number): number[] {
  const m = model === 11 ? DHT_MODELS[11] : DHT_MODELS[22];
  const t = Math.max(m.minTemperature, Math.min(m.maxTemperature, temperature));
  const h = Math.max(m.minHumidity, Math.min(m.maxHumidity, humidity));
  if (model === 11) return [Math.floor(h), 0, Math.floor(t), 0];
  const h10 = Math.round(h * 10);
  const t10 = Math.round(Math.abs(t) * 10);
  return [h10 >> 8, h10 & 0xff, ((t10 >> 8) & 0x7f) | (t < 0 ? 0x80 : 0), t10 & 0xff];
}

/** What the DHT library reads from those bytes, for the type the Program gives, as the real one does. */
function dhtDecode(type: number, b: readonly number[]): { temperature: number; humidity: number } {
  if (type === 11) {
    let t = b[2]!;
    if (b[3]! & 0x80) t = -1 - t;
    t += (b[3]! & 0x0f) * 0.1;
    return { temperature: Math.fround(t), humidity: Math.fround(b[0]! + b[1]! * 0.1) };
  }
  let t = (((b[2]! & 0x7f) << 8) | b[3]!) * 0.1;
  if (b[2]! & 0x80) t = -t;
  return { temperature: Math.fround(t), humidity: Math.fround(((b[0]! << 8) | b[1]!) * 0.1) };
}

export function boardLibraries(host: BoardHost) {
  const { profile, bus } = host;
  const highAt = profile.logicVoltage * profile.inputThreshold.high;
  const ports = serialPortNames(profile);

  const serial: SerialState[] = ports.map((name, index) => {
    const uart = profile.uarts.find((u) => u.port === name);
    const tx = uart && host.node(uart.tx);
    const rx = uart && host.node(uart.rx);
    const state: SerialState = {
      index,
      baud: null,
      rx: [],
      timeout: SERIAL_TIMEOUT,
      wait: null,
      uart: null,
      txDoneAt: 0,
    };
    if (bus && uart && tx !== undefined && rx !== undefined) {
      const port: UartPort = {
        block: host.block,
        component: host.component,
        port: index,
        tx,
        rx,
        gnd: host.gnd,
        highAt,
        baud: () => state.baud,
        rxDamaged: () => host.damaged(uart.rx),
        receive: (char, at) => {
          if (state.rx.length < SERIAL_RX_BUFFER) state.rx.push({ char, at });
        },
      };
      bus.addPort(port);
      (state as { uart: UartPort | null }).uart = port;
    }
    return state;
  });

  const wire = {
    begun: false,
    sda: profile.i2c?.sda,
    scl: profile.i2c?.scl,
    address: null as number | null,
    tx: [] as number[],
    rx: [] as number[],
    problems: {
      missing: new Set<number>(),
      noPullups: false,
      swapped: false,
      duplicate: false,
    } as I2cProblems,
  };
  const screens = new Map<number, ScreenState>();
  const dhts = new Map<number, DhtState>();
  const https = new Map<number, HttpState>();
  // #279: a Single-board computer is on the pretend network from power-up.
  const joinedAtBoot = profile.networkAtBoot === true ? 0 : null;
  const wifi = { joinAt: joinedAtBoot as number | null, ssid: '', ip: '' };
  const ir = irLibrary(host, (text, time, index) => send(port(index), text, time));
  /** The board's I2S ports (#270), for the I2S libraries and `machine.I2S`. */
  const i2s = i2sHost(host);

  // ---- SPI, the addressable-LED line and the TM1637 line (#221, ADR-0082) -----------
  const spiPorts = profile.spi ?? [];
  const spi = {
    begun: [] as boolean[],
    /** Pins chosen by `SPI.begin(sck, miso, mosi, ss)` (ESP32), by port. */
    pins: spiPorts.map((p): SpiPins => ({ sck: p.sck, mosi: p.mosi, miso: p.miso })),
    settings: spiPorts.map((): SpiSettings => ({
      mode: 0,
      msbFirst: true,
      clock: SPI_DEFAULT_CLOCK,
    })),
    problems: noSpiProblems() as SpiProblems,
  };
  let ledProblems: LedProblems = noLedProblems();
  let twoWireProblems: TwoWireProblems = { noDevice: false, swapped: false, noGround: false };
  /** Each Net's board Pins (ids), for SPI's chip select and DC lines. */
  let pinsOnNet: Map<string, string[]> | null = null;
  const pinsOn = (net: string): string[] => {
    if (pinsOnNet === null) {
      pinsOnNet = new Map();
      for (const io of profile.io) {
        const n = host.node(io.pin);
        if (n !== undefined) pinsOnNet.set(n, [...(pinsOnNet.get(n) ?? []), io.pin]);
      }
    }
    return pinsOnNet.get(net) ?? [];
  };
  const spiController = (pins: SpiPins): SpiController | null => {
    const sck = host.node(pins.sck);
    const mosi = host.node(pins.mosi);
    if (sck === undefined || mosi === undefined) return null;
    const miso = pins.miso !== undefined ? host.node(pins.miso) : undefined;
    return {
      block: host.block,
      sck,
      mosi,
      miso: miso ?? `${host.block}#nomiso`,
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
  /** One SPI transaction on `pins` (a hardware port's by default): the reply bytes. */
  const spiTransfer = (
    bytes: ArrayLike<number>,
    time: number,
    settings: SpiSettings,
    pins: SpiPins | undefined = spi.pins[0],
    text?: string,
  ): number[] => {
    const c = pins ? spiController(pins) : null;
    if (!bus || c === null) {
      spi.problems.noDevice = true;
      return Array.from({ length: bytes.length }, () => 0);
    }
    return bus.spiTransfer(c, settings, bytes, time, spi.problems, text);
  };
  /** A frame of colours (0xRRGGBB) out of a Pin (by id) to the addressable LEDs on it. */
  const ledShow = (pin: string, colours: readonly number[], time: number) => {
    const data = host.node(pin);
    if (!bus || data === undefined || host.damaged(pin)) {
      ledProblems.noChain = true;
      return;
    }
    host.drivePin?.(pin, false, time);
    bus.ledWrite(
      { block: host.block, data, gnd: host.gnd, high: profile.logicVoltage },
      colours,
      time,
      ledProblems,
    );
  };
  /** TM1637 messages on a CLK and DIO Pin (by id). */
  const twoWire = (clk: string, dio: string, messages: number[][], time: number) => {
    const c = host.node(clk);
    const d = host.node(dio);
    if (!bus || c === undefined || d === undefined) {
      twoWireProblems.noDevice = true;
      return false;
    }
    return bus.twoWireWrite({ clk: c, dio: d, gnd: host.gnd }, messages, time, twoWireProblems);
  };

  const spiCall = (m: string, port: number, args: readonly HostArg[], time: number) => {
    const n = (i: number) => num(args[i]);
    const settings = spi.settings[port];
    if (settings === undefined)
      throw new HostError('host', { reason: 'unknownFunction', name: 'SPI' });
    switch (m) {
      case 'begin': {
        spi.begun[port] = true;
        const pins = spi.pins[port]!;
        // `SPI.begin(sck, miso, mosi, ss)` picks the Pins, as on an ESP32.
        if (args.length >= 3) {
          spi.pins[port] = {
            sck: host.pinOf(n(0)) ?? pins.sck,
            miso: host.pinOf(n(1)) ?? pins.miso,
            mosi: host.pinOf(n(2)) ?? pins.mosi,
          };
        }
        const p = spi.pins[port]!;
        host.drivePin?.(p.sck, settings.mode >= 2, time);
        host.drivePin?.(p.mosi, false, time);
        return 0;
      }
      case 'end':
        spi.begun[port] = false;
        return 0;
      case 'beginTransaction':
        spi.settings[port] = unpackSpiSettings(n(0));
        return 0;
      case 'endTransaction':
        return 0;
      case 'setBitOrder':
        spi.settings[port] = { ...settings, msbFirst: n(0) !== 0 };
        return 0;
      case 'setDataMode':
        spi.settings[port] = { ...settings, mode: (n(0) & 3) as SpiMode };
        return 0;
      case 'setClockDivider':
        spi.settings[port] = { ...settings, clock: 16_000_000 / Math.max(2, n(0)) };
        return 0;
      case 'transfer': {
        const a = args[0];
        if (typeof a === 'object') {
          // transfer(buffer, count): the reply replaces the buffer's bytes.
          const count = Math.min(a.length, Math.max(0, n(1)));
          const bytes = Array.from({ length: count }, (_, i) => a.get(i) & 0xff);
          const back = spiTransfer(bytes, time, settings, spi.pins[port]);
          back.forEach((b, i) => a.set(i, b));
          return 0;
        }
        return spiTransfer([n(0) & 0xff], time, settings, spi.pins[port])[0] ?? 0;
      }
      case 'transfer16': {
        const v = n(0) & 0xffff;
        const bytes = settings.msbFirst ? [v >> 8, v & 0xff] : [v & 0xff, v >> 8];
        const [a, b] = spiTransfer(bytes, time, settings, spi.pins[port]);
        return settings.msbFirst ? ((a ?? 0) << 8) | (b ?? 0) : ((b ?? 0) << 8) | (a ?? 0);
      }
    }
    return undefined;
  };

  /**
   * MicroPython's `machine.SPI` and `SoftSPI` (#221), one per library object:
   * `init(port, baudrate, polarity, phase, msbFirst, sck, mosi, miso)` with -1
   * for a Pin left to the port (SoftSPI passes all three), then `transfer(...bytes)`
   * returns the reply bytes as a string, one character per byte.
   */
  const machineSpi = new Map<number, { pins: SpiPins | undefined; settings: SpiSettings }>();
  const machineSpiCall = (m: string, object: number, args: readonly HostArg[], time: number) => {
    const n = (i: number) => num(args[i]);
    if (m === 'init') {
      const port = n(0);
      const base = port >= 0 ? spi.pins[port] : undefined;
      if (port >= 0 && base === undefined) return -1;
      const pick = (i: number, fallback: string | undefined) =>
        n(i) >= 0 ? (host.pinOf(n(i)) ?? fallback) : fallback;
      const sck = pick(5, base?.sck);
      const mosi = pick(6, base?.mosi);
      const pins =
        sck !== undefined && mosi !== undefined
          ? { sck, mosi, miso: pick(7, base?.miso) }
          : undefined;
      const settings: SpiSettings = {
        clock: Math.max(1, n(1)),
        mode: (((n(2) & 1) << 1) | (n(3) & 1)) as SpiMode,
        msbFirst: n(4) !== 0,
      };
      machineSpi.set(object, { pins, settings });
      if (pins !== undefined) {
        host.drivePin?.(pins.sck, settings.mode >= 2, time);
        host.drivePin?.(pins.mosi, false, time);
      }
      return 0;
    }
    const state = machineSpi.get(object);
    if (state === undefined) return undefined;
    if (m === 'pins') {
      // "sck,mosi,miso" as Pin numbers (-1 for none), for the display modules' constructors.
      const number = (id: string | undefined) => {
        if (id === undefined) return -1;
        for (let k = 0; k < 64; k++) if (host.pinOf(k) === id) return k;
        return -1;
      };
      const p = state.pins;
      return [number(p?.sck), number(p?.mosi), number(p?.miso)].join(',');
    }
    if (m === 'transfer') {
      const bytes = args.map((_, i) => n(i) & 0xff);
      if (state.pins === undefined) return null;
      // Null when no device took the bytes, so MicroPython reads MISO floating high.
      const before = spi.problems.noDevice;
      spi.problems.noDevice = false;
      const back = spiTransfer(bytes, time, state.settings, state.pins);
      const answered = !spi.problems.noDevice;
      spi.problems.noDevice ||= before;
      return answered ? String.fromCharCode(...back) : null;
    }
    return undefined;
  };

  /**
   * A serial port a library is handed (#283, #286): `Serial1` (−1 − n) or a
   * SoftwareSerial, as bytes in and out.
   */
  const stream = (object: number): CommsStream | null => {
    if (object < 0) {
      const s = serial[-1 - object];
      if (s === undefined) return null;
      return {
        write: (text, time) => send(s, text, time),
        take: (time) => [...take(s, arrived(s, time))].map((c) => c.charCodeAt(0) & 0xff),
        next: () => s.rx[0]?.at,
      };
    }
    const link = comms.link(object);
    if (link === undefined) return null;
    return {
      write: (text, time) => link.send(text, time),
      take: (time) => [...link.take(link.arrived(time))].map((c) => c.charCodeAt(0) & 0xff),
      next: () => link.next?.(),
    };
  };

  // #283: the fingerprint reader on a serial port, I2S, and the OV7670 on `Wire`.
  const moreSensors = moreSensorLibraries({
    host,
    stream,
    streamBegin: (object, baud, time) => {
      if (object >= 0) {
        comms.call('SoftwareSerial', 'begin', object, [baud], time);
        return;
      }
      const index = -1 - object;
      const s = serial[index];
      if (s === undefined) return;
      s.baud = baud;
      if (s.uart && bus) bus.begin(s.uart, time);
      const uart = profile.uarts.find((u) => u.port === ports[index]);
      if (uart && !host.damaged(uart.tx)) host.idleHigh(uart.tx, time);
    },
    i2s,
    wireBegin: () => {
      wire.begun = true;
    },
    i2cWrite: (address, bytes, time) => i2cWrite(address, bytes, time),
    i2cRead: (address, count, time) => {
      const c = controller();
      if (!bus || c === null) return [];
      return bus.i2cRead(c, address, count, time, wire.problems);
    },
  });

  // The SD card libraries (#248): SD commands over SPI with their own chip select.
  const sdCards = sdCardLibraries({
    host,
    spiTransfer: (bytes, time, settings, pins) => spiTransfer(bytes, time, settings, pins),
    spiPins: (port) => spi.pins[port],
  });

  const displays = displayLibraries({
    host,
    i2cWrite: (address, bytes, time, text) => {
      wire.begun = true;
      return i2cWrite(address, bytes, time, text);
    },
    spiTransfer,
    spiPins: (port) => spi.pins[port],
    ledShow,
    twoWire,
  });

  // #277: Adafruit_MCP3008 on SPI.
  const converters = dataConverterLibraries({ host, spiTransfer });
  // #287 audio modules: ESP_I2S, SD and Adafruit_VS1053.
  const audioModules = audioModuleLibraries({ host, i2s, spiTransfer });

  const port = (object: number): SerialState => {
    const s = serial[object];
    if (s === undefined) throw new HostError('host', { reason: 'unknownFunction', name: 'Serial' });
    return s;
  };

  /** Bytes arrived by `time`. */
  const arrived = (s: SerialState, time: number) => {
    let n = 0;
    while (n < s.rx.length && s.rx[n]!.at <= time + 1e-12) n++;
    return n;
  };

  const take = (s: SerialState, count: number): string =>
    s.rx
      .splice(0, count)
      .map((r) => r.char)
      .join('');

  /**
   * A read that collects bytes until `done` says where to stop, or until no
   * byte has come for the timeout (Arduino's `timedRead`): the Program waits,
   * and the Circuit runs on.
   */
  const timedRead = (
    s: SerialState,
    time: number,
    done: (text: string) => { take: number; result: string } | null,
    onTimeout: (text: string) => string,
  ): string | { wait: number } => {
    const w = s.wait ?? { text: '', deadline: time + s.timeout / 1000 };
    s.wait = w;
    const n = arrived(s, time);
    if (n > 0) {
      const newText =
        w.text +
        s.rx
          .slice(0, n)
          .map((r) => r.char)
          .join('');
      const end = done(newText);
      if (end !== null) {
        take(s, end.take - w.text.length);
        s.wait = null;
        return end.result;
      }
      w.text += take(s, n);
      w.deadline = time + s.timeout / 1000;
    }
    if (time >= w.deadline - 1e-12) {
      s.wait = null;
      return onTimeout(w.text);
    }
    // Wake at the next byte already on its way, or at the timeout.
    const next = s.rx[0]?.at;
    return { wait: next !== undefined ? Math.min(next, w.deadline) : w.deadline };
  };

  const send = (s: SerialState, text: string, time: number) => {
    // #270: bytes go out one after another, 10 bits each.
    // #286: text sent while earlier bytes are still going out follows them on the line.
    const start = s.baud !== null && s.baud > 0 ? Math.max(s.txDoneAt, time) : time;
    // A board with no USB (#279, the Pro Mini-style board) reaches the Serial Monitor
    // only through a USB-serial adapter on its TX Pin.
    if (s.index === 0 && !profile.noUsb) host.ctx().message({ type: 'serial', text, time });
    // The line is TX_BACKLOG behind: this text never goes out on it.
    if (start - time > TX_BACKLOG) return;
    if (s.baud !== null && s.baud > 0) s.txDoneAt = start + (text.length * 10) / s.baud;
    if (s.uart && bus) bus.send(s.uart, text, start);
    host.transmit?.(s.index, text, start);
  };

  // The radio, SoftwareSerial and DFPlayer libraries (#223, #245, #247).
  const comms = commsLibraries({
    host,
    spiTransfer: (bytes, time, settings, pins) => spiTransfer(bytes, time, settings, pins),
    hardwareSerial: (index) => {
      const s = serial[index];
      if (s === undefined) return undefined;
      return {
        send: (text, time) => send(s, text, time),
        arrived: (time) => arrived(s, time),
        take: (count) => take(s, count),
      };
    },
  });

  const controller = (): I2cController | null => {
    const sda = wire.sda !== undefined ? host.node(wire.sda) : undefined;
    const scl = wire.scl !== undefined ? host.node(wire.scl) : undefined;
    if (sda === undefined || scl === undefined) return null;
    return { block: host.block, sda, scl, gnd: host.gnd, highAt };
  };

  const i2cWrite = (address: number, bytes: readonly number[], time: number, text?: string) => {
    const c = controller();
    if (!bus || c === null) return 4;
    return bus.i2cWrite(c, address, bytes, time, wire.problems, text);
  };

  /** The UV sensor library (#235) on this board's `Wire`. */
  const veml6070 = veml6070Library({
    begin: () => {
      wire.begun = true;
    },
    write: (address, bytes, time) => i2cWrite(address, bytes, time),
    read: (address, count, time, quiet) => {
      const c = controller();
      if (!bus || c === null) return [];
      const problems: I2cProblems = quiet
        ? { missing: new Set(), noPullups: false, swapped: false, duplicate: false }
        : wire.problems;
      return bus.i2cRead(c, address, count, time, problems);
    },
  });

  // The light and colour sensor libraries (#237) talk over this `Wire`.
  // #279: native USB keyboard and mouse.
  const hid = usbHidLibrary(host);
  const light = lightSensorLibraries({
    begun: () => wire.begun,
    write: (address, bytes, time) => i2cWrite(address, bytes, time),
    read: (address, count, time) => {
      const c = controller();
      if (!bus || c === null) return [];
      return bus.i2cRead(c, address, count, time, wire.problems);
    },
  });

  // #238: the weather and air sensor libraries, on this board's `Wire` (or SPI, for the Bosch chips).
  const environment = environmentLibraries({
    begin: () => {
      wire.begun = true;
    },
    write: (address, bytes, time) => i2cWrite(address, bytes, time),
    read: (address, count, time) => {
      const c = controller();
      if (!bus || c === null) return [];
      return bus.i2cRead(c, address, count, time, wire.problems);
    },
    spi: (cs, bytes, time, soft) => {
      const csPin = host.pinOf(cs);
      const pins = soft
        ? (() => {
            const sck = host.pinOf(soft.sck);
            const mosi = host.pinOf(soft.mosi);
            const miso = host.pinOf(soft.miso);
            return sck !== undefined && mosi !== undefined ? { sck, mosi, miso } : undefined;
          })()
        : spi.pins[0];
      if (csPin === undefined || pins === undefined) return bytes.map(() => 0);
      if (!soft) spi.begun[0] = true;
      // Adafruit's SPI device: mode 0, MSB first, 1 MHz, CS low for the transaction.
      host.drivePin?.(csPin, false, time);
      const back = spiTransfer(bytes, time, { mode: 0, msbFirst: true, clock: 1_000_000 }, pins);
      host.drivePin?.(csPin, true, time);
      return back;
    },
  });

  // #240: the HX711, INA219 and MAX30105 libraries, on this board's `Wire`.
  const sensors = forceSensorLibraries(host, {
    begin: () => {
      wire.begun = true;
    },
    write: (address, bytes, time) => i2cWrite(address, bytes, time),
    read: (address, count, time) => {
      const c = controller();
      if (!bus || c === null) return [];
      return bus.i2cRead(c, address & 0x7f, count, time, wire.problems);
    },
  });

  const defaultCs = spiPorts[0]?.cs;
  // #285 RadioHead's RH_ASK on any two Pins, and LoRa on the board's first SPI port.
  const wireless = wirelessLibraries({ host, spiTransfer, spiPins: (p) => spi.pins[p] });
  /**
   * `SD` (#248, #287): the microSD module's card first; when no such card
   * answers (`begin` or `exists` gives 0), a VS1053 module's own card slot.
   */
  const cardCall = (
    cls: string,
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ) => {
    const r = sdCards.call(cls, m, object, args, time);
    if (cls !== 'SDClass' || r !== 0) return r;
    return audioModules.call(cls, m, object, args, time) ?? r;
  };

  // #282: the light, motion and distance sensor libraries, on this board's `Wire`.
  const precision = precisionSensorLibraries({
    begin: () => {
      wire.begun = true;
    },
    begun: () => wire.begun,
    write: (address, bytes, time) => i2cWrite(address, bytes, time),
    read: (address, count, time) => {
      const c = controller();
      if (!bus || c === null) return [];
      return bus.i2cRead(c, address & 0x7f, count, time, wire.problems);
    },
  });

  // #245: the I/O expander, ADC and DAC libraries, on this board's `Wire`.
  const expanders = expanderLibraries({
    begin: () => {
      wire.begun = true;
    },
    write: (address, bytes, time) => i2cWrite(address, bytes, time),
    read: (address, count, time) => {
      const c = controller();
      if (!bus || c === null) return [];
      return bus.i2cRead(c, address & 0x7f, count, time, wire.problems);
    },
  });

  // #281 body, temperature and air sensors: on this board's `Wire`, SPI Pins and serial ports.
  const bodyAir = bodyAirLibraries({
    begin: () => {
      wire.begun = true;
    },
    begun: () => wire.begun,
    write: (address, bytes, time) => i2cWrite(address & 0x7f, bytes, time),
    read: (address, count, time) => {
      const c = controller();
      if (!bus || c === null) return [];
      return bus.i2cRead(c, address & 0x7f, count, time, wire.problems);
    },
    pin: (n) => host.pinOf(n),
    spiTransfer: (bytes, time, settings, pins) => spiTransfer(bytes, time, settings, pins),
    drive: (pin, high, time) => host.drivePin?.(pin, high, time),
    serialAvailable: (i, time) => (serial[i] ? arrived(serial[i], time) : 0),
    serialRead: (i, time) => {
      const s = serial[i];
      if (s === undefined || arrived(s, time) === 0) return -1;
      return take(s, 1).charCodeAt(0) & 0xff;
    },
    serialWrite: (i, bytes, time) => {
      const s = serial[i];
      if (s !== undefined) send(s, String.fromCharCode(...bytes), time);
    },
  });
  // #239: the motion and position sensor libraries, on this board's `Wire` (and software SPI).
  const motion = motionLibraries(
    {
      begun: () => wire.begun,
      begin: () => {
        wire.begun = true;
      },
      write: (address, bytes, time) => i2cWrite(address, bytes, time),
      read: (address, count, time) => {
        const c = controller();
        if (!bus || c === null) return [];
        return bus.i2cRead(c, address & 0x7f, count, time, wire.problems);
      },
    },
    {
      transfer(pins, cs, bytes, settings, time) {
        const sck = host.pinOf(pins.clock);
        const mosi = host.pinOf(pins.mosi);
        const miso = host.pinOf(pins.miso);
        const select = host.pinOf(cs);
        if (sck === undefined || mosi === undefined) return bytes.map(() => 0);
        if (select !== undefined) host.drivePin?.(select, false, time);
        const back = spiTransfer(bytes, time, settings, { sck, mosi, ...(miso && { miso }) });
        if (select !== undefined) host.drivePin?.(select, true, time);
        return back;
      },
    },
  );
  // #238: OneWire, DallasTemperature and MAX6675.
  const temperature = temperatureLibraries(host);

  // The PCA9685 driver library (#243) talks to the chip through `Wire`'s controller.
  const pwmDrivers = pca9685Library({
    write: (address, bytes, time) => (wire.begun ? i2cWrite(address, bytes, time) : 4),
    read: (address, count, time) => {
      const c = controller();
      if (!wire.begun || !bus || c === null) return [];
      return bus.i2cRead(c, address, count, time, wire.problems);
    },
    begin: () => {
      wire.begun = true;
    },
  });

  // #286 ModbusMaster, mcp_can, Ethernet, Adafruit_PN532, Rdm6300 and the TEA5767 libraries
  const wiredComms = wiredCommsLibraries({
    host,
    spiTransfer: (bytes, time, settings, pins) => spiTransfer(bytes, time, settings, pins),
    stream: (object) => stream(object),
    streamBegin: (object, baud, time) => {
      if (object < 0) {
        const s = serial[-1 - object];
        if (s === undefined) return;
        s.baud = baud;
        if (s.uart && bus) bus.begin(s.uart, time);
        const uart = profile.uarts.find((u) => u.port === ports[-1 - object]);
        if (uart && !host.damaged(uart.tx)) host.idleHigh(uart.tx, time);
      } else comms.call('SoftwareSerial', 'begin', object, [baud], time);
    },
    softStream: (rx, baud, time) => {
      // A receive-only SoftwareSerial on `rx` (Rdm6300), numbered after any the Program makes.
      const object = SOFT_STREAM_BASE + rx;
      comms.call('SoftwareSerial', 'new', object, [rx, rx], time);
      comms.call('SoftwareSerial', 'begin', object, [baud], time);
      const s = stream(object);
      return s && { ...s, write: () => undefined };
    },
    wire: {
      begin: () => {
        wire.begun = true;
      },
      write: (address, bytes, time) => i2cWrite(address, bytes, time),
      read: (address, count, time) => {
        const c = controller();
        if (!bus || c === null) return [];
        return bus.i2cRead(c, address & 0x7f, count, time, wire.problems);
      },
    },
    defaultCs,
    http: (method, url, body, time) => {
      if (!bus) return { status: -1, response: '' };
      const request = bus.http(host.component, method, url, body, time);
      host.ctx().message({
        type: 'network',
        method,
        path: request.path,
        body,
        status: request.status,
        time,
      });
      return { status: request.status, response: request.response };
    },
    join: () => (bus ? bus.join(host.component) : '0.0.0.0'),
  });

  // #241: RTClib on `Wire`, the MFRC522 library on SPI, and TinyGPS++.
  const clockGpsRfid = clockGpsRfidLibraries({
    wireBegin: () => {
      wire.begun = true;
    },
    i2cWrite: (address, bytes, time) => i2cWrite(address, bytes, time),
    i2cRead: (address, count, time) => {
      const c = controller();
      if (!bus || c === null) return [];
      return bus.i2cRead(c, address, count, time, wire.problems);
    },
    spiTransfer: (bytes, time, settings, pins) => spiTransfer(bytes, time, settings, pins),
    pinOf: (n) => host.pinOf(n),
    drive: (pin, high, time) => host.drivePin?.(pin, high, time),
    drivenHigh: (pin) => host.levelOf?.(pin) === true,
    defaultCs: spiPorts[0]?.cs,
    print: (text, time) => send(port(0), text, time),
    get clock() {
      return bus?.clock ?? DEFAULT_RUN_CLOCK;
    },
  });

  // The DRV2605 haptic driver library (#288) talks to the chip through `Wire`'s controller too.
  const hapticDrivers = drv2605Library({
    write: (address, bytes, time) => (wire.begun ? i2cWrite(address, bytes, time) : 4),
    read: (address, count, time) => {
      const c = controller();
      if (!wire.begun || !bus || c === null) return [];
      return bus.i2cRead(c, address, count, time, wire.problems);
    },
    begin: () => {
      wire.begun = true;
    },
  });

  const wifiConnected = (time: number) => wifi.joinAt !== null && time >= wifi.joinAt - 1e-12;

  const serialCall = (m: string, s: SerialState, args: readonly HostArg[], time: number) => {
    switch (m) {
      case 'available':
        return arrived(s, time);
      case 'availableForWrite':
        return 63;
      case 'read':
        return arrived(s, time) > 0 ? take(s, 1).charCodeAt(0) & 0xff : -1;
      case 'peek':
        return arrived(s, time) > 0 ? s.rx[0]!.char.charCodeAt(0) & 0xff : -1;
      case 'write': {
        const text =
          typeof args[0] === 'string' ? args[0] : String.fromCharCode(num(args[0]) & 0xff);
        send(s, text, time);
        return text.length;
      }
      case 'readString':
        return timedRead(
          s,
          time,
          () => null,
          (text) => text,
        );
      case 'readStringUntil': {
        const stop = String.fromCharCode(num(args[0]) & 0xff);
        return timedRead(
          s,
          time,
          (text) => {
            const i = text.indexOf(stop);
            return i < 0 ? null : { take: i + 1, result: text.slice(0, i) };
          },
          (text) => text,
        );
      }
      case 'parseInt':
      case 'parseFloat': {
        // Skip to the first digit or minus sign, then read while it is still a number.
        const pattern = m === 'parseInt' ? /-?\d+/ : /-?(\d+\.?\d*|\.\d+)/;
        const result = timedRead(
          s,
          time,
          (text) => {
            const match = pattern.exec(text);
            if (!match) return null;
            const end = match.index + match[0].length;
            // The number may still be arriving: only stop at a character after it.
            if (end >= text.length) return null;
            return { take: end, result: match[0] };
          },
          (text) => pattern.exec(text)?.[0] ?? '0',
        );
        if (typeof result !== 'string') return result;
        return m === 'parseInt' ? Number.parseInt(result, 10) | 0 : Math.fround(Number(result));
      }
      case 'setTimeout':
        s.timeout = Math.max(0, num(args[0]));
        return 0;
      case 'flush':
        // Waits until every byte sent has gone out, as the Arduino core does (#270):
        // an RS-485 Program drops DE only after this.
        if (time < s.txDoneAt - 1e-12) return { wait: s.txDoneAt };
        return 0;
      case 'end':
        s.baud = null;
        return 0;
    }
    return undefined;
  };

  const wireCall = (m: string, args: readonly HostArg[], time: number) => {
    switch (m) {
      case 'begin':
        wire.begun = true;
        // `Wire.begin(sda, scl)` picks the Pins, as on an ESP32.
        if (args.length === 2) {
          wire.sda = host.pinOf(num(args[0])) ?? wire.sda;
          wire.scl = host.pinOf(num(args[1])) ?? wire.scl;
        }
        return 0;
      // #239: `Wire.setSDA(16); Wire.setSCL(17);` moves the bus, as the Pico core does.
      case 'setSDA':
      case 'setSCL': {
        const at = host.pinOf(num(args[0]));
        if (at === undefined) return 0;
        if (m === 'setSDA') wire.sda = at;
        else wire.scl = at;
        return 1;
      }
      case 'setClock':
        return 0;
      case 'beginTransmission':
        wire.address = num(args[0]) & 0x7f;
        wire.tx.length = 0;
        return 0;
      case 'write':
        if (wire.address === null || wire.tx.length >= WIRE_BUFFER) return 0;
        wire.tx.push(num(args[0]) & 0xff);
        return 1;
      case 'endTransmission': {
        const address = wire.address;
        wire.address = null;
        if (address === null || !wire.begun) return 4;
        return i2cWrite(address, [...wire.tx], time);
      }
      case 'requestFrom': {
        const c = controller();
        if (!wire.begun || !bus || c === null) return 0;
        const count = Math.max(0, Math.min(WIRE_BUFFER, num(args[1])));
        wire.rx = bus.i2cRead(c, num(args[0]) & 0x7f, count, time, wire.problems);
        return wire.rx.length;
      }
      case 'available':
        return wire.rx.length;
      case 'read':
        return wire.rx.length > 0 ? wire.rx.shift()! : -1;
    }
    return undefined;
  };

  /**
   * TinyWireM (#269): `Wire` on the ATtiny85's USI. Its `requestFrom` returns
   * 0 when the bytes came (an error number otherwise), and `send`/`receive`
   * are `write`/`read`.
   */
  const tinyWireCall = (m: string, args: readonly HostArg[], time: number) => {
    switch (m) {
      case 'send':
        return wireCall('write', args, time);
      case 'receive':
        return wireCall('read', args, time);
      case 'requestFrom': {
        const count = wireCall('requestFrom', args, time) ?? 0;
        return count > 0 ? 0 : 1;
      }
      default:
        return wireCall(m, args, time);
    }
  };

  const screenCall = (m: string, object: number, args: readonly HostArg[], time: number) => {
    const n = (i: number) => num(args[i]);
    if (m === 'new') {
      const width = n(0) > 0 ? n(0) : 128;
      const height = n(1) > 0 ? n(1) : 64;
      screens.set(object, {
        buffer: new FrameBuffer(width, height - (height % 8)),
        address: 0x3c,
        text: '',
      });
      return 0;
    }
    const screen = screens.get(object);
    if (screen === undefined) return undefined;
    const b = screen.buffer;
    switch (m) {
      case 'begin': {
        // The library starts the bus itself, then sends its start-up commands.
        wire.begun = true;
        if (args.length >= 2) screen.address = n(1) & 0x7f;
        i2cWrite(
          screen.address,
          [0x00, 0xae, 0xd5, 0x80, 0xa8, b.height - 1, 0x8d, 0x14, 0x20, 0x00, 0xa6, 0xaf],
          time,
        );
        // As in the real library, `begin` fails only if the buffer can't be made.
        return 1;
      }
      case 'display':
        i2cWrite(screen.address, [0x40, ...b.bytes], time, screen.text);
        return 0;
      case 'clearDisplay':
        b.clear();
        screen.text = '';
        return 0;
      case 'fillScreen':
        b.fill(n(0));
        if (n(0) === 0) screen.text = '';
        return 0;
      case 'invertDisplay':
        i2cWrite(screen.address, [0x00, n(0) ? 0xa7 : 0xa6], time);
        return 0;
      case 'setCursor':
        b.cursorX = n(0);
        b.cursorY = n(1);
        return 0;
      case 'setTextSize':
        b.textSize = Math.max(1, n(0));
        return 0;
      case 'setTextColor':
        b.textColor = n(0);
        b.textBackground = args.length > 1 ? n(1) : null;
        return 0;
      case 'setTextWrap':
        b.wrap = n(0) !== 0;
        return 0;
      case 'cp437':
        return 0;
      case 'drawPixel':
        b.drawPixel(n(0), n(1), n(2));
        return 0;
      case 'drawLine':
        b.drawLine(n(0), n(1), n(2), n(3), n(4));
        return 0;
      case 'drawFastHLine':
        b.drawLine(n(0), n(1), n(0) + n(2) - 1, n(1), n(3));
        return 0;
      case 'drawFastVLine':
        b.drawLine(n(0), n(1), n(0), n(1) + n(2) - 1, n(3));
        return 0;
      case 'drawRect':
        b.drawRect(n(0), n(1), n(2), n(3), n(4));
        return 0;
      case 'fillRect':
        b.fillRect(n(0), n(1), n(2), n(3), n(4));
        return 0;
      case 'drawCircle':
        b.circle(n(0), n(1), n(2), n(3), false);
        return 0;
      case 'fillCircle':
        b.circle(n(0), n(1), n(2), n(3), true);
        return 0;
      case 'width':
        return b.width;
      case 'height':
        return b.height;
    }
    return undefined;
  };

  const dhtCall = (m: string, object: number, args: readonly HostArg[], time: number) => {
    if (m === 'new') {
      dhts.set(object, {
        pin: host.pinOf(num(args[0])),
        type: num(args[1]) === 11 ? 11 : 22,
        lastRead: null,
        temperature: NaN,
        humidity: NaN,
      });
      return 0;
    }
    const d = dhts.get(object);
    if (d === undefined) return undefined;
    if (m === 'begin') return 0;
    // Too soon after the last read: the library gives the last values again.
    const interval = d.type === 11 ? DHT_MODELS[11].interval : DHT_MODELS[22].interval;
    if (d.lastRead === null || time - d.lastRead >= interval - 1e-9) {
      d.lastRead = time;
      const net = d.pin !== undefined && !host.damaged(d.pin) ? host.node(d.pin) : undefined;
      const sensor = net !== undefined && bus ? bus.dhtOn(net, host.gnd) : null;
      if (sensor === null) {
        d.temperature = NaN;
        d.humidity = NaN;
      } else {
        const r = sensor.reading();
        const decoded = dhtDecode(d.type, dhtBytes(r.model, r.temperature, r.humidity));
        d.temperature = decoded.temperature;
        d.humidity = decoded.humidity;
      }
    }
    if (m === 'readHumidity') return d.humidity;
    if (m === 'readTemperature')
      return num(args[0]) !== 0 ? Math.fround((d.temperature * 9) / 5 + 32) : d.temperature;
    return undefined;
  };

  const wifiCall = (m: string, args: readonly HostArg[], time: number) => {
    const connected = wifiConnected(time);
    if (connected && wifi.ip === '' && bus) wifi.ip = bus.join(host.component);
    switch (m) {
      case 'begin':
        // Any network name joins the pretend network, after a short time (ADR-0064).
        wifi.ssid = str(args[0]);
        if (wifi.joinAt === null) wifi.joinAt = time + WIFI_JOIN_TIME;
        return connected ? WL_CONNECTED : WL_DISCONNECTED;
      case 'status':
        return connected ? WL_CONNECTED : wifi.joinAt !== null ? WL_DISCONNECTED : WL_IDLE_STATUS;
      case 'localIP':
        return connected ? wifi.ip : '0.0.0.0';
      case 'SSID':
        return connected ? wifi.ssid : '';
      case 'RSSI':
        return connected ? -55 : 0;
      case 'mode':
        return 1;
      case 'disconnect':
        wifi.joinAt = null;
        wifi.ip = '';
        return 1;
    }
    return undefined;
  };

  const httpCall = (m: string, object: number, args: readonly HostArg[], time: number) => {
    let h = https.get(object);
    if (h === undefined) {
      h = { url: null, pending: null, response: '' };
      https.set(object, h);
    }
    switch (m) {
      case 'begin':
        // begin(url), or begin(client, url) on the ESP8266.
        h.url = str(args[args.length - 1]);
        return 1;
      case 'addHeader':
        return 0;
      case 'getString':
        return h.response;
      case 'end':
        h.url = null;
        return 0;
      case 'GET':
      case 'POST': {
        if (h.pending !== null) {
          if (time < h.pending.readyAt - 1e-12) return { wait: h.pending.readyAt };
          const { status, response } = h.pending;
          h.pending = null;
          h.response = response;
          return status;
        }
        // #286 a W5500 on the pretend network serves `HTTPClient` too
        const online = wifiConnected(time) || wiredComms.online(time);
        if (h.url === null || !online || !bus) {
          h.response = '';
          return -1;
        }
        const body = m === 'POST' ? str(args[0]) : '';
        const request = bus.http(host.component, m, h.url, body, time);
        host.ctx().message({
          type: 'network',
          method: m,
          path: request.path,
          body,
          status: request.status,
          time,
        });
        h.pending = {
          status: request.status,
          response: request.response,
          readyAt: time + HTTP_LATENCY,
        };
        return { wait: h.pending.readyAt };
      }
    }
    return undefined;
  };

  return {
    /** The board's I2S ports (#270): what an I2S library or `machine.I2S` calls. */
    i2s,
    /** A library call, or undefined if no library here has it. */
    call(call: HostCall, args: readonly HostArg[], time: number) {
      const dot = call.name.indexOf('.');
      // Library functions outside a class (`SPISettings(…)`, `fill_solid(…)`).
      if (dot < 0)
        return (
          clockGpsRfid.call('', call.name, call.object, args, time) ??
          displays.call('', call.name, call.object, args, time)
        );
      const cls = call.name.slice(0, dot);
      const m = call.name.slice(dot + 1);
      switch (cls) {
        case 'Serial':
          return serialCall(m, port(call.object), args, time);
        case 'TwoWire':
          return wireCall(m, args, time);
        case 'USI_TWI':
          return tinyWireCall(m, args, time);
        case 'Adafruit_SSD1306':
          // Over SPI (6 or 7 Pins in the constructor) the display libraries own it.
          if ((m === 'new' && args.length >= 6) || displays.owns(call.object))
            return displays.call(cls, m, call.object, args, time);
          return screenCall(m, call.object, args, time);
        case 'Adafruit_PWMServoDriver':
          return pwmDrivers.call(m, call.object, args.map(num), time);
        case 'Adafruit_DRV2605':
          return hapticDrivers.call(m, call.object, args.map(num), time);
        case 'DHT':
          return dhtCall(m, call.object, args, time);
        case 'Adafruit_VEML6070':
          return veml6070.call(m, call.object, args, time);
        case 'WiFiClass':
          return wifiCall(m, args, time);
        case 'WiFiClient':
          return 0;
        case 'HTTPClient':
          return httpCall(m, call.object, args, time);
        case 'SPIClass':
          return spiCall(m, 0, args, time);
        case 'SPIClass1':
          return spiCall(m, 1, args, time);
        case 'MachineSPI':
          return machineSpiCall(m, call.object, args, time);
        case 'IRrecv':
        case 'IRsend':
          return ir.call(cls, m, args, time);
        case 'RF24':
        case 'SoftwareSerial':
        case 'DFRobotDFPlayerMini':
          return comms.call(cls, m, call.object, args, time);
        // #283 liquid, weather, sound and other sensors
        case 'Adafruit_Fingerprint':
        case 'I2SLegacyClass':
        case 'MachineI2S':
        case 'OV767X':
          return moreSensors.call(cls, m, call.object, args, time);
      }
      // Each returns undefined for a class it doesn't have (or a void method).
      return (
        displays.call(cls, m, call.object, args, time) ??
        hid.call(cls, m, args, time) ??
        cardCall(cls, m, call.object, args, time) ??
        light.call(cls, m, call.object, args, time) ??
        sensors.call(cls, m, call.object, args, time) ??
        environment.call(cls, m, call.object, args, time) ??
        expanders.call(cls, m, call.object, args, time) ??
        // #282, before #239's: it answers only the events it filled.
        precision.call(cls, m, call.object, args, time) ??
        motion.call(cls, m, call.object, args, time) ??
        converters.call(cls, m, call.object, args, time) ??
        clockGpsRfid.call(cls, m, call.object, args, time) ??
        temperature.call(cls, m, call.object, args, time) ??
        // #287 audio modules
        audioModules.call(cls, m, call.object, args, time) ??
        // #281 body, temperature and air sensors
        bodyAir.call(cls, m, call.object, args, time) ??
        // #285
        wireless.call(cls, m, call.object, args, time) ??
        // #286
        wiredComms.call(cls, m, call.object, args, time)
      );
    },
    /** `display.print("Hi")`: text into a screen's buffer. */
    print(object: number, text: string, time = 0) {
      if (comms.print(object, text, time)) return;
      if (displays.print(object, text, time)) return;
      if (sdCards.print(object, text, time)) return;
      // #285 `LoRa.print(…)`
      if (wireless.print(object, text, time)) return;
      // #286 `client.print(…)` on an EthernetClient
      if (wiredComms.print(object, text, time)) return;
      const screen = screens.get(object);
      if (screen === undefined) throw new HostError('host', { reason: 'noLibrary' });
      screen.buffer.print(text);
      screen.text += text;
    },
    serialWrite(text: string, time: number, index = 0) {
      send(port(index), text, time);
    },
    serialBegin(index: number, baud: number, time: number) {
      const s = port(index);
      s.baud = baud;
      // Bytes already on their way (sent at the same power-up instant) still arrive.
      if (s.uart && bus) bus.begin(s.uart, time);
      // The TX line idles HIGH once the port is started.
      const uart = profile.uarts.find((u) => u.port === ports[index]);
      if (uart && !host.damaged(uart.tx)) host.idleHigh(uart.tx, time);
    },
    /** A byte decoded from a port's RX Pin (#185). */
    serialReceive(index: number, byte: number, time: number) {
      const s = serial[index];
      if (s && s.rx.length < SERIAL_RX_BUFFER)
        s.rx.push({ char: String.fromCharCode(byte & 0xff), at: time });
    },
    /** Text typed into the Serial Monitor: it arrives on `Serial` now. */
    serialInput(text: string, time: number) {
      // #279: a board with no USB hears the Serial Monitor only through a USB-serial adapter.
      if (profile.noUsb) return;
      const s = serial[0]!;
      for (const char of text) if (s.rx.length < SERIAL_RX_BUFFER) s.rx.push({ char, at: time });
    },
    /** Back to how a reset leaves the board: nothing started, nothing received (power-up). */
    reset() {
      for (const s of serial) {
        s.baud = null;
        s.rx.length = 0;
        s.timeout = SERIAL_TIMEOUT;
        s.wait = null;
        s.txDoneAt = 0;
      }
      wire.begun = false;
      wire.sda = profile.i2c?.sda;
      wire.scl = profile.i2c?.scl;
      wire.address = null;
      wire.tx = [];
      wire.rx = [];
      wire.problems = { missing: new Set(), noPullups: false, swapped: false, duplicate: false };
      screens.clear();
      displays.reset();
      spi.begun = [];
      spi.pins = spiPorts.map((p): SpiPins => ({ sck: p.sck, mosi: p.mosi, miso: p.miso }));
      spi.settings = spiPorts.map(() => ({ mode: 0, msbFirst: true, clock: SPI_DEFAULT_CLOCK }));
      spi.problems = noSpiProblems();
      machineSpi.clear();
      ledProblems = noLedProblems();
      twoWireProblems = { noDevice: false, swapped: false, noGround: false };
      pinsOnNet = null;
      pwmDrivers.reset();
      motion.reset();
      hapticDrivers.reset();
      dhts.clear();
      veml6070.reset();
      https.clear();
      light.reset();
      hid.reset();
      converters.reset();
      audioModules.reset();
      sdCards.reset();
      wifi.joinAt = joinedAtBoot;
      wifi.ssid = '';
      wifi.ip = '';
      ir.reset();
      sensors.reset();
      environment.reset();
      expanders.reset();
      clockGpsRfid.reset();
      comms.reset();
      temperature.reset();
      i2s.reset();
      precision.reset();
      // #281 body, temperature and air sensors
      bodyAir.reset();
      // #285
      wireless.reset();
      // #283
      moreSensors.reset();
      // #286
      wiredComms.reset();
    },
    /**
     * The 7-bit addresses that answer on the board's I2C bus (MicroPython's
     * `I2C.scan()`): an empty write to each, which no device acts on. It leaves
     * the Diagnoses' record of missing addresses as it was.
     */
    i2cScan(time: number): number[] {
      const c = controller();
      if (!bus || c === null) return [];
      const found: number[] = [];
      for (let address = 0x08; address < 0x78; address++) {
        const problems: I2cProblems = {
          missing: new Set(),
          noPullups: false,
          swapped: false,
          duplicate: false,
        };
        if (bus.i2cWrite(c, address, [], time, problems) === 0) found.push(address);
      }
      return found;
    },
    /** Whether a serial read is waiting for bytes, so a new byte should run the Program. */
    waiting(): boolean {
      // #286 a Modbus reply on its way
      return serial.some((s) => s.wait !== null) || wiredComms.waiting();
    },
    /** For Diagnoses: each started port's baud rate, and what went wrong on I2C. */
    report(): Record<string, number | boolean> {
      const out: Record<string, number | boolean> = {};
      serial.forEach((s, i) => {
        if (s.baud !== null) out[`baud${i}`] = s.baud;
      });
      const missing = [...wire.problems.missing];
      if (missing.length > 0) out.i2cMissing = Math.min(...missing);
      if (wire.problems.noPullups) out.i2cNoPullups = true;
      if (wire.problems.swapped) out.i2cSwapped = true;
      if (wire.problems.duplicate) out.i2cDuplicate = true;
      if (wifi.joinAt !== null) out.wifi = true;
      // SPI and the LED and TM1637 lines (#221): why messages were lost.
      const sp = spi.problems;
      if (sp.csNotDriven) out.spiCsNotDriven = true;
      if (sp.swapped) out.spiSwapped = true;
      if (sp.noSck) out.spiNoSck = true;
      if (sp.mode) out.spiMode = true;
      if (sp.noGround) out.spiNoGround = true;
      if (sp.noDevice) out.spiNoDevice = true;
      // #284: clock and data swapped.
      if (sp.clockDataSwapped) out.spiClockDataSwapped = true;
      if (ledProblems.level) out.ledLevel = true;
      if (ledProblems.marginal) out.ledMarginal = true;
      if (ledProblems.noGround) out.ledNoGround = true;
      if (ledProblems.noChain) out.ledNoChain = true;
      if (twoWireProblems.swapped) out.twoWireSwapped = true;
      if (twoWireProblems.noGround) out.twoWireNoGround = true;
      if (twoWireProblems.noDevice) out.twoWireNoDevice = true;
      Object.assign(out, ir.report());
      Object.assign(out, sensors.report());
      Object.assign(out, i2s.report());
      Object.assign(out, comms.report());
      Object.assign(out, temperature.report());
      // #281 body, temperature and air sensors
      Object.assign(out, bodyAir.report());
      // #285
      Object.assign(out, wireless.report());
      // #283
      Object.assign(out, moreSensors.report());
      return out;
    },
  };
}

export type BoardLibraries = ReturnType<typeof boardLibraries>;
