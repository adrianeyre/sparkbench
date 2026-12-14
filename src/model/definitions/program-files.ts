import type { ProgramFile, ProgramSource } from '../circuit';
import { defaultProgram, programLanguageOf } from './program';
import type { ComponentDefinition, ProgramLanguage } from './types';

/**
 * A Program's files (ADR-0083, #224, #255). A Program is an ordered list of
 * named files, the first of which is the entry file: `main.py` for Python,
 * `main.cpp` for C. A Component keeps a Program with only its entry file as
 * that file's text (the compact shape, as before version 8), and one with
 * more files as the list.
 *
 * - Python: every other file is a module (`mylib.py`), imported with
 *   `import mylib` or `from mylib import x`.
 * - C: `.cpp` files are compiled together with the entry file as one Program,
 *   and `.h` files are brought in where a file says `#include "name.h"`.
 */

/** The most files a Program may have, the entry file included. */
export const MAX_PROGRAM_FILES = 16;

/** Longest file name, extension included. */
export const MAX_PROGRAM_FILE_NAME = 40;

/** The entry file's name in each language. */
export const ENTRY_FILE: Readonly<Record<ProgramLanguage, string>> = {
  c: 'main.cpp',
  python: 'main.py',
};

/** The entry file's name for a Program in `language`. */
export function entryFileName(language: ProgramLanguage): string {
  return ENTRY_FILE[language];
}

/** The extensions a file may have in each language; the first is a new file's. */
export const FILE_EXTENSIONS: Readonly<Record<ProgramLanguage, readonly string[]>> = {
  c: ['.cpp', '.h'],
  python: ['.py'],
};

const NAME = /^[A-Za-z_][A-Za-z0-9_]*\.[a-z]+$/;

/** Why a name can't be given to a file, or null when it can. */
export type FileNameProblem = 'empty' | 'invalid' | 'extension' | 'taken' | 'reserved';

/**
 * Checks a new name for a file in a Program: a name such as `mylib.py` (a
 * letter or `_`, then letters, digits and `_`), with an extension the
 * language allows, not already taken by another file, and not one of
 * `reserved` (a Python board's own modules, which an import would mean instead).
 */
export function fileNameProblem(
  name: string,
  language: ProgramLanguage,
  files: readonly ProgramFile[],
  options: { readonly except?: string; readonly reserved?: readonly string[] } = {},
): FileNameProblem | null {
  if (name.trim() === '') return 'empty';
  if (name.length > MAX_PROGRAM_FILE_NAME || !NAME.test(name)) return 'invalid';
  const extension = name.slice(name.lastIndexOf('.'));
  if (!FILE_EXTENSIONS[language].includes(extension)) return 'extension';
  if (name === entryFileName(language) && options.except !== name) return 'taken';
  if (files.some((f) => f.name === name && f.name !== options.except)) return 'taken';
  const stem = name.slice(0, name.lastIndexOf('.'));
  if (language === 'python' && (options.reserved ?? []).includes(stem)) return 'reserved';
  return null;
}

/** A Program's files from its saved shape: plain text is the entry file alone. */
export function filesOf(source: ProgramSource, language: ProgramLanguage): readonly ProgramFile[] {
  if (typeof source === 'string') return [{ name: entryFileName(language), text: source }];
  return source;
}

/** The entry file's text of a Program in its saved shape. */
export function entryTextOf(source: ProgramSource): string {
  return typeof source === 'string' ? source : (source[0]?.text ?? '');
}

/**
 * The shape to keep a Program in: the entry file's text when it is the only
 * file (so saves and share links stay short), else the list.
 */
export function compactProgram(files: readonly ProgramFile[]): ProgramSource {
  return files.length === 1 ? files[0]!.text : files;
}

interface ProgramHolder {
  readonly program?: ProgramSource;
  readonly programLanguage?: ProgramLanguage;
}

/** A placed board's Program as files, the entry file first (its default Program when it has none). */
export function programFiles(
  component: ProgramHolder,
  definition: ComponentDefinition,
): readonly ProgramFile[] {
  const language = programLanguageOf(component, definition);
  return filesOf(component.program ?? defaultProgram(definition, language), language);
}

/** The files with one file's text replaced. */
export function withFileText(
  files: readonly ProgramFile[],
  name: string,
  text: string,
): readonly ProgramFile[] {
  return files.map((f) => (f.name === name ? { name, text } : f));
}

/** The files with a new, empty file added at the end. */
export function withFileAdded(files: readonly ProgramFile[], name: string): readonly ProgramFile[] {
  return [...files, { name, text: '' }];
}

/** The files with one renamed (the entry file keeps its name). */
export function withFileRenamed(
  files: readonly ProgramFile[],
  from: string,
  to: string,
): readonly ProgramFile[] {
  return files.map((f, i) => (f.name === from && i > 0 ? { name: to, text: f.text } : f));
}

/** The files without one (the entry file stays). */
export function withFileRemoved(
  files: readonly ProgramFile[],
  name: string,
): readonly ProgramFile[] {
  return files.filter((f, i) => i === 0 || f.name !== name);
}

/** A name for a new file that isn't taken: `module1.py`, `module2.py` … (`file1.cpp` in C). */
export function newFileName(files: readonly ProgramFile[], language: ProgramLanguage): string {
  const stem = language === 'python' ? 'module' : 'file';
  const extension = FILE_EXTENSIONS[language][0]!;
  for (let n = 1; ; n += 1) {
    const name = `${stem}${n}${extension}`;
    if (!files.some((f) => f.name === name)) return name;
  }
}
