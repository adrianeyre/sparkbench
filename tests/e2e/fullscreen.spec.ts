import { expect, test, type Page } from '@playwright/test';

import { openWithHooks } from './circuits';

/** #112: full-screen Bench mode. */

async function expectFullLayout(page: Page) {
  await expect(page.locator('[data-region="nav"]')).toBeVisible();
  await expect(page.locator('[data-region="drawer"]')).toBeAttached();
  await expect(page.locator('[data-region="panel"]')).toBeAttached();
}

async function expectFullScreenLayout(page: Page) {
  await expect(page.locator('[data-region="nav"]')).toHaveCount(0);
  await expect(page.locator('[data-region="drawer"]')).toHaveCount(0);
  await expect(page.locator('[data-region="panel"]')).toHaveCount(0);
  // Run controls stay reachable.
  await expect(page.getByTestId('run-toggle')).toBeVisible();
  await expect(page.getByTestId('run-toggle')).toBeEnabled();
  await expect(page.getByTestId('bench')).toBeVisible();
}

test.describe('Full-screen Bench (#112)', () => {
  test('toggling full screen hides the navigation and keeps Run controls reachable; Escape leaves', async ({
    page,
  }) => {
    await openWithHooks(page);
    await expectFullLayout(page);
    const toggle = page.getByRole('button', { name: 'Full screen' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expectFullScreenLayout(page);
    const leave = page.getByRole('button', { name: 'Leave full screen' });
    await expect(leave).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => document.fullscreenElement !== null)).toBe(true);

    // Run works from full screen.
    await page.getByTestId('run-toggle').click();
    await expect(page.getByTestId('run-state')).toContainText('Running');

    await page.keyboard.press('Escape');
    await expectFullLayout(page);
    await expect(page.getByRole('button', { name: 'Full screen' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBeNull();
  });

  test('without the Fullscreen API (iOS) it falls back to hiding layout regions', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(Document.prototype, 'fullscreenEnabled', {
        get: () => false,
        configurable: true,
      });
      Object.defineProperty(Document.prototype, 'webkitFullscreenEnabled', {
        get: () => false,
        configurable: true,
      });
    });
    await openWithHooks(page);
    // Keyboard only: focus the toggle and press Enter.
    await page.getByRole('button', { name: 'Full screen' }).focus();
    await page.keyboard.press('Enter');
    await expectFullScreenLayout(page);
    expect(await page.evaluate(() => document.fullscreenElement)).toBeNull();
    await page.keyboard.press('Escape');
    await expectFullLayout(page);
  });
});
