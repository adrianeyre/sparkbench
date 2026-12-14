import { fail, unsupported, type Span } from './diagnostics';
import { programLine, type SourceFile } from './files';
import type { Scalar } from './types';

/**
 * Turns source text into tokens, handling comments and the preprocessor.
 * Only object-like `#define NAME tokens…` is supported; each later use of
 * NAME is replaced by its tokens (positioned at the use, for diagnostics).
 */

/** `include` is an `#include <Name.h>` line; its text is the library name without `.h`. */
export type TokenKind = 'ident' | 'number' | 'string' | 'char' | 'punct' | 'include' | 'eof';

export interface Token extends Span {
  readonly kind: TokenKind;
  /** The source text (for strings and chars: the decoded value is in `str`/`value`). */
  readonly text: string;
  /** Numeric value of number and char literals. */
  readonly value: number;
  /** The literal's type, for number and char literals. */
  readonly type: Scalar;
  /** Decoded string literal contents. */
  readonly str: string;
}

export const MAX_SOURCE_LENGTH = 50_000;

const MAX_MACRO_DEPTH = 32;

const PUNCTUATORS = [
  '<<=',
  '>>=',
  '...',
  '->',
  '++',
  '--',
  '<<',
  '>>',
  '<=',
  '>=',
  '==',
  '!=',
  '&&',
  '||',
  '+=',
  '-=',
  '*=',
  '/=',
  '%=',
  '&=',
  '|=',
  '^=',
  '::',
  '{',
  '}',
  '(',
  ')',
  '[',
  ']',
  ';',
  ',',
  '.',
  '?',
  ':',
  '+',
  '-',
  '*',
  '/',
  '%',
  '&',
  '|',
  '^',
  '!',
  '~',
  '<',
  '>',
  '=',
];

const isIdentStart = (c: string): boolean =>
  (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === '_';
const isDigit = (c: string): boolean => c >= '0' && c <= '9';
const isIdentPart = (c: string): boolean => isIdentStart(c) || isDigit(c);

/** Gives an integer literal its C type from its value, base and suffix (AVR sizes). */
function integerType(value: number, decimal: boolean, u: boolean, l: boolean): Scalar | null {
  if (u && l) return value <= 0xffffffff ? 'ulong' : null;
  if (u) return value <= 0xffff ? 'uint' : value <= 0xffffffff ? 'ulong' : null;
  if (l) return value <= 0x7fffffff ? 'long' : value <= 0xffffffff ? 'ulong' : null;
  if (value <= 0x7fff) return 'int';
  if (!decimal && value <= 0xffff) return 'uint';
  if (value <= 0x7fffffff) return 'long';
  if (value <= 0xffffffff) return 'ulong';
  return null;
}

/** How to lex one file of a Program of several files (ADR-0083, #255). */
export interface LexOptions {
  /** Added to every line number, so each file's lines are told apart (`program-lines.ts`). */
  readonly lineBase?: number;
  /**
   * A quoted `#include "name.h"`: the Program's own file of that name, to lex
   * in its place; null when it was already brought in (each file is read
   * once); undefined when the Program has no such file (a Built-in library).
   */
  readonly includeFile?: (
    name: string,
  ) => { readonly text: string; readonly lineBase: number } | null | undefined;
  /** The macros so far, shared by every file of the Program. */
  readonly macros?: Map<string, Token[]>;
}

function token(
  kind: TokenKind,
  text: string,
  span: Span,
  extra: { value?: number; type?: Scalar; str?: string } = {},
): Token {
  return {
    kind,
    text,
    ...span,
    value: extra.value ?? 0,
    type: extra.type ?? 'int',
    str: extra.str ?? '',
  };
}

export function lex(source: string, options: LexOptions = {}): Token[] {
  const out: Token[] = [];
  const end = lexInto(source, options, out, options.macros ?? new Map());
  out.push(token('eof', '<end of file>', end));
  return out;
}

/**
 * Lexes a Program of several files (#255) as one: the entry file, then each
 * other `.cpp` file in order. A quoted `#include "name.h"` of one of the
 * Program's files brings in its tokens there, the first time only, and every
 * file shares one set of `#define`s. Lines are Program lines (`files.ts`).
 */
export function lexProgram(files: readonly SourceFile[]): Token[] {
  const out: Token[] = [];
  const macros = new Map<string, Token[]>();
  const read = new Set<number>([0]);
  const includeFile = (name: string) => {
    const index = files.findIndex((f) => f.name === name);
    if (index < 0) return undefined;
    if (read.has(index)) return null;
    read.add(index);
    return { text: files[index]!.text, lineBase: programLine(index, 0) };
  };
  const end = lexInto(files[0]?.text ?? '', { includeFile, macros }, out, macros);
  files.forEach((file, index) => {
    if (index === 0 || !file.name.endsWith('.cpp') || read.has(index)) return;
    read.add(index);
    lexInto(file.text, { includeFile, macros, lineBase: programLine(index, 0) }, out, macros);
  });
  out.push(token('eof', '<end of file>', end));
  return out;
}

/** Lexes one file onto `out`; returns the span just past its end. */
function lexInto(
  source: string,
  options: LexOptions,
  out: Token[],
  macros: Map<string, Token[]>,
): Span {
  const base = options.lineBase ?? 0;
  if (source.length > MAX_SOURCE_LENGTH) {
    fail('sourceTooLong', at(base + 1, 1, base + 1, 2), {
      length: source.length,
      max: MAX_SOURCE_LENGTH,
    });
  }
  let i = 0;
  let line = base + 1;
  let col = 1;
  let lineStart = true;

  function at(l: number, c: number, el: number, ec: number): Span {
    return { line: l, column: c, endLine: el, endColumn: ec };
  }
  const here = (): Span => at(line, col, line, col + 1);

  function advance(n = 1): void {
    for (let k = 0; k < n; k++) {
      if (source[i] === '\n') {
        line++;
        col = 1;
        lineStart = true;
      } else {
        col++;
      }
      i++;
    }
  }

  /** Skips spaces and comments. In a directive, stops at an unescaped newline. */
  function skipSpace(inDirective: boolean): void {
    while (i < source.length) {
      const c = source[i] ?? '';
      if (c === '\\' && source[i + 1] === '\n') {
        advance(2);
        lineStart = false;
      } else if (c === '\\' && source[i + 1] === '\r' && source[i + 2] === '\n') {
        advance(3);
        lineStart = false;
      } else if (c === '\n') {
        if (inDirective) return;
        advance();
      } else if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === '\v') {
        advance();
      } else if (c === '/' && source[i + 1] === '/') {
        while (i < source.length && source[i] !== '\n') advance();
      } else if (c === '/' && source[i + 1] === '*') {
        const start = here();
        advance(2);
        while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) advance();
        if (i >= source.length) fail('syntax', start, { expected: '*/', found: '<end of file>' });
        advance(2);
      } else {
        return;
      }
    }
  }

  function readEscape(): number {
    // At a backslash.
    const start = here();
    advance();
    const c = source[i] ?? '';
    advance();
    const simple: Record<string, number> = {
      n: 10,
      t: 9,
      r: 13,
      a: 7,
      b: 8,
      f: 12,
      v: 11,
      '\\': 92,
      "'": 39,
      '"': 34,
      '?': 63,
    };
    if (Object.hasOwn(simple, c)) return simple[c] ?? 0;
    if (c === 'x') {
      let digits = '';
      while (/[0-9a-fA-F]/.test(source[i] ?? '')) {
        digits += source[i];
        advance();
      }
      if (digits === '')
        fail('syntax', start, { expected: '<hex digit>', found: source[i] ?? '<end of file>' });
      return parseInt(digits, 16) & 0xff;
    }
    if (c >= '0' && c <= '7') {
      let digits = c;
      while (digits.length < 3 && (source[i] ?? '') >= '0' && (source[i] ?? '') <= '7') {
        digits += source[i];
        advance();
      }
      return parseInt(digits, 8) & 0xff;
    }
    return fail('syntax', start, { expected: '<escape>', found: c });
  }

  function readQuoted(quote: string): { text: string; codes: number[]; span: Span } {
    const sl = line;
    const sc = col;
    const begin = i;
    advance();
    const codes: number[] = [];
    while (true) {
      const c = source[i];
      if (c === undefined || c === '\n') {
        fail('syntax', at(sl, sc, line, col + 1), {
          expected: quote,
          found: c === undefined ? '<end of file>' : '<end of line>',
        });
      }
      if (c === quote) {
        advance();
        break;
      }
      if (c === '\\') {
        codes.push(readEscape());
      } else {
        codes.push(c.charCodeAt(0));
        advance();
      }
    }
    return { text: source.slice(begin, i), codes, span: at(sl, sc, line, col) };
  }

  function readNumber(): Token {
    const sl = line;
    const sc = col;
    const begin = i;
    while (i < source.length) {
      const c = source[i] ?? '';
      const prev = source[i - 1] ?? '';
      if (isIdentPart(c) || c === '.') advance();
      else if (
        (c === '+' || c === '-') &&
        (prev === 'e' || prev === 'E') &&
        !/^0[xX]/.test(source.slice(begin, i))
      )
        advance();
      else break;
    }
    const text = source.slice(begin, i);
    const span = at(sl, sc, line, col);
    const m = /^(0[xX][0-9a-fA-F]+|0[bB][01]+|[0-9]+)([uU]?)([lL]{0,2})([uU]?)$/.exec(text);
    if (m) {
      const [, digits = '', u1 = '', ls = '', u2 = ''] = m;
      if ((u1 !== '' && u2 !== '') || (ls === '' && u2 !== ''))
        fail('invalidNumber', span, { text });
      if (ls.length === 2) unsupported('longLong', span);
      let value: number;
      let decimal = false;
      if (/^0[xX]/.test(digits)) value = parseInt(digits.slice(2), 16);
      else if (/^0[bB]/.test(digits)) value = parseInt(digits.slice(2), 2);
      else if (digits.length > 1 && digits.startsWith('0')) {
        if (!/^[0-7]+$/.test(digits)) fail('invalidNumber', span, { text });
        value = parseInt(digits, 8);
      } else {
        value = parseInt(digits, 10);
        decimal = true;
      }
      const type = integerType(value, decimal, u1 !== '' || u2 !== '', ls !== '');
      if (type === null) fail('numberTooLarge', span, { text });
      return token('number', text, span, { value, type });
    }
    const f = /^([0-9]+\.[0-9]*|\.[0-9]+|[0-9]+)([eE][+-]?[0-9]+)?([fFlL]?)$/.exec(text);
    if (f && (text.includes('.') || f[2] !== undefined)) {
      const value = Math.fround(parseFloat(text.replace(/[fFlL]$/, '')));
      return token('number', text, span, { value, type: 'float' });
    }
    return fail('invalidNumber', span, { text });
  }

  /** Reads one token, or null at the end of input (or of the line, in a directive). */
  function next(inDirective: boolean): Token | null {
    skipSpace(inDirective);
    if (i >= source.length || (inDirective && source[i] === '\n')) return null;
    const c = source[i] ?? '';
    const sl = line;
    const sc = col;
    if (c === '#') {
      if (!lineStart || inDirective) fail('unexpectedCharacter', here(), { character: '#' });
      directive();
      return next(inDirective);
    }
    lineStart = false;
    if (isIdentStart(c)) {
      const begin = i;
      while (i < source.length && isIdentPart(source[i] ?? '')) advance();
      const word = source.slice(begin, i);
      return token('ident', word, at(sl, sc, line, col));
    }
    if (isDigit(c) || (c === '.' && isDigit(source[i + 1] ?? ''))) return readNumber();
    if (c === '"') {
      const q = readQuoted('"');
      return token('string', q.text, q.span, { str: String.fromCharCode(...q.codes) });
    }
    if (c === "'") {
      const q = readQuoted("'");
      if (q.codes.length !== 1) fail('invalidNumber', q.span, { text: q.text });
      const value = ((q.codes[0] ?? 0) << 24) >> 24;
      return token('char', q.text, q.span, { value, type: 'char' });
    }
    for (const p of PUNCTUATORS) {
      if (source.startsWith(p, i)) {
        advance(p.length);
        return token('punct', p, at(sl, sc, line, col));
      }
    }
    return fail('unexpectedCharacter', here(), { character: c });
  }

  function directive(): void {
    const start = here();
    advance(); // '#'
    lineStart = false;
    skipSpace(true);
    const begin = i;
    while (i < source.length && isIdentPart(source[i] ?? '')) advance();
    const name = source.slice(begin, i);
    const span = { ...start, endLine: line, endColumn: col };
    if (name === 'include') {
      include(start);
      return;
    }
    // A header is only ever read once (#255), so `#pragma once` is allowed and changes nothing.
    if (name === 'pragma' && /^[ \t]*once[ \t]*(?:\/\/.*)?(?:\r?\n|$)/.test(source.slice(i))) {
      while (i < source.length && source[i] !== '\n') advance();
      return;
    }
    if (name !== 'define') unsupported('preprocessor', span);
    skipSpace(true);
    const nameStart = here();
    const nb = i;
    while (i < source.length && isIdentPart(source[i] ?? '')) advance();
    const macro = source.slice(nb, i);
    if (macro === '' || !isIdentStart(macro[0] ?? '')) {
      fail('syntax', nameStart, { expected: '<name>', found: source[i] ?? '<end of file>' });
    }
    if (source[i] === '(') unsupported('macroFunction', { ...nameStart, endColumn: col + 1 });
    const body: Token[] = [];
    for (let t = next(true); t !== null; t = next(true)) body.push(t);
    const before = macros.get(macro);
    // The same definition again (in two files of one Program) is no change.
    if (
      before !== undefined &&
      (before.length !== body.length || before.some((t, k) => t.text !== body[k]?.text))
    ) {
      fail(
        'duplicateName',
        { ...nameStart, endColumn: nameStart.column + macro.length },
        { name: macro },
      );
    }
    macros.set(macro, body);
  }

  /**
   * `#include <Name.h>` or `#include "Name.h"`: an include token naming the
   * library (ADR-0062). `.hpp` too, as `IRremote.hpp` is included (#234).
   */
  function include(start: Span): void {
    skipSpace(true);
    const open = source[i];
    const close = open === '<' ? '>' : open === '"' ? '"' : null;
    if (close === null) {
      fail('syntax', here(), { expected: '<', found: source[i] ?? '<end of file>' });
    }
    advance();
    const begin = i;
    while (i < source.length && source[i] !== close && source[i] !== '\n') advance();
    if (source[i] !== close) fail('syntax', here(), { expected: close, found: '<end of line>' });
    const file = source.slice(begin, i).trim();
    advance();
    const span = { ...start, endLine: line, endColumn: col };
    // Nothing else may follow on the line but a comment.
    if (next(true) !== null)
      fail('syntax', here(), { expected: '<end of line>', found: '#include' });
    // One of the Program's own files (#255): its tokens go here, as the preprocessor's would.
    const own = close === '"' ? options.includeFile?.(file) : undefined;
    if (own === null) return;
    if (own !== undefined) {
      lexInto(own.text, { ...options, lineBase: own.lineBase }, out, macros);
      return;
    }
    out.push(token('include', file.replace(/\.(h|hpp)$/, ''), span));
  }

  function emit(t: Token, use: Span, expanding: Set<string>, depth: number): void {
    const body = t.kind === 'ident' ? macros.get(t.text) : undefined;
    if (body === undefined || expanding.has(t.text)) {
      out.push(
        depth === 0
          ? t
          : {
              ...t,
              line: use.line,
              column: use.column,
              endLine: use.endLine,
              endColumn: use.endColumn,
            },
      );
      return;
    }
    if (depth >= MAX_MACRO_DEPTH) fail('tooDeep', use, { max: MAX_MACRO_DEPTH });
    expanding.add(t.text);
    for (const b of body) emit(b, use, expanding, depth + 1);
    expanding.delete(t.text);
  }

  for (let t = next(false); t !== null; t = next(false)) emit(t, t, new Set(), 0);
  return at(line, col, line, col + 1);
}
