import { expect, test, type Page } from '@playwright/test';
import { reveal } from './helpers';
import { encodeBands, generateQuestions } from '../../src/learning/quiz/colour-bands';

const SEED = 4242;
const values = generateQuestions(SEED, 10);

async function openQuiz(page: Page) {
  await page.goto(`/quiz?seed=${SEED}`);
  await reveal(page, '[data-quiz="resistor-colour-bands"]');
  await page.locator('[data-quiz="resistor-colour-bands"]').click();
  await expect(page.getByTestId('quiz-score')).toHaveText('Score: 0 / 10');
}

async function answer(page: Page, text: string) {
  await page.getByLabel('Value').fill(text);
  await page.getByRole('button', { name: 'Check' }).click();
}

test.describe('resistor colour-band Quiz (#54)', () => {
  test('a right answer scores; a wrong one shows how each band decodes', async ({ page }) => {
    await openQuiz(page);
    await answer(page, String(values[0]));
    await expect(page.getByTestId('quiz-feedback')).toContainText('Right!');
    await expect(page.getByTestId('quiz-score')).toHaveText('Score: 1 / 10');
    await page.getByTestId('quiz-next').click();

    // A value from the quiz range that isn't this question's.
    const wrong = values[1] === 10 ? '22' : '10';
    await answer(page, wrong);
    await expect(page.getByTestId('quiz-feedback')).toContainText('Not quite.');
    const decoding = page.getByTestId('band-decoding').locator('li');
    await expect(decoding).toHaveCount(4);
    await expect(decoding.nth(0)).toHaveText(/^Band 1 is \w+: digit \d$/);
    await expect(decoding.nth(1)).toHaveText(/^Band 2 is \w+: digit \d$/);
    await expect(decoding.nth(2)).toHaveText(/^Band 3 is \w+: multiply by [\d,.]+$/);
    await expect(decoding.nth(3)).toHaveText(/^Band 4 is \w+: tolerance ±\d+%$/);
    await expect(page.getByTestId('quiz-score')).toHaveText('Score: 1 / 10');
  });

  test('"Show colour names" labels each band in words', async ({ page }) => {
    await openQuiz(page);
    const toggle = page.getByTestId('show-colour-names');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('colour-names')).toHaveCount(0);
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    const bands = encodeBands(values[0]!);
    await expect(page.getByTestId('colour-names').locator('li')).toHaveText(
      bands.map((colour, i) => `Band ${i + 1}: ${colour}`),
    );
  });

  test('the same seed asks the same questions, and unreadable input is explained', async ({
    page,
  }) => {
    await openQuiz(page);
    await answer(page, '4,7k');
    await expect(page.getByTestId('quiz-feedback')).toContainText("That isn't a value we can read");
    await expect(page.getByTestId('quiz-score')).toHaveText('Score: 0 / 10');
    // Keyboard: type and press Enter.
    await page.getByLabel('Value').fill(String(values[0]));
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('quiz-score')).toHaveText('Score: 1 / 10');
  });
});
