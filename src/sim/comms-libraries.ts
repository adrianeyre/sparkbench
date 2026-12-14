import type { BoardHost, SpiPins } from './board-libraries';
import type { SpiSettings, UartPort } from './bus';
import {
  DFPLAYER_CMD,
  NRF24_CMD,
  NRF24_REG,
  dfplayerFrame,
  parseDfplayerFrames,
} from './comms-devices';
import type { HostArg, HostArray } from './mcu';
import { HostError } from './mcu';
import { NRF24_AIR_TIME } from './radio';

/**
 * The board's side of the radio, serial and MP3 player libraries (#223,
 * #245, #247): `RF24` (and MicroPython's `nrf24l01`, which uses it), each
 * call one or more SPI transactions to an nRF24L01's registers through the
 * bus hub (ADR-0082); `SoftwareSerial`, a serial port on any two Pins that
 * talks through the bus hub as `Serial` does (ADR-0063); and
 * `DFRobotDFPlayerMini`, whose calls are frames on a serial port.
 */

/** A serial port as these libraries use it: a hardware `Serial` or a `SoftwareSerial`. */
export interface SerialLink {
  send(text: string, time: number): void;
  /** Bytes arrived by `time`. */
  arrived(time: number): number;
  /** Takes the first `count` bytes. */
  take(count: number): string;
  /** When the next byte on its way arrives, if one is. */
  next?(): number | undefined;
}

/**
 * A serial port as the #283 and #286 libraries use it (the fingerprint
 * reader, ModbusMaster, Rdm6300): bytes in and out, and when the next arrives.
 */
export interface CommsStream {
  write(text: string, time: number): void;
  /** The bytes that have arrived by `time`, taken off the port. */
  take(time: number): number[];
  /** When the next byte on its way arrives, if one is. */
  next(): number | undefined;
}

export interface CommsEnvironment {
  readonly host: BoardHost;
  /** One SPI transaction on the board's SPI port (or on `pins`): the reply bytes. */
  spiTransfer(
    bytes: ArrayLike<number>,
    time: number,
    settings: SpiSettings,
    pins?: SpiPins,
  ): number[];
  /** A hardware serial port by index (`Serial` is 0). */
  hardwareSerial(index: number): SerialLink | undefined;
}

const num = (a: HostArg | undefined): number => (typeof a === 'number' ? a : 0);

/** Bytes each element of a C array of this scalar type code takes (bool … float). */
const ELEM_BYTES = [1, 1, 1, 2, 2, 4, 4, 4];

/** The bytes in the first `length` bytes of an array, little-endian as on the boards. */
export function packArray(a: HostArray, length: number): number[] {
  const size = ELEM_BYTES[a.elem ?? 2] ?? 1;
  const out: number[] = [];
  const view = new DataView(new ArrayBuffer(4));
  for (let i = 0; i < a.length && out.length < length; i++) {
    const v = a.get(i);
    if (a.elem === 7) view.setFloat32(0, v, true);
    else view.setUint32(0, v >>> 0, true);
    for (let k = 0; k < size && out.length < length; k++) out.push(view.getUint8(k));
  }
  while (out.length < length) out.push(0);
  return out;
}

/** Puts bytes back into an array's elements, little-endian. */
export function unpackArray(a: HostArray, bytes: readonly number[]): void {
  const size = ELEM_BYTES[a.elem ?? 2] ?? 1;
  const view = new DataView(new ArrayBuffer(4));
  for (let i = 0; i < a.length && i * size < bytes.length; i++) {
    for (let k = 0; k < 4; k++) view.setUint8(k, k < size ? (bytes[i * size + k] ?? 0) : 0);
    const e = a.elem ?? 2;
    let v: number;
    if (e === 7) v = view.getFloat32(0, true);
    else if (e === 1) v = view.getInt8(0);
    else if (e === 3) v = view.getInt16(0, true);
    else if (e === 5) v = view.getInt32(0, true);
    else if (e === 4) v = view.getUint16(0, true);
    else if (e === 6) v = view.getUint32(0, true);
    else v = view.getUint8(0);
    a.set(i, v);
  }
}

// ---- RF24 --------------------------------------------------------------------------

/** RF24 talks at 10 MHz, mode 0, MSB first. */
const RF24_SPI: SpiSettings = { mode: 0, msbFirst: true, clock: 10_000_000 };
/** RF24's defaults: channel 76, 32-byte payloads. */
export const RF24_CHANNEL = 76;
export const RF24_PAYLOAD = 32;

const STATUS_TX_DS = 0x20;
const CONFIG_PWR_UP = 0x02;
const CONFIG_PRIM_RX = 0x01;

interface Rf24State {
  readonly ce: string | undefined;
  readonly csn: string | undefined;
  /** Python's bus Pins, or undefined for the board's SPI port. */
  pins: SpiPins | undefined;
  payload: number;
  dynamic: boolean;
  pipe0Reading: number[] | null;
  txAddress: number[];
  /** A `write` in the air (`air`), or one whose result is known, waiting out its retries (`done`). */
  pending: { phase: 'air' | 'done'; until: number; ok: boolean } | null;
  /** When `begin()`'s 5 ms settling delay ends, while it waits. */
  settling: number | null;
  /** When an empty `available()` poll ends, while it waits. */
  polled: number | null;
  writes: number;
  failed: number;
}

/** How long an `available()` that finds nothing takes (s). */
const RF24_POLL = 100e-6;

/** A finished `write`'s result: 1 when acknowledged. */
function finish(r: Rf24State): number {
  const ok = r.pending?.ok === true;
  r.pending = null;
  return ok ? 1 : 0;
}

function rf24Library(env: CommsEnvironment) {
  const { host } = env;
  const radios = new Map<number, Rf24State>();

  const txn = (r: Rf24State, bytes: readonly number[], time: number): number[] => {
    if (r.csn !== undefined) host.drivePin?.(r.csn, false, time);
    const back = env.spiTransfer(bytes, time, RF24_SPI, r.pins);
    if (r.csn !== undefined) host.drivePin?.(r.csn, true, time);
    return back;
  };
  const readReg = (r: Rf24State, reg: number, time: number) =>
    txn(r, [reg & 0x1f, 0xff], time)[1] ?? 0;
  const writeReg = (r: Rf24State, reg: number, data: readonly number[], time: number) =>
    txn(r, [0x20 | (reg & 0x1f), ...data], time);
  const ce = (r: Rf24State, high: boolean, time: number) => {
    if (r.ce !== undefined) host.drivePin?.(r.ce, high, time);
  };
  const address = (a: HostArg | undefined): number[] => {
    if (typeof a === 'object')
      return packArray(
        { ...a, elem: a.elem ?? 2 },
        Math.min(5, a.length * (a.elem === undefined ? 1 : (ELEM_BYTES[a.elem] ?? 1))),
      );
    // A number: its five low bytes (the subset's numbers are 32 bits).
    const n = num(a);
    return [n & 0xff, (n >>> 8) & 0xff, (n >>> 16) & 0xff, (n >>> 24) & 0xff, 0];
  };
  const widths = (r: Rf24State, time: number) => {
    for (let p = 0; p < 6; p++) writeReg(r, NRF24_REG.RX_PW_P0 + p, [r.payload], time);
  };
  const setConfig = (r: Rf24State, set: number, clear: number, time: number) =>
    writeReg(r, NRF24_REG.CONFIG, [(readReg(r, NRF24_REG.CONFIG, time) | set) & ~clear], time);

  /** RF24's `begin()`: its register set-up; true when the chip answers. */
  const begin = (r: Rf24State, time: number): boolean => {
    ce(r, false, time);
    if (r.csn !== undefined) host.drivePin?.(r.csn, true, time);
    writeReg(r, NRF24_REG.CONFIG, [0x0c], time);
    writeReg(r, NRF24_REG.SETUP_RETR, [0x5f], time);
    writeReg(r, NRF24_REG.RF_SETUP, [0x07], time);
    const setup = readReg(r, NRF24_REG.RF_SETUP, time);
    writeReg(r, NRF24_REG.FEATURE, [0], time);
    writeReg(r, NRF24_REG.DYNPD, [0], time);
    writeReg(r, NRF24_REG.EN_AA, [0x3f], time);
    writeReg(r, NRF24_REG.EN_RXADDR, [0x03], time);
    writeReg(r, NRF24_REG.SETUP_AW, [0x03], time);
    widths(r, time);
    writeReg(r, NRF24_REG.RF_CH, [RF24_CHANNEL], time);
    writeReg(r, NRF24_REG.STATUS, [0x70], time);
    txn(r, [NRF24_CMD.FLUSH_RX], time);
    txn(r, [NRF24_CMD.FLUSH_TX], time);
    writeReg(r, NRF24_REG.CONFIG, [0x0e], time);
    return setup !== 0 && setup !== 0xff;
  };

  /** micropython-lib's `NRF24L01(spi, cs, ce, channel, payload_size)` set-up. */
  const micropythonInit = (r: Rf24State, channel: number, time: number): boolean => {
    ce(r, false, time);
    if (r.csn !== undefined) host.drivePin?.(r.csn, true, time);
    writeReg(r, NRF24_REG.SETUP_AW, [0x03], time);
    if (readReg(r, NRF24_REG.SETUP_AW, time) !== 0x03) return false;
    writeReg(r, NRF24_REG.DYNPD, [0], time);
    writeReg(r, NRF24_REG.SETUP_RETR, [(6 << 4) | 8], time);
    // POWER_3 and SPEED_250K, then CRC of 2 bytes.
    writeReg(r, NRF24_REG.RF_SETUP, [0x26], time);
    writeReg(r, NRF24_REG.CONFIG, [0x0c], time);
    writeReg(r, NRF24_REG.STATUS, [0x70], time);
    writeReg(r, NRF24_REG.RF_CH, [Math.min(125, channel)], time);
    txn(r, [NRF24_CMD.FLUSH_RX], time);
    txn(r, [NRF24_CMD.FLUSH_TX], time);
    return true;
  };

  const startListening = (r: Rf24State, time: number) => {
    setConfig(r, CONFIG_PRIM_RX | CONFIG_PWR_UP, 0, time);
    writeReg(r, NRF24_REG.STATUS, [0x70], time);
    if (r.pipe0Reading !== null) writeReg(r, NRF24_REG.RX_ADDR_P0, r.pipe0Reading, time);
    else writeReg(r, NRF24_REG.EN_RXADDR, [readReg(r, NRF24_REG.EN_RXADDR, time) & ~1], time);
    ce(r, true, time);
  };

  const stopListening = (r: Rf24State, time: number) => {
    ce(r, false, time);
    setConfig(r, 0, CONFIG_PRIM_RX, time);
    writeReg(r, NRF24_REG.EN_RXADDR, [readReg(r, NRF24_REG.EN_RXADDR, time) | 1], time);
    writeReg(r, NRF24_REG.RX_ADDR_P0, r.txAddress, time);
  };

  const call = (m: string, object: number, args: readonly HostArg[], time: number) => {
    if (m === 'new') {
      const pin = (n: number) => (n >= 0 ? host.pinOf(n) : undefined);
      radios.set(object, {
        ce: pin(num(args[0])),
        csn: pin(num(args[1])),
        pins: undefined,
        payload: RF24_PAYLOAD,
        dynamic: false,
        pipe0Reading: null,
        txAddress: [0xe7, 0xe7, 0xe7, 0xe7, 0xe7],
        pending: null,
        settling: null,
        polled: null,
        writes: 0,
        failed: 0,
      });
      return 0;
    }
    const r = radios.get(object);
    if (r === undefined) return undefined;
    const n = (i: number) => num(args[i]);
    switch (m) {
      case 'pins': {
        // Python's machine.SPI Pins: sck, mosi, miso (−1 for none).
        const sck = host.pinOf(n(0));
        const mosi = host.pinOf(n(1));
        if (sck !== undefined && mosi !== undefined)
          r.pins = { sck, mosi, ...(n(2) >= 0 && { miso: host.pinOf(n(2)) }) };
        return 0;
      }
      case 'begin':
        // RF24 waits 5 ms for the chip to settle after power-up before setting it up.
        if (r.settling === null) {
          r.settling = time + 0.005;
          return { wait: r.settling };
        }
        if (time < r.settling - 1e-12) return { wait: r.settling };
        r.settling = null;
        return begin(r, time) ? 1 : 0;
      case 'micropythonInit':
        r.payload = Math.max(1, Math.min(32, n(1)));
        return micropythonInit(r, n(0), time) ? 1 : 0;
      case 'isChipConnected': {
        const aw = readReg(r, NRF24_REG.SETUP_AW, time);
        return aw >= 1 && aw <= 3 ? 1 : 0;
      }
      case 'setChannel':
        writeReg(r, NRF24_REG.RF_CH, [Math.max(0, Math.min(125, n(0)))], time);
        return 0;
      case 'getChannel':
        return readReg(r, NRF24_REG.RF_CH, time);
      case 'setPALevel': {
        const s = readReg(r, NRF24_REG.RF_SETUP, time);
        writeReg(r, NRF24_REG.RF_SETUP, [(s & ~0x06) | ((Math.min(3, n(0)) & 3) << 1)], time);
        return 0;
      }
      case 'getPALevel':
        return (readReg(r, NRF24_REG.RF_SETUP, time) >> 1) & 3;
      case 'setDataRate': {
        const s = readReg(r, NRF24_REG.RF_SETUP, time) & ~0x28;
        const bits = n(0) === 2 ? 0x20 : n(0) === 1 ? 0x08 : 0;
        writeReg(r, NRF24_REG.RF_SETUP, [s | bits], time);
        return 1;
      }
      case 'getDataRate': {
        const s = readReg(r, NRF24_REG.RF_SETUP, time);
        return s & 0x20 ? 2 : s & 0x08 ? 1 : 0;
      }
      case 'setPowerSpeed': {
        // MicroPython's set_power_speed(power, speed): the RF_SETUP bits as given.
        const s = readReg(r, NRF24_REG.RF_SETUP, time) & 0b11010001;
        writeReg(r, NRF24_REG.RF_SETUP, [s | (n(0) & 0x06) | (n(1) & 0x28)], time);
        return 0;
      }
      case 'setPayloadSize':
        r.payload = Math.max(1, Math.min(32, n(0)));
        widths(r, time);
        return 0;
      case 'getPayloadSize':
        return r.payload;
      case 'setAddressWidth':
        writeReg(r, NRF24_REG.SETUP_AW, [Math.max(1, Math.min(3, n(0) - 2))], time);
        return 0;
      case 'setRetries':
        writeReg(r, NRF24_REG.SETUP_RETR, [((n(0) & 15) << 4) | (n(1) & 15)], time);
        return 0;
      case 'setAutoAck': {
        if (args.length === 1) {
          writeReg(r, NRF24_REG.EN_AA, [n(0) ? 0x3f : 0], time);
          return 0;
        }
        const aa = readReg(r, NRF24_REG.EN_AA, time);
        const bit = 1 << (n(0) & 7);
        writeReg(r, NRF24_REG.EN_AA, [n(1) ? aa | bit : aa & ~bit], time);
        return 0;
      }
      case 'setCRCLength': {
        const c = n(0) === 0 ? 0 : n(0) === 1 ? 0x08 : 0x0c;
        setConfig(r, c, 0x0c & ~c, time);
        return 0;
      }
      case 'enableDynamicPayloads':
        r.dynamic = true;
        writeReg(r, NRF24_REG.FEATURE, [readReg(r, NRF24_REG.FEATURE, time) | 0x04], time);
        writeReg(r, NRF24_REG.DYNPD, [0x3f], time);
        return 0;
      case 'disableDynamicPayloads':
        r.dynamic = false;
        writeReg(r, NRF24_REG.FEATURE, [0], time);
        writeReg(r, NRF24_REG.DYNPD, [0], time);
        return 0;
      case 'getDynamicPayloadSize':
        return txn(r, [NRF24_CMD.R_RX_PL_WID, 0xff], time)[1] ?? 0;
      case 'openWritingPipe': {
        r.txAddress = address(args[0]);
        writeReg(r, NRF24_REG.RX_ADDR_P0, r.txAddress, time);
        writeReg(r, NRF24_REG.TX_ADDR, r.txAddress, time);
        writeReg(r, NRF24_REG.RX_PW_P0, [r.payload], time);
        return 0;
      }
      case 'openReadingPipe': {
        const pipe = n(0);
        if (pipe < 0 || pipe > 5) return 0;
        const a = address(args[1]);
        if (pipe === 0) r.pipe0Reading = a;
        writeReg(r, NRF24_REG.RX_ADDR_P0 + pipe, pipe < 2 ? a : [a[0]!], time);
        writeReg(r, NRF24_REG.RX_PW_P0 + pipe, [r.payload], time);
        writeReg(
          r,
          NRF24_REG.EN_RXADDR,
          [readReg(r, NRF24_REG.EN_RXADDR, time) | (1 << pipe)],
          time,
        );
        return 0;
      }
      case 'closeReadingPipe':
        writeReg(
          r,
          NRF24_REG.EN_RXADDR,
          [readReg(r, NRF24_REG.EN_RXADDR, time) & ~(1 << (n(0) & 7))],
          time,
        );
        if (n(0) === 0) r.pipe0Reading = null;
        return 0;
      case 'startListening':
        startListening(r, time);
        return 0;
      case 'stopListening':
        stopListening(r, time);
        return 0;
      case 'txMode':
        // MicroPython's send_start: powered up, out of listening.
        ce(r, false, time);
        setConfig(r, CONFIG_PWR_UP, CONFIG_PRIM_RX, time);
        return 0;
      case 'available': {
        // An empty poll takes as long as the SPI read and the loop around it
        // (RF24_POLL), so a Program polling in `loop()` doesn't toggle CSN every
        // few microseconds of simulated time.
        if (r.polled !== null) {
          if (time < r.polled - 1e-12) return { wait: r.polled };
          r.polled = null;
          return 0;
        }
        const fifo = readReg(r, NRF24_REG.FIFO_STATUS, time);
        if (!(fifo & 1)) return 1;
        r.polled = time + RF24_POLL;
        return { wait: r.polled };
      }
      case 'read': {
        const a = args[0];
        const width = r.dynamic ? (txn(r, [NRF24_CMD.R_RX_PL_WID, 0xff], time)[1] ?? 0) : r.payload;
        const back = txn(r, [NRF24_CMD.R_RX_PAYLOAD, ...new Array<number>(width).fill(0xff)], time);
        writeReg(r, NRF24_REG.STATUS, [0x40], time);
        if (typeof a === 'object') unpackArray(a, back.slice(1, 1 + Math.max(0, n(1))));
        return 0;
      }
      case 'write': {
        // Two steps, as RF24's write polls the chip: the payload goes with CE HIGH; then
        // the chip's flags say whether it was acknowledged.
        const p = r.pending;
        if (p !== null && time < p.until - 1e-12) return { wait: p.until };
        if (p?.phase === 'air') {
          const status = txn(r, [NRF24_CMD.NOP], time)[0] ?? 0;
          ce(r, false, time);
          const ok = (status & STATUS_TX_DS) !== 0;
          writeReg(r, NRF24_REG.STATUS, [0x70], time);
          if (!ok) {
            txn(r, [NRF24_CMD.FLUSH_TX], time);
            r.failed += 1;
          }
          // A lost payload takes every retry before the chip gives up.
          const retr = readReg(r, NRF24_REG.SETUP_RETR, time);
          const giveUp = (((retr >> 4) + 1) * 250e-6 + 130e-6) * (retr & 15);
          r.pending = { phase: 'done', until: time + (ok ? 0 : giveUp), ok };
          if (ok || giveUp <= 0) return finish(r);
          return { wait: r.pending.until };
        }
        if (p?.phase === 'done') return finish(r);
        const a = args[0];
        const length = Math.max(0, Math.min(32, n(1)));
        const data = typeof a === 'object' ? packArray(a, length) : [];
        const payload = r.dynamic
          ? data
          : [...data, ...new Array<number>(r.payload).fill(0)].slice(0, r.payload);
        txn(r, [NRF24_CMD.W_TX_PAYLOAD, ...payload], time);
        ce(r, true, time);
        r.writes += 1;
        r.pending = { phase: 'air', until: time + NRF24_AIR_TIME, ok: false };
        return { wait: r.pending.until };
      }
      case 'powerDown':
        ce(r, false, time);
        setConfig(r, 0, CONFIG_PWR_UP, time);
        return 0;
      case 'powerUp':
        setConfig(r, CONFIG_PWR_UP, 0, time);
        return 0;
      case 'flush_rx':
        txn(r, [NRF24_CMD.FLUSH_RX], time);
        return 0;
      case 'flush_tx':
        txn(r, [NRF24_CMD.FLUSH_TX], time);
        return 0;
      case 'testCarrier':
      case 'testRPD':
        return readReg(r, NRF24_REG.RPD, time) & 1;
      case 'failureDetected':
        return 0;
      case 'readRegister':
        return readReg(r, n(0), time);
      case 'writeRegister':
        writeReg(r, n(0), [n(1) & 0xff], time);
        return 0;
    }
    return undefined;
  };

  return {
    call,
    reset() {
      radios.clear();
    },
    report(): Record<string, number> {
      const out: Record<string, number> = {};
      const number = (pin: string | undefined) =>
        pin === undefined ? undefined : host.profile.io.find((io) => io.pin === pin)?.number;
      for (const r of radios.values()) {
        const cePin = number(r.ce);
        const csnPin = number(r.csn);
        if (cePin !== undefined) out.rf24Ce = cePin;
        if (csnPin !== undefined) out.rf24Csn = csnPin;
        if (r.writes > 0) out.rf24Writes = r.writes;
        if (r.failed > 0) out.rf24Failed = r.failed;
      }
      return out;
    },
  };
}

// ---- SoftwareSerial ------------------------------------------------------------------

interface SoftSerial {
  readonly rx: string | undefined;
  readonly tx: string | undefined;
  baud: number | null;
  readonly buffer: { readonly char: string; readonly at: number }[];
  readonly port: UartPort | null;
  timeout: number;
  wait: { deadline: number } | null;
}

function softwareSerialLibrary(host: BoardHost) {
  const objects = new Map<number, SoftSerial>();
  /** Ports in the bus hub, by Pins: the hub keeps them for the Run, so a new one reuses its port. */
  const ports = new Map<string, { port: UartPort; owner: { current: SoftSerial | null } }>();
  const highAt = host.profile.logicVoltage * host.profile.inputThreshold.high;

  const make = (rx: string | undefined, tx: string | undefined): SoftSerial => {
    const rxNet = rx !== undefined ? host.node(rx) : undefined;
    const txNet = tx !== undefined ? host.node(tx) : undefined;
    let entry: { port: UartPort; owner: { current: SoftSerial | null } } | undefined;
    if (host.bus && rxNet !== undefined && txNet !== undefined) {
      const key = `${rx}/${tx}`;
      entry = ports.get(key);
      if (entry === undefined) {
        const owner: { current: SoftSerial | null } = { current: null };
        const port: UartPort = {
          block: host.block,
          component: host.component,
          // Software ports after the hardware ones.
          port: 100 + ports.size,
          tx: txNet,
          rx: rxNet,
          gnd: host.gnd,
          highAt,
          baud: () => owner.current?.baud ?? null,
          rxDamaged: () => rx !== undefined && host.damaged(rx),
          receive: (char, at) => {
            const o = owner.current;
            if (o && o.buffer.length < 64) o.buffer.push({ char, at });
          },
        };
        host.bus.addPort(port);
        entry = { port, owner };
        ports.set(key, entry);
      }
    }
    const s: SoftSerial = {
      rx,
      tx,
      baud: null,
      buffer: [],
      port: entry?.port ?? null,
      timeout: 1000,
      wait: null,
    };
    if (entry) entry.owner.current = s;
    return s;
  };

  const arrived = (s: SoftSerial, time: number) => {
    let n = 0;
    while (n < s.buffer.length && s.buffer[n]!.at <= time + 1e-12) n++;
    return n;
  };
  const take = (s: SoftSerial, count: number) =>
    s.buffer
      .splice(0, count)
      .map((r) => r.char)
      .join('');
  const send = (s: SoftSerial, text: string, time: number) => {
    if (s.port && host.bus && s.baud !== null) host.bus.send(s.port, text, time);
  };

  /** A read that waits for `done` or the timeout, as Stream's timed reads do. */
  const timed = (
    s: SoftSerial,
    time: number,
    done: (text: string) => number | null,
  ): string | { wait: number } => {
    s.wait ??= { deadline: time + s.timeout / 1000 };
    const have = s.buffer
      .slice(0, arrived(s, time))
      .map((r) => r.char)
      .join('');
    const end = done(have);
    if (end !== null) {
      s.wait = null;
      return take(s, end);
    }
    if (time >= s.wait.deadline - 1e-12) {
      s.wait = null;
      return take(s, have.length);
    }
    const next = s.buffer[have.length]?.at;
    return { wait: next !== undefined ? Math.min(next, s.wait.deadline) : s.wait.deadline };
  };

  const link = (object: number): SerialLink | undefined => {
    const s = objects.get(object);
    if (s === undefined) return undefined;
    return {
      send: (text, time) => send(s, text, time),
      arrived: (time) => arrived(s, time),
      take: (count) => take(s, count),
      next: () => s.buffer[0]?.at,
    };
  };

  return {
    link,
    owns: (object: number) => objects.has(object),
    print(object: number, text: string, time: number): boolean {
      const s = objects.get(object);
      if (s === undefined) return false;
      send(s, text, time);
      return true;
    },
    call(m: string, object: number, args: readonly HostArg[], time: number) {
      if (m === 'new') {
        objects.set(object, make(host.pinOf(num(args[0])), host.pinOf(num(args[1]))));
        return 0;
      }
      const s = objects.get(object);
      if (s === undefined) return undefined;
      switch (m) {
        case 'begin':
          s.baud = num(args[0]);
          if (s.tx !== undefined && !host.damaged(s.tx)) host.idleHigh(s.tx, time);
          return 0;
        case 'end':
          s.baud = null;
          return 0;
        case 'available':
          return arrived(s, time);
        case 'read':
          return arrived(s, time) > 0 ? take(s, 1).charCodeAt(0) & 0xff : -1;
        case 'peek':
          return arrived(s, time) > 0 ? s.buffer[0]!.char.charCodeAt(0) & 0xff : -1;
        case 'write': {
          const text =
            typeof args[0] === 'string' ? args[0] : String.fromCharCode(num(args[0]) & 0xff);
          send(s, text, time);
          return text.length;
        }
        case 'listen':
        case 'isListening':
          return 1;
        case 'overflow':
        case 'flush':
          return 0;
        case 'setTimeout':
          s.timeout = Math.max(0, num(args[0]));
          return 0;
        case 'readString':
          return timed(s, time, () => null);
        case 'readStringUntil': {
          const stop = String.fromCharCode(num(args[0]) & 0xff);
          const r = timed(s, time, (text) => {
            const i = text.indexOf(stop);
            return i < 0 ? null : i + 1;
          });
          return typeof r === 'string' && r.endsWith(stop) ? r.slice(0, -1) : r;
        }
      }
      return undefined;
    },
    reset() {
      objects.clear();
      for (const e of ports.values()) e.owner.current = null;
    },
  };
}

// ---- DFRobotDFPlayerMini ---------------------------------------------------------------

/** readType() values. */
const DF_TYPE = { TimeOut: 0, CardOnline: 4, PlayFinished: 5, Error: 6, FeedBack: 11 } as const;

interface DfState {
  link: SerialLink | null;
  ack: boolean;
  timeout: number;
  bytes: number[];
  type: number;
  param: number;
  /** A call waiting for the player's reply, by the frame it waits for. */
  pending: { cmd: number; deadline: number; settle?: number } | null;
  began: boolean;
}

function dfplayerLibrary(serial: (object: number) => SerialLink | undefined) {
  const players = new Map<number, DfState>();
  const state = (object: number) => {
    let d = players.get(object);
    if (d === undefined) {
      d = {
        link: null,
        ack: true,
        timeout: 500,
        bytes: [],
        type: DF_TYPE.TimeOut,
        param: 0,
        pending: null,
        began: false,
      };
      players.set(object, d);
    }
    return d;
  };

  const send = (d: DfState, cmd: number, param: number, time: number) =>
    d.link?.send(String.fromCharCode(...dfplayerFrame(cmd, param, d.ack)), time);

  /** Reads the frames that have arrived; the first that matches `want` (if any) is returned. */
  const collect = (d: DfState, time: number, want?: number) => {
    const link = d.link;
    if (!link) return null;
    const n = link.arrived(time);
    if (n > 0) d.bytes.push(...Array.from(link.take(n), (c) => c.charCodeAt(0) & 0xff));
    const { frames, rest } = parseDfplayerFrames(d.bytes);
    d.bytes = rest;
    let found: { cmd: number; param: number } | null = null;
    let notable = false;
    for (const f of frames) {
      if (want !== undefined && f.cmd === want && found === null) {
        found = f;
        continue;
      }
      switch (f.cmd) {
        case DFPLAYER_CMD.ONLINE:
          d.type = DF_TYPE.CardOnline;
          d.param = f.param;
          notable = true;
          break;
        case DFPLAYER_CMD.FINISHED:
          d.type = DF_TYPE.PlayFinished;
          d.param = f.param;
          notable = true;
          break;
        case DFPLAYER_CMD.ERROR:
          d.type = DF_TYPE.Error;
          d.param = f.param;
          notable = true;
          break;
        default:
          break;
      }
    }
    return { found, notable };
  };

  /** A query: send it, then wait for its reply frame (or −1 after the timeout). */
  const query = (d: DfState, cmd: number, time: number): number | { wait: number } => {
    if (d.pending === null) {
      send(d, cmd, 0, time);
      d.pending = { cmd, deadline: time + d.timeout / 1000 };
    }
    const got = collect(d, time, d.pending.cmd);
    if (got?.found) {
      d.pending = null;
      return got.found.param;
    }
    if (time >= d.pending.deadline - 1e-12) {
      d.pending = null;
      d.type = DF_TYPE.TimeOut;
      return -1;
    }
    return { wait: Math.min(d.pending.deadline, time + 0.005) };
  };

  const commands: Readonly<Record<string, (args: readonly HostArg[]) => [number, number]>> = {
    volume: (a) => [DFPLAYER_CMD.VOLUME, Math.max(0, Math.min(30, num(a[0])))],
    volumeUp: () => [DFPLAYER_CMD.VOLUME_UP, 0],
    volumeDown: () => [DFPLAYER_CMD.VOLUME_DOWN, 0],
    EQ: (a) => [DFPLAYER_CMD.EQ, num(a[0])],
    outputDevice: (a) => [DFPLAYER_CMD.OUTPUT_DEVICE, num(a[0])],
    play: (a) => [DFPLAYER_CMD.PLAY, a.length > 0 ? num(a[0]) : 1],
    next: () => [DFPLAYER_CMD.NEXT, 0],
    previous: () => [DFPLAYER_CMD.PREVIOUS, 0],
    playMp3Folder: (a) => [DFPLAYER_CMD.PLAY_MP3_FOLDER, num(a[0])],
    playFolder: (a) => [DFPLAYER_CMD.PLAY_FOLDER, ((num(a[0]) & 0xff) << 8) | (num(a[1]) & 0xff)],
    loop: (a) => [DFPLAYER_CMD.LOOP, num(a[0])],
    enableLoopAll: () => [DFPLAYER_CMD.LOOP_ALL, 1],
    disableLoopAll: () => [DFPLAYER_CMD.LOOP_ALL, 0],
    enableLoop: () => [DFPLAYER_CMD.LOOP_CURRENT, 0],
    disableLoop: () => [DFPLAYER_CMD.LOOP_CURRENT, 1],
    randomAll: () => [DFPLAYER_CMD.RANDOM, 0],
    pause: () => [DFPLAYER_CMD.PAUSE, 0],
    start: () => [DFPLAYER_CMD.START, 0],
    stop: () => [DFPLAYER_CMD.STOP, 0],
    sleep: () => [DFPLAYER_CMD.SLEEP, 0],
    reset: () => [DFPLAYER_CMD.RESET, 0],
  };
  const queries: Readonly<Record<string, number>> = {
    readState: DFPLAYER_CMD.STATE,
    readVolume: DFPLAYER_CMD.READ_VOLUME,
    readEQ: DFPLAYER_CMD.READ_EQ,
    readFileCounts: DFPLAYER_CMD.FILE_COUNT,
    readCurrentFileNumber: DFPLAYER_CMD.CURRENT_FILE,
  };

  return {
    call(m: string, object: number, args: readonly HostArg[], time: number) {
      const d = state(object);
      if (m === 'begin') {
        if (d.pending === null) {
          d.link = serial(num(args[0])) ?? null;
          if (d.link === null)
            throw new HostError('host', { reason: 'unknownFunction', name: 'begin' });
          d.ack = args.length > 1 ? num(args[1]) !== 0 : true;
          const reset = args.length > 2 ? num(args[2]) !== 0 : true;
          d.type = DF_TYPE.TimeOut;
          d.began = true;
          if (!reset) return d.ack ? 0 : 1;
          // reset(), then wait up to 2 s for the player to read its card, then 200 ms.
          send(d, DFPLAYER_CMD.RESET, 0, time);
          d.pending = { cmd: -1, deadline: time + 2 };
        }
        const p = d.pending;
        if (p.settle !== undefined) {
          if (time < p.settle - 1e-12) return { wait: p.settle };
          d.pending = null;
          return d.type === DF_TYPE.CardOnline || !d.ack ? 1 : 0;
        }
        const got = collect(d, time);
        if (got?.notable || time >= p.deadline - 1e-12) {
          p.settle = time + 0.2;
          return { wait: p.settle };
        }
        return { wait: Math.min(p.deadline, time + 0.01) };
      }
      if (!d.began) return Object.hasOwn(commands, m) || Object.hasOwn(queries, m) ? 0 : undefined;
      if (m === 'setTimeOut') {
        d.timeout = Math.max(0, num(args[0]));
        return 0;
      }
      const c = commands[m];
      if (c) {
        const [cmd, param] = c(args);
        send(d, cmd, param, time);
        return 0;
      }
      const q = queries[m];
      if (q !== undefined) return query(d, q, time);
      switch (m) {
        case 'available': {
          const got = collect(d, time);
          return got?.notable ? 1 : 0;
        }
        case 'readType':
          return d.type;
        case 'read':
          return d.param;
      }
      return undefined;
    },
    reset() {
      players.clear();
    },
    report(): Record<string, number | boolean> {
      for (const d of players.values()) if (d.began) return { dfplayerType: d.type };
      return {};
    },
  };
}

// ---- All three ---------------------------------------------------------------------

export function commsLibraries(env: CommsEnvironment) {
  const rf24 = rf24Library(env);
  const soft = softwareSerialLibrary(env.host);
  /** A serial object as `begin(mySerial)` passes it: −1 − port for `Serial`…, else a SoftwareSerial. */
  const serial = (object: number): SerialLink | undefined =>
    object < 0 ? env.hardwareSerial(-1 - object) : soft.link(object);
  const dfplayer = dfplayerLibrary(serial);
  return {
    call(cls: string, m: string, object: number, args: readonly HostArg[], time: number) {
      if (cls === 'RF24') return rf24.call(m, object, args, time);
      if (cls === 'SoftwareSerial') return soft.call(m, object, args, time);
      if (cls === 'DFRobotDFPlayerMini') return dfplayer.call(m, object, args, time);
      return undefined;
    },
    print: (object: number, text: string, time: number) => soft.print(object, text, time),
    /** A SoftwareSerial by its object's number (#283, #286: libraries handed `mySerial`). */
    link: (object: number) => soft.link(object),
    reset() {
      rf24.reset();
      soft.reset();
      dfplayer.reset();
    },
    report(): Record<string, number | boolean> {
      return { ...rf24.report(), ...dfplayer.report() };
    },
  };
}
