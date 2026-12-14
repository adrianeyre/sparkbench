import { describe, expect, it } from 'vitest';
import { microcontroller, picoBoard, piBoard, type ComponentDefinition } from '../model';
import type { ProgramSource } from '../model/circuit';
import type { DigitalMessage } from './digital';
import { partsNetlist } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * Programs of several files and the Python REPL on a running board (#224,
 * #255, ADR-0083): the Serial monitor runs Python once the Program ends, the
 * Run goes on, and errors and the running line name their file.
 */

function board(definition: ComponentDefinition, program: ProgramSource, language?: 'c' | 'python') {
  const grounds = Object.fromEntries(
    definition.pins.filter((p) => /^GND/.test(p.id)).map((p) => [p.id, '0']),
  );
  const supply = definition.pins.find((p) => p.id === '3V3' || p.id === '5V')?.id ?? '3V3';
  const sim = new TransientSimulation(
    partsNetlist([
      {
        id: 'b',
        definition,
        pins: { ...grounds, [supply]: 'vcc' },
        program,
        ...(language && { programLanguage: language }),
      },
    ]),
    { sampleInterval: 1e-3 },
  );
  return sim;
}

/** Runs on for `seconds` more (`advance` takes the time to run to). */
const later = (sim: TransientSimulation, seconds: number) => sim.advance(sim.time + seconds);

const serialText = (messages: readonly DigitalMessage[]) =>
  messages.map((m) => (m.type === 'serial' ? m.text : '')).join('');

describe('the REPL on a Python board (#224)', () => {
  for (const [name, definition] of [
    ['Pico-style board', picoBoard],
    ['Pi-style board', piBoard],
  ] as const) {
    it(`[unit] the ${name}'s Serial monitor runs Python once main.py ends, in its globals`, () => {
      const sim = board(
        definition,
        [
          { name: 'main.py', text: "import helpers\nanswer = helpers.half(84)\nprint('ready')\n" },
          { name: 'helpers.py', text: 'def half(x):\n    return x // 2\n' },
        ],
        'python',
      );
      // The Pi-style board boots first (#178).
      later(sim, definition === piBoard ? 30 : 0.05);
      let out = serialText(sim.takeMessages().messages);
      expect(out).toContain('ready\n');
      expect(out).toContain('>>> ');
      sim.apply({ type: 'serialInput', component: 'b', text: 'answer\n' });
      later(sim, 0.05);
      sim.apply({ type: 'serialInput', component: 'b', text: 'helpers.half(10)\n' });
      later(sim, 0.05);
      sim.apply({ type: 'serialInput', component: 'b', text: 'help()\n' });
      later(sim, 0.05);
      out = serialText(sim.takeMessages().messages);
      expect(out).toContain('answer\n42\n>>> ');
      expect(out).toContain('helpers.half(10)\n5\n>>> ');
      expect(out).toContain('Python REPL');
      expect(sim.result.status).toBe('ok');
    });
  }

  it('[unit] keeps the Run going after an error: the error is reported, then the REPL takes lines', () => {
    const sim = board(picoBoard, 'x = 3\nprint(nothing)\n', 'python');
    later(sim, 0.05);
    const first = sim.takeMessages().messages;
    expect(first.find((m) => m.type === 'error')).toMatchObject({ code: 'pyName', line: 2 });
    sim.apply({ type: 'serialInput', component: 'b', text: 'x * 2\n' });
    later(sim, 0.05);
    const after = sim.takeMessages().messages;
    expect(serialText(after)).toContain('x * 2\n6\n>>> ');
    // A REPL error is printed, not reported as the Program's error.
    sim.apply({ type: 'serialInput', component: 'b', text: 'oops\n' });
    later(sim, 0.05);
    const again = sim.takeMessages().messages;
    expect(serialText(again)).toContain('NameError');
    expect(again.some((m) => m.type === 'error')).toBe(false);
  });

  it('[unit] a REPL command can sleep, in simulated time', () => {
    const sim = board(
      picoBoard,
      'from machine import Pin\nimport time\nled = Pin(25, Pin.OUT)\n',
      'python',
    );
    later(sim, 0.05);
    sim.takeMessages();
    sim.apply({
      type: 'serialInput',
      component: 'b',
      text: "time.sleep(0.2)\nprint('woke')\n",
    });
    later(sim, 0.1);
    expect(serialText(sim.takeMessages().messages)).not.toContain('woke\n');
    later(sim, 0.15);
    expect(serialText(sim.takeMessages().messages)).toContain('woke\n');
  });

  it('[unit] a C board takes Serial monitor text as before: no REPL', () => {
    const sim = board(microcontroller, 'void setup() {}\nvoid loop() {}\n');
    later(sim, 0.05);
    sim.apply({ type: 'serialInput', component: 'b', text: '1 + 1\n' });
    later(sim, 0.05);
    expect(serialText(sim.takeMessages().messages)).toBe('');
  });
});

describe('files in a running Program (#224, #255)', () => {
  it('[unit] a runtime error in a Python module names its file and line', () => {
    const sim = board(
      picoBoard,
      [
        { name: 'main.py', text: 'import lib\nlib.go()\n' },
        { name: 'lib.py', text: 'def go():\n    return missing\n' },
      ],
      'python',
    );
    later(sim, 0.05);
    const error = sim.takeMessages().messages.find((m) => m.type === 'error');
    expect(error).toMatchObject({ code: 'pyName', file: 'lib.py', line: 2 });
  });

  it('[unit] a compile error in a C file names its file and line', () => {
    const sim = board(microcontroller, [
      { name: 'main.cpp', text: 'void setup() {}\nvoid loop() { go(); }\n' },
      { name: 'go.cpp', text: 'void go() {\n  int x = ;\n}\n' },
    ]);
    later(sim, 0.01);
    const error = sim.takeMessages().messages.find((m) => m.type === 'error');
    expect(error).toMatchObject({ code: 'compile', file: 'go.cpp', line: 2 });
  });

  it('[unit] reports the running line with its file, and the entry line in the entry file', () => {
    const sim = board(microcontroller, [
      { name: 'main.cpp', text: 'void setup() {}\nvoid loop() {\n  wait();\n}\n' },
      { name: 'wait.cpp', text: 'void wait() {\n  delay(100);\n}\n' },
    ]);
    later(sim, 0.05);
    expect(sim.digitalState()?.b).toMatchObject({
      running: true,
      line: 2,
      file: 1,
      entryLine: 3,
      entryFile: 0,
    });
  });
});
