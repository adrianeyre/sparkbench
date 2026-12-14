import { fail, unsupported, type Span } from '../mcu/diagnostics';

/**
 * Turns Python source into tokens (ADR-0061): names, keywords, numbers,
 * strings (with `b`, `r` and `f` prefixes), operators, and the NEWLINE,
 * INDENT and DEDENT tokens that carry Python's block structure. Lines inside
 * brackets join, as in Python. Errors are `CompileError`s with a Diagnostic.
 */

export type TokenKind =
  | 'name'
  | 'keyword'
  | 'int'
  | 'float'
  | 'string'
  | 'bytes'
  | 'fstring'
  | 'op'
  | 'newline'
  | 'indent'
  | 'dedent'
  | 'eof';

export interface Token extends Span {
  readonly kind: TokenKind;
  /** Source text for names, keywords and operators; the decoded text for strings. */
  readonly text: string;
  readonly int?: bigint;
  readonly float?: number;
  /** An f-string's body starts here (for positions of its expressions). */
  readonly bodyLine?: number;
  readonly bodyColumn?: number;
}

export const MAX_SOURCE_LENGTH = 50_000;

export const KEYWORDS = new Set([
  'False',
  'None',
  'True',
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
]);

const OPERATORS = [
  '**=',
  '//=',
  '>>=',
  '<<=',
  '**',
  '//',
  '>>',
  '<<',
  '<=',
  '>=',
  '==',
  '!=',
  '->',
  '+=',
  '-=',
  '*=',
  '/=',
  '%=',
  '&=',
  '|=',
  '^=',
  ':=',
  '+',
  '-',
  '*',
  '/',
  '%',
  '&',
  '|',
  '^',
  '~',
  '<',
  '>',
  '(',
  ')',
  '[',
  ']',
  '{',
  '}',
  ',',
  ':',
  '.',
  ';',
  '=',
  '@',
];

const isNameStart = (c: string) => /[A-Za-z_]/.test(c) || c > '\x7f';
const isNameChar = (c: string) => /[A-Za-z0-9_]/.test(c) || c > '\x7f';

const ESCAPES: Readonly<Record<string, string>> = {
  n: '\n',
  t: '\t',
  r: '\r',
  '0': '\0',
  '\\': '\\',
  "'": "'",
  '"': '"',
  a: '\x07',
  b: '\b',
  f: '\f',
  v: '\v',
  '\n': '',
};

/** `lineBase` is added to every line: a Program line, for a file of a Program (ADR-0083). */
export function tokenize(source: string, lineBase = 0): Token[] {
  const at = (line: number, column: number): Span => ({
    line,
    column,
    endLine: line,
    endColumn: column + 1,
  });
  if (source.length > MAX_SOURCE_LENGTH)
    fail('sourceTooLong', at(lineBase + 1, 1), { length: source.length, max: MAX_SOURCE_LENGTH });
  const src = source.replace(/\r\n?/g, '\n');
  const tokens: Token[] = [];
  const indents = [0];
  let i = 0;
  let line = lineBase + 1;
  let lineStart = 0;
  let depth = 0;
  /** At the start of a logical line (indentation still to measure). */
  let atLineStart = true;
  const col = () => i - lineStart + 1;
  const push = (kind: TokenKind, text: string, sl: number, sc: number, extra = {}) =>
    tokens.push({ kind, text, line: sl, column: sc, endLine: line, endColumn: col(), ...extra });

  while (i < src.length) {
    if (atLineStart && depth === 0) {
      // Measure indentation; skip blank and comment-only lines.
      let width = 0;
      let j = i;
      while (j < src.length && (src[j] === ' ' || src[j] === '\t')) {
        width = src[j] === '\t' ? (Math.floor(width / 8) + 1) * 8 : width + 1;
        j++;
      }
      const c = src[j];
      if (c === '\n' || c === '#' || c === undefined) {
        i = j;
        if (c === '#') while (i < src.length && src[i] !== '\n') i++;
        if (src[i] === '\n') {
          i++;
          line++;
          lineStart = i;
        }
        continue;
      }
      i = j;
      atLineStart = false;
      const top = indents.at(-1)!;
      if (width > top) {
        indents.push(width);
        push('indent', '', line, 1);
      } else if (width < top) {
        while (width < indents.at(-1)!) {
          indents.pop();
          push('dedent', '', line, col());
        }
        if (width !== indents.at(-1)) fail('indentation', at(line, col()));
      }
    }
    const c = src[i]!;
    if (c === '\n') {
      if (depth === 0) push('newline', '', line, col());
      i++;
      line++;
      lineStart = i;
      atLineStart = depth === 0;
      continue;
    }
    if (c === ' ' || c === '\t' || c === '\f') {
      i++;
      continue;
    }
    if (c === '#') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    if (c === '\\' && src[i + 1] === '\n') {
      i += 2;
      line++;
      lineStart = i;
      continue;
    }
    const sl = line;
    const sc = col();
    // Strings, with optional prefixes.
    const prefix = /^([rRbBfF]{0,2})(['"])/.exec(src.slice(i, i + 3));
    if (prefix && (prefix[1] === '' || isNameStart(c)) && /^[rbf]*$/i.test(prefix[1]!)) {
      const p = prefix[1]!.toLowerCase();
      if (p.length === 2 && (p[0] === p[1] || p === 'bf' || p === 'fb'))
        fail('syntax', at(sl, sc), { expected: 'string', found: p });
      i += p.length;
      const quote = src[i]!;
      const triple = src.startsWith(quote.repeat(3), i);
      const end = triple ? quote.repeat(3) : quote;
      i += end.length;
      const bodyLine = line;
      const bodyColumn = col();
      const raw = p.includes('r');
      let text = '';
      /** A character over 0x7f typed into a bytes literal (\x escapes may give any byte). */
      let nonAscii: string | null = null;
      for (;;) {
        if (i >= src.length || (!triple && src[i] === '\n'))
          fail('syntax', at(sl, sc), { expected: end, found: 'end of line' });
        if (src.startsWith(end, i)) {
          i += end.length;
          break;
        }
        const ch = src[i]!;
        if (ch === '\\' && !raw && !p.includes('f')) {
          const next = src[i + 1] ?? '';
          if (next === 'x') {
            const hex = src.slice(i + 2, i + 4);
            if (!/^[0-9a-fA-F]{2}$/.test(hex))
              fail('invalidNumber', at(line, col()), { text: hex });
            text += String.fromCharCode(parseInt(hex, 16));
            i += 4;
            continue;
          }
          if (next in ESCAPES) {
            if (next === '\n') {
              line++;
              lineStart = i + 2;
            }
            text += ESCAPES[next];
            i += 2;
            continue;
          }
          text += ch;
          i++;
          continue;
        }
        if (ch === '\\' && p.includes('f') && !raw) {
          // f-strings keep their escapes for the parser, which decodes the literal parts.
          text += ch + (src[i + 1] ?? '');
          if (src[i + 1] === '\n') {
            line++;
            lineStart = i + 2;
          }
          i += 2;
          continue;
        }
        if (ch === '\n') {
          line++;
          lineStart = i + 1;
        }
        if (ch.charCodeAt(0) > 0x7f) nonAscii ??= ch;
        text += ch;
        i++;
      }
      if (p.includes('b')) {
        if (nonAscii !== null) fail('syntax', at(sl, sc), { expected: 'ASCII', found: nonAscii });
        push('bytes', text, sl, sc);
      } else if (p.includes('f')) push('fstring', text, sl, sc, { bodyLine, bodyColumn });
      else push('string', text, sl, sc);
      continue;
    }
    if (isNameStart(c)) {
      let j = i;
      while (j < src.length && isNameChar(src[j]!)) j++;
      const word = src.slice(i, j);
      i = j;
      push(KEYWORDS.has(word) ? 'keyword' : 'name', word, sl, sc);
      continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      const m =
        /^(0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:[0-9][0-9_]*)?\.?[0-9_]*(?:[eE][+-]?[0-9_]+)?)([A-Za-z0-9_]*)/.exec(
          src.slice(i),
        )!;
      const body = m[1]!;
      i += m[0].length;
      const clean = body.replace(/_/g, '');
      if (m[2] || clean === '' || clean === '.') {
        if (m[2] === 'j' || m[2] === 'J') unsupported('complex', at(sl, sc));
        fail(
          'invalidNumber',
          { line: sl, column: sc, endLine: line, endColumn: col() },
          {
            text: m[0],
          },
        );
      }
      if (/^0[xX]/.test(clean)) push('int', body, sl, sc, { int: BigInt(clean) });
      else if (/^0[bB]/.test(clean)) push('int', body, sl, sc, { int: BigInt(clean) });
      else if (/^0[oO]/.test(clean)) push('int', body, sl, sc, { int: BigInt(clean) });
      else if (/[.eE]/.test(clean)) push('float', body, sl, sc, { float: Number(clean) });
      else {
        if (/^0[0-9]/.test(clean) && /[1-9]/.test(clean))
          fail('invalidNumber', at(sl, sc), { text: body });
        push('int', body, sl, sc, { int: BigInt(clean) });
      }
      continue;
    }
    const opText = OPERATORS.find((o) => src.startsWith(o, i));
    if (opText === undefined) fail('unexpectedCharacter', at(sl, sc), { character: c });
    i += opText.length;
    if (opText === '(' || opText === '[' || opText === '{') depth++;
    if ((opText === ')' || opText === ']' || opText === '}') && depth > 0) depth--;
    push('op', opText, sl, sc);
  }
  const last = tokens.at(-1);
  if (last && last.kind !== 'newline' && last.kind !== 'dedent') push('newline', '', line, col());
  while (indents.length > 1) {
    indents.pop();
    push('dedent', '', line, col());
  }
  push('eof', '', line, col());
  return tokens;
}

/** Decodes the escapes in an f-string's literal part. */
export function decodeEscapes(text: string): string {
  return text.replace(/\\(x[0-9a-fA-F]{2}|.|\n)/g, (whole, e: string) => {
    if (e[0] === 'x' && e.length === 3) return String.fromCharCode(parseInt(e.slice(1), 16));
    return e in ESCAPES ? ESCAPES[e]! : whole;
  });
}
