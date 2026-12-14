import { describe, expect, it } from 'vitest';
import { compileProgram } from './compiler';
import { fileIndexOf, lineInFile, locate, programLine, type SourceFile } from './files';
import { Machine } from './machine';
import { FakeHost } from './testing';

/** Several files in one C Program (#255, ADR-0083): compiled together, errors by file and line. */

const MAIN = `#include "blink.h"

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  blinkOnce(250);
}
`;
const HEADER = `#define LED 13
void blinkOnce(int ms);
`;
const BLINK = `#include "blink.h"

void blinkOnce(int ms) {
  digitalWrite(LED, HIGH);
  delay(ms);
  digitalWrite(LED, LOW);
  delay(ms);
}
`;
const files = (...extra: SourceFile[]): SourceFile[] => [
  { name: 'main.cpp', text: MAIN },
  { name: 'blink.h', text: HEADER },
  { name: 'blink.cpp', text: BLINK },
  ...extra,
];

describe('Program lines (ADR-0083)', () => {
  it('[unit] keep the entry file numbered as before and tell other files apart', () => {
    expect(programLine(0, 7)).toBe(7);
    expect(fileIndexOf(programLine(2, 5))).toBe(2);
    expect(lineInFile(programLine(2, 5))).toBe(5);
    expect(locate(files(), programLine(2, 4))).toEqual({ file: 'blink.cpp', line: 4 });
    expect(lineInFile(0)).toBe(0);
  });
});

describe('C Programs of several files (#255)', () => {
  it('[unit] compiles #include "name.h" and a second .cpp file as one program, and runs it', () => {
    const result = compileProgram(files());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const host = new FakeHost();
    const machine = new Machine(result.program, host);
    let t = 0;
    for (let i = 0; i < 6; i++) {
      const end = machine.run(t);
      if (end.type === 'error') break;
      t = end.resumeAt;
    }
    expect(host.calls.filter((c) => c.startsWith('digitalWrite')).slice(0, 2)).toEqual([
      expect.stringMatching(/^digitalWrite 13 HIGH/),
      expect.stringMatching(/^digitalWrite 13 LOW/),
    ]);
  });

  it('[unit] reports the running line as a Program line in the file it is in', () => {
    const result = compileProgram(files());
    if (!result.ok) throw new Error('should compile');
    const machine = new Machine(result.program, new FakeHost());
    machine.run(0); // setup, then loop calls blinkOnce, which delays
    expect(locate(files(), machine.currentLine)).toEqual({ file: 'blink.cpp', line: 5 });
    // In loop, the call that leads there.
    expect(locate(files(), machine.entryLine)).toEqual({ file: 'main.cpp', line: 8 });
  });

  it('[unit] reports an error in another file with that file and its own line', () => {
    const broken = files();
    broken[2] = { name: 'blink.cpp', text: BLINK.replace('delay(ms);', 'delay(ms)') };
    const result = compileProgram(broken);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0]).toMatchObject({ file: 'blink.cpp', line: 6, code: 'syntax' });
    expect(result.errors[0]!.message).toMatch(/^blink\.cpp: Line 6:/);
  });

  it('[unit] reports an error in a header with the header as its file', () => {
    const result = compileProgram([
      { name: 'main.cpp', text: MAIN },
      { name: 'blink.h', text: '#pragma once\n#define LED 13\nint broken = ;\n' },
      { name: 'blink.cpp', text: BLINK },
    ]);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0]).toMatchObject({ file: 'blink.h', line: 3 });
  });

  it('[unit] needs a header for its #defines: a file that never includes one is not given them', () => {
    const result = compileProgram([
      { name: 'main.cpp', text: 'void setup() { pinMode(LED, OUTPUT); }\nvoid loop() {}\n' },
      { name: 'blink.h', text: HEADER },
    ]);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0]).toMatchObject({ file: 'main.cpp', line: 1, code: 'unknownName' });
  });

  it('[unit] keeps one definition of each function: two files defining it is an error', () => {
    const result = compileProgram(
      files({ name: 'again.cpp', text: 'void blinkOnce(int ms) {\n  delay(ms);\n}\n' }),
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0]).toMatchObject({
      file: 'again.cpp',
      line: 1,
      code: 'duplicateName',
      data: { name: 'blinkOnce' },
    });
  });

  it('[unit] still takes a quoted include of a Built-in library the Program has no file for', () => {
    const result = compileProgram([
      {
        name: 'main.cpp',
        text: '#include "Servo.h"\nServo s;\nvoid setup() { s.attach(9); }\nvoid loop() {}\n',
      },
      { name: 'util.h', text: '' },
    ]);
    expect(result.ok).toBe(true);
  });

  it('[unit] a one-file Program compiles as its text did, without a file on its errors', () => {
    const result = compileProgram([{ name: 'main.cpp', text: 'void setup() {}\n' }]);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0]?.file).toBeUndefined();
  });
});
