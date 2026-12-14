import { expect, test, type Page } from '@playwright/test';
import { openWithHooks } from './circuits';
import { clickComponent, topView, FIRST_FRAMES_TIMEOUT } from './helpers';

/**
 * The Bench list in the Properties panel: Boards, Components and Wires fold
 * away like the Parts drawer's groups, remember how they were left, and a
 * Component selected on the Bench opens its category again.
 */
test.use({ viewport: { width: 1280, height: 860 } });

const category = (page: Page, id: string) =>
  page.locator(`[data-testid="bench-category"][data-category="${id}"]`);

async function openFlasher(page: Page) {
  await page.getByTestId('templates-button').click();
  const dialog = page.getByTestId('templates-dialog');
  await dialog.getByTestId('templates-search').fill('flasher');
  await dialog.locator('li[data-template="flasher"]').getByRole('button').click();
  await expect(dialog).toBeHidden();
}

test('Boards, Components and Wires are collapsible, and stay as they were left', async ({
  page,
}) => {
  await openWithHooks(page);
  await openFlasher(page);
  for (const id of ['boards', 'components', 'wires']) {
    await expect(category(page, id)).toBeVisible();
    await expect(category(page, id).locator('xpath=..')).toHaveAttribute('open', '');
  }
  const rows = page.getByTestId('components').locator('li');
  await expect(rows.first()).toBeVisible();
  // Keyboard: the summary is a button-like control (Enter toggles it).
  await category(page, 'components').focus();
  await page.keyboard.press('Enter');
  await expect(rows.first()).toBeHidden();
  await category(page, 'wires').click();
  await expect(page.getByTestId('wires')).toBeHidden();
  // The count stays in view while a category is closed.
  await expect(category(page, 'components')).toContainText(/\(\d+\)/);

  await page.reload();
  await page.waitForFunction(() => (window.__sparkbench?.frameCount() ?? 0) > 3, null, {
    timeout: FIRST_FRAMES_TIMEOUT,
  });
  await expect(category(page, 'components').locator('xpath=..')).not.toHaveAttribute('open', '');
  await expect(category(page, 'boards').locator('xpath=..')).toHaveAttribute('open', '');

  // Selecting a Component on the Bench opens Components again to show its row.
  await openFlasher(page);
  await topView(page);
  await clickComponent(page, 'led');
  await expect(category(page, 'components').locator('xpath=..')).toHaveAttribute('open', '');
  await expect(page.locator('li[data-component-id="led"]')).toBeVisible();
});
