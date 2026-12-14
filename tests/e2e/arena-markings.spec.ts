import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import type { ArenaDescription, ArenaMarking, ArenaVec3 } from '../../src/model';
import { openRobotTemplate, showArena } from './arena-helpers';
import { openWithHooks } from './circuits';
import { circuitNow, tabTo } from './helpers';

/**
 * Floor markings (#236): tape lines and patches added to the Arena with the
 * keyboard alone, or painted freehand with the pointer; every edit, and every
 * painted stroke, one command Undo reverses.
 */
test.use({ viewport: { width: 1280, height: 860 } });
test.setTimeout(90_000);

const EMPTY: ArenaDescription = {
  floor: { grip: 'wood', size: { x: 2, z: 2 } },
  obstacles: [],
  start: { x: 0, z: 0, heading: 0 },
};

/** The Circuit's arena; a Circuit that never had one is in the empty arena. */
async function arenaNow(page: Page): Promise<ArenaDescription> {
  return (await circuitNow(page)).arena ?? EMPTY;
}

async function markingsNow(page: Page): Promise<readonly ArenaMarking[]> {
  return (await arenaNow(page)).markings ?? [];
}

async function screenPoint(page: Page, p: ArenaVec3) {
  const point = await page.evaluate((q) => window.__sparkbenchArena!.screenPoint(q), p);
  expect(point).not.toBeNull();
  return point!;
}

async function openArena(page: Page): Promise<void> {
  await openWithHooks(page);
  await openRobotTemplate(page);
  await showArena(page);
}

test.describe('Floor markings (#236)', () => {
  test('[e2e] a straight line can be added, moved and removed with the keyboard alone', async ({
    page,
  }) => {
    await openArena(page);
    await tabTo(page, page.getByTestId('arena-add-straight'));
    await page.keyboard.press('Enter');
    const [line] = await markingsNow(page);
    expect(line?.kind).toBe('straight');
    expect(line?.colour).toBe('black');
    const item = page.locator('[data-testid="arena-marking-item"][data-marking="straight-1"]');
    await expect(item).toHaveText('Black straight line 1');
    await expect(item).toHaveAttribute('aria-pressed', 'true');

    // On the Arena itself: the arrows move it 5 cm and the status says so in words.
    const canvas = page.getByTestId('arena-canvas');
    await tabTo(page, canvas, 150, 'Shift+Tab');
    await page.keyboard.press('ArrowRight');
    const [moved] = await markingsNow(page);
    if (line?.kind !== 'straight' || moved?.kind !== 'straight') throw new Error('not a line');
    expect(moved.from.x).toBeCloseTo(line.from.x + 0.05, 3);
    expect(moved.to.x).toBeCloseTo(line.to.x + 0.05, 3);
    const status = page.getByTestId('arena-edit-status');
    await expect(status).toContainText('Black straight line 1');

    await page.keyboard.press('Delete');
    expect((await arenaNow(page)).markings).toBeUndefined();
    await expect(status).toHaveText('Black straight line 1 removed');
  });

  test('[e2e] a freehand line is painted by dragging, or by clicking points', async ({ page }) => {
    await openArena(page);
    const paint = page.getByTestId('arena-paint');
    await paint.click();
    await expect(paint).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('arena-tape-white').check();

    // One drag, one line, one command.
    const from = await screenPoint(page, { x: -0.4, y: 0, z: -0.4 });
    const to = await screenPoint(page, { x: 0.4, y: 0, z: -0.4 });
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 20 });
    await page.mouse.up();
    const [stroke] = await markingsNow(page);
    if (stroke?.kind !== 'freehand') throw new Error('no freehand line');
    expect(stroke.id).toBe('freehand-1');
    expect(stroke.colour).toBe('white');
    expect(stroke.points.length).toBeGreaterThanOrEqual(2);
    for (const p of stroke.points) expect(Math.abs(p.z + 0.4)).toBeLessThan(0.03);
    expect(stroke.points[0]!.x).toBeLessThan(-0.3);
    expect(stroke.points.at(-1)!.x).toBeGreaterThan(0.3);

    // Clicked points, then Finish line.
    for (const p of [
      { x: -0.4, y: 0, z: 0.5 },
      { x: 0, y: 0, z: 0.6 },
      { x: 0.4, y: 0, z: 0.5 },
    ]) {
      const at = await screenPoint(page, p);
      await page.mouse.click(at.x, at.y);
    }
    const finish = page.getByTestId('arena-paint-finish');
    await expect(finish).toHaveText('Finish line (3 points)');
    await finish.click();
    const markings = await markingsNow(page);
    expect(markings.map((mk) => mk.id)).toEqual(['freehand-1', 'freehand-2']);
    const clicked = markings[1]!;
    if (clicked.kind !== 'freehand') throw new Error('no freehand line');
    expect(clicked.points).toHaveLength(3);

    // Escape stops drawing.
    await page.getByTestId('arena-canvas').focus();
    await page.keyboard.press('Escape');
    await expect(paint).toHaveAttribute('aria-pressed', 'false');
  });

  test('[e2e] Undo and Redo step through each marking edit', async ({ page }) => {
    await openArena(page);
    const states: ArenaDescription[] = [await arenaNow(page)];
    const record = async () => {
      const next = await arenaNow(page);
      expect(next).not.toEqual(states.at(-1));
      states.push(next);
    };
    await page.getByTestId('arena-add-arc').click();
    await record();
    await page.getByTestId('arena-floor-dark').check();
    await record();
    await page.getByTestId('arena-add-patch').click();
    await record();
    await page.getByTestId('arena-paint').click();
    const from = await screenPoint(page, { x: -0.5, y: 0, z: 0.6 });
    const to = await screenPoint(page, { x: 0.2, y: 0, z: 0.7 });
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 12 });
    await page.mouse.up();
    await record();

    const undo = page.getByRole('button', { name: /^Undo/ });
    for (let i = states.length - 2; i >= 0; i--) {
      await undo.click();
      await expect.poll(() => arenaNow(page)).toEqual(states[i]);
    }
    await page.keyboard.press('ControlOrMeta+Shift+Z');
    await expect.poll(() => arenaNow(page)).toEqual(states[1]);
  });

  test('[e2e] the Floor markings controls pass the accessibility checks', async ({ page }) => {
    await openArena(page);
    await page.getByTestId('arena-add-arc').click();
    await page.getByTestId('arena-paint').click();
    await expect(page.getByTestId('arena-marking-fields')).toBeVisible();
    const results = await new AxeBuilder({ page })
      .include('[data-testid="arena-markings"]')
      .include('[data-testid="arena-marking-fields"]')
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});
