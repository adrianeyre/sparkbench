import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun } from './circuits';
import { componentIn, dip, loadParts, onBench, pin, wire } from './helpers';

/**
 * Sequential logic on the Bench (#68): a function generator clocks a 74HC393
 * whose Q0–Q3 each drive an LED through a resistor. Watching in real time, the
 * LEDs show a binary count.
 */
const CLOCK_HZ = 4;

/** Pin 1 in e20: CP1 e20, MR1 e21, Q0–Q3 e22–e25, GND e26, VCC f20. */
function counterCircuit() {
  const leds = [0, 1, 2, 3].flatMap((bit) => {
    const c = 32 + bit * 7;
    return [
      componentIn(`r${bit}`, 'resistor', { 1: `b${c}`, 2: `b${c + 4}` }, { resistance: 330 }),
      componentIn(
        `q${bit}`,
        'led',
        { anode: `c${c + 4}`, cathode: `c${c + 5}` },
        { colour: 'red' },
      ),
    ];
  });
  const ledWires = [0, 1, 2, 3].flatMap((bit) => {
    const c = 32 + bit * 7;
    return [wire(`a${22 + bit}`, `a${c}`), wire(`a${c + 5}`, `tn${c + 5 - 10}`)];
  });
  return {
    components: [
      onBench('psu', 'dc-supply', -100, { voltage: 5, currentLimit: 1 }),
      onBench('gen', 'function-generator', -160, {
        waveform: 'square',
        frequency: CLOCK_HZ,
        amplitude: 2.5,
        offset: 2.5,
        duty: 50,
      }),
      componentIn('u1', 'counter-74hc393', dip(20, 14)),
      ...leds,
    ],
    wires: [
      wire(pin('psu', 'positive'), 'tp1'),
      wire(pin('psu', 'negative'), 'tn1'),
      wire(pin('gen', 'negative'), 'tn2'),
      wire(pin('gen', 'positive'), 'a20'),
      // MR1 low (counting), VCC and GND; the second counter's clear held high.
      wire('a21', 'tn12'),
      wire('a26', 'tn16'),
      wire('j20', 'bp10'),
      wire('j22', 'bp12'),
      wire('bp1', 'tp3'),
      ...ledWires,
    ],
  };
}

/** Simulated time and the count the LEDs show, read together from one snapshot. */
function reading(page: Page) {
  return page.evaluate(() => {
    const sim = window.__sparkbenchSim!;
    let value = 0;
    for (let bit = 0; bit < 4; bit++)
      if (Math.abs(sim.elementValue(`q${bit}/d`)?.current ?? 0) > 0.002) value |= 1 << bit;
    return { time: sim.time(), value };
  });
}

test.describe('74HC393 counter (#68)', () => {
  test('a function generator clocking a 74HC393 shows a binary count on four LEDs', async ({
    page,
  }) => {
    await openWithHooks(page);
    await loadParts(page, counterCircuit());
    await pressRun(page);

    // The square wave starts high and falls at (k + ½) / f: the 393 counts each falling edge.
    const expected = (t: number) => Math.floor(t * CLOCK_HZ + 0.5) % 16;
    const seen = new Set<number>();
    let checked = 0;
    const until = Date.now() + 6_000;
    while (Date.now() < until) {
      const { time, value } = await reading(page);
      const phase = (time * CLOCK_HZ + 0.5) % 1;
      // Skip readings within a few milliseconds of an edge.
      if (time > 0 && phase > 0.02 && phase < 0.98) {
        expect(value, `at ${time.toFixed(3)} s`).toBe(expected(time));
        seen.add(value);
        checked += 1;
      }
      await page.waitForTimeout(40);
    }
    expect(checked).toBeGreaterThan(20);
    // Real time at 4 Hz: about 24 counts in six seconds, so every LED took part.
    expect(seen.size, `counts seen: ${[...seen].join(', ')}`).toBeGreaterThanOrEqual(12);
    expect([...seen].some((v) => v >= 8)).toBe(true);
  });
});
