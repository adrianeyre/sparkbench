import { describe, expect, it } from 'vitest';
import { microcontroller, x27GaugeStepper } from '../model';
import { partsNetlist } from './testing/parts';
import { Run } from './run';

type Digital = Readonly<Record<string, Readonly<Record<string, number | boolean>>>>;

/** Runs a Circuit and returns each Component's digital state at the end. */
function runFor(run: Run, seconds: number): Digital {
  let last: Digital = {};
  const steps = Math.ceil(seconds / 0.01);
  for (let i = 1; i <= steps; i++) {
    const { samples } = run.advance(i * 0.01);
    const d = samples.at(-1)?.digital;
    if (d) last = d;
  }
  return last;
}

/** Steps four Pins through the full-step sequence `count` times, `ms` apart. */
const raw = (count: number, ms: number, order = [4, 5, 6, 7]) => `
// 1010, 0110, 0101, 1001: the first Pin is the highest bit.
int seq[4] = {10, 6, 5, 9};
int pins[4] = {${order.join(', ')}};
void setup() {
  for (int i = 4; i < 8; i++) pinMode(i, OUTPUT);
  for (int s = 0; s < ${count}; s++) {
    for (int p = 0; p < 4; p++) digitalWrite(pins[p], (seq[s % 4] >> (3 - p)) & 1);
    delay(${ms});
  }
}
void loop() {}
`;

describe('stepper rotor (#243)', () => {
  const gauge = (program: string) =>
    new Run(
      partsNetlist([
        {
          id: 'nano',
          definition: microcontroller,
          pins: { GND: '0', GND2: '0', D4: 'd4', D5: 'd5', D6: 'd6', D7: 'd7' },
          program,
        },
        { id: 'g', definition: x27GaugeStepper, pins: { a1: 'd4', a2: 'd5', b1: 'd6', b2: 'd7' } },
      ]),
      { sampleInterval: 1e-3 },
    );

  it('[unit] steps the needle one full step (½°) for each step of the sequence', () => {
    const d = runFor(gauge(raw(41, 5)), 0.4);
    // The first of the 41 holds the needle where it is; each one after moves it.
    expect(d.g?.steps).toBeCloseTo(40, 5);
    expect(d.g?.angle).toBeCloseTo(20, 3);
    expect(d.g?.skipped).toBe(0);
  });

  it('[unit] with two coil wires swapped the needle jitters and goes nowhere', () => {
    const d = runFor(gauge(raw(40, 5, [4, 6, 5, 7])), 0.4);
    expect(Number(d.g?.jitters)).toBeGreaterThan(5);
    expect(Math.abs(Number(d.g?.steps))).toBeLessThan(3);
  });

  it('[unit] stepped too fast from rest it skips steps', () => {
    const d = runFor(gauge(raw(40, 1)), 0.2);
    expect(Number(d.g?.skipped)).toBeGreaterThan(0);
    expect(Number(d.g?.steps)).toBeLessThan(30);
  });
});
