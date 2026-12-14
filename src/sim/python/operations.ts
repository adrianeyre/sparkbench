import type { BinaryOp, CompareOp } from './ast';
import {
  EXCEPTION_PARENTS,
  formatValue,
  isSubclass,
  percentFormat,
  raise,
  rangeLength,
  repr,
  toStr,
  truthy,
  typeError,
  typeName,
  type Args,
  type PyBound,
  type PyBuiltin,
  type PyBytes,
  type PyList,
  type Value,
} from './values';

/**
 * Python's operators, built-in functions and the methods of str, bytes and
 * list, for the subset interpreter (ADR-0061).
 */

const isNum = (v: Value): v is bigint | number | boolean =>
  typeof v === 'bigint' || typeof v === 'number' || typeof v === 'boolean';
const toInt = (v: bigint | boolean): bigint => (typeof v === 'boolean' ? (v ? 1n : 0n) : v);
/** Largest shift or power exponent, so an int can't eat all the memory. */
const MAX_BITS = 100_000;

const zeroDivision = (): never =>
  raise('ZeroDivisionError', 'division by zero', 'divisionByZero', {});

function floorDiv(a: bigint, b: bigint): bigint {
  if (b === 0n) zeroDivision();
  const q = a / b;
  return a % b !== 0n && a < 0n !== b < 0n ? q - 1n : q;
}

function intMod(a: bigint, b: bigint): bigint {
  if (b === 0n) zeroDivision();
  const r = a % b;
  return r !== 0n && r < 0n !== b < 0n ? r + b : r;
}

function repeat<T>(items: readonly T[], times: Value): T[] {
  const n = Number(toInt(times as bigint));
  const out: T[] = [];
  for (let i = 0; i < n; i++) out.push(...items);
  return out;
}

export function binary(op: BinaryOp, a: Value, b: Value): Value {
  if (isNum(a) && isNum(b)) {
    if (typeof a !== 'number' && typeof b !== 'number') {
      const x = toInt(a);
      const y = toInt(b);
      switch (op) {
        case '+':
          return x + y;
        case '-':
          return x - y;
        case '*':
          return x * y;
        case '/':
          if (y === 0n) zeroDivision();
          return Number(x) / Number(y);
        case '//':
          return floorDiv(x, y);
        case '%':
          return intMod(x, y);
        case '**':
          if (y < 0n) {
            if (x === 0n) zeroDivision();
            return Number(x) ** Number(y);
          }
          if (y > BigInt(MAX_BITS) && x !== 0n && x !== 1n && x !== -1n)
            raise('OverflowError', 'result too large', 'pyOverflow', {});
          return x ** y;
        case '<<':
        case '>>':
          if (y < 0n) raise('ValueError', 'negative shift count', 'pyValue', { name: op });
          if (op === '<<' && y > BigInt(MAX_BITS))
            raise('OverflowError', 'result too large', 'pyOverflow', {});
          return op === '<<' ? x << y : x >> y;
        case '&':
          return x & y;
        case '|':
          return x | y;
        case '^':
          return x ^ y;
      }
    }
    const x = Number(a);
    const y = Number(b);
    switch (op) {
      case '+':
        return x + y;
      case '-':
        return x - y;
      case '*':
        return x * y;
      case '/':
        if (y === 0) zeroDivision();
        return x / y;
      case '//':
        if (y === 0) zeroDivision();
        return Math.floor(x / y);
      case '%':
        if (y === 0) zeroDivision();
        return x - y * Math.floor(x / y);
      case '**': {
        if (x === 0 && y < 0) zeroDivision();
        const r = x ** y;
        if (Number.isNaN(r) && !Number.isNaN(x) && !Number.isNaN(y))
          raise('ValueError', 'math domain error', 'pyValue', { name: '**' });
        return r;
      }
      default:
        return typeError(op);
    }
  }
  if (typeof a === 'string') {
    if (op === '+' && typeof b === 'string') return a + b;
    if (op === '*' && (typeof b === 'bigint' || typeof b === 'boolean'))
      return a.repeat(Math.max(0, Number(toInt(b))));
    if (op === '%') return percentFormat(a, b);
  }
  if (op === '*' && typeof b === 'string' && (typeof a === 'bigint' || typeof a === 'boolean'))
    return b.repeat(Math.max(0, Number(toInt(a))));
  if (a !== null && typeof a === 'object' && b !== null) {
    if (a.kind === 'list' || a.kind === 'tuple') {
      if (op === '+' && typeof b === 'object' && b.kind === a.kind)
        return { kind: a.kind, items: [...a.items, ...b.items] } as Value;
      if (op === '*' && (typeof b === 'bigint' || typeof b === 'boolean'))
        return { kind: a.kind, items: repeat(a.items, b) } as Value;
    }
    if (a.kind === 'bytes') {
      if (op === '+' && typeof b === 'object' && b.kind === 'bytes')
        return { kind: 'bytes', data: a.data + b.data };
      if (op === '*' && (typeof b === 'bigint' || typeof b === 'boolean'))
        return { kind: 'bytes', data: a.data.repeat(Math.max(0, Number(toInt(b)))) };
    }
  }
  if (
    op === '*' &&
    b !== null &&
    typeof b === 'object' &&
    (b.kind === 'list' || b.kind === 'tuple') &&
    (typeof a === 'bigint' || typeof a === 'boolean')
  )
    return { kind: b.kind, items: repeat(b.items, a) } as Value;
  return typeError(op);
}

export function unary(op: '-' | '+' | '~', v: Value): Value {
  if (typeof v === 'boolean') v = v ? 1n : 0n;
  if (typeof v === 'bigint') return op === '-' ? -v : op === '~' ? ~v : v;
  if (typeof v === 'number' && op !== '~') return op === '-' ? -v : v;
  return typeError(op);
}

export function pyEq(a: Value, b: Value): boolean {
  if (a === b) return true;
  if (isNum(a) && isNum(b)) {
    if (typeof a !== 'number' && typeof b !== 'number') return toInt(a) === toInt(b);
    return Number(a) === Number(b);
  }
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
  if (a.kind === 'bytes' && b.kind === 'bytes') return a.data === b.data;
  if ((a.kind === 'list' && b.kind === 'list') || (a.kind === 'tuple' && b.kind === 'tuple'))
    return a.items.length === b.items.length && a.items.every((v, i) => pyEq(v, b.items[i]!));
  if (a.kind === 'range' && b.kind === 'range')
    return a.start === b.start && a.stop === b.stop && a.step === b.step;
  return false;
}

function less(a: Value, b: Value, op: string): boolean {
  if (isNum(a) && isNum(b)) {
    const x = typeof a === 'boolean' ? Number(a) : a;
    const y = typeof b === 'boolean' ? Number(b) : b;
    return x < y;
  }
  if (typeof a === 'string' && typeof b === 'string') return a < b;
  if (a !== null && b !== null && typeof a === 'object' && typeof b === 'object') {
    if (a.kind === 'bytes' && b.kind === 'bytes') return a.data < b.data;
    if ((a.kind === 'list' && b.kind === 'list') || (a.kind === 'tuple' && b.kind === 'tuple')) {
      for (let i = 0; i < Math.min(a.items.length, b.items.length); i++) {
        if (!pyEq(a.items[i]!, b.items[i]!)) return less(a.items[i]!, b.items[i]!, op);
      }
      return a.items.length < b.items.length;
    }
  }
  return typeError(op);
}

export function contains(container: Value, item: Value): boolean {
  if (typeof container === 'string') {
    if (typeof item !== 'string') typeError('in');
    return container.includes(item as string);
  }
  if (container !== null && typeof container === 'object') {
    switch (container.kind) {
      case 'list':
      case 'tuple':
        return container.items.some((v) => pyEq(v, item));
      case 'range':
        if (typeof item !== 'bigint') return false;
        for (const v of iterate(container)) if (v === item) return true;
        return false;
      case 'bytes':
        if (typeof item === 'bigint')
          return container.data.includes(String.fromCharCode(Number(item)));
        if (item !== null && typeof item === 'object' && item.kind === 'bytes')
          return container.data.includes(item.data);
        return typeError('in');
      case 'object':
        if (container.cls.items)
          return container.cls.items.values(container).some((v) => pyEq(v, item));
        return typeError('in');
    }
  }
  return typeError('in');
}

export function compare(op: CompareOp, a: Value, b: Value): boolean {
  switch (op) {
    case '==':
      return pyEq(a, b);
    case '!=':
      return !pyEq(a, b);
    case '<':
      return less(a, b, op);
    case '>':
      return less(b, a, op);
    case '<=':
      return !less(b, a, op);
    case '>=':
      return !less(a, b, op);
    case 'in':
      return contains(b, a);
    case 'not in':
      return !contains(b, a);
    case 'is':
      return a === b || (a === null && b === null);
    case 'is not':
      return !(a === b);
  }
}

/** Iterates a value as `for` does; lists are read live, so appending while looping works. */
export function* iterate(v: Value): Generator<Value, void, void> {
  if (typeof v === 'string') {
    yield* v;
    return;
  }
  if (v !== null && typeof v === 'object') {
    switch (v.kind) {
      case 'list':
        for (let i = 0; i < v.items.length; i++) yield v.items[i]!;
        return;
      case 'tuple':
        yield* v.items;
        return;
      case 'bytes':
        for (let i = 0; i < v.data.length; i++) yield BigInt(v.data.charCodeAt(i));
        return;
      case 'range':
        if (v.step > 0n) for (let i = v.start; i < v.stop; i += v.step) yield i;
        else for (let i = v.start; i > v.stop; i += v.step) yield i;
        return;
      case 'object':
        if (v.cls.items) {
          yield* v.cls.items.values(v);
          return;
        }
    }
  }
  raise('TypeError', `${typeName(v)} isn't iterable`, 'pyType', { operation: 'for' });
}

// ---- built-in functions ----------------------------------------------------

const builtin = (name: string, call: (a: Args) => Value): PyBuiltin => ({
  kind: 'builtin',
  name,
  call,
});

/** Checks a built-in's positional argument count. */
export function arity(name: string, a: Args, min: number, max = min): readonly Value[] {
  if (a.args.length < min || a.args.length > max)
    raise(
      'TypeError',
      `${name} takes ${min === max ? min : `${min}–${max}`} arguments`,
      'pyArguments',
      {
        name,
        expected: a.args.length < min ? min : max,
        found: a.args.length,
      },
    );
  return a.args;
}

export function asInt(v: Value, name: string): bigint {
  if (typeof v === 'bigint') return v;
  if (typeof v === 'boolean') return v ? 1n : 0n;
  return raise('TypeError', `${name} needs an int`, 'pyType', { operation: name });
}

export function asNumber(v: Value, name: string): number {
  if (isNum(v)) return Number(v);
  return raise('TypeError', `${name} needs a number`, 'pyType', { operation: name });
}

function parseInt(text: string, base: number): bigint {
  let s = text.trim().replace(/_/g, '');
  let negative = false;
  if (s.startsWith('-') || s.startsWith('+')) {
    negative = s.startsWith('-');
    s = s.slice(1);
  }
  const prefixes: Record<number, RegExp> = { 16: /^0x/i, 8: /^0o/i, 2: /^0b/i };
  if (base === 0) {
    base = /^0x/i.test(s) ? 16 : /^0o/i.test(s) ? 8 : /^0b/i.test(s) ? 2 : 10;
  }
  const prefix = prefixes[base];
  if (prefix) s = s.replace(prefix, '');
  const digits = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, base);
  if (s === '' || ![...s.toLowerCase()].every((c) => digits.includes(c)))
    raise('ValueError', `invalid literal for int(): ${repr(text)}`, 'pyValue', { name: 'int' });
  let n = 0n;
  for (const c of s.toLowerCase()) n = n * BigInt(base) + BigInt(digits.indexOf(c));
  return negative ? -n : n;
}

function toFloat(v: Value): number {
  if (isNum(v)) return Number(v);
  if (typeof v === 'string') {
    const s = v.trim().toLowerCase().replace(/_/g, '');
    if (/^[+-]?(inf|infinity)$/.test(s)) return s.startsWith('-') ? -Infinity : Infinity;
    if (/^[+-]?nan$/.test(s)) return NaN;
    if (/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(s)) return Number(s);
    raise('ValueError', `could not convert string to float: ${repr(v)}`, 'pyValue', {
      name: 'float',
    });
  }
  return typeError('float');
}

/** Round half to even, as Python does. */
function roundHalfEven(x: number): number {
  const f = Math.floor(x);
  const d = x - f;
  if (d > 0.5) return f + 1;
  if (d < 0.5) return f;
  return f % 2 === 0 ? f : f + 1;
}

export function encodeUtf8(s: string): string {
  return Array.from(new TextEncoder().encode(s), (b) => String.fromCharCode(b)).join('');
}

export function decodeUtf8(data: string): string {
  return new TextDecoder().decode(Uint8Array.from(data, (c) => c.charCodeAt(0)));
}

export function toBytes(v: Value, name: string): string {
  if (v !== null && typeof v === 'object') {
    if (v.kind === 'bytes') return v.data;
    if (v.kind === 'list' || v.kind === 'tuple') {
      return v.items
        .map((i) => {
          const n = asInt(i, name);
          if (n < 0n || n > 255n)
            raise('ValueError', 'bytes must be in range(0, 256)', 'pyValue', { name });
          return String.fromCharCode(Number(n));
        })
        .join('');
    }
  }
  return raise('TypeError', `${name} needs bytes`, 'pyType', { operation: name });
}

function sortItems(items: Value[], reverse: boolean): void {
  items.sort((a, b) => (less(a, b, 'sort') ? -1 : less(b, a, 'sort') ? 1 : 0));
  if (reverse) items.reverse();
}

const TYPE_NAMES = ['int', 'float', 'str', 'bool', 'list', 'tuple', 'bytes', 'range'];

function isInstance(v: Value, cls: Value): boolean {
  if (cls !== null && typeof cls === 'object') {
    if (cls.kind === 'tuple') return cls.items.some((c) => isInstance(v, c));
    if (cls.kind === 'builtin' && TYPE_NAMES.includes(cls.name)) {
      const t = typeName(v);
      return t === cls.name || (cls.name === 'int' && t === 'bool');
    }
    if (cls.kind === 'exceptionClass')
      return (
        v !== null &&
        typeof v === 'object' &&
        v.kind === 'exception' &&
        isSubclass(v.type, cls.name)
      );
    if (cls.kind === 'class')
      return v !== null && typeof v === 'object' && v.kind === 'object' && v.cls === cls;
  }
  return typeError('isinstance');
}

function minMax(name: string, a: Args, pickLess: boolean): Value {
  const items = a.args.length === 1 ? [...iterate(a.args[0]!)] : [...a.args];
  if (items.length === 0) {
    if (a.keywords.has('default')) return a.keywords.get('default')!;
    raise('ValueError', `${name} of an empty sequence`, 'pyValue', { name });
  }
  let best: Value = items[0] as Value;
  for (const v of items.slice(1))
    if (pickLess ? less(v, best, name) : less(best, v, name)) best = v;
  return best;
}

export const BUILTINS: ReadonlyMap<string, Value> = new Map<string, Value>([
  [
    'len',
    builtin('len', (a) => {
      const [v] = arity('len', a, 1);
      if (typeof v === 'string') return BigInt(v.length);
      if (v !== null && typeof v === 'object') {
        if (v.kind === 'list' || v.kind === 'tuple') return BigInt(v.items.length);
        if (v.kind === 'bytes') return BigInt(v.data.length);
        if (v.kind === 'range') return BigInt(rangeLength(v));
        if (v.kind === 'object' && v.cls.items) return BigInt(v.cls.items.length(v));
      }
      return typeError('len');
    }),
  ],
  [
    'range',
    builtin('range', (a) => {
      const args = arity('range', a, 1, 3).map((v) => asInt(v, 'range'));
      const [start, stop, step] =
        args.length === 1 ? [0n, args[0]!, 1n] : [args[0]!, args[1]!, args[2] ?? 1n];
      if (step === 0n)
        raise('ValueError', 'range() step must not be zero', 'pyValue', { name: 'range' });
      return { kind: 'range', start, stop, step };
    }),
  ],
  [
    'int',
    builtin('int', (a) => {
      const [v, base] = arity('int', a, 0, 2);
      if (v === undefined) return 0n;
      if (base !== undefined) {
        if (typeof v !== 'string') typeError('int');
        return parseInt(v as string, Number(asInt(base, 'int')));
      }
      if (typeof v === 'bigint') return v;
      if (typeof v === 'boolean') return v ? 1n : 0n;
      if (typeof v === 'number') {
        if (!Number.isFinite(v))
          raise('ValueError', 'cannot convert float to integer', 'pyValue', { name: 'int' });
        return BigInt(Math.trunc(v));
      }
      if (typeof v === 'string') return parseInt(v, 10);
      if (v !== null && typeof v === 'object' && v.kind === 'bytes') return parseInt(v.data, 10);
      return typeError('int');
    }),
  ],
  [
    'float',
    builtin('float', (a) => {
      const [v] = arity('float', a, 0, 1);
      return v === undefined ? 0 : toFloat(v);
    }),
  ],
  [
    'str',
    builtin('str', (a) => {
      const [v] = arity('str', a, 0, 1);
      return v === undefined ? '' : toStr(v);
    }),
  ],
  ['repr', builtin('repr', (a) => repr(arity('repr', a, 1)[0]!))],
  [
    'bool',
    builtin('bool', (a) => {
      const [v] = arity('bool', a, 0, 1);
      return v === undefined ? false : truthy(v);
    }),
  ],
  [
    'abs',
    builtin('abs', (a) => {
      const [v] = arity('abs', a, 1);
      if (typeof v === 'bigint') return v < 0n ? -v : v;
      if (typeof v === 'boolean') return v ? 1n : 0n;
      if (typeof v === 'number') return Math.abs(v);
      return typeError('abs');
    }),
  ],
  ['min', builtin('min', (a) => minMax('min', a, true))],
  ['max', builtin('max', (a) => minMax('max', a, false))],
  [
    'sum',
    builtin('sum', (a) => {
      const [items, start] = arity('sum', a, 1, 2);
      let total: Value = start ?? 0n;
      for (const v of iterate(items!)) total = binary('+', total, v);
      return total;
    }),
  ],
  [
    'round',
    builtin('round', (a) => {
      const [v, digits] = arity('round', a, 1, 2);
      if (typeof v === 'bigint' || typeof v === 'boolean') return toInt(v);
      const x = asNumber(v!, 'round');
      if (digits === undefined || digits === null) {
        if (!Number.isFinite(x)) raise('ValueError', 'cannot round', 'pyValue', { name: 'round' });
        return BigInt(roundHalfEven(x));
      }
      const scale = 10 ** Number(asInt(digits, 'round'));
      return roundHalfEven(x * scale) / scale;
    }),
  ],
  [
    'divmod',
    builtin('divmod', (a) => {
      const [x, y] = arity('divmod', a, 2);
      return { kind: 'tuple', items: [binary('//', x!, y!), binary('%', x!, y!)] };
    }),
  ],
  [
    'pow',
    builtin('pow', (a) => {
      const [x, y] = arity('pow', a, 2);
      return binary('**', x!, y!);
    }),
  ],
  [
    'chr',
    builtin('chr', (a) => {
      const n = Number(asInt(arity('chr', a, 1)[0]!, 'chr'));
      if (n < 0 || n > 0x10ffff)
        raise('ValueError', 'chr() arg not in range', 'pyValue', { name: 'chr' });
      return String.fromCodePoint(n);
    }),
  ],
  [
    'ord',
    builtin('ord', (a) => {
      const [v] = arity('ord', a, 1);
      if (typeof v === 'string' && [...v].length === 1) return BigInt(v.codePointAt(0)!);
      if (v !== null && typeof v === 'object' && v.kind === 'bytes' && v.data.length === 1)
        return BigInt(v.data.charCodeAt(0));
      return typeError('ord');
    }),
  ],
  [
    'hex',
    builtin('hex', (a) => {
      const n = asInt(arity('hex', a, 1)[0]!, 'hex');
      return n < 0n ? `-0x${(-n).toString(16)}` : `0x${n.toString(16)}`;
    }),
  ],
  [
    'bin',
    builtin('bin', (a) => {
      const n = asInt(arity('bin', a, 1)[0]!, 'bin');
      return n < 0n ? `-0b${(-n).toString(2)}` : `0b${n.toString(2)}`;
    }),
  ],
  [
    'list',
    builtin('list', (a) => {
      const [v] = arity('list', a, 0, 1);
      return { kind: 'list', items: v === undefined ? [] : [...iterate(v)] };
    }),
  ],
  [
    'tuple',
    builtin('tuple', (a) => {
      const [v] = arity('tuple', a, 0, 1);
      return { kind: 'tuple', items: v === undefined ? [] : [...iterate(v)] };
    }),
  ],
  [
    'bytes',
    builtin('bytes', (a) => {
      const [v, encoding] = arity('bytes', a, 0, 2);
      if (v === undefined) return { kind: 'bytes', data: '' };
      if (typeof v === 'string') {
        if (encoding === undefined) typeError('bytes');
        return { kind: 'bytes', data: encodeUtf8(v) };
      }
      if (typeof v === 'bigint') return { kind: 'bytes', data: '\0'.repeat(Number(v)) };
      return { kind: 'bytes', data: toBytes(v, 'bytes') };
    }),
  ],
  [
    // A bytearray is a list of byte values here: it indexes, assigns and passes as bytes.
    'bytearray',
    builtin('bytearray', (a) => {
      const [v, encoding] = arity('bytearray', a, 0, 2);
      const list = (data: string): Value => ({
        kind: 'list',
        items: Array.from(data, (c) => BigInt(c.charCodeAt(0))),
      });
      if (v === undefined) return list('');
      if (typeof v === 'string') {
        if (encoding === undefined) typeError('bytearray');
        return list(encodeUtf8(v));
      }
      if (typeof v === 'bigint') return list('\0'.repeat(Number(v)));
      return list(toBytes(v, 'bytearray'));
    }),
  ],
  [
    'enumerate',
    builtin('enumerate', (a) => {
      const [v, start] = arity('enumerate', a, 1, 2);
      let i = start === undefined ? 0n : asInt(start, 'enumerate');
      const items: Value[] = [];
      for (const item of iterate(v!)) items.push({ kind: 'tuple', items: [i++, item] });
      return { kind: 'list', items };
    }),
  ],
  [
    'zip',
    builtin('zip', (a) => {
      const lists = a.args.map((v) => [...iterate(v)]);
      const n = lists.length === 0 ? 0 : Math.min(...lists.map((l) => l.length));
      return {
        kind: 'list',
        items: Array.from({ length: n }, (_, i): Value => ({
          kind: 'tuple',
          items: lists.map((l) => l[i]!),
        })),
      };
    }),
  ],
  [
    'sorted',
    builtin('sorted', (a) => {
      const items = [...iterate(arity('sorted', a, 1)[0]!)];
      sortItems(items, truthy(a.keywords.get('reverse') ?? false));
      return { kind: 'list', items };
    }),
  ],
  [
    'reversed',
    builtin('reversed', (a) => ({
      kind: 'list',
      items: [...iterate(arity('reversed', a, 1)[0]!)].reverse(),
    })),
  ],
  [
    'isinstance',
    builtin('isinstance', (a) => {
      const [v, cls] = arity('isinstance', a, 2);
      return isInstance(v!, cls!);
    }),
  ],
  ...Object.keys(EXCEPTION_PARENTS).map((name): [string, Value] => [
    name,
    { kind: 'exceptionClass', name },
  ]),
]);

// ---- methods of built-in types ----------------------------------------------

const bound = (self: Value, name: string, call: (a: Args) => Value): PyBound => ({
  kind: 'bound',
  self,
  name,
  call,
});

function strip(s: string, chars: Value | undefined, left: boolean, right: boolean): string {
  const set = chars === undefined || chars === null ? ' \t\n\r\f\v' : String(chars);
  let start = 0;
  let end = s.length;
  if (left) while (start < end && set.includes(s[start]!)) start++;
  if (right) while (end > start && set.includes(s[end - 1]!)) end--;
  return s.slice(start, end);
}

function split(s: string, sep: Value | undefined, max: Value | undefined): string[] {
  const limit = max === undefined || max === null ? -1 : Number(asInt(max, 'split'));
  if (sep === undefined || sep === null) {
    const parts = s
      .trim()
      .split(/\s+/)
      .filter((p) => p !== '');
    if (limit < 0 || parts.length <= limit + 1) return parts;
    return [...parts.slice(0, limit), parts.slice(limit).join(' ')];
  }
  const separator = String(sep);
  if (separator === '') raise('ValueError', 'empty separator', 'pyValue', { name: 'split' });
  const parts = s.split(separator);
  if (limit < 0 || parts.length <= limit + 1) return parts;
  return [...parts.slice(0, limit), parts.slice(limit).join(separator)];
}

/** `'{} is {:.1f}'.format(a, b)`. */
function strFormat(template: string, a: Args): string {
  let auto = 0;
  return template.replace(
    /\{\{|\}\}|\{([^{}!:]*)(?:!([rs]))?(?::([^{}]*))?\}/g,
    (whole, field: string | undefined, conv: string | undefined, spec: string | undefined) => {
      if (whole === '{{') return '{';
      if (whole === '}}') return '}';
      let v: Value | undefined;
      if (field === undefined || field === '') v = a.args[auto++];
      else if (/^\d+$/.test(field)) v = a.args[Number(field)];
      else v = a.keywords.get(field);
      if (v === undefined)
        raise('IndexError', 'format index out of range', 'pyValue', { name: 'format' });
      if (conv === 'r') v = repr(v!);
      else if (conv === 's') v = toStr(v!);
      return spec ? formatValue(v!, spec) : toStr(v!);
    },
  );
}

function strMethod(s: string, name: string): PyBound | null {
  const m = (call: (a: Args) => Value) => bound(s, name, call);
  switch (name) {
    case 'upper':
      return m(() => s.toUpperCase());
    case 'lower':
      return m(() => s.toLowerCase());
    case 'strip':
      return m((a) => strip(s, a.args[0], true, true));
    case 'lstrip':
      return m((a) => strip(s, a.args[0], true, false));
    case 'rstrip':
      return m((a) => strip(s, a.args[0], false, true));
    case 'split':
      return m((a) => ({
        kind: 'list',
        items: split(
          s,
          a.args[0] ?? a.keywords.get('sep'),
          a.args[1] ?? a.keywords.get('maxsplit'),
        ),
      }));
    case 'join':
      return m((a) =>
        [...iterate(arity('join', a, 1)[0]!)]
          .map((v) => (typeof v === 'string' ? v : typeError('join')))
          .join(s),
      );
    case 'replace':
      return m((a) => {
        const [from, to, count] = arity('replace', a, 2, 3);
        let n = count === undefined ? -1 : Number(asInt(count, 'replace'));
        const parts = s.split(String(from));
        let out = parts[0]!;
        for (let i = 1; i < parts.length; i++)
          out += (n-- !== 0 ? String(to) : String(from)) + parts[i];
        return out;
      });
    case 'startswith':
      return m((a) => s.startsWith(String(arity('startswith', a, 1)[0])));
    case 'endswith':
      return m((a) => s.endsWith(String(arity('endswith', a, 1)[0])));
    case 'find':
      return m((a) => BigInt(s.indexOf(String(arity('find', a, 1)[0]))));
    case 'count':
      return m((a) => BigInt(s.split(String(arity('count', a, 1)[0])).length - 1));
    case 'format':
      return m((a) => strFormat(s, a));
    case 'encode':
      return m(() => ({ kind: 'bytes', data: encodeUtf8(s) }));
    case 'isdigit':
      return m(() => s.length > 0 && /^\d+$/.test(s));
  }
  return null;
}

function bytesMethod(self: PyBytes, name: string): PyBound | null {
  const m = (call: (a: Args) => Value) => bound(self, name, call);
  switch (name) {
    case 'decode':
      return m(() => decodeUtf8(self.data));
    case 'strip':
      return m((a) => ({
        kind: 'bytes',
        data: strip(
          self.data,
          a.args[0] && a.args[0] !== null ? toBytes(a.args[0], 'strip') : undefined,
          true,
          true,
        ),
      }));
    case 'startswith':
      return m((a) => self.data.startsWith(toBytes(arity('startswith', a, 1)[0]!, 'startswith')));
  }
  return null;
}

function listMethod(list: PyList, name: string): PyBound | null {
  const m = (call: (a: Args) => Value) => bound(list, name, call);
  const items = list.items;
  const find = (v: Value) => {
    const i = items.findIndex((x) => pyEq(x, v));
    if (i < 0) raise('ValueError', 'value not in list', 'pyValue', { name });
    return i;
  };
  switch (name) {
    case 'append':
      return m((a) => (items.push(arity('append', a, 1)[0]!), null));
    case 'extend':
      return m((a) => (items.push(...iterate(arity('extend', a, 1)[0]!)), null));
    case 'insert':
      return m((a) => {
        const [i, v] = arity('insert', a, 2);
        let at = Number(asInt(i!, 'insert'));
        if (at < 0) at = Math.max(0, items.length + at);
        items.splice(Math.min(at, items.length), 0, v!);
        return null;
      });
    case 'pop':
      return m((a) => {
        const [i] = arity('pop', a, 0, 1);
        if (items.length === 0)
          raise('IndexError', 'pop from empty list', 'indexOutOfRange', { index: 0, length: 0 });
        const at = i === undefined ? items.length - 1 : Number(asInt(i, 'pop'));
        const index = at < 0 ? items.length + at : at;
        if (index < 0 || index >= items.length)
          raise('IndexError', 'pop index out of range', 'indexOutOfRange', {
            index: at,
            length: items.length,
          });
        return items.splice(index, 1)[0]!;
      });
    case 'remove':
      return m((a) => (items.splice(find(arity('remove', a, 1)[0]!), 1), null));
    case 'index':
      return m((a) => BigInt(find(arity('index', a, 1)[0]!)));
    case 'count':
      return m((a) => BigInt(items.filter((x) => pyEq(x, arity('count', a, 1)[0]!)).length));
    case 'clear':
      return m(() => (items.splice(0), null));
    case 'reverse':
      return m(() => (items.reverse(), null));
    case 'sort':
      return m((a) => (sortItems(items, truthy(a.keywords.get('reverse') ?? false)), null));
    case 'copy':
      return m(() => ({ kind: 'list', items: [...items] }));
  }
  return null;
}

/** A method of a str, bytes or list (`'a'.upper`, `xs.append`), or null. */
export function callBuiltinMethod(v: Value, name: string): PyBound | null {
  if (typeof v === 'string') return strMethod(v, name);
  if (v !== null && typeof v === 'object') {
    if (v.kind === 'list') return listMethod(v, name);
    if (v.kind === 'bytes') return bytesMethod(v, name);
  }
  return null;
}
