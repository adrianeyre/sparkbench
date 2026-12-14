/**
 * Where a Board's Program is during a Run (#189, ADR-0070): the running line
 * and the line in `setup`, `loop` or the module that leads to it, each with the
 * Program file it is in, by its place in the Program (ADR-0083; absent or 0
 * for the entry file).
 */
export interface RunningLine {
  readonly line: number;
  readonly entryLine: number;
  readonly file?: number;
  readonly entryFile?: number;
}
