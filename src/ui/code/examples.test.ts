import { describe, expect, it } from 'vitest';
import { esp32Board, PI_BOOT_TIME, piBoard } from '../../model';
import { frameFromBase64 } from '../../sim/devices';
import { compileProgram } from '../../sim/mcu';
import { compilePython, pythonCompileOptions } from '../../sim/python';
import { runCircuit } from '../../sim/testing/run-circuit';
import type { Sample } from '../../sim/transient';
import {
  EXAMPLE_BOARD_ID,
  EXAMPLES,
  ESP32_PYTHON_EXAMPLES,
  exampleCircuit,
  exampleProgram,
  PI_EXAMPLES,
} from './examples';

/** The example sketches (#102): each compiles, runs without errors and does what it says. */
const current = (samples: readonly Sample[], key: string) =>
  samples.map((s) => Math.abs(s.elements[key]?.current ?? 0));

describe('example sketches (#102)', () => {
  it.each(EXAMPLES.map((e) => [e.id, e] as const))(
    '%s compiles and runs for 3 s with no errors',
    (_, example) => {
      const program = exampleProgram(example);
      const compiled = compileProgram(program);
      expect(compiled.ok ? [] : compiled.errors).toEqual([]);
      const run = runCircuit(exampleCircuit(example));
      run.until(3);
      const { messages } = run.run.takeMessages();
      expect(messages.filter((m) => m.type === 'error')).toEqual([]);
      expect(run.faults()).toEqual([]);
    },
  );

  it('every sketch comment is translated text, not left as a placeholder', () => {
    for (const example of EXAMPLES) {
      const program = exampleProgram(example);
      expect(program).not.toMatch(/\{\{/);
      expect(program).toMatch(/\/\/ \S/);
    }
  });

  it('Blink turns the LED on and off', () => {
    const run = runCircuit(exampleCircuit(EXAMPLES.find((e) => e.id === 'blink')!));
    const led = current(run.until(2), 'led/d');
    expect(Math.max(...led)).toBeGreaterThan(0.005);
    expect(Math.min(...led.slice(10))).toBeLessThan(1e-4);
  });

  it('Button toggles the LED on each press', () => {
    const run = runCircuit(exampleCircuit(EXAMPLES.find((e) => e.id === 'button')!));
    const at = (t: number) => {
      run.until(t);
      return Math.abs(run.samples.at(-1)!.elements['led/d']?.current ?? 0) > 0.005;
    };
    expect(at(0.3)).toBe(false);
    run.stimulus('button', 'pressed', true);
    expect(at(0.5)).toBe(true);
    run.stimulus('button', 'pressed', false);
    expect(at(0.8)).toBe(true);
    run.stimulus('button', 'pressed', true);
    expect(at(1.0)).toBe(false);
  });

  it('Fade makes the LED dimmer and brighter', () => {
    const run = runCircuit(exampleCircuit(EXAMPLES.find((e) => e.id === 'fade')!));
    const samples = run.until(3.2);
    // Average current over each 50 ms: PWM averages to a brightness.
    const buckets: number[] = [];
    for (let t = 0; t < 3.1; t += 0.05) {
      const window = samples.filter((s) => s.time >= t && s.time < t + 0.05);
      buckets.push(
        current(window, 'led/d').reduce((a, b) => a + b, 0) / Math.max(1, window.length),
      );
    }
    expect(Math.max(...buckets)).toBeGreaterThan(0.008);
    expect(Math.min(...buckets.slice(1))).toBeLessThan(0.002);
  });

  it('Potentiometer prints the reading, about 511 at the midpoint', () => {
    const run = runCircuit(exampleCircuit(EXAMPLES.find((e) => e.id === 'potentiometer')!));
    run.until(0.5);
    const text = run.run
      .takeMessages()
      .messages.map((m) => (m.type === 'serial' ? m.text : ''))
      .join('');
    const lines = text.split('\r\n').filter(Boolean);
    expect(lines.length).toBeGreaterThanOrEqual(2);
    for (const line of lines) expect(Math.abs(Number(line) - 511)).toBeLessThanOrEqual(2);
  });

  it('Servo sweeps the arm from one end to the other', () => {
    const run = runCircuit(exampleCircuit(EXAMPLES.find((e) => e.id === 'servo')!));
    const angles = run
      .until(4)
      .map((s) => s.digital?.['servo'])
      .filter((d) => d !== undefined)
      .map((d) => Number((d as { angle?: number }).angle ?? NaN))
      .filter((a) => Number.isFinite(a));
    expect(Math.min(...angles)).toBeLessThan(20);
    expect(Math.max(...angles)).toBeGreaterThan(160);
  });

  it('every example puts the Board in the same place, with id mcu', () => {
    for (const example of EXAMPLES) {
      const board = exampleCircuit(example).components.find((c) => c.id === EXAMPLE_BOARD_ID);
      expect(board?.definitionId).toBe('microcontroller');
      expect(board?.program).toBe(exampleProgram(example));
    }
  });
});

/** The Pi-style board's example Programs (#227): each compiles, runs and does what it says. */
describe('Pi-style board examples (#227)', () => {
  const piExample = (id: string) => PI_EXAMPLES.find((e) => e.id === id)!;
  const serial = (run: ReturnType<typeof runCircuit>) =>
    run.run
      .takeMessages()
      .messages.map((m) => (m.type === 'serial' ? m.text : ''))
      .join('');

  it.each(PI_EXAMPLES.map((e) => [e.id, e] as const))(
    '%s compiles and runs for 2 s with no errors',
    (_, example) => {
      const compiled = compilePython(exampleProgram(example), pythonCompileOptions(piBoard.board));
      expect(compiled.ok ? [] : compiled.errors).toEqual([]);
      const run = runCircuit(exampleCircuit(example));
      run.until(PI_BOOT_TIME + 2);
      const { messages } = run.run.takeMessages();
      expect(messages.filter((m) => m.type === 'error')).toEqual([]);
      expect(run.faults()).toEqual([]);
    },
  );

  it('every Python comment is translated text, and the Board is the Pi-style board', () => {
    for (const example of PI_EXAMPLES) {
      const program = exampleProgram(example);
      expect(program).not.toMatch(/\{\{/);
      expect(program).toMatch(/# \S/);
      const board = exampleCircuit(example).components.find((c) => c.id === EXAMPLE_BOARD_ID);
      expect(board?.definitionId).toBe('pi-board');
      expect(board?.program).toBe(program);
    }
  });

  it('Distance alarm prints the distance and lights the LED only when something is near', () => {
    const run = runCircuit(exampleCircuit(piExample('piDistance')));
    run.stimulus('sensor', 'distance', 50);
    run.until(PI_BOOT_TIME + 1);
    const far = serial(run).trim().split('\n');
    expect(far.at(-1)).toBe('50 cm');
    expect(Math.abs(run.samples.at(-1)!.elements['led/d']?.current ?? 0)).toBeLessThan(1e-4);
    run.stimulus('sensor', 'distance', 10);
    run.until(PI_BOOT_TIME + 2);
    expect(serial(run).trim().split('\n').at(-1)).toBe('10 cm');
    expect(Math.abs(run.samples.at(-1)!.elements['led/d']?.current ?? 0)).toBeGreaterThan(0.002);
  });

  it('Hello on a screen draws the text and a box on the OLED', () => {
    const run = runCircuit(exampleCircuit(piExample('piScreen')));
    run.until(PI_BOOT_TIME + 1.5);
    const screens = run.run
      .takeMessages()
      .messages.filter((m) => m.type === 'screen' && m.component === 'screen');
    const last = screens.at(-1);
    if (last?.type !== 'screen') throw new Error('no screen message');
    expect(last.text).toContain('Hello, Pi!');
    expect(last.text).toContain('Count: 1');
    const frame = frameFromBase64(last.frame);
    expect(frame[0]! & 1).toBe(1);
  });

  it('Servo sweep swings the arm from one end to the other', () => {
    const run = runCircuit(exampleCircuit(piExample('piServo')));
    const angles = run
      .until(PI_BOOT_TIME + 4.5)
      .map((s) => s.digital?.['servo'])
      .filter((d) => d !== undefined)
      .map((d) => Number((d as { angle?: number }).angle ?? NaN))
      .filter((a) => Number.isFinite(a));
    expect(Math.min(...angles)).toBeLessThan(20);
    expect(Math.max(...angles)).toBeGreaterThan(160);
  });
});

describe('ESP32-style board MicroPython examples (#226)', () => {
  const example = (id: string) => ESP32_PYTHON_EXAMPLES.find((e) => e.id === id)!;
  const serial = (run: ReturnType<typeof runCircuit>) =>
    run.run
      .takeMessages()
      .messages.map((m) => (m.type === 'serial' ? m.text : ''))
      .join('');

  it.each(ESP32_PYTHON_EXAMPLES.map((e) => [e.id, e] as const))(
    '%s compiles and runs for 2 s with no errors',
    (_, e) => {
      const compiled = compilePython(exampleProgram(e), pythonCompileOptions(esp32Board.board));
      expect(compiled.ok ? [] : compiled.errors).toEqual([]);
      const run = runCircuit(exampleCircuit(e));
      run.until(2);
      const { messages } = run.run.takeMessages();
      expect(messages.filter((m) => m.type === 'error')).toEqual([]);
      expect(run.faults()).toEqual([]);
    },
  );

  it('every comment is translated text, and the Board is the ESP32-style board running Python', () => {
    for (const e of ESP32_PYTHON_EXAMPLES) {
      const program = exampleProgram(e);
      expect(program).not.toMatch(/\{\{/);
      expect(program).toMatch(/# \S/);
      const board = exampleCircuit(e).components.find((c) => c.id === EXAMPLE_BOARD_ID);
      expect(board?.definitionId).toBe('esp32-board');
      expect(board?.programLanguage).toBe('python');
      expect(board?.program).toBe(program);
    }
  });

  it('LED fade drives the LED with PWM: brighter and dimmer over a second', () => {
    const run = runCircuit(exampleCircuit(example('esp32Fade')));
    const samples = run.until(1.5);
    const led = current(samples, 'led/d');
    expect(Math.max(...led)).toBeGreaterThan(0.005);
    expect(Math.min(...led)).toBeLessThan(1e-4);
  });

  it('Knob dimmer prints the knob for the Serial plotter: about 2048 at mid-travel', () => {
    const run = runCircuit(exampleCircuit(example('esp32Knob')));
    run.until(0.5);
    const lines = serial(run).trim().split('\n');
    const reading = Number(/^knob:(\d+)$/.exec(lines.at(-1)!)?.[1]);
    expect(Math.abs(reading - 2048)).toBeLessThan(80);
  });

  it('Wi-Fi counter joins the pretend network, then posts and reads back the count', () => {
    const run = runCircuit(exampleCircuit(example('esp32WiFi')));
    run.until(6);
    const text = serial(run);
    expect(text).toMatch(/^IP: \d+\.\d+\.\d+\.\d+$/m);
    expect(text).toContain('count = 1 200');
    expect(text).toContain('count = 2 200');
  });
});
