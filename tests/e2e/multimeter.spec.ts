import { expect, test, type Page } from '@playwright/test';

import { load, openWithHooks, potCircuit, runFor, supplyAndResistor } from './circuits';
import { choose } from './helpers';

/** #41: the multimeter. */

/** Aims the camera at a Hole, so keyboard placement starts there. */
async function aimAt(page: Page, holeId: string) {
  await page.evaluate((id) => {
    const p = window.__sparkbench!.connectionPointWorldPosition({
      type: 'hole',
      boardId: 'bb',
      holeId: id,
    });
    if (!p) throw new Error(`no hole ${id}`);
    window.__sparkbench!.setCamera({
      target: { x: p.x, y: p.y, z: p.z },
      azimuth: 0,
      polar: 0.5,
      distance: 170,
    });
  }, holeId);
  await page.waitForTimeout(200);
}

/** Places a probe on a Hole using only the keyboard. */
async function placeProbe(page: Page, probe: 'red' | 'black', holeId: string) {
  await aimAt(page, holeId);
  await page.getByTestId(`place-${probe}`).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('canvas.bench-canvas')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId(`probe-${probe}`)).toContainText(`Hole ${holeId}`);
}

async function openMeter(page: Page) {
  await page.getByTestId('meter-toggle').click();
  await expect(page.getByRole('region', { name: 'Multimeter' })).toBeVisible();
}

test.describe('Multimeter (#41)', () => {
  test('a live voltage updates as the pot turns', async ({ page }) => {
    await openWithHooks(page);
    await load(page, potCircuit(0.2));
    await openMeter(page);
    await placeProbe(page, 'red', 'e20');
    await placeProbe(page, 'black', 'e21');
    await expect(page.getByTestId('meter-message')).toHaveText('Press Run to measure.');
    await runFor(page);
    const reading = page.getByTestId('meter-reading');
    await expect(reading).toHaveText(/^\d[\d.]* V$/);
    const before = await reading.textContent();

    // Turn the pot from its Settings (the Run keeps going).
    await page.locator('[data-component-id="pot"]').getByTestId('select-component').click();
    const slider = page.getByLabel('Knob position (%)');
    await slider.fill('60');
    await slider.dispatchEvent('change');
    await expect(reading).not.toHaveText(before!);
    await expect(reading).toHaveText(/^\d[\d.]* V$/);
    expect(await page.evaluate(() => window.__sparkbenchSim!.runState())).toBe('running');
  });

  test('probes and mode work with the keyboard only, and the reading is announced', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, supplyAndResistor());
    await page.getByTestId('meter-toggle').focus();
    await page.keyboard.press('Enter');
    const meter = page.getByRole('region', { name: 'Multimeter' });
    await expect(meter).toBeVisible();

    // Arrow keys move the probe cursor before Enter places it.
    await aimAt(page, 'e10');
    await page.getByTestId('place-red').focus();
    await page.keyboard.press('Enter');
    await expect(
      meter.getByRole('status').filter({ hasText: 'Placing the Red probe' }),
    ).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('probe-red')).toContainText('Red probe: Hole e10');
    await placeProbe(page, 'black', 'e14');

    // Mode radios: Volts is the default; arrow keys move between modes.
    const volts = meter.getByRole('radio', { name: 'DC volts' });
    await expect(volts).toBeChecked();
    await runFor(page);
    await expect(page.getByTestId('meter-reading')).toHaveText('9.00 V');
    const announce = page.getByTestId('meter-announce');
    await expect(announce).toHaveAttribute('aria-live', 'polite');
    await expect(announce).toContainText('9.00 V');

    // Ohms needs the Run stopped.
    await volts.focus();
    // Up wraps round to Continuity, then Ohms (DC amps would put the meter in series).
    await page.keyboard.press('ArrowUp');
    await expect(meter.getByRole('radio', { name: 'Continuity' })).toBeChecked();
    await page.keyboard.press('ArrowUp');
    await expect(meter.getByRole('radio', { name: 'Ohms' })).toBeChecked();
    await expect(page.getByTestId('meter-message')).toHaveText(
      'Stop the Run to measure resistance.',
    );
    await page.getByTestId('run-reset').click();
    await expect(page.getByTestId('meter-reading')).toHaveText('1.00 kΩ');
    await expect(announce).toContainText('1.00 kΩ');

    // Probes can be removed from the keyboard too.
    await page.getByTestId('remove-black').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('probe-black')).toContainText('Black probe: not placed');
    await expect(page.getByTestId('meter-message')).toHaveText('Place both probes.');
  });

  test('switching language updates the reading format without a reload (#122)', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, supplyAndResistor());
    await openMeter(page);
    await placeProbe(page, 'red', 'e10');
    await placeProbe(page, 'black', 'e14');
    await runFor(page);
    const reading = page.getByTestId('meter-reading');
    await expect(reading).toHaveText('9.00 V');

    // A marker on the window survives only if the page is not reloaded.
    await page.evaluate(() => ((window as unknown as { noReload: boolean }).noReload = true));
    await choose(page.locator('#language-selector'), 'de');
    await expect(reading).toHaveText('9,00 V');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await expect(page.getByRole('region', { name: 'Multimeter' })).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { noReload?: boolean }).noReload)).toBe(
      true,
    );
    expect(await page.evaluate(() => window.__sparkbenchSim!.runState())).toBe('running');

    // And back again.
    await choose(page.locator('#language-selector'), 'en');
    await expect(reading).toHaveText('9.00 V');
  });
});
