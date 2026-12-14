import { expect, test, type Page } from '@playwright/test';

import {
  generatorLedCircuit,
  load,
  openWithHooks,
  runFor,
  selectInList,
  simTime,
} from './circuits';

/** #63: the function generator driving a resistor and an LED. */

/** The LED's drawn brightness, sampled every 40 ms of wall time for `ms`. */
async function sampleLed(page: Page, ms: number): Promise<number[]> {
  return page.evaluate(async (duration) => {
    const levels: number[] = [];
    const end = performance.now() + duration;
    while (performance.now() < end) {
      levels.push(window.__sparkbench!.ledLevel('led'));
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    return levels;
  }, ms);
}

const spread = (levels: readonly number[]) => Math.max(...levels) - Math.min(...levels);
const mean = (levels: readonly number[]) => levels.reduce((a, b) => a + b, 0) / levels.length;

test.describe('Function generator (#63)', () => {
  test('at 1 Hz the LED visibly blinks; at 50 Hz it glows steadily and dimmer', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, generatorLedCircuit(1));
    await runFor(page, 0.1);
    // 3 s of wall time spans at least two full blinks, even when frames are slow under load.
    const slow = await sampleLed(page, 3000);
    // Fully on for half of each second and off for the other half.
    expect(Math.max(...slow)).toBeGreaterThan(0.3);
    expect(Math.min(...slow)).toBeLessThan(0.05);
    expect(slow.filter((l) => l > 0.3).length).toBeGreaterThanOrEqual(3);
    expect(slow.filter((l) => l < 0.05).length).toBeGreaterThanOrEqual(3);

    await page.evaluate(() => window.__sparkbenchSim!.reset());
    await load(page, generatorLedCircuit(50));
    await runFor(page, 0.2);
    const fast = await sampleLed(page, 1500);
    // Steady: no visible flicker, and dimmer than fully on.
    expect(spread(fast)).toBeLessThan(0.15);
    expect(mean(fast)).toBeGreaterThan(0.05);
    expect(mean(fast)).toBeLessThan(Math.max(...slow) * 0.85);
  });

  test('changing the frequency during a Run applies live', async ({ page }) => {
    await openWithHooks(page);
    await load(page, generatorLedCircuit(1));
    await runFor(page, 0.1);
    expect(spread(await sampleLed(page, 3000))).toBeGreaterThan(0.25);
    const before = await simTime(page);

    await selectInList(page, 'generator');
    // Main's frequency slider moves in 1 kHz steps: slide it to about 1 kHz.
    const frequency = page.getByTestId('setting-frequency');
    await frequency.fill('1000');
    await frequency.dispatchEvent('change');
    // The same Run carries on: no reset of simulated time.
    await expect(page.getByTestId('run-state')).toContainText('Running');
    expect(await simTime(page)).toBeGreaterThanOrEqual(before);
    // And the generator's output now switches about a thousand times a second: the LED glows steadily.
    await expect
      .poll(async () => spread(await sampleLed(page, 800)), { timeout: 10_000 })
      .toBeLessThan(0.15);
  });
});
