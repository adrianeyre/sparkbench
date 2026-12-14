import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { ValueType } from './types';

/**
 * The Arduino `SD` library's header and classes (#248, ADR-0107): the `SD`
 * object (`SDClass`) and `File`, with the real library's names and modes.
 * `SD.open` gives a `File` (`File f = SD.open("log.txt", FILE_WRITE);`, see
 * `MethodSignature.gives`), and a `File` reads as true while it is open
 * (`if (f)`, `LibraryClass.truthy`). The board side is
 * `src/sim/sd-card-libraries.ts`.
 */

const sig = (
  args: readonly ArgType[],
  returns: ValueType = 'void',
  min?: number,
): MethodSignature => (min === undefined ? { args, returns } : { args, returns, min });

const int = (value: number) => ({ value, type: 'int' as const });

/** The open modes, as the real library's `O_*` flags: FILE_WRITE reads, writes, creates and appends. */
export const SD_MODES = {
  O_READ: 0x01,
  O_WRITE: 0x02,
  O_APPEND: 0x04,
  O_CREAT: 0x10,
  O_TRUNC: 0x40,
} as const;
export const FILE_READ = SD_MODES.O_READ;
export const FILE_WRITE = SD_MODES.O_READ | SD_MODES.O_WRITE | SD_MODES.O_CREAT | SD_MODES.O_APPEND;

export const SD_CARD_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  SD: {
    includes: ['SPI'],
    objects: { SD: 'SDClass' },
    constants: {
      FILE_READ: int(FILE_READ),
      FILE_WRITE: int(FILE_WRITE),
      // The ESP32 core's name for opening to add to the end.
      FILE_APPEND: int(FILE_WRITE),
      ...Object.fromEntries(Object.entries(SD_MODES).map(([k, v]) => [k, int(v)])),
    },
  },
};

export const SD_CARD_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /** The card (`SD`): `begin(csPin)`, then files and folders by path. */
  SDClass: {
    header: 'SD',
    methods: {
      begin: sig(['int'], 'bool', 0),
      end: sig([]),
      open: { args: ['String', 'int'], returns: 'void', min: 1, gives: 'File' },
      exists: sig(['String'], 'bool'),
      remove: sig(['String'], 'bool'),
      mkdir: sig(['String'], 'bool'),
      rmdir: sig(['String'], 'bool'),
    },
  },
  /** An open file or folder on the card, from `SD.open`. */
  File: {
    header: 'SD',
    prints: true,
    truthy: true,
    methods: {
      write: sig(['int'], 'int'),
      read: sig([], 'int'),
      peek: sig([], 'int'),
      available: sig([], 'int'),
      flush: sig([]),
      close: sig([]),
      size: sig([], 'ulong'),
      position: sig([], 'ulong'),
      seek: sig(['ulong'], 'bool'),
      name: sig([], 'String'),
      isDirectory: sig([], 'bool'),
      readString: sig([], 'String'),
      readStringUntil: sig(['char'], 'String'),
      parseInt: sig([], 'long'),
      parseFloat: sig([], 'float'),
      openNextFile: { args: [], returns: 'void', gives: 'File' },
      rewindDirectory: sig([]),
    },
  },
};
