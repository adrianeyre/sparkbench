import { expect, test, type Page } from '@playwright/test';

import { dailyChallenge } from '../../src/learning/challenges/daily';
import { solve } from '../unit/daily-solver';
import { openWithHooks, pressRun } from './circuits';

/** The daily challenge (#117): solved with the reference solver's values. */
async function completeToday(page: Page, key: string) {
  const daily = dailyChallenge(key);
  const values = solve(daily);
  if (!values) throw new Error(`no solution for ${key}`);
  await page.getByTestId('daily-start').click();
  await expect(page.getByTestId('challenge-active')).toHaveAttribute(
    'data-challenge',
    `daily-${key}`,
  );
  for (const [componentId, value] of Object.entries(values))
    await page.evaluate((c) => window.__sparkbenchSim!.apply(c), {
      type: 'changeSetting',
      componentId,
      settingId: 'resistance',
      value,
    } as const);
  await pressRun(page);
  const status = page.getByTestId('challenge-status');
  await expect(status).toHaveAttribute('data-complete', 'true', { timeout: 20_000 });
  await page.getByTestId('challenge-leave').click();
}

async function openOn(page: Page, day: string) {
  await page.clock.setFixedTime(new Date(`${day}T10:00:00`));
  await openWithHooks(page);
}

const stored = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('sparkbench.daily') ?? 'null'));

test.describe('daily challenge (#117)', () => {
  test("completing today's challenge updates the streak kept on this device", async ({ page }) => {
    await openOn(page, '2026-12-08');
    await page.getByTestId('challenges-toggle').click();
    const streak = page.getByTestId('daily-streak');
    await expect(streak).toHaveAttribute('data-count', '0');
    await expect(streak).toContainText('No streak yet');
    await completeToday(page, '2026-12-08');
    await expect(streak).toHaveAttribute('data-count', '1');
    await expect(streak).toContainText('Daily streak: 1 (best 1)');
    await expect(page.getByTestId('daily-done')).toBeVisible();
    expect(await stored(page)).toEqual({ last: '2026-12-08', count: 1, best: 1 });

    // The next day brings a different challenge, and completing it extends the streak.
    // The Challenges panel stays open across the reload (ADR-0060).
    await openOn(page, '2026-12-09');
    await expect(page.getByTestId('challenges-toggle')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('daily-done')).toHaveCount(0);
    await expect(page.getByTestId('daily-streak')).toHaveAttribute('data-count', '1');
    await completeToday(page, '2026-12-09');
    await expect(page.getByTestId('daily-streak')).toHaveAttribute('data-count', '2');
    expect(await stored(page)).toEqual({ last: '2026-12-09', count: 2, best: 2 });
  });
});
