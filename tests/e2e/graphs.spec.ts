import { expect, test, type Page } from '@playwright/test';

import {
  load,
  openWithHooks,
  runFor,
  selectInList,
  simTime,
  toggleLedCircuit,
  waitForWorkerPaused,
} from './circuits';
import { choose } from './helpers';

/** #64: the live graph panel. */

async function openGraphs(page: Page) {
  await page.getByTestId('graphs-toggle').click();
  await expect(page.getByRole('region', { name: 'Live graphs' })).toBeVisible();
}

async function addGraph(
  page: Page,
  componentId: string,
  quantity: 'voltage' | 'current' | 'power',
) {
  await choose(page.getByTestId('graph-component'), componentId);
  await page.getByTestId(`graph-quantity-${quantity}`).check();
  await page.getByTestId('graph-add').click();
}

const graph = (page: Page, componentId: string, quantity: string) =>
  page.locator(
    `[data-testid="graph"][data-component-id="${componentId}"][data-quantity="${quantity}"]`,
  );

const points = async (page: Page, componentId: string, quantity: string) =>
  Number(await graph(page, componentId, quantity).getAttribute('data-points'));
const latest = async (page: Page, componentId: string, quantity: string) =>
  Number(await graph(page, componentId, quantity).getAttribute('data-latest'));

test.describe('Live graphs (#64)', () => {
  test('the LED current graph steps when the toggle switch is flipped during a Run', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, toggleLedCircuit(false));
    await openGraphs(page);
    await addGraph(page, 'led', 'current');
    await runFor(page, 0.2);
    await expect.poll(() => points(page, 'led', 'current')).toBeGreaterThan(20);
    expect(await latest(page, 'led', 'current')).toBeLessThan(1e-6);

    // Flip the switch on from its Settings: the Run carries on.
    await selectInList(page, 'toggle');
    await page.getByTestId('setting-on').check();
    await expect.poll(() => latest(page, 'led', 'current')).toBeGreaterThan(5e-3);
    // The step is in the same graph: earlier points are still there, at zero.
    const values = await page.evaluate(() => {
      const el = document.querySelector('[data-testid="graph"]');
      return el?.querySelector('polyline')?.getAttribute('points') ?? '';
    });
    const ys = values.split(' ').map((p) => Number(p.split(',')[1]));
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(40);
    await expect(graph(page, 'led', 'current').getByTestId('graph-label')).toHaveText(
      /LED .*current \(A\)/i,
    );
  });

  test('graphs clear on Reset and carry on across Pause and Resume', async ({ page }) => {
    await openWithHooks(page);
    await load(page, toggleLedCircuit(true));
    await openGraphs(page);
    await addGraph(page, 'resistor', 'voltage');
    await runFor(page, 0.3);
    await expect.poll(() => points(page, 'resistor', 'voltage')).toBeGreaterThan(20);

    // Pause: the graph keeps its points.
    await page.getByTestId('run-toggle').click();
    await waitForWorkerPaused(page);
    const paused = await points(page, 'resistor', 'voltage');
    expect(paused).toBeGreaterThan(20);
    const pausedAt = await simTime(page);

    // Resume: it carries on from there rather than starting again.
    await page.getByTestId('run-toggle').click();
    await expect.poll(() => simTime(page)).toBeGreaterThan(pausedAt + 0.1);
    await expect.poll(() => points(page, 'resistor', 'voltage')).toBeGreaterThan(paused);

    // Reset: the graph empties but stays in the panel.
    await page.getByTestId('run-reset').click();
    await expect(graph(page, 'resistor', 'voltage')).toHaveAttribute('data-points', '0');
    await expect(page.getByTestId('graph')).toHaveCount(1);
  });

  test('each graph has a text label for screen readers and can be removed on its own', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, toggleLedCircuit(true));
    await openGraphs(page);
    await addGraph(page, 'resistor', 'voltage');
    await addGraph(page, 'led', 'current');
    await addGraph(page, 'resistor', 'power');
    await runFor(page, 0.2);

    const labels = page.getByTestId('graph-label');
    await expect(labels).toHaveText([
      /Resistor .*voltage \(V\)/i,
      /LED .*current \(A\)/i,
      /Resistor .*power \(W\)/i,
    ]);
    // The plot itself is an image named with the label, its range and latest value.
    await expect(
      graph(page, 'led', 'current').getByRole('img', { name: /LED .*current \(A\).*/i }),
    ).toBeVisible();

    await graph(page, 'led', 'current').getByTestId('graph-remove').click();
    await expect(page.getByTestId('graph')).toHaveCount(2);
    await expect(labels).toHaveText([/Resistor .*voltage/i, /Resistor .*power/i]);
  });
});
