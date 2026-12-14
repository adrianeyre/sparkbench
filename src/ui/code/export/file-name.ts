/**
 * A safe file name for an exported Program (#190). No dependencies, so the
 * Code panel can show the name before the generator has loaded.
 */

import type { ProgramLanguage } from '../../../model/definitions/types';

/** Each language's file extension, without the dot. */
export const PROGRAM_FILE_EXTENSION: Readonly<Record<ProgramLanguage, string>> = {
  c: 'ino',
  python: 'py',
};

/** Windows' reserved device names, which no file may be called. */
const RESERVED_FILE_NAMES = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i;

/** Longest base name: the Arduino IDE's limit for a sketch name. */
export const MAX_FILE_BASE = 63;

/**
 * A file name that works on every operating system and in the Arduino IDE
 * (letters, digits and `_`, starting with a letter, up to 63 characters):
 * accents are dropped, anything else becomes `_`. `extension` is without the dot.
 */
export function programFileName(name: string, extension: string, fallback = 'sketch'): string {
  const clean = (text: string) =>
    text
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^A-Za-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
  let base = clean(name) || clean(fallback) || 'sketch';
  if (!/^[A-Za-z]/.test(base)) base = `sketch_${base}`;
  if (RESERVED_FILE_NAMES.test(base)) base = `${base}_sketch`;
  base = base.slice(0, MAX_FILE_BASE).replace(/_+$/, '');
  return `${base}.${extension}`;
}
