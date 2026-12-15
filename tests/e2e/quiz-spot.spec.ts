import { expect, test, type Page } from '@playwright/test';
import { tabTo, reveal, FIRST_FRAMES_TIMEOUT } from './helpers';

/** The answers, in question order (content/quizzes/spot-the-fault). */
const ANSWERS = ['short', 'led', 'bypass', 'plus', 'led', 'resistor', 'minus'];

async function openQuiz(page: Page) {
  await page.goto('/quiz');
  await reveal(page, '[data-quiz="spot-the-fault"]');
  await page.locator('[data-quiz="spot-the-fault"]').click();
  await page.waitForFunction(() => (window.__sparkbenchEmbeds?.spot?.frameCount() ?? 0) > 3, null, {
    timeout: FIRST_FRAMES_TIMEOUT,
  });
}

/** Clicks a Wire on the 3D board. */
async function clickWire(page: Page, id: string) {
  const p = await page.evaluate((w) => window.__sparkbenchEmbeds!.spot!.wireClientPosition(w), id);
  if (!p) throw new Error(`Wire ${id} is not on screen`);
  await page.mouse.click(p.x, p.y);
}

const score = (page: Page) => page.getByTestId('quiz-score');
const feedback = (page: Page) => page.getByTestId('quiz-feedback');

test.describe('spot-the-fault Quiz (#84)', () => {
  test('clicking the faulty Wire scores; clicking another Wire shows the hint', async ({
    page,
  }) => {
    await openQuiz(page);
    await expect(score(page)).toHaveText('Score: 0 / 7');
    // Question 1: a wrong Wire first shows the hint; the right one then doesn't score.
    await expect(page.getByTestId('quiz-prompt')).toContainText('battery gets hot');
    await clickWire(page, 'minus');
    await expect(feedback(page)).toHaveAttribute('data-result', 'wrong');
    await expect(page.getByTestId('quiz-hint-text')).toContainText('+ rail straight to the − rail');
    await clickWire(page, 'short');
    await expect(feedback(page)).toHaveAttribute('data-result', 'right');
    await expect(feedback(page)).toContainText('short circuit');
    await expect(score(page)).toHaveText('Score: 0 / 7');
    await page.getByTestId('quiz-next').click();

    // Questions 2 and 3, from the list.
    for (const answer of ['led', 'bypass']) {
      await page.locator(`[data-testid="spot-choice"][data-id="${answer}"]`).click();
      await page.getByTestId('quiz-next').click();
    }

    // Question 4: clicking the faulty Wire first time scores.
    await expect(page.getByTestId('quiz-prompt')).toContainText('in the wrong place');
    await expect(page.getByTestId('quiz-hint-text')).toHaveCount(0);
    await clickWire(page, 'plus');
    await expect(feedback(page)).toHaveAttribute('data-result', 'right');
    await expect(score(page)).toHaveText('Score: 3 / 7');
  });

  test('the Quiz can be answered by keyboard selection', async ({ page }) => {
    await openQuiz(page);
    for (const answer of ANSWERS) {
      await tabTo(page, page.locator(`[data-testid="spot-choice"][data-id="${answer}"]`), 80);
      await page.keyboard.press('Enter');
      await expect(feedback(page)).toHaveAttribute('data-result', 'right');
      await tabTo(page, page.getByTestId('quiz-next'), 80, 'Shift+Tab');
      await page.keyboard.press('Enter');
    }
    await expect(page.getByTestId('quiz-result')).toHaveText(/You scored 7 out of 7\./);
    await expect(page.getByTestId('quiz-summary-item')).toHaveCount(7);
  });
});
