import { expect, test } from '@playwright/test';
import { componentIn, openCircuit, waitForBench } from './helpers';

const pin = (componentId: string, pinId: string) => ({ type: 'pin', componentId, pinId });
const hole = (holeId: string) => ({ type: 'hole', boardId: 'bb', holeId });
const wire = (id: string, from: unknown, to: unknown) => ({
  id,
  from,
  to,
  bendPoints: [],
  colour: '#d62828',
});
const battery = {
  id: 'bat',
  definitionId: 'battery',
  placement: { type: 'bench', position: { x: -100, y: 0, z: 40 } },
  rotation: 0,
  settings: { voltage: 9 },
};

test.describe('pre-power connection check (#37)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
  });

  test('clicking a Fault in the list highlights the related Components on the Bench', async ({
    page,
  }) => {
    // Battery → resistor → LED, but the LED's cathode sits alone in column 30.
    await openCircuit(page, {
      components: [
        battery,
        componentIn('r1', 'resistor', { 1: 'a5', 2: 'a10' }, { resistance: 220 }),
        componentIn('led', 'led', { anode: 'b10', cathode: 'b30' }, { colour: 'red' }),
      ],
      wires: [
        wire('w1', pin('bat', 'positive'), hole('tp1')),
        wire('w2', pin('bat', 'negative'), hole('tn1')),
        wire('w3', hole('tp2'), hole('c5')),
      ],
    });
    await page.getByTestId('run-toggle').click();
    const check = page.getByTestId('connection-check');
    await expect(check).toBeVisible();
    const ledFault = check
      .getByTestId('check-fault')
      .filter({ hasText: "LED: Cathode (flat side) isn't connected" });
    await expect(ledFault).toContainText(
      'Nothing else is joined to the Cathode (flat side) of LED',
    );
    await expect(ledFault).toContainText('add a Wire from it');

    // Warnings don't block: the Run has started.
    await expect(page.getByTestId('run-state')).toHaveText(/Running/);

    const show = ledFault.getByRole('button', { name: 'Show on the Bench' });
    await show.click();
    await expect(ledFault.getByRole('button', { name: 'Shown on the Bench' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const highlight = await page.evaluate(() => window.__sparkbench!.highlight());
    expect(highlight?.components).toEqual(['led']);
    expect(highlight?.pins).toEqual([{ type: 'pin', componentId: 'led', pinId: 'cathode' }]);
    // Outline plus a non-colour cue: a dashed frame and a marker above the Component.
    const overlay = await page.evaluate(() => window.__sparkbench!.overlayNames());
    expect(overlay).toContain('outline:fault');
    expect(overlay).toContain('fault-marker');

    // Clicking again clears it.
    await ledFault.getByRole('button', { name: 'Shown on the Bench' }).click();
    expect(await page.evaluate(() => window.__sparkbench!.highlight())).toBeNull();
  });

  test('a short across the battery asks first; "Run anyway" continues to the Run', async ({
    page,
  }) => {
    await openCircuit(page, {
      components: [battery],
      wires: [wire('short', pin('bat', 'positive'), pin('bat', 'negative'))],
    });
    await page.getByTestId('run-toggle').click();
    await expect(page.getByRole('alert').filter({ hasText: 'short-circuit' })).toBeVisible();
    const fault = page.getByTestId('check-fault').first();
    await expect(fault).toContainText('Stop: Short circuit across Battery');
    await expect(fault).toContainText('Positive (+), Negative (−)');
    // Not running yet.
    await expect(page.getByTestId('run-state')).toHaveText(/Stopped/);

    await page.getByRole('button', { name: 'Run anyway' }).click();
    await expect(page.getByTestId('fault-panel')).toContainText('Short circuit across Battery', {
      timeout: 10_000,
    });
  });

  test('a correct Circuit runs straight away with no check list', async ({ page }) => {
    await openCircuit(page, {
      components: [
        battery,
        componentIn('r1', 'resistor', { 1: 'a5', 2: 'a10' }, { resistance: 220 }),
        componentIn('led', 'led', { anode: 'b10', cathode: 'b11' }, { colour: 'red' }),
      ],
      wires: [
        wire('w1', pin('bat', 'positive'), hole('tp1')),
        wire('w2', pin('bat', 'negative'), hole('tn1')),
        wire('w3', hole('tp2'), hole('c5')),
        wire('w4', hole('c11'), hole('tn2')),
      ],
    });
    await page.getByTestId('run-toggle').click();
    await expect(page.getByTestId('run-state')).toHaveText(/Running/);
    await expect(page.getByTestId('connection-check')).toHaveCount(0);
  });
});
