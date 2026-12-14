import { describe, expect, it } from 'vitest';
import { compileProgram } from './compiler';
import { Machine, type McuHost } from './machine';

/** Library out-parameters, `Class::NAME` and `Class x = Class(...)` (#237, ADR-0092). */

const sketch = (top: string, setup: string) =>
  `#include <Wire.h>\n#include <Adafruit_TCS34725.h>\n#include <BH1750.h>\n${top}\nvoid setup() {\n${setup}\n}\nvoid loop() {}\n`;

const errorOf = (source: string) => {
  const r = compileProgram(source);
  return r.ok ? undefined : r.errors[0];
};

const run = (source: string) => {
  const r = compileProgram(source);
  if (!r.ok) throw new Error(JSON.stringify(r.errors));
  const calls: string[] = [];
  const out: string[] = [];
  const host: McuHost = {
    pinMode() {},
    digitalWrite() {},
    digitalRead: () => false,
    analogWrite() {},
    analogRead: () => 0,
    serialWrite: (t) => void out.push(t),
    call(call, args) {
      calls.push(`${call.name}(${args.join(',')})`);
      const i = /#(\d)$/.exec(call.name);
      return i ? 100 + Number(i[1]) : 1;
    },
  };
  new Machine(r.program, host).run(0);
  return { calls, out: out.join('') };
};

const TCS =
  'Adafruit_TCS34725 tcs = Adafruit_TCS34725(TCS34725_INTEGRATIONTIME_50MS, TCS34725_GAIN_4X);';

describe('out-parameters (#237)', () => {
  it('fills each &variable from a #i host call after the method', () => {
    const { calls, out } = run(
      sketch(
        TCS,
        'Serial.begin(9600);\nuint16_t r, g, b, c;\ntcs.getRawData(&r, &g, &b, &c);\nSerial.println(r + g + b + c);',
      ),
    );
    expect(calls).toEqual([
      'Adafruit_TCS34725.new(235,1)',
      'Adafruit_TCS34725.getRawData()',
      'Adafruit_TCS34725.getRawData#0()',
      'Adafruit_TCS34725.getRawData#1()',
      'Adafruit_TCS34725.getRawData#2()',
      'Adafruit_TCS34725.getRawData#3()',
    ]);
    expect(out).toBe('406\r\n');
  });

  it('converts to the variable type, and global variables work too', () => {
    const { out } = run(
      sketch(
        `${TCS}\nfloat red, green, blue;`,
        'Serial.begin(9600);\ntcs.getRGB(&red, &green, &blue);\nSerial.println(blue);',
      ),
    );
    expect(out).toBe('102.00\r\n');
  });

  it('& is still the pointer error anywhere else', () => {
    const pointer = { code: 'unsupported', data: { feature: 'pointer' } };
    expect(errorOf(sketch('', 'int x = 0;\nint y = 0;\ny = &x;'))).toMatchObject(pointer);
    expect(errorOf(sketch('', 'int x = 0;\nSerial.println(&x);'))).toMatchObject(pointer);
  });

  it('an out-parameter must be a plain, changeable number variable', () => {
    expect(
      errorOf(
        sketch(TCS, 'const uint16_t r = 0;\nuint16_t g, b, c;\ntcs.getRawData(&r, &g, &b, &c);'),
      ),
    ).toBeDefined();
    expect(
      errorOf(sketch(TCS, 'String r;\nuint16_t g, b, c;\ntcs.getRawData(&r, &g, &b, &c);')),
    ).toBeDefined();
    expect(errorOf(sketch(TCS, 'uint16_t g, b, c;\ntcs.getRawData(1, &g, &b, &c);'))).toBeDefined();
  });
});

describe('Class::NAME constants and Class x = Class(...) (#237)', () => {
  it('reads a library constant written with ::', () => {
    const { calls } = run(
      sketch('BH1750 meter;', 'Wire.begin();\nmeter.begin(BH1750::ONE_TIME_LOW_RES_MODE);'),
    );
    expect(calls).toContain('BH1750.begin(35)');
  });

  it('an unknown :: name is an unknown name', () => {
    expect(errorOf(sketch('BH1750 meter;', 'meter.begin(BH1750::FAST_MODE);'))?.code).toBe(
      'unknownName',
    );
  });
});
