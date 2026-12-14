import { describe, expect, it } from 'vitest';
import { linesOf, serialOf } from './testing';

/**
 * Acceptance (#98): each supported statement, operator and type has a test
 * with its expected result, and integer arithmetic follows Arduino Uno widths.
 * Programs print their results with Serial.println; we compare the text.
 */

const print = (...exprs: string[]): string => exprs.map((e) => `Serial.println(${e});`).join('\n');

describe('types and Uno integer widths', () => {
  it('wraps 16-bit int', () => {
    expect(linesOf('int x = 32767; x++;' + print('x'))).toEqual(['-32768']);
    expect(linesOf('int y = 300 * 300;' + print('y'))).toEqual(['24464']);
    expect(linesOf('int z = -32768; z--;' + print('z'))).toEqual(['32767']);
    // The product is int (wraps) before it is widened to long.
    expect(linesOf('long w = 300 * 300;' + print('w'))).toEqual(['24464']);
  });

  it('keeps 32-bit long', () => {
    expect(linesOf('long z = 300L * 300;' + print('z'))).toEqual(['90000']);
    expect(linesOf('long a = 2147483647L; a++;' + print('a'))).toEqual(['-2147483648']);
    expect(linesOf('long b = 100000L * 100000;' + print('b'))).toEqual(['1410065408']);
  });

  it('wraps unsigned int, unsigned long and byte', () => {
    expect(linesOf('unsigned int u = 0; u--;' + print('u'))).toEqual(['65535']);
    expect(linesOf('unsigned u = 65535; u++;' + print('u'))).toEqual(['0']);
    expect(linesOf('unsigned long ul = 0; ul--;' + print('ul'))).toEqual(['4294967295']);
    expect(linesOf('unsigned long ul = 4294967295UL; ul++;' + print('ul'))).toEqual(['0']);
    expect(linesOf('byte b = 255; b++;' + print('b'))).toEqual(['0']);
    expect(linesOf('byte c = 300; byte d = -1;' + print('c', 'd'))).toEqual(['44', '255']);
    expect(linesOf('byte b = 250; b += 10;' + print('b'))).toEqual(['4']);
  });

  it('stores bool as 0 or 1', () => {
    expect(
      linesOf('bool f = 5; boolean g = 0.0; bool h = true;' + print('f', 'g', 'h', 'false')),
    ).toEqual(['1', '0', '1', '0']);
  });

  it('has a signed 8-bit char that prints as a character', () => {
    expect(linesOf("char c = 'A'; c++; char d = 200;" + print('c', '(int)d', "(int)'A'"))).toEqual([
      'B',
      '-56',
      '65',
    ]);
  });

  it('has 32-bit float (double is float) and truncates on conversion to integers', () => {
    expect(
      linesOf(
        'float f = 1.0 / 3; double d = 2.5; float g = 10 / 4; float h = 10 / 4.0; int i = 3.99; int j = -3.99;' +
          'Serial.println(f, 6);' +
          print('d', 'g', 'h', 'i', 'j'),
      ),
    ).toEqual(['0.333333', '2.50', '2.00', '2.50', '3', '-3']);
    // float has 24 bits of precision: 16777217 is not representable.
    expect(linesOf('float f = 16777217L; long l = f;' + print('l'))).toEqual(['16777216']);
  });

  it('applies the usual arithmetic conversions as on AVR', () => {
    expect(
      linesOf(
        'unsigned int a = 1; int b = -2; long l = -2; unsigned long ul = 1; byte x = 200; byte y = 100; int i = 5; float f = 2;' +
          print('a + b', 'l + a', 'ul + l', 'x + y', 'i / f', '-1 < 0U', '-1L < 0U', '-1 < 0UL'),
      ),
    ).toEqual(['65535', '-1', '4294967295', '300', '2.50', '0', '1', '0']);
  });

  it('types integer literals by size (int, then long), and hex by C rules', () => {
    expect(
      linesOf(
        print(
          'sizeof(32767)',
          'sizeof(32768)',
          'sizeof(0x7FFF)',
          'sizeof(0xFFFF)',
          '0xFFFF',
          'sizeof(1L)',
          'sizeof(1U)',
          'sizeof(1UL)',
        ),
      ),
    ).toEqual(['2', '4', '2', '2', '65535', '4', '2', '4']);
  });

  it('truncates integer division toward zero; % takes the sign of the dividend', () => {
    expect(linesOf(print('7 / 2', '-7 / 2', '7 / -2', '7 % 3', '-7 % 3', '7 % -3'))).toEqual([
      '3',
      '-3',
      '-3',
      '1',
      '-1',
      '1',
    ]);
    expect(linesOf('int a = -32768; int b = -1; int c = a / b;' + print('c'))).toEqual(['-32768']);
  });

  it('supports sizeof on types, variables and arrays', () => {
    expect(
      linesOf(
        print(
          'sizeof(int)',
          'sizeof(long)',
          'sizeof(float)',
          'sizeof(double)',
          'sizeof(byte)',
          'sizeof(bool)',
          'sizeof(char)',
          'sizeof(unsigned long)',
          'sizeof(x)',
          'sizeof(a)',
          'sizeof(b)',
          'sizeof(a) / sizeof(a[0])',
        ),
        'int x; int a[5]; long b[] = {1, 2, 3};',
      ),
    ).toEqual(['2', '4', '4', '4', '1', '1', '1', '4', '2', '10', '12', '5']);
  });

  it('supports const and #define constants', () => {
    expect(
      linesOf(
        print('N', 'sizeof(a)', 'HALF', 'LED'),
        '#define LED 13\n#define HALF (LED / 2)\nconst int N = 3;\nint a[N];',
      ),
    ).toEqual(['3', '6', '6', '13']);
  });

  it('reads decimal, hex, binary, octal, char and float literals', () => {
    expect(
      linesOf(
        print(
          '0x1F',
          '0b101',
          'B101',
          '017',
          '40000',
          "'A'",
          '1.5e2',
          '2e3',
          '1.0f',
          '100UL',
          'true',
        ),
      ),
    ).toEqual(['31', '5', '5', '15', '40000', 'A', '150.00', '2000.00', '1.00', '100', '1']);
  });
});

describe('operators', () => {
  it('does arithmetic, unary and bitwise operators at the promoted width', () => {
    expect(
      linesOf(
        'int a = 6; int b = 4; byte c = 1;' +
          print(
            'a + b',
            'a - b',
            'a * b',
            'a / b',
            'a % b',
            '-a',
            '+a',
            '!a',
            '!0',
            '~0',
            '~0U',
            '~c',
          ),
      ),
    ).toEqual(['10', '2', '24', '1', '2', '-6', '6', '0', '1', '-1', '65535', '-2']);
    expect(
      linesOf(
        'int a = 12; int b = 10; byte c = 1;' +
          print(
            'a & b',
            'a | b',
            'a ^ b',
            '1 << 15',
            '1 << 16',
            '1L << 16',
            '-16 >> 2',
            '40000U >> 1',
            'c << 8',
          ),
      ),
    ).toEqual(['8', '14', '6', '-32768', '0', '65536', '-4', '20000', '256']);
  });

  it('compares and combines with && and || (short-circuit), giving 0 or 1', () => {
    expect(
      linesOf(
        'int c = 0; if (0 && (c = 1)) {} if (1 || (c = 2)) {}' +
          print('c', '2 && 3', '0 || 0', '3 == 3', '3 != 3', '2 < 3', '2 > 3', '3 <= 3', '2 >= 3'),
      ),
    ).toEqual(['0', '1', '0', '1', '0', '1', '0', '1', '0']);
  });

  it('increments and decrements, prefix and postfix', () => {
    expect(
      linesOf(
        'int i = 5; int a = i++; int b = ++i; int c = i--; int d = --i;' +
          print('a', 'b', 'c', 'd', 'i'),
      ),
    ).toEqual(['5', '7', '7', '5', '5']);
    expect(linesOf('float f = 1.5; f++; long l = 0; l--;' + print('f', 'l'))).toEqual([
      '2.50',
      '-1',
    ]);
  });

  it('assigns, with every compound operator, converting to the target type', () => {
    expect(
      linesOf(
        'int x = 10; int a, b;' +
          'x += 5; Serial.println(x); x -= 3; Serial.println(x); x *= 2; Serial.println(x);' +
          'x /= 5; Serial.println(x); x %= 3; Serial.println(x); x <<= 4; Serial.println(x);' +
          'x >>= 2; Serial.println(x); x |= 3; Serial.println(x); x &= 6; Serial.println(x);' +
          'x ^= 5; Serial.println(x); a = b = 7; Serial.println(a + b);' +
          'int i = 10; i *= 2.5; Serial.println(i);',
      ),
    ).toEqual(['15', '12', '24', '4', '1', '16', '4', '7', '6', '3', '14', '25']);
  });

  it('has the conditional operator, casts and function-style casts', () => {
    expect(
      linesOf(
        'int x = 5; float f = 3.7; long big = 70000;' +
          print(
            'x > 3 ? 10 : 20',
            'x > 9 ? 10 : 20',
            '(int)f',
            'int(f)',
            '(float)x / 2',
            'float(x) / 2',
            'long(x) * 10000',
            'byte(300)',
            '(int)big',
            '(bool)7',
            'x > 3 ? 1 : 2.5',
          ),
      ),
    ).toEqual(['10', '20', '3', '3', '2.50', '2.50', '50000', '44', '4464', '1', '1.00']);
  });

  it('evaluates the comma operator left to right', () => {
    expect(linesOf('int i, j; for (i = 0, j = 10; i < j; i++, j--) {}' + print('i', 'j'))).toEqual([
      '5',
      '5',
    ]);
  });
});

describe('statements', () => {
  it('runs if / else if / else', () => {
    const body = (v: number): string =>
      `{ int x = ${v}; if (x < 0) Serial.println("neg"); else if (x == 0) Serial.println("zero"); else { Serial.println("pos"); } }`;
    expect(serialOf(body(-1) + body(0) + body(1))).toBe('neg\r\nzero\r\npos\r\n');
  });

  it('runs while, do … while (at least once) and for loops', () => {
    expect(
      serialOf(
        'int i = 0; while (i < 3) { Serial.print(i); i++; }' +
          'int j = 10; do { Serial.print(j); } while (j < 5);' +
          'for (int k = 0; k < 3; k++) Serial.print(k * 2);',
      ),
    ).toBe('01210024');
  });

  it('breaks and continues the innermost loop only', () => {
    expect(
      serialOf(
        'for (int i = 0; i < 3; i++) { for (int j = 0; j < 10; j++) { if (j == 2) break; if (j == 0) continue; Serial.print(i); Serial.print(j); } }' +
          'int n = 0; while (true) { n++; if (n > 4) break; }  Serial.print(n);',
      ),
    ).toBe('0111215');
  });

  it('switches with fall-through, default and break', () => {
    const sw = (v: number): string =>
      `switch (${v}) { case 1: Serial.print("one "); case 2: Serial.print("two "); break; case 3: { Serial.print("three "); break; } default: Serial.print("other "); }`;
    expect(serialOf(sw(1) + sw(2) + sw(3) + sw(9))).toBe('one two two three other ');
    expect(serialOf('long v = 70000; switch (v) { case 70000: Serial.print("big"); break; }')).toBe(
      'big',
    );
    expect(
      serialOf('for (int i = 0; i < 3; i++) { switch (i) { case 1: continue; } Serial.print(i); }'),
    ).toBe('02');
  });

  it('has functions with parameters passed by value, return values and recursion', () => {
    const globals =
      'long fact(int n) { if (n <= 1) return 1; return n * fact(n - 1); }\n' +
      'int fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }\n' +
      'void bump(int v) { v++; }\n' +
      'void early(int v) { if (v > 0) return; Serial.println("not positive"); }\n' +
      'int twice(int v);\n' +
      'int twice(int v) { return v * 2; }';
    expect(
      linesOf(
        'int v = 1; bump(v); early(1); early(-1);' + print('fact(10)', 'fib(15)', 'v', 'twice(21)'),
        globals,
      ),
    ).toEqual(['not positive', '3628800', '610', '1', '42']);
  });

  it('passes arrays by reference', () => {
    const globals =
      'int data[] = {3, 1, 2};\n' +
      'void zero(int a[], int n) { for (int i = 0; i < n; i++) a[i] = 0; }\n' +
      'int sum(const int a[], int n) { int s = 0; for (int i = 0; i < n; i++) s += a[i]; return s; }';
    expect(
      linesOf(
        'int local[4] = {1, 2}; Serial.println(sum(data, 3)); Serial.println(sum(local, 4)); zero(data, 3);' +
          print('sum(data, 3)'),
        globals,
      ),
    ).toEqual(['6', '3', '0']);
  });

  it('has 1-D arrays with initialisers, zero fill, element operators and inferred size', () => {
    expect(
      linesOf(
        'int a[4] = {1, 2}; byte b[3]; long c[] = {100000, 2}; a[1] += 5; a[2]++; ++a[3]; b[0] = 300; c[1] *= c[0];' +
          print('a[0]', 'a[1]', 'a[2]', 'a[3]', 'b[0]', 'b[2]', 'c[1]'),
      ),
    ).toEqual(['1', '7', '1', '1', '44', '0', '200000']);
  });

  it('has 2-D arrays and char arrays, as a keypad key map needs (#242)', () => {
    const keys = `const byte ROWS = 2;
const byte COLS = 3;
char keys[ROWS][COLS] = {
  {'1', '2', '3'},
  {'4', '5'}
};`;
    expect(
      linesOf(
        "keys[1][2] = '6'; int m[2][2] = {1, 2, 3, 4}; m[1][0] += 10; char row[] = {'a', 'b'};" +
          print(
            'keys[0][0]',
            'keys[1][1]',
            'keys[1][2]',
            'm[1][0]',
            'row[1]',
            'sizeof(keys)',
            'sizeof(keys[0])',
          ),
        keys,
      ),
    ).toEqual(['1', '5', '6', '13', 'b', '6', '3']);
    // A local 2-D array, filled row by row with the rest of each row zero.
    expect(
      linesOf(
        'int g[3][2] = {{1}, {2, 3}}; int s = 0; for (int r = 0; r < 3; r++) s += g[r][0] * 10 + g[r][1];' +
          print('s', 'g[2][1]'),
      ),
    ).toEqual(['33', '0']);
  });

  it('scopes variables to their block and keeps globals and static locals between calls', () => {
    const globals = 'int g = 1;\nint counter() { static int count = 0; count++; return count; }';
    expect(
      linesOf(
        'int x = 1; { int x = 2; Serial.println(x); } Serial.println(x); g += 10;' +
          print('g', 'counter()', 'counter()', 'counter()'),
        globals,
      ),
    ).toEqual(['2', '1', '11', '1', '2', '3']);
  });

  it('starts local variables at 0 each time they are declared', () => {
    expect(serialOf('for (int i = 0; i < 3; i++) { int x; x += i; Serial.print(x); }')).toBe('012');
  });

  it('initialises globals before setup, in order, including from other globals', () => {
    expect(linesOf(print('a', 'b', 'c'), 'int a = 5;\nint b = a * 2;\nfloat c = b / 4.0;')).toEqual(
      ['5', '10', '2.50'],
    );
  });
});

describe('built-in functions', () => {
  it('maps with Arduino’s long formula', () => {
    expect(
      linesOf(
        print(
          'map(512, 0, 1023, 0, 255)',
          'map(5, 0, 10, 0, 100)',
          'map(-1, 0, 10, 0, 100)',
          'map(1, 0, 3, 0, 10)',
          'map(1023, 0, 1023, 255, 0)',
          'map(20000, 0, 1023, 0, 255)',
        ),
      ),
    ).toEqual(['127', '50', '-10', '3', '0', '4985']);
  });

  it('constrains, mins, maxes, abs and sq in the arguments’ type', () => {
    expect(
      linesOf(
        print(
          'constrain(300, 0, 255)',
          'constrain(-5, 0, 255)',
          'constrain(7, 0, 255)',
          'constrain(1.5, 0, 1)',
          'min(3, -2)',
          'max(3, 7L)',
          'abs(-4)',
          'abs(-2.5)',
          'sq(12)',
          'sq(300)',
          'sq(300L)',
        ),
      ),
    ).toEqual(['255', '0', '7', '1.00', '-2', '7', '4', '2.50', '144', '24464', '90000']);
  });

  it('has float maths', () => {
    expect(
      linesOf(print('sqrt(16)', 'pow(2, 10)', 'sin(0)', 'cos(0)', 'sin(PI / 2)', 'PI')),
    ).toEqual(['4.00', '1024.00', '0.00', '1.00', '1.00', '3.14']);
  });

  it('gives seeded random numbers in range', () => {
    const out = linesOf(
      'for (int i = 0; i < 50; i++) { long r = random(10); long s = random(5, 8); if (r < 0 || r >= 10 || s < 5 || s >= 8) Serial.println("out of range"); }' +
        print('random(0)', 'random(5, 5)'),
    );
    expect(out).toEqual(['0', '5']);
    const seeded = (seed: number): string =>
      serialOf(
        `randomSeed(${seed}); for (int i = 0; i < 5; i++) { Serial.print(random(1000)); Serial.print(" "); }`,
      );
    expect(seeded(42)).toBe(seeded(42));
    expect(seeded(42)).not.toBe(seeded(43));
  });
});
