import { describe, expect, it } from 'vitest';
import {
  bcdThumbwheel,
  digitsWithBit,
  emergencyStop,
  footswitch,
  microcontroller,
  pressureMat,
  rotarySelectorSwitch,
  SELECTOR_WAYS,
  validateComponentDefinition,
  type StimulusValue,
} from '../model';
import type { DigitalMessage } from './digital';
import { R, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * Switch parts (#289): the rotary selector joins its pole to one way at a
 * time, the BCD thumbwheel closes the bits of its digit, the pressure mat
 * closes on a step with its tamper loop always closed, the emergency stop is
 * normally closed and latches open, and the footswitch changes over.
 */

/** 5 V on `v`, and each named Node pulled to 0 V through 10 kΩ, so a closed contact reads 5 V. */
function bench(parts: readonly Part[], pulled: readonly string[]) {
  const sim = new TransientSimulation(
    partsNetlist(parts, [
      V('vs', 'v', '0', 5),
      ...pulled.map((n) => R(`pull-${n}`, n, '0', 10_000)),
    ]),
    { sampleInterval: 1e-3 },
  );
  return {
    at(time: number) {
      sim.advance(time);
      return sim.values().nodeVoltages;
    },
    set(component: string, stimulus: string, value: StimulusValue) {
      sim.apply({ type: 'stimulus', component, stimulus, value });
    },
  };
}

const high = (v: number | undefined) => (v ?? 0) > 4.5;

describe('switch part definitions (#289)', () => {
  it.each([rotarySelectorSwitch, bcdThumbwheel, pressureMat, emergencyStop, footswitch])(
    '$id is valid',
    (def) => {
      expect(validateComponentDefinition(def)).toEqual([]);
    },
  );

  it('the selector has a pole and twelve ways, the thumbwheel C and four bits', () => {
    expect(rotarySelectorSwitch.pins.map((p) => p.name)).toEqual([
      'C',
      ...Array.from({ length: SELECTOR_WAYS }, (_, i) => String(i + 1)),
    ]);
    expect(bcdThumbwheel.pins.map((p) => p.id)).toEqual(['c', 'b1', 'b2', 'b4', 'b8']);
  });

  it('each BCD bit is closed for exactly the digits with that bit set', () => {
    expect(digitsWithBit(1)).toEqual([1, 3, 5, 7, 9]);
    expect(digitsWithBit(2)).toEqual([2, 3, 6, 7]);
    expect(digitsWithBit(4)).toEqual([4, 5, 6, 7]);
    expect(digitsWithBit(8)).toEqual([8, 9]);
  });
});

describe('the rotary selector switch (#289)', () => {
  const ways = Array.from({ length: SELECTOR_WAYS }, (_, i) => `w${i + 1}`);
  const selector: Part = {
    id: 'sel',
    definition: rotarySelectorSwitch,
    pins: { com: 'v', ...Object.fromEntries(ways.map((w, i) => [`p${i + 1}`, w])) },
  };

  it('joins C to way 1 at first, then only to the way it is turned to', () => {
    const b = bench([selector], ways);
    let v = b.at(0.01);
    expect(ways.filter((w) => high(v[w]))).toEqual(['w1']);
    b.set('sel', 'position', 7);
    v = b.at(0.02);
    expect(ways.filter((w) => high(v[w]))).toEqual(['w7']);
    b.set('sel', 'position', 12);
    v = b.at(0.03);
    expect(ways.filter((w) => high(v[w]))).toEqual(['w12']);
  });

  it('a board finds the mode from the way that reads LOW', () => {
    const program = `void setup() {
  Serial.begin(9600);
  for (int p = 2; p <= 5; p++) pinMode(p, INPUT_PULLUP);
}
void loop() {
  for (int p = 2; p <= 5; p++) if (digitalRead(p) == LOW) Serial.println(p - 1);
  delay(10);
}
`;
    const sim = new TransientSimulation(
      partsNetlist([
        {
          id: 'mcu',
          definition: microcontroller,
          pins: { GND: '0', GND2: '0', D2: 'a', D3: 'b', D4: 'c', D5: 'd' },
          program,
        },
        {
          id: 'sel',
          definition: rotarySelectorSwitch,
          pins: { com: '0', p1: 'a', p2: 'b', p3: 'c', p4: 'd' },
          stimuli: { position: 3 },
        },
      ]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.05);
    const text = sim
      .takeMessages()
      .messages.map((m: DigitalMessage) => (m.type === 'serial' ? m.text : ''))
      .join('');
    expect(text.trim().split(/\r?\n/).at(-1)).toBe('3');
  });
});

describe('the BCD thumbwheel (#289)', () => {
  it('gives its digit as bits on 1, 2, 4 and 8', () => {
    const b = bench(
      [
        {
          id: 'tw',
          definition: bcdThumbwheel,
          pins: { c: 'v', b1: 'x1', b2: 'x2', b4: 'x4', b8: 'x8' },
        },
      ],
      ['x1', 'x2', 'x4', 'x8'],
    );
    const bits = (v: Readonly<Record<string, number>>) =>
      [1, 2, 4, 8].filter((n) => high(v[`x${n}`])).reduce((a, n) => a + n, 0);
    expect(bits(b.at(0.01))).toBe(0);
    for (const [i, digit] of [7, 9, 6].entries()) {
      b.set('tw', 'digit', digit);
      expect(bits(b.at(0.02 * (i + 1)))).toBe(digit);
    }
  });
});

describe('the pressure mat (#289)', () => {
  it('closes A1–A2 while stepped on; the tamper loop is always closed', () => {
    const b = bench(
      [{ id: 'mat', definition: pressureMat, pins: { a1: 'v', a2: 'alarm', t1: 'v', t2: 'loop' } }],
      ['alarm', 'loop'],
    );
    let v = b.at(0.01);
    expect(high(v['alarm'])).toBe(false);
    expect(high(v['loop'])).toBe(true);
    b.set('mat', 'pressed', true);
    v = b.at(0.02);
    expect(high(v['alarm'])).toBe(true);
    expect(high(v['loop'])).toBe(true);
  });
});

describe('the emergency stop (#289)', () => {
  it('is closed until hit, and stays open until it is twisted free', () => {
    const b = bench(
      [{ id: 'stop', definition: emergencyStop, pins: { '11': 'v', '12': 'out' } }],
      ['out'],
    );
    expect(high(b.at(0.01)['out'])).toBe(true);
    b.set('stop', 'stopped', true);
    expect(high(b.at(0.02)['out'])).toBe(false);
    // Latched: nothing changes until the Stimulus is set back.
    expect(high(b.at(0.05)['out'])).toBe(false);
    b.set('stop', 'stopped', false);
    expect(high(b.at(0.06)['out'])).toBe(true);
  });
});

describe('the footswitch (#289)', () => {
  it('joins COM to NC while up and to NO while down', () => {
    const b = bench(
      [{ id: 'pedal', definition: footswitch, pins: { com: 'v', no: 'down', nc: 'up' } }],
      ['down', 'up'],
    );
    let v = b.at(0.01);
    expect([high(v['up']), high(v['down'])]).toEqual([true, false]);
    b.set('pedal', 'pressed', true);
    v = b.at(0.02);
    expect([high(v['up']), high(v['down'])]).toEqual([false, true]);
  });
});
