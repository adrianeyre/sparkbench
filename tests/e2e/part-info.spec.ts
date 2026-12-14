import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { expectNoSeriousAxeViolations, softwareWebGPU, waitForBench } from './helpers';

/**
 * A part's info (the ? under its star in the parts drawer): a large picture,
 * what the part is, and tabs for the Templates, Lessons and Quizzes that use
 * it, each with a button that opens it.
 */
test.use({ viewport: { width: 1280, height: 860 } });

const drawer = (page: Page) => page.getByTestId('parts-drawer');
const dialog = (page: Page) => page.getByTestId('part-info');

async function openInfo(page: Page, id: string) {
  await drawer(page).getByTestId('parts-search').fill(id.replace(/-/g, ' '));
  await drawer(page).locator(`section.group button[data-info="${id}"]`).click();
  await expect(dialog(page)).toBeVisible();
}

test.describe('part info from the parts drawer', () => {
  test('the ? under a star shows the part, what it is and where it is used', async ({ page }) => {
    // The picture is the part's drawer thumbnail: minutes in coming on a software renderer.
    test.setTimeout(240_000);
    await page.goto('/');
    await waitForBench(page);
    const info = drawer(page).locator('section.group button[data-info="led"]');
    await expect(info).toHaveAccessibleName('About LED');
    await openInfo(page, 'led');

    const d = dialog(page);
    await expect(d.getByRole('heading', { level: 2 })).toHaveText('LED');
    // The picture needs a second renderer, which a software WebGPU cannot draw.
    if (!(await softwareWebGPU(page)))
      await expect(d.getByTestId('part-info-image')).toBeVisible({ timeout: 180_000 });
    await expect(d.getByTestId('part-info-about')).toContainText(/LED/);
    await expect(d.getByTestId('part-info-facts')).toContainText('Pins');

    // Tabs for each kind that uses it, with how many; Templates first.
    const tabs = d.getByRole('tab');
    await expect(tabs).toHaveCount(3);
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.first()).toContainText('Templates');
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(d.getByTestId('part-info-panel').getByRole('button').first()).toHaveAccessibleName(
      /^Open the Lesson: /,
    );

    const results = await new AxeBuilder({ page }).include('[data-testid="part-info"]').analyze();
    await expectNoSeriousAxeViolations(results);

    await page.keyboard.press('Escape');
    await expect(d).toBeHidden();
    await expect(info).toBeFocused();
  });

  test('pressing ? on a part opens its info, and only tabs with something in them show', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForBench(page);
    await drawer(page).getByTestId('parts-search').fill('servo');
    const entry = drawer(page).locator('section.group button[data-definition="servo"]');
    await entry.focus();
    await page.keyboard.press('?');
    await expect(dialog(page)).toBeVisible();
    // The servo is in eight Templates and four Quizzes, but no Lesson.
    await expect(dialog(page).getByRole('tab')).toHaveText([/Templates\s*8/, /Quizzes\s*4/]);
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    // Focus goes back to the entry it was opened from.
    await expect(entry).toBeFocused();

    // → reaches the star, → again the ?, ← goes back. On a software renderer (CI) the
    // thumbnails drawing in the background can take focus for a moment, so start again
    // from the entry if that happens.
    await expect(async () => {
      await entry.focus();
      await page.keyboard.press('ArrowRight');
      await expect(drawer(page).locator('section.group button[data-star="servo"]')).toBeFocused({
        timeout: 2_000,
      });
      await page.keyboard.press('ArrowRight');
      await expect(drawer(page).locator('section.group button[data-info="servo"]')).toBeFocused({
        timeout: 2_000,
      });
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowLeft');
      await expect(entry).toBeFocused({ timeout: 2_000 });
    }).toPass({ timeout: 60_000 });
  });

  test('opens a Template on the Bench, a Lesson overview and a Quiz', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);

    await openInfo(page, 'servo');
    await dialog(page).getByRole('button', { name: 'Open the Servo tester Template' }).click();
    await expect(dialog(page)).toBeHidden();
    await expect
      .poll(() =>
        page.evaluate(() =>
          window.__sparkbench!.circuit().components.some((c) => c.definitionId === 'servo'),
        ),
      )
      .toBe(true);

    await openInfo(page, 'timer-555');
    await dialog(page)
      .getByRole('tab', { name: /Lessons/ })
      .click();
    await dialog(page)
      .getByRole('button', { name: 'Open the Lesson: The 555 timer: a blinker' })
      .click();
    await expect(page).toHaveURL(/\/lessons$/);
    await expect(page.getByTestId('lesson-view').getByRole('heading', { level: 1 })).toHaveText(
      'The 555 timer: a blinker',
    );

    await page.goto('/');
    await waitForBench(page);
    await openInfo(page, 'servo');
    await dialog(page)
      .getByRole('tab', { name: /Quizzes/ })
      .click();
    await dialog(page).getByRole('button', { name: 'Open the Quiz: Sense and move' }).click();
    await expect(page).toHaveURL(/\/quiz$/);
    await expect(page.getByTestId('quiz-prompt')).toBeVisible();
  });

  test('boards have a ? too', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    await drawer(page).getByTestId('parts-search').fill('breadboard');
    await drawer(page).locator('section.boards button[data-info="breadboard"]').click();
    await expect(dialog(page).getByRole('heading', { level: 2 })).toHaveText(/breadboard/i);
    await expect(dialog(page).getByTestId('part-info-about')).toContainText(/breadboard/i);
  });
});
