import { expect, test, type Page } from '@playwright/test';

import { load, ledNoResistor, openWithHooks, runFor, shortCircuit, topView } from './circuits';
import { expectCanvasBaseline, quietQualityHint } from './helpers';

test.beforeEach(({ page }) => quietQualityHint(page));

/** #39: Fault visuals on the Bench. */

const appearance = (page: Page, id: string) =>
  page.evaluate((cid) => window.__sparkbench!.componentAppearance(cid), id);
const wireHighlighted = (page: Page, id: string) =>
  page.evaluate((wid) => window.__sparkbench!.wireAppearance(wid)?.highlighted, id);
const particles = (page: Page) => page.evaluate(() => window.__sparkbench!.particleSystemCount());

test.describe('Fault visuals (#39)', () => {
  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('an LED with no resistor shows damage on the Bench and the Fault is listed', async ({
      page,
    }) => {
      await openWithHooks(page);
      await load(page, ledNoResistor());
      await topView(page);
      await runFor(page, 0.02);
      await expect.poll(async () => (await appearance(page, 'led'))?.damaged).toBe(true);
      const faults = page.getByRole('region', { name: 'Faults' });
      await expect(faults).toContainText('LED has been damaged');
      // Not colour alone: a text label sits over the damaged Component.
      await expect(page.getByTestId('fault-label').filter({ hasText: 'Damaged' })).toBeVisible();
      await page.getByTestId('run-toggle').click(); // Pause so the frame is still.
      await page.waitForTimeout(300);
      await expectCanvasBaseline(
        page,
        page.locator('canvas.bench-canvas'),
        'fault-led-damaged.png',
        {
          mask: [page.getByTestId('fault-label')],
        },
      );
    });

    test('no particle system is created, and the static versions carry a text label', async ({
      page,
    }) => {
      await openWithHooks(page);
      await load(page, shortCircuit());
      await topView(page);
      await runFor(page, 0.02);
      await expect.poll(() => wireHighlighted(page, 'short')).toBe(true);
      await expect(
        page.getByTestId('fault-label').filter({ hasText: 'Short circuit' }),
      ).toBeVisible();
      await page.waitForTimeout(500);
      expect(await particles(page)).toBe(0);
    });
  });

  test('a short shows sparks and smoke, and the shorted Wire is highlighted', async ({ page }) => {
    await openWithHooks(page);
    await load(page, shortCircuit());
    await topView(page);
    await runFor(page, 0.02);
    await expect.poll(() => wireHighlighted(page, 'short')).toBe(true);
    await expect.poll(() => particles(page)).toBeGreaterThan(0);
    expect((await appearance(page, 'supply'))?.shortHighlight).toBe(true);
    // Wires off the shorted path stay as they are.
    expect(await wireHighlighted(page, 'w1')).toBe(false);
    await expect(page.getByRole('region', { name: 'Faults' })).toContainText('Short circuit');
  });

  test('Reset removes the visuals', async ({ page }) => {
    await openWithHooks(page);
    await load(page, shortCircuit());
    await topView(page);
    await runFor(page, 0.02);
    await expect.poll(() => wireHighlighted(page, 'short')).toBe(true);
    await expect.poll(() => particles(page)).toBeGreaterThan(0);
    await page.getByTestId('run-reset').click();
    await expect.poll(() => wireHighlighted(page, 'short')).toBe(false);
    await expect.poll(() => particles(page)).toBe(0);
    expect(await appearance(page, 'supply')).toMatchObject({
      damaged: false,
      shortHighlight: false,
    });
    await expect(page.getByTestId('fault-label')).toHaveCount(0);
  });

  test('Reset clears LED damage', async ({ page }) => {
    await openWithHooks(page);
    await load(page, ledNoResistor());
    await runFor(page, 0.02);
    await expect.poll(async () => (await appearance(page, 'led'))?.damaged).toBe(true);
    await page.getByTestId('run-reset').click();
    await expect.poll(async () => (await appearance(page, 'led'))?.damaged).toBe(false);
  });
});
