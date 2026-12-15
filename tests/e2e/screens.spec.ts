import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun, selectInList } from './circuits';
import { choose, partAt, waitForBench } from './helpers';

/**
 * Screens and displays on the Bench (#229–#233, #254, #253): a Template's TFT
 * shows its drawing during a Run, clicking its screen touches it there, and a
 * Mission's board starts from the Mission's own Program in either language.
 */
test.use({ viewport: { width: 1280, height: 860 } });

async function openTemplate(page: Page, id: string, search: string): Promise<void> {
  await page.getByTestId('templates-button').click();
  const dialog = page.getByTestId('templates-dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByTestId('templates-search').fill(search);
  await dialog.locator(`li[data-template="${id}"]`).getByRole('button').click();
  await expect(dialog).toBeHidden();
  await expect
    .poll(() => page.evaluate(() => window.__sparkbench!.circuit().components.length))
    .toBeGreaterThan(1);
}

const screenShown = (page: Page, id: string) =>
  page.evaluate((c) => window.__sparkbench!.screenShown(c), id);

test.beforeEach(async ({ page }) => {
  await openWithHooks(page);
});

test('clicking the TFT during a Run touches it there (#254)', async ({ page }) => {
  await openTemplate(page, 'tft-ili9341-touch', 'touch paint');
  await page.getByTestId('serial-toggle').click();
  await pressRun(page);
  await expect.poll(() => screenShown(page, 'tft'), { timeout: 15_000 }).not.toBe('');
  const before = await screenShown(page, 'tft');

  // A press on the middle of the screen: the Program prints where (about 120, 160) and draws a dot.
  const screen = await partAt(page, 'tft', 'screen-pixels');
  await page.mouse.move(screen.x, screen.y);
  await page.mouse.down();
  const lines = page.getByTestId('serial-line');
  // The Program polls the touch panel; under software rendering the Run goes slowly.
  await expect(lines.first()).toContainText(/\d+, \d+/, { timeout: 45_000 });
  const text = await lines.first().locator('.text').textContent();
  const [x, y] = (text ?? '').split(',').map((v) => Number(v.trim()));
  expect(Math.abs(x! - 120)).toBeLessThan(30);
  expect(Math.abs(y! - 160)).toBeLessThan(40);
  await page.mouse.up();
  await expect.poll(() => screenShown(page, 'tft')).not.toBe(before);
});

test('an LED ring lights during a Run (#233)', async ({ page }) => {
  await openTemplate(page, 'led-ring-spinner', 'spinner');
  expect(await page.evaluate(() => window.__sparkbench!.ledsShown('ring'))).toBe('');
  await pressRun(page);
  await expect
    .poll(() => page.evaluate(() => window.__sparkbench!.ledsShown('ring')), { timeout: 15_000 })
    .not.toBe('');
});

test('a screens Mission gives its own C Program when the board switches to C (#253)', async ({
  page,
}) => {
  await page.goto('/#mission=hello-on-an-lcd');
  await expect(page.getByTestId('mission-panel')).toBeVisible();
  await waitForBench(page);
  await selectInList(page, 'pico');
  const editor = page.getByTestId('code-editor-content');
  await expect(editor).toContainText('I2cLcd(i2c, 0x27, 2, 16)');
  await choose(page.getByTestId('code-language-select'), 'c');
  await expect(editor).toContainText('LiquidCrystal_I2C lcd(0x27, 16, 2);');
  await expect(editor).toContainText('We are OPEN');
});
