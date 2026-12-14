import { expect, test, type Page } from '@playwright/test';
import { load, openWithHooks, runFor, shortCircuit, topView } from './circuits';
import { completeLightAnLed, startMission } from './helpers';

/** Settings that act on the Bench and on progress (#109). */

const particles = (page: Page) => page.evaluate(() => window.__sparkbench!.particleSystemCount());

async function setReducedMotion(page: Page, on: boolean) {
  const nav = page.getByRole('navigation', { name: 'Main' });
  await nav.getByRole('link', { name: 'Settings' }).click();
  await page.getByTestId('settings-reduced-motion').setChecked(on);
  await nav.getByRole('link', { name: 'Bench', exact: true }).click();
}

/** Clicks Top view and records the camera's polar angle over the next few frames. */
const presetFrames = (page: Page) =>
  page.evaluate(async () => {
    const h = window.__sparkbench!;
    h.setCamera({ polar: 60, distance: 260 });
    await new Promise((r) => requestAnimationFrame(r));
    [...document.querySelectorAll('button')].find((b) => b.textContent === 'Top view')!.click();
    const seen: number[] = [];
    for (let i = 0; i < 5; i++) {
      await new Promise((r) => requestAnimationFrame(r));
      seen.push(h.getCamera().polar);
    }
    return seen;
  });

test.describe('reduced motion setting (#109)', () => {
  test('[e2e] when on, there are no sparks and the camera jumps instead of easing', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openWithHooks(page);
    // Off (the device doesn't ask for it): the camera eases between presets.
    const easing = await presetFrames(page);
    expect(easing[0]).toBeGreaterThan(5);

    await setReducedMotion(page, true);
    const jumps = await presetFrames(page);
    for (const polar of jumps) expect(polar).toBeLessThan(2);

    await load(page, shortCircuit());
    await topView(page);
    await runFor(page, 0.02);
    await expect(
      page.getByTestId('fault-label').filter({ hasText: 'Short circuit' }),
    ).toBeVisible();
    await page.waitForTimeout(500);
    expect(await particles(page)).toBe(0);

    // Turned off again, a fresh short sparks.
    await page.getByTestId('run-reset').click();
    await setReducedMotion(page, false);
    await runFor(page, 0.02);
    await expect.poll(() => particles(page)).toBeGreaterThan(0);
  });
});

test.describe('reset progress from Settings (#109)', () => {
  test('[e2e] asks first, then clears progress and badges but keeps saved Circuits', async ({
    page,
  }) => {
    await startMission(page, 'light-an-led');
    await completeLightAnLed(page);
    await page.getByRole('button', { name: 'Back to Missions' }).click();
    await expect(page.locator('[data-badge="first-mission"]')).toHaveAttribute(
      'data-earned',
      'true',
    );

    // Save a Circuit.
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Bench', exact: true })
      .click();
    const saves = page.getByRole('dialog', { name: 'Saved Circuits' });
    await page.getByRole('button', { name: 'Saves' }).click();
    await expect(page.getByTestId('saves-name')).toHaveValue(/\S/);
    await page.getByTestId('saves-name').fill('Keep me');
    await saves.getByRole('button', { name: 'Save as new' }).click();
    await expect(page.getByTestId('saves-status')).toHaveText('Saved “Keep me”.');
    await saves.getByRole('button', { name: 'Close' }).click();

    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Settings' })
      .click();
    // Cancelling changes nothing.
    await page.getByTestId('settings-reset').click();
    const confirm = page.getByRole('alertdialog', { name: 'Reset all progress?' });
    await expect(confirm).toBeVisible();
    await page.getByTestId('settings-reset-no').click();
    await expect(confirm).toBeHidden();
    await page.goto('/missions');
    await expect(page.locator('[data-mission="light-an-led"]')).toContainText('Completed');

    await page.goto('/settings');
    await page.getByTestId('settings-reset').click();
    await page.getByTestId('settings-reset-yes').click();
    await expect(page.getByTestId('settings-reset-status')).toHaveText('Progress reset.');

    await page.goto('/missions');
    await expect(page.locator('[data-mission="light-an-led"]')).not.toContainText('Completed');
    await expect(page.locator('[data-mission="add-a-switch"]')).toHaveAttribute(
      'data-locked',
      'true',
    );
    await expect(page.locator('[data-badge="first-mission"]')).toHaveAttribute(
      'data-earned',
      'false',
    );

    // The saved Circuit is still there.
    await page.goto('/');
    await page.getByRole('button', { name: 'Saves' }).click();
    await expect(page.getByTestId('saves-list')).toContainText('Keep me');
  });
});
