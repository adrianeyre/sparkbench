import { readFile } from 'node:fs/promises';

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

import { waitForBenchSettled } from './helpers';

const fixture = (name: string) =>
  new URL(`../../src/model/persistence/fixtures/v1/${name}.json`, import.meta.url).pathname;

/** The Circuit as Export JSON writes it. */
async function exported(page: Page) {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export JSON' }).click();
  return JSON.parse(await readFile(await (await download).path(), 'utf8')).circuit;
}

/** Imports a fixture and waits until it is on the Bench (the status text alone may be left from an earlier import). */
async function importFixture(page: Page, name: string) {
  const components = JSON.parse(await readFile(fixture(name), 'utf8')).circuit.components.length;
  await page.locator('input[type="file"]').setInputFiles(fixture(name));
  await expect(page.getByTestId('status')).toHaveText(/Circuit imported/);
  // Each check is a full Export JSON download: allow for a slow emulated phone.
  await expect
    .poll(async () => (await exported(page)).components.length, { timeout: 20_000 })
    .toBe(components);
}

const dialog = (page: Page) => page.getByRole('dialog', { name: 'Saved Circuits' });
const rows = (page: Page) => page.getByTestId('saves-list').getByRole('listitem');

async function openSaves(page: Page) {
  await page.getByRole('button', { name: 'Saves' }).click();
  await expect(dialog(page)).toBeVisible();
  // The list has loaded once the default name is filled in.
  await expect(page.getByTestId('saves-name')).toHaveValue(/\S/);
}

async function saveAs(page: Page, name: string) {
  await openSaves(page);
  await page.getByTestId('saves-name').fill(name);
  await dialog(page).getByRole('button', { name: 'Save as new' }).click();
  await expect(page.getByTestId('saves-status')).toHaveText(`Saved “${name}”.`);
  await dialog(page).getByRole('button', { name: 'Close' }).click();
  await expect(dialog(page)).toBeHidden();
}

async function openNamed(page: Page, name: string) {
  await openSaves(page);
  await dialog(page)
    .getByRole('button', { name: `Open “${name}”` })
    .click();
  await expect(dialog(page)).toBeHidden();
  await expect(page.getByTestId('status')).toHaveText(`Opened “${name}”.`);
}

/** Presses Tab (Option+Tab in WebKit, which otherwise skips buttons) until `target` has focus. */
async function tabTo(page: Page, target: Locator, browserName: string) {
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  for (let i = 0; i < 40 && !(await target.evaluate((el) => el === document.activeElement)); i++)
    await page.keyboard.press(tab);
  await expect(target).toBeFocused();
}

test.describe('named saves (#114)', () => {
  // Each test saves, reloads and exports several times: slow on emulated mobile.
  test.describe.configure({ timeout: 180_000 });

  test('create two named saves, reload, open each: both restore exactly', async ({ page }) => {
    await page.goto('/');
    await waitForBenchSettled(page);

    await importFixture(page, 'led-with-resistor');
    const led = await exported(page);
    expect(led.components).toHaveLength(3);
    await saveAs(page, 'LED and resistor');

    await importFixture(page, 'empty-breadboard');
    const empty = await exported(page);
    expect(empty.components).toEqual([]);
    await saveAs(page, 'Empty board');

    await page.reload();
    await waitForBenchSettled(page);
    await openSaves(page);
    await expect(rows(page).locator('.name')).toHaveText(['Empty board', 'LED and resistor']);
    await expect(rows(page).first()).toContainText('Last modified');
    await dialog(page).getByRole('button', { name: 'Close' }).click();

    await openNamed(page, 'LED and resistor');
    expect(await exported(page)).toEqual(led);
    // Opening is one undoable step, like an import.
    await expect(page.getByRole('button', { name: /^Undo/ })).toBeEnabled();

    await openNamed(page, 'Empty board');
    expect(await exported(page)).toEqual(empty);
  });

  test('Save writes over the open save; rename and duplicate', async ({ page }) => {
    await page.goto('/');
    await waitForBenchSettled(page);
    await importFixture(page, 'empty-breadboard');
    await saveAs(page, 'Work in progress');

    await importFixture(page, 'led-with-resistor');
    const led = await exported(page);
    // Importing a file means the Bench is no longer the open save.
    await openSaves(page);
    await expect(dialog(page)).toContainText("isn't saved under a name yet");
    await dialog(page).getByRole('button', { name: 'Close' }).click();

    await openNamed(page, 'Work in progress');
    await page.getByRole('button', { name: /^Undo/ }).click();
    await expect
      .poll(async () => (await exported(page)).components, { timeout: 20_000 })
      .toHaveLength(3);
    await openSaves(page);
    await expect(dialog(page)).toContainText('Open now: Work in progress');
    await dialog(page).getByRole('button', { name: 'Save over “Work in progress”' }).click();
    await expect(page.getByTestId('saves-status')).toHaveText('Saved “Work in progress”.');

    await dialog(page).getByRole('button', { name: 'Rename “Work in progress”' }).click();
    const field = dialog(page).getByRole('textbox', { name: 'New name for “Work in progress”' });
    await expect(field).toBeFocused();
    await field.fill('Finished');
    await field.press('Enter');
    await expect(page.getByTestId('saves-status')).toHaveText('Renamed to “Finished”.');
    await expect(dialog(page).getByRole('button', { name: 'Rename “Finished”' })).toBeFocused();

    await dialog(page).getByRole('button', { name: 'Duplicate “Finished”' }).click();
    await expect(rows(page).locator('.name')).toHaveText(['Copy of Finished', 'Finished']);
    await dialog(page).getByRole('button', { name: 'Close' }).click();

    await importFixture(page, 'empty-breadboard');
    await openNamed(page, 'Copy of Finished');
    expect(await exported(page)).toEqual(led);
  });

  test('delete asks for confirmation', async ({ page }) => {
    await page.goto('/');
    await waitForBenchSettled(page);
    await saveAs(page, 'Keep me?');
    await openSaves(page);

    const remove = dialog(page).getByRole('button', { name: 'Delete “Keep me?”' });
    await remove.click();
    const confirm = page.getByRole('alertdialog', { name: 'Delete “Keep me?”?' });
    await expect(confirm).toBeVisible();
    await expect(confirm).toContainText("can't be undone");
    await expect(confirm.getByRole('button', { name: 'Cancel' })).toBeFocused();

    // Cancelling keeps the save and returns focus.
    await confirm.getByRole('button', { name: 'Cancel' }).click();
    await expect(confirm).toBeHidden();
    await expect(rows(page)).toHaveCount(1);
    await expect(remove).toBeFocused();

    // Escape cancels too, without closing the Saves dialog.
    await remove.click();
    await expect(confirm).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(confirm).toBeHidden();
    await expect(dialog(page)).toBeVisible();
    await expect(rows(page)).toHaveCount(1);

    await remove.click();
    await confirm.getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByTestId('saves-status')).toHaveText('Deleted “Keep me?”.');
    await expect(rows(page)).toHaveCount(0);
    await expect(page.getByTestId('saves-empty')).toBeVisible();

    await page.reload();
    await waitForBenchSettled(page);
    await openSaves(page);
    await expect(page.getByTestId('saves-empty')).toBeVisible();
  });

  test('the list is keyboard operable and passes axe', async ({ page, browserName }) => {
    await page.goto('/');
    await waitForBenchSettled(page);
    await importFixture(page, 'led-with-resistor');
    const led = await exported(page);

    // Open the dialog and save, keyboard only.
    const savesButton = page.getByRole('button', { name: 'Saves' });
    await savesButton.focus();
    await page.keyboard.press('Enter');
    await expect(dialog(page)).toBeVisible();
    const name = page.getByTestId('saves-name');
    await expect(name).toHaveValue('Circuit 1');
    await tabTo(page, name, browserName);
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('Keyboard save');
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('saves-status')).toHaveText('Saved “Keyboard save”.');
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page).first()).toContainText('Open now');

    await expectNoAxeViolations(page);

    // Rename with the keyboard; Escape cancels a rename without closing the dialog.
    await tabTo(
      page,
      dialog(page).getByRole('button', { name: 'Rename “Keyboard save”' }),
      browserName,
    );
    await page.keyboard.press('Enter');
    const field = dialog(page).getByRole('textbox', { name: 'New name for “Keyboard save”' });
    await expect(field).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(field).toBeHidden();
    await expect(dialog(page)).toBeVisible();
    await expect(
      dialog(page).getByRole('button', { name: 'Rename “Keyboard save”' }),
    ).toBeFocused();

    // Delete with the keyboard, then cancel.
    const remove = dialog(page).getByRole('button', { name: 'Delete “Keyboard save”' });
    await tabTo(page, remove, browserName);
    await page.keyboard.press('Enter');
    const confirm = page.getByRole('alertdialog');
    await expect(confirm).toBeVisible();
    await expectNoAxeViolations(page, '[data-testid="saves-confirm"]');
    await page.keyboard.press('Enter');
    await expect(confirm).toBeHidden();
    await expect(remove).toBeFocused();

    // Escape closes the dialog and focus goes back to the Saves button.
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    await expect(savesButton).toBeFocused();

    // Open with the keyboard.
    await importFixture(page, 'empty-breadboard');
    await savesButton.focus();
    await expect(savesButton).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog(page)).toBeVisible();
    const open = dialog(page).getByRole('button', { name: 'Open “Keyboard save”' });
    await expect(open).toBeVisible();
    await tabTo(page, open, browserName);
    await page.keyboard.press('Enter');
    await expect(dialog(page)).toBeHidden();
    expect(await exported(page)).toEqual(led);
  });
});

async function expectNoAxeViolations(page: Page, selector = '[data-testid="saves-dialog"]') {
  const results = await new AxeBuilder({ page }).include(selector).analyze();
  expect(
    results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
  ).toEqual([]);
}
