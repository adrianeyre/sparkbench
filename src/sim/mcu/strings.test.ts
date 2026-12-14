import { describe, expect, it } from 'vitest';
import { compileProgram } from './compiler';
import { linesOf, runFor } from './testing';

/**
 * Strings in the C subset (ADR-0068): the Arduino `String` class's everyday
 * use, enough for serial input (#171) and HTTP bodies (#179).
 */

const print = (...exprs: string[]): string => exprs.map((e) => `Serial.println(${e});`).join('\n');

describe('String values (ADR-0068)', () => {
  it('holds text, joins with + and compares with == and !=', () => {
    expect(
      linesOf(
        'String a = "t="; String b = a + 21; String c = "x" + String(1.5) + \'!\';' +
          print('a', 'b', 'c', 'b == "t=21"', 'b != "t=21"', 'String()', 'a + b'),
      ),
    ).toEqual(['t=', 't=21', 'x1.50!', '1', '0', '', 't=t=21']);
  });

  it('starts empty, and += adds text, numbers and characters', () => {
    expect(
      linesOf('String s; s += "ab"; s += 7; s += \'c\'; s += 2.5;' + print('s', 's.length()')),
    ).toEqual(['ab7c2.50', '8']);
  });

  it('String(x) writes numbers as print does, with an optional base or decimals', () => {
    expect(
      linesOf(
        print(
          'String(255, HEX)',
          'String(5, BIN)',
          'String(3.14159, 3)',
          'String(-4)',
          "String('A')",
        ),
      ),
    ).toEqual(['FF', '101', '3.142', '-4', 'A']);
  });

  it('has the everyday String methods', () => {
    expect(
      linesOf(
        'String s = "  Temp: 21.5 C \\n";' +
          's.trim();' +
          print(
            's',
            's.length()',
            's.indexOf(":")',
            "s.indexOf('C')",
            's.substring(6)',
            's.substring(6, 10).toFloat()',
            's.substring(6, 8).toInt() * 2',
            's.charAt(0)',
            's.startsWith("Temp")',
            's.endsWith("C")',
            's.equals("x")',
            's.equalsIgnoreCase("TEMP: 21.5 c")',
            's.lastIndexOf(" ")',
          ),
      ),
    ).toEqual([
      'Temp: 21.5 C',
      '12',
      '4',
      '11',
      '21.5 C',
      '21.50',
      '42',
      'T',
      '1',
      '1',
      '0',
      '1',
      '10',
    ]);
  });

  it('changes a String in place with toUpperCase, toLowerCase, replace and concat', () => {
    expect(
      linesOf(
        'String s = "Hello"; s.toUpperCase(); Serial.println(s); s.toLowerCase(); s.replace("l", "L"); s.concat(1); Serial.println(s);',
      ),
    ).toEqual(['HELLO', 'heLLo1']);
  });

  it('works as a parameter, a return value, an array element and const char *', () => {
    const globals = `
const char *greeting = "Hi";
String names[3] = {"Ada", "Alan"};
String shout(const String &s) { String t = s; t.toUpperCase(); return t + "!"; }
`;
    expect(
      linesOf(
        print('shout(greeting)', 'names[1]', 'names[2].length()', 'shout(names[0])'),
        globals,
      ),
    ).toEqual(['HI!', 'Alan', '0', 'ADA!']);
  });

  it('is not a number: arithmetic and conversions without String() are errors', () => {
    const errorOf = (body: string) => {
      const r = compileProgram(`void setup() { ${body} }\nvoid loop() {}`);
      return r.ok ? null : r.errors[0];
    };
    expect(errorOf('String s = "a"; int x = s;')).toMatchObject({
      code: 'typeMismatch',
      data: { expected: 'int', found: 'String' },
    });
    expect(errorOf('String s = 5;')).toMatchObject({ code: 'typeMismatch' });
    expect(errorOf('String s = "a"; s++;')).toMatchObject({ code: 'typeMismatch' });
    expect(errorOf('String s = "a"; String t = s * 2;')).toMatchObject({ code: 'typeMismatch' });
    expect(errorOf('String s = "a"; s -= "b";')).toMatchObject({ code: 'typeMismatch' });
    expect(errorOf('String s = "a"; s.reserve(10);')).toMatchObject({ code: 'unknownName' });
    expect(errorOf('const String s = "a"; s.trim();')).toMatchObject({ code: 'notAssignable' });
    expect(errorOf('char *p;')).toMatchObject({
      code: 'unsupported',
      data: { feature: 'charArray' },
    });
  });

  it('frees Strings no longer used, so a long Run does not fill memory', () => {
    const { machine, ends } = runFor(
      `String last;
void setup() {}
void loop() { last = "n=" + String(millis()); }
`,
      2,
      { instructionBudget: 1000 },
    );
    expect(ends.every((e) => e.type !== 'error')).toBe(true);
    // Hundreds of thousands were made; only a few thousand at most are held.
    expect(machine.stringCount).toBeLessThan(10_000);
  });

  it('isnan and NAN', () => {
    expect(linesOf(print('isnan(NAN)', 'isnan(1.0)', 'NAN'))).toEqual(['1', '0', 'nan']);
  });
});
