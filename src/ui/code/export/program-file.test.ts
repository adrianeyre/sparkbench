import { describe, expect, it } from 'vitest';
import { ATMEGA328P_PROFILE } from '../../../model';
import { exampleById, exampleCircuit } from '../examples';
import { analyseC } from './analyse-c';
import { analysePython } from './analyse-python';
import { PICO_DEFAULT_PYTHON } from '../../../model';
import {
  MAX_FILE_BASE,
  pinWiring,
  PROGRAM_FILE_EXTENSION,
  programFile,
  programFileName,
} from './program-file';

/** Copy and Download a Program as a file (#190). */

const blink = exampleCircuit(exampleById('blink'));
const button = exampleCircuit(exampleById('button'));
const withProgram = (circuit: typeof blink, program: string) => ({
  ...circuit,
  components: circuit.components.map((c) => (c.id === 'mcu' ? { ...c, program } : c)),
});

describe('the pin comment (#190)', () => {
  it('[unit] is generated from the Circuit’s Nets and lists only the Pins the Program uses', () => {
    const program = `const int LED = 13;
int unused = 7;
void setup() {
  pinMode(LED, OUTPUT);
}
void loop() {
  digitalWrite(LED, HIGH);
  delay(500);
  digitalWrite(LED, LOW);
  delay(500);
}
`;
    const circuit = withProgram(blink, program);
    const text = programFile({ program, language: 'c', circuit, boardId: 'mcu' });
    const lines = text.split('\n');
    // A comment block first, then the Program unchanged.
    expect(text.endsWith(`\n\n${program}`)).toBe(true);
    const comment = lines.slice(0, lines.indexOf(''));
    expect(comment.every((l) => l.startsWith('// '))).toBe(true);
    // D13 runs through the 220 Ω resistor to the LED's anode, from the Nets.
    expect(comment.filter((l) => l.includes(' -> '))).toEqual([
      '// D13 -> LED Anode (long leg) (through 220 Ω)',
    ]);
    // Pin 7 is only a number in a variable no Pin function uses: not listed.
    expect(text).not.toContain('D7 ->');
  });

  it('follows the Nets, not the Program: an unwired Pin says so', () => {
    const program =
      'void setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(LED_BUILTIN, OUTPUT);\n  pinMode(8, OUTPUT);\n}\nvoid loop() {}\n';
    const wiring = pinWiring(button, 'mcu', analyseC(program, ATMEGA328P_PROFILE).pins);
    expect(wiring.map((w) => w.pin)).toEqual(['D2', 'D8', 'D13']);
    const d2 = wiring.find((w) => w.pin === 'D2')!;
    expect(d2.targets.length).toBeGreaterThan(0);
    expect(d2.targets.every((t) => t.componentId !== 'mcu')).toBe(true);
    expect(wiring.find((w) => w.pin === 'D8')!.targets).toEqual([]);
    const text = programFile({
      program,
      language: 'c',
      circuit: withProgram(button, program),
      boardId: 'mcu',
    });
    expect(text).toContain('// D8 -> not connected');
  });

  it('finds Pins named by numbers, constants, variables, #define and analog channels', () => {
    const program = `#include <Servo.h>
#define BUTTON 4
int ledPin = 12;
Servo arm;
void setup() {
  pinMode(BUTTON, INPUT);
  pinMode(ledPin, OUTPUT);
  arm.attach(9);
  tone(3 + 2, 440);
}
void loop() {
  analogRead(1);
  analogRead(A3);
}
`;
    const pins = analyseC(program, ATMEGA328P_PROFILE).pins.map((p) => p.pin);
    expect(pins).toEqual(['D4', 'D5', 'D9', 'D12', 'A1', 'A3']);
  });

  it('a Program that does not compile is copied without a pin list', () => {
    const program = 'void setup() {\n  pinMode(13, OUTPUT)\n}\n';
    const text = programFile({ program, language: 'c', circuit: blink, boardId: 'mcu' });
    expect(text.endsWith(`\n\n${program}`)).toBe(true);
    expect(text).not.toContain(' -> ');
  });
});

describe('Warning comments (#190)', () => {
  it('flags names real Arduino code cannot use, beside their lines', () => {
    const program = `int and = 1;
int B101 = 2;
void setup() {
  int PI2 = 3;
  int round = 4;
}
void loop() {}
`;
    const notes = analyseC(program, ATMEGA328P_PROFILE).notes;
    expect(notes.map((n) => [n.line, n.kind, n.data.name])).toEqual([
      [1, 'reservedName', 'and'],
      [2, 'reservedName', 'B101'],
      [5, 'reservedName', 'round'],
    ]);
    const text = programFile({ program, language: 'c', circuit: blink, boardId: 'mcu' });
    const body = text.slice(text.indexOf('\n\n') + 2).split('\n');
    expect(body[0]).toMatch(/^int and = 1; {2}\/\/ Warning: .*and/);
    expect(body[3]).toBe('  int PI2 = 3;');
    expect(body[4]).toMatch(/^ {2}int round = 4; {2}\/\/ Warning: /);
  });

  it('flags globals bigger than the board’s memory, once', () => {
    const program =
      'int small[10];\nlong big[600];\nint more[10];\nvoid setup() {}\nvoid loop() {}\n';
    const notes = analyseC(program, ATMEGA328P_PROFILE).notes;
    expect(notes).toEqual([{ line: 2, kind: 'memory', data: { bytes: 2420, max: 2048 } }]);
  });

  it('flags a variable given a value under a case that a later case jumps past', () => {
    const program = `void setup() {
  int x = 1;
  switch (x) {
    case 1:
      int y = 2;
      break;
    default:
      break;
  }
  switch (x) {
    case 1: {
      int z = 3;
      break;
    }
    default:
      break;
  }
}
void loop() {}
`;
    expect(analyseC(program, ATMEGA328P_PROFILE).notes).toEqual([
      { line: 5, kind: 'caseDeclaration', data: {} },
    ]);
  });

  it('the examples need no warnings', () => {
    for (const id of ['blink', 'button', 'fade', 'potentiometer', 'servo'] as const) {
      const circuit = exampleCircuit(exampleById(id));
      const program = circuit.components.find((c) => c.id === 'mcu')!.program as string;
      expect(analyseC(program, ATMEGA328P_PROFILE).notes, id).toEqual([]);
    }
  });
});

describe('the file name (#190)', () => {
  it('[unit] a circuit name with spaces and symbols gives a safe file name', () => {
    expect(programFileName('My Blink: v2 / final?*', 'ino')).toBe('My_Blink_v2_final.ino');
    expect(programFileName('  Crème brûlée <LED> "test" | ', 'ino')).toBe(
      'Creme_brulee_LED_test.ino',
    );
    expect(programFileName('../../etc/passwd', 'ino')).toBe('etc_passwd.ino');
    expect(programFileName('2 LEDs', 'ino')).toBe('sketch_2_LEDs.ino');
    expect(programFileName('CON', 'ino')).toBe('CON_sketch.ino');
    expect(programFileName('???', 'ino')).toBe('sketch.ino');
    expect(programFileName('Ампер', 'ino', 'Skizze')).toBe('Skizze.ino');
    const long = programFileName('a'.repeat(200), 'ino');
    expect(long).toBe(`${'a'.repeat(MAX_FILE_BASE)}.ino`);
    for (const name of ['My Blink: v2 / final?*', '\\:*?"<>|', 'tab\there\nnew line']) {
      expect(programFileName(name, 'ino')).toMatch(/^[A-Za-z][A-Za-z0-9_]{0,62}\.ino$/);
    }
  });

  it('takes the extension by language, so a Python Program can be saved as .py', () => {
    expect(PROGRAM_FILE_EXTENSION).toEqual({ c: 'ino', python: 'py' });
    expect(programFileName('Pico blink', PROGRAM_FILE_EXTENSION.python)).toBe('Pico_blink.py');
    // Without its analyser, a Python Program still gets its comment marker.
    const text = programFile({
      program: 'print(1)\n',
      language: 'python',
      circuit: blink,
      boardId: 'mcu',
    });
    expect(text.split('\n')[0]).toMatch(/^# /);
    expect(text.endsWith('\n\nprint(1)\n')).toBe(true);
  });

  it('lists the Pins a Python Program uses, with # comments (#177)', () => {
    const program = `from machine import Pin, PWM
import time

LAMP = 15
led = Pin(25, Pin.OUT)
lamp = PWM(Pin(LAMP))
button = Pin('GP14', Pin.IN, Pin.PULL_UP)
`;
    const circuit = {
      boards: [],
      components: [
        {
          id: 'pico',
          definitionId: 'pico-board',
          placement: { type: 'bench' as const, position: { x: 0, y: 0, z: 0 } },
          rotation: 0,
          settings: {},
          program,
          programLanguage: 'python' as const,
        },
      ],
      wires: [],
    };
    const text = programFile({
      program,
      language: 'python',
      circuit,
      boardId: 'pico',
      analyse: analysePython,
    });
    const comment = text.slice(0, text.indexOf('\n\n')).split('\n');
    expect(comment.every((l) => l.startsWith('# '))).toBe(true);
    expect(comment.filter((l) => l.includes(' -> ')).map((l) => l.split(' -> ')[0])).toEqual([
      '# GP14',
      '# GP15',
      '# 25',
    ]);
    expect(text.endsWith(`\n\n${program}`)).toBe(true);
    // The board's default Program names its LED.
    const pico = circuit.components[0]!;
    expect(
      programFile({
        program: PICO_DEFAULT_PYTHON,
        language: 'python',
        circuit: { ...circuit, components: [{ ...pico, program: PICO_DEFAULT_PYTHON }] },
        boardId: 'pico',
        analyse: analysePython,
      }),
    ).toContain('# 25 -> ');
  });
});
