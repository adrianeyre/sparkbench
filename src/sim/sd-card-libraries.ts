import type { SpiSettings } from './bus';
import type { BoardHost, SpiPins } from './board-libraries';
import type { HostArg } from './mcu';
import { FILE_READ, SD_MODES } from './mcu/sd-card-classes';
import {
  DATA_ACCEPTED,
  DATA_TOKEN,
  R1_IDLE,
  SD_CMD,
  SD_OP,
  SD_STATUS,
  commandFrame,
  opPayload,
} from './sd-card';

/**
 * The board's side of the SD card libraries (#248, ADR-0107): Arduino's `SD`
 * and `File` in C, and MicroPython's `sdcard.SDCard` with `os.mount` and
 * `open` (`src/sim/python/sdcard-modules.ts`), which call it through the
 * board's host. Every call is SD commands in SPI transactions with chip
 * select held LOW (ADR-0082), so a wiring mistake loses them, and a missing
 * card, a card taken out or a module on too low a supply never answers.
 *
 * As in the real library, what a Program writes to a `File` waits in a
 * 512-byte buffer until the buffer fills, `flush()` or `close()`: a file
 * never closed loses its last bytes.
 */

/** What the libraries need from the board. */
export interface SdHost {
  readonly host: BoardHost;
  /** One SPI transaction (chip select is the caller's). */
  spiTransfer(
    bytes: ArrayLike<number>,
    time: number,
    settings: SpiSettings,
    pins?: SpiPins,
  ): number[];
  /** A hardware SPI port's Pins. */
  spiPins(port: number): SpiPins | undefined;
}

/** The SD library starts the card slowly, then speeds up (Hz). */
const INIT_SETTINGS: SpiSettings = { mode: 0, msbFirst: true, clock: 250_000 };
const RUN_SETTINGS: SpiSettings = { mode: 0, msbFirst: true, clock: 4_000_000 };
/** A block: the write buffer, and how much one read brings back. */
export const SD_BLOCK = 512;
/** How many times `begin` asks the card to start (`ACMD41`) before giving up. */
const START_TRIES = 8;

interface CardLink {
  readonly cs: string;
  readonly pins: SpiPins;
  ready: boolean;
}

interface OpenFile {
  readonly path: string;
  readonly mode: number;
  readonly folder: boolean;
  /** A read file's bytes, brought from the card at open. */
  data: string;
  position: number;
  /** Bytes written and not yet on the card. */
  buffer: string;
  /** Size on the card when opened, plus what has gone to it since. */
  size: number;
  writeError: boolean;
  /** A folder's names, for `openNextFile`. */
  names: string[];
  next: number;
  /** The card it is on (the `SD` object's number). */
  readonly card: number;
}

export interface OpResult {
  /** An `SD_STATUS`, or -1 when the card didn't answer. */
  readonly status: number;
  readonly data: string;
}

/** A call's result: a number, a String's text, or undefined for a call that isn't here. */
type Result = number | string | undefined;

const NO_ANSWER: OpResult = { status: -1, data: '' };
const num = (a: HostArg | undefined, fallback = 0): number =>
  typeof a === 'number' ? a : fallback;
const str = (a: HostArg | undefined): string => (typeof a === 'string' ? a : '');
const u32 = (s: string, at = 0) =>
  ((s.charCodeAt(at) << 24) |
    (s.charCodeAt(at + 1) << 16) |
    (s.charCodeAt(at + 2) << 8) |
    s.charCodeAt(at + 3)) >>>
  0;

export function sdCardLibraries(sd: SdHost) {
  const { host } = sd;
  const cards = new Map<number, CardLink>();
  const files = new Map<number, OpenFile>();

  /** One transaction with CS held LOW: the bytes after the command frame. */
  const transaction = (
    link: CardLink,
    bytes: readonly number[],
    time: number,
    settings = RUN_SETTINGS,
  ): number[] => {
    host.drivePin?.(link.cs, false, time);
    const reply = sd.spiTransfer(bytes, time, settings, link.pins);
    host.drivePin?.(link.cs, true, time);
    return reply;
  };

  /** A command and room for its reply: the R1 byte (or 0xFF) and the bytes after it. */
  const command = (
    link: CardLink,
    cmd: number,
    arg: number,
    time: number,
    extra = 4,
    settings = RUN_SETTINGS,
  ): number[] => {
    const reply = transaction(
      link,
      [...commandFrame(cmd, arg), ...Array<number>(8 + extra).fill(0xff)],
      time,
      settings,
    );
    // The R1 byte is the first after the frame with its top bit clear.
    const at = reply.findIndex((b, i) => i >= 6 && (b & 0x80) === 0);
    return at < 0 ? [0xff] : reply.slice(at);
  };

  /** Starts the card in SPI mode, as `SD.begin` and `sdcard.SDCard` do. */
  const start = (link: CardLink, time: number): boolean => {
    link.ready = false;
    // 80 clocks with CS HIGH, so the card sees power-up clocks.
    host.drivePin?.(link.cs, true, time);
    sd.spiTransfer(Array<number>(10).fill(0xff), time, INIT_SETTINGS, link.pins);
    if (command(link, SD_CMD.goIdle, 0, time, 0, INIT_SETTINGS)[0] !== R1_IDLE) return false;
    const r7 = command(link, SD_CMD.sendIfCond, 0x1aa, time, 4, INIT_SETTINGS);
    if ((r7[0]! & 0x80) !== 0 || r7[4] !== 0xaa) return false;
    for (let i = 0; i < START_TRIES; i++) {
      command(link, SD_CMD.appCmd, 0, time, 0, INIT_SETTINGS);
      const r1 = command(link, SD_CMD.appSendOpCond, 0x4000_0000, time, 0, INIT_SETTINGS)[0];
      if (r1 === 0) {
        command(link, SD_CMD.readOcr, 0, time, 4, INIT_SETTINGS);
        link.ready = true;
        return true;
      }
      if (r1 !== R1_IDLE) return false;
    }
    return false;
  };

  /**
   * One file operation (`CMD56`): the op's data block, then its result read
   * back, first its status and length, then its bytes.
   */
  const operate = (
    link: CardLink,
    op: number,
    path: string,
    numbers: readonly number[],
    data: string,
    time: number,
  ): OpResult => {
    if (!link.ready) return NO_ANSWER;
    const payload = opPayload(path, numbers, data);
    const write = transaction(
      link,
      [
        ...commandFrame(SD_CMD.genCmd, 0),
        0xff,
        0xff,
        DATA_TOKEN,
        op,
        (payload.length >> 8) & 0xff,
        payload.length & 0xff,
        ...payload,
        0xff,
        0xff,
      ],
      time,
    );
    if (write[7] !== 0 || write[write.length - 2] !== DATA_ACCEPTED) {
      link.ready = false;
      return NO_ANSWER;
    }
    const read = (offset: number, count: number): number[] | null => {
      const r = transaction(
        link,
        [...commandFrame(SD_CMD.genCmd, (offset << 1) | 1), ...Array<number>(3 + count).fill(0xff)],
        time,
      );
      if (r[7] !== 0 || r[8] !== DATA_TOKEN) return null;
      return r.slice(9, 9 + count);
    };
    const head = read(0, 3);
    if (head === null) {
      link.ready = false;
      return NO_ANSWER;
    }
    const length = (head[1]! << 8) | head[2]!;
    const body = length > 0 ? read(3, length) : [];
    if (body === null) {
      link.ready = false;
      return NO_ANSWER;
    }
    return { status: head[0]!, data: String.fromCharCode(...body) };
  };

  // ---- the high-level calls both languages use -------------------------------------

  const link = (card: number): CardLink | null => cards.get(card) ?? null;

  /** `begin` on a CS Pin (by number) and a port's Pins, or Pins by number for MicroPython. */
  const begin = (card: number, cs: number, time: number, pins?: SpiPins): boolean => {
    const csPin = host.pinOf(cs);
    const busPins = pins ?? sd.spiPins(0);
    if (csPin === undefined || busPins === undefined) return false;
    host.drivePin?.(busPins.sck, false, time);
    host.drivePin?.(busPins.mosi, false, time);
    const l: CardLink = { cs: csPin, pins: busPins, ready: false };
    cards.set(card, l);
    return start(l, time);
  };

  const op = (
    card: number,
    code: number,
    path: string,
    time: number,
    numbers: number[] = [],
    data = '',
  ) => {
    const l = link(card);
    return l ? operate(l, code, path, numbers, data, time) : NO_ANSWER;
  };

  /** A whole file's bytes, block by block, or the status that stopped it. */
  const readFile = (card: number, path: string, time: number): string | number => {
    const size = op(card, SD_OP.size, path, time);
    if (size.status !== SD_STATUS.ok) return size.status;
    const total = u32(size.data);
    let data = '';
    while (data.length < total) {
      const got = op(card, SD_OP.read, path, time, [data.length, SD_BLOCK]);
      if (got.status !== SD_STATUS.ok || got.data === '') return got.status === 0 ? -1 : got.status;
      data += got.data;
    }
    return data;
  };

  /** Adds bytes to a file, block by block: the status. */
  const appendFile = (card: number, path: string, data: string, time: number): number => {
    for (let i = 0; i < data.length; i += SD_BLOCK) {
      const r = op(card, SD_OP.append, path, time, [], data.slice(i, i + SD_BLOCK));
      if (r.status !== SD_STATUS.ok) return r.status;
    }
    return SD_STATUS.ok;
  };

  /** The names in a folder (folders end in `/`), or the status. */
  const list = (card: number, path: string, time: number): string[] | number => {
    const r = op(card, SD_OP.list, path, time);
    if (r.status !== SD_STATUS.ok) return r.status;
    return r.data === '' ? [] : r.data.split('\n');
  };

  /** 1 a file, 2 a folder, 0 nothing (or no card). */
  const kind = (card: number, path: string, time: number): number => {
    const r = op(card, SD_OP.exists, path, time);
    return r.status === SD_STATUS.ok ? r.data.charCodeAt(0) : 0;
  };

  // ---- C: SD and File ---------------------------------------------------------------

  const flush = (f: OpenFile, time: number) => {
    if (f.buffer === '') return;
    const status = appendFile(f.card, f.path, f.buffer, time);
    if (status !== SD_STATUS.ok) f.writeError = true;
    f.buffer = '';
  };

  const write = (f: OpenFile | undefined, text: string, time: number): number => {
    if (!f || f.folder || (f.mode & SD_MODES.O_WRITE) === 0) return 0;
    f.buffer += text;
    f.size += text.length;
    f.position = f.size;
    if (f.buffer.length >= SD_BLOCK) flush(f, time);
    return f.writeError ? 0 : text.length;
  };

  /** `SD.open(path, mode)` into the `File` numbered `target`: whether it opened. */
  const open = (card: number, path: string, mode: number, target: number, time: number) => {
    files.delete(target);
    const l = link(card);
    if (!l?.ready) return false;
    const k = kind(card, path, time);
    if (!l.ready) return false;
    const writing = (mode & SD_MODES.O_WRITE) !== 0;
    if (k === 2) {
      if (writing) return false;
      const names = list(card, path, time);
      files.set(target, {
        path,
        mode,
        folder: true,
        data: '',
        position: 0,
        buffer: '',
        size: 0,
        writeError: false,
        names: typeof names === 'number' ? [] : names,
        next: 0,
        card,
      });
      return true;
    }
    if (k === 0 && !(writing && (mode & SD_MODES.O_CREAT) !== 0)) return false;
    if (writing) {
      const made = op(card, SD_OP.create, path, time, [(mode & SD_MODES.O_TRUNC) !== 0 ? 1 : 0]);
      if (made.status !== SD_STATUS.ok) return false;
    }
    const data = readFile(card, path, time);
    if (typeof data === 'number') return false;
    files.set(target, {
      path,
      mode,
      folder: false,
      data,
      // FILE_WRITE starts at the end, to add to the file.
      position: writing ? data.length : 0,
      buffer: '',
      size: data.length,
      writeError: false,
      names: [],
      next: 0,
      card,
    });
    return true;
  };

  /** Reads one byte from a file opened to read, or -1. */
  const readByte = (f: OpenFile | undefined, move: boolean): number => {
    if (!f || f.folder || (f.mode & FILE_READ) === 0 || f.position >= f.data.length) return -1;
    const b = f.data.charCodeAt(f.position) & 0xff;
    if (move) f.position++;
    return b;
  };

  const sdCall = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    switch (m) {
      case 'begin': {
        const fallback = host.profile.spi?.[0]?.cs;
        const cs =
          args.length > 0
            ? num(args[0])
            : fallback !== undefined
              ? Number(/\d+/.exec(fallback)?.[0] ?? 10)
              : 10;
        return begin(object, cs, time) ? 1 : 0;
      }
      case 'end':
        cards.delete(object);
        return 0;
      case 'open':
        // `SD.open(path)` reads; the last argument is the File it opens into.
        if (args.length === 3)
          return open(object, str(args[0]), num(args[1]), num(args[2]), time) ? 1 : 0;
        if (args.length === 2 && typeof args[1] === 'number')
          return open(object, str(args[0]), FILE_READ, args[1], time) ? 1 : 0;
        return 0;
      case 'exists':
        return kind(object, str(args[0]), time) !== 0 ? 1 : 0;
      case 'remove':
        return op(object, SD_OP.remove, str(args[0]), time).status === SD_STATUS.ok ? 1 : 0;
      case 'mkdir':
        return op(object, SD_OP.mkdir, str(args[0]), time, [1]).status === SD_STATUS.ok ? 1 : 0;
      case 'rmdir':
        return op(object, SD_OP.rmdir, str(args[0]), time).status === SD_STATUS.ok ? 1 : 0;
    }
    return undefined;
  };

  /** Reads text up to (not including) `stop`, or to the end. */
  const readUntil = (f: OpenFile | undefined, stop: number | null): string => {
    let out = '';
    for (;;) {
      const b = readByte(f, true);
      if (b < 0 || b === stop) return out;
      out += String.fromCharCode(b);
    }
  };

  /** Skips to a number and reads it, as Stream's `parseInt` and `parseFloat` do. */
  const parseNumber = (f: OpenFile | undefined, float: boolean): number => {
    let text = '';
    for (;;) {
      const b = readByte(f, false);
      if (b < 0) break;
      const c = String.fromCharCode(b);
      const digit = /[0-9]/.test(c) || (c === '-' && text === '') || (float && c === '.');
      if (digit) text += c;
      else if (text !== '' && text !== '-') break;
      readByte(f, true);
    }
    const v = float ? Number.parseFloat(text) : Number.parseInt(text, 10);
    return Number.isFinite(v) ? v : 0;
  };

  const fileCall = (m: string, object: number, args: readonly HostArg[], time: number): Result => {
    const f = files.get(object);
    switch (m) {
      case 'bool':
        return f !== undefined ? 1 : 0;
      case 'write':
        return write(f, String.fromCharCode(num(args[0]) & 0xff), time);
      case 'read':
        return readByte(f, true);
      case 'peek':
        return readByte(f, false);
      case 'available':
        return f && !f.folder && (f.mode & FILE_READ) !== 0
          ? Math.max(0, f.data.length - f.position)
          : 0;
      case 'flush':
        if (f) flush(f, time);
        return 0;
      case 'close':
        if (f) flush(f, time);
        files.delete(object);
        return 0;
      case 'size':
        return f?.size ?? 0;
      case 'position':
        return f?.position ?? 0;
      case 'seek': {
        const to = num(args[0]);
        if (!f || to < 0 || to > f.size) return 0;
        f.position = to;
        return 1;
      }
      case 'name':
        return f ? f.path.slice(f.path.lastIndexOf('/') + 1) : '';
      case 'isDirectory':
        return f?.folder ? 1 : 0;
      case 'readString':
        return readUntil(f, null);
      case 'readStringUntil':
        return readUntil(f, num(args[0]) & 0xff);
      case 'parseInt':
        return Math.trunc(parseNumber(f, false));
      case 'parseFloat':
        return parseNumber(f, true);
      case 'rewindDirectory':
        if (f) f.next = 0;
        return 0;
      case 'openNextFile': {
        // The next name in this folder, opened to read into the File numbered by the last argument.
        const target = num(args[args.length - 1]);
        files.delete(target);
        if (!f?.folder) return 0;
        while (f.next < f.names.length) {
          const name = f.names[f.next++]!.replace(/\/$/, '');
          const path = `${f.path.replace(/\/$/, '')}/${name}`;
          if (open(f.card, path, FILE_READ, target, time)) return 1;
        }
        return 0;
      }
    }
    return undefined;
  };

  return {
    /** A library call on `SDClass` or `File`, or undefined if it isn't one of theirs. */
    call(cls: string, m: string, object: number, args: readonly HostArg[], time: number): Result {
      if (cls === 'SDClass') return sdCall(m, object, args, time);
      if (cls === 'File') return fileCall(m, object, args, time);
      if (cls === 'SDCard') return pyCall(m, object, args, time);
      return undefined;
    },
    /** `file.print(…)`: true if `object` is a File. */
    print(object: number, text: string, time: number): boolean {
      const f = files.get(object);
      if (f === undefined) return false;
      write(f, text, time);
      return true;
    },
    reset(): void {
      cards.clear();
      files.clear();
    },
  };

  // ---- MicroPython: sdcard.SDCard, os and open -------------------------------------

  /**
   * MicroPython's calls, by the `SDCard` object's number: `begin(cs, sck,
   * mosi, miso)` (Pin numbers), then whole-file and folder calls, which give
   * a status number when they fail (an `SD_STATUS`, or -1 for no answer).
   */
  function pyCall(m: string, object: number, args: readonly HostArg[], time: number): Result {
    const path = str(args[0]);
    switch (m) {
      case 'begin': {
        const pin = (i: number) => (num(args[i], -1) >= 0 ? host.pinOf(num(args[i])) : undefined);
        const sck = pin(1);
        const mosi = pin(2);
        const miso = pin(3);
        if (sck === undefined || mosi === undefined) return 0;
        return begin(object, num(args[0]), time, { sck, mosi, ...(miso !== undefined && { miso }) })
          ? 1
          : 0;
      }
      case 'readFile':
        return readFile(object, path, time);
      case 'create':
        return op(object, SD_OP.create, path, time, [num(args[1])]).status;
      case 'append':
        return appendFile(object, path, str(args[1]), time);
      case 'list': {
        // The names one a line, or the status.
        const names = list(object, path, time);
        return typeof names === 'number' ? names : names.join('\n');
      }
      case 'kind':
        return kind(object, path, time);
      case 'size': {
        const r = op(object, SD_OP.size, path, time);
        return r.status === SD_STATUS.ok ? u32(r.data) : -1;
      }
      case 'remove':
        return op(object, SD_OP.remove, path, time).status;
      case 'mkdir':
        return op(object, SD_OP.mkdir, path, time, [0]).status;
      case 'rmdir':
        return op(object, SD_OP.rmdir, path, time).status;
    }
    return undefined;
  }
}

export type SdCardLibraries = ReturnType<typeof sdCardLibraries>;
