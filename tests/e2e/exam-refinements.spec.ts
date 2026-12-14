import { expect, test, type Page } from '@playwright/test';
import type { Circuit } from '../../src/model/circuit';
import { ledCircuit, load, openWithHooks, runFor } from './circuits';
import { clickComponent, dragPart, startMission, topView, choose, reveal } from './helpers';

/** Exam mode refinements (#120): a timer, a first-try summary, and no aids. */

async function examOn(page: Page, minutes = 0) {
  const toggle = page.getByTestId('exam-toggle');
  if ((await toggle.getAttribute('aria-checked')) !== 'true') await toggle.click();
  await expect(toggle).toHaveAttribute('aria-checked', 'true');
  await choose(page.getByTestId('exam-timer'), String(minutes));
}

/** The answers to the spot-the-fault Quiz, in order. */
const SPOT = ['short', 'led', 'bypass', 'plus', 'led', 'resistor', 'minus'];
const choice = (page: Page, id: string) =>
  page.locator(`[data-testid="spot-choice"][data-id="${id}"]`);

async function openSpotQuiz(page: Page) {
  await page.goto('/quiz');
  await reveal(page, '[data-quiz="spot-the-fault"]');
  await page.locator('[data-quiz="spot-the-fault"]').click();
  await expect(page.getByTestId('spot-the-fault')).toBeVisible();
  await expect(choice(page, 'short')).toBeVisible();
}

test.describe('exam mode refinements (#120)', () => {
  test('Ghost hints, Explain values and auto-wire suggestions are unavailable in exam mode', async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem('sparkbench.autoWire', 'on'));
    await page.goto('/missions');
    await examOn(page);

    // Ghost hints: no Hint control and nothing drawn.
    await startMission(page, 'light-an-led');
    await expect(page.getByTestId('mission-hint')).toHaveCount(0);
    await dragPart(page, 'resistor', 'i10', 'i14');
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.__sparkbench!.ghostCount())).toBe(0);

    // Explain mode: the card explains, but shows no live values while running.
    await openWithHooks(page);
    await load(page, ledCircuit());
    await topView(page);
    await page.getByTestId('explain-toggle').click();
    await runFor(page);
    await clickComponent(page, 'led');
    await expect(page.getByTestId('explain-card')).toBeVisible();
    await expect(page.getByTestId('explain-exam-hidden')).toBeVisible();
    await expect(page.getByTestId('explain-values')).toHaveCount(0);
    await page.getByTestId('explain-close').click();
    await page.getByTestId('explain-toggle').click();

    // Auto-wire: switched on, but no suggestion for the free LED cathode.
    const open: Circuit = {
      ...ledCircuit(),
      wires: ledCircuit().wires.filter((w) => w.id !== 'w2'),
    };
    await load(page, open);
    await expect(page.getByTestId('auto-wire-toggle')).toBeChecked();
    await page.waitForTimeout(300);
    await expect(page.getByTestId('wire-suggestion')).toHaveCount(0);

    // And with exam mode off, all three come back.
    await page.goto('/missions');
    await page.getByTestId('exam-toggle').click();
    await openWithHooks(page);
    await load(page, open);
    await expect(page.getByTestId('wire-suggestion')).toBeVisible();
  });

  test('the summary shows first-try results after a timed Quiz', async ({ page }) => {
    await page.goto('/quiz');
    await examOn(page, 5);
    await openSpotQuiz(page);
    await expect(page.getByTestId('exam-clock')).toBeVisible();
    await expect(page.getByTestId('exam-clock')).toContainText(/[45]:\d\d/);
    // Question 1 wrong first (no hint text in exam mode), then right.
    await choice(page, 'battery').click();
    await expect(page.getByTestId('quiz-feedback')).toHaveAttribute('data-result', 'wrong');
    await expect(page.getByTestId('quiz-hint-text')).toHaveCount(0);
    for (const id of SPOT) {
      await choice(page, id).click();
      await page.getByTestId('quiz-next').click();
    }
    const summary = page.getByTestId('quiz-summary');
    await expect(summary).toBeVisible();
    await expect(summary.getByRole('heading')).toHaveText('Exam summary');
    await expect(page.getByTestId('quiz-result')).toContainText('You scored 6 out of 7.');
    await expect(page.getByTestId('quiz-summary-time')).toHaveText(/^Time used: 0:\d\d of 5:00\.$/);
    const items = page.getByTestId('quiz-summary-item');
    await expect(items).toHaveCount(7);
    await expect(items.nth(0)).toHaveAttribute('data-first-try', 'false');
    await expect(items.nth(0)).toContainText('No');
    for (let i = 1; i < 7; i++)
      await expect(items.nth(i)).toHaveAttribute('data-first-try', 'true');
  });

  test('when the time runs out the Quiz stops and the summary shows what was answered', async ({
    page,
  }) => {
    await page.clock.install();
    await page.goto('/quiz');
    await examOn(page, 1);
    await openSpotQuiz(page);
    await choice(page, 'short').click();
    await page.getByTestId('quiz-next').click();
    await page.clock.runFor(61_000);
    await expect(page.getByTestId('quiz-summary')).toBeVisible();
    await expect(page.getByTestId('quiz-summary-time')).toHaveText('Time ran out (1:00).');
    const items = page.getByTestId('quiz-summary-item');
    await expect(items).toHaveCount(7);
    await expect(items.nth(0)).toHaveAttribute('data-first-try', 'true');
    for (let i = 1; i < 7; i++)
      await expect(items.nth(i)).toHaveAttribute('data-first-try', 'unanswered');
  });

  test('a timed Mission shows the clock and says when time is up', async ({ page }) => {
    await page.clock.install();
    await page.goto('/missions');
    await examOn(page, 1);
    await reveal(page, '[data-mission="light-an-led"]');
    await page.locator('[data-mission="light-an-led"]').getByTestId('mission-start').click();
    await expect(page.getByTestId('mission-panel')).toBeVisible();
    await expect(page.getByTestId('exam-clock')).toBeVisible();
    await page.clock.runFor(61_000);
    await expect(page.getByTestId('mission-time-up')).toBeVisible();
  });
});
