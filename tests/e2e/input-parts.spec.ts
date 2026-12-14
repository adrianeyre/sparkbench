import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun } from './circuits';

/**
 * Input parts (#242, ADR-0094): during a Run a keypad's keys and the rotary
 * encoder's knob work from the keyboard through the Settings panel, and the
 * board's Program sees them.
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
    .toBeGreaterThan(2);
}

async function select(page: Page, id: string): Promise<void> {
  await page.locator(`[data-component-id="${id}"]`).getByTestId('select-component').click();
  await expect(page.getByTestId('settings-panel')).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await openWithHooks(page);
});

test('holding a keypad key with the keyboard prints it in the Serial monitor', async ({ page }) => {
  await openTemplate(page, 'keypad-4x4-serial', 'keypad to the serial');
  await page.getByTestId('serial-toggle').click();
  await pressRun(page);
  const lines = page.getByTestId('serial-line');
  await expect(lines.first()).toContainText('Press a key.', { timeout: 15_000 });

  await select(page, 'keypad');
  // The hold button (the panel also lists each on/off Stimulus as a toggle).
  const key = page.getByTestId('settings-panel').getByTestId('stimulus-key7');
  await expect(key).toHaveText(/Key 7/);
  await key.focus();
  await page.keyboard.down('Space');
  await expect(key).toHaveAttribute('aria-pressed', 'true');
  await expect(lines.filter({ hasText: 'Key: 7' })).toHaveCount(1, { timeout: 15_000 });
  await page.keyboard.up('Space');
  await expect(key).toHaveAttribute('aria-pressed', 'false');
});

test('turning the encoder with the arrow keys steps the count one click at a time', async ({
  page,
}) => {
  await openTemplate(page, 'encoder-dimmer', 'rotary encoder dimmer');
  await page.getByTestId('serial-toggle').click();
  await pressRun(page);
  const lines = page.getByTestId('serial-line');
  await expect(lines.filter({ hasText: 'Brightness: 0' })).toHaveCount(1, { timeout: 15_000 });

  await select(page, 'encoder');
  const turn = page.getByTestId('settings-panel').locator('input[data-stimulus="turn"]');
  await turn.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
  await expect(turn).toHaveAttribute('aria-valuetext', '54 °');
  await expect(lines.filter({ hasText: 'Brightness: 3' })).toHaveCount(1, { timeout: 15_000 });
});
