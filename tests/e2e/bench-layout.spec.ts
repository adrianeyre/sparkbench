import { expect, test, type Page } from '@playwright/test';
import {
  circuitNow,
  componentIn,
  hole,
  holeAt,
  openCircuit,
  pin,
  topView,
  waitForBench,
  SOFTWARE_WEBGPU,
  softwareWebGPU,
  wire,
} from './helpers';

/**
 * Drags a Wire end from one Hole to another. Each position is read just before it is
 * used: the Bench can still be resizing (a status line clearing above it).
 */
async function dragWireEnd(page: Page, fromHole: string, toHole: string) {
  const from = await holeAt(page, fromHole);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 8, from.y + 8, { steps: 3 });
  const to = await holeAt(page, toHole);
  await page.mouse.move(to.x, to.y, { steps: 6 });
  await page.mouse.up();
}

const widthOf = (page: Page, selector: string) =>
  page.locator(selector).evaluate((e) => e.getBoundingClientRect().width);

/** Drags a side-menu resize handle sideways by `dx` CSS pixels. */
async function dragHandle(page: Page, side: 'drawer' | 'panel', dx: number) {
  const box = (await page.getByTestId(`resize-${side}`).boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y, { steps: 6 });
  await page.mouse.up();
}

test.describe('side menus', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await waitForBench(page);
  });

  test('the Parts drawer and Properties panel resize with the mouse, never below their default width', async ({
    page,
  }) => {
    const drawer = await widthOf(page, '#region-drawer');
    const panel = await widthOf(page, '#region-panel');

    await dragHandle(page, 'drawer', 120);
    await expect.poll(() => widthOf(page, '#region-drawer')).toBeCloseTo(drawer + 120, 0);
    // The panel is on the right: dragging left widens it.
    await dragHandle(page, 'panel', -100);
    await expect.poll(() => widthOf(page, '#region-panel')).toBeCloseTo(panel + 100, 0);

    // Dragging far past the default stops at the default.
    await dragHandle(page, 'drawer', -600);
    await dragHandle(page, 'panel', 600);
    await expect.poll(() => widthOf(page, '#region-drawer')).toBeCloseTo(drawer, 0);
    await expect.poll(() => widthOf(page, '#region-panel')).toBeCloseTo(panel, 0);
  });

  test('the resize handles work from the keyboard and the width is remembered', async ({
    page,
  }) => {
    const panel = await widthOf(page, '#region-panel');
    const handle = page.getByTestId('resize-panel');
    await expect(handle).toHaveAttribute('role', 'separator');
    await expect(handle).toHaveAccessibleName('Resize the Properties panel');
    await handle.focus();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    const wider = await widthOf(page, '#region-panel');
    expect(wider).toBeGreaterThan(panel);
    await page.reload();
    await waitForBench(page);
    await expect.poll(() => widthOf(page, '#region-panel')).toBeCloseTo(wider, 0);
    await page.getByTestId('resize-panel').focus();
    await page.keyboard.press('Home');
    await expect.poll(() => widthOf(page, '#region-panel')).toBeCloseTo(panel, 0);
  });

  test('the Properties panel can be minimised and shown again', async ({ page }) => {
    const toggle = page.getByTestId('panel-collapse');
    await expect(toggle).toHaveAccessibleName('Hide properties');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toHaveAccessibleName('Show properties');
    await expect(page.locator('#panel-content')).toBeHidden();
    expect(await widthOf(page, '#region-panel')).toBeLessThan(80);
    // No handle to resize a minimised panel.
    await expect(page.getByTestId('resize-panel')).toHaveCount(0);

    await toggle.click();
    await expect(page.locator('#panel-content')).toBeVisible();
    await expect(page.getByTestId('resize-panel')).toBeVisible();
  });
});

test('the Parts drawer shows a picture of each Board', async ({ page }) => {
  // Board pictures are drawn after every part's: a couple of minutes in software (CI).
  test.setTimeout(210_000);
  await page.goto('/');
  await waitForBench(page);
  test.skip(await softwareWebGPU(page), SOFTWARE_WEBGPU);
  for (const board of ['breadboard', 'perfboard'])
    await expect(
      page.getByTestId('parts-drawer').locator(`button[data-board="${board}"] img.thumb`),
    ).toHaveAttribute('src', /^data:image\/png/, { timeout: 180_000 });
});

test.describe('Run check column', () => {
  test('"Before you run" sits beside the Bench, as wide as its cards and the full height of the Bench', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await waitForBench(page);
    await openCircuit(page, {
      components: [componentIn('led', 'led', { anode: 'c10', cathode: 'c11' })],
    });
    const benchBefore = (await page.getByTestId('bench').boundingBox())!;
    await page.getByTestId('run-toggle').click();
    const check = page.getByTestId('connection-check');
    await expect(check).toBeVisible();

    const column = (await page
      .locator('.run:has([data-testid="connection-check"])')
      .boundingBox())!;
    const bench = (await page.getByTestId('bench').boundingBox())!;
    // Beside the Bench, not above it: the Bench keeps its full height.
    expect(bench.height).toBeCloseTo(benchBefore.height, 0);
    expect(column.x + column.width).toBeLessThanOrEqual(bench.x + 1);
    expect(column.height).toBeCloseTo(bench.height, 0);
    // About the width of the cards (28rem), not the whole Bench.
    expect(column.width).toBeLessThan(500);

    // Once read, Hide gives the Bench its full width back; the Run carries on.
    await page.getByTestId('check-hide').click();
    await expect(check).toHaveCount(0);
    await expect(page.getByTestId('run-state')).toHaveText(/Running/);
    await expect
      .poll(async () => (await page.getByTestId('bench').boundingBox())!.width)
      .toBeGreaterThan(bench.width + 300);
  });
});

test.describe('removing and moving on the Bench', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    await openCircuit(page, {
      components: [
        componentIn('r1', 'resistor', { 1: 'a5', 2: 'a10' }, { resistance: 220 }),
        componentIn('led', 'led', { anode: 'b20', cathode: 'b21' }, { colour: 'red' }),
      ],
      wires: [{ ...wire(hole('c10'), hole('c20')), id: 'w1' }],
    });
    await topView(page);
  });

  test('the Components list removes with a bin button', async ({ page }) => {
    const bin = page.getByRole('button', { name: 'Remove LED' });
    await expect(bin).toHaveAttribute('data-tooltip', 'Remove LED');
    await expect(bin.locator('svg')).toBeVisible();
    await expect(bin).toHaveText('');
    await bin.click();
    expect((await circuitNow(page)).components.map((c) => c.id)).toEqual(['r1']);
  });

  test('Components are selected with an icon button', async ({ page }) => {
    const select = page.getByRole('button', { name: 'Select LED' });
    await expect(select).toHaveAttribute('data-tooltip', 'Select LED');
    await expect(select).toHaveText('');
    await select.click();
    await expect(select).toHaveAttribute('aria-pressed', 'true');
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.selection().components))
      .toEqual(['led']);
  });

  test('a Board is removed, with everything on it, by its bin button; Undo brings it back', async ({
    page,
  }) => {
    const bin = page.getByRole('button', { name: 'Remove Breadboard' });
    await expect(bin).toHaveAttribute('data-tooltip', 'Remove Breadboard');
    await bin.click();
    const after = await circuitNow(page);
    expect(after.boards).toEqual([]);
    expect(after.components).toEqual([]);
    expect(after.wires).toEqual([]);
    await page.getByRole('button', { name: /^Undo/ }).click();
    await expect.poll(async () => (await circuitNow(page)).components).toHaveLength(2);
  });

  test('Delete removes a Component chosen in the Components list', async ({ page }) => {
    await page.getByRole('button', { name: 'Select LED' }).click();
    await page.keyboard.press('Delete');
    await expect
      .poll(async () => (await circuitNow(page)).components.map((c) => c.id))
      .toEqual(['r1']);
  });

  test('Delete in a text field does not remove the selection', async ({ page }) => {
    await page.getByRole('button', { name: 'Select LED' }).click();
    await page.getByLabel('Search Components').fill('led');
    await page.keyboard.press('Backspace');
    expect((await circuitNow(page)).components).toHaveLength(2);
  });

  test('each Wire is listed with a bin button that removes it', async ({ page }) => {
    await expect(page.getByTestId('wires')).toContainText('Wire 1: c10 to c20');
    await page.getByRole('button', { name: 'Remove Wire 1' }).click();
    expect((await circuitNow(page)).wires).toEqual([]);
  });

  test('dragging a Wire end moves it to another Hole, and Undo puts it back', async ({ page }) => {
    await dragWireEnd(page, 'c20', 'e40');
    await expect.poll(async () => (await circuitNow(page)).wires[0]!.to).toEqual(hole('e40'));
    expect((await circuitNow(page)).wires[0]!.from).toEqual(hole('c10'));

    await page.getByRole('button', { name: 'Undo' }).click();
    await expect.poll(async () => (await circuitNow(page)).wires[0]!.to).toEqual(hole('c20'));
  });

  test("a Wire end dropped on the Wire's other end goes back where it was", async ({ page }) => {
    await dragWireEnd(page, 'c20', 'c10');
    await page.waitForTimeout(200);
    expect((await circuitNow(page)).wires[0]!.to).toEqual(hole('c20'));
  });

  test('a Wire end can move onto a Component Pin', async ({ page }) => {
    await dragWireEnd(page, 'c20', 'b21');
    await expect
      .poll(async () => (await circuitNow(page)).wires[0]!.to)
      .toEqual(pin('led', 'cathode'));
  });
});

/** How a Pin sits in a Hole, as the save format records it. */
const seat = (holeId: string) => ({ type: 'hole', holeId });

test.describe("moving a Component's Pin to another Hole", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    await openCircuit(page, {
      components: [
        componentIn('bat', 'battery', { positive: 'e20', negative: 'd20' }, { voltage: 9 }),
        componentIn('r1', 'resistor', { 1: 'a5', 2: 'a10' }, { resistance: 220 }),
      ],
    });
    await topView(page);
  });

  const placementOf = async (page: Page, id: string) =>
    (await circuitNow(page)).components.find((c) => c.id === id)!.placement;

  test("dragging the end of a battery's lead moves it to another Hole; the body stays", async ({
    page,
  }) => {
    const bodyAt = () =>
      // The 9 V battery's label sleeve covers its case, so it is what the eye (and a ray) meets.
      page.evaluate(() => window.__sparkbench!.partClientPosition('bat', 'label'));
    const body = await bodyAt();
    expect(body).not.toBeNull();
    await dragWireEnd(page, 'e20', 'b28');
    await expect
      .poll(() => placementOf(page, 'bat'))
      .toEqual({
        type: 'board',
        boardId: 'bb',
        pins: { positive: seat('b28'), negative: seat('d20') },
        anchor: 'e20',
      });
    expect(await bodyAt()).toEqual(body);
    await expect(page.getByRole('button', { name: /^Undo/ })).toHaveAccessibleName(
      "Undo move Battery's Positive (+) pin",
    );
    await page.getByRole('button', { name: /^Undo/ }).click();
    await expect
      .poll(async () => ((await placementOf(page, 'bat')) as { anchor?: string }).anchor)
      .toBeUndefined();
  });

  test('a lead end dropped on a taken Hole stays where it was', async ({ page }) => {
    await dragWireEnd(page, 'e20', 'a10');
    await page.waitForTimeout(200);
    expect(await placementOf(page, 'bat')).toEqual(
      expect.objectContaining({ pins: { positive: seat('e20'), negative: seat('d20') } }),
    );
  });

  test('from the keyboard: P focuses a Pin, M picks it up, arrows move it and Enter puts it there', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Select Resistor' }).click();
    await page.locator('canvas.bench-canvas').focus();
    await page.keyboard.press('p');
    await page.keyboard.press('m');
    await expect(page.getByTestId('bench-status')).toContainText(
      'Moving the Lead 1 pin of Resistor',
    );
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Enter');
    await expect
      .poll(async () => {
        const p = await placementOf(page, 'r1');
        return p.type === 'board' ? p.pins['1'] : null;
      })
      .toEqual(seat('a3'));
  });

  test('Esc while moving a Pin from the keyboard leaves it where it was', async ({ page }) => {
    await page.getByRole('button', { name: 'Select Resistor' }).click();
    await page.locator('canvas.bench-canvas').focus();
    await page.keyboard.press('p');
    await page.keyboard.press('m');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Escape');
    expect(await placementOf(page, 'r1')).toEqual(
      componentIn('r1', 'resistor', { 1: 'a5', 2: 'a10' }).placement,
    );
  });
});

test.describe('dragging a Component', () => {
  test('the dragged Component is drawn whole, not left behind in the batched copies', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForBench(page);
    await openCircuit(page, {
      components: [
        componentIn('r1', 'resistor', { 1: 'a5', 2: 'a10' }, { resistance: 220 }),
        componentIn('r2', 'resistor', { 1: 'c5', 2: 'c10' }, { resistance: 220 }),
      ],
    });
    await topView(page);
    // Let the Bench settle so its meshes are drawn as batches.
    await expect
      .poll(async () => (await page.evaluate(() => window.__sparkbench!.renderStats())).batches)
      .toBeGreaterThan(0);
    const start = (await page.evaluate(() => window.__sparkbench!.componentClientPosition('r1')))!;
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(start.x + 30, start.y - 20, { steps: 6 });
    // Mid-drag, the real meshes are drawn (no batches), so the whole Component follows.
    expect((await page.evaluate(() => window.__sparkbench!.renderStats())).batches).toBe(0);
    await page.mouse.up();
  });
});

test.describe('tooltips on icon buttons', () => {
  test('show on hover (disabled buttons too) and keyboard focus, and Escape hides them', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForBench(page);
    const tooltip = page.getByTestId('tooltip');
    const rotate = page.getByRole('button', { name: 'Rotate' });
    await expect(rotate).toBeDisabled();
    await rotate.hover();
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toHaveText('Rotate');
    await page.mouse.move(5, 5);
    await expect(tooltip).toBeHidden();

    await page.getByRole('button', { name: 'Saves' }).focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toHaveText('Saves');
    await page.keyboard.press('Escape');
    await expect(tooltip).toBeHidden();
  });
});
