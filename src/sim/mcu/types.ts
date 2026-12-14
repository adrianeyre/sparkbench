/**
 * The value types of the C subset, with Arduino Uno (AVR) sizes, and the
 * conversion rules between them. Every value is held as a JavaScript number,
 * already wrapped to its type's range.
 */

/**
 * `int` is 16-bit signed, `uint` 16-bit unsigned, `long` 32-bit signed, `ulong`
 * 32-bit unsigned. A `String` (ADR-0068) is held as a handle the machine
 * looks its text up by; handle 0 is the empty String, so zeroed memory is "".
 */
export type Scalar =
  'bool' | 'char' | 'byte' | 'int' | 'uint' | 'long' | 'ulong' | 'float' | 'String';
/** The number types: every Scalar but `String`. */
export type Num = Exclude<Scalar, 'String'>;
export type ValueType = Scalar | 'void';
/** The types arithmetic is done in, after promotion. */
export type Arith = 'int' | 'uint' | 'long' | 'ulong' | 'float';

export const SIZE_OF: Record<Scalar, number> = {
  bool: 1,
  char: 1,
  byte: 1,
  int: 2,
  uint: 2,
  long: 4,
  ulong: 4,
  float: 4,
  // The String object on an AVR: a pointer, a capacity and a length.
  String: 6,
};

/** Type names as a learner writes them, for diagnostics. */
export const TYPE_NAME: Record<ValueType, string> = {
  bool: 'bool',
  char: 'char',
  byte: 'byte',
  int: 'int',
  uint: 'unsigned int',
  long: 'long',
  ulong: 'unsigned long',
  float: 'float',
  String: 'String',
  void: 'void',
};

export const isInteger = (t: Scalar): boolean => t !== 'float' && t !== 'String';

/** Whether a type is a number (not a `String`). */
export const isNum = (t: Scalar): t is Num => t !== 'String';

/** Integer promotion: bool, char and byte become int. */
export function promote(t: Num): Arith {
  return t === 'bool' || t === 'char' || t === 'byte' ? 'int' : t;
}

/** The usual arithmetic conversions on AVR (16-bit int, 32-bit long, float = double). */
export function common(a: Num, b: Num): Arith {
  const x = promote(a);
  const y = promote(b);
  if (x === 'float' || y === 'float') return 'float';
  if (x === 'ulong' || y === 'ulong') return 'ulong';
  // long can hold every 16-bit unsigned value, so unsigned int with long is long.
  if (x === 'long' || y === 'long') return 'long';
  if (x === 'uint' || y === 'uint') return 'uint';
  return 'int';
}

/** Converts a number (of any type) to `t`, wrapping integers as AVR does. */
export function convert(t: Scalar, v: number): number {
  switch (t) {
    case 'bool':
      return v !== 0 ? 1 : 0;
    case 'char':
      return (v << 24) >> 24;
    case 'byte':
      return v & 0xff;
    case 'int':
      return (v << 16) >> 16;
    case 'uint':
      return v & 0xffff;
    case 'long':
      return v | 0;
    case 'ulong':
      return v >>> 0;
    case 'float':
      return Math.fround(v);
    case 'String':
      return v;
  }
}

/** Whether every value of `from` is already a valid value of `to` (no conversion needed). */
export function fitsIn(from: Scalar, to: Scalar): boolean {
  if (from === to) return true;
  if (to === 'float' || to === 'String') return false;
  if (from === 'float' || from === 'String') return false;
  const range: Record<Exclude<Num, 'float'>, [number, number]> = {
    bool: [0, 1],
    char: [-128, 127],
    byte: [0, 255],
    int: [-32768, 32767],
    uint: [0, 65535],
    long: [-2147483648, 2147483647],
    ulong: [0, 4294967295],
  };
  const [a, b] = range[from];
  const [c, d] = range[to];
  // bool is not "wrapped": converting 2 to bool gives 1, so only bool fits bool.
  if (to === 'bool') return false;
  return a >= c && b <= d;
}
