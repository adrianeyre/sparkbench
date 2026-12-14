import { describe, expect, it } from 'vitest';
import { compileProgram } from './compiler';
import { LIBRARY_CLASSES } from './libraries';
import { Machine, type McuHost } from './machine';

/** Built-in libraries in the C subset (#170, ADR-0062): what compiles, and what the host is asked to do. */

const errorOf = (source: string) => {
  const r = compileProgram(source);
  return r.ok ? undefined : r.errors[0];
};

const sketch = (top: string, setup: string) =>
  `${top}\nvoid setup() {\n${setup}\n}\nvoid loop() {}\n`;

describe('#include (#170)', () => {
  it('#include <Foo.h> gives an error naming Foo and the line', () => {
    const e = errorOf('int a;\n\n#include <Foo.h>\nvoid setup() {}\nvoid loop() {}\n');
    expect(e).toMatchObject({ code: 'unknownLibrary', line: 3, data: { name: 'Foo' } });
    expect(e?.message).toContain('Foo');
    expect(errorOf('#include "Foo.h"\nvoid setup() {}\nvoid loop() {}\n')).toMatchObject({
      code: 'unknownLibrary',
      line: 1,
      data: { name: 'Foo' },
    });
  });

  it('accepts the Built-in libraries and Arduino.h', () => {
    for (const header of ['Arduino', 'Servo']) {
      expect(compileProgram(sketch(`#include <${header}.h>`, '')).ok).toBe(true);
    }
  });

  it('a library class needs its #include', () => {
    expect(errorOf(sketch('Servo s;', ''))).toMatchObject({
      code: 'libraryNotIncluded',
      line: 1,
      data: { name: 'Servo', library: 'Servo' },
    });
  });

  it('an #include must be on its own line', () => {
    expect(errorOf('#include <Servo.h> int x;\nvoid setup() {}\nvoid loop() {}\n')?.code).toBe(
      'syntax',
    );
  });
});

describe('library objects and methods (#170)', () => {
  it('checks method names and argument counts', () => {
    const top = '#include <Servo.h>\nServo s;';
    expect(errorOf(sketch(top, 's.spin(3);'))).toMatchObject({
      code: 'unknownName',
      data: { name: 's.spin' },
    });
    expect(errorOf(sketch(top, 's.write();'))).toMatchObject({
      code: 'wrongArgumentCount',
      data: { name: 's.write', expected: 1, found: 0 },
    });
    expect(errorOf(sketch(top, 'int x = s;'))?.code).toBe('typeMismatch');
    expect(errorOf(sketch(top, 's = 3;'))?.code).toBe('notAssignable');
  });

  it('rejects user classes, object arrays and objects passed to functions', () => {
    const inc = '#include <Servo.h>\n';
    expect(errorOf(sketch(`${inc}Servo arms[2];`, ''))).toMatchObject({
      code: 'unsupported',
      data: { feature: 'class' },
    });
    expect(errorOf(sketch(`${inc}void f(Servo s) {}`, ''))).toMatchObject({
      code: 'unsupported',
      data: { feature: 'class' },
    });
  });

  it('every Servo method reaches the host with its object and arguments', () => {
    const r = compileProgram(
      sketch(
        '#include <Servo.h>\nServo a;\nServo b;',
        'a.attach(9);\nb.attach(10, 1000, 2000);\nb.write(a.read() + 1);\ntone(8, 440, 100);\nnoTone(8);\nlong t = pulseIn(7, HIGH);',
      ),
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const calls: string[] = [];
    const host: McuHost = {
      pinMode() {},
      digitalWrite() {},
      digitalRead: () => false,
      analogWrite() {},
      analogRead: () => 0,
      serialWrite() {},
      call(call, args) {
        calls.push(`${call.name}#${call.object}(${args.join(',')})`);
        return call.name === 'Servo.read' ? 41 : call.name === 'pulseIn' ? 1234 : 1;
      },
    };
    const end = new Machine(r.program, host).run(0);
    expect(end.type).not.toBe('error');
    expect(calls).toEqual([
      'Servo.attach#0(9)',
      'Servo.attach#1(10,1000,2000)',
      'Servo.read#0()',
      'Servo.write#1(42)',
      'tone#-1(8,440,100)',
      'noTone#-1(8)',
      'pulseIn#-1(7,1)',
    ]);
  });

  it('a host call that waits ends the slice and runs again', () => {
    const r = compileProgram(sketch('', 'Serial.begin(9600);\nSerial.println(pulseIn(7, HIGH));'));
    if (!r.ok) throw new Error('compile');
    let tries = 0;
    const out: string[] = [];
    const host: McuHost = {
      pinMode() {},
      digitalWrite() {},
      digitalRead: () => false,
      analogWrite() {},
      analogRead: () => 0,
      serialWrite: (t) => void out.push(t),
      call: () => (++tries < 3 ? { wait: tries * 0.01 } : 580),
    };
    const m = new Machine(r.program, host);
    expect(m.run(0)).toMatchObject({ type: 'budget', resumeAt: 0.01 });
    expect(m.run(0.01)).toMatchObject({ type: 'budget', resumeAt: 0.02 });
    m.run(0.02);
    expect(out.join('')).toBe('580\r\n');
  });

  it('the Servo class lists the methods the docs describe', () => {
    expect(Object.keys(LIBRARY_CLASSES.Servo!.methods)).toEqual(
      expect.arrayContaining(['attach', 'write', 'writeMicroseconds', 'read', 'detach']),
    );
  });
});
