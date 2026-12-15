import { expect, test, type Page } from '@playwright/test';
import { reveal, FIRST_FRAMES_TIMEOUT, SOFTWARE_WEBGPU, softwareWebGPU } from './helpers';

/** Rebuild the board (#183). */

async function openQuiz(page: Page, id: string) {
  await page.goto('/quiz');
  await reveal(page, `[data-quiz="${id}"]`);
  await page.locator(`[data-quiz="${id}"]`).click();
  await stageReady(page);
}

async function stageReady(page: Page) {
  await page.waitForFunction(
    () => (window.__sparkbenchStages?.rebuild?.frameCount() ?? 0) > 0,
    null,
    { timeout: FIRST_FRAMES_TIMEOUT },
  );
}

const tray = (page: Page) => page.getByTestId('rebuild-tray');
const feedback = (page: Page) => page.getByTestId('rebuild-feedback');

/** Clicks a footprint on the 3D board. */
async function clickOutline(page: Page, id: string) {
  const p = await page.evaluate(
    (f) => window.__sparkbenchStages!.rebuild!.featureClientPosition(f),
    id,
  );
  if (!p) throw new Error(`Outline ${id} is not on screen`);
  await page.mouse.click(p.x, p.y);
}

test.describe('Rebuild the board (#183)', () => {
  test('rebuilding the Nano-style board from the tray completes the Quiz', async ({ page }) => {
    await openQuiz(page, 'rebuild-nano');
    await expect(page.getByTestId('rebuild-progress')).toHaveText(
      /^Placed 0 of (\d+) parts · Soldered 0 of (\d+) joints$/,
    );
    const parts = await tray(page)
      .locator('button[data-part]')
      .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.part!));
    expect(parts.length).toBeGreaterThan(3);

    // The chip the wrong way round is refused, with the reason.
    const chip = parts[0]!;
    await tray(page).locator(`button[data-part="${chip}"]`).click();
    await page.getByTestId('rebuild-turn').click();
    await clickOutline(page, chip);
    await expect(feedback(page)).toContainText('is the wrong way round');
    await page.getByTestId('rebuild-turn').click();
    await clickOutline(page, chip);
    await expect(feedback(page)).toContainText('is in place');

    for (const part of parts.slice(1)) {
      await tray(page).locator(`button[data-part="${part}"]`).click();
      await clickOutline(page, part);
      await expect(feedback(page)).toContainText('is in place');
    }
    await expect(tray(page)).toContainText('The tray is empty.');
    for (const part of parts) {
      await page.locator(`button[data-solder="${part}"]`).click();
      await page.locator(`button[data-solder-rest="${part}"]`).click();
    }
    await expect(page.getByTestId('rebuild-complete')).toContainText('Board rebuilt!');
    await page.getByRole('button', { name: 'Back to Quizzes' }).click();
    await expect(page.locator('[data-quiz="rebuild-nano"]')).toContainText('Best time');
  });

  test('the whole rebuild can be done by keyboard', async ({ page }) => {
    await openQuiz(page, 'rebuild-nano');
    const canvas = page.getByTestId('board-stage').locator('canvas');
    for (let guard = 0; guard < 40; guard++) {
      const first = tray(page).locator('button[data-part]').first();
      if ((await first.count()) === 0) break;
      const part = (await first.getAttribute('data-part'))!;
      await first.focus();
      await page.keyboard.press('Enter');
      // Picking a part up moves focus to the board, with the ring on the first empty outline.
      await expect(canvas).toBeFocused();
      for (let i = 0; i < 20; i++) {
        const on = await page.getByTestId('rebuild-focus').getAttribute('data-on');
        if (on === part) break;
        await page.keyboard.press('ArrowRight');
      }
      await expect(page.getByTestId('rebuild-focus')).toHaveAttribute('data-on', part);
      await page.keyboard.press('Enter');
      await expect(feedback(page)).toContainText('is in place');
    }
    // Solder by keyboard: each joint with Enter on its button, then the rest.
    for (let guard = 0; guard < 40; guard++) {
      const next = page.locator('button[data-solder]').first();
      if ((await next.count()) === 0) break;
      await next.focus();
      await page.keyboard.press('Enter');
      const rest = page.locator('button[data-solder-rest]').first();
      if ((await rest.count()) === 0) break;
      await rest.focus();
      await page.keyboard.press('Enter');
    }
    await expect(page.getByTestId('rebuild-complete')).toContainText('Board rebuilt!');
  });

  test("starts from the board's Library datasheet", async ({ page }) => {
    await page.goto('/library');
    test.skip(await softwareWebGPU(page), SOFTWARE_WEBGPU);
    const entry = page.locator('[data-testid="index-entry"][data-definition="uno-board"]');
    await entry.getByRole('button', { name: 'Datasheet' }).click();
    await entry.getByTestId('datasheet-rebuild').click();
    await expect(page).toHaveURL(/\/quiz/);
    await expect(page.getByTestId('rebuild-board')).toBeVisible();
    await stageReady(page);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Rebuild the board: Uno-style board',
    );
  });
});
