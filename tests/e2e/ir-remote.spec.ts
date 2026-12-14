import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openWithHooks, pressRun, selectInList } from './circuits';
import { expectNoSeriousAxeViolations } from './helpers';

/**
 * The IR remote (#234): its keys in the Properties panel send IR messages
 * during a Run, by click and by each key's keyboard shortcut (ADR-0049), and a
 * Pico running `ir_rx.nec.NEC_8` prints what it decodes.
 */
test.use({ viewport: { width: 1280, height: 860 } });

test('[e2e] an IR remote key, clicked or pressed by its shortcut, reaches a Pico (#234)', async ({
  page,
}) => {
  await openWithHooks(page);
  await page.getByTestId('templates-button').click();
  const dialog = page.getByTestId('templates-dialog');
  await dialog.getByTestId('templates-search').fill('IR remote on a Pico');
  await dialog.locator('li[data-template="ir-remote-pico"]').getByRole('button').click();
  await expect(dialog).toBeHidden();

  await page.getByTestId('serial-toggle').click();
  await selectInList(page, 'remote');
  const keys = page.getByTestId('ir-remote-keys');
  await expect(keys).toBeVisible();
  await pressRun(page);

  const lines = page.getByTestId('serial-line');
  const one = keys.getByTestId('ir-key-digit1');
  await expect(one).toHaveAttribute('aria-keyshortcuts', '1');
  await one.click();
  await expect(lines.filter({ hasText: 'key 0xc from address 0' })).not.toHaveCount(0, {
    timeout: 15_000,
  });

  // Its shortcut works while focus is elsewhere on the page.
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.down('2');
  await expect(lines.filter({ hasText: 'key 0x18 from address 0' })).not.toHaveCount(0, {
    timeout: 15_000,
  });
  await page.keyboard.up('2');

  const results = await new AxeBuilder({ page })
    .include('[data-testid="ir-remote-keys"]')
    .analyze();
  await expectNoSeriousAxeViolations(results);
});
