import { describe, expect, it } from 'vitest';
import { formatFloat, formatSigned, formatUnsigned } from './format';
import { serialOf } from './testing';

describe('Serial.print formatting (as the Arduino core)', () => {
  it('prints integers in decimal, and in other bases as the unsigned 32-bit pattern', () => {
    expect(formatSigned(-5)).toBe('-5');
    expect(formatSigned(255, 16)).toBe('FF');
    expect(formatSigned(-1, 16)).toBe('FFFFFFFF');
    expect(formatSigned(5, 2)).toBe('101');
    expect(formatSigned(8, 8)).toBe('10');
    expect(formatSigned(65, 0)).toBe('A');
    expect(formatUnsigned(4294967295)).toBe('4294967295');
    expect(formatUnsigned(0, 2)).toBe('0');
  });

  it('prints floats rounded to 2 places by default, or as many as asked', () => {
    expect(formatFloat(3.14159)).toBe('3.14');
    expect(formatFloat(3.14159, 4)).toBe('3.1416');
    expect(formatFloat(2.5, 0)).toBe('3');
    expect(formatFloat(-1.5)).toBe('-1.50');
    expect(formatFloat(0)).toBe('0.00');
    expect(formatFloat(1e10)).toBe('ovf');
    expect(formatFloat(-1e10)).toBe('ovf');
    expect(formatFloat(Infinity)).toBe('inf');
    expect(formatFloat(NaN)).toBe('nan');
  });

  it('formats each type from a program', () => {
    expect(
      serialOf(
        'byte b = 200; bool t = true; char c = 66; unsigned int u = 65535; long l = -70000; float f = 1.0 / 3;' +
          'Serial.print(b); Serial.print(" "); Serial.print(t); Serial.print(" "); Serial.print(c); Serial.print(" ");' +
          'Serial.print(u); Serial.print(" "); Serial.print(l); Serial.print(" "); Serial.print(f); Serial.print(" ");' +
          'Serial.print(f, 5); Serial.print(" "); Serial.print(255, BIN); Serial.print(" "); Serial.print(255, OCT); Serial.print(" ");' +
          'Serial.print(b, HEX); Serial.print(" "); Serial.print(-1, HEX); Serial.print(" "); Serial.print(c, DEC);',
      ),
    ).toBe('200 1 B 65535 -70000 0.33 0.33333 11111111 377 C8 FFFFFFFF 66');
  });

  it('prints strings with escapes, F() strings and line endings', () => {
    expect(
      serialOf(
        'Serial.print("a\\tb\\"c\\\\"); Serial.println(); Serial.println(F("hi")); Serial.println("x" "y");',
      ),
    ).toBe('a\tb"c\\\r\nhi\r\nxy\r\n');
  });

  it('prints with Serial.begin optional, as the Board does', () => {
    expect(serialOf('Serial.begin(9600); Serial.println(1);')).toBe('1\r\n');
  });
});
