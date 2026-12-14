import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { parseItem } from '../../src/learning/content/schema';
import type { Lesson } from '../../src/learning/content/types';
import { evaluateTemplate } from '../../src/learning/markdown/templates';
import { builtInDefinitions } from '../../src/model/definitions';
import type { Circuit } from '../../src/model/circuit';
import { runCircuit } from '../../src/sim/testing/run-circuit';
import { mathsContext } from '../../src/ui/learning/maths-context';

/**
 * The Lesson topics Capacitors (#88), Transistors (#90), Sensors (#91),
 * Op-amps and comparators (#92), The 555 timer (#93), Logic and digital (#94)
 * and the Circuit laws Lessons on Kirchhoff and the Wheatstone bridge (#95).
 * Every Lesson's Circuit Runs without a Fault and its text resolves in English
 * (see `lessons-content.test.ts`); here each live Circuit is switched on and
 * changed, and does what its Lesson says it does.
 */
const ROOT = resolve(import.meta.dirname, '../..');
const lessons = readContent(ROOT).flatMap((f) => {
  if (f.kind !== 'lessons') return [];
  const parsed = parseItem('lessons', f.json);
  return parsed.ok ? [parsed.value as Lesson] : [];
});
const lesson = (id: string) => {
  const found = lessons.find((l) => l.id === id);
  if (!found) throw new Error(`No Lesson "${id}"`);
  return found;
};
const byTopic = (topic: string) => lessons.filter((l) => l.topic === topic);

type CircuitRun = ReturnType<typeof runCircuit>;
const last = (run: CircuitRun) => run.samples.at(-1)!;
const ledCurrent = (run: CircuitRun, ledId = 'led') =>
  Math.abs(last(run).elements[`${ledId}/d`]!.current);
const voltage = (run: CircuitRun, id: string, element = 'r') =>
  last(run).elements[`${id}/${element}`]!.voltage;
const LIT = 1e-3;
const DARK = 1e-4;

/** Times the LED turned on during the samples so far. */
function turnOns(run: CircuitRun, ledId = 'led', from = 0): number[] {
  const times: number[] = [];
  let lit = false;
  for (const s of run.samples) {
    if (s.time < from) continue;
    const now = Math.abs(s.elements[`${ledId}/d`]!.current) > LIT;
    if (now && !lit) times.push(s.time);
    lit = now;
  }
  return times;
}

/** Presses and lets go of a push button. */
function press(run: CircuitRun, button = 'button', hold = 0.05) {
  const now = last(run).time;
  run.stimulus(button, 'pressed', true);
  run.until(now + hold);
  run.stimulus(button, 'pressed', false);
  run.until(now + 2 * hold);
}

describe('Lesson topics have at least 3 Lessons each (#88, #90–#95)', () => {
  it.each([
    'capacitors',
    'transistors',
    'sensors',
    'op-amps-and-comparators',
    '555-timer',
    'logic-and-digital',
  ])('%s', (topic) => {
    expect(byTopic(topic).length).toBeGreaterThanOrEqual(3);
  });

  it("circuit laws holds Kirchhoff's current and voltage laws and the Wheatstone bridge", () => {
    expect(byTopic('circuit-laws').map((l) => l.id)).toEqual(
      expect.arrayContaining([
        'kirchhoffs-current-law',
        'kirchhoffs-voltage-law',
        'wheatstone-bridge',
      ]),
    );
  });

  it('robots holds the differential drive Lesson (#211)', () => {
    expect(byTopic('robots').map((l) => l.id)).toEqual(['differential-drive']);
  });

  it('Lessons in a topic have distinct orders', () => {
    for (const topic of new Set(lessons.map((l) => l.topic))) {
      const orders = byTopic(topic).map((l) => l.order);
      expect(new Set(orders).size, topic).toBe(orders.length);
    }
  });
});

describe('Capacitors Lessons (#88)', () => {
  it('storing charge: the switch fills the capacitor, which keeps the LED lit after it is switched off', () => {
    const run = runCircuit(lesson('storing-charge').circuit);
    run.until(0.1);
    expect(ledCurrent(run)).toBeLessThan(DARK);
    run.setSetting('switch', 'on', true);
    run.until(1.5);
    // Full, less the drop across the 220 Ω filling resistor while the LED draws current.
    expect(voltage(run, 'capacitor', 'c')).toBeGreaterThan(7.5);
    expect(ledCurrent(run)).toBeGreaterThan(5e-3);
    run.setSetting('switch', 'on', false);
    run.until(1.8);
    // Still lit from the stored charge…
    expect(ledCurrent(run)).toBeGreaterThan(2e-3);
    // …fading as the capacitor empties.
    run.until(6);
    expect(ledCurrent(run)).toBeLessThan(1e-3);
    expect(run.faults()).toEqual([]);
  });

  it('a capacitor in series: the LED flashes when switched on, then goes out', () => {
    const run = runCircuit(lesson('capacitors-block-steady-current').circuit);
    run.until(0.1);
    run.setSetting('switch', 'on', true);
    run.until(0.15);
    expect(ledCurrent(run)).toBeGreaterThan(5e-3);
    run.until(4);
    expect(ledCurrent(run)).toBeLessThan(DARK);
    expect(run.faults()).toEqual([]);
  });

  it('capacitors in parallel add up: two take twice as long to fill as one', () => {
    const vAt = (on: boolean, t: number) => {
      const run = runCircuit(lesson('capacitors-in-parallel').circuit);
      if (!on) run.setSetting('switch', 'on', false);
      run.until(t);
      return voltage(run, 'c1', 'c');
    };
    // τ = 10 kΩ × 200 µF = 2 s with both, 1 s with one: 63 % of 9 V after one τ.
    expect(vAt(true, 2)).toBeCloseTo(9 * (1 - Math.exp(-1)), 0);
    expect(vAt(false, 1)).toBeCloseTo(9 * (1 - Math.exp(-1)), 0);
  });

  it('the RC time constant Lesson now comes second, after storing charge', () => {
    expect(lesson('storing-charge').order).toBeLessThan(lesson('rc-time-constant').order);
  });
});

describe('Transistors Lessons (#90)', () => {
  it('transistor switch: the LED lights when the switch is turned on', () => {
    const run = runCircuit(lesson('transistor-switch').circuit);
    run.until(0.05);
    expect(ledCurrent(run)).toBeLessThan(DARK);
    run.setSetting('switch', 'on', true);
    run.until(0.1);
    expect(ledCurrent(run)).toBeGreaterThan(0.01);
    expect(run.faults()).toEqual([]);
  });

  it('current gain: the collector current is about 200 times the base current, and follows the knob', () => {
    const run = runCircuit(lesson('current-gain').circuit);
    run.until(0.05);
    const ib = Math.abs(last(run).elements['rb/r']!.current);
    const ic = ledCurrent(run);
    expect(ic / ib).toBeGreaterThan(150);
    expect(ic / ib).toBeLessThan(250);
    run.setSetting('pot', 'wiper', 0.1);
    run.until(0.1);
    expect(ledCurrent(run)).toBeGreaterThan(ic * 1.5);
  });

  it('PNP: switching the base to − turns the LED on', () => {
    const run = runCircuit(lesson('pnp-transistors').circuit);
    run.until(0.05);
    expect(ledCurrent(run)).toBeLessThan(DARK);
    run.setSetting('switch', 'on', true);
    run.until(0.1);
    expect(ledCurrent(run)).toBeGreaterThan(0.01);
    expect(run.faults()).toEqual([]);
  });

  it('PNP: an NPN transistor swapped in stays dark, as the Lesson says', () => {
    const c = lesson('pnp-transistors').circuit;
    const run = runCircuit({
      ...c,
      components: c.components.map((p) =>
        p.id === 'transistor' ? { ...p, definitionId: 'npn-transistor' } : p,
      ),
    });
    run.setSetting('switch', 'on', true);
    run.until(0.05);
    expect(ledCurrent(run)).toBeLessThan(DARK);
  });

  it('delay timer: the LED stays on for a few seconds after the button is let go', () => {
    const run = runCircuit(lesson('delay-timer').circuit);
    run.until(0.05);
    expect(ledCurrent(run)).toBeLessThan(DARK);
    press(run, 'button', 0.5);
    run.until(2);
    expect(ledCurrent(run)).toBeGreaterThan(0.01);
    run.until(30);
    expect(ledCurrent(run)).toBeLessThan(LIT);
    expect(run.faults()).toEqual([]);
  });
});

describe('Sensors Lessons (#91)', () => {
  it('LDR: more light means a brighter LED', () => {
    const run = runCircuit(lesson('light-dependent-resistors').circuit);
    run.stimulus('ldr', 'light', 1);
    run.until(0.05);
    const dim = ledCurrent(run);
    run.stimulus('ldr', 'light', 10_000);
    run.until(0.1);
    expect(dim).toBeLessThan(0.5e-3);
    expect(ledCurrent(run)).toBeGreaterThan(0.015);
    expect(run.faults()).toEqual([]);
  });

  it('night light: dark in daylight, lit in the dark', () => {
    const run = runCircuit(lesson('night-light').circuit);
    run.until(0.05);
    expect(ledCurrent(run)).toBeLessThan(DARK);
    run.stimulus('ldr', 'light', 1);
    run.until(0.1);
    expect(ledCurrent(run)).toBeGreaterThan(0.01);
    expect(run.faults()).toEqual([]);
  });

  it('thermistor: the warning LED lights when it gets hot', () => {
    const run = runCircuit(lesson('thermistors').circuit);
    run.until(0.05);
    expect(ledCurrent(run)).toBeLessThan(DARK);
    run.stimulus('thermistor', 'temperature', 80);
    run.until(0.1);
    expect(ledCurrent(run)).toBeGreaterThan(0.01);
    expect(run.faults()).toEqual([]);
  });

  it('reed switch: a magnet brought close lights the LED', () => {
    const run = runCircuit(lesson('magnetic-sensors').circuit);
    run.until(0.05);
    expect(ledCurrent(run)).toBeLessThan(DARK);
    run.stimulus('reed', 'magnetDistance', 5);
    run.until(0.1);
    expect(ledCurrent(run)).toBeGreaterThan(0.01);
    run.stimulus('reed', 'magnetDistance', 50);
    run.until(0.15);
    expect(ledCurrent(run)).toBeLessThan(DARK);
    expect(run.faults()).toEqual([]);
  });
});

describe('Op-amps and comparators Lessons (#92)', () => {
  it('comparator: the LED lights only while the knob voltage is above the 4.5 V reference', () => {
    const run = runCircuit(lesson('comparators').circuit);
    run.until(0.05);
    expect(ledCurrent(run)).toBeGreaterThan(5e-3);
    run.setSetting('pot', 'wiper', 0.7);
    run.until(0.1);
    expect(ledCurrent(run)).toBeLessThan(DARK);
    expect(run.faults()).toEqual([]);
  });

  /** The op-amp's output voltage: the drop across its load resistor and LED. */
  const vOut = (run: CircuitRun) => voltage(run, 'resistor') + voltage(run, 'led', 'd');

  it('voltage follower: the output copies the knob voltage', () => {
    const run = runCircuit(lesson('voltage-followers').circuit);
    run.until(0.05);
    expect(vOut(run)).toBeCloseTo(4.5, 1);
    run.setSetting('pot', 'wiper', 0.3);
    run.until(0.1);
    expect(vOut(run)).toBeCloseTo(6.3, 1);
    expect(run.faults()).toEqual([]);
  });

  it('non-inverting amplifier: the output is 1 + Rf/Rg times the input', () => {
    const run = runCircuit(lesson('non-inverting-amplifiers').circuit);
    run.until(0.05);
    expect(vOut(run)).toBeCloseTo(2 * 1.8, 1);
    run.setSetting('rf', 'resistance', 22000);
    run.until(0.1);
    expect(vOut(run)).toBeCloseTo(3.2 * 1.8, 1);
    expect(run.faults()).toEqual([]);
  });
});

describe('The 555 timer Lessons (#93)', () => {
  /** Blink frequency from the time between turn-ons, skipping the first (longer) charge. */
  const frequency = (run: CircuitRun) => {
    const on = turnOns(run);
    const gaps = on.slice(2).map((t, i) => t - on[i + 1]!);
    return gaps.length / gaps.reduce((a, b) => a + b, 0);
  };

  it('astable: the LED blinks at 1.44 / ((R1 + 2 R2) C)', () => {
    const run = runCircuit(lesson('555-astable').circuit);
    run.until(5);
    expect(frequency(run)).toBeCloseTo(1.44 / ((1000 + 2 * 10000) * 47e-6), 0);
    expect(run.faults()).toEqual([]);
  });

  it('monostable: one press lights the LED for about 1.1 R C', () => {
    const run = runCircuit(lesson('555-monostable').circuit);
    run.until(0.2);
    expect(ledCurrent(run)).toBeLessThan(DARK);
    press(run);
    run.until(4);
    expect(ledCurrent(run)).toBeGreaterThan(0.01);
    run.until(7);
    expect(ledCurrent(run)).toBeLessThan(DARK);
    const [on] = turnOns(run);
    const off = run.samples.find(
      (s) => s.time > on! && Math.abs(s.elements['led/d']!.current) < LIT,
    );
    expect(off!.time - on!).toBeCloseTo(1.1 * 47000 * 100e-6, 0);
  });

  it('changing speed: turning the knob changes how fast it blinks', () => {
    const at = (wiper: number) => {
      const c = lesson('555-changing-speed').circuit;
      const run = runCircuit(c);
      run.setSetting('pot', 'wiper', wiper);
      run.until(4);
      return frequency(run);
    };
    const expected = (w: number) => 1.44 / ((1000 + 2 * (1000 + 10000 * w)) * 47e-6);
    expect(at(0.2)).toBeCloseTo(expected(0.2), 0);
    expect(at(0.8)).toBeCloseTo(expected(0.8), 0);
    expect(at(0.2)).toBeGreaterThan(at(0.8) * 2);
  });
});

describe('Logic and digital Lessons (#94)', () => {
  it('NOT gate: the LED is on when the switch is off, and off when it is on', () => {
    const run = runCircuit(lesson('not-gates').circuit);
    run.until(0.05);
    expect(ledCurrent(run)).toBeGreaterThan(5e-3);
    run.setSetting('switch-a', 'on', true);
    run.until(0.1);
    expect(ledCurrent(run)).toBeLessThan(DARK);
    expect(run.faults()).toEqual([]);
  });

  /** The truth table of the gate chip, read from the LED. */
  function truthTable(circuit: Circuit): boolean[] {
    const run = runCircuit(circuit);
    const out: boolean[] = [];
    let t = 0;
    for (const [a, b] of [
      [false, false],
      [false, true],
      [true, false],
      [true, true],
    ] as const) {
      run.setSetting('switch-a', 'on', a);
      run.setSetting('switch-b', 'on', b);
      run.until((t += 0.05));
      out.push(ledCurrent(run) > LIT);
    }
    expect(run.faults()).toEqual([]);
    return out;
  }
  const withChip = (definitionId: string): Circuit => {
    const c = lesson('logic-gates').circuit;
    return {
      ...c,
      components: c.components.map((p) => (p.id === 'chip' ? { ...p, definitionId } : p)),
    };
  };

  it('AND gate: the LED lights only with both switches on; swapped chips follow their own tables', () => {
    expect(truthTable(lesson('logic-gates').circuit)).toEqual([false, false, false, true]);
    expect(truthTable(withChip('or-gate'))).toEqual([false, true, true, true]);
    expect(truthTable(withChip('nand-gate'))).toEqual([true, true, true, false]);
    expect(truthTable(withChip('xor-gate'))).toEqual([false, true, true, false]);
  });

  it('flip-flop: the LED remembers D from the last button press', () => {
    const run = runCircuit(lesson('flip-flops').circuit);
    run.until(0.05);
    expect(ledCurrent(run)).toBeLessThan(DARK);
    run.setSetting('switch-d', 'on', true);
    run.until(0.1);
    expect(ledCurrent(run)).toBeLessThan(DARK); // not until the clock ticks
    press(run);
    expect(ledCurrent(run)).toBeGreaterThan(5e-3);
    run.setSetting('switch-d', 'on', false);
    run.until(last(run).time + 0.05);
    expect(ledCurrent(run)).toBeGreaterThan(5e-3); // remembered
    press(run);
    expect(ledCurrent(run)).toBeLessThan(DARK);
    expect(run.faults()).toEqual([]);
  });

  it('binary counter: the four LEDs count button presses in binary', () => {
    const run = runCircuit(lesson('binary-counters').circuit);
    run.until(0.05);
    const shown = () =>
      [0, 1, 2, 3].reduce((n, bit) => n + (ledCurrent(run, `led${bit}`) > LIT ? 1 << bit : 0), 0);
    expect(shown()).toBe(0);
    for (let presses = 1; presses <= 5; presses += 1) {
      press(run);
      expect(shown()).toBe(presses);
    }
    expect(run.faults()).toEqual([]);
  });
});

describe("Circuit laws Lessons: Kirchhoff's laws and the Wheatstone bridge (#95)", () => {
  /** A live Maths value from a Lesson's Circuit after a short Run, as the Maths tab works it out. */
  function live(id: string, template: string, change?: (run: CircuitRun) => void): number {
    const run = runCircuit(lesson(id).circuit);
    change?.(run);
    run.until(0.05);
    const context = mathsContext(run.circuit(), builtInDefinitions, last(run));
    return evaluateTemplate(template, context).value!;
  }

  it('KCL Lesson: the live current sum at the junction is 0 within tolerance', () => {
    const into = live('kirchhoffs-current-law', 'I(r1)');
    expect(into).toBeGreaterThan(1e-3);
    expect(Math.abs(live('kirchhoffs-current-law', 'I(r1) - I(r2) - I(r3) : A'))).toBeLessThan(
      into * 1e-6,
    );
    // Still true after changing a branch.
    expect(
      Math.abs(
        live('kirchhoffs-current-law', 'I(r1) - I(r2) - I(r3) : A', (run) =>
          run.setSetting('r3', 'resistance', 1000),
        ),
      ),
    ).toBeLessThan(into * 1e-6);
  });

  it('KVL Lesson: the live loop voltage sum is 0 within tolerance', () => {
    const sum = 'V(battery) - V(r1) - V(r2) - V(r3) : V';
    expect(live('kirchhoffs-voltage-law', 'V(battery)')).toBeGreaterThan(8.9);
    expect(Math.abs(live('kirchhoffs-voltage-law', sum))).toBeLessThan(1e-6);
    expect(
      Math.abs(
        live('kirchhoffs-voltage-law', sum, (run) => run.setSetting('r2', 'resistance', 10000)),
      ),
    ).toBeLessThan(1e-6);
  });

  it('Wheatstone bridge: the meter reads about 0 V when the knob balances the bridge', () => {
    // Balanced when the knob's lower part over its upper part equals rx / r1 = 2.2:
    // wiper = 1 / (1 + 2.2) = 0.3125.
    const meter = (wiper: number) =>
      live('wheatstone-bridge', 'V(meter)', (run) => run.setSetting('pot', 'wiper', wiper));
    expect(Math.abs(meter(0.5))).toBeGreaterThan(1);
    expect(Math.abs(meter(0.3125))).toBeLessThan(0.01);
    expect(
      live('wheatstone-bridge', 'r1.resistance * (1 - pot.wiper) / pot.wiper : Ω', (run) =>
        run.setSetting('pot', 'wiper', 0.3125),
      ),
    ).toBeCloseTo(2200, 0);
  });
});
