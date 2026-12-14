import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun } from './circuits';
import { dragPart, expectNoSeriousAxeViolations, ledLevel, topView } from './helpers';

/**
 * Buses and the Wi-Fi boards: typing in the Serial monitor (#171), the OLED
 * screen (#173), the ESP32-style and NodeMCU-style boards (#168) and the
 * pretend network (#179). Sound stays off throughout.
 */
test.use({ viewport: { width: 1280, height: 860 } });

async function openTemplate(page: Page, id: string, search = id.replace(/-/g, ' ')): Promise<void> {
  await page.getByTestId('templates-button').click();
  const dialog = page.getByTestId('templates-dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByTestId('templates-search').fill(search);
  await dialog.locator(`li[data-template="${id}"]`).getByRole('button').click();
  await expect(dialog).toBeHidden();
  await expect
    .poll(() => page.evaluate(() => window.__sparkbench!.circuit().components.length))
    .toBeGreaterThan(2);
}

/** Polls an LED until it has been seen both on and off. */
async function expectBlinks(page: Page, id: string, timeout = 15_000): Promise<void> {
  let on = false;
  let off = false;
  await expect
    .poll(
      async () => {
        const level = await ledLevel(page, id);
        if (level > 0.3) on = true;
        if (level < 0.05) off = true;
        return on && off;
      },
      { timeout, intervals: [50] },
    )
    .toBe(true);
}

const screenShown = (page: Page, id: string) =>
  page.evaluate((c) => window.__sparkbench!.screenShown(c), id);

test.beforeEach(async ({ page }) => {
  await openWithHooks(page);
});

test('typing in the Serial monitor reaches a board that echoes it back (#171)', async ({
  page,
}) => {
  await openTemplate(page, 'serial-echo');
  await page.getByTestId('serial-toggle').click();
  await pressRun(page);
  const lines = page.getByTestId('serial-line');
  await expect(lines.first()).toContainText('Type something');

  const input = page.getByTestId('serial-input');
  await input.fill('hello bench');
  await page.getByTestId('serial-send-button').click();
  await expect(lines.filter({ hasText: 'You said: hello bench' })).toHaveCount(1);
  // Enter sends too, and the field is ready for the next line.
  await expect(input).toHaveValue('');
  await input.fill('again');
  await input.press('Enter');
  await expect(lines.filter({ hasText: 'You said: again' })).toHaveCount(1);

  const results = await new AxeBuilder({ page }).include('[data-testid="serial-panel"]').analyze();
  await expectNoSeriousAxeViolations(results);
});

test('the OLED counter visibly changes during a Run (#173)', async ({ page }) => {
  await openTemplate(page, 'oled-counter');
  // Dark before the Run.
  expect(await screenShown(page, 'screen')).toBe('');
  await pressRun(page);
  await expect.poll(() => screenShown(page, 'screen'), { timeout: 15_000 }).not.toBe('');
  const first = await screenShown(page, 'screen');
  // The count goes up every half second: the drawn pixels change.
  await expect.poll(() => screenShown(page, 'screen'), { timeout: 15_000 }).not.toBe(first);
  // Reset turns the screen dark again.
  await page.getByTestId('run-reset').click();
  await expect.poll(() => screenShown(page, 'screen')).toBe('');
});

for (const board of ['esp32-board', 'nodemcu-board'] as const) {
  test(`the ${board} can be placed, wired to an LED and run (#168)`, async ({ page }) => {
    await topView(page);
    // From the drawer it plugs into the breadboard across the centre gap.
    await dragPart(page, board, 'd10', 'h24');
    await expect
      .poll(() =>
        page.evaluate(
          (id) =>
            (
              window.__sparkbench!.circuit().components.find((c) => c.definitionId === id)
                ?.placement as { type: string } | undefined
            )?.type,
          board,
        ),
      )
      .toBe('board');

    // The blink Template has the board wired to an LED through a resistor.
    await openTemplate(page, board === 'esp32-board' ? 'esp32-blink' : 'nodemcu-blink');
    await pressRun(page);
    await expectBlinks(page, 'led');
  });
}

test('a Run that posts to the pretend server makes no network request (#179)', async ({ page }) => {
  await openTemplate(page, 'wifi-weather', 'weather station');
  // Let lazy chunks for the open Template settle before watching.
  await page.waitForLoadState('networkidle');
  const requests: string[] = [];
  page.on('request', (request) => requests.push(`${request.method()} ${request.url()}`));

  await page.getByTestId('network-toggle').click();
  await pressRun(page);
  const rows = page.getByTestId('network-request');
  await expect(rows.filter({ hasText: 'POST' }).first()).toContainText('/weather', {
    timeout: 20_000,
  });
  await expect(rows.filter({ hasText: 'GET' }).first()).toContainText('/weather', {
    timeout: 20_000,
  });
  // Only the app's own files, loaded lazily, may be fetched: nothing posts, nothing leaves.
  const origin = new URL(page.url()).origin;
  const outside = requests.filter((r) => !r.split(' ')[1]!.startsWith(origin));
  expect(outside).toEqual([]);
  expect(requests.filter((r) => !r.startsWith('GET '))).toEqual([]);
  expect(requests.filter((r) => r.includes('/weather'))).toEqual([]);

  const results = await new AxeBuilder({ page }).include('[data-testid="network-panel"]').analyze();
  await expectNoSeriousAxeViolations(results);
});
