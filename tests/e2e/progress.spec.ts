import { expect, test, type Page } from '@playwright/test';
import { completeLightAnLed, startMission } from './helpers';

const mission2 = (page: Page) => page.locator('[data-mission="add-a-switch"]');

test.describe('progress, unlocks and badges (#51)', () => {
  test('Mission 2 unlocks after Mission 1, and progress survives a reload', async ({ page }) => {
    await page.goto('/missions');
    await expect(mission2(page)).toHaveAttribute('data-locked', 'true');
    // The Mission it waits for is named in quotation marks (ADR-0116).
    await expect(mission2(page).getByTestId('mission-lock')).toContainText('“Light an LED”');

    await startMission(page, 'light-an-led');
    await completeLightAnLed(page);
    await page.getByRole('button', { name: 'Back to Missions' }).click();
    await expect(mission2(page)).toHaveAttribute('data-locked', 'false');

    await page.reload();
    await expect(mission2(page)).toHaveAttribute('data-locked', 'false');
    await expect(page.locator('[data-mission="light-an-led"]')).toContainText('Completed');
    await expect(page.locator('[data-badge="first-mission"]')).toHaveAttribute(
      'data-earned',
      'true',
    );
  });

  test('a badge toast appears once, in a live region, without taking focus', async ({ page }) => {
    await startMission(page, 'light-an-led');
    const toasts = page.getByTestId('toasts');
    await expect(toasts).toHaveAttribute('role', 'status');
    await expect(toasts).toHaveAttribute('aria-live', 'polite');

    await completeLightAnLed(page);
    const toast = page.getByTestId('toast').filter({ hasText: 'Badge earned: First light' });
    await expect(toast).toHaveCount(1);
    // Focus stays where the learner left it (the Settings field), not on the toast.
    const focusedInToast = await page.evaluate(
      () => document.activeElement?.closest('[data-testid="toasts"]') !== null,
    );
    expect(focusedInToast).toBe(false);
    await toast.getByRole('button', { name: 'Dismiss' }).click();
    await expect(toast).toHaveCount(0);

    // Completing it again earns nothing new.
    await startMission(page, 'light-an-led');
    await completeLightAnLed(page);
    await page.waitForTimeout(500);
    await expect(page.getByTestId('toast').filter({ hasText: 'First light' })).toHaveCount(0);
  });

  test('Reset progress, after confirmation, re-locks Mission 2', async ({ page }) => {
    await startMission(page, 'light-an-led');
    await completeLightAnLed(page);
    await page.getByRole('button', { name: 'Back to Missions' }).click();
    await expect(mission2(page)).toHaveAttribute('data-locked', 'false');

    // Cancel keeps everything.
    await page.getByRole('button', { name: 'Reset progress' }).click();
    const dialog = page.getByRole('dialog', { name: 'Reset all progress?' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(mission2(page)).toHaveAttribute('data-locked', 'false');

    await page.getByRole('button', { name: 'Reset progress' }).click();
    await dialog.getByRole('button', { name: 'Reset everything' }).click();
    await expect(dialog).toBeHidden();
    await expect(mission2(page)).toHaveAttribute('data-locked', 'true');
    await page.reload();
    await expect(mission2(page)).toHaveAttribute('data-locked', 'true');
  });
});

test('Missions are numbered within their topic, so each topic starts at 1 (ADR-0116)', async ({
  page,
}) => {
  await page.goto('/missions');
  const topics = page.locator('details[data-topic]');
  await expect(topics.first()).toBeVisible();
  const count = await topics.count();
  expect(count).toBeGreaterThan(1);
  for (let i = 0; i < count; i++) {
    const topic = topics.nth(i);
    if (!(await topic.evaluate((d) => (d as HTMLDetailsElement).open)))
      await topic.locator('summary').click();
    // The first Mission's heading starts with its number, read by screen readers.
    await expect(topic.locator('li.mission').first().getByRole('heading')).toHaveText(/^1\.\s/);
  }
});
