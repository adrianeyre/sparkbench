import type { I2cResult, SpiSettings } from './bus';
import type { SpiPins } from './board-libraries';
import { MFRC522 } from './clock-gps-rfid';
import type { HostArg, HostArray } from './mcu';
import { MFRC522_PICC_TYPES, MFRC522_STATUS } from './mcu/clock-gps-rfid-classes';
import { calendarOf, secondsOf, type RunClock } from './run-clock';

/**
 * The board's side of the time, location and ID libraries (#241, ADR-0109),
 * whose calls mirror the real Arduino libraries: RTClib's `RTC_DS1307`,
 * `RTC_DS3231`, `DateTime` and `TimeSpan`, TinyGPS++'s `TinyGPSPlus` and the
 * `MFRC522` library. The clocks are read and set byte by byte over the
 * board's `Wire`, and the reader register by register over SPI, as the real
 * libraries do, so a wiring mistake loses the message here as it would on a
 * real board (ADR-0063, ADR-0082). TinyGPSPlus needs no bus: the Program
 * feeds it the characters its serial port received, as on a real board.
 *
 * `Pcd` is the MFRC522's register-level driver, shared with the Python
 * `mfrc522` module (`python/clock-gps-rfid-modules.ts`).
 */

/** What the libraries need from the board. */
export interface ClockGpsRfidAccess {
  /** `Wire.begin()` (RTClib's `begin` calls it). */
  wireBegin(): void;
  /** A write transaction: 0 sent, 2 nobody answered, 4 the bus failed. */
  i2cWrite(address: number, bytes: readonly number[], time: number): I2cResult | number;
  /** A read transaction: the bytes, none if nothing answered. */
  i2cRead(address: number, count: number, time: number): number[];
  /** One SPI transaction on `pins` (the board's first hardware port when left out). */
  spiTransfer(
    bytes: ArrayLike<number>,
    time: number,
    settings: SpiSettings,
    pins?: SpiPins,
  ): number[];
  /** A Pin's id from the Program's number. */
  pinOf(n: number): string | undefined;
  /** Drives a Pin (by id) as an output. */
  drive(pin: string, high: boolean, time: number): void;
  /** Whether the board drives a Pin (by id) HIGH now. */
  drivenHigh(pin: string): boolean;
  /** The board's chip select for its first SPI port (SS), by Pin id. */
  readonly defaultCs: string | undefined;
  /** Text to the board's `Serial` (the MFRC522 library's dumps). */
  print(text: string, time: number): void;
  /** The Run's clock: `__DATE__` and `__TIME__` are when the Program was built, at its start. */
  readonly clock: RunClock;
}

type Result = number | string | { wait: number } | undefined;

const num = (a: HostArg | undefined, fallback = 0): number =>
  typeof a === 'number' ? a : fallback;
const str = (a: HostArg | undefined): string => (typeof a === 'string' ? a : '');
const arr = (a: HostArg | undefined): HostArray | null => (typeof a === 'object' ? a : null);

const bcd = (n: number) => ((Math.floor(n / 10) % 10) << 4) | (n % 10);
const fromBcd = (b: number) => (b >> 4) * 10 + (b & 0x0f);
const hex2 = (b: number) => (b & 0xff).toString(16).toUpperCase().padStart(2, '0');

/** The clocks' I2C address. */
const RTC = 0x68;

// ---- DateTime and TimeSpan -------------------------------------------------------------------

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** `__DATE__` as the compiler writes it: `Dec 11 2026` (a single-digit day has a space). */
export function buildDate(clock: RunClock): string {
  const c = calendarOf(clock.utc + clock.offset);
  return `${MONTHS[c.month - 1]} ${String(c.day).padStart(2, ' ')} ${c.year}`;
}

/** `__TIME__`: `09:30:00`. */
export function buildTime(clock: RunClock): string {
  const c = calendarOf(clock.utc + clock.offset);
  return [c.hour, c.minute, c.second].map((n) => String(n).padStart(2, '0')).join(':');
}

/** RTClib's `DateTime(const char *date, const char *time)`: `"Dec 11 2026"`, `"09:30:00"`. */
export function dateTimeFromStrings(date: string, time: string): number {
  const m = /^([A-Za-z]{3})\s+(\d{1,2})\s+(\d{4})$/.exec(date.trim());
  const t = /^(\d{1,2}):(\d{2}):(\d{2})$/.exec(time.trim());
  if (!m || !t) return secondsOf(2000, 1, 1);
  const month = MONTHS.indexOf(m[1]!) + 1;
  return secondsOf(Number(m[3]), Math.max(1, month), Number(m[2]), +t[1]!, +t[2]!, +t[3]!);
}

/** A `DateTime` method on its value (seconds since 1970). */
function dateTimeMethod(m: string, value: number, args: readonly HostArg[]): Result {
  const c = calendarOf(value);
  const pad = (n: number) => String(n).padStart(2, '0');
  switch (m) {
    case 'year':
      return c.year;
    case 'month':
      return c.month;
    case 'day':
      return c.day;
    case 'hour':
      return c.hour;
    case 'minute':
      return c.minute;
    case 'second':
      return c.second;
    case 'dayOfTheWeek':
      return c.weekday;
    case 'twelveHour':
      return c.hour % 12 === 0 ? 12 : c.hour % 12;
    case 'isPM':
      return c.hour >= 12 ? 1 : 0;
    case 'unixtime':
      return value;
    case 'secondstime':
      return value - secondsOf(2000, 1, 1);
    case 'isValid':
      return c.year >= 2000 && c.year <= 2099 ? 1 : 0;
    case 'timestamp': {
      const date = `${c.year}-${pad(c.month)}-${pad(c.day)}`;
      const time = `${pad(c.hour)}:${pad(c.minute)}:${pad(c.second)}`;
      const kind = num(args[0], 0);
      return kind === 1 ? time : kind === 2 ? date : `${date}T${time}`;
    }
  }
  return undefined;
}

function timeSpanMethod(m: string, value: number): Result {
  switch (m) {
    case 'days':
      return Math.trunc(value / 86_400);
    case 'hours':
      return Math.trunc(value / 3600) % 24;
    case 'minutes':
      return Math.trunc(value / 60) % 60;
    case 'seconds':
      return Math.trunc(value) % 60;
    case 'totalseconds':
      return value;
  }
  return undefined;
}

// ---- TinyGPS++ -------------------------------------------------------------------------------

interface Field {
  value: number;
  valid: boolean;
  updated: boolean;
  /** When it was last committed (s, simulated). */
  at: number;
}

const field = (): Field => ({ value: 0, valid: false, updated: false, at: 0 });

/**
 * TinyGPS++'s parser (Mikal Hart's TinyGPSPlus), sentence by sentence: the
 * characters of `$GPRMC` and `$GPGGA` (and their `$GN` forms) are split into
 * terms, checked against the checksum, and only then committed, as the real
 * one does. Every other sentence is counted and passed over.
 */
export class TinyGps {
  readonly lat = field();
  readonly lng = field();
  readonly date = field();
  readonly time = field();
  readonly satellites = field();
  readonly altitude = field();
  readonly speed = field();
  readonly course = field();
  readonly hdop = field();
  chars = 0;
  passed = 0;
  failed = 0;
  withFix = 0;
  #term = '';
  #terms: string[] = [];
  #parity = 0;
  #inChecksum = false;
  #inSentence = false;

  /** One character from the GPS; true when it ended a valid sentence TinyGPS++ knows. */
  encode(c: string, time: number): boolean {
    this.chars++;
    switch (c) {
      case '$':
        this.#inSentence = true;
        this.#terms = [];
        this.#term = '';
        this.#parity = 0;
        this.#inChecksum = false;
        return false;
      case ',':
        if (!this.#inSentence) return false;
        this.#parity ^= c.charCodeAt(0);
        this.#terms.push(this.#term);
        this.#term = '';
        return false;
      case '*':
        if (!this.#inSentence) return false;
        this.#terms.push(this.#term);
        this.#term = '';
        this.#inChecksum = true;
        return false;
      case '\r':
      case '\n': {
        if (!this.#inSentence || !this.#inChecksum) {
          this.#inSentence = false;
          return false;
        }
        this.#inSentence = false;
        const sum = parseInt(this.#term, 16);
        if (sum !== this.#parity) {
          this.failed++;
          return false;
        }
        this.passed++;
        return this.#commit(this.#terms, time);
      }
      default:
        if (!this.#inSentence) return false;
        if (!this.#inChecksum) this.#parity ^= c.charCodeAt(0);
        this.#term += c;
        return false;
    }
  }

  #set(f: Field, value: number, time: number): void {
    f.value = value;
    f.valid = true;
    f.updated = true;
    f.at = time;
  }

  #commit(t: readonly string[], time: number): boolean {
    const kind = t[0]?.slice(2);
    const head = t[0]?.slice(0, 2);
    if ((head !== 'GP' && head !== 'GN') || (kind !== 'RMC' && kind !== 'GGA')) return false;
    const angle = (v: string, hemi: string) => {
      const dot = v.indexOf('.');
      const degrees = Number(v.slice(0, dot - 2));
      const minutes = Number(v.slice(dot - 2));
      const a = degrees + minutes / 60;
      return hemi === 'S' || hemi === 'W' ? -a : a;
    };
    const timeTerm = t[1] ?? '';
    if (timeTerm !== '') {
      const v = Number(timeTerm.replace('.', '').padEnd(8, '0').slice(0, 8));
      this.#set(this.time, v, time);
    }
    if (kind === 'RMC') {
      const fix = t[2] === 'A';
      if (fix) {
        this.withFix++;
        this.#set(this.lat, angle(t[3] ?? '', t[4] ?? ''), time);
        this.#set(this.lng, angle(t[5] ?? '', t[6] ?? ''), time);
        if (t[7]) this.#set(this.speed, Number(t[7]), time);
        if (t[8]) this.#set(this.course, Number(t[8]), time);
      }
      if (t[9]) this.#set(this.date, Number(t[9]), time);
      return true;
    }
    const quality = Number(t[6] ?? '0');
    if (quality > 0) {
      this.withFix++;
      this.#set(this.lat, angle(t[2] ?? '', t[3] ?? ''), time);
      this.#set(this.lng, angle(t[4] ?? '', t[5] ?? ''), time);
      if (t[9]) this.#set(this.altitude, Number(t[9]), time);
    }
    if (t[7]) this.#set(this.satellites, Number(t[7]), time);
    if (t[8]) this.#set(this.hdop, Math.round(Number(t[8]) * 100), time);
    return true;
  }

  /** A field read the Program makes: `location.lat`, `time.hour` … (reading a value clears `updated`). */
  read(path: string, time: number): number | undefined {
    const [group, what] = path.split('.') as [string, string];
    const f: Field | undefined =
      group === 'location'
        ? this.lat
        : ((this as unknown as Record<string, Field | undefined>)[group] ?? undefined);
    if (f === undefined || typeof f !== 'object' || !('valid' in f)) return undefined;
    if (what === 'isValid') return f.valid ? 1 : 0;
    if (what === 'isUpdated') return f.updated ? 1 : 0;
    if (what === 'age') return f.valid ? Math.round((time - f.at) * 1000) : 0xffffffff;
    if (group === 'location') {
      this.lat.updated = false;
      this.lng.updated = false;
      return what === 'lat' ? this.lat.value : what === 'lng' ? this.lng.value : undefined;
    }
    f.updated = false;
    const v = f.value;
    switch (`${group}.${what}`) {
      case 'date.year':
        return 2000 + (v % 100);
      case 'date.month':
        return Math.floor(v / 100) % 100;
      case 'date.day':
        return Math.floor(v / 10_000);
      case 'time.hour':
        return Math.floor(v / 1_000_000);
      case 'time.minute':
        return Math.floor(v / 10_000) % 100;
      case 'time.second':
        return Math.floor(v / 100) % 100;
      case 'time.centisecond':
        return v % 100;
      case 'satellites.value':
      case 'date.value':
      case 'time.value':
      case 'hdop.value':
        return v;
      case 'hdop.hdop':
        return v / 100;
      case 'altitude.meters':
        return v;
      case 'altitude.feet':
        return v * 3.2808399;
      case 'altitude.kilometers':
        return v / 1000;
      case 'altitude.miles':
        return v * 0.00062137112;
      case 'speed.knots':
        return v;
      case 'speed.kmph':
        return v * 1.852;
      case 'speed.mph':
        return v * 1.15077945;
      case 'speed.mps':
        return v * 0.51444444;
      case 'course.deg':
        return v;
    }
    return undefined;
  }
}

/** TinyGPS++'s great-circle distance (m) between two points, on its sphere of radius 6372795 m. */
export function distanceBetween(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = Math.PI / 180;
  const delta = (lon1 - lon2) * r;
  const [a1, a2] = [lat1 * r, lat2 * r];
  const sdlong = Math.sin(delta);
  const cdlong = Math.cos(delta);
  const [s1, c1, s2, c2] = [Math.sin(a1), Math.cos(a1), Math.sin(a2), Math.cos(a2)];
  let d = c1 * s2 - s1 * c2 * cdlong;
  d = d * d + (c2 * sdlong) ** 2;
  const num = Math.sqrt(d);
  const den = s1 * s2 + c1 * c2 * cdlong;
  return Math.atan2(num, den) * 6372795;
}

/** TinyGPS++'s course (degrees from north) from one point to another. */
export function courseTo(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = Math.PI / 180;
  const dlon = (lon2 - lon1) * r;
  const [a1, a2] = [lat1 * r, lat2 * r];
  const a = Math.sin(dlon) * Math.cos(a2);
  const b = Math.sin(a1) * Math.cos(a2) * Math.cos(dlon);
  let c = Math.atan2(a, Math.cos(a1) * Math.sin(a2) - b) / r;
  if (c < 0) c += 360;
  return c;
}

const CARDINALS = 'N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW'.split(' ');

/** TinyGPS++'s `cardinal`: the nearest of the sixteen compass points. */
export const cardinal = (course: number): string =>
  CARDINALS[Math.floor(((((course % 360) + 360) % 360) + 11.25) / 22.5) % 16]!;

// ---- MFRC522 ---------------------------------------------------------------------------------

const SPI_MODE0: SpiSettings = { mode: 0, msbFirst: true, clock: 4_000_000 };

/** A register access: how the MFRC522 is reached (SPI with its chip select, in practice). */
export interface PcdLink {
  write(reg: number, values: readonly number[]): void;
  read(reg: number): number;
}

/** The MFRC522 library's status codes. */
const S = MFRC522_STATUS;

export interface PcdReply {
  readonly status: number;
  readonly back: number[];
  readonly validBits: number;
}

/**
 * The MFRC522's driver, register by register, as the MFRC522 library has it
 * (`PCD_CommunicateWithPICC` …): it clears the interrupts, flushes the FIFO,
 * writes the frame, starts the command and reads back what the chip says.
 */
export class Pcd {
  constructor(private readonly link: PcdLink) {}

  write(reg: number, value: number): void {
    this.link.write(reg, [value & 0xff]);
  }

  read(reg: number): number {
    return this.link.read(reg) & 0xff;
  }

  setBits(reg: number, mask: number): void {
    this.write(reg, this.read(reg) | mask);
  }

  clearBits(reg: number, mask: number): void {
    this.write(reg, this.read(reg) & ~mask);
  }

  /** The library's `PCD_Init` after any hard reset: timer, 100% ASK, CRC preset 0x6363, antenna on. */
  init(): void {
    this.write(MFRC522.CommandReg, MFRC522.SoftReset);
    this.write(MFRC522.TxModeReg, 0x00);
    this.write(MFRC522.RxModeReg, 0x00);
    this.write(MFRC522.ModWidthReg, 0x26);
    this.write(MFRC522.TModeReg, 0x80);
    this.write(MFRC522.TPrescalerReg, 0xa9);
    this.write(MFRC522.TReloadRegH, 0x03);
    this.write(MFRC522.TReloadRegL, 0xe8);
    this.write(MFRC522.TxASKReg, 0x40);
    this.write(MFRC522.ModeReg, 0x3d);
    this.antenna(true);
  }

  antenna(on: boolean): void {
    if (on) {
      const v = this.read(MFRC522.TxControlReg);
      if ((v & 0x03) !== 0x03) this.write(MFRC522.TxControlReg, v | 0x03);
    } else this.clearBits(MFRC522.TxControlReg, 0x03);
  }

  /** CRC_A of `data` by the chip's coprocessor. */
  crc(data: readonly number[]): [number, number] | null {
    this.write(MFRC522.CommandReg, MFRC522.Idle);
    this.write(MFRC522.DivIrqReg, 0x04);
    this.write(MFRC522.FIFOLevelReg, 0x80);
    this.link.write(MFRC522.FIFODataReg, data);
    this.write(MFRC522.CommandReg, MFRC522.CalcCRC);
    if ((this.read(MFRC522.DivIrqReg) & 0x04) === 0) return null;
    this.write(MFRC522.CommandReg, MFRC522.Idle);
    return [this.read(MFRC522.CRCResultRegL), this.read(MFRC522.CRCResultRegH)];
  }

  /** `PCD_CommunicateWithPICC`: sends a frame with `command` and reads the answer. */
  communicate(
    command: number,
    waitIrq: number,
    send: readonly number[],
    validBits = 0,
    checkCrc = false,
  ): PcdReply {
    this.write(MFRC522.CommandReg, MFRC522.Idle);
    this.write(MFRC522.ComIrqReg, 0x7f);
    this.write(MFRC522.FIFOLevelReg, 0x80);
    this.link.write(MFRC522.FIFODataReg, send);
    this.write(MFRC522.BitFramingReg, validBits & 0x07);
    this.write(MFRC522.CommandReg, command);
    if (command === MFRC522.Transceive) this.setBits(MFRC522.BitFramingReg, 0x80);
    const irq = this.read(MFRC522.ComIrqReg);
    if ((irq & waitIrq) === 0) return { status: S.STATUS_TIMEOUT, back: [], validBits: 0 };
    const error = this.read(MFRC522.ErrorReg);
    if (error & 0x13) return { status: S.STATUS_ERROR, back: [], validBits: 0 };
    const n = this.read(MFRC522.FIFOLevelReg);
    const back: number[] = [];
    for (let i = 0; i < n; i++) back.push(this.read(MFRC522.FIFODataReg));
    const bits = this.read(MFRC522.ControlReg) & 0x07;
    if (error & 0x08) return { status: S.STATUS_COLLISION, back, validBits: bits };
    if (checkCrc) {
      if (back.length === 1 && bits === 4)
        return { status: S.STATUS_MIFARE_NACK, back, validBits: bits };
      if (back.length < 2 || bits !== 0)
        return { status: S.STATUS_CRC_WRONG, back, validBits: bits };
      const c = this.crc(back.slice(0, -2));
      if (c === null) return { status: S.STATUS_TIMEOUT, back, validBits: bits };
      if (back.at(-2) !== c[0] || back.at(-1) !== c[1])
        return { status: S.STATUS_CRC_WRONG, back, validBits: bits };
    }
    return { status: S.STATUS_OK, back, validBits: bits };
  }

  transceive(send: readonly number[], validBits = 0, checkCrc = false): PcdReply {
    return this.communicate(MFRC522.Transceive, 0x30, send, validBits, checkCrc);
  }

  /** REQA (or WUPA): a short frame of 7 bits; OK with the 2-byte ATQA. */
  request(command: number = MFRC522.REQA): PcdReply {
    this.clearBits(MFRC522.CollReg, 0x80);
    const r = this.transceive([command], 7);
    if (r.status !== S.STATUS_OK) return r;
    if (r.back.length !== 2 || r.validBits !== 0) return { ...r, status: S.STATUS_ERROR };
    return r;
  }

  /** Anticollision on cascade level 1: the 4 UID bytes and BCC. */
  anticollision(): PcdReply {
    this.write(MFRC522.BitFramingReg, 0x00);
    const r = this.transceive([MFRC522.SEL_CL1, 0x20]);
    if (r.status !== S.STATUS_OK) return r;
    if (r.back.length !== 5) return { ...r, status: S.STATUS_ERROR };
    const bcc = r.back.slice(0, 4).reduce((x, b) => x ^ b, 0);
    if (bcc !== r.back[4]) return { ...r, status: S.STATUS_ERROR };
    return r;
  }

  /** SELECT on cascade level 1 for a 4-byte UID: OK with the SAK. */
  select(uid: readonly number[]): PcdReply {
    const frame = [
      MFRC522.SEL_CL1,
      0x70,
      ...uid.slice(0, 4),
      uid.slice(0, 4).reduce((x, b) => x ^ b, 0),
    ];
    const c = this.crc(frame);
    if (c === null) return { status: S.STATUS_TIMEOUT, back: [], validBits: 0 };
    const r = this.transceive([...frame, ...c], 0, true);
    if (r.status !== S.STATUS_OK) return r;
    if (r.back.length !== 3) return { ...r, status: S.STATUS_ERROR };
    return r;
  }

  /** MFAuthent with key A (0x60) or B (0x61) for a block. */
  authenticate(
    command: number,
    block: number,
    key: readonly number[],
    uid: readonly number[],
  ): number {
    const data = [command & 0xff, block & 0xff, ...key.slice(0, 6), ...uid.slice(0, 4)];
    return this.communicate(MFRC522.MFAuthent, 0x10, data).status;
  }

  stopCrypto1(): void {
    this.clearBits(MFRC522.Status2Reg, 0x08);
  }

  /** A MIFARE frame with its CRC, answered by a 4-bit ACK. */
  mifareTransceive(data: readonly number[]): number {
    const c = this.crc(data);
    if (c === null) return S.STATUS_TIMEOUT;
    const r = this.transceive([...data, ...c]);
    if (r.status !== S.STATUS_OK) return r.status;
    if (r.back.length !== 1 || r.validBits !== 4) return S.STATUS_ERROR;
    if (r.back[0] !== MFRC522.ACK) return S.STATUS_MIFARE_NACK;
    return S.STATUS_OK;
  }

  /** READ a block: OK with its 16 bytes (and the CRC). */
  readBlock(block: number): PcdReply {
    const c = this.crc([MFRC522.READ, block]);
    if (c === null) return { status: S.STATUS_TIMEOUT, back: [], validBits: 0 };
    return this.transceive([MFRC522.READ, block, ...c], 0, true);
  }

  /** WRITE a block's 16 bytes. */
  writeBlock(block: number, data: readonly number[]): number {
    const first = this.mifareTransceive([MFRC522.WRITE, block]);
    if (first !== S.STATUS_OK) return first;
    return this.mifareTransceive(data.slice(0, 16));
  }

  /** HLTA: the card says nothing back, which is success. */
  halt(): number {
    const frame = [MFRC522.HLTA, 0];
    const c = this.crc(frame);
    if (c === null) return S.STATUS_TIMEOUT;
    const r = this.transceive([...frame, ...c]);
    if (r.status === S.STATUS_TIMEOUT) return S.STATUS_OK;
    return r.status === S.STATUS_OK ? S.STATUS_ERROR : r.status;
  }
}

/** The library's card type from a SAK. */
export function piccType(sak: number): number {
  switch (sak & 0x7f) {
    case 0x04:
      return MFRC522_PICC_TYPES.PICC_TYPE_NOT_COMPLETE;
    case 0x09:
      return MFRC522_PICC_TYPES.PICC_TYPE_MIFARE_MINI;
    case 0x08:
      return MFRC522_PICC_TYPES.PICC_TYPE_MIFARE_1K;
    case 0x18:
      return MFRC522_PICC_TYPES.PICC_TYPE_MIFARE_4K;
    case 0x00:
      return MFRC522_PICC_TYPES.PICC_TYPE_MIFARE_UL;
    case 0x10:
    case 0x11:
      return MFRC522_PICC_TYPES.PICC_TYPE_MIFARE_PLUS;
    case 0x01:
      return MFRC522_PICC_TYPES.PICC_TYPE_TNP3XXX;
    case 0x20:
      return MFRC522_PICC_TYPES.PICC_TYPE_ISO_14443_4;
    case 0x40:
      return MFRC522_PICC_TYPES.PICC_TYPE_ISO_18092;
    default:
      return MFRC522_PICC_TYPES.PICC_TYPE_UNKNOWN;
  }
}

const TYPE_NAMES: Readonly<Record<number, string>> = {
  1: 'PICC compliant with ISO/IEC 14443-4',
  2: 'PICC compliant with ISO/IEC 18092 (NFC)',
  3: 'MIFARE Mini, 320 bytes',
  4: 'MIFARE 1KB',
  5: 'MIFARE 4KB',
  6: 'MIFARE Ultralight or Ultralight C',
  7: 'MIFARE Plus',
  8: 'MIFARE DESFire',
  9: 'MIFARE TNP3XXX',
  0xff: 'SAK indicates UID is not complete.',
};

const STATUS_NAMES: Readonly<Record<number, string>> = {
  0: 'Success.',
  1: 'Error in communication.',
  2: 'Collision detected.',
  3: 'Timeout in communication.',
  4: 'A buffer is not big enough.',
  5: 'Internal error in the code. Should not happen.',
  6: 'Invalid argument.',
  7: 'The CRC_A does not match.',
  0xff: 'A MIFARE PICC responded with NAK.',
};

interface ReaderState {
  readonly cs: string | undefined;
  readonly rst: string | undefined;
  readonly pcd: Pcd;
  uid: { size: number; bytes: number[]; sak: number };
  outs: number[];
  /** PCD_Init waiting for the chip to wake from its hard reset (s). */
  initUntil: number | null;
}

/** The board's side of RTClib, TinyGPS++ and MFRC522. */
export function clockGpsRfidLibraries(board: ClockGpsRfidAccess) {
  const gps = new Map<number, TinyGps>();
  const readers = new Map<number, ReaderState>();
  const keys = new Map<number, number[]>();
  let begun = false;

  // ---- RTClib ----

  const regRead = (reg: number, count: number, time: number): number[] | null => {
    if (board.i2cWrite(RTC, [reg], time) !== 0) return null;
    const got = board.i2cRead(RTC, count, time);
    return got.length === count ? got : null;
  };
  const regWrite = (bytes: readonly number[], time: number) => board.i2cWrite(RTC, bytes, time);
  const reg8 = (reg: number, time: number) => regRead(reg, 1, time)?.[0] ?? 0;

  /** The seven time registers as a DateTime (RTClib's `now()`). */
  const now = (time: number): number => {
    const r = regRead(0, 7, time);
    // With nothing answering, the library reads 0xFF from every register (a 2165 date).
    if (r === null) return secondsOf(2165, 165, 165, 165, 165, 165);
    return secondsOf(
      2000 + fromBcd(r[6]!),
      fromBcd(r[5]! & 0x7f),
      fromBcd(r[4]!),
      fromBcd(r[2]! & 0x3f),
      fromBcd(r[1]!),
      fromBcd(r[0]! & 0x7f),
    );
  };

  const adjust = (dt: number, ds3231: boolean, time: number) => {
    const c = calendarOf(dt);
    const dow = ds3231 ? (c.weekday === 0 ? 7 : c.weekday) : 0;
    regWrite(
      [
        0x00,
        bcd(c.second),
        bcd(c.minute),
        bcd(c.hour),
        bcd(dow),
        bcd(c.day),
        bcd(c.month),
        bcd(c.year - 2000),
      ],
      time,
    );
    if (ds3231) {
      // Clear OSF: the time is good now.
      const status = reg8(0x0f, time);
      regWrite([0x0f, status & ~0x80], time);
    }
  };

  const rtcCall = (cls: string, m: string, args: readonly HostArg[], time: number): Result => {
    const ds3231 = cls === 'RTC_DS3231';
    const n = (i: number) => num(args[i]);
    switch (m) {
      case 'begin':
        board.wireBegin();
        begun = true;
        return board.i2cWrite(RTC, [], time) === 0 ? 1 : 0;
      case 'halt': {
        // The DS1307's CH bit (Python's `halt(True)`); the time it holds stays.
        const sec = reg8(0x00, time);
        regWrite([0x00, n(0) ? sec | 0x80 : sec & 0x7f], time);
        return 0;
      }
      case 'isrunning':
        return (reg8(0x00, time) & 0x80) === 0 ? 1 : 0;
      case 'adjust':
        adjust(n(0), ds3231, time);
        return 0;
      case 'now':
        return now(time);
      case 'readSqwPinMode':
        return ds3231 ? reg8(0x0e, time) & 0x1c : reg8(0x07, time) & 0x93;
      case 'writeSqwPinMode': {
        if (!ds3231) {
          regWrite([0x07, n(0) & 0x93], time);
          return 0;
        }
        let ctrl = reg8(0x0e, time) & ~0x04 & ~0x18;
        ctrl |= n(0) === 0x1c ? 0x04 : n(0) & 0x18;
        regWrite([0x0e, ctrl], time);
        return 0;
      }
      case 'readnvram':
        return reg8(0x08 + (n(0) % 56), time);
      case 'writenvram':
        regWrite([0x08 + (n(0) % 56), n(1) & 0xff], time);
        return 0;
      case 'lostPower':
        return (reg8(0x0f, time) & 0x80) !== 0 ? 1 : 0;
      case 'getTemperature': {
        const r = regRead(0x11, 2, time);
        if (r === null) return 0;
        const msb = r[0]! > 127 ? r[0]! - 256 : r[0]!;
        return msb + (r[1]! >> 6) * 0.25;
      }
      case 'setAlarm1':
      case 'setAlarm2': {
        const ctrl = reg8(0x0e, time);
        if ((ctrl & 0x04) === 0) return 0;
        const c = calendarOf(n(0));
        const mode = n(1);
        const dow = c.weekday === 0 ? 7 : c.weekday;
        if (m === 'setAlarm1') {
          const dy = (mode & 0x10) << 2;
          regWrite(
            [
              0x07,
              bcd(c.second) | ((mode & 0x01) << 7),
              bcd(c.minute) | ((mode & 0x02) << 6),
              bcd(c.hour) | ((mode & 0x04) << 5),
              bcd(dy ? dow : c.day) | ((mode & 0x08) << 4) | dy,
            ],
            time,
          );
          regWrite([0x0e, ctrl | 0x01], time);
        } else {
          const dy = (mode & 0x08) << 3;
          regWrite(
            [
              0x0b,
              bcd(c.minute) | ((mode & 0x01) << 7),
              bcd(c.hour) | ((mode & 0x02) << 6),
              bcd(dy ? dow : c.day) | ((mode & 0x04) << 5) | dy,
            ],
            time,
          );
          regWrite([0x0e, ctrl | 0x02], time);
        }
        return 1;
      }
      case 'getAlarm1':
      case 'getAlarm2': {
        const one = m === 'getAlarm1';
        const r = regRead(one ? 0x07 : 0x0b, one ? 4 : 3, time);
        if (r === null) return 0;
        const [s, mi, h, d] = one ? r : [0, ...r];
        return secondsOf(
          2000,
          5,
          Math.max(1, fromBcd(d! & 0x3f)),
          fromBcd(h! & 0x3f),
          fromBcd(mi! & 0x7f),
          fromBcd(s! & 0x7f),
        );
      }
      case 'disableAlarm':
        regWrite([0x0e, reg8(0x0e, time) & ~(1 << (n(0) - 1))], time);
        return 0;
      case 'clearAlarm':
        regWrite([0x0f, reg8(0x0f, time) & ~(1 << (n(0) - 1))], time);
        return 0;
      case 'alarmFired':
        return (reg8(0x0f, time) >> (n(0) - 1)) & 1;
      case 'enable32K':
        regWrite([0x0f, reg8(0x0f, time) | 0x08], time);
        return 0;
      case 'disable32K':
        regWrite([0x0f, reg8(0x0f, time) & ~0x08], time);
        return 0;
      case 'isEnabled32K':
        return (reg8(0x0f, time) >> 3) & 1;
    }
    return undefined;
  };

  // ---- MFRC522 ----

  const pin = (n: number) => (n < 0 || n === 0xff ? undefined : board.pinOf(n));
  const linkFor = (cs: string | undefined, time: number): PcdLink => ({
    write(reg, values) {
      if (cs) board.drive(cs, false, time);
      board.spiTransfer([(reg << 1) & 0x7e, ...values], time, SPI_MODE0);
      if (cs) board.drive(cs, true, time);
    },
    read(reg) {
      if (cs) board.drive(cs, false, time);
      const r = board.spiTransfer([0x80 | ((reg << 1) & 0x7e), 0], time, SPI_MODE0);
      if (cs) board.drive(cs, true, time);
      return r[1] ?? 0;
    },
  });
  /** Each call's register accesses happen at that call's time. */
  let callTime = 0;
  const reader = (object: number): ReaderState | undefined => readers.get(object);

  const versionText = (v: number) => {
    const names: Readonly<Record<number, string>> = {
      0x88: ' = (clone)',
      0x90: ' = v0.0',
      0x91: ' = v1.0',
      0x92: ' = v2.0',
      0x12: ' = counterfeit chip',
    };
    let text = `Firmware Version: 0x${hex2(v)}${names[v] ?? ' = (unknown)'}\r\n`;
    if (v === 0x00 || v === 0xff)
      text += 'WARNING: Communication failure, is the MFRC522 properly connected?\r\n';
    return text;
  };

  const uidText = (r: ReaderState) =>
    `Card UID: ${r.uid.bytes
      .slice(0, r.uid.size)
      .map((b) => hex2(b))
      .join(
        ' ',
      )}\r\nCard SAK: ${hex2(r.uid.sak)}\r\nPICC type: ${TYPE_NAMES[piccType(r.uid.sak)] ?? 'Unknown type'}\r\n`;

  /** `PICC_DumpToSerial` for a MIFARE Classic 1K: every sector with the factory key. */
  const dumpClassic = (r: ReaderState): string => {
    const lines = ['Sector Block   0  1  2  3   4  5  6  7   8  9 10 11  12 13 14 15  AccessBits'];
    const key = [0xff, 0xff, 0xff, 0xff, 0xff, 0xff];
    for (let sector = 15; sector >= 0; sector--) {
      const status = r.pcd.authenticate(0x60, sector * 4 + 3, key, r.uid.bytes);
      if (status !== S.STATUS_OK) {
        lines.push(`PCD_Authenticate() failed: ${STATUS_NAMES[status] ?? 'Unknown error'}`);
        continue;
      }
      for (let block = sector * 4 + 3; block >= sector * 4; block--) {
        const head = `${block === sector * 4 + 3 ? String(sector).padStart(5, ' ') + '  ' : '       '}${String(block).padStart(3, ' ')}  `;
        const got = r.pcd.readBlock(block);
        if (got.status !== S.STATUS_OK) {
          lines.push(`${head}MIFARE_Read() failed: ${STATUS_NAMES[got.status] ?? 'Unknown error'}`);
          continue;
        }
        const data = got.back.slice(0, 16);
        const groups = [0, 4, 8, 12].map((i) =>
          data
            .slice(i, i + 4)
            .map((b) => hex2(b))
            .join(' '),
        );
        lines.push(`${head}${groups.join('  ')}`);
      }
    }
    r.pcd.halt();
    r.pcd.stopCrypto1();
    return `${lines.join('\r\n')}\r\n\r\n`;
  };

  const readerCall = (
    m: string,
    object: number,
    args: readonly HostArg[],
    time: number,
  ): Result => {
    callTime = time;
    const n = (i: number) => num(args[i]);
    if (m === 'new') {
      // (), (rst) or (ss, rst), as the real constructors.
      const cs = args.length >= 2 ? pin(n(0)) : board.defaultCs;
      const rst = args.length >= 2 ? pin(n(1)) : args.length === 1 ? pin(n(0)) : undefined;
      const state: ReaderState = {
        cs,
        rst,
        pcd: new Pcd({
          write: (reg, values) => linkFor(cs, callTime).write(reg, values),
          read: (reg) => linkFor(cs, callTime).read(reg),
        }),
        uid: { size: 0, bytes: [], sak: 0 },
        outs: [],
        initUntil: null,
      };
      readers.set(object, state);
      return 0;
    }
    const r = reader(object);
    if (r === undefined) return undefined;
    if (m.includes('#')) return r.outs[Number(m.slice(m.indexOf('#') + 1))] ?? 0;
    switch (m) {
      case 'PCD_Init': {
        if (r.initUntil !== null) {
          if (time < r.initUntil - 1e-12) return { wait: r.initUntil };
          r.initUntil = null;
        } else {
          if (r.cs) board.drive(r.cs, true, time);
          // RST not yet HIGH: let it go, and give the chip 50 ms to wake (as the library's delay).
          if (r.rst && !board.drivenHigh(r.rst)) {
            board.drive(r.rst, true, time);
            r.initUntil = time + 0.05;
            return { wait: r.initUntil };
          }
          if (r.rst) board.drive(r.rst, true, time);
        }
        r.pcd.init();
        return 0;
      }
      case 'PCD_Reset':
        r.pcd.write(MFRC522.CommandReg, MFRC522.SoftReset);
        return 0;
      case 'PCD_AntennaOn':
        r.pcd.antenna(true);
        return 0;
      case 'PCD_AntennaOff':
        r.pcd.antenna(false);
        return 0;
      case 'PCD_GetAntennaGain':
        return r.pcd.read(0x26) & 0x70;
      case 'PCD_SetAntennaGain':
        r.pcd.write(0x26, (r.pcd.read(0x26) & ~0x70) | (n(0) & 0x70));
        return 0;
      case 'PCD_PerformSelfTest':
        return r.pcd.read(MFRC522.VersionReg) === MFRC522.version ? 1 : 0;
      case 'PCD_DumpVersionToSerial':
        board.print(versionText(r.pcd.read(MFRC522.VersionReg)), time);
        return 0;
      case 'PCD_ReadRegister':
        return r.pcd.read(n(0) >> 1);
      case 'PCD_WriteRegister':
        r.pcd.write(n(0) >> 1, n(1));
        return 0;
      case 'PCD_SoftPowerDown':
        r.pcd.setBits(MFRC522.CommandReg, 0x10);
        return 0;
      case 'PCD_SoftPowerUp':
        r.pcd.clearBits(MFRC522.CommandReg, 0x10);
        return 0;
      case 'PICC_IsNewCardPresent': {
        r.pcd.write(MFRC522.TxModeReg, 0x00);
        r.pcd.write(MFRC522.RxModeReg, 0x00);
        r.pcd.write(MFRC522.ModWidthReg, 0x26);
        const got = r.pcd.request(MFRC522.REQA);
        return got.status === S.STATUS_OK || got.status === S.STATUS_COLLISION ? 1 : 0;
      }
      case 'PICC_ReadCardSerial': {
        const ac = r.pcd.anticollision();
        if (ac.status !== S.STATUS_OK) return 0;
        const uid = ac.back.slice(0, 4);
        const sel = r.pcd.select(uid);
        if (sel.status !== S.STATUS_OK) return 0;
        r.uid = { size: 4, bytes: uid, sak: sel.back[0]! };
        return 1;
      }
      case 'uid.size':
        return r.uid.size;
      case 'uid.sak':
        return r.uid.sak;
      case 'uid.uidByte[]':
        return r.uid.bytes[n(0)] ?? 0;
      case 'PICC_HaltA':
        return r.pcd.halt();
      case 'PCD_StopCrypto1':
        r.pcd.stopCrypto1();
        return 0;
      case 'PICC_GetType':
        return piccType(n(0));
      case 'PICC_GetTypeName':
        return TYPE_NAMES[n(0)] ?? 'Unknown type';
      case 'GetStatusCodeName':
        return STATUS_NAMES[n(0)] ?? 'Unknown error';
      case 'PICC_DumpDetailsToSerial':
        board.print(uidText(r), time);
        return 0;
      case 'PICC_DumpToSerial': {
        let text = uidText(r);
        if (piccType(r.uid.sak) === MFRC522_PICC_TYPES.PICC_TYPE_MIFARE_1K) text += dumpClassic(r);
        else text += 'Dumping memory contents not implemented for that PICC type.\r\n';
        board.print(text, time);
        return 0;
      }
      case 'PCD_Authenticate': {
        const key = keys.get(n(2)) ?? [0, 0, 0, 0, 0, 0];
        const uid = (readers.get(n(3)) ?? r).uid.bytes;
        return r.pcd.authenticate(n(0), n(1), key, uid);
      }
      case 'MIFARE_Read': {
        const buffer = arr(args[1]);
        if (buffer === null || buffer.length < 18) {
          r.outs = [buffer?.length ?? 0];
          return S.STATUS_NO_ROOM;
        }
        const got = r.pcd.readBlock(n(0));
        if (got.status === S.STATUS_OK) got.back.slice(0, 18).forEach((b, i) => buffer.set(i, b));
        r.outs = [got.status === S.STATUS_OK ? 18 : 0];
        return got.status;
      }
      case 'MIFARE_Write': {
        const buffer = arr(args[1]);
        if (buffer === null || n(2) < 16) return S.STATUS_INVALID;
        const data = Array.from({ length: 16 }, (_, i) => buffer.get(i) & 0xff);
        return r.pcd.writeBlock(n(0), data);
      }
    }
    return undefined;
  };

  const keyCall = (m: string, object: number, args: readonly HostArg[]): Result => {
    const key = keys.get(object) ?? [0, 0, 0, 0, 0, 0];
    keys.set(object, key);
    const i = num(args[0]);
    if (m === 'keyByte[]') return key[i] ?? 0;
    if (m === 'keyByte[]=') {
      if (i >= 0 && i < 6) key[i] = num(args[1]) & 0xff;
      return num(args[1]) & 0xff;
    }
    return undefined;
  };

  // ---- TinyGPS++ ----

  const gpsCall = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    let g = gps.get(object);
    if (!g) {
      g = new TinyGps();
      gps.set(object, g);
    }
    switch (m) {
      case 'encode':
        return g.encode(String.fromCharCode(num(args[0]) & 0xff), time) ? 1 : 0;
      case 'charsProcessed':
        return g.chars;
      case 'sentencesWithFix':
        return g.withFix;
      case 'failedChecksum':
        return g.failed;
      case 'passedChecksum':
        return g.passed;
    }
    return g.read(m, time);
  };

  return {
    /** A library call; undefined if none of these libraries has it. */
    call(cls: string, m: string, object: number, args: readonly HostArg[], time: number): Result {
      switch (cls) {
        case '':
          if (m === '__DATE__') return buildDate(board.clock);
          if (m === '__TIME__') return buildTime(board.clock);
          return undefined;
        case 'RunClock':
          // MicroPython's `machine.RTC`: local time (s since 1970) now, from the Run's start.
          return m === 'now' ? board.clock.utc + board.clock.offset + time : undefined;
        case 'RTClib':
          if (m === 'DateTime') {
            if (args.length === 2) return dateTimeFromStrings(str(args[0]), str(args[1]));
            if (args.length === 1) return num(args[0]);
            const y = num(args[0]);
            return secondsOf(
              y < 100 ? y + 2000 : y,
              num(args[1], 1),
              num(args[2], 1),
              num(args[3]),
              num(args[4]),
              num(args[5]),
            );
          }
          if (m === 'TimeSpan')
            return args.length === 1
              ? num(args[0])
              : num(args[0]) * 86_400 + num(args[1]) * 3600 + num(args[2]) * 60 + num(args[3]);
          return undefined;
        case 'DateTime':
          return dateTimeMethod(m, num(args[0]), args.slice(1));
        case 'TimeSpan':
          return timeSpanMethod(m, num(args[0]));
        case 'RTC_DS1307':
        case 'RTC_DS3231':
          return rtcCall(cls, m, args, time);
        case 'TinyGPS++': {
          const [a, b, c, d] = [0, 1, 2, 3].map((i) => num(args[i]));
          if (m === 'TinyGPSPlus::distanceBetween') return distanceBetween(a!, b!, c!, d!);
          if (m === 'TinyGPSPlus::courseTo') return courseTo(a!, b!, c!, d!);
          if (m === 'TinyGPSPlus::cardinal') return cardinal(a!);
          return undefined;
        }
        case 'TinyGPSPlus':
          return gpsCall(m, object, args, time);
        case 'MFRC522':
          return readerCall(m, object, args, time);
        case 'MFRC522::MIFARE_Key':
          return keyCall(m, object, args);
      }
      return undefined;
    },
    /** Whether `Wire` was begun by RTClib. */
    begun: () => begun,
    reset(): void {
      gps.clear();
      readers.clear();
      keys.clear();
      begun = false;
    },
  };
}
