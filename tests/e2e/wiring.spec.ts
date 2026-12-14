import { expect, test, type Page } from '@playwright/test';
import {
  circuitNow,
  clickHole,
  dragFromDrawer,
  holeAt,
  tabTo,
  topView,
  waitForBench,
} from './helpers';

const wires = async (page: Page) => (await circuitNow(page)).wires;

async function open(page: Page) {
  await page.goto('/');
  await waitForBench(page);
  await topView(page);
}

test.describe('wiring (#28)', () => {
  test('wiring from rail + to column 10 and placing an LED there puts the anode on the + rail Net', async ({
    page,
  }) => {
    await open(page);
    const board = (await circuitNow(page)).boards[0]!.id;
    await clickHole(page, 'tp5');
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.wiring()?.started)).toBe(true);
    await clickHole(page, 'a10');
    await expect.poll(async () => (await wires(page)).length).toBe(1);
    const [w] = await wires(page);
    expect(w!.from).toEqual({ type: 'hole', boardId: board, holeId: 'tp5' });
    expect(w!.to).toEqual({ type: 'hole', boardId: board, holeId: 'a10' });
    // The suggested colour for a Wire touching a + rail is red.
    expect(w!.colour).toBe('#d62828');

    await dragFromDrawer(page, 'led', 'c10', 'c11');
    await expect.poll(async () => (await circuitNow(page)).components).toHaveLength(1);
    const [led] = (await circuitNow(page)).components;
    const nets = await page.evaluate(
      ([b, id]) => ({
        anode: window.__sparkbench!.netOf(`pin:${id}:anode`),
        rail: window.__sparkbench!.netOf(`hole:${b}:tp40`),
      }),
      [board, led!.id] as const,
    );
    expect(nets.anode).toBe(nets.rail);
  });

  test('clicking the Bench between Holes adds bend points, and Escape cancels', async ({
    page,
  }) => {
    await open(page);
    await clickHole(page, 'a5');
    const a = await holeAt(page, 'c20');
    const b = await holeAt(page, 'd20');
    // Halfway between two rows, well away from any Hole.
    const c = await holeAt(page, 'c21');
    await page.mouse.click((a.x + c.x) / 2, (a.y + b.y) / 2);
    await clickHole(page, 'a30');
    await expect.poll(async () => (await wires(page)).length).toBe(1);
    const [w] = await wires(page);
    expect(w!.bendPoints).toHaveLength(1);
    // Bend points sit above the Board top (8.5 mm), so the Wire doesn't pass through it.
    expect(w!.bendPoints[0]!.y).toBeGreaterThan(8.5);

    await page.keyboard.press('Escape');
    await clickHole(page, 'a40');
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.wiring()?.started)).toBe(true);
    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => window.__sparkbench!.wiring())).toBeNull();
    expect(await wires(page)).toHaveLength(1);
  });

  test('a Wire cannot end where it started', async ({ page }) => {
    await open(page);
    await clickHole(page, 'a5');
    await clickHole(page, 'a5');
    expect(await wires(page)).toHaveLength(0);
    await expect(page.getByTestId('bench-status')).toContainText('That spot isn’t free');
  });

  test('recolouring a Wire is one undo step and does not change connectivity', async ({ page }) => {
    await open(page);
    await clickHole(page, 'tp5');
    await clickHole(page, 'a10');
    await expect.poll(async () => (await wires(page)).length).toBe(1);
    const nets = () =>
      page.evaluate(() => {
        const c = window.__sparkbench!.circuit();
        const b = c.boards[0]!.id;
        return window.__sparkbench!.netOf(`hole:${b}:a10`);
      });
    const netBefore = await nets();
    // The new Wire is selected; its colour is in the Properties panel.
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.selection().wire))
      .not.toBeNull();
    await page.getByRole('radio', { name: 'Blue (long dashes)' }).check();
    await expect.poll(async () => (await wires(page))[0]!.colour).toBe('#4433ee');
    expect(await nets()).toBe(netBefore);

    const undo = page.getByRole('button', { name: 'Undo recolour wire' });
    await expect(undo).toBeEnabled();
    await undo.click();
    await expect.poll(async () => (await wires(page))[0]!.colour).toBe('#d62828');
    expect(await wires(page)).toHaveLength(1);
    expect(await nets()).toBe(netBefore);
  });

  test('a Wire can be created keyboard-only', async ({ page }) => {
    await open(page);
    await tabTo(page, page.getByRole('button', { name: 'Add wire' }));
    await page.keyboard.press('Enter');
    await expect(page.locator('canvas.bench-canvas')).toBeFocused();
    await expect(page.getByTestId('bench-status')).toContainText('arrow keys move the cursor');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.wiring()?.started)).toBe(true);
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await wires(page)).length).toBe(1);
    const [w] = await wires(page);
    expect(w!.from.type).toBe('hole');
    expect(w!.to.type).toBe('hole');
    expect(w!.from).not.toEqual(w!.to);
  });

  test('keyboard wiring: Tab jumps to Component Pins and the Wire ends on the Pin', async ({
    page,
  }) => {
    await open(page);
    await page.getByTestId('parts-drawer').locator('button[data-definition="led"]').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await circuitNow(page)).components).toHaveLength(1);
    const [led] = (await circuitNow(page)).components;
    await page.getByRole('button', { name: 'Add wire' }).click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await wires(page)).length).toBe(1);
    expect((await wires(page))[0]!.to).toEqual({
      type: 'pin',
      componentId: led!.id,
      pinId: 'anode',
    });
  });

  test('Delete removes a selected Wire', async ({ page }) => {
    await open(page);
    await clickHole(page, 'a5');
    await clickHole(page, 'a9');
    await expect.poll(async () => (await wires(page)).length).toBe(1);
    await page.keyboard.press('Delete');
    await expect.poll(async () => (await wires(page)).length).toBe(0);
  });
});
