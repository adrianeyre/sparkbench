/**
 * The String methods (ADR-0068), as the Arduino core's `WString` does them:
 * `toInt` reads a leading whole number as `atol` does, `substring` swaps its
 * ends if they are the wrong way round, and `replace` changes every match.
 * Method numbers are the `STR_*` opcodes' operands.
 */

/** `atol`/`atof`: the number at the start of the text, after any spaces; 0 if there isn't one. */
const LEADING_INT = /^\s*([+-]?\d+)/;
const LEADING_FLOAT = /^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)/;

const wrapLong = (v: number): number =>
  Number.isFinite(v) ? Number(BigInt.asIntN(32, BigInt(Math.trunc(v)))) : 0;

/**
 * Runs String method `fn` on `text`. `args` are numbers or String handles
 * (for methods that take text), read with `textOf`. Returns a number, or the
 * new text for a method that makes a String.
 */
export function stringMethod(
  fn: number,
  text: string,
  args: readonly number[],
  textOf: (handle: number) => string,
): number | string {
  const arg = (i: number) => textOf(args[i] ?? 0);
  switch (fn) {
    case 0 /* STR_LENGTH */:
      return text.length;
    case 1 /* STR_CHAR_AT */: {
      const i = args[0] ?? 0;
      return i >= 0 && i < text.length ? text.charCodeAt(i) & 0xff : 0;
    }
    case 2 /* STR_INDEX_OF */: {
      const from = args.length > 1 ? (args[1] ?? 0) : 0;
      if (from >= text.length) return -1;
      return text.indexOf(arg(0), Math.max(0, from));
    }
    case 3 /* STR_LAST_INDEX_OF */:
      return text.lastIndexOf(arg(0));
    case 4 /* STR_SUBSTRING */: {
      let a = args[0] ?? 0;
      let b = args.length > 1 ? (args[1] ?? 0) : text.length;
      if (a > b) [a, b] = [b, a];
      a = Math.max(0, Math.min(text.length, a));
      b = Math.max(0, Math.min(text.length, b));
      return text.slice(a, b);
    }
    case 5 /* STR_TO_INT */: {
      const match = LEADING_INT.exec(text);
      return match ? wrapLong(Number(match[1])) : 0;
    }
    case 6 /* STR_TO_FLOAT */: {
      const match = LEADING_FLOAT.exec(text);
      return match ? Math.fround(Number(match[1])) : 0;
    }
    case 7 /* STR_EQUALS */:
      return text === arg(0) ? 1 : 0;
    case 8 /* STR_EQUALS_IGNORE_CASE */:
      return text.toLowerCase() === arg(0).toLowerCase() ? 1 : 0;
    case 9 /* STR_STARTS_WITH */:
      return text.startsWith(arg(0)) ? 1 : 0;
    case 10 /* STR_ENDS_WITH */:
      return text.endsWith(arg(0)) ? 1 : 0;
    case 11 /* STR_TRIM */:
      return text.replace(/^[ \t\n\v\f\r]+|[ \t\n\v\f\r]+$/g, '');
    case 12 /* STR_TO_UPPER */:
      return text.toUpperCase();
    case 13 /* STR_TO_LOWER */:
      return text.toLowerCase();
    case 14 /* STR_REPLACE */: {
      const find = arg(0);
      return find === '' ? text : text.split(find).join(arg(1));
    }
  }
  return 0;
}
