import { expect, test, type Page } from '@playwright/test';
import { reveal, FIRST_FRAMES_TIMEOUT } from './helpers';

/** The Quiz asks in this order (content/quizzes/find-the-part). */
const ANSWERS = ['p5', 'p7', 'p4', 'p1', 'p9', 'p6', 'p8', 'p3', 'p2'];

async function openQuiz(page: Page) {
  await page.goto('/quiz');
  await reveal(page, '[data-quiz="find-the-part"]');
  await page.locator('[data-quiz="find-the-part"]').click();
  await page.waitForFunction(() => (window.__sparkbenchEmbeds?.quiz?.frameCount() ?? 0) > 3, null, {
    timeout: FIRST_FRAMES_TIMEOUT,
  });
}

/** Clicks a part on the 3D board. */
async function clickPart(page: Page, id: string) {
  const p = await page.evaluate(
    (c) => window.__sparkbenchEmbeds!.quiz!.componentClientPosition(c),
    id,
  );
  if (!p) throw new Error(`Part ${id} is not on screen`);
  await page.mouse.click(p.x, p.y);
}

const score = (page: Page) => page.getByTestId('quiz-score');

test.describe('find-the-part Quiz (#53)', () => {
  test('a first-try click scores; a wrong click then the right one does not', async ({ page }) => {
    await openQuiz(page);
    await expect(score(page)).toHaveText('Score: 0 / 9');
    await expect(page.getByTestId('quiz-prompt')).toHaveText('Find the Capacitor');
    await clickPart(page, 'p5');
    await expect(page.getByTestId('quiz-feedback')).toHaveText("Yes, that's the Capacitor.");
    await expect(score(page)).toHaveText('Score: 1 / 9');

    await expect(page.getByTestId('quiz-prompt')).toHaveText('Find the LED');
    await clickPart(page, 'p1');
    await expect(page.getByTestId('quiz-feedback')).toHaveText("That's the Battery. Try again.");
    await expect(page.getByTestId('quiz-prompt')).toHaveText('Find the LED');
    await clickPart(page, 'p7');
    await expect(page.getByTestId('quiz-prompt')).toHaveText('Find the Resistor');
    await expect(score(page)).toHaveText('Score: 1 / 9');
  });

  test('using the hint means that answer does not score', async ({ page }) => {
    await openQuiz(page);
    await page.getByTestId('quiz-hint').click();
    await expect(page.getByTestId('quiz-hint')).toBeDisabled();
    await clickPart(page, 'p5');
    await expect(page.getByTestId('quiz-prompt')).toHaveText('Find the LED');
    await expect(score(page)).toHaveText('Score: 0 / 9');
    // The next question's hint is available again.
    await expect(page.getByTestId('quiz-hint')).toBeEnabled();
  });

  test('the Quiz can be completed with the keyboard only', async ({ page }) => {
    await openQuiz(page);
    for (const answer of ANSWERS) {
      // Tab through the parts until the right one has focus, then Enter.
      for (let i = 0; i < 40; i++) {
        const focused = await page.evaluate(() =>
          document.activeElement?.getAttribute('data-part'),
        );
        if (focused === answer) break;
        await page.keyboard.press('Tab');
      }
      await expect(page.locator(`[data-part="${answer}"]`)).toBeFocused();
      await page.keyboard.press('Enter');
    }
    await expect(page.getByTestId('quiz-result')).toHaveText(/You scored 9 out of 9\./);
    await page.getByRole('button', { name: 'Back to Quizzes' }).click();
    await expect(page.locator('[data-quiz="find-the-part"]')).toContainText('Best score: 9');
  });
});
