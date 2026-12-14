import { makeDiagnostic, type Diagnostic } from './diagnostics';

/**
 * Programs of several files (ADR-0083, #224, #255). Both interpreters compile
 * every file of a Program together, so inside them a line number also says
 * which file it is in: a **Program line** is `file × FILE_LINE_STRIDE + line`,
 * where `file` is the file's place in the Program (0 for the entry file) and
 * `line` its 1-based line there. The entry file's Program lines are its own
 * line numbers, so a one-file Program is numbered as before. Everything that
 * leaves the compilers (diagnostics, runtime errors, the running line, the
 * Flow chart) is turned back into a file and a line with these helpers.
 */

/** One file of a Program: its name (`main.cpp`, `blink.h`, `mylib.py` …) and text. */
export interface SourceFile {
  readonly name: string;
  readonly text: string;
}

/** Program lines per file: more than any file can have (a file is at most 50,000 characters). */
export const FILE_LINE_STRIDE = 1_000_000;

/** The Program line of `line` (1-based) in the file at `file`. */
export function programLine(file: number, line: number): number {
  return file * FILE_LINE_STRIDE + line;
}

/** The place in the Program of the file a Program line is in (0 for the entry file). */
export function fileIndexOf(programLine: number): number {
  return Math.max(0, Math.floor(programLine / FILE_LINE_STRIDE));
}

/** A Program line's 1-based line within its file (0 stays 0: no line). */
export function lineInFile(programLine: number): number {
  return programLine <= 0 ? programLine : programLine % FILE_LINE_STRIDE;
}

/** A Program line as a file name and a line in it. */
export function locate(
  files: readonly SourceFile[],
  programLine: number,
): { readonly file: string; readonly line: number } {
  const index = fileIndexOf(programLine);
  return { file: files[index]?.name ?? files[0]?.name ?? '', line: lineInFile(programLine) };
}

/** A diagnostic from a Program of several files, with its file's name and lines in that file. */
export function placeDiagnostic(diagnostic: Diagnostic, files: readonly SourceFile[]): Diagnostic {
  const index = fileIndexOf(diagnostic.line);
  const line = lineInFile(diagnostic.line);
  const endLine = fileIndexOf(diagnostic.endLine) === index ? lineInFile(diagnostic.endLine) : line;
  const placed = makeDiagnostic(
    diagnostic.code,
    {
      line,
      column: diagnostic.column,
      endLine,
      endColumn: diagnostic.endColumn,
    },
    diagnostic.data,
  );
  const file = files[index]?.name ?? files[0]?.name ?? '';
  return { ...placed, file, message: `${file}: ${placed.message}` };
}
