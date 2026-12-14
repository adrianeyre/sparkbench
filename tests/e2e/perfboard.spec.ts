import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import type { Circuit, Component } from '../../src/model/circuit';
import { load, openWithHooks, pressRun } from './circuits';
import {
  circuitNow,
  clickComponent,
  dragPart,
  expectNoSeriousAxeViolations,
  holeAt,
  waitForBench,
} from './helpers';

/**
 * #104: perfboard and soldering. A perfboard `pb` with a battery on the Bench
 * whose Wires end on Pads b1 (+) and b7 (−). The user places a resistor on
 * a1–a5 and an LED on a6–a7, solders them, and bridges a1–b1, a5–a6 and a7–b7.
 */
const battery: Component = {
  id: 'bat',
  definitionId: 'battery',
  placement: { type: 'bench', position: { x: -95, y: 0, z: 70 } },
  rotation: 0,
  settings: { voltage: 9 },
};

const perfboardWithBattery: Circuit = {
  boards: [{ id: 'pb', kind: 'perfboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
  components: [battery],
  wires: [
    {
      id: 'lead-plus',
      from: { type: 'pin', componentId: 'bat', pinId: 'positive' },
      to: { type: 'pad', boardId: 'pb', padId: 'b1' },
      bendPoints: [],
      colour: '#d62828',
    },
    {
      id: 'lead-minus',
      from: { type: 'pin', componentId: 'bat', pinId: 'negative' },
      to: { type: 'pad', boardId: 'pb', padId: 'b7' },
      bendPoints: [],
      colour: '#1d1d1d',
    },
  ],
};

const pads = (pins: Record<string, string>) => ({
  type: 'board',
  boardId: 'pb',
  pins: Object.fromEntries(
    Object.entries(pins).map(([pin, padId]) => [pin, { type: 'pad', padId }]),
  ),
});

/** The resistor and LED already on their Pads, unsoldered. */
const placed: Circuit = {
  ...perfboardWithBattery,
  components: [
    battery,
    {
      id: 'r1',
      definitionId: 'resistor',
      placement: pads({ '1': 'a1', '2': 'a5' }) as Component['placement'],
      rotation: 0,
      settings: { resistance: 470 },
    },
    {
      id: 'led',
      definitionId: 'led',
      placement: pads({ anode: 'a6', cathode: 'a7' }) as Component['placement'],
      rotation: 0,
      settings: { colour: 'red' },
    },
  ],
};

/** A close top-down view of the left end of the perfboard. */
async function perfboardView(page: Page): Promise<void> {
  await page.evaluate(() =>
    window.__sparkbench!.setCamera({
      target: { x: -28, y: 2, z: 18 },
      azimuth: 0,
      polar: 0.5,
      distance: 120,
    }),
  );
  await page.waitForTimeout(300);
}

async function clickPad(page: Page, padId: string): Promise<void> {
  const p = await holeAt(page, padId);
  await page.mouse.click(p.x, p.y);
}

const solderButton = (page: Page) => page.getByRole('button', { name: 'Solder', exact: true });

test.describe('perfboard and soldering (#104)', () => {
  test('a perfboard can be added from the Board list', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    await page.getByTestId('parts-drawer').locator('summary[data-category="boards"]').click();
    await page
      .getByTestId('parts-drawer')
      .getByRole('button', { name: /^Perfboard/ })
      .click();
    const boards = await page.evaluate(() => window.__sparkbench!.circuit().boards);
    expect(boards.map((b) => b.kind)).toEqual(['breadboard', 'perfboard']);
  });

  test('[e2e] place a resistor and LED on a perfboard, solder them, bridge to the battery Wires, and the LED lights on Run', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, perfboardWithBattery);
    await perfboardView(page);

    await dragPart(page, 'resistor', 'a1', 'a5');
    await dragPart(page, 'led', 'a6', 'a7');
    await expect.poll(async () => (await circuitNow(page)).components).toHaveLength(3);
    const components = (await circuitNow(page)).components;
    const resistor = components.find((c) => c.definitionId === 'resistor')!;
    const led = components.find((c) => c.definitionId === 'led')!;
    expect(resistor.placement).toEqual(pads({ '1': 'a1', '2': 'a5' }));
    expect(led.placement).toEqual(pads({ anode: 'a6', cathode: 'a7' }));

    // Solder both Components: select each and press Solder.
    for (const id of [resistor.id, led.id]) {
      await clickComponent(page, id);
      await expect(solderButton(page)).toBeEnabled();
      await solderButton(page).click();
      await expect(solderButton(page)).toBeDisabled();
    }
    expect((await circuitNow(page)).joints).toHaveLength(4);
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.solderCount()))
      .toEqual({ joints: 4, bridges: 0 });
    await page.keyboard.press('Escape');

    // Bridge the battery's Pads to the Components' Pads.
    const bridgeTool = page.getByTestId('bridge-tool');
    await bridgeTool.click();
    await expect(bridgeTool).toHaveAttribute('aria-pressed', 'true');
    for (const [a, b] of [
      ['b1', 'a1'],
      ['a5', 'a6'],
      ['a7', 'b7'],
    ] as const) {
      await clickPad(page, a);
      await clickPad(page, b);
    }
    await bridgeTool.click();
    await expect(bridgeTool).toHaveAttribute('aria-pressed', 'false');
    const built = await circuitNow(page);
    expect(built.bridges?.map((b) => [b.from, b.to])).toEqual([
      ['b1', 'a1'],
      ['a5', 'a6'],
      ['a7', 'b7'],
    ]);
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.solderCount()))
      .toEqual({ joints: 4, bridges: 3 });

    await pressRun(page);
    await expect
      .poll(() => page.evaluate((id) => window.__sparkbench!.ledLevel(id), led.id), {
        timeout: 15_000,
      })
      .toBeGreaterThan(0.2);
  });

  test('an unsoldered Pin is flagged by the pre-power check', async ({ page }) => {
    await openWithHooks(page);
    await load(page, placed);
    await page.getByTestId('run-toggle').click();
    await expect(
      page.locator('[data-testid="check-fault"][data-kind="unsolderedPin"]').first(),
    ).toBeVisible();
    await expect(page.getByText(/LED: Cathode.* isn't soldered/)).toBeVisible();
  });

  test('[e2e] Undo removes the last solder joint', async ({ page }) => {
    await openWithHooks(page);
    await load(page, placed);
    await perfboardView(page);

    await clickComponent(page, 'r1');
    await solderButton(page).click();
    await clickComponent(page, 'led');
    await solderButton(page).click();
    await expect.poll(async () => (await circuitNow(page)).joints?.length).toBe(4);
    const undo = page.getByRole('button', { name: /^Undo/ });
    await expect(undo).toHaveAccessibleName('Undo solder LED');

    await undo.click();
    const after = await circuitNow(page);
    expect(after.joints?.map((j) => `${j.componentId}:${j.pinId}`)).toEqual(['r1:1', 'r1:2']);
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.solderCount()))
      .toEqual({ joints: 2, bridges: 0 });

    // Desolder is undoable too.
    await clickComponent(page, 'r1');
    await page.getByRole('button', { name: 'Desolder' }).click();
    await expect.poll(async () => (await circuitNow(page)).joints).toBeUndefined();
    await page.keyboard.press('Control+z');
    await expect.poll(async () => (await circuitNow(page)).joints?.length).toBe(2);
  });

  test('bridges Pads and solders with the keyboard only', async ({ page }) => {
    await openWithHooks(page);
    await load(page, placed);
    await perfboardView(page);

    // Tab to the Bench and select the resistor, then solder it from the toolbar.
    const bridgeTool = page.getByTestId('bridge-tool');
    await bridgeTool.focus();
    await page.keyboard.press('Enter');
    await expect(bridgeTool).toHaveAttribute('aria-pressed', 'true');
    const start = await page.evaluate(() => window.__sparkbench!.wireCursor());
    expect(start).toMatch(/^[a-t]\d+$/);
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await circuitNow(page)).bridges).toHaveLength(1);
    const [bridge] = (await circuitNow(page)).bridges!;
    expect(bridge!.from).toBe(start);
    await page.keyboard.press('Escape');
    await expect(bridgeTool).toHaveAttribute('aria-pressed', 'false');

    // Tab selects the next Component on the Bench (battery, then resistor); Solder solders it.
    await page.locator('canvas.bench-canvas').focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.selection().components))
      .toEqual(['r1']);
    await solderButton(page).focus();
    await page.keyboard.press('Enter');
    await expect
      .poll(async () => (await circuitNow(page)).joints?.map((j) => j.componentId))
      .toEqual(['r1', 'r1']);
  });

  test('the editing toolbar has no serious accessibility violations', async ({ page }) => {
    await openWithHooks(page);
    await load(page, placed);
    await clickComponent(page, 'r1').catch(() => undefined);
    const results = await new AxeBuilder({ page }).include('[role="toolbar"]').analyze();
    await expectNoSeriousAxeViolations(results);
  });
});
