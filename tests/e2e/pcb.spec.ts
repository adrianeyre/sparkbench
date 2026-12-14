import { readFile } from 'node:fs/promises';

import { expect, test } from '@playwright/test';

import { ledCircuit, load, openWithHooks } from './circuits';

/** #116: the illustrative PCB view. */

test.describe('PCB view (#116)', () => {
  test('the LED Circuit shows a routed board in 3D and exports a PNG', async ({ page }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
    await page.getByTestId('view-pcb').click();
    await expect(page.getByTestId('view-pcb')).toHaveAttribute('aria-pressed', 'true');
    const view = page.getByTestId('pcb-view');
    await expect(view).toBeVisible();

    // Three parts on the board, every net routed.
    const summary = page.getByTestId('pcb-summary');
    await expect(summary).toHaveAttribute('data-footprints', '3');
    await expect(summary).toHaveAttribute('data-unrouted', '0');
    expect(Number(await summary.getAttribute('data-traces'))).toBeGreaterThan(0);
    await expect(summary).toContainText(/Board [\d.]+ × [\d.]+ mm: 3 parts, 3 nets/);

    // The board is drawn: the 3D preview (or, without 3D, the flat picture).
    const stage = page.getByTestId('pcb-stage');
    await expect(stage).toHaveAttribute('data-mode', /^(3d|flat)$/, { timeout: 30_000 });
    const canvas = stage.locator('canvas');
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    expect(box!.width).toBeGreaterThan(100);
    expect(box!.height).toBeGreaterThan(100);
    await expect(stage).toHaveAccessibleName(/3D preview of the PCB/);
    if ((await stage.getAttribute('data-mode')) === '3d') {
      await page.getByTestId('pcb-view-top').click();
      await page.getByTestId('pcb-turn-left').click();
    }

    // Export: a PNG at 10 pixels per mm of board.
    const size = (await page.getByTestId('pcb-png-size').textContent())!.match(/(\d+) × (\d+)/)!;
    const download = page.waitForEvent('download');
    await page.getByTestId('pcb-export-png').click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('sparkbench-pcb.png');
    const bytes = await readFile((await file.path())!);
    expect(bytes.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    expect(bytes.readUInt32BE(16)).toBe(Number(size[1]));
    expect(bytes.readUInt32BE(20)).toBe(Number(size[2]));
    expect(Number(size[1])).toBeGreaterThan(100);
  });

  test('the mouse wheel zooms the 3D board in and out', async ({ page }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
    await page.getByTestId('view-pcb').click();
    const stage = page.getByTestId('pcb-stage');
    await expect(stage).toHaveAttribute('data-mode', /^(3d|flat)$/, { timeout: 30_000 });
    test.skip((await stage.getAttribute('data-mode')) !== '3d', 'zoom is for the 3D preview');
    const zoom = async () => Number(await stage.getAttribute('data-zoom'));
    const area = (await stage.boundingBox())!;
    await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
    await page.mouse.wheel(0, -300);
    await expect.poll(zoom).toBeGreaterThan(1.3);
    await page.mouse.wheel(0, 900);
    await expect.poll(zoom).toBeLessThan(1);
  });
});
