import { expect, test } from '@playwright/test';
import { dragPart, startMission } from './helpers';

test.describe('exam mode (#52)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/missions');
    const toggle = page.getByTestId('exam-toggle');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await startMission(page, 'light-an-led');
  });

  test('the Hint control is absent and no Ghost hint is drawn', async ({ page }) => {
    await expect(page.getByTestId('mission-mode')).toHaveText('Exam mode: no hints');
    await expect(page.getByTestId('mission-hint')).toHaveCount(0);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.__sparkbench!.ghostCount())).toBe(0);
  });

  test('Mission Steps still advance when built correctly', async ({ page }) => {
    await expect(page.getByTestId('mission-step-counter')).toHaveText('Step 1 of 2');
    await dragPart(page, 'resistor', 'i10', 'i14');
    await expect(page.getByTestId('mission-step-counter')).toHaveText('Step 2 of 2');
  });

  test('exam mode is remembered across a reload', async ({ page }) => {
    await page.reload();
    await expect(page.getByTestId('exam-toggle')).toHaveAttribute('aria-checked', 'true');
  });
});
