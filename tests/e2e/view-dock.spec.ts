import { expect, test, type Page } from '@playwright/test';
import { waitForBench } from './helpers';

/**
 * The view controls floating over the Bench (Hide wires, See-through board,
 * the camera): moved by dragging, by a click (next corner) or the arrow keys,
 * minimised, and remembered across a reload.
 */
test.use({ viewport: { width: 1280, height: 860 } });

const dock = (page: Page) => page.getByTestId('bench-dock');
const box = async (page: Page) => (await dock(page).boundingBox())!;

test.describe('view controls dock', () => {
  test('drags anywhere over the Bench, and stays put after a reload', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    const before = await box(page);
    const grip = page.getByTestId('bench-dock-move');
    await expect(grip).toHaveAccessibleName(/Move the view controls/);
    const at = (await grip.boundingBox())!;
    await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2);
    await page.mouse.down();
    await page.mouse.move(at.x - 60, at.y - 250, { steps: 8 });
    await page.mouse.up();
    const after = await box(page);
    expect(after.y).toBeLessThan(before.y - 200);

    await page.reload();
    await waitForBench(page);
    const reloaded = await box(page);
    expect(Math.abs(reloaded.x - after.x)).toBeLessThan(2);
    expect(Math.abs(reloaded.y - after.y)).toBeLessThan(2);

    // Home puts it back in the bottom-right corner.
    await grip.focus();
    await page.keyboard.press('Home');
    await expect.poll(async () => Math.round((await box(page)).y)).toBe(Math.round(before.y));
    expect(Math.round((await box(page)).x)).toBe(Math.round(before.x));
  });

  test('cannot be dragged off the Bench', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    const stage = (await page.locator('.stage').first().boundingBox())!;
    const at = (await page.getByTestId('bench-dock-move').boundingBox())!;
    await page.mouse.move(at.x + 4, at.y + 4);
    await page.mouse.down();
    await page.mouse.move(stage.x - 500, stage.y - 500, { steps: 8 });
    await page.mouse.up();
    const after = await box(page);
    expect(after.x).toBeGreaterThanOrEqual(stage.x);
    expect(after.y).toBeGreaterThanOrEqual(stage.y);
  });

  test('a click on the grip moves it to the next corner, and the arrow keys nudge it', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForBench(page);
    const start = await box(page);
    const grip = page.getByTestId('bench-dock-move');
    // On to the next corners (bottom left and top left are one place when the dock is
    // as wide as the Bench): within three clicks it is at the top.
    await grip.click();
    if ((await dock(page).getAttribute('data-edge')) !== 'top') await grip.click();
    await expect.poll(async () => (await box(page)).y).toBeLessThan(start.y - 200);
    await expect(dock(page)).toHaveAttribute('data-edge', 'top');
    await page.keyboard.press('ArrowDown');
    const nudged = await box(page);
    await page.keyboard.press('ArrowDown');
    await expect.poll(async () => Math.round((await box(page)).y)).toBe(Math.round(nudged.y + 16));
  });

  test('minimises to its grip and a restore button, remembered across a reload', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForBench(page);
    const toggle = page.getByTestId('bench-dock-minimise');
    await expect(page.getByTestId('hide-wires-toggle')).toBeVisible();
    await expect(toggle).toHaveAccessibleName('Minimise View controls');
    await toggle.click();
    await expect(page.getByTestId('hide-wires-toggle')).toHaveCount(0);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toHaveAccessibleName('Restore View controls');

    await page.reload();
    await waitForBench(page);
    await expect(page.getByTestId('hide-wires-toggle')).toHaveCount(0);
    await page.getByTestId('bench-dock-minimise').click();
    await expect(page.getByTestId('hide-wires-toggle')).toBeVisible();
  });
});
