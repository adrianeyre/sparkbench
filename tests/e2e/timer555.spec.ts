import { expect, test } from '@playwright/test';
import { current, openWithHooks, pressRun } from './circuits';
import { blinker, EXPECTED_PERIOD_S, loadParts } from './helpers';

test.describe('555 timer (#70)', () => {
  test('a 555 blinker blinks its LED at the expected rate in real time', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, blinker());
    await pressRun(page);

    // Record when the LED comes on, for about five periods.
    const rises: number[] = [];
    let on = false;
    const until = Date.now() + EXPECTED_PERIOD_S * 1000 * 5.5;
    while (Date.now() < until) {
      const amps = await current(page, 'led/d');
      if (!on && amps > 0.004) rises.push(Date.now());
      on = on ? amps > 0.001 : amps > 0.004;
      await page.waitForTimeout(20);
    }
    // The first cycle is longer (C charges from 0 V to ⅔ Vcc), so time from the second rise.
    expect(rises.length, `rises at ${rises.join(', ')}`).toBeGreaterThanOrEqual(4);
    const later = rises.slice(1);
    const period = (later.at(-1)! - later[0]!) / (later.length - 1) / 1000;
    // Wall-clock timing in a browser: a loose band around ln2·(R1 + 2R2)·C ≈ 1.46 s.
    expect(period).toBeGreaterThan(EXPECTED_PERIOD_S * 0.85);
    expect(period).toBeLessThan(EXPECTED_PERIOD_S * 1.15);
  });
});
