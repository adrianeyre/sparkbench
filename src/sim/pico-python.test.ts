import { describe, expect, it } from 'vitest';
import { picoBoard } from '../model';
import type { DigitalMessage } from './digital';
import { REPL_GREETING } from './python';
import { R } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * The Pico-style board running MicroPython (#177, ADR-0061) in step with the
 * solver: the machine and time modules on real Pins.
 */

const GROUNDS = Object.fromEntries(
  ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
);

/**
 * The Pico-style board running `program`, in Python unless `language` says C.
 * C is the board's first language, so a Program saved before Python stays C (#177).
 */
function pico(
  program: string,
  pins: Readonly<Record<string, string>> = {},
  language: 'c' | 'python' = 'python',
): Part {
  return {
    id: 'pico',
    definition: picoBoard,
    pins: { ...GROUNDS, '3V3': '3v3', ...pins },
    program,
    programLanguage: language,
  };
}

/** What the Program printed, not the REPL that starts once it ends (ADR-0083). */
const serialText = (messages: readonly DigitalMessage[]) =>
  messages
    .map((m) => (m.type === 'serial' ? m.text : ''))
    .join('')
    .split(REPL_GREETING)[0]!;

const ledLit = (sim: TransientSimulation) =>
  Math.abs(sim.values().elements['pico/ledL']?.current ?? 0) > 1e-3;

describe('Pico-style board running MicroPython (#177)', () => {
  it('a MicroPython Blink (Pin(25, Pin.OUT), toggle(), time.sleep(0.5)) blinks the LED at 1 Hz (acceptance)', () => {
    const blink = `from machine import Pin
import time

led = Pin(25, Pin.OUT)
while True:
    led.toggle()
    time.sleep(0.5)
`;
    const sim = new TransientSimulation(partsNetlist([pico(blink)]), { sampleInterval: 0.01 });
    const samples = sim.advance(4.05);
    const lit = samples.map((s) => Math.abs(s.elements['pico/ledL']?.current ?? 0) > 1e-3);
    const rises: number[] = [];
    for (let i = 1; i < lit.length; i++) if (lit[i] && !lit[i - 1]) rises.push(samples[i]!.time);
    // On for 0.5 s, off for 0.5 s: it lights at once, then once a second.
    expect(rises).toHaveLength(5);
    for (let i = 1; i < rises.length; i++) expect(rises[i]! - rises[i - 1]!).toBeCloseTo(1, 1);
    const onFraction = lit.filter(Boolean).length / lit.length;
    expect(onFraction).toBeGreaterThan(0.45);
    expect(onFraction).toBeLessThan(0.55);
  });

  it('reports the running line, and the module line that called a def (#189)', () => {
    const program = [
      'import time', // 1
      'def wait():', // 2
      '    time.sleep(0.1)', // 3
      'while True:', // 4
      '    time.sleep(0.1)', // 5
      '    wait()', // 6
    ].join('\n');
    const sim = new TransientSimulation(partsNetlist([pico(program)]), { sampleInterval: 1e-3 });
    sim.advance(0.05);
    expect(sim.digitalState()?.pico).toMatchObject({ running: true, line: 5, entryLine: 5 });
    sim.advance(0.1);
    expect(sim.digitalState()?.pico).toMatchObject({ running: true, line: 3, entryLine: 6 });
  });

  it('the default Python Program is that MicroPython Blink', () => {
    const sim = new TransientSimulation(partsNetlist([{ ...pico(''), program: undefined }]), {
      sampleInterval: 0.05,
    });
    sim.advance(0.25);
    expect(ledLit(sim)).toBe(true);
    sim.advance(0.75);
    expect(ledLit(sim)).toBe(false);
  });

  it('ADC(26).read_u16() at half of 3.3 V returns 32767 ± 64 (acceptance)', () => {
    const program = `from machine import ADC
print(ADC(26).read_u16())
`;
    const sim = new TransientSimulation(
      partsNetlist(
        [pico(program, { GP26: 'adc' })],
        // A 10 kΩ divider from the 3.3 V rail puts 1.65 V on GP26.
        [R('top', '3v3', 'adc', 10_000), R('bottom', 'adc', '0', 10_000)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.01);
    const value = Number(serialText(sim.takeMessages().messages).trim());
    expect(Math.abs(value - 32767)).toBeLessThanOrEqual(64);
  });

  it('Pin.value() reads a pulled-up input, and PWM drives a square wave', () => {
    const program = `from machine import Pin, PWM
button = Pin(14, Pin.IN, Pin.PULL_UP)
print(button.value())
pwm = PWM(Pin(15))
pwm.freq(1000)
pwm.duty_u16(16384)
`;
    const sim = new TransientSimulation(
      partsNetlist([pico(program, { GP14: 'b', GP15: 'p' })], [R('load', 'p', '0', 10_000)]),
      { sampleInterval: 2e-5 },
    );
    const samples = sim.advance(0.05).filter((s) => s.time > 0.01);
    expect(serialText(sim.takeMessages().messages)).toBe('1\n');
    const high = samples.filter((s) => (s.nodeVoltages['p'] ?? 0) > 1.65).length / samples.length;
    expect(high).toBeGreaterThan(0.22);
    expect(high).toBeLessThan(0.28);
  });

  it('the same board runs a C Program when its language is C', () => {
    const program = `void setup() {\n  Serial.begin(9600);\n  Serial.println(analogRead(A0));\n}\nvoid loop() {}\n`;
    const sim = new TransientSimulation(
      partsNetlist(
        [pico(program, { GP26: 'adc' }, 'c')],
        [R('top', '3v3', 'adc', 10_000), R('bottom', 'adc', '0', 10_000)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.01);
    // 12 bits: half of 4096.
    const value = Number(serialText(sim.takeMessages().messages).trim());
    expect(Math.abs(value - 2048)).toBeLessThanOrEqual(4);
  });

  it('a runtime error stops the Program and names the line', () => {
    const sim = new TransientSimulation(partsNetlist([pico('x = 1\nprint(y)\n')]), {
      sampleInterval: 1e-3,
    });
    sim.advance(0.01);
    const error = sim.takeMessages().messages.find((m) => m.type === 'error');
    expect(error).toMatchObject({ type: 'error', code: 'pyName', line: 2, data: { name: 'y' } });
  });
});
