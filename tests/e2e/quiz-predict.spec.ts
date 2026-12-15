import { expect, test, type Page } from '@playwright/test';
import { reveal, FIRST_FRAMES_TIMEOUT } from './helpers';

async function openQuiz(page: Page) {
  await page.goto('/quiz');
  await reveal(page, '[data-quiz="predict-the-output"]');
  await page.locator('[data-quiz="predict-the-output"]').click();
  await page.waitForFunction(
    () => (window.__sparkbenchEmbeds?.predict?.frameCount() ?? 0) > 3,
    null,
    { timeout: FIRST_FRAMES_TIMEOUT },
  );
}

async function predict(page: Page, value: string) {
  await page.getByTestId('predict-input').fill(value);
  await page.getByTestId('predict-check').click();
}

const feedback = (page: Page) => page.getByTestId('quiz-feedback');

test.describe('predict-the-output Quiz (#85)', () => {
  test('a prediction within the band is right; outside it shows the actual value and a worked explanation', async ({
    page,
  }) => {
    await openQuiz(page);
    // Question 1: the 1 kΩ of a 2 kΩ + 1 kΩ divider across 9 V gets 3 V.
    await expect(page.getByTestId('quiz-prompt')).toContainText('2 kΩ and a 1 kΩ');
    await predict(page, '3 V');
    await expect(feedback(page)).toHaveAttribute('data-result', 'right', { timeout: 15_000 });
    await expect(page.getByTestId('predict-actual')).toContainText('the run measured 3');
    await expect(page.getByTestId('predict-explanation')).toHaveCount(0);
    await expect(page.getByTestId('quiz-score')).toHaveText('Score: 1 / 7');
    await page.getByTestId('quiz-next').click();

    // Question 2: about 15 mA through the LED. 40 mA (with its unit) is far outside the band.
    await expect(page.getByTestId('quiz-prompt')).toContainText('470 Ω');
    await predict(page, '40mA');
    await expect(feedback(page)).toHaveAttribute('data-result', 'wrong', { timeout: 15_000 });
    await expect(page.getByTestId('predict-actual')).toContainText('You said 40');
    await expect(page.getByTestId('predict-actual')).toContainText(
      /the run measured 1[45](\.\d+)? mA/,
    );
    await expect(page.getByTestId('predict-explanation')).toContainText('1.8');
    await expect(page.getByTestId('quiz-score')).toHaveText('Score: 1 / 7');
  });

  test('text that is not a value is refused without a Run', async ({ page }) => {
    await openQuiz(page);
    await predict(page, 'about three');
    await expect(feedback(page)).toContainText("That isn't a value we can read");
    await predict(page, '3 A');
    await expect(feedback(page)).toContainText("That unit doesn't fit");
    await expect(page.getByTestId('predict-actual')).toHaveCount(0);
  });
});
