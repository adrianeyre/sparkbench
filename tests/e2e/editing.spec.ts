import { expect, test, type Page } from '@playwright/test';
import {
  circuitNow,
  componentAt,
  componentIn,
  holeAt,
  inHoles,
  openCircuit,
  tabTo,
  topView,
  waitForBench,
} from './helpers';

const selection = (page: Page) => page.evaluate(() => window.__sparkbench!.selection().components);

async function open(page: Page, components: unknown[]) {
  await page.goto('/');
  await waitForBench(page);
  await openCircuit(page, { components });
  await topView(page);
}

/** Drags a Component by its body by the distance between two Holes. */
async function dragComponent(page: Page, id: string, fromHole: string, toHole: string) {
  const start = await componentAt(page, id);
  const a = await holeAt(page, fromHole);
  const b = await holeAt(page, toHole);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + (b.x - a.x), start.y + (b.y - a.y), { steps: 10 });
  await page.mouse.up();
}

test.describe('select, move, rotate and delete (#26)', () => {
  test('moving an LED one Hole along changes the derived Nets accordingly', async ({ page }) => {
    await open(page, [componentIn('led', 'led', { anode: 'c10', cathode: 'c11' })]);
    const nets = () =>
      page.evaluate(() => {
        const h = window.__sparkbench!;
        return {
          anode: h.netOf('pin:led:anode'),
          cathode: h.netOf('pin:led:cathode'),
          col10: h.netOf('hole:bb:a10'),
          col11: h.netOf('hole:bb:a11'),
          col12: h.netOf('hole:bb:a12'),
        };
      });
    const before = await nets();
    expect(before.anode).toBe(before.col10);
    expect(before.cathode).toBe(before.col11);

    await dragComponent(page, 'led', 'c10', 'c11');
    await expect
      .poll(async () => (await circuitNow(page)).components[0]!.placement)
      .toEqual(inHoles('bb', { anode: 'c11', cathode: 'c12' }));
    const after = await nets();
    expect(after.anode).toBe(after.col11);
    expect(after.cathode).toBe(after.col12);
    expect(after.anode).not.toBe(after.col10);
    // One undo step puts it back.
    await page.keyboard.press('Control+z');
    await expect
      .poll(async () => (await circuitNow(page)).components[0]!.placement)
      .toEqual(inHoles('bb', { anode: 'c10', cathode: 'c11' }));
  });

  test('clicking selects; Escape and clicking empty space deselect', async ({ page }) => {
    await open(page, [componentIn('r1', 'resistor', { 1: 'c10', 2: 'c14' })]);
    const r1 = await componentAt(page, 'r1');
    await page.mouse.click(r1.x, r1.y);
    await expect.poll(() => selection(page)).toEqual(['r1']);
    await expect(page.getByTestId('bench-status')).toContainText('Selected: Resistor');
    await page.keyboard.press('Escape');
    await expect.poll(() => selection(page)).toEqual([]);
    await page.mouse.click(r1.x, r1.y);
    await expect.poll(() => selection(page)).toEqual(['r1']);
    const empty = await holeAt(page, 'h40');
    await page.mouse.click(empty.x, empty.y);
    await expect.poll(() => selection(page)).toEqual([]);
  });

  test('rotation is refused with a shake when the target Holes are occupied', async ({ page }) => {
    await open(page, [
      componentIn('r1', 'resistor', { 1: 'a10', 2: 'a14' }),
      componentIn('r2', 'resistor', { 1: 'e10', 2: 'e14' }),
    ]);
    const before = await circuitNow(page);
    const r1 = await componentAt(page, 'r1');
    await page.mouse.click(r1.x, r1.y);
    await page.keyboard.press('r');
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.lastRefusal()))
      .toEqual({ componentIds: ['r1'], style: 'shake', count: 1 });
    await expect(page.getByTestId('refused')).toBeVisible();
    expect(await circuitNow(page)).toEqual(before);
  });

  test('under reduced motion, a refused rotation is a static highlight instead', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, [
      componentIn('r1', 'resistor', { 1: 'a10', 2: 'a14' }),
      componentIn('r2', 'resistor', { 1: 'e10', 2: 'e14' }),
    ]);
    const before = await circuitNow(page);
    const r1 = await componentAt(page, 'r1');
    await page.mouse.click(r1.x, r1.y);
    await page.getByRole('button', { name: 'Rotate' }).click();
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.lastRefusal()?.style))
      .toBe('highlight');
    expect(await circuitNow(page)).toEqual(before);
  });

  test('select, move, rotate and delete all work keyboard-only', async ({ page }) => {
    await open(page, [
      componentIn('r1', 'resistor', { 1: 'c10', 2: 'c14' }),
      componentIn('led', 'led', { anode: 'c30', cathode: 'c31' }),
    ]);
    await page.keyboard.press('Escape');
    await tabTo(page, page.locator('canvas.bench-canvas'), 250);
    const placementOf = async (id: string) =>
      (await circuitNow(page)).components.find((c) => c.id === id);

    // Tab selects the first Component, then the next.
    await page.keyboard.press('Tab');
    await expect.poll(() => selection(page)).toEqual(['r1']);
    await page.keyboard.press('Tab');
    await expect.poll(() => selection(page)).toEqual(['led']);
    await page.keyboard.press('Shift+Tab');
    await expect.poll(() => selection(page)).toEqual(['r1']);

    // Arrow keys move it Hole by Hole.
    await page.keyboard.press('ArrowRight');
    await expect
      .poll(async () => (await placementOf('r1'))?.placement)
      .toEqual(inHoles('bb', { 1: 'c11', 2: 'c15' }));
    await page.keyboard.press('ArrowUp');
    await expect
      .poll(async () => (await placementOf('r1'))?.placement)
      .toEqual(inHoles('bb', { 1: 'd11', 2: 'd15' }));

    // R rotates it a quarter turn in place, about its first Pin (across the centre channel).
    await page.keyboard.press('r');
    await expect.poll(async () => (await placementOf('r1'))?.rotation).toBe(90);
    await expect
      .poll(async () => (await placementOf('r1'))?.placement)
      .toEqual(inHoles('bb', { 1: 'd11', 2: 'f11' }));

    // Delete removes it.
    await page.keyboard.press('Delete');
    await expect
      .poll(async () => (await circuitNow(page)).components.map((c) => c.id))
      .toEqual(['led']);
    await expect(page.getByRole('button', { name: /^Undo delete/ })).toBeEnabled();
  });
});

test.describe('multi-select and duplicate (#27)', () => {
  const three = [
    componentIn('r1', 'resistor', { 1: 'c10', 2: 'c14' }),
    componentIn('r2', 'resistor', { 1: 'c20', 2: 'c24' }),
    componentIn('led', 'led', { anode: 'c30', cathode: 'c31' }),
  ];

  test('Shift+click toggles selection membership', async ({ page }) => {
    await open(page, three);
    const r1 = await componentAt(page, 'r1');
    const r2 = await componentAt(page, 'r2');
    await page.mouse.click(r1.x, r1.y);
    await expect.poll(() => selection(page)).toEqual(['r1']);
    await page.keyboard.down('Shift');
    await page.mouse.click(r2.x, r2.y);
    await expect.poll(() => selection(page)).toEqual(['r1', 'r2']);
    await page.mouse.click(r1.x, r1.y);
    await expect.poll(() => selection(page)).toEqual(['r2']);
    await page.keyboard.up('Shift');
    await expect(page.getByTestId('bench-status')).toContainText('Selected: Resistor');
  });

  test('box-select followed by Delete removes all selected Components in one undo step', async ({
    page,
  }) => {
    await open(page, three);
    const a = await holeAt(page, 'e7');
    const b = await holeAt(page, 'a34');
    await page.keyboard.down('Shift');
    await page.mouse.move(a.x, a.y - 30);
    await page.mouse.down();
    await page.mouse.move(b.x, b.y + 30, { steps: 10 });
    await page.mouse.up();
    await page.keyboard.up('Shift');
    await expect.poll(() => selection(page)).toEqual(['r1', 'r2', 'led']);
    await expect(page.getByTestId('bench-status')).toContainText('3 components selected');

    const before = await circuitNow(page);
    await page.keyboard.press('Delete');
    await expect.poll(async () => (await circuitNow(page)).components).toEqual([]);
    const undo = page.getByRole('button', { name: 'Undo delete 3 components' });
    await expect(undo).toBeEnabled();
    await undo.click();
    await expect.poll(() => circuitNow(page)).toEqual(before);
  });

  test('a moved multi-selection is one undo step', async ({ page }) => {
    await open(page, three);
    const r1 = await componentAt(page, 'r1');
    const r2 = await componentAt(page, 'r2');
    await page.mouse.click(r1.x, r1.y);
    await page.keyboard.down('Shift');
    await page.mouse.click(r2.x, r2.y);
    await page.keyboard.up('Shift');
    await dragComponent(page, 'r2', 'c20', 'd20');
    await expect
      .poll(async () => (await circuitNow(page)).components.map((c) => c.placement))
      .toEqual([
        inHoles('bb', { 1: 'd10', 2: 'd14' }),
        inHoles('bb', { 1: 'd20', 2: 'd24' }),
        inHoles('bb', { anode: 'c30', cathode: 'c31' }),
      ]);
    await page.keyboard.press('Control+z');
    await expect
      .poll(async () => (await circuitNow(page)).components.map((c) => c.placement))
      .toEqual(three.map((c) => c.placement));
  });

  test('Ctrl+D duplicates the selection as a pending placement; Enter places it', async ({
    page,
  }) => {
    await open(page, three.slice(0, 1));
    const r1 = await componentAt(page, 'r1');
    await page.mouse.click(r1.x, r1.y);
    await page.keyboard.press('Control+d');
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.duplicating())).toBe(true);
    await expect(page.getByTestId('bench-status')).toContainText('Placing a copy');
    // It starts one row along (d); one more step puts it in row e.
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await circuitNow(page)).components).toHaveLength(2);
    const [, copy] = (await circuitNow(page)).components;
    expect(copy!.id).not.toBe('r1');
    expect(copy!.definitionId).toBe('resistor');
    expect(copy!.placement).toEqual(inHoles('bb', { 1: 'e10', 2: 'e14' }));
    await expect.poll(() => selection(page)).toEqual([copy!.id]);
  });
});

test.describe('the Select tool', () => {
  test('stops a Component waiting to be placed, and a click on a placed one selects it', async ({
    page,
  }) => {
    await open(page, [componentIn('r1', 'resistor', { 1: 'c10', 2: 'c14' })]);
    // A tap on a drawer entry leaves the Component waiting for a tap on the Bench.
    const entry = page.getByTestId('parts-drawer').locator('button[data-definition="led"]');
    await entry.scrollIntoViewIfNeeded();
    await entry.click();
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.placement()?.tap)).toBe(true);

    const tool = page.getByTestId('select-tool');
    await tool.click();
    await expect(tool).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => window.__sparkbench!.placement())).toBeNull();

    const at = await componentAt(page, 'r1');
    await page.mouse.click(at.x, at.y);
    await expect.poll(() => selection(page)).toEqual(['r1']);
    expect((await circuitNow(page)).components).toHaveLength(1);

    // With it on, a Component picked in the drawer still waits, but a click on a placed one
    // selects that one instead of putting the new one there.
    await page.mouse.click(at.x + 200, at.y + 200);
    await entry.click();
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.placement()?.tap)).toBe(true);
    await page.mouse.click(at.x, at.y);
    await expect.poll(() => selection(page)).toEqual(['r1']);
    expect(await page.evaluate(() => window.__sparkbench!.placement())).toBeNull();
    expect((await circuitNow(page)).components).toHaveLength(1);
  });

  test("with it on, a click on a free Hole doesn't start a Wire; pressed again, it does", async ({
    page,
  }) => {
    await open(page, []);
    const tool = page.getByTestId('select-tool');
    await tool.click();
    await expect(tool).toHaveAttribute('aria-pressed', 'true');
    const hole = await holeAt(page, 'a20');
    await page.mouse.click(hole.x, hole.y);
    expect(await page.evaluate(() => window.__sparkbench!.wiring())).toBeNull();

    await tool.click();
    await expect(tool).toHaveAttribute('aria-pressed', 'false');
    await page.mouse.click(hole.x, hole.y);
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.wiring()?.started)).toBe(true);
  });

  test('dragging a placed Component still moves it, and the tool stays on', async ({ page }) => {
    await open(page, [componentIn('r1', 'resistor', { 1: 'c10', 2: 'c14' })]);
    const tool = page.getByTestId('select-tool');
    await tool.click();
    // Dragging a Component on the Bench works as usual.
    await dragComponent(page, 'r1', 'c10', 'c20');
    await expect
      .poll(async () => (await circuitNow(page)).components[0]?.placement)
      .toMatchObject({
        pins: { 1: { holeId: 'c20' } },
      });
    await expect(tool).toHaveAttribute('aria-pressed', 'true');
  });
});
