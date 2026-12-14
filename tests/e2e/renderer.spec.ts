import { expect, test } from '@playwright/test';
import { disableGpu, pixelStats, waitForBench } from './helpers';

test.describe('renderer start-up (#14)', () => {
  test('the Bench canvas renders and ?debug reports a backend', async ({ page }) => {
    await page.goto('/?debug');
    await waitForBench(page);
    const backend = page.getByTestId('debug-backend');
    await expect(backend).toHaveAttribute('data-backend', /^(webgpu|webgl2)$/);
    await expect(page.getByTestId('debug-overlay')).toContainText('FPS');
    const stats = await pixelStats(page, await page.locator('canvas.bench-canvas').screenshot());
    expect(stats.distinctColours).toBeGreaterThan(50);
    expect(stats.nonBackground).toBeGreaterThan(0.2);
  });

  test('without WebGPU it falls back to webgl2', async ({ page }) => {
    await disableGpu(page);
    await page.goto('/?debug');
    await waitForBench(page);
    await expect(page.getByTestId('debug-backend')).toHaveAttribute('data-backend', 'webgl2');
    const stats = await pixelStats(page, await page.locator('canvas.bench-canvas').screenshot());
    expect(stats.distinctColours).toBeGreaterThan(50);
  });

  test('with neither backend, the unsupported message shows and the nav still works', async ({
    page,
  }) => {
    await disableGpu(page, { webgl: true });
    await page.goto('/');
    await expect(page.getByTestId('renderer-unsupported')).toBeVisible();
    await expect(page.getByTestId('renderer-unsupported')).toContainText('WebGPU or WebGL 2');
    await expect(page.locator('canvas.bench-canvas')).toHaveCount(0);
    await page.getByRole('link', { name: 'Lessons' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Lessons' })).toBeVisible();
  });

  test('resizing the viewport resizes the drawing buffer to region size × DPR', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForBench(page);
    const check = async () => {
      await expect
        .poll(async () => {
          const s = await page.evaluate(() => window.__sparkbench!.canvasSize());
          const host = await page.locator('.canvas-host').boundingBox();
          const dpr = Math.min(s.dpr, 2);
          return (
            Math.abs(s.width - Math.floor(host!.width) * dpr) <= dpr &&
            Math.abs(s.height - Math.floor(host!.height) * dpr) <= dpr
          );
        })
        .toBe(true);
    };
    await check();
    await page.setViewportSize({ width: 900, height: 600 });
    await check();
    await page.setViewportSize({ width: 1400, height: 900 });
    await check();
  });

  test('the render loop pauses when the Bench is not shown', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    await page.getByRole('link', { name: 'Library' }).click();
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.running())).toBe(false);
    const before = await page.evaluate(() => window.__sparkbench!.frameCount());
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => window.__sparkbench!.frameCount())).toBe(before);
    await page.getByRole('link', { name: 'Bench', exact: true }).click();
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.frameCount()))
      .toBeGreaterThan(before);
  });
});

test.describe('DPR cap (#14)', () => {
  test.use({ deviceScaleFactor: 3 });

  test('devicePixelRatio is capped at 2', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    const s = await page.evaluate(() => window.__sparkbench!.canvasSize());
    expect(s.dpr).toBe(3);
    expect(Math.abs(s.width - s.clientWidth * 2)).toBeLessThanOrEqual(2);
  });
});
