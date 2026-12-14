import { PN532_ADDRESS, TEA5767_ADDRESS } from '../model';
import type { SpiSettings } from './bus';
import type { BoardHost, SpiPins } from './board-libraries';
import type { CommsStream } from './comms-libraries';
import type { HostArg, HostArray } from './mcu';
import { MODBUS_MASTER_CODES } from './mcu/wired-comms-classes';
import {
  MCP,
  W5500,
  mcpIdBytes,
  mcpIdOf,
  pn532Frame,
  pn532Unframe,
  teaFrequency,
  teaPll,
} from './wired-comms';

/** The board's `Wire` as the PN532 and TEA5767 libraries reach it (#286). */
export interface ClockWire {
  begin(): void;
  /** 0 sent, 2 nothing answered, 4 the bus failed. */
  write(address: number, bytes: readonly number[], time: number): number;
  read(address: number, count: number, time: number): number[];
}

/**
 * The board's side of the wired and network comms libraries (#286), shared
 * by C and Python where the drivers are the same:
 *
 * - `mcp_can` (coryjfowler's `MCP_CAN`) and Python's `mcp2515`: the MCP2515's
 *   registers over SPI (`Mcp2515Driver`);
 * - `Ethernet` (`Ethernet`, `EthernetClient`) and Python's `wiznet5k`: the
 *   W5500 found over SPI, then HTTP to the pretend server;
 * - `Adafruit_PN532` and Python's `pn532`: PN532 frames over I2C, SPI or
 *   UART (`Pn532Driver`);
 * - `ModbusMaster` and `ModbusRTUSlave` for RS-485 (Python's `umodbus.serial`
 *   uses `modbusRequest` and `modbusParse`);
 * - arduino12's `Rdm6300`, and `TEA5767Radio` / `TEA5767N` (Python's
 *   `rdm6300` and `TEA5767` use `rdm6300Parse` and `Tea5767Driver`).
 *
 * A call that has to wait (a frame on the bus, a reply over RS-485, a tag)
 * returns `{ wait }` and is made again, as `pulseIn`.
 */

type Result = number | string | { wait: number } | undefined;

const num = (a: HostArg | undefined, fallback = 0): number =>
  typeof a === 'number' ? a : fallback;
const str = (a: HostArg | undefined): string => (typeof a === 'string' ? a : '');
const arr = (a: HostArg | undefined): HostArray | null => (typeof a === 'object' ? a : null);
const bytesIn = (a: HostArray | null, n: number) =>
  a === null ? [] : Array.from({ length: Math.min(n, a.length) }, (_, i) => a.get(i) & 0xff);

// ---- MCP2515 --------------------------------------------------------------------------------

/** `mcp_can`'s speed constants (CAN_4K096BPS … CAN_1000KBPS), as bit rates. */
export const MCP_CAN_SPEEDS: readonly number[] = [
  4096, 5000, 10000, 20000, 31250, 33300, 40000, 50000, 80000, 100000, 125000, 200000, 250000,
  500000, 1000000,
];
/** `mcp_can`'s clock constants: MCP_20MHZ 0, MCP_16MHZ 1, MCP_8MHZ 2. */
export const MCP_CAN_CLOCKS: readonly number[] = [20_000_000, 16_000_000, 8_000_000];

/** CNF1–CNF3 for `rate` with a crystal of `fosc`, as the libraries' tables give, or null. */
export function mcpTiming(rate: number, fosc: number): [number, number, number] | null {
  for (const tqs of [16, 10, 8, 20, 25, 12]) {
    const brp = fosc / (2 * tqs * rate) - 1;
    if (!Number.isInteger(Math.round(brp * 1000) / 1000) || brp < 0 || brp > 63) continue;
    const rest = tqs - 1;
    const ph2 = Math.max(2, Math.floor(rest / 3));
    const ph1 = Math.min(8, Math.floor((rest - ph2) / 2));
    const prseg = rest - ph2 - ph1;
    if (prseg < 1 || prseg > 8 || ph1 < 1 || ph2 > 8) continue;
    return [Math.round(brp), 0x80 | ((ph1 - 1) << 3) | (prseg - 1), ph2 - 1];
  }
  return null;
}

/** A frame as the libraries see it: the ID with `mcp_can`'s flags (0x80000000 extended, 0x40000000 remote). */
export interface MpcFrame {
  readonly id: number;
  readonly extended: boolean;
  readonly remote: boolean;
  readonly data: readonly number[];
}

/** The MCP2515, register by register, as `mcp_can` and Python's `mcp2515` drive it. */
export class Mcp2515Driver {
  readonly #io: (bytes: number[]) => number[];

  constructor(io: (bytes: number[]) => number[]) {
    this.#io = io;
  }

  reset(): void {
    this.#io([MCP.RESET]);
  }

  read(address: number, count = 1): number[] {
    return this.#io([MCP.READ, address, ...new Array<number>(count).fill(0)]).slice(2);
  }

  write(address: number, ...values: number[]): void {
    this.#io([MCP.WRITE, address, ...values]);
  }

  modify(address: number, mask: number, value: number): void {
    this.#io([MCP.BIT_MODIFY, address, mask, value]);
  }

  /** Asks for a mode (`MCP.MODE_…`): whether CANSTAT says the chip is in it. */
  setMode(mode: number): boolean {
    this.modify(MCP.CANCTRL, 0xe0, mode);
    return ((this.read(MCP.CANSTAT)[0] ?? 0xff) & 0xe0) === mode;
  }

  /** Sets the bit rate for `rate` with a `fosc` crystal (configuration mode only). */
  setBitrate(rate: number, fosc: number): boolean {
    const cnf = mcpTiming(rate, fosc);
    if (cnf === null) return false;
    // CNF3, CNF2, CNF1 are at 0x28–0x2A.
    this.write(MCP.CNF3, cnf[2], cnf[1], cnf[0]);
    return true;
  }

  /**
   * `mcp_can`'s `begin`: reset, configuration mode, the bit rate, empty
   * buffers and filters, receive interrupts, then loopback mode (as the
   * library leaves it: a Program sets normal mode itself). `idMode`: 0 STDEXT,
   * 1 STD, 2 EXT, 3 ANY.
   */
  begin(idMode: number, rate: number, fosc: number): boolean {
    this.reset();
    if (!this.setMode(MCP.MODE_CONFIG)) return false;
    if (!this.setBitrate(rate, fosc)) return false;
    for (const b of [0, 1, 2])
      this.write(MCP.TXB0CTRL + b * 0x10, ...new Array<number>(14).fill(0));
    this.write(MCP.RXB0CTRL, 0);
    this.write(MCP.RXB1CTRL, 0);
    for (const at of [...MCP.RXF, ...MCP.RXM]) this.write(at, 0, 0, 0, 0);
    this.write(MCP.CANINTE, MCP.RX0IF | MCP.RX1IF);
    const rxm = idMode === 3 ? MCP.RXM_ANY : idMode === 1 ? 0x20 : idMode === 2 ? 0x40 : 0x00;
    this.modify(MCP.RXB0CTRL, 0x64, rxm | MCP.BUKT);
    this.modify(MCP.RXB1CTRL, 0x60, rxm);
    return this.setMode(MCP.MODE_LOOPBACK);
  }

  /** Loads a free TX buffer and asks to send it: the buffer, or -1 when all three are busy. */
  send(id: number, extended: boolean, remote: boolean, data: readonly number[]): number {
    for (let b = 0; b < 3; b++) {
      const ctrl = MCP.TXB0CTRL + b * 0x10;
      if (((this.read(ctrl)[0] ?? 0xff) & MCP.TXREQ) !== 0) continue;
      const dlc = Math.min(8, data.length);
      this.#io([
        MCP.LOAD_TX | (b << 1),
        ...mcpIdBytes(id, extended),
        dlc | (remote ? 0x40 : 0),
        ...data.slice(0, 8),
      ]);
      this.#io([MCP.RTS | (1 << b)]);
      return b;
    }
    return -1;
  }

  /** How a send is going: 'pending', 'sent' or 'failed'. */
  txState(buffer: number): 'pending' | 'sent' | 'failed' {
    const ctrl = this.read(MCP.TXB0CTRL + buffer * 0x10)[0] ?? 0;
    if ((ctrl & MCP.TXREQ) !== 0) return 'pending';
    return (ctrl & MCP.TXERR) !== 0 ? 'failed' : 'sent';
  }

  /** Gives up a send that is still waiting. */
  abort(buffer: number): void {
    this.modify(MCP.TXB0CTRL + buffer * 0x10, MCP.TXREQ, 0);
  }

  /** Whether a received frame is waiting (READ STATUS's RX0IF or RX1IF). */
  received(): boolean {
    return ((this.#io([MCP.READ_STATUS, 0])[1] ?? 0) & 0x03) !== 0;
  }

  /** The oldest received frame, taken from its buffer, or null. */
  readFrame(): MpcFrame | null {
    const status = this.#io([MCP.READ_STATUS, 0])[1] ?? 0;
    if ((status & 0x03) === 0) return null;
    const buffer = status & 0x01 ? 0 : 1;
    const back = this.#io([MCP.READ_RX | (buffer << 2), ...new Array<number>(13).fill(0)]).slice(1);
    const { id, extended } = mcpIdOf(back.slice(0, 4));
    const dlc = Math.min(8, (back[4] ?? 0) & 0x0f);
    const remote = extended ? ((back[4] ?? 0) & 0x40) !== 0 : ((back[1] ?? 0) & 0x10) !== 0;
    return { id, extended, remote, data: remote ? [] : back.slice(5, 5 + dlc) };
  }

  /** EFLG, TEC and REC. */
  errors(): { eflg: number; tec: number; rec: number } {
    const [tec = 0, rec = 0] = this.read(MCP.TEC, 2);
    return { eflg: this.read(MCP.EFLG)[0] ?? 0, tec, rec };
  }

  /** A mask (0–1) or filter (0–5): `init_Mask` and `init_Filt` (configuration mode only). */
  setMaskOrFilter(mask: boolean, n: number, extended: boolean, value: number): void {
    const at = mask ? MCP.RXM[n] : MCP.RXF[n];
    if (at === undefined) return;
    const bytes = mcpIdBytes(value, extended);
    // A mask's EXIDE bit means nothing; a standard filter's extra bytes match the data.
    this.write(at, ...bytes);
  }
}

// ---- PN532 ----------------------------------------------------------------------------------

/** How a PN532 driver reaches the chip. */
export interface Pn532Transport {
  /** Sends a whole frame. */
  write(frame: number[]): boolean;
  /** Whether the chip has a frame ready. */
  ready(): boolean;
  /** Reads the next frame's bytes (up to `count`). */
  read(count: number): number[];
}

/** The PN532 on I2C at 0x24: a status byte starts every read. */
export function pn532I2c(wire: ClockWire, time: () => number): Pn532Transport {
  return {
    write: (frame) => wire.write(PN532_ADDRESS, frame, time()) === 0,
    ready: () => (wire.read(PN532_ADDRESS, 1, time())[0] ?? 0) === 0x01,
    read: (count) => wire.read(PN532_ADDRESS, count + 1, time()).slice(1),
  };
}

/** The PN532 on SPI, least significant bit first: 0x01 write, 0x02 status, 0x03 read. */
export function pn532Spi(io: (bytes: number[]) => number[]): Pn532Transport {
  return {
    write: (frame) => (io([0x01, ...frame]), true),
    ready: () => (io([0x02, 0x00])[1] ?? 0) === 0x01,
    read: (count) => io([0x03, ...new Array<number>(count).fill(0)]).slice(1),
  };
}

/** The PN532's answer to a command, or what it is waiting for. */
export type Pn532Answer = { data: number[] } | 'noAck' | 'waiting';

/**
 * A PN532 driver, as Adafruit's: each command is a frame, an ACK to read
 * back, then the response frame once the chip has it ready (`collect`).
 */
export class Pn532Driver {
  readonly transport: Pn532Transport;
  /** The command waiting for its response. */
  pending: number | null = null;

  constructor(transport: Pn532Transport) {
    this.transport = transport;
  }

  /** Sends a command (its code then parameters) and reads its ACK: false when nothing answered. */
  send(command: readonly number[]): boolean {
    this.pending = null;
    if (!this.transport.write(pn532Frame([0xd4, ...command]))) return false;
    if (!this.transport.ready()) return false;
    const ack = this.transport.read(6);
    if (ack[2] !== 0xff || ack[3] !== 0x00 || ack[4] !== 0xff) return false;
    this.pending = command[0] ?? 0;
    return true;
  }

  /** The response's data after its command code, once ready; null while not. */
  collect(): number[] | null {
    if (this.pending === null || !this.transport.ready()) return null;
    const frame = pn532Unframe(this.transport.read(64));
    const command = this.pending;
    this.pending = null;
    if (frame === null || frame.data[0] !== 0xd5 || frame.data[1] !== command + 1) return [];
    return frame.data.slice(2);
  }

  /** A command that answers at once: its response data, or null when the chip didn't answer. */
  exchange(command: readonly number[]): number[] | null {
    if (!this.send(command)) return null;
    return this.collect();
  }

  firmwareVersion(): number {
    const d = this.exchange([0x02]);
    if (d === null || d.length < 4) return 0;
    return ((d[0]! << 24) | (d[1]! << 16) | (d[2]! << 8) | d[3]!) >>> 0;
  }

  samConfig(): boolean {
    return this.exchange([0x14, 0x01, 0x14, 0x01]) !== null;
  }

  /** The UID from an `InListPassiveTarget` response, or null. */
  static uidOf(d: readonly number[]): number[] | null {
    if ((d[0] ?? 0) < 1) return null;
    const len = d[5] ?? 0;
    return d.slice(6, 6 + len);
  }

  authenticate(
    uid: readonly number[],
    block: number,
    keyNumber: number,
    key: readonly number[],
  ): boolean {
    const d = this.exchange([
      0x40,
      0x01,
      keyNumber === 1 ? 0x61 : 0x60,
      block,
      ...key.slice(0, 6),
      ...uid.slice(0, 4),
    ]);
    return d !== null && d[0] === 0x00;
  }

  readBlock(block: number): number[] | null {
    const d = this.exchange([0x40, 0x01, 0x30, block & 0xff]);
    if (d === null || d[0] !== 0x00) return null;
    return d.slice(1, 17);
  }

  writeBlock(block: number, data: readonly number[]): boolean {
    const bytes = Array.from({ length: 16 }, (_, i) => (data[i] ?? 0) & 0xff);
    const d = this.exchange([0x40, 0x01, 0xa0, block & 0xff, ...bytes]);
    return d !== null && d[0] === 0x00;
  }
}

// ---- Modbus RTU -----------------------------------------------------------------------------

/** Modbus's CRC-16 (polynomial 0xA001, from 0xFFFF), as its two bytes low first. */
export function modbusCrc(bytes: readonly number[]): [number, number] {
  let crc = 0xffff;
  for (const b of bytes) {
    crc ^= b & 0xff;
    for (let i = 0; i < 8; i++) crc = crc & 1 ? (crc >>> 1) ^ 0xa001 : crc >>> 1;
  }
  return [crc & 0xff, (crc >> 8) & 0xff];
}

const withCrc = (bytes: number[]) => [...bytes, ...modbusCrc(bytes)];
const word = (n: number) => [(n >> 8) & 0xff, n & 0xff];

/** A Modbus RTU request: function 1, 3, 4, 5, 6 or 16. */
export function modbusRequest(
  slave: number,
  fn: number,
  address: number,
  qtyOrValue: number,
  values: readonly number[] = [],
): number[] {
  if (fn === 16)
    return withCrc([
      slave,
      fn,
      ...word(address),
      ...word(values.length),
      values.length * 2,
      ...values.flatMap(word),
    ]);
  return withCrc([slave, fn, ...word(address), ...word(qtyOrValue)]);
}

/** ModbusMaster's result codes. */
export const MODBUS = {
  success: 0x00,
  illegalFunction: 0x01,
  invalidSlave: 0xe0,
  invalidFunction: 0xe1,
  timedOut: 0xe2,
  invalidCrc: 0xe3,
} as const;

/** How many bytes the reply to a request takes, once its first three are in. */
function replyLength(fn: number, head: readonly number[]): number | null {
  if (head.length < 3) return null;
  if ((head[1]! & 0x80) !== 0) return 5;
  if (fn === 1 || fn === 2 || fn === 3 || fn === 4) return 5 + head[2]!;
  return 8;
}

/**
 * A reply to `fn` from `slave` in `bytes`: the result code and the words (or
 * coil bits) it carries, or null while it is still arriving.
 */
export function modbusParse(
  slave: number,
  fn: number,
  bytes: readonly number[],
): { code: number; words: number[] } | null {
  const n = replyLength(fn, bytes);
  if (n === null || bytes.length < n) return null;
  const frame = bytes.slice(0, n);
  const [lo, hi] = modbusCrc(frame.slice(0, -2));
  if (frame[n - 2] !== lo || frame[n - 1] !== hi) return { code: MODBUS.invalidCrc, words: [] };
  if (frame[0] !== slave) return { code: MODBUS.invalidSlave, words: [] };
  if ((frame[1]! & 0x7f) !== fn) return { code: MODBUS.invalidFunction, words: [] };
  if ((frame[1]! & 0x80) !== 0) return { code: frame[2]!, words: [] };
  if (fn === 1 || fn === 2) {
    const bits: number[] = [];
    for (const b of frame.slice(3, 3 + frame[2]!))
      for (let i = 0; i < 8; i++) bits.push((b >> i) & 1);
    return { code: MODBUS.success, words: bits };
  }
  if (fn === 3 || fn === 4) {
    const words: number[] = [];
    for (let i = 0; i < frame[2]!; i += 2) words.push((frame[3 + i]! << 8) | frame[4 + i]!);
    return { code: MODBUS.success, words };
  }
  return { code: MODBUS.success, words: [(frame[4]! << 8) | frame[5]!] };
}

/** How long ModbusMaster waits for a reply (s): its 2000 ms. */
export const MODBUS_TIMEOUT = 2;

// ---- RDM6300 --------------------------------------------------------------------------------

/**
 * The tag IDs in the bytes an RDM6300 sent (each frame STX, ten hex digits,
 * two of checksum, ETX): each good frame's 32-bit ID (the last four bytes, as
 * arduino12's library gives), and what is left of a frame still arriving.
 */
export function rdm6300Parse(bytes: readonly number[]): { ids: number[]; rest: number[] } {
  const ids: number[] = [];
  let i = 0;
  while (i < bytes.length) {
    if (bytes[i] !== 0x02) {
      i += 1;
      continue;
    }
    if (bytes.length - i < 14) break;
    const frame = bytes.slice(i, i + 14);
    i += 14;
    if (frame[13] !== 0x03) continue;
    const hex = String.fromCharCode(...frame.slice(1, 13));
    if (!/^[0-9A-Fa-f]{12}$/.test(hex)) continue;
    const values = Array.from({ length: 6 }, (_, k) =>
      Number.parseInt(hex.slice(k * 2, k * 2 + 2), 16),
    );
    const check = values.slice(0, 5).reduce((a, b) => a ^ b, 0);
    if (check !== values[5]) continue;
    ids.push(((values[1]! << 24) | (values[2]! << 16) | (values[3]! << 8) | values[4]!) >>> 0);
  }
  return { ids, rest: bytes.slice(i) };
}

/** arduino12's library takes a tag as gone once no frame has come for this long (s). */
export const RDM6300_GONE = 0.3;

// ---- TEA5767 --------------------------------------------------------------------------------

/** What a TEA5767 reports when read. */
export interface Tea5767Status {
  readonly ready: boolean;
  readonly bandLimit: boolean;
  readonly mhz: number;
  readonly stereo: boolean;
  readonly level: number;
}

/** The TEA5767 on I2C, as the Arduino libraries and Python's `TEA5767` drive it. */
export class Tea5767Driver {
  readonly #wire: ClockWire;
  mhz = 87.5;
  muted = false;
  mono = false;
  standby = false;
  searchUp = true;
  /** The search stop level: 1 low, 2 mid, 3 high. */
  stopLevel = 2;
  japan = false;

  constructor(wire: ClockWire) {
    this.#wire = wire;
  }

  /** The five bytes for the frequency and options, `search` to search from it. */
  bytes(search = false): number[] {
    const pll = teaPll(this.mhz, true, 32_768);
    return [
      (this.muted ? 0x80 : 0) | (search ? 0x40 : 0) | ((pll >> 8) & 0x3f),
      pll & 0xff,
      (this.searchUp ? 0x80 : 0) | ((this.stopLevel & 3) << 5) | 0x10 | (this.mono ? 0x08 : 0),
      (this.standby ? 0x40 : 0) | (this.japan ? 0x20 : 0) | 0x10 | 0x02,
      0x00,
    ];
  }

  /** Sends the bytes: false when nothing answered. */
  apply(time: number, search = false): boolean {
    return this.#wire.write(TEA5767_ADDRESS, this.bytes(search), time) === 0;
  }

  status(time: number): Tea5767Status | null {
    const b = this.#wire.read(TEA5767_ADDRESS, 5, time);
    if (b.length < 5) return null;
    const pll = ((b[0]! & 0x3f) << 8) | b[1]!;
    return {
      ready: (b[0]! & 0x80) !== 0,
      bandLimit: (b[0]! & 0x40) !== 0,
      mhz: Math.round(teaFrequency(pll, true, 32_768) * 10) / 10,
      stereo: (b[2]! & 0x80) !== 0,
      level: b[3]! >> 4,
    };
  }
}

// ---- The C libraries ------------------------------------------------------------------------

/** What these libraries need from the board. */
export interface WiredCommsHost {
  readonly host: BoardHost;
  /** One SPI transaction on `pins` (the first hardware port's by default; chip select is the caller's). */
  spiTransfer(
    bytes: ArrayLike<number>,
    time: number,
    settings: SpiSettings,
    pins?: SpiPins,
  ): number[];
  /** The serial port an object argument names: −1 − n for hardware port n, else a SoftwareSerial. */
  stream(object: number): CommsStream | null;
  /** Starts that port at `baud`, as `Serial.begin` does. */
  streamBegin(object: number, baud: number, time: number): void;
  /** A SoftwareSerial port receiving on a Pin (by number) at `baud`: the RDM6300 library's. */
  softStream(rx: number, baud: number, time: number): CommsStream | null;
  readonly wire: ClockWire;
  /** The board's default chip select Pin (SS), by id. */
  readonly defaultCs: string | undefined;
  /** An HTTP request to the pretend server, shown in the Network monitor. */
  http(
    method: 'GET' | 'POST',
    url: string,
    body: string,
    time: number,
  ): { status: number; response: string };
  /** Joins the pretend network: the board's address on it. */
  join(): string;
}

const MODE0: SpiSettings = { mode: 0, msbFirst: true, clock: 8_000_000 };
const PN532_SPI: SpiSettings = { mode: 0, msbFirst: false, clock: 1_000_000 };
/** How long `mcp_can`'s `sendMsgBuf` waits for TXREQ to clear before giving up (s). */
const MCP_SEND_TIMEOUT = 0.05;
/** How often a waiting call looks again (s). */
const POLL = 0.0005;
/** How long DHCP takes on the pretend network (s), and how long `Ethernet.begin` tries for. */
export const DHCP_TIME = 1;
const DHCP_TIMEOUT = 60;
/** A request to the pretend server and its reply over Ethernet (s). */
const ETHERNET_LATENCY = 0.03;

/** `mcp_can` result codes. */
const CAN_OK = 0;
const CAN_FAILINIT = 1;
const CAN_MSGAVAIL = 3;
const CAN_NOMSG = 4;
const CAN_CTRLERROR = 5;
const CAN_GETTXBFTIMEOUT = 6;
const CAN_SENDMSGTIMEOUT = 7;

interface CanState {
  cs: string | undefined;
  driver: Mcp2515Driver;
  pending: { buffer: number; deadline: number } | null;
  outs: number[];
}

interface EthernetState {
  cs: string | undefined;
  hardware: boolean;
  ip: string;
  /** When DHCP finishes (s), while `begin` waits. */
  dhcpAt: number | null;
  dhcpDeadline: number;
}

interface ClientState {
  host: string;
  open: boolean;
  request: string;
  response: number[];
  readyAt: number;
}

interface NfcState {
  driver: Pn532Driver | null;
  reset: string | undefined;
  outs: number[];
  /** When `readPassiveTargetID` gives up (s), or null to wait for ever. */
  deadline: number | null;
  waiting: boolean;
}

interface ModbusState {
  slave: number;
  stream: number;
  pre: number | null;
  post: number | null;
  response: number[];
  transmit: number[];
  step: {
    phase: 'pre' | 'send' | 'post' | 'reply';
    fn: number;
    request: number[];
    until: number;
    got: number[];
  } | null;
}

interface SlaveState {
  stream: number;
  de: string | undefined;
  id: number;
  baud: number;
  holding: HostArray | null;
  input: HostArray | null;
  coils: HostArray | null;
  buffer: number[];
}

interface RdmState {
  stream: CommsStream | null;
  buffer: number[];
  id: number;
  lastAt: number;
  fresh: boolean;
}

interface RadioState {
  driver: Tea5767Driver;
}

/** The board's wired and network comms library objects (#286). */
export function wiredCommsLibraries(h: WiredCommsHost) {
  const cans = new Map<number, CanState>();
  const ethernet: EthernetState = {
    cs: h.defaultCs,
    hardware: false,
    ip: '',
    dhcpAt: null,
    dhcpDeadline: 0,
  };
  const clients = new Map<number, ClientState>();
  const nfcs = new Map<number, NfcState>();
  const masters = new Map<number, ModbusState>();
  const slaves = new Map<number, SlaveState>();
  const rdms = new Map<number, RdmState>();
  const radios = new Map<number, RadioState>();
  let time = 0;

  const pin = (a: HostArg | undefined, fallback: string | undefined) =>
    a === undefined ? fallback : (h.host.pinOf(num(a)) ?? fallback);
  /** One SPI transaction with chip select `cs` LOW. */
  const spiIo = (cs: () => string | undefined, settings: SpiSettings) => (bytes: number[]) => {
    const c = cs();
    if (c !== undefined) h.host.drivePin?.(c, false, time);
    const back = h.spiTransfer(bytes, time, settings);
    if (c !== undefined) h.host.drivePin?.(c, true, time);
    return back;
  };

  // ---- MCP_CAN ----------------------------------------------------------------------------

  const can = (m: string, object: number, args: readonly HostArg[]): Result => {
    if (m === 'new') {
      const state: CanState = {
        cs: pin(args[0], h.defaultCs),
        driver: null!,
        pending: null,
        outs: [],
      };
      state.driver = new Mcp2515Driver(spiIo(() => state.cs, MODE0));
      cans.set(object, state);
      if (state.cs !== undefined) h.host.drivePin?.(state.cs, true, time);
      return 0;
    }
    let c = cans.get(object);
    if (c === undefined) {
      can('new', object, []);
      c = cans.get(object)!;
    }
    const d = c.driver;
    const hash = m.indexOf('#');
    if (hash >= 0) return c.outs[Number(m.slice(hash + 1))] ?? 0;
    switch (m) {
      case 'begin': {
        const rate = MCP_CAN_SPEEDS[num(args[1])] ?? 0;
        const fosc = MCP_CAN_CLOCKS[num(args[2], 2)] ?? 8_000_000;
        if (c.cs !== undefined) h.host.drivePin?.(c.cs, true, time);
        return d.begin(num(args[0], 3), rate, fosc) ? CAN_OK : CAN_FAILINIT;
      }
      case 'setMode':
        return d.setMode(num(args[0]) & 0xe0) ? CAN_OK : CAN_FAILINIT;
      case 'init_Mask':
      case 'init_Filt': {
        // Masks and filters only change in configuration mode; the library goes there and back.
        const before = (d.read(MCP.CANSTAT)[0] ?? 0) & 0xe0;
        if (!d.setMode(MCP.MODE_CONFIG)) return CAN_FAILINIT;
        d.setMaskOrFilter(m === 'init_Mask', num(args[0]), num(args[1]) !== 0, num(args[2]) >>> 0);
        d.setMode(before);
        return CAN_OK;
      }
      case 'sendMsgBuf': {
        if (c.pending !== null) {
          const s = d.txState(c.pending.buffer);
          if (s === 'pending' && time < c.pending.deadline - 1e-12) return { wait: time + POLL };
          const buffer = c.pending.buffer;
          c.pending = null;
          if (s === 'pending') {
            d.abort(buffer);
            return CAN_SENDMSGTIMEOUT;
          }
          return s === 'sent' ? CAN_OK : CAN_SENDMSGTIMEOUT;
        }
        // sendMsgBuf(id, ext, len, buf) or sendMsgBuf(id, len, buf) with the flags in the ID.
        const id = num(args[0]) >>> 0;
        const four = args.length >= 4;
        const extended = four ? num(args[1]) !== 0 : (id & 0x80000000) !== 0;
        const remote = (id & 0x40000000) !== 0;
        const len = Math.min(8, num(args[four ? 2 : 1]));
        const data = bytesIn(arr(args[four ? 3 : 2]), len);
        const buffer = d.send(id & (extended ? 0x1fffffff : 0x7ff), extended, remote, data);
        if (buffer < 0) return CAN_GETTXBFTIMEOUT;
        c.pending = { buffer, deadline: time + MCP_SEND_TIMEOUT };
        return { wait: time + POLL };
      }
      case 'checkReceive':
        return d.received() ? CAN_MSGAVAIL : CAN_NOMSG;
      case 'readMsgBuf': {
        const frame = d.readFrame();
        if (frame === null) {
          c.outs = [0, 0];
          return CAN_NOMSG;
        }
        const buf = arr(args[0]);
        frame.data.forEach((b, i) => {
          if (buf && i < buf.length) buf.set(i, b);
        });
        const flagged =
          (frame.id | (frame.extended ? 0x80000000 : 0) | (frame.remote ? 0x40000000 : 0)) >>> 0;
        c.outs = [flagged, frame.data.length];
        return CAN_OK;
      }
      case 'checkError':
        return (d.errors().eflg & 0xf8) !== 0 ? CAN_CTRLERROR : CAN_OK;
      case 'getError':
        return d.errors().eflg;
      case 'errorCountTX':
        return d.errors().tec;
      case 'errorCountRX':
        return d.errors().rec;
      case 'enOneShotTX':
        d.modify(MCP.CANCTRL, MCP.OSM, MCP.OSM);
        return CAN_OK;
      case 'disOneShotTX':
        d.modify(MCP.CANCTRL, MCP.OSM, 0);
        return CAN_OK;
    }
    return undefined;
  };

  // ---- Ethernet ---------------------------------------------------------------------------

  const w5500Io = spiIo(() => ethernet.cs, MODE0);
  /** Reads `count` bytes of block 0 at `address`, or [] when the chip isn't there. */
  const w5500Read = (address: number, count = 1) =>
    w5500Io([
      (address >> 8) & 0xff,
      address & 0xff,
      0x00,
      ...new Array<number>(count).fill(0),
    ]).slice(3);
  const w5500Write = (block: number, address: number, bytes: readonly number[]) =>
    w5500Io([(address >> 8) & 0xff, address & 0xff, (block << 3) | 0x04, ...bytes]);
  const findChip = () => (w5500Read(W5500.VERSIONR)[0] ?? 0) === W5500.version;
  const linkUp = () => ((w5500Read(W5500.PHYCFGR)[0] ?? 0) & W5500.LNK) !== 0;
  /** Whether the board is on the pretend network through its W5500 now. */
  const online = () => ethernet.ip !== '' && findChip() && linkUp();

  const ethernetCall = (m: string, args: readonly HostArg[]): Result => {
    switch (m) {
      case 'init':
        ethernet.cs = pin(args[0], ethernet.cs);
        if (ethernet.cs !== undefined) h.host.drivePin?.(ethernet.cs, true, time);
        return 0;
      case 'begin': {
        if (ethernet.dhcpAt !== null) {
          if (linkUp() && time >= ethernet.dhcpAt - 1e-12) {
            ethernet.dhcpAt = null;
            ethernet.ip = h.join();
            const ip = ethernet.ip.split('.').map(Number);
            w5500Write(0, W5500.SIPR, ip);
            return 1;
          }
          if (time >= ethernet.dhcpDeadline - 1e-12) {
            ethernet.dhcpAt = null;
            return 0;
          }
          return { wait: Math.min(ethernet.dhcpDeadline, Math.max(ethernet.dhcpAt, time + 0.25)) };
        }
        if (ethernet.cs !== undefined) h.host.drivePin?.(ethernet.cs, true, time);
        ethernet.hardware = findChip();
        if (!ethernet.hardware) return 0;
        const mac = arr(args[0]);
        if (mac !== null) w5500Write(0, W5500.SHAR, bytesIn(mac, 6));
        // DHCP: a second on the pretend network, once the cable has a link.
        ethernet.dhcpAt = time + DHCP_TIME;
        const timeout = args.length >= 2 ? num(args[1]) / 1000 : DHCP_TIMEOUT;
        ethernet.dhcpDeadline = time + timeout;
        return { wait: ethernet.dhcpAt };
      }
      case 'localIP':
        return ethernet.ip !== '' ? ethernet.ip : '0.0.0.0';
      case 'linkStatus':
        if (!findChip()) return 0;
        return linkUp() ? 1 : 2;
      case 'hardwareStatus':
        return findChip() ? 3 : 0;
      case 'maintain':
        return 0;
    }
    return undefined;
  };

  /** Sends a whole HTTP request a client has written to the pretend server. */
  const clientRequest = (c: ClientState) => {
    const end = c.request.indexOf('\r\n\r\n');
    if (end < 0) return;
    const head = c.request.slice(0, end);
    const length = Number(/content-length:\s*(\d+)/i.exec(head)?.[1] ?? 0);
    if (c.request.length < end + 4 + length) return;
    const body = c.request.slice(end + 4, end + 4 + length);
    c.request = c.request.slice(end + 4 + length);
    const [method = 'GET', path = '/'] = head.split('\r\n')[0]!.split(' ');
    // Through the chip's socket buffer: a miswired module loses the request.
    w5500Write(
      0x02,
      0,
      Array.from(head.slice(0, 32), (ch) => ch.charCodeAt(0) & 0xff),
    );
    if (!online()) {
      c.open = false;
      return;
    }
    const verb = method.toUpperCase() === 'POST' ? 'POST' : 'GET';
    const reply = h.http(verb, `http://${c.host}${path}`, body, time);
    const text = `HTTP/1.1 ${reply.status} ${reply.status === 200 ? 'OK' : 'Not Found'}\r\nContent-Type: text/plain\r\nContent-Length: ${reply.response.length}\r\nConnection: close\r\n\r\n${reply.response}`;
    c.response.push(...Array.from(text, (ch) => ch.charCodeAt(0) & 0xff));
    c.readyAt = time + ETHERNET_LATENCY;
  };

  const client = (m: string, object: number, args: readonly HostArg[]): Result => {
    let c = clients.get(object);
    if (c === undefined) {
      c = { host: '', open: false, request: '', response: [], readyAt: 0 };
      clients.set(object, c);
    }
    const ready = () => (time >= c!.readyAt - 1e-12 ? c!.response.length : 0);
    switch (m) {
      case 'new':
        return 0;
      case 'connect':
        if (!online()) return 0;
        c.host = str(args[0]) || '192.168.4.1';
        c.open = true;
        c.request = '';
        c.response = [];
        return 1;
      case 'available':
        return ready();
      case 'read':
        return ready() > 0 ? c.response.shift()! : -1;
      case 'peek':
        return ready() > 0 ? c.response[0]! : -1;
      case 'connected':
        // Open while the reply is still to come or still to be read.
        return c.open &&
          (c.response.length > 0 || c.readyAt > time || c.request !== '' || c.readyAt === 0)
          ? 1
          : c.response.length > 0
            ? 1
            : 0;
      case 'readString':
      case 'readStringUntil': {
        if (ready() === 0) return time < c.readyAt ? { wait: c.readyAt } : '';
        const stop = m === 'readStringUntil' ? String.fromCharCode(num(args[0]) & 0xff) : null;
        let out = '';
        while (c.response.length > 0) {
          const ch = String.fromCharCode(c.response.shift()!);
          if (ch === stop) break;
          out += ch;
        }
        return out;
      }
      case 'stop':
        c.open = false;
        c.response = [];
        c.readyAt = 0;
        return 0;
      case 'write':
        c.request +=
          typeof args[0] === 'string' ? args[0] : String.fromCharCode(num(args[0]) & 0xff);
        clientRequest(c);
        return 1;
    }
    return undefined;
  };

  // ---- Adafruit_PN532 ---------------------------------------------------------------------

  const nfc = (m: string, object: number, args: readonly HostArg[]): Result => {
    if (m === 'new') {
      // (irq, reset) on I2C, (ss) on hardware SPI, (clk, miso, mosi, ss) on its own SPI Pins.
      let driver: Pn532Driver;
      let reset: string | undefined;
      if (args.length === 1 || args.length === 4) {
        const ss = pin(args[args.length - 1], h.defaultCs);
        const pins: SpiPins | undefined =
          args.length === 4
            ? (() => {
                const sck = pin(args[0], undefined);
                const miso = pin(args[1], undefined);
                const mosi = pin(args[2], undefined);
                return sck !== undefined && mosi !== undefined
                  ? { sck, mosi, ...(miso !== undefined && { miso }) }
                  : undefined;
              })()
            : undefined;
        const io = (bytes: number[]) => {
          if (ss !== undefined) h.host.drivePin?.(ss, false, time);
          const back = h.spiTransfer(bytes, time, PN532_SPI, pins);
          if (ss !== undefined) h.host.drivePin?.(ss, true, time);
          return back;
        };
        if (ss !== undefined) h.host.drivePin?.(ss, true, time);
        driver = new Pn532Driver(pn532Spi(io));
      } else {
        reset = pin(args[1], undefined);
        driver = new Pn532Driver(pn532I2c(h.wire, () => time));
      }
      nfcs.set(object, { driver, reset, outs: [], deadline: null, waiting: false });
      return 0;
    }
    const n = nfcs.get(object);
    if (n === undefined || n.driver === null) return undefined;
    const d = n.driver;
    const hash = m.indexOf('#');
    if (hash >= 0) return n.outs[Number(m.slice(hash + 1))] ?? 0;
    switch (m) {
      case 'begin':
        h.wire.begin();
        if (n.reset !== undefined) h.host.drivePin?.(n.reset, true, time);
        return 1;
      case 'getFirmwareVersion':
        return d.firmwareVersion();
      case 'SAMConfig':
        return d.samConfig() ? 1 : 0;
      case 'setPassiveActivationRetries':
        return d.exchange([0x32, 0x05, 0xff, 0x01, num(args[0]) & 0xff]) !== null ? 1 : 0;
      case 'readPassiveTargetID': {
        const uid = arr(args[1]);
        if (!n.waiting) {
          n.outs = [0];
          if (!d.send([0x4a, 0x01, num(args[0]) & 0xff])) return 0;
          n.waiting = true;
          const timeout = num(args[2]);
          n.deadline = timeout > 0 ? time + timeout / 1000 : null;
        }
        const got = d.collect();
        if (got === null) {
          if (n.deadline !== null && time >= n.deadline - 1e-12) {
            n.waiting = false;
            d.pending = null;
            return 0;
          }
          return { wait: time + 0.01 };
        }
        n.waiting = false;
        const id = Pn532Driver.uidOf(got);
        if (id === null) return 0;
        id.forEach((b, i) => {
          if (uid && i < uid.length) uid.set(i, b);
        });
        n.outs = [id.length];
        return 1;
      }
      case 'mifareclassic_AuthenticateBlock': {
        const uid = bytesIn(arr(args[0]), num(args[1], 4));
        const key = bytesIn(arr(args[4]), 6);
        return d.authenticate(uid, num(args[2]), num(args[3]), key) ? 1 : 0;
      }
      case 'mifareclassic_ReadDataBlock': {
        const data = d.readBlock(num(args[0]));
        const buf = arr(args[1]);
        if (data === null) return 0;
        data.forEach((b, i) => {
          if (buf && i < buf.length) buf.set(i, b);
        });
        return 1;
      }
      case 'mifareclassic_WriteDataBlock':
        return d.writeBlock(num(args[0]), bytesIn(arr(args[1]), 16)) ? 1 : 0;
    }
    return undefined;
  };

  // ---- ModbusMaster and ModbusRTUSlave ----------------------------------------------------

  const master = (m: string, object: number, args: readonly HostArg[]): Result => {
    let s = masters.get(object);
    if (s === undefined) {
      s = { slave: 1, stream: -1, pre: null, post: null, response: [], transmit: [], step: null };
      masters.set(object, s);
    }
    const transaction = (
      fn: number,
      address: number,
      qty: number,
      values: readonly number[] = [],
    ): Result => {
      const st = s!;
      const stream = h.stream(st.stream);
      if (stream === null) return MODBUS.timedOut;
      if (st.step === null) {
        // Anything left on the line from before is thrown away, as the library does.
        stream.take(time);
        st.step = {
          phase: 'pre',
          fn,
          request: modbusRequest(st.slave, fn, address, qty, values),
          until: time,
          got: [],
        };
      }
      const step = st.step;
      if (step.phase === 'pre') {
        step.phase = 'send';
        if (st.pre !== null) {
          h.host.handler?.(st.pre);
          return { wait: time };
        }
      }
      if (step.phase === 'send') {
        stream.write(String.fromCharCode(...step.request), time);
        step.phase = 'post';
        // `Serial.flush()`: the bytes go out before postTransmission.
        step.until = time + (step.request.length * 10) / 9600;
        return { wait: step.until };
      }
      if (step.phase === 'post') {
        if (time < step.until - 1e-12) return { wait: step.until };
        step.phase = 'reply';
        step.until = time + MODBUS_TIMEOUT;
        if (st.post !== null) {
          h.host.handler?.(st.post);
          return { wait: time };
        }
      }
      step.got.push(...stream.take(time));
      const reply = modbusParse(st.slave, fn, step.got);
      if (reply === null) {
        if (time >= step.until - 1e-12) {
          st.step = null;
          return MODBUS.timedOut;
        }
        const next = stream.next();
        return {
          wait:
            next !== undefined ? Math.min(next, step.until) : Math.min(step.until, time + 0.005),
        };
      }
      st.step = null;
      if (reply.code === MODBUS.success) st.response = reply.words;
      return reply.code;
    };
    if (Object.hasOwn(MODBUS_MASTER_CODES, m)) return MODBUS_MASTER_CODES[m];
    switch (m) {
      case 'new':
        return 0;
      case 'begin':
        s.slave = num(args[0]) & 0xff;
        s.stream = num(args[1], -1);
        return 0;
      case 'preTransmission':
        s.pre = num(args[0]);
        return 0;
      case 'postTransmission':
        s.post = num(args[0]);
        return 0;
      case 'readHoldingRegisters':
        return transaction(3, num(args[0]), num(args[1]));
      case 'readInputRegisters':
        return transaction(4, num(args[0]), num(args[1]));
      case 'readCoils':
        return transaction(1, num(args[0]), num(args[1]));
      case 'writeSingleRegister':
        return transaction(6, num(args[0]), num(args[1]) & 0xffff);
      case 'writeSingleCoil':
        return transaction(5, num(args[0]), num(args[1]) ? 0xff00 : 0x0000);
      case 'writeMultipleRegisters':
        return transaction(16, num(args[0]), num(args[1]), s.transmit.slice(0, num(args[1])));
      case 'getResponseBuffer':
        return s.response[num(args[0])] ?? 0xffff;
      case 'clearResponseBuffer':
        s.response = [];
        return 0;
      case 'setTransmitBuffer':
        s.transmit[num(args[0])] = num(args[1]) & 0xffff;
        return 0;
      case 'clearTransmitBuffer':
        s.transmit = [];
        return 0;
    }
    return undefined;
  };

  /** A request a slave can answer, from the start of its buffer: its length, or 0 if it isn't one. */
  const requestLength = (b: readonly number[]): number | null => {
    if (b.length < 2) return null;
    const fn = b[1]!;
    if (fn === 15 || fn === 16) return b.length < 7 ? null : 9 + b[6]!;
    return [1, 2, 3, 4, 5, 6].includes(fn) ? 8 : 0;
  };

  const slave = (m: string, object: number, args: readonly HostArg[]): Result => {
    if (m === 'new') {
      slaves.set(object, {
        stream: num(args[0], -1),
        de: args.length >= 2 ? pin(args[1], undefined) : undefined,
        id: 1,
        baud: 9600,
        holding: null,
        input: null,
        coils: null,
        buffer: [],
      });
      return 0;
    }
    const s = slaves.get(object);
    if (s === undefined) return undefined;
    switch (m) {
      case 'configureHoldingRegisters':
        s.holding = arr(args[0]);
        return 0;
      case 'configureInputRegisters':
        s.input = arr(args[0]);
        return 0;
      case 'configureCoils':
        s.coils = arr(args[0]);
        return 0;
      case 'begin':
        s.id = num(args[0], 1) & 0xff;
        s.baud = num(args[1], 9600);
        h.streamBegin(s.stream, s.baud, time);
        if (s.de !== undefined) h.host.drivePin?.(s.de, false, time);
        return 0;
      case 'poll': {
        const stream = h.stream(s.stream);
        if (stream === null) return 0;
        s.buffer.push(...stream.take(time));
        for (;;) {
          const n = requestLength(s.buffer);
          if (n === null || s.buffer.length < (n || 1)) break;
          if (n === 0) {
            s.buffer.shift();
            continue;
          }
          const frame = s.buffer.slice(0, n);
          const [lo, hi] = modbusCrc(frame.slice(0, -2));
          if (frame[n - 2] !== lo || frame[n - 1] !== hi) {
            s.buffer.shift();
            continue;
          }
          s.buffer.splice(0, n);
          if (frame[0] !== s.id) continue;
          const reply = slaveReply(s, frame);
          if (reply.length === 0) continue;
          const at = time + 0.001;
          if (s.de !== undefined) h.host.drivePin?.(s.de, true, time);
          stream.write(String.fromCharCode(...reply), at);
          if (s.de !== undefined) {
            const de = s.de;
            h.host.at(at + (reply.length * 10) / s.baud, (t) => h.host.drivePin?.(de, false, t));
          }
        }
        return 0;
      }
    }
    return undefined;
  };

  const slaveReply = (s: SlaveState, f: readonly number[]): number[] => {
    const fn = f[1]!;
    const address = (f[2]! << 8) | f[3]!;
    const qty = (f[4]! << 8) | f[5]!;
    const error = (code: number) => withCrc([s.id, fn | 0x80, code]);
    const table = fn === 3 || fn === 6 || fn === 16 ? s.holding : fn === 4 ? s.input : s.coils;
    if (table === null) return error(1);
    if (fn === 3 || fn === 4) {
      if (address + qty > table.length) return error(2);
      const words = Array.from({ length: qty }, (_, i) => table.get(address + i) & 0xffff);
      return withCrc([s.id, fn, qty * 2, ...words.flatMap(word)]);
    }
    if (fn === 1 || fn === 2) {
      if (address + qty > table.length) return error(2);
      const bytes = new Array<number>(Math.ceil(qty / 8)).fill(0);
      for (let i = 0; i < qty; i++) if (table.get(address + i)) bytes[i >> 3]! |= 1 << (i & 7);
      return withCrc([s.id, fn, bytes.length, ...bytes]);
    }
    if (fn === 6 || fn === 5) {
      if (address >= table.length) return error(2);
      table.set(address, fn === 5 ? (qty === 0xff00 ? 1 : 0) : qty);
      return withCrc([...f.slice(0, 6)]);
    }
    if (fn === 16) {
      if (address + qty > table.length) return error(2);
      for (let i = 0; i < qty; i++) table.set(address + i, (f[7 + i * 2]! << 8) | f[8 + i * 2]!);
      return withCrc([...f.slice(0, 6)]);
    }
    return error(1);
  };

  // ---- Rdm6300 ----------------------------------------------------------------------------

  const rdm = (m: string, object: number, args: readonly HostArg[]): Result => {
    let r = rdms.get(object);
    if (r === undefined) {
      r = { stream: null, buffer: [], id: 0, lastAt: -Infinity, fresh: false };
      rdms.set(object, r);
    }
    const update = () => {
      if (r!.stream === null) return;
      const { ids, rest } = rdm6300Parse([...r!.buffer, ...r!.stream.take(time)]);
      r!.buffer = rest;
      for (const id of ids) {
        const gone = time - r!.lastAt > RDM6300_GONE;
        if (id !== r!.id || gone) r!.fresh = true;
        r!.id = id;
        r!.lastAt = time;
      }
    };
    switch (m) {
      case 'new':
        return 0;
      case 'begin':
        r.stream = h.softStream(num(args[0]), 9600, time);
        return 0;
      case 'update':
        update();
        return r.fresh ? 1 : 0;
      case 'get_new_tag_id':
        update();
        if (!r.fresh) return 0;
        r.fresh = false;
        return r.id;
      case 'get_tag_id':
        update();
        return time - r.lastAt <= RDM6300_GONE ? r.id : 0;
      case 'is_tag_near':
        update();
        return time - r.lastAt <= RDM6300_GONE ? 1 : 0;
    }
    return undefined;
  };

  // ---- TEA5767Radio and TEA5767N ----------------------------------------------------------

  const radio = (cls: string, m: string, object: number, args: readonly HostArg[]): Result => {
    let r = radios.get(object);
    if (r === undefined) {
      r = { driver: new Tea5767Driver(h.wire) };
      radios.set(object, r);
      h.wire.begin();
    }
    const d = r.driver;
    const status = () => d.status(time);
    switch (m) {
      case 'new':
        return 0;
      case 'setFrequency':
      case 'selectFrequency':
        d.mhz = num(args[0], 87.5);
        d.apply(time);
        return 0;
      case 'selectFrequencyMuting':
        d.mhz = num(args[0], 87.5);
        d.muted = true;
        d.apply(time);
        d.muted = false;
        d.apply(time);
        return 0;
      case 'readFrequencyInMHz':
        return Math.fround(status()?.mhz ?? 0);
      case 'getSignalLevel':
        return status()?.level ?? 0;
      case 'isStereo':
        return status()?.stereo ? 1 : 0;
      case 'isReady':
        return status()?.ready ? 1 : 0;
      case 'isBandLimitReached':
        return status()?.bandLimit ? 1 : 0;
      case 'mute':
      case 'turnTheSoundBackOn':
        d.muted = m === 'mute';
        d.apply(time);
        return 0;
      case 'setStereoReception':
      case 'setMonoReception':
        d.mono = m === 'setMonoReception';
        d.apply(time);
        return 0;
      case 'setStandByOn':
      case 'setStandByOff':
        d.standby = m === 'setStandByOn';
        d.apply(time);
        return 0;
      case 'setSearchUp':
      case 'setSearchDown':
        d.searchUp = m === 'setSearchUp';
        return 0;
      case 'setSearchLowStopLevel':
      case 'setSearchMidStopLevel':
      case 'setSearchHighStopLevel':
        d.stopLevel = m === 'setSearchLowStopLevel' ? 1 : m === 'setSearchMidStopLevel' ? 2 : 3;
        return 0;
      case 'searchNext':
      case 'searchNextMuting': {
        d.apply(time, true);
        const s = status();
        if (s) d.mhz = s.mhz;
        return s?.bandLimit ? 1 : 0;
      }
    }
    void cls;
    return undefined;
  };

  return {
    /** A call to one of these classes, or undefined for another class. */
    call(cls: string, m: string, object: number, args: readonly HostArg[], at: number): Result {
      time = at;
      switch (cls) {
        case 'MCP_CAN':
          return can(m, object, args);
        case 'EthernetClass':
          return ethernetCall(m, args);
        case 'EthernetClient':
          return client(m, object, args);
        case 'Adafruit_PN532':
          return nfc(m, object, args);
        case 'ModbusMaster':
          return master(m, object, args);
        case 'ModbusRTUSlave':
          return slave(m, object, args);
        case 'Rdm6300':
          return rdm(m, object, args);
        case 'TEA5767Radio':
        case 'TEA5767N':
          return radio(cls, m, object, args);
      }
      return undefined;
    },
    /** `client.print(…)`: text written to an Ethernet client. */
    print(object: number, text: string, at: number): boolean {
      const c = clients.get(object);
      if (c === undefined) return false;
      time = at;
      c.request += text;
      clientRequest(c);
      return true;
    },
    /** Whether the board is on the pretend network through a W5500 (so `HTTPClient` works). */
    online(at: number): boolean {
      time = at;
      return ethernet.ip !== '' && online();
    },
    /** Whether a call is waiting for bytes on a serial port (a Modbus reply). */
    waiting(): boolean {
      return [...masters.values()].some((s) => s.step?.phase === 'reply');
    },
    reset() {
      cans.clear();
      ethernet.cs = h.defaultCs;
      ethernet.hardware = false;
      ethernet.ip = '';
      ethernet.dhcpAt = null;
      clients.clear();
      nfcs.clear();
      masters.clear();
      slaves.clear();
      rdms.clear();
      radios.clear();
    },
  };
}
