import { expect, test } from '@playwright/test';
import { openWithHooks, pressRun, selectInList } from './circuits';
import { componentIn, loadParts, onBench, pin, viewAround, wire } from './helpers';

/**
 * A servo on the Bench (#75): a function generator makes 1.5 ms pulses at
 * 50 Hz (a 7.5 % duty square wave from 0 V to 5 V), which centres the arm.
 */
test.describe('servo (#75)', () => {
  test('1.5 ms pulses from a function generator centre the arm', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, {
      components: [
        onBench('psu', 'dc-supply', -100, { voltage: 5, currentLimit: 2 }),
        onBench('gen', 'function-generator', -160, {
          waveform: 'square',
          frequency: 50,
          amplitude: 2.5,
          offset: 2.5,
          duty: 7.5,
        }),
        componentIn('s1', 'servo', { gnd: 'c40', vplus: 'c41', signal: 'c42' }),
      ],
      wires: [
        wire(pin('psu', 'positive'), 'tp1'),
        wire(pin('psu', 'negative'), 'tn1'),
        wire(pin('gen', 'negative'), 'tn2'),
        wire(pin('gen', 'positive'), 'a42'),
        wire('a40', 'tn40'),
        wire('a41', 'tp41'),
      ],
    });
    await viewAround(page, 'c41', 200);
    const angle = () => page.evaluate(() => window.__sparkbench!.servoAngle('s1'));
    // Before the Run the arm rests at its start angle.
    expect(await angle()).toBeCloseTo(0, 0);

    await pressRun(page);
    await expect.poll(angle, { timeout: 10_000 }).toBeGreaterThan(88);
    expect(await angle()).toBeLessThan(92);

    // The Properties panel says the same in words.
    await selectInList(page, 's1');
    await expect(page.getByTestId('servo-angle')).toHaveText(/Arm angle: (8[89]|9[0-2])°/);

    // Resetting the Run puts the arm back.
    await page.getByTestId('run-reset').click();
    await expect.poll(angle).toBeCloseTo(0, 0);
  });
});
