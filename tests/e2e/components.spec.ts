import { expect, test } from '@playwright/test';
import {
  disableGpu,
  expectCanvasBaseline,
  pixelDifference,
  pixelStats,
  quietQualityHint,
  waitForBench,
} from './helpers';

test.beforeEach(({ page }) => quietQualityHint(page));

const COMPONENTS = [
  'battery',
  'dc-supply',
  'ground',
  'resistor',
  'capacitor',
  'potentiometer',
  'led',
  'toggle-switch',
  'push-button',
  'diode',
  'zener-diode',
  'bridge-rectifier',
  'npn-transistor',
  'pnp-transistor',
  'op-amp',
  'comparator',
  'seven-segment-cc',
  'seven-segment-ca',
  'rgb-led-cc',
  'rgb-led-ca',
];

test.describe('Component pipeline (#21)', () => {
  test('a Circuit with the example resistor renders a visible mesh', async ({ page }) => {
    await page.goto('/?gallery=resistor');
    await waitForBench(page);
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.componentObjectCount()))
      .toBe(1);
    await page.waitForTimeout(300);
    const camera = await page.evaluate(() => window.__sparkbench!.getCamera());
    const withResistor = await page.locator('canvas.bench-canvas').screenshot();

    await page.goto('/');
    await waitForBench(page);
    await page.evaluate((c) => window.__sparkbench!.setCamera(c), camera);
    await page.waitForTimeout(300);
    const empty = await page.locator('canvas.bench-canvas').screenshot();
    expect(await page.evaluate(() => window.__sparkbench!.componentObjectCount())).toBe(0);
    // The resistor is small; an identical camera over an empty board differs by ~0.
    expect(await pixelDifference(page, withResistor, empty)).toBeGreaterThan(0.003);
  });
});

test.describe('breadboard (#22)', () => {
  test('a new Circuit shows a breadboard (WebGPU or default backend)', async ({ page }) => {
    await page.goto('/?debug');
    await waitForBench(page);
    const circuit = await page.evaluate(() => window.__sparkbench!.circuit());
    expect(circuit.boards.map((b) => b.kind)).toEqual(['breadboard']);
    await page.waitForTimeout(500);
    const shot = await page.locator('canvas.bench-canvas').screenshot();
    expect((await pixelStats(page, shot)).distinctColours).toBeGreaterThan(50);
    const backend = await page.getByTestId('debug-backend').getAttribute('data-backend');
    await expectCanvasBaseline(
      page,
      page.locator('canvas.bench-canvas'),
      `breadboard-${backend}.png`,
      {
        mask: [page.getByTestId('debug-overlay')],
      },
    );
  });

  test('a new Circuit shows a breadboard under forced WebGL 2', async ({ page }) => {
    await disableGpu(page);
    await page.goto('/?debug');
    await waitForBench(page);
    await expect(page.getByTestId('debug-backend')).toHaveAttribute('data-backend', 'webgl2');
    await page.waitForTimeout(500);
    await expectCanvasBaseline(page, page.locator('canvas.bench-canvas'), 'breadboard-webgl2.png', {
      mask: [page.getByTestId('debug-overlay')],
    });
  });
});

test.describe('Component test page (#23)', () => {
  for (const id of COMPONENTS) {
    test(`renders ${id}`, async ({ page }) => {
      await page.goto(`/?gallery=${id}`);
      await waitForBench(page);
      await expect
        .poll(() => page.evaluate(() => window.__sparkbench!.componentObjectCount()))
        .toBe(1);
      await page.waitForTimeout(500);
      await expectCanvasBaseline(page, page.locator('canvas.bench-canvas'), `component-${id}.png`);
    });
  }
});
