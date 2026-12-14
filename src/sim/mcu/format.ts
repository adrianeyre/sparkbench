/**
 * `Serial.print` text, matching the Arduino core's `Print` class on the Uno
 * (where `double` is a 32-bit float, so float printing rounds in float).
 */

const f = Math.fround;

/** `printNumber`: an unsigned 32-bit value in a base (bases below 2 print in decimal). */
export function formatUnsignedNumber(n: number, base: number): string {
  let b = base & 0xff;
  if (b < 2) b = 10;
  let v = n >>> 0;
  let out = '';
  do {
    const c = v % b;
    v = Math.floor(v / b);
    out = String.fromCharCode(c < 10 ? 48 + c : 55 + c) + out;
  } while (v > 0);
  return out;
}

/** `print(long, base)`: decimal is signed; other bases print the unsigned 32-bit pattern. */
export function formatSigned(v: number, base = 10): string {
  if (base === 0) return String.fromCharCode(v & 0xff);
  if (base === 10) return v < 0 ? `-${formatUnsignedNumber(-v, 10)}` : formatUnsignedNumber(v, 10);
  return formatUnsignedNumber(v >>> 0, base);
}

/** `print(unsigned long, base)`. */
export function formatUnsigned(v: number, base = 10): string {
  if (base === 0) return String.fromCharCode(v & 0xff);
  return formatUnsignedNumber(v, base);
}

/** `printFloat(number, digits)`: rounds to `digits` decimal places (default 2). */
export function formatFloat(value: number, digits = 2): string {
  let number = f(value);
  const places = digits & 0xff;
  if (Number.isNaN(number)) return 'nan';
  if (!Number.isFinite(number)) return 'inf';
  if (number > 4294967040) return 'ovf';
  if (number < -4294967040) return 'ovf';
  let out = '';
  if (number < 0) {
    out += '-';
    number = -number;
  }
  let rounding = f(0.5);
  for (let i = 0; i < places; i++) rounding = f(rounding / 10);
  number = f(number + rounding);
  const intPart = Math.trunc(number) >>> 0;
  let remainder = f(number - intPart);
  out += formatUnsignedNumber(intPart, 10);
  if (places > 0) out += '.';
  for (let i = 0; i < places; i++) {
    remainder = f(remainder * 10);
    const digit = Math.trunc(remainder) & 0xffff;
    out += formatUnsignedNumber(digit, 10);
    remainder = f(remainder - digit);
  }
  return out;
}
