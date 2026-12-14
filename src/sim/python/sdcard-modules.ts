import { SD_BLOCK } from '../sd-card-libraries';
import { SD_STATUS } from '../sd-card';
import { spiBusPins } from './display-modules';
import type { Runtime } from './interpreter';
import {
  arg,
  defineClass,
  fn,
  module,
  object,
  osError,
  pinNumber,
  type PythonBoard,
  type PythonHost,
} from './modules';
import { arity, asInt } from './operations';
import { raise, type Args, type PyClass, type PyModule, type PyObject, type Value } from './values';

/**
 * MicroPython's SD card driver and filesystem calls (#248, ADR-0107):
 * `sdcard.SDCard(spi, cs)`, `os.mount(sd, '/sd')` (or `os.VfsFat(sd)`),
 * `os.listdir`, `mkdir`, `rmdir`, `remove`, `stat`, `chdir` and `getcwd`,
 * and the `open` builtin with its file objects. Every call reaches the card
 * through the board's SD library (`src/sim/sd-card-libraries.ts`), as SD
 * commands over SPI, so a wiring mistake fails as on a real board: the
 * driver raises `OSError('no SD card')` and a card that stops answering
 * gives `OSError(5)` (EIO). Only the card holds files: the board's own flash
 * isn't simulated, so a path outside a mount point raises `OSError(2)`.
 */

export const SDCARD_MODULES = ['sdcard', 'os', 'uos'] as const;

const ERRNO = {
  ENOENT: 2,
  EIO: 5,
  EBADF: 9,
  ENODEV: 19,
  EEXIST: 17,
  EISDIR: 21,
  EINVAL: 22,
  ENOSPC: 28,
  ENOTEMPTY: 39,
} as const;

/** The errno MicroPython's FAT driver gives for a card's status (-1: no answer). */
function errnoOf(status: number): number {
  switch (status) {
    case SD_STATUS.notFound:
    case SD_STATUS.noFolder:
      return ERRNO.ENOENT;
    case SD_STATUS.isDirectory:
      return ERRNO.EISDIR;
    case SD_STATUS.exists:
      return ERRNO.EEXIST;
    case SD_STATUS.full:
      return ERRNO.ENOSPC;
    case SD_STATUS.notEmpty:
      return ERRNO.ENOTEMPTY;
    case SD_STATUS.badName:
      return ERRNO.EINVAL;
    default:
      return ERRNO.EIO;
  }
}

const fail = (status: number): never => osError(errnoOf(status), `[Errno ${errnoOf(status)}]`);

/** Text as UTF-8 bytes, one character per byte, as FAT stores it. */
const utf8 = (text: string): string => String.fromCharCode(...new TextEncoder().encode(text));
const fromUtf8 = (bytes: string): string =>
  new TextDecoder().decode(Uint8Array.from(bytes, (c) => c.charCodeAt(0)));

/** The mount table and working folder one Program's `os` and `open` share. */
interface Vfs {
  /** Mount points (`/sd`) → the `SDCard` object's number. */
  readonly mounts: Map<string, number>;
  cwd: string;
}

const VFS = new WeakMap<Runtime, Vfs>();
const vfsOf = (rt: Runtime): Vfs => {
  let v = VFS.get(rt);
  if (v === undefined) {
    v = { mounts: new Map(), cwd: '/' };
    VFS.set(rt, v);
  }
  return v;
};

/** A path made absolute and tidy: `log.txt` in `/sd` → `/sd/log.txt`. */
function absolute(vfs: Vfs, path: string): string {
  const parts: string[] = [];
  const full = path.startsWith('/') ? path : `${vfs.cwd}/${path}`;
  for (const p of full.split('/')) {
    if (p === '' || p === '.') continue;
    if (p === '..') parts.pop();
    else parts.push(p);
  }
  return `/${parts.join('/')}`;
}

/** The card a path is on and the path on it, or null outside every mount point. */
function resolve(vfs: Vfs, path: string): { card: number; rest: string; root: boolean } | null {
  const abs = absolute(vfs, path);
  for (const [point, card] of vfs.mounts) {
    if (abs === point) return { card, rest: '', root: true };
    if (abs.startsWith(`${point}/`))
      return { card, rest: abs.slice(point.length + 1), root: false };
  }
  return null;
}

const str = (v: Value | undefined, name: string): string => {
  if (typeof v === 'string') return v;
  return raise('TypeError', `${name} needs a str path`, 'pyType', { operation: name });
};

/** The `SDCard` object a value is (or a `VfsFat` round one), else a TypeError. */
function cardOf(v: Value | undefined, name: string): number {
  if (v !== null && typeof v === 'object' && v.kind === 'object') {
    if (typeof v.state.card === 'number') return v.state.card;
  }
  return raise('TypeError', `${name} needs an SDCard`, 'pyType', { operation: name });
}

export function sdcardModules(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: { next: number },
): Record<(typeof SDCARD_MODULES)[number], () => PyModule> {
  const call = (name: string, card: number, args: (number | string)[]) =>
    host.library?.(`SDCard.${name}`, card, args, rt.now());

  const sdcard = (): PyModule => {
    const SDCard = defineClass(
      'SDCard',
      (a, cls) => {
        const [sck, mosi, miso] = spiBusPins(host, rt, arg(a, 0, 'spi'), 'SDCard');
        const cs = pinNumber(arg(a, 1, 'cs'), board, 'SDCard');
        const card = objects.next++;
        const ok = call('begin', card, [cs, sck ?? -1, mosi ?? -1, miso ?? -1]);
        if (ok !== 1) return osError(ERRNO.ENODEV, 'no SD card');
        return object(cls, { card });
      },
      {
        // The block device protocol, as `os.mount` asks: 512-byte blocks.
        ioctl: (_self, a) => {
          const op = Number(asInt(arity('ioctl', a, 2)[0]!, 'ioctl'));
          if (op === 4) return BigInt(Math.floor(1_000_000 / SD_BLOCK));
          if (op === 5) return BigInt(SD_BLOCK);
          return 0n;
        },
      },
    );
    return module('sdcard', { SDCard });
  };

  const osModule = (name: string): PyModule => {
    const vfs = vfsOf(rt);
    const onCard = (path: string, op: string) => {
      const at = resolve(vfs, path);
      if (at === null) return osError(ERRNO.ENOENT, `[Errno 2] ENOENT: ${op}`);
      return at;
    };
    const status = (r: unknown) => (typeof r === 'number' ? r : -1);
    const VfsFat = defineClass(
      'VfsFat',
      (a, cls) => object(cls, { card: cardOf(arity('VfsFat', a, 1)[0], 'VfsFat') }),
      {},
    );
    const kind = (at: { card: number; rest: string; root: boolean }) =>
      at.root ? 2 : status(call('kind', at.card, [at.rest]));
    return module(name, {
      VfsFat,
      mount: fn('mount', (a) => {
        const [dev, point] = arity('mount', a, 2, 3);
        const card = cardOf(dev, 'mount');
        const p = absolute(vfs, str(point, 'mount'));
        if (p === '/' || vfs.mounts.has(p)) return osError(1, '[Errno 1] EPERM');
        vfs.mounts.set(p, card);
        return null;
      }),
      umount: fn('umount', (a) => {
        const p = absolute(vfs, str(arity('umount', a, 1)[0], 'umount'));
        if (!vfs.mounts.delete(p)) return osError(ERRNO.EINVAL, '[Errno 22] EINVAL');
        return null;
      }),
      listdir: fn('listdir', (a) => {
        const path = a.args.length > 0 ? str(a.args[0], 'listdir') : vfs.cwd;
        const abs = absolute(vfs, path);
        if (abs === '/')
          return { kind: 'list', items: [...vfs.mounts.keys()].map((p) => p.slice(1)) };
        const at = onCard(path, 'listdir');
        const names = call('list', at.card, [at.rest]);
        if (typeof names !== 'string') return fail(status(names));
        return {
          kind: 'list',
          items: names === '' ? [] : names.split('\n').map((n) => fromUtf8(n.replace(/\/$/, ''))),
        };
      }),
      mkdir: fn('mkdir', (a) => {
        const at = onCard(str(arity('mkdir', a, 1)[0], 'mkdir'), 'mkdir');
        const r = status(call('mkdir', at.card, [utf8(at.rest)]));
        return r === SD_STATUS.ok ? null : fail(r);
      }),
      rmdir: fn('rmdir', (a) => {
        const at = onCard(str(arity('rmdir', a, 1)[0], 'rmdir'), 'rmdir');
        const r = status(call('rmdir', at.card, [utf8(at.rest)]));
        return r === SD_STATUS.ok ? null : fail(r);
      }),
      remove: fn('remove', (a) => {
        const at = onCard(str(arity('remove', a, 1)[0], 'remove'), 'remove');
        const r = status(call('remove', at.card, [utf8(at.rest)]));
        return r === SD_STATUS.ok ? null : fail(r);
      }),
      stat: fn('stat', (a) => {
        const at = onCard(str(arity('stat', a, 1)[0], 'stat'), 'stat');
        const k = kind(at);
        if (k === 0) return osError(ERRNO.ENOENT, '[Errno 2] ENOENT');
        const size = k === 1 ? Math.max(0, status(call('size', at.card, [utf8(at.rest)]))) : 0;
        // (mode, ino, dev, nlink, uid, gid, size, atime, mtime, ctime)
        const mode = k === 2 ? 0x4000 : 0x8000;
        return {
          kind: 'tuple',
          items: [BigInt(mode), 0n, 0n, 0n, 0n, 0n, BigInt(size), 0n, 0n, 0n],
        };
      }),
      getcwd: fn('getcwd', () => vfs.cwd),
      chdir: fn('chdir', (a) => {
        const path = str(arity('chdir', a, 1)[0], 'chdir');
        const abs = absolute(vfs, path);
        if (abs !== '/' && kind(onCard(path, 'chdir')) !== 2)
          return osError(ERRNO.ENOENT, '[Errno 2] ENOENT');
        vfs.cwd = abs;
        return null;
      }),
      sep: '/',
    });
  };

  return {
    sdcard,
    os: () => osModule('os'),
    uos: () => osModule('uos'),
  };
}

// ---- open() and its file objects ----------------------------------------------------

interface FileState {
  readonly card: number;
  readonly path: string;
  readonly binary: boolean;
  readonly reading: boolean;
  readonly writing: boolean;
  /** A read file's bytes, from the card at open. */
  readonly data: string;
  position: number;
  /** Bytes written and not yet on the card. */
  buffer: string;
  closed: boolean;
}

/**
 * The `open` builtin (#248): a file on a mounted SD card, in `r`, `w` or `a`
 * mode, text or binary (`b`). As on the real board, what is written waits in
 * a 512-byte buffer until it fills, `flush()` or `close()` (a `with` block
 * closes it).
 */
export function sdOpenBuiltin(host: PythonHost, rt: Runtime): Value {
  const call = (name: string, card: number, args: (number | string)[]) =>
    host.library?.(`SDCard.${name}`, card, args, rt.now());
  const state = (self: PyObject) => self.state as unknown as FileState;
  const live = (self: PyObject) => {
    const f = state(self);
    if (f.closed) return osError(ERRNO.EBADF, '[Errno 9] EBADF');
    return f;
  };
  const flush = (f: FileState) => {
    if (f.buffer === '') return;
    const r = call('append', f.card, [f.path, f.buffer]);
    f.buffer = '';
    if (r !== SD_STATUS.ok) fail(typeof r === 'number' ? r : -1);
  };
  const out = (f: FileState, bytes: string) =>
    f.binary ? { kind: 'bytes' as const, data: bytes } : fromUtf8(bytes);
  const take = (f: FileState, count: number) => {
    if (!f.reading) return osError(ERRNO.EBADF, '[Errno 9] EBADF');
    const end = count < 0 ? f.data.length : Math.min(f.data.length, f.position + count);
    const bytes = f.data.slice(f.position, end);
    f.position = end;
    return bytes;
  };
  const readline = (f: FileState) => {
    if (!f.reading) return osError(ERRNO.EBADF, '[Errno 9] EBADF');
    const nl = f.data.indexOf('\n', f.position);
    return take(f, nl < 0 ? -1 : nl + 1 - f.position);
  };
  const lines = (f: FileState): Value[] => {
    const all: Value[] = [];
    while (f.position < f.data.length) all.push(out(f, readline(f)));
    return all;
  };
  const close = (self: PyObject) => {
    const f = state(self);
    if (f.closed) return null;
    f.closed = true;
    flush(f);
    return null;
  };

  const FileClass: PyClass = defineClass(
    'TextIOWrapper',
    () =>
      raise('TypeError', "can't make a file this way: use open()", 'pyType', { operation: 'open' }),
    {
      write: (self, a) => {
        const f = live(self);
        if (!f.writing) return osError(ERRNO.EBADF, '[Errno 9] EBADF');
        const v = arity('write', a, 1)[0]!;
        const bytes =
          typeof v === 'string'
            ? utf8(v)
            : v !== null && typeof v === 'object' && v.kind === 'bytes'
              ? v.data
              : raise('TypeError', 'write needs str or bytes', 'pyType', { operation: 'write' });
        f.buffer += bytes;
        if (f.buffer.length >= SD_BLOCK) flush(f);
        return BigInt(typeof v === 'string' ? v.length : bytes.length);
      },
      read: (self, a) => {
        const f = live(self);
        const n = a.args.length > 0 && a.args[0] !== null ? Number(asInt(a.args[0]!, 'read')) : -1;
        return out(f, take(f, n));
      },
      readline: (self) => out(live(self), readline(live(self))),
      readlines: (self) => ({ kind: 'list', items: lines(live(self)) }),
      flush: (self) => {
        flush(live(self));
        return null;
      },
      close: (self) => close(self),
      seek: (self, a) => {
        const f = live(self);
        f.position = Math.max(
          0,
          Math.min(f.data.length, Number(asInt(arity('seek', a, 1)[0]!, 'seek'))),
        );
        return BigInt(f.position);
      },
      tell: (self) => BigInt(live(self).position),
      __enter__: (self) => self,
      __exit__: (self) => {
        close(self);
        return false;
      },
    },
    {
      items: {
        get: () =>
          raise('TypeError', 'file objects are not subscriptable', 'pyType', { operation: '[]' }),
        length: (self) => lines({ ...state(self) }).length,
        values: (self) => lines(live(self)),
      },
      repr: (self) => `<io.TextIOWrapper ${state(self).path}>`,
    },
  );

  return fn('open', (a: Args) => {
    const [pathValue, modeValue] = arity('open', a, 1, 2);
    const path = str(pathValue, 'open');
    const mode = modeValue === undefined ? 'r' : str(a.keywords.get('mode') ?? modeValue, 'open');
    const plain = mode.replace(/[bt]/, '');
    if (!['r', 'w', 'a', 'r+', 'w+', 'a+'].includes(plain) || /[bt].*[bt]/.test(mode))
      return raise('ValueError', `invalid mode ${mode}`, 'pyValue', { name: 'open' });
    const vfs = vfsOf(rt);
    const at = resolve(vfs, path);
    if (at === null || at.root) return osError(ERRNO.ENOENT, '[Errno 2] ENOENT');
    const rest = utf8(at.rest);
    const writing = /[wa+]/.test(mode);
    if (writing) {
      const made = call('create', at.card, [rest, mode.includes('w') ? 1 : 0]);
      if (made !== SD_STATUS.ok) return fail(typeof made === 'number' ? made : -1);
    }
    const data = call('readFile', at.card, [rest]);
    if (typeof data !== 'string') return fail(typeof data === 'number' ? data : -1);
    const f: FileState = {
      card: at.card,
      path: rest,
      binary: mode.includes('b'),
      reading: mode.includes('r') || mode.includes('+'),
      writing,
      data,
      position: mode.includes('a') ? data.length : 0,
      buffer: '',
      closed: false,
    };
    return object(FileClass, f as unknown as Record<string, unknown>);
  });
}
