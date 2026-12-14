import { expect, test, type Page } from '@playwright/test';

import {
  load,
  openWithHooks,
  potCircuit,
  runFor,
  selectInList,
  waitForWorkerPaused,
} from './circuits';

/** #40: LED brightness follows the simulated current. */

const intensity = (page: Page) =>
  page.evaluate(() => window.__sparkbench!.ledIntensity('led') ?? 0);

async function setWiper(page: Page, percent: number) {
  const slider = page.getByLabel('Knob position (%)');
  await slider.fill(String(percent));
  await slider.dispatchEvent('change');
}

test.describe('LED brightness (#40)', () => {
  test('turning the pot changes the LED emissive intensity', async ({ page }) => {
    await openWithHooks(page);
    await load(page, potCircuit(0.9));
    await runFor(page);
    await selectInList(page, 'pot');
    await expect.poll(() => intensity(page)).toBeGreaterThan(0);
    const dim = await intensity(page);
    await setWiper(page, 10);
    await expect.poll(() => intensity(page)).toBeGreaterThan(dim * 1.5);
    const bright = await intensity(page);
    await setWiper(page, 50);
    await expect.poll(() => intensity(page)).toBeLessThan(bright);
    expect(await intensity(page)).toBeGreaterThan(dim);
  });

  test('Paused keeps the last brightness; Reset turns the LED off', async ({ page }) => {
    await openWithHooks(page);
    await load(page, potCircuit(0.2));
    expect(await intensity(page)).toBe(0);
    await runFor(page);
    await expect.poll(() => intensity(page)).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Pause' }).click();
    await waitForWorkerPaused(page);
    const paused = await intensity(page);
    expect(paused).toBeGreaterThan(0);
    await page.waitForTimeout(400);
    expect(await intensity(page)).toBe(paused);
    await page.getByTestId('run-reset').click();
    await expect.poll(() => intensity(page)).toBe(0);
  });
});
