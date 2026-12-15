import { expect, test, type Page } from '@playwright/test';
import { reveal, FIRST_FRAMES_TIMEOUT } from './helpers';

/** Find the part on a board (#182). */

async function openQuiz(page: Page, id: string, storage: Record<string, string> = {}) {
  if (Object.keys(storage).length > 0)
    await page.addInitScript((s) => {
      for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    }, storage);
  await page.goto('/quiz');
  await reveal(page, `[data-quiz="${id}"]`);
  await page.locator(`[data-quiz="${id}"]`).click();
  await page.waitForFunction(() => (window.__sparkbenchStages?.quiz?.frameCount() ?? 0) > 0, null, {
    timeout: FIRST_FRAMES_TIMEOUT,
  });
}

const prompt = (page: Page) => page.getByTestId('quiz-prompt');
const score = (page: Page) => page.getByTestId('quiz-score');

/** Clicks the feature the current question asks for, on the 3D board. */
async function clickAsked(page: Page) {
  const id = await prompt(page).getAttribute('data-feature');
  const p = await page.evaluate(
    (f) => window.__sparkbenchStages!.quiz!.featureClientPosition(f!),
    id,
  );
  if (!p) throw new Error(`Feature ${id} is not on screen`);
  await page.mouse.click(p.x, p.y);
}

test.describe('Find the part on a board (#182)', () => {
  test("clicking the right Board feature on the Uno-style board's Quiz scores it; using a hint first does not", async ({
    page,
  }) => {
    await openQuiz(page, 'find-the-parts-uno');
    await expect(score(page)).toHaveText(/^Score: 0 \/ \d+$/);
    await expect(prompt(page)).toHaveText('Find the ATmega328P microcontroller.');
    await clickAsked(page);
    await expect(page.getByTestId('quiz-feedback')).toContainText(
      "Yes, that's the ATmega328P microcontroller.",
    );
    await expect(score(page)).toHaveText(/^Score: 1 \//);

    // A hint lights the area; the right answer then doesn't score.
    await expect(prompt(page)).not.toHaveText('Find the ATmega328P microcontroller.');
    await page.getByTestId('quiz-hint').click();
    await expect(page.getByTestId('quiz-hint')).toBeDisabled();
    await clickAsked(page);
    await expect(page.getByTestId('quiz-feedback')).toContainText("Yes, that's the");
    await expect(score(page)).toHaveText(/^Score: 1 \//);

    // Clicking the background is a miss.
    const canvas = page.getByTestId('board-stage').locator('canvas');
    const box = (await canvas.boundingBox())!;
    await page.mouse.click(box.x + 8, box.y + 8);
    await expect(page.getByTestId('quiz-feedback')).toHaveText(
      "That's not a Board feature. Try again.",
    );
  });

  test('the whole Quiz can be answered by keyboard, and its best score is kept', async ({
    page,
  }) => {
    await openQuiz(page, 'find-the-parts-nano');
    const canvas = page.getByTestId('board-stage').locator('canvas');
    await canvas.focus();
    // Step through the parts with the arrow keys until the focus ring is on the asked one.
    for (let guard = 0; guard < 40; guard++) {
      if (await page.getByTestId('quiz-summary').isVisible()) break;
      const asked = await prompt(page).getAttribute('data-feature');
      let found = false;
      for (let i = 0; i < 20 && !found; i++) {
        await canvas.press('ArrowRight');
        await expect(page.getByTestId('quiz-focus')).toHaveText(/^Part \d+ of \d+$/);
        found = await page.evaluate(
          (a) =>
            document.querySelector('[data-testid="quiz-focus"]')?.getAttribute('data-on') === a,
          asked,
        );
      }
      expect(found).toBe(true);
      await canvas.press('Enter');
    }
    await expect(page.getByTestId('quiz-summary')).toBeVisible();
    await expect(page.getByTestId('quiz-result')).toBeVisible();
    await page.getByRole('button', { name: 'Back to Quizzes' }).click();
    await expect(page.locator('[data-quiz="find-the-parts-nano"]')).toContainText('Best');
  });

  test('exam mode hides the hint', async ({ page }) => {
    await openQuiz(page, 'find-the-parts-pico', { 'sparkbench.learning.mode': 'exam' });
    await expect(prompt(page)).toBeVisible();
    await expect(page.getByTestId('quiz-hint')).toHaveCount(0);
  });
});
