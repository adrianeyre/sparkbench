import type { Stmt } from './ast';

/**
 * Python values (ADR-0061). Plain JavaScript values where they fit: an int is
 * a `bigint` (Python ints never overflow), a float a `number`, a bool a
 * `boolean`, a str a `string` and None `null`. Everything else is an object
 * with a `kind`.
 */

/** Ends the slice: sleep until a time, or give the solver a turn. */
export interface Suspend {
  readonly type: 'delay' | 'budget';
  readonly resumeAt: number;
}
export type Gen<T> = Generator<Suspend, T, void>;

export interface PyBytes {
  readonly kind: 'bytes';
  /** One character per byte (0–255). */
  readonly data: string;
}
export interface PyList {
  readonly kind: 'list';
  items: Value[];
}
export interface PyTuple {
  readonly kind: 'tuple';
  readonly items: readonly Value[];
}
export interface PyRange {
  readonly kind: 'range';
  readonly start: bigint;
  readonly stop: bigint;
  readonly step: bigint;
}
export interface PyFunction {
  readonly kind: 'function';
  readonly name: string;
  readonly def: Extract<Stmt, { kind: 'def' }>;
  readonly defaults: readonly Value[];
  /** The enclosing function's frame, for nested functions. */
  readonly closure: Frame | null;
  /** The globals of the module it was defined in (ADR-0083): absent means the Program's. */
  readonly globals?: Map<string, Value>;
}
/** Arguments as given: positional, then keyword. */
export interface Args {
  readonly args: readonly Value[];
  readonly keywords: ReadonlyMap<string, Value>;
}
export interface PyBuiltin {
  readonly kind: 'builtin';
  readonly name: string;
  readonly call: (a: Args) => Value | Gen<Value>;
}
export interface PyModule {
  readonly kind: 'module';
  readonly name: string;
  readonly attrs: ReadonlyMap<string, Value>;
}
/** A class provided by a module (`Pin`, `LED`, `Serial` …). Users can't define classes. */
export interface PyClass {
  readonly kind: 'class';
  readonly name: string;
  /** Constants and static members (`Pin.OUT`). */
  readonly attrs: ReadonlyMap<string, Value>;
  /** Builds an instance from the constructor's arguments. */
  readonly construct: (a: Args) => Value | Gen<Value>;
  /** Methods, called with the instance first. */
  readonly methods: ReadonlyMap<string, (self: PyObject, a: Args) => Value | Gen<Value>>;
  /** Properties (`button.is_pressed`, `led.value = 1`). */
  readonly properties?: ReadonlyMap<
    string,
    {
      readonly get: (self: PyObject) => Value | Gen<Value>;
      readonly set?: (self: PyObject, value: Value) => Value | Gen<Value>;
    }
  >;
  /** Calling the instance (`pin()`, `pin(1)` on a MicroPython Pin). */
  readonly callable?: (self: PyObject, a: Args) => Value | Gen<Value>;
  /**
   * Indexing the instance like a list: `np[0] = (255, 0, 0)` on a NeoPixel
   * strip, `data['t']` on a parsed JSON object; `len()`, `in` and `for` too.
   */
  readonly items?: PyItems;
  /** How `print` and `repr` show the instance, when not `<Name>`. */
  readonly repr?: (self: PyObject) => string;
}
/** A class's item access (`PyClass.items`). */
export interface PyItems {
  get(self: PyObject, index: Value): Value;
  set?(self: PyObject, index: Value, value: Value): void;
  length(self: PyObject): number;
  /** The values `for` and `in` see (a JSON object's keys, a strip's pixels). */
  values(self: PyObject): readonly Value[];
}
export interface PyObject {
  readonly kind: 'object';
  readonly cls: PyClass;
  /** The instance's own state, owned by its class. */
  readonly state: Record<string, unknown>;
}
export interface PyBound {
  readonly kind: 'bound';
  readonly self: Value;
  readonly name: string;
  readonly call: (a: Args) => Value | Gen<Value>;
}
/** A built-in exception class, such as `ValueError`. */
export interface PyExceptionClass {
  readonly kind: 'exceptionClass';
  readonly name: string;
}
export interface PyExceptionValue {
  readonly kind: 'exception';
  readonly type: string;
  readonly args: readonly Value[];
  /** How the UI words it when nothing catches it: a runtime error code and its data. */
  readonly report?: {
    readonly code: string;
    readonly data: Readonly<Record<string, string | number>>;
  };
}

export type Value =
  | null
  | boolean
  | bigint
  | number
  | string
  | PyBytes
  | PyList
  | PyTuple
  | PyRange
  | PyFunction
  | PyBuiltin
  | PyModule
  | PyClass
  | PyObject
  | PyBound
  | PyExceptionClass
  | PyExceptionValue;

/** A function call's local variables. */
export interface Frame {
  readonly locals: Map<string, Value>;
  /** Names that are local to this function (assigned in it). */
  readonly localNames: ReadonlySet<string>;
  readonly parent: Frame | null;
}

/** Built-in exception classes and what each one is a kind of. */
export const EXCEPTION_PARENTS: Readonly<Record<string, string | null>> = {
  BaseException: null,
  Exception: 'BaseException',
  KeyboardInterrupt: 'BaseException',
  ArithmeticError: 'Exception',
  ZeroDivisionError: 'ArithmeticError',
  OverflowError: 'ArithmeticError',
  LookupError: 'Exception',
  IndexError: 'LookupError',
  KeyError: 'LookupError',
  ValueError: 'Exception',
  TypeError: 'Exception',
  NameError: 'Exception',
  AttributeError: 'Exception',
  OSError: 'Exception',
  ImportError: 'Exception',
  RuntimeError: 'Exception',
  NotImplementedError: 'RuntimeError',
  RecursionError: 'RuntimeError',
  AssertionError: 'Exception',
  // `onewire.OneWireError` (#238): no device answered a reset.
  OneWireError: 'Exception',
  // w1thermsensor's errors on the Pi-style board (#238).
  W1ThermSensorError: 'Exception',
  NoSensorFoundError: 'W1ThermSensorError',
  SensorNotReadyError: 'W1ThermSensorError',
};

export function isSubclass(type: string, of: string): boolean {
  for (let t: string | null | undefined = type; t; t = EXCEPTION_PARENTS[t])
    if (t === of) return true;
  return false;
}

/** A Python exception in flight. */
export class PyError extends Error {
  constructor(readonly value: PyExceptionValue) {
    super(`${value.type}: ${value.args.map((a) => toStr(a)).join(', ')}`);
  }
}

/** Raises a built-in exception, with how the UI should word it if nothing catches it. */
export function raise(
  type: string,
  message: string,
  code?: string,
  data: Readonly<Record<string, string | number>> = {},
): never {
  throw new PyError({
    kind: 'exception',
    type,
    args: message === '' ? [] : [message],
    ...(code !== undefined && { report: { code, data } }),
  });
}

export const typeError = (operation: string): never =>
  raise('TypeError', `unsupported types for ${operation}`, 'pyType', { operation });

export function typeName(v: Value): string {
  if (v === null) return 'NoneType';
  switch (typeof v) {
    case 'boolean':
      return 'bool';
    case 'bigint':
      return 'int';
    case 'number':
      return 'float';
    case 'string':
      return 'str';
  }
  switch (v.kind) {
    case 'bytes':
    case 'list':
    case 'tuple':
    case 'range':
    case 'function':
    case 'module':
      return v.kind;
    case 'builtin':
    case 'bound':
      return 'function';
    case 'class':
    case 'exceptionClass':
      return 'type';
    case 'object':
      return v.cls.name;
    case 'exception':
      return v.type;
  }
}

export function truthy(v: Value): boolean {
  if (v === null) return false;
  switch (typeof v) {
    case 'boolean':
      return v;
    case 'bigint':
      return v !== 0n;
    case 'number':
      return v !== 0;
    case 'string':
      return v.length > 0;
  }
  switch (v.kind) {
    case 'bytes':
      return v.data.length > 0;
    case 'list':
    case 'tuple':
      return v.items.length > 0;
    case 'range':
      return rangeLength(v) > 0;
    case 'object':
      return v.cls.items ? v.cls.items.length(v) > 0 : true;
    default:
      return true;
  }
}

export function rangeLength(r: PyRange): number {
  const { start, stop, step } = r;
  if (step > 0n) return stop > start ? Number((stop - start + step - 1n) / step) : 0;
  return start > stop ? Number((start - stop - step - 1n) / -step) : 0;
}

// ---- text ------------------------------------------------------------------

/** A float as Python prints it: `1.0`, `0.5`, `1e-05`, `1e+16`, `inf`. */
export function floatRepr(v: number): string {
  if (Number.isNaN(v)) return 'nan';
  if (!Number.isFinite(v)) return v > 0 ? 'inf' : '-inf';
  if (v === 0) return Object.is(v, -0) ? '-0.0' : '0.0';
  const exponent = Math.floor(Math.log10(Math.abs(v)));
  if (exponent < -4 || exponent >= 16) {
    const [mantissa, e] = v.toExponential().split('e') as [string, string];
    const sign = e.startsWith('-') ? '-' : '+';
    const digits = e.replace(/^[+-]/, '').padStart(2, '0');
    return `${mantissa}e${sign}${digits}`;
  }
  const s = String(v);
  return /[.e]/.test(s) ? s : `${s}.0`;
}

function quote(s: string): string {
  const q = s.includes("'") && !s.includes('"') ? '"' : "'";
  let out = q;
  for (const c of s) {
    const code = c.charCodeAt(0);
    if (c === '\\') out += '\\\\';
    else if (c === q) out += `\\${q}`;
    else if (c === '\n') out += '\\n';
    else if (c === '\r') out += '\\r';
    else if (c === '\t') out += '\\t';
    else if (code < 0x20 || code === 0x7f) out += `\\x${code.toString(16).padStart(2, '0')}`;
    else out += c;
  }
  return out + q;
}

export function bytesRepr(data: string): string {
  const q = data.includes("'") && !data.includes('"') ? '"' : "'";
  let out = `b${q}`;
  for (const c of data) {
    const code = c.charCodeAt(0);
    if (c === '\\') out += '\\\\';
    else if (c === q) out += `\\${q}`;
    else if (c === '\n') out += '\\n';
    else if (c === '\r') out += '\\r';
    else if (c === '\t') out += '\\t';
    else if (code < 0x20 || code >= 0x7f) out += `\\x${code.toString(16).padStart(2, '0')}`;
    else out += c;
  }
  return out + q;
}

export function repr(v: Value): string {
  if (typeof v === 'string') return quote(v);
  if (v !== null && typeof v === 'object') {
    switch (v.kind) {
      case 'list':
        return `[${v.items.map(repr).join(', ')}]`;
      case 'tuple':
        return v.items.length === 1
          ? `(${repr(v.items[0]!)},)`
          : `(${v.items.map(repr).join(', ')})`;
      case 'exception':
        return `${v.type}(${v.args.map(repr).join(', ')})`;
    }
  }
  return toStr(v);
}

export function toStr(v: Value): string {
  if (v === null) return 'None';
  switch (typeof v) {
    case 'boolean':
      return v ? 'True' : 'False';
    case 'bigint':
      return v.toString();
    case 'number':
      return floatRepr(v);
    case 'string':
      return v;
  }
  switch (v.kind) {
    case 'bytes':
      return bytesRepr(v.data);
    case 'list':
    case 'tuple':
      return repr(v);
    case 'range':
      return v.step === 1n
        ? `range(${v.start}, ${v.stop})`
        : `range(${v.start}, ${v.stop}, ${v.step})`;
    case 'function':
      return `<function ${v.name}>`;
    case 'builtin':
    case 'bound':
      return `<function ${v.name}>`;
    case 'module':
      return `<module '${v.name}'>`;
    case 'class':
    case 'exceptionClass':
      return `<class '${v.name}'>`;
    case 'object':
      return v.cls.repr?.(v) ?? `<${v.cls.name}>`;
    case 'exception':
      // OSError(5, 'EIO') prints as on a board: [Errno 5] EIO.
      if (isSubclass(v.type, 'OSError') && v.args.length === 2 && typeof v.args[0] === 'bigint')
        return `[Errno ${v.args[0]}] ${toStr(v.args[1]!)}`;
      return v.args.length === 1
        ? toStr(v.args[0]!)
        : v.args.length === 0
          ? ''
          : repr({ kind: 'tuple', items: v.args });
  }
}

/** Fixed-point text with `digits` decimals, Python style (round half to even on the binary value). */
function fixed(v: number, digits: number): string {
  if (!Number.isFinite(v)) return floatRepr(v);
  return v.toFixed(Math.min(100, digits));
}

function exponential(v: number, digits: number, upper: boolean): string {
  if (!Number.isFinite(v)) return floatRepr(v);
  const [mantissa, e] = v.toExponential(Math.min(100, digits)).split('e') as [string, string];
  const sign = e.startsWith('-') ? '-' : '+';
  const text = `${mantissa}e${sign}${e.replace(/^[+-]/, '').padStart(2, '0')}`;
  return upper ? text.toUpperCase() : text;
}

/**
 * Applies a format spec (`{x:5.2f}`, `format(x, '08b')`): fill, alignment,
 * sign, `0`, width, `,`, precision and the types b c d e f g o s x X %.
 */
export function formatValue(v: Value, spec: string): string {
  const m =
    /^(?:(.)?([<>^=]))?([+\- ])?(#)?(0)?(\d+)?([,_])?(?:\.(\d+))?([bcdeEfFgGosxX%n])?$/s.exec(spec);
  if (!m) raise('ValueError', `invalid format spec ${spec}`, 'pyValue', { name: 'format' });
  const [, fillIn, alignIn, signIn, alt, zero, widthIn, group, precisionIn, typeIn] = m;
  const isInt = typeof v === 'bigint' || typeof v === 'boolean';
  const isNumber = isInt || typeof v === 'number';
  const type = typeIn ?? '';
  const precision = precisionIn === undefined ? undefined : Number(precisionIn);
  let body: string;
  let negative = false;
  if (type === 's' || (!isNumber && type === '')) {
    if (isNumber && type === 's') typeError('format');
    body = toStr(v);
    if (precision !== undefined) body = body.slice(0, precision);
  } else {
    if (!isNumber) typeError('format');
    const n = typeof v === 'boolean' ? (v ? 1n : 0n) : (v as bigint | number);
    if ('bcdoxXn'.includes(type) && type !== '') {
      if (typeof n !== 'bigint') typeError('format');
      negative = n < 0n;
      const abs = negative ? -n : n;
      const radix = type === 'b' ? 2 : type === 'o' ? 8 : type === 'x' || type === 'X' ? 16 : 10;
      if (type === 'c') body = String.fromCharCode(Number(abs));
      else body = abs.toString(radix);
      if (type === 'X') body = body.toUpperCase();
      if (alt && radix !== 10) body = `0${type === 'X' ? 'X' : type === 'x' ? 'x' : type}${body}`;
    } else {
      const f = Number(n);
      negative = f < 0 || Object.is(f, -0);
      const abs = Math.abs(f);
      switch (type) {
        case 'f':
        case 'F':
          body = fixed(abs, precision ?? 6);
          break;
        case 'e':
        case 'E':
          body = exponential(abs, precision ?? 6, type === 'E');
          break;
        case '%':
          body = `${fixed(abs * 100, precision ?? 6)}%`;
          break;
        case 'g':
        case 'G': {
          const p = Math.max(1, precision ?? 6);
          const exp = abs === 0 ? 0 : Math.floor(Math.log10(abs));
          body =
            exp < -4 || exp >= p
              ? exponential(abs, p - 1, type === 'G').replace(/\.?0+e/, 'e')
              : fixed(abs, Math.max(0, p - 1 - exp)).replace(/\.?0+$/, '');
          if (alt) body = fixed(abs, Math.max(0, p - 1 - exp));
          break;
        }
        default:
          if (typeof n === 'bigint') body = (negative ? -n : n).toString();
          else body = precision === undefined ? floatRepr(abs) : fixed(abs, precision);
      }
    }
    if (group) {
      const [whole, frac] = body.split('.') as [string, string | undefined];
      if (/^\d+$/.test(whole))
        body =
          whole.replace(/\B(?=(\d{3})+(?!\d))/g, group) + (frac !== undefined ? `.${frac}` : '');
    }
  }
  const sign = isNumber ? (negative ? '-' : signIn === '+' ? '+' : signIn === ' ' ? ' ' : '') : '';
  const width = widthIn === undefined ? 0 : Number(widthIn);
  const fill = fillIn ?? (zero && !alignIn ? '0' : ' ');
  const align = alignIn ?? (zero ? '=' : isNumber ? '>' : '<');
  const length = sign.length + body.length;
  if (length >= width) return sign + body;
  const pad = width - length;
  switch (align) {
    case '<':
      return sign + body + fill.repeat(pad);
    case '^':
      return fill.repeat(Math.floor(pad / 2)) + sign + body + fill.repeat(Math.ceil(pad / 2));
    case '=':
      return sign + fill.repeat(pad) + body;
    default:
      return fill.repeat(pad) + sign + body;
  }
}

/** `'%d %s' % (a, b)` formatting. */
export function percentFormat(format: string, values: Value): string {
  const list =
    values !== null && typeof values === 'object' && values.kind === 'tuple'
      ? values.items
      : [values];
  let next = 0;
  const out = format.replace(
    /%([-+ 0#]*)(\d+)?(?:\.(\d+))?([diouxXeEfFgGcrs%])/g,
    (
      _whole,
      flags: string,
      width: string | undefined,
      precision: string | undefined,
      type: string,
    ) => {
      if (type === '%') return '%';
      if (next >= list.length)
        raise('TypeError', 'not enough arguments for format string', 'pyType', { operation: '%' });
      const value = list[next++]!;
      const t = type === 'i' || type === 'u' ? 'd' : type === 'r' ? 's' : type;
      const align = flags.includes('-') ? '<' : '';
      const sign = flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '';
      const zero = flags.includes('0') && !align ? '0' : '';
      const text = type === 'r' ? repr(value) : undefined;
      if (text !== undefined) return formatValue(text, `${align}${width ?? ''}`);
      const v = t === 'd' && typeof value === 'number' ? BigInt(Math.trunc(value)) : value;
      return formatValue(
        v,
        `${align}${sign}${flags.includes('#') ? '#' : ''}${zero}${width ?? ''}${precision === undefined ? '' : `.${precision}`}${t}`,
      );
    },
  );
  if (next < list.length)
    raise('TypeError', 'not all arguments converted', 'pyType', { operation: '%' });
  return out;
}
