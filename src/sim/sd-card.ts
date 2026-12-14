import type { DigitalBlockElement, StimulusValue } from '../model';
import type { BusHub } from './bus';
import type { LogicContext, LogicModel } from './logic';

/**
 * The microSD card module's card (#248, ADR-0107). It answers SD commands in
 * SPI mode over the bus hub (ADR-0082): `CMD0` puts it in SPI mode, `CMD8`,
 * `ACMD41` and `CMD58` finish starting it, as the real `SD` library and
 * MicroPython's `sdcard.py` do. The filesystem is pretend: instead of blocks
 * of FAT, a started card takes file operations in `CMD56` (the SD general
 * command, kept for makers' own use) data blocks and does them on a FAT-like
 * filesystem of folders and files, case-insensitive as FAT is. The filesystem
 * belongs to the Run, like the pretend network (ADR-0064): it starts empty
 * and is gone at Reset, but keeps its files while the card is out or the
 * module unpowered.
 *
 * Bytes are text one character per byte (`latin1`), as the libraries send them.
 */

// ---- the pretend filesystem ----------------------------------------------------

/** How many bytes the pretend card holds in a Run (a real one holds gigabytes). */
export const SD_CARD_CAPACITY = 1_000_000;

/** What a file operation gives back first. */
export const SD_STATUS = {
  ok: 0,
  notFound: 1,
  isDirectory: 2,
  /** A folder on the path is missing, or is a file. */
  noFolder: 3,
  exists: 4,
  full: 5,
  notEmpty: 6,
  badName: 7,
} as const;
export type SdStatus = (typeof SD_STATUS)[keyof typeof SD_STATUS];

/** A file on the card, as the SD card panel lists it. */
export interface SdCardFile {
  /** Its path from the card's root, as first written (`LOGS/temp.txt`). */
  readonly path: string;
  /** Its bytes, one character per byte. */
  readonly data: string;
}

/** A path's parts, without empty ones: `/logs//a.txt` → `['logs', 'a.txt']`. */
export function pathParts(path: string): string[] {
  return path.split('/').filter((p) => p !== '' && p !== '.');
}

/** FAT names: no control characters and none of `"*:<>?\|`. */
const badName = (name: string) =>
  /["*:<>?\\|]/.test(name) || [...name].some((c) => c.charCodeAt(0) < 0x20);

/**
 * A FAT-like filesystem: folders and files by path, matched without regard to
 * case as FAT matches them, each keeping the case it was made with.
 */
export class PretendFilesystem {
  /** Files by lower-case path. */
  readonly #files = new Map<string, { path: string; data: string }>();
  /** Folders by lower-case path, the root ('') always there. */
  readonly #folders = new Map<string, string>([['', '']]);
  #used = 0;

  static key(parts: readonly string[]): string {
    return parts.join('/').toLowerCase();
  }

  get used(): number {
    return this.#used;
  }

  /** What is at a path: a file, a folder, or nothing. */
  kind(path: string): 'file' | 'folder' | null {
    const k = PretendFilesystem.key(pathParts(path));
    if (this.#folders.has(k)) return 'folder';
    if (this.#files.has(k)) return 'file';
    return null;
  }

  /** A file's bytes, or a status for why it can't be read. */
  read(path: string): string | SdStatus {
    const k = PretendFilesystem.key(pathParts(path));
    if (this.#folders.has(k)) return SD_STATUS.isDirectory;
    return this.#files.get(k)?.data ?? SD_STATUS.notFound;
  }

  /** Whether the folder that would hold `parts` is there. */
  #parentThere(parts: readonly string[]): boolean {
    return this.#folders.has(PretendFilesystem.key(parts.slice(0, -1)));
  }

  /** Makes a file if it isn't there (emptying it with `truncate`). */
  create(path: string, truncate: boolean): SdStatus {
    const parts = pathParts(path);
    if (parts.length === 0) return SD_STATUS.isDirectory;
    if (parts.some((p) => badName(p))) return SD_STATUS.badName;
    const k = PretendFilesystem.key(parts);
    if (this.#folders.has(k)) return SD_STATUS.isDirectory;
    if (!this.#parentThere(parts)) return SD_STATUS.noFolder;
    const file = this.#files.get(k);
    if (file === undefined) this.#files.set(k, { path: parts.join('/'), data: '' });
    else if (truncate) {
      this.#used -= file.data.length;
      file.data = '';
    }
    return SD_STATUS.ok;
  }

  /** Adds bytes to the end of a file (making it first if it isn't there). */
  append(path: string, data: string): SdStatus {
    const made = this.create(path, false);
    if (made !== SD_STATUS.ok) return made;
    if (this.#used + data.length > SD_CARD_CAPACITY) return SD_STATUS.full;
    const file = this.#files.get(PretendFilesystem.key(pathParts(path)))!;
    file.data += data;
    this.#used += data.length;
    return SD_STATUS.ok;
  }

  remove(path: string): SdStatus {
    const k = PretendFilesystem.key(pathParts(path));
    if (this.#folders.has(k)) return SD_STATUS.isDirectory;
    const file = this.#files.get(k);
    if (file === undefined) return SD_STATUS.notFound;
    this.#used -= file.data.length;
    this.#files.delete(k);
    return SD_STATUS.ok;
  }

  /** Makes a folder and any folders on the way to it, as the Arduino `SD.mkdir` does. */
  mkdir(path: string, parents: boolean): SdStatus {
    const parts = pathParts(path);
    if (parts.length === 0) return SD_STATUS.exists;
    if (parts.some((p) => badName(p))) return SD_STATUS.badName;
    if (this.#folders.has(PretendFilesystem.key(parts))) return SD_STATUS.exists;
    if (!parents && !this.#parentThere(parts)) return SD_STATUS.noFolder;
    for (let i = 1; i <= parts.length; i++) {
      const k = PretendFilesystem.key(parts.slice(0, i));
      if (this.#files.has(k)) return SD_STATUS.noFolder;
      if (!this.#folders.has(k)) this.#folders.set(k, parts.slice(0, i).join('/'));
    }
    return SD_STATUS.ok;
  }

  rmdir(path: string): SdStatus {
    const k = PretendFilesystem.key(pathParts(path));
    if (k === '') return SD_STATUS.notEmpty;
    if (this.#files.has(k)) return SD_STATUS.noFolder;
    if (!this.#folders.has(k)) return SD_STATUS.notFound;
    const inside = this.list(path);
    if (typeof inside !== 'number' && inside.length > 0) return SD_STATUS.notEmpty;
    this.#folders.delete(k);
    return SD_STATUS.ok;
  }

  /** The names in a folder, folders first with a trailing `/`, each group in order. */
  list(path: string): string[] | SdStatus {
    const k = PretendFilesystem.key(pathParts(path));
    if (this.#files.has(k)) return SD_STATUS.noFolder;
    if (!this.#folders.has(k)) return SD_STATUS.notFound;
    const inside = (key: string) =>
      k === ''
        ? !key.includes('/') && key !== ''
        : key.startsWith(`${k}/`) && !key.slice(k.length + 1).includes('/');
    const last = (p: string) => p.slice(p.lastIndexOf('/') + 1);
    const folders = [...this.#folders].filter(([key]) => inside(key)).map(([, p]) => `${last(p)}/`);
    const files = [...this.#files].filter(([key]) => inside(key)).map(([, f]) => last(f.path));
    return [...folders.sort(), ...files.sort()];
  }

  /** Every file, by path, for the SD card panel. */
  files(): SdCardFile[] {
    return [...this.#files.values()]
      .map((f) => ({ path: f.path, data: f.data }))
      .sort((a, b) => a.path.localeCompare(b.path));
  }

  /** Every folder but the root, by path. */
  folders(): string[] {
    return [...this.#folders.values()].filter((p) => p !== '').sort();
  }
}

// ---- the SD commands in SPI mode ------------------------------------------------

/** The SD commands the card answers (`CMDn`; `ACMD41` is `CMD55` then `CMD41`). */
export const SD_CMD = {
  goIdle: 0,
  sendIfCond: 8,
  sendStatus: 13,
  appSendOpCond: 41,
  appCmd: 55,
  genCmd: 56,
  readOcr: 58,
  crcOnOff: 59,
} as const;

/** R1 bits: in the idle (starting) state, and an illegal command. */
export const R1_IDLE = 0x01;
export const R1_ILLEGAL = 0x04;
/** The token before a data block, and the data response for one accepted. */
export const DATA_TOKEN = 0xfe;
export const DATA_ACCEPTED = 0x05;

/** The file operations a `CMD56` write block carries (ADR-0107). */
export const SD_OP = {
  exists: 1,
  size: 2,
  read: 3,
  create: 4,
  append: 5,
  remove: 6,
  mkdir: 7,
  rmdir: 8,
  list: 9,
} as const;

/** A command frame: the command, its 32-bit argument and a CRC byte (only CMD0's and CMD8's are checked by cards). */
export function commandFrame(cmd: number, arg = 0): number[] {
  const crc = cmd === SD_CMD.goIdle ? 0x95 : cmd === SD_CMD.sendIfCond ? 0x87 : 0x01;
  return [
    0x40 | cmd,
    (arg >>> 24) & 0xff,
    (arg >>> 16) & 0xff,
    (arg >>> 8) & 0xff,
    arg & 0xff,
    crc,
  ];
}

const u32 = (n: number) => [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
const bytesOf = (text: string) => Array.from(text, (c) => c.charCodeAt(0) & 0xff);
const textOf = (bytes: readonly number[]) => String.fromCharCode(...bytes);

/** A file operation's payload: the path, a zero, then its numbers and data. */
export function opPayload(path: string, numbers: readonly number[] = [], data = ''): number[] {
  return [...bytesOf(path), 0, ...numbers.flatMap(u32), ...bytesOf(data)];
}

/** The card's state between commands. */
type CardState = 'absent' | 'waiting' | 'starting' | 'ready';

/**
 * The card's side of the bus: SD commands in, replies out, one transaction
 * at a time. Exported for tests; `sdCard` puts it on the bus.
 */
export class SdCardController {
  readonly fs = new PretendFilesystem();
  #state: CardState = 'waiting';
  #appCmd = false;
  /** What the last file operation gave back: status, length (2 bytes), then its bytes. */
  #result: number[] = [SD_STATUS.ok, 0, 0];
  /** Bumped by every change to the filesystem, so the panel is sent the new files. */
  changes = 0;

  get state(): CardState {
    return this.#state;
  }

  /** The card is taken out, or loses power: it must be started again. */
  absent(): void {
    this.#state = 'absent';
    this.#appCmd = false;
  }

  /** The card is in and powered: it waits for `CMD0`. */
  present(): void {
    if (this.#state === 'absent') this.#state = 'waiting';
  }

  /** One transaction's bytes in, the card's reply out (0xFF where it says nothing). */
  transfer(bytes: ArrayLike<number>): number[] {
    const out = Array.from({ length: bytes.length }, () => 0xff);
    if (this.#state === 'absent') return out;
    let i = 0;
    while (i < bytes.length) {
      const b = bytes[i]! & 0xff;
      if ((b & 0xc0) !== 0x40 || i + 6 > bytes.length) {
        i++;
        continue;
      }
      const cmd = b & 0x3f;
      const arg =
        (((bytes[i + 1]! & 0xff) << 24) |
          ((bytes[i + 2]! & 0xff) << 16) |
          ((bytes[i + 3]! & 0xff) << 8) |
          (bytes[i + 4]! & 0xff)) >>>
        0;
      i += 6;
      // The reply comes one byte after the frame (N_CR = 1).
      const at = i + 1;
      i = this.#command(cmd, arg, bytes, at, out);
    }
    return out;
  }

  /** Puts `reply` into `out` from `at`; the index to carry on parsing from. */
  #reply(out: number[], at: number, reply: readonly number[]): number {
    reply.forEach((r, k) => {
      if (at + k < out.length) out[at + k] = r;
    });
    return at + reply.length;
  }

  #command(cmd: number, arg: number, bytes: ArrayLike<number>, at: number, out: number[]): number {
    // Before CMD0 a card is in SD mode and says nothing on MISO.
    if (this.#state === 'waiting' && cmd !== SD_CMD.goIdle) return at;
    const app = this.#appCmd;
    this.#appCmd = false;
    const r1 = () => (this.#state === 'ready' ? 0 : R1_IDLE);
    switch (cmd) {
      case SD_CMD.goIdle:
        this.#state = 'starting';
        return this.#reply(out, at, [R1_IDLE]);
      case SD_CMD.sendIfCond:
        // R7: the voltage range accepted and the check pattern echoed.
        return this.#reply(out, at, [r1(), 0, 0, (arg >>> 8) & 0x0f, arg & 0xff]);
      case SD_CMD.appCmd:
        this.#appCmd = true;
        return this.#reply(out, at, [r1()]);
      case SD_CMD.appSendOpCond:
        if (!app) return this.#reply(out, at, [r1() | R1_ILLEGAL]);
        this.#state = 'ready';
        return this.#reply(out, at, [0]);
      case SD_CMD.readOcr:
        // R3: powered up, high capacity (SDHC), 2.7–3.6 V.
        return this.#reply(out, at, [r1(), 0xc0, 0xff, 0x80, 0x00]);
      case SD_CMD.crcOnOff:
        return this.#reply(out, at, [r1()]);
      case SD_CMD.sendStatus:
        return this.#reply(out, at, [r1(), 0]);
      case SD_CMD.genCmd:
        if (this.#state !== 'ready') return this.#reply(out, at, [r1() | R1_ILLEGAL]);
        return (arg & 1) === 0 ? this.#genWrite(bytes, at, out) : this.#genRead(arg >>> 1, at, out);
      default:
        return this.#reply(out, at, [r1() | R1_ILLEGAL]);
    }
  }

  /** `CMD56` write: R1, then the host's data block (token, op, length, payload); the data response follows it. */
  #genWrite(bytes: ArrayLike<number>, at: number, out: number[]): number {
    this.#reply(out, at, [0]);
    let i = at + 1;
    while (i < bytes.length && (bytes[i]! & 0xff) !== DATA_TOKEN) i++;
    if (i + 3 >= bytes.length) return bytes.length;
    const op = bytes[i + 1]! & 0xff;
    const length = ((bytes[i + 2]! & 0xff) << 8) | (bytes[i + 3]! & 0xff);
    const start = i + 4;
    const end = Math.min(bytes.length, start + length);
    const payload = Array.from({ length: end - start }, (_, k) => bytes[start + k]! & 0xff);
    this.#result = this.#operate(op, payload);
    return this.#reply(out, end, [DATA_ACCEPTED]);
  }

  /** `CMD56` read: R1, then the data token and the last operation's result from `offset`. */
  #genRead(offset: number, at: number, out: number[]): number {
    const data = this.#result.slice(offset);
    return this.#reply(out, at, [0, DATA_TOKEN, ...data]);
  }

  /** Does one file operation: status, length and the bytes it gives back. */
  #operate(op: number, payload: readonly number[]): number[] {
    const zero = payload.indexOf(0);
    const path = textOf(zero < 0 ? payload : payload.slice(0, zero));
    const rest = zero < 0 ? [] : payload.slice(zero + 1);
    const n = (k: number) =>
      (((rest[k * 4] ?? 0) << 24) |
        ((rest[k * 4 + 1] ?? 0) << 16) |
        ((rest[k * 4 + 2] ?? 0) << 8) |
        (rest[k * 4 + 3] ?? 0)) >>>
      0;
    const done = (status: SdStatus, data: readonly number[] = []) => {
      const d = data.slice(0, 0xffff);
      return [status, (d.length >> 8) & 0xff, d.length & 0xff, ...d];
    };
    const changed = (status: SdStatus) => {
      if (status === SD_STATUS.ok) this.changes++;
      return done(status);
    };
    const fs = this.fs;
    switch (op) {
      case SD_OP.exists: {
        const kind = fs.kind(path);
        return kind === null
          ? done(SD_STATUS.notFound)
          : done(SD_STATUS.ok, [kind === 'file' ? 1 : 2]);
      }
      case SD_OP.size: {
        const data = fs.read(path);
        return typeof data === 'number' ? done(data) : done(SD_STATUS.ok, u32(data.length));
      }
      case SD_OP.read: {
        const data = fs.read(path);
        if (typeof data === 'number') return done(data);
        const from = n(0);
        return done(SD_STATUS.ok, bytesOf(data.slice(from, from + n(1))));
      }
      case SD_OP.create:
        return changed(fs.create(path, (n(0) & 1) === 1));
      case SD_OP.append:
        return changed(fs.append(path, textOf(rest)));
      case SD_OP.remove:
        return changed(fs.remove(path));
      case SD_OP.mkdir:
        return changed(fs.mkdir(path, (n(0) & 1) === 1));
      case SD_OP.rmdir:
        return changed(fs.rmdir(path));
      case SD_OP.list: {
        const names = fs.list(path);
        return typeof names === 'number'
          ? done(names)
          : done(SD_STATUS.ok, bytesOf(names.join('\n')));
      }
      default:
        return done(SD_STATUS.badName);
    }
  }
}

// ---- the logic model ------------------------------------------------------------

/** How often the card's files go to the page at most (per simulated second). */
const SENDS_PER_SECOND = 4;

const inserted = (stimuli: Readonly<Record<string, StimulusValue>>) =>
  stimuli.cardInserted !== false && stimuli.cardInserted !== 0;

/**
 * The microSD card module on the bus (#248): its card answers while it is in
 * its socket and the module's regulator has enough supply (`minSupply`) to
 * give it 3.3 V. Its files go to the page (`sdCard` messages) for the SD card
 * panel, a few times a second at most while they change.
 */
export function sdCard(
  params: Readonly<Record<string, number>>,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const card = new SdCardController();
  const minSupply = params.minSupply ?? 4.5;
  let stimuli: Readonly<Record<string, StimulusValue>> = element?.stimuli ?? {};
  let lowSupply = false;
  let sent = -1;
  let sentInserted: boolean | null = null;
  let nextSend = 0;
  let waking = false;

  const supply = () => (element && bus ? bus.voltage(element.vcc) - bus.voltage(element.gnd) : 0);
  /** Whether the card can answer now: in its socket, and the regulator in regulation. */
  const live = () => {
    if (!inserted(stimuli)) return false;
    const ok = supply() >= minSupply;
    if (!ok) lowSupply = true;
    return ok;
  };

  const net = (input: string) => element?.inputs[input]?.node;
  const sck = net('sck');
  const mosi = net('mosi');
  const miso = net('miso');
  const cs = net('cs');
  if (element && bus && sck !== undefined && mosi !== undefined) {
    bus.addSpiDevice({
      block: element.id,
      component: element.component ?? element.id,
      sck,
      mosi,
      ...(miso !== undefined && { miso }),
      ...(cs !== undefined && { cs }),
      gnd: element.gnd,
      // SD cards take SPI mode 0 (and mode 3, which samples on the same edge).
      modes: [0, 3],
      transfer(bytes) {
        if (!live()) {
          card.absent();
          return Array.from({ length: bytes.length }, () => 0xff);
        }
        card.present();
        return card.transfer(bytes);
      },
    });
  }

  const send = (ctx: LogicContext) => {
    const now = inserted(stimuli);
    if (card.changes === sent && now === sentInserted) return;
    if (ctx.time + 1e-12 < nextSend) {
      if (!waking) {
        waking = true;
        ctx.wake(nextSend, 'sdSend');
      }
      return;
    }
    sent = card.changes;
    sentInserted = now;
    nextSend = ctx.time + 1 / SENDS_PER_SECOND;
    ctx.message({
      type: 'sdCard',
      inserted: now,
      files: card.fs.files(),
      folders: card.fs.folders(),
    });
  };

  return {
    update(ctx, cause) {
      stimuli = ctx.stimuli;
      if (cause.type === 'wake' && cause.tag === 'sdSend') waking = false;
      // Taken out or unpowered, the card forgets it was started; its files stay.
      if (!inserted(stimuli) || ctx.supply < 1) card.absent();
      send(ctx);
    },
    report() {
      return {
        inserted: inserted(stimuli),
        ready: card.state === 'ready',
        sdLowSupply: lowSupply,
        files: card.fs.files().length,
      };
    },
  };
}
