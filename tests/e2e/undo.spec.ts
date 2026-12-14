import { expect, test, type Page } from '@playwright/test';
import { circuitNow, clickHole, dragFromDrawer, topView, waitForBench } from './helpers';

async function placeAndWire(page: Page) {
  await dragFromDrawer(page, 'resistor', 'c20', 'c24');
  await expect.poll(async () => (await circuitNow(page)).components).toHaveLength(1);
  await clickHole(page, 'tp5');
  await clickHole(page, 'a10');
  await expect.poll(async () => (await circuitNow(page)).wires).toHaveLength(1);
}

test.describe('undo and redo (#29)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    await topView(page);
  });

  test('place, wire, Ctrl+Z twice → empty breadboard; Ctrl+Shift+Z twice → both restored', async ({
    page,
  }) => {
    await placeAndWire(page);
    const built = await circuitNow(page);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Control+z');
    await page.keyboard.press('Control+z');
    await expect.poll(() => circuitNow(page)).toEqual({ ...built, components: [], wires: [] });
    await page.keyboard.press('Control+Shift+KeyZ');
    await page.keyboard.press('Control+Shift+KeyZ');
    await expect.poll(() => circuitNow(page)).toEqual(built);
    // Ctrl+Y redoes too, and Meta+Z (Cmd on a Mac) undoes.
    await page.keyboard.press('Meta+z');
    await expect.poll(async () => (await circuitNow(page)).wires).toHaveLength(0);
    await page.keyboard.press('Control+y');
    await expect.poll(() => circuitNow(page)).toEqual(built);
  });

  test('buttons are disabled appropriately and name the action', async ({ page }) => {
    const undo = page.getByRole('button', { name: /^Undo/ });
    const redo = page.getByRole('button', { name: /^Redo/ });
    await expect(undo).toBeDisabled();
    await expect(redo).toBeDisabled();
    await expect(undo).toHaveAccessibleName('Undo');

    await dragFromDrawer(page, 'resistor', 'c20', 'c24');
    await expect(undo).toBeEnabled();
    await expect(undo).toHaveAccessibleName('Undo place Resistor');
    await expect(redo).toBeDisabled();

    await clickHole(page, 'tp5');
    await clickHole(page, 'a10');
    await expect(undo).toHaveAccessibleName('Undo add wire');

    await undo.click();
    await expect(undo).toHaveAccessibleName('Undo place Resistor');
    await expect(redo).toBeEnabled();
    await expect(redo).toHaveAccessibleName('Redo add wire');

    await undo.click();
    await expect(undo).toBeDisabled();
    await expect(redo).toHaveAccessibleName('Redo place Resistor');

    // A new command clears the redo stack.
    await dragFromDrawer(page, 'led', 'c40', 'c41');
    await expect(redo).toBeDisabled();
  });

  test('after reload, undo is disabled even though the Circuit is restored', async ({ page }) => {
    await placeAndWire(page);
    const built = await circuitNow(page);
    await expect(page.getByRole('button', { name: /^Undo/ })).toBeEnabled();
    // Auto-save writes 500 ms after the last change.
    await page.waitForTimeout(1000);
    await page.reload();
    await waitForBench(page);
    await expect.poll(() => circuitNow(page)).toEqual(built);
    await expect(page.getByRole('button', { name: /^Undo/ })).toBeDisabled();
    await expect(page.getByRole('button', { name: /^Redo/ })).toBeDisabled();
  });
});
