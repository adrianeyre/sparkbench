import { expect, test, type Page } from '@playwright/test';

/** The board family in the Library: each board's 3D view and the board comparison (#181). */

const BOARDS = [
  'microcontroller',
  'uno-board',
  'mega-board',
  'esp32-board',
  'esp32-s3-board',
  'nodemcu-board',
  'pico-board',
  'pico-w-board',
  'blue-pill-board',
];

async function openLibrary(page: Page) {
  await page.goto('/library');
  await expect(page.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible();
}

const entry = (page: Page, id: string) =>
  page.locator(`[data-testid="index-entry"][data-definition="${id}"]`);

async function stageReady(page: Page, name: string) {
  await page.waitForFunction((n) => (window.__sparkbenchStages?.[n]?.frameCount() ?? 0) > 0, name);
}

test.describe('board 3D view (#181)', () => {
  for (const id of BOARDS) {
    test(`${id}: the datasheet shows the 3D view, and the label switch shows and hides labels`, async ({
      page,
    }) => {
      await openLibrary(page);
      const board = entry(page, id);
      await board.getByRole('button', { name: 'Datasheet' }).click();
      const stage = board.getByTestId('datasheet-stage');
      await expect(stage.getByRole('img', { name: /^3D view of the / })).toBeVisible();
      await stageReady(page, `datasheet-${id}`);

      const labels = stage.getByTestId('stage-label-list');
      await expect(labels).toHaveCount(0);
      await stage.getByLabel('Show labels').check();
      await expect(labels).toBeVisible();
      await expect
        .poll(() =>
          page.evaluate((n) => window.__sparkbenchStages![n]!.labelsShown(), `datasheet-${id}`),
        )
        .toBeGreaterThan(2);
      await stage.getByLabel('Show labels').uncheck();
      await expect(labels).toHaveCount(0);
    });
  }

  test('the Uno labels name its chip, and the view presets turn the camera', async ({ page }) => {
    await openLibrary(page);
    const board = entry(page, 'uno-board');
    await board.getByRole('button', { name: 'Datasheet' }).click();
    const stage = board.getByTestId('datasheet-stage');
    await stageReady(page, 'datasheet-uno-board');
    await stage.getByLabel('Show labels').check();
    await expect(stage.getByText('ATmega328P microcontroller')).toBeVisible();
    await stage.getByLabel('Bottom').check();
    await expect
      .poll(() => page.evaluate(() => window.__sparkbenchStages!['datasheet-uno-board']!.preset()))
      .toBe('bottom');
    await stage.getByLabel('Front').check();
    await expect
      .poll(() => page.evaluate(() => window.__sparkbenchStages!['datasheet-uno-board']!.preset()))
      .toBe('front');
    await expect(board.getByRole('button', { name: 'Place on Bench' })).toBeVisible();
  });

  test('the board does not turn under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openLibrary(page);
    const board = entry(page, 'pico-board');
    await board.getByRole('button', { name: 'Datasheet' }).click();
    await stageReady(page, 'datasheet-pico-board');
    await expect(board.getByTestId('stage-turn')).toBeDisabled();
    expect(
      await page.evaluate(() => window.__sparkbenchStages!['datasheet-pico-board']!.spinning()),
    ).toBe(false);
  });
});

test.describe('board comparison (#181)', () => {
  test('sorting by Logic voltage groups the 3.3 V boards together', async ({ page }) => {
    await openLibrary(page);
    const table = page.getByTestId('board-compare');
    await expect(table.locator('tbody tr')).toHaveCount(23);
    await expect(table).not.toContainText(/price|£|\$/i);
    await table.getByRole('button', { name: /Logic voltage/ }).click();
    await expect(table.getByRole('columnheader', { name: /Logic voltage/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    const voltages = await table
      .locator('tbody tr')
      .evaluateAll((rows) => rows.map((r) => Number((r as HTMLElement).dataset.logicVoltage)));
    expect(voltages).toEqual([...Array(15).fill(3.3), ...Array(8).fill(5)]);

    await table.getByRole('button', { name: /Logic voltage/ }).click();
    const descending = await table
      .locator('tbody tr')
      .evaluateAll((rows) => rows.map((r) => Number((r as HTMLElement).dataset.logicVoltage)));
    expect(descending).toEqual([...Array(8).fill(5), ...Array(15).fill(3.3)]);
  });

  test("a board's row opens its datasheet", async ({ page }) => {
    await openLibrary(page);
    const table = page.getByTestId('board-compare');
    await table.locator('tr[data-definition="esp32-board"] td[data-column="chip"]').click();
    const esp32 = entry(page, 'esp32-board');
    await expect(esp32.getByRole('button', { name: 'Datasheet' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    await expect(esp32.getByTestId('datasheet-stage')).toBeVisible();
    // By keyboard: the row's button.
    await table
      .locator('tr[data-definition="pico-board"]')
      .getByRole('button', { name: 'Datasheet' })
      .press('Enter');
    await expect(
      entry(page, 'pico-board').getByRole('button', { name: 'Datasheet' }),
    ).toBeFocused();
  });
});
