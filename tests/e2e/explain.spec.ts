import { expect, test } from '@playwright/test';

import {
  load,
  openWithHooks,
  potCircuit,
  runFor,
  selectInList,
  supplyAndResistor,
  topView,
} from './circuits';

/** #42: Explain mode. */
test.describe('Explain mode (#42)', () => {
  test('the resistor in 9 V + 1 kΩ shows 9.00 V, 9.00 mA and 81.0 mW', async ({ page }) => {
    await openWithHooks(page);
    await load(page, supplyAndResistor());
    await topView(page);
    await page.getByTestId('explain-toggle').click();
    await expect(page.getByTestId('explain-toggle')).toHaveAttribute('aria-pressed', 'true');
    // Click the resistor on the Bench.
    const at = await page.evaluate(() => window.__sparkbench!.componentClientPosition('resistor'));
    await page.mouse.click(at!.x, at!.y);
    const card = page.getByRole('dialog', { name: 'About Resistor' });
    await expect(card).toBeVisible();
    await expect(card.getByTestId('explain-press-run')).toBeVisible();
    await runFor(page);
    await expect(card.getByTestId('explain-voltage')).toHaveText('9.00 V');
    await expect(card.getByTestId('explain-current')).toHaveText('9.00 mA');
    await expect(card.getByTestId('explain-power')).toHaveText('81.0 mW');
    await expect(card.getByTestId('explain-rating')).toHaveText(/% of its .* rating/);
  });

  test('values update live as the pot turns', async ({ page }) => {
    await openWithHooks(page);
    await load(page, potCircuit(0.3));
    await page.getByTestId('explain-toggle').click();
    await runFor(page);
    await selectInList(page, 'pot');
    const card = page.getByRole('dialog', { name: 'About Potentiometer' });
    const current = card.getByTestId('explain-current');
    await expect(current).toHaveText(/[µm]A$/);
    const before = await current.textContent();
    // Turn the pot on its Settings while its card stays open.
    const slider = page.getByLabel('Knob position (%)');
    await slider.fill('80');
    await slider.dispatchEvent('change');
    await expect(card).toBeVisible();
    await expect(current).not.toHaveText(before!);
    await expect(current).toHaveText(/[µm]A$/);
  });

  test('the card is keyboard reachable, labelled for screen readers, and closes with Escape', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, supplyAndResistor());
    await page.getByTestId('explain-toggle').focus();
    await page.keyboard.press('Enter');
    await page.locator('[data-component-id="resistor"]').getByTestId('select-component').focus();
    await page.keyboard.press('Enter');
    const card = page.getByRole('dialog', { name: 'About Resistor' });
    await expect(card).toBeVisible();
    await expect(card).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(card.getByRole('button', { name: 'Close' })).toBeFocused();
    await expect(card.getByRole('heading', { name: 'About Resistor' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(card).toBeHidden();
    await expect(page.locator('canvas.bench-canvas')).toBeFocused();
  });

  test('at 375 px wide the card docks to the bottom with no horizontal scroll', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 740 });
    await openWithHooks(page);
    await load(page, supplyAndResistor());
    await page.getByTestId('explain-toggle').click();
    // On a phone the Circuit list is in the Properties drawer.
    const drawer = page.getByRole('button', { name: 'Properties', exact: true });
    await drawer.click();
    await selectInList(page, 'resistor');
    await drawer.click();
    const card = page.getByTestId('explain-card');
    await expect(card).toBeVisible();
    await runFor(page);
    await expect(card.getByTestId('explain-voltage')).toHaveText('9.00 V');
    const box = (await card.boundingBox())!;
    const viewport = page.viewportSize()!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 0.5);
    expect(viewport.height - (box.y + box.height)).toBeLessThan(24);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
