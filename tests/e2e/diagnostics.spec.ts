import { expect, test, type Page } from '@playwright/test';
import type { Circuit } from '../../src/model/circuit';
import { ledCircuit, load, openWithHooks, runFor } from './circuits';

/** The LED Circuit with the LED turned so both legs sit in column 14's strip (b14, c14). */
function ledInOneStrip(): Circuit {
  const base = ledCircuit();
  return {
    ...base,
    components: base.components.map((c) =>
      c.id === 'led' && c.placement.type === 'board'
        ? {
            ...c,
            rotation: 90,
            placement: {
              ...c.placement,
              pins: {
                anode: { type: 'hole', holeId: 'b14' },
                cathode: { type: 'hole', holeId: 'c14' },
              },
            },
          }
        : c,
    ),
  };
}

const highlight = (page: Page) => page.evaluate(() => window.__sparkbench!.highlight());

test.describe('"Why isn\'t it working?" diagnostics (#86)', () => {
  test('an LED with both legs in the same strip is highlighted, with an explanation and a fix', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, ledInOneStrip());
    await page.getByTestId('diagnostics-button').click();
    const panel = page.getByTestId('diagnostics-panel');
    await expect(panel).toBeVisible();
    const cause = panel.locator('[data-testid="diagnosis"][data-rule="sameStrip"]');
    await expect(cause).toHaveCount(1);
    await expect(cause).toHaveAttribute('data-components', 'led');
    await expect(cause).toContainText('Both legs in the same strip');
    await expect(cause).toContainText('same row of joined holes');
    await expect(cause).toContainText('Move one leg of the LED');
    await expect.poll(async () => (await highlight(page))?.components).toContain('led');

    // Closing the panel clears the highlight.
    await page.getByTestId('diagnostics-close').click();
    await expect.poll(() => highlight(page)).toBeNull();
  });

  test('a working Circuit reports no problems found', async ({ page }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
    await page.getByTestId('diagnostics-button').click();
    await expect(page.getByTestId('diagnostics-none')).toContainText('No problems found.');
    await expect(page.getByTestId('diagnosis')).toHaveCount(0);
    // Still none once it has Run (the last Run's values are checked too).
    await runFor(page, 0.05);
    await expect(page.getByTestId('diagnostics-none')).toContainText('No problems found.');
    await expect(page.getByTestId('diagnosis')).toHaveCount(0);
  });
});
