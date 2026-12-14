import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, selectInList } from './circuits';
import { expectNoSeriousAxeViolations } from './helpers';

/**
 * Value chips (#251, ADR-0086): a Template's Program marks values a learner
 * can change with a control. Changing one edits the text (so Undo works),
 * hovering one rings its Component on the Bench, and the reverse.
 */
test.use({ viewport: { width: 1280, height: 860 } });

async function openTemplate(page: Page, id: string): Promise<void> {
  await page.getByTestId('templates-button').click();
  const dialog = page.getByTestId('templates-dialog');
  await dialog.getByTestId('templates-search').fill(id.replace(/-/g, ' '));
  await dialog.locator(`li[data-template="${id}"]`).getByRole('button').click();
  await expect(dialog).toBeHidden();
}

const programOf = (page: Page, id: string) =>
  page.evaluate(
    (componentId) =>
      window.__sparkbench!.circuit().components.find((c) => c.id === componentId)?.program ?? '',
    id,
  );

const rings = (page: Page) => page.evaluate(() => window.__sparkbench!.highlightNames());

test.beforeEach(async ({ page }) => {
  await openWithHooks(page);
  await openTemplate(page, 'uno-blink');
  await selectInList(page, 'uno');
  await expect(page.getByTestId('value-chip-on-time')).toBeVisible();
});

test('[e2e] clicking a chip opens a slider; changing it changes the text, and Undo brings it back', async ({
  page,
}) => {
  const chip = page.getByTestId('value-chip-on-time');
  await expect(chip).toHaveText('500');
  await expect(chip).toHaveAttribute('title', 'Time on, 500 milliseconds, value chip');
  await chip.click();
  const popover = page.getByTestId('value-chip-popover');
  await expect(popover).toBeVisible();
  await expect(popover).toHaveAccessibleName('Change Time on');
  await expect(page.getByTestId('value-chip-slider')).toBeFocused();

  await page.getByTestId('value-chip-number').fill('800');
  await page.getByTestId('value-chip-number').press('Enter');
  await expect(chip).toHaveText('800');
  await expect.poll(() => programOf(page, 'uno')).toContain('delay(800);');
  await expect(page.getByTestId('value-chip-value')).toHaveText('800 milliseconds');

  // Escape closes the control and puts the cursor back in the code.
  await page.keyboard.press('Escape');
  await expect(popover).toBeHidden();
  await expect(page.getByTestId('code-editor-content')).toBeFocused();

  await page.keyboard.press('ControlOrMeta+z');
  await expect.poll(() => programOf(page, 'uno')).toContain('delay(500);\n  digitalWrite(13, LOW)');
  await expect(page.getByTestId('value-chip-on-time')).toHaveText('500');
});

test('[e2e] a chip opens from the keyboard, and the slider changes it with arrow keys', async ({
  page,
}) => {
  const editor = page.getByTestId('code-editor-content');
  await editor.click();
  // Put the cursor in the second delay's value: line 9 is `  delay(500);`.
  await page.keyboard.press('ControlOrMeta+End');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByTestId('value-chip-announcement')).toHaveText(
    'Time off, 500 milliseconds, value chip. Press Alt+Enter to change it.',
  );
  await page.keyboard.press('Alt+Enter');
  const slider = page.getByTestId('value-chip-slider');
  await expect(slider).toBeFocused();
  await expect(slider).toHaveAccessibleName('Time off');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByTestId('value-chip-off-time')).toHaveText('550');
  await expect.poll(() => programOf(page, 'uno')).toMatch(/LOW\);\n {2}delay\(550\);/);
  await expectNoSeriousAxeViolations(
    await new AxeBuilder({ page }).include('[data-testid="code-panel"]').analyze(),
  );
  await page.keyboard.press('Escape');
  await expect(editor).toBeFocused();
});

test('[e2e] hovering a chip rings its Component on the Bench, and hovering the Component marks its chips', async ({
  page,
}) => {
  await page.getByTestId('value-chip-on-time').hover();
  await expect.poll(() => rings(page)).toEqual(['highlight:focus:led']);
  await page.mouse.move(5, 5);
  await expect.poll(() => rings(page)).toEqual([]);

  const at = await page.evaluate(() => window.__sparkbench!.componentClientPosition('led'));
  expect(at).not.toBeNull();
  await page.mouse.move(at!.x, at!.y);
  await expect(page.getByTestId('value-chip-on-time')).toHaveClass(/cm-value-chip-linked/);
  await expect(page.getByTestId('value-chip-off-time')).toHaveClass(/cm-value-chip-linked/);
});

test('[e2e] a chip edited by hand out of its range quietly becomes plain text', async ({
  page,
}) => {
  const chip = page.getByTestId('value-chip-on-time');
  await chip.click();
  await page.keyboard.press('Escape');
  // The cursor is at the end of the value: type more digits.
  await page.keyboard.type('00');
  await expect.poll(() => programOf(page, 'uno')).toContain('delay(50000);');
  await expect(page.getByTestId('value-chip-on-time')).toHaveCount(0);
  await expect(page.getByTestId('value-chip-off-time')).toBeVisible();
});
