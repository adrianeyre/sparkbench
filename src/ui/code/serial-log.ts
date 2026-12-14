import type { DigitalMessage } from '../../sim/digital';

/**
 * The Serial monitor's lines (#101): `Serial.print` text from a Run split into
 * lines, each stamped with the simulated time its first character was printed.
 * Framework-free, so it is tested in Node; `serial.svelte.ts` adapts it.
 *
 * - `\r\n`, `\n` and a lone `\r` all end a line, so `println` gives one line.
 * - The last line stays open until a line ending arrives (`Serial.print`).
 * - At most `maxLines` lines are kept; the oldest are dropped first, and a
 *   very long line is cut at `maxLineLength` characters, so a program printing
 *   in a tight loop never grows memory without limit.
 */
export interface SerialLine {
  /** Unique and increasing, for keyed lists. */
  readonly id: number;
  /** Simulated time (s) of the line's first character. */
  readonly time: number;
  /** The microcontroller Board that printed it. */
  readonly component: string;
  readonly text: string;
  /** False while the program hasn't ended the line yet. */
  readonly complete: boolean;
}

/** A program error reported by the worker (a runtime error, or a compile error). */
export interface ProgramError {
  readonly component: string;
  readonly time: number;
  readonly code: string;
  readonly line: number;
  /** The Program file `line` is in, for a Program of several files (ADR-0083). */
  readonly file?: string;
  readonly data: Readonly<Record<string, string | number>>;
}

export const SERIAL_MAX_LINES = 500;
export const SERIAL_MAX_LINE_LENGTH = 1000;

export class SerialLog {
  readonly maxLines: number;
  readonly maxLineLength: number;
  #lines: SerialLine[] = [];
  #next = 1;
  /** Lines (or parts of lines) dropped since the last clear: by the cap here, or by the worker. */
  #dropped = 0;
  #errors = new Map<string, ProgramError>();

  constructor(maxLines = SERIAL_MAX_LINES, maxLineLength = SERIAL_MAX_LINE_LENGTH) {
    this.maxLines = maxLines;
    this.maxLineLength = maxLineLength;
  }

  get lines(): readonly SerialLine[] {
    return this.#lines;
  }

  /** True once anything has been dropped since the last clear. */
  get truncated(): boolean {
    return this.#dropped > 0;
  }

  /** The latest program error per Board. */
  get errors(): ReadonlyMap<string, ProgramError> {
    return this.#errors;
  }

  clear(): void {
    this.#lines = [];
    this.#dropped = 0;
    this.#errors = new Map();
  }

  /** Adds messages from one snapshot. `dropped` is characters the worker had to drop. */
  append(messages: readonly DigitalMessage[], dropped = 0): void {
    if (dropped > 0) this.#dropped += dropped;
    for (const message of messages) {
      if (message.type === 'error') {
        this.#errors.set(message.component, {
          component: message.component,
          time: message.time,
          code: message.code,
          line: message.line,
          ...(message.file !== undefined && { file: message.file }),
          data: message.data,
        });
        continue;
      }
      // Screens and network requests have their own panels.
      if (message.type !== 'serial') continue;
      this.#write(message.component, message.time, message.text);
    }
    if (this.#lines.length > this.maxLines) {
      const excess = this.#lines.length - this.maxLines;
      this.#lines.splice(0, excess);
      this.#dropped += excess;
    }
  }

  #write(component: string, time: number, text: string): void {
    const parts = text.split(/\r\n|\n|\r/);
    parts.forEach((part, i) => {
      const ends = i < parts.length - 1;
      const open = this.#openLine(component);
      if (open) {
        const joined = open.line.text + part;
        this.#lines[open.index] = {
          ...open.line,
          text: this.#cut(joined),
          complete: ends,
        };
      } else if (part.length > 0 || ends) {
        this.#lines.push({
          id: this.#next++,
          time,
          component,
          text: this.#cut(part),
          complete: ends,
        });
      }
    });
  }

  /** The Board's unfinished last line, if it has one. */
  #openLine(component: string): { line: SerialLine; index: number } | null {
    for (let i = this.#lines.length - 1; i >= 0; i -= 1) {
      const line = this.#lines[i]!;
      if (line.component !== component) continue;
      return line.complete ? null : { line, index: i };
    }
    return null;
  }

  #cut(text: string): string {
    if (text.length <= this.maxLineLength) return text;
    this.#dropped += 1;
    return text.slice(0, this.maxLineLength);
  }
}
