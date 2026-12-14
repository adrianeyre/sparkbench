import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, selectInList } from './circuits';
import { componentIn, expectNoSeriousAxeViolations, loadParts } from './helpers';

/**
 * Programs of several files (#224, ADR-0083): file tabs above the code
 * editor, to add, rename and delete a Program file, with the keyboard too.
 */

const programNow = (page: Page) =>
  page.evaluate(
    () => window.__sparkbench!.circuit().components.find((c) => c.id === 'pico')?.program,
  );

async function openPico(page: Page): Promise<void> {
  await openWithHooks(page);
  await loadParts(page, {
    components: [
      {
        ...componentIn('pico', 'pico-board', {}),
        placement: { type: 'bench', position: { x: 0, y: 0, z: 0 } },
        program: "print('hi')\n",
        programLanguage: 'python',
      },
    ],
  });
  await selectInList(page, 'pico');
  await expect(page.getByTestId('code-panel')).toBeVisible();
}

const tabs = (page: Page) => page.getByTestId('code-file-tab');

test.describe('Program files (#224)', () => {
  test('[e2e] adds, renames and deletes a file tab, saving the Program as files', async ({
    page,
  }) => {
    await openPico(page);
    await expect(tabs(page)).toHaveText(['main.py']);
    // Only the entry file: no Rename or Delete.
    await expect(page.getByTestId('code-file-rename')).toHaveCount(0);

    await page.getByTestId('code-file-add').click();
    await expect(tabs(page)).toHaveText(['main.py', 'module1.py']);
    await expect(page.getByRole('tab', { name: 'module1.py' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect
      .poll(() => programNow(page))
      .toEqual([
        { name: 'main.py', text: "print('hi')\n" },
        { name: 'module1.py', text: '' },
      ]);

    // Rename, with the keyboard: a bad name is refused with a message, a good one is kept.
    await page.getByRole('button', { name: 'Rename module1.py' }).click();
    const name = page.getByTestId('code-file-name');
    await expect(name).toBeFocused();
    await name.fill('time.py');
    await name.press('Enter');
    await expect(page.getByRole('alert')).toContainText("board's own modules");
    await name.fill('helpers.py');
    await name.press('Enter');
    await expect(tabs(page)).toHaveText(['main.py', 'helpers.py']);
    await expect.poll(async () => JSON.stringify(await programNow(page))).toContain('helpers.py');

    // Arrow keys move between the file tabs.
    await page.getByRole('tab', { name: 'helpers.py' }).focus();
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByRole('tab', { name: 'main.py' })).toBeFocused();
    await expect(page.getByRole('tab', { name: 'main.py' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await page.keyboard.press('End');
    await expect(page.getByRole('tab', { name: 'helpers.py' })).toBeFocused();

    const results = await new AxeBuilder({ page }).include('[data-testid="code-panel"]').analyze();
    await expectNoSeriousAxeViolations(results);

    // Delete: back to one file, saved in the compact shape (its text).
    await page.getByRole('button', { name: 'Delete helpers.py' }).click();
    await expect(tabs(page)).toHaveText(['main.py']);
    await expect.poll(() => programNow(page)).toBe("print('hi')\n");
  });
});
