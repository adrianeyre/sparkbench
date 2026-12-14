import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
  dragPart,
  expectNoSeriousAxeViolations,
  topView,
  waitForBench,
  wireBetween,
} from './helpers';

// A first visit: nothing stored yet (the other specs mark the tour as seen).
test.use({ storageState: { cookies: [], origins: [] } });

const tour = (page: Page) => page.getByTestId('tour');

test.describe('onboarding tour (#61)', () => {
  test('starts on the first visit; after Skip and a reload it does not start again', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(tour(page)).toHaveAttribute('data-stop', 'welcome');
    await expect(tour(page)).toBeFocused();
    await tour(page).getByRole('button', { name: 'Skip tour' }).click();
    await expect(tour(page)).toHaveCount(0);
    await page.reload();
    await waitForBench(page);
    await page.waitForTimeout(300);
    await expect(tour(page)).toHaveCount(0);
  });

  test("completing the tour's actions ends with a Run and the LED lit", async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    await topView(page);
    await tour(page).getByRole('button', { name: 'Next' }).click();
    await expect(tour(page)).toHaveAttribute('data-stop', 'battery');
    await dragPart(page, 'battery', 'tp3', 'tn3');
    await expect(tour(page)).toHaveAttribute('data-stop', 'resistor');
    await dragPart(page, 'resistor', 'i10', 'i14');
    await expect(tour(page)).toHaveAttribute('data-stop', 'led');
    await dragPart(page, 'led', 'h14', 'h15');
    await expect(tour(page)).toHaveAttribute('data-stop', 'wire');
    await wireBetween(page, 'tp5', 'j10');
    await expect(tour(page)).toHaveAttribute('data-stop', 'run');
    await wireBetween(page, 'j15', 'tn10');
    await page.getByTestId('wire-tool').click();
    await page.getByTestId('run-toggle').click();
    await expect(tour(page)).toHaveAttribute('data-stop', 'done');
    const led = await page.evaluate(
      () => window.__sparkbench!.circuit().components.find((c) => c.definitionId === 'led')!.id,
    );
    await expect
      .poll(() => page.evaluate((id) => window.__sparkbench!.ledLevel(id), led))
      .toBeGreaterThan(0.1);
    await expect(tour(page)).toContainText('Your LED is lit.');
    await tour(page).getByRole('button', { name: 'Finish' }).click();
    await expect(tour(page)).toHaveCount(0);
  });

  test('can be re-opened from Help', async ({ page }) => {
    await page.goto('/');
    await tour(page).getByRole('button', { name: 'Skip tour' }).click();
    await page.getByRole('link', { name: 'Lessons', exact: true }).click();
    await page.getByRole('button', { name: 'Help' }).click();
    await page.getByTestId('help-tour').click();
    await expect(page).toHaveURL(/\/$/);
    await expect(tour(page)).toHaveAttribute('data-stop', 'welcome');
  });

  test('is keyboard operable, moves focus to each stop, and passes axe', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    await expect(tour(page)).toBeFocused();
    await expectNoSeriousAxeViolations(await new AxeBuilder({ page }).analyze());

    await page.keyboard.press('Tab');
    await expect(tour(page).getByRole('button', { name: 'Next' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(tour(page)).toHaveAttribute('data-stop', 'battery');
    await expect(tour(page)).toBeFocused();

    // "Show me" takes focus to the battery in the drawer; Enter, then Enter places it.
    await page.keyboard.press('Tab');
    await expect(tour(page).getByRole('button', { name: 'Show me' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(
      page.locator('[data-testid="parts-drawer"] [data-definition="battery"]'),
    ).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('canvas.bench-canvas')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(tour(page)).toHaveAttribute('data-stop', 'resistor');
    await expect(tour(page)).toBeFocused();
    await expectNoSeriousAxeViolations(await new AxeBuilder({ page }).analyze());

    // Escape ends the tour, and it stays ended.
    await page.keyboard.press('Escape');
    await expect(tour(page)).toHaveCount(0);
    await page.reload();
    await waitForBench(page);
    await expect(tour(page)).toHaveCount(0);
  });
});
