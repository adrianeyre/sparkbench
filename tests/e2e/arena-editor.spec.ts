import { expect, test, type Page } from '@playwright/test';
import type { ArenaDescription, ArenaVec3 } from '../../src/model';
import type { ArenaHandle } from '../../src/model/arena-edit';
import { drawnRobot, openRobotTemplate, showArena, waitUntilDriving } from './arena-helpers';
import { openWithHooks, pressRun, runState } from './circuits';
import { circuitNow, tabTo } from './helpers';

/**
 * The arena editor (#210): obstacles placed, moved, resized and turned with
 * the mouse or the keyboard alone, every edit a command Undo reverses, and
 * presets that set where the robot starts.
 */
test.use({ viewport: { width: 1280, height: 860 } });
test.setTimeout(90_000);

const EMPTY: ArenaDescription = {
  floor: { grip: 'wood', size: { x: 2, z: 2 } },
  obstacles: [],
  start: { x: 0, z: 0, heading: 0 },
};

async function arenaNow(page: Page): Promise<ArenaDescription> {
  return (await circuitNow(page)).arena ?? EMPTY;
}

async function onlyObstacle(page: Page) {
  const arena = await arenaNow(page);
  expect(arena.obstacles).toHaveLength(1);
  return arena.obstacles[0]!;
}

async function screenPoint(page: Page, p: ArenaVec3) {
  const point = await page.evaluate((q) => window.__sparkbenchArena!.screenPoint(q), p);
  expect(point).not.toBeNull();
  return point!;
}

async function handlePoint(page: Page, id: string, handle: ArenaHandle) {
  const point = await page.evaluate(([i, h]) => window.__sparkbenchArena!.handlePoint(i, h), [
    id,
    handle,
  ] as const);
  expect(point).not.toBeNull();
  return point!;
}

/** Presses at `from`, then drags to `to` in a few steps and lets go. */
async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 4 });
  await page.mouse.move(to.x, to.y, { steps: 4 });
  await page.mouse.up();
}

async function openArena(page: Page): Promise<void> {
  await openWithHooks(page);
  await openRobotTemplate(page);
  await showArena(page);
}

test.describe('Arena editor (#210)', () => {
  test('[e2e] an obstacle can be placed, moved, resized and turned with the mouse', async ({
    page,
  }) => {
    await openArena(page);
    await page.getByTestId('arena-add-box').click();
    const placed = await onlyObstacle(page);
    expect(placed.kind).toBe('box');
    await expect(
      page.locator(`[data-testid="arena-item"][data-obstacle="${placed.id}"]`),
    ).toHaveAttribute('aria-pressed', 'true');

    // Move: grab the top of the box (off its middle, clear of the height handle)
    // and drag it 40 cm to the right.
    const { x, z } = placed.position;
    const grip = { x: x - placed.size.x / 4, y: placed.size.y, z: z + placed.size.z / 4 };
    const top = await screenPoint(page, grip);
    const along = await screenPoint(page, { ...grip, x: grip.x + 0.4 });
    await drag(page, top, along);
    const moved = await onlyObstacle(page);
    expect(moved.position.x - x).toBeGreaterThan(0.25);
    expect(Math.abs(moved.position.z - z)).toBeLessThan(0.1);

    // Resize: the length handle out to 35 cm from the middle makes it 70 cm long.
    const m = moved.position;
    await drag(
      page,
      await handlePoint(page, moved.id, 'length'),
      await screenPoint(page, { x: m.x + 0.35, y: 0, z: m.z }),
    );
    expect((await onlyObstacle(page)).size.x).toBeCloseTo(0.7, 1);
    await drag(
      page,
      await handlePoint(page, moved.id, 'width'),
      await screenPoint(page, { x: m.x, y: 0, z: m.z + 0.25 }),
    );
    expect((await onlyObstacle(page)).size.z).toBeCloseTo(0.5, 1);
    // The height handle: up the screen is taller.
    const before = (await onlyObstacle(page)).size.y;
    const heightHandle = await handlePoint(page, moved.id, 'height');
    await drag(page, heightHandle, { x: heightHandle.x, y: heightHandle.y - 60 });
    expect((await onlyObstacle(page)).size.y).toBeGreaterThan(before + 0.02);

    // Rotate: the turn handle dragged round to the left faces the box left (90°).
    await drag(
      page,
      await handlePoint(page, moved.id, 'rotate'),
      await screenPoint(page, { x: m.x - 0.5, y: 0, z: m.z }),
    );
    expect((await onlyObstacle(page)).rotation).toBe(90);
  });

  test('[e2e] an obstacle can be placed, moved, resized and turned with the keyboard alone', async ({
    page,
  }) => {
    await openArena(page);
    const add = page.getByTestId('arena-add-box');
    await tabTo(page, add);
    await page.keyboard.press('Enter');
    const placed = await onlyObstacle(page);

    // On the Arena itself: arrows move, R turns, Page Up makes it taller.
    const canvas = page.getByTestId('arena-canvas');
    await tabTo(page, canvas, 150, 'Shift+Tab');
    const status = page.getByTestId('arena-edit-status');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Shift+ArrowUp');
    let now = await onlyObstacle(page);
    expect(now.position.x).toBeCloseTo(placed.position.x + 0.05, 3);
    expect(now.position.z).toBeCloseTo(placed.position.z - 0.25, 3);
    await expect(status).toContainText('Box 1');
    await page.keyboard.press('r');
    expect((await onlyObstacle(page)).rotation).toBe(15);
    await page.keyboard.press('PageUp');
    now = await onlyObstacle(page);
    expect(now.size.y).toBeCloseTo(placed.size.y + 0.05, 3);
    await expect(status).toContainText('turned 15°');

    // Length and width in the editor's fields, in centimetres.
    const length = page.getByTestId('arena-field-length');
    await tabTo(page, length);
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.type('60');
    await page.keyboard.press('Tab');
    expect((await onlyObstacle(page)).size.x).toBeCloseTo(0.6, 3);
    await expect(page.getByTestId('arena-field-width')).toBeFocused();
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.type('45');
    await page.keyboard.press('Tab');
    expect((await onlyObstacle(page)).size.z).toBeCloseTo(0.45, 3);

    // Delete on the Arena removes it.
    await tabTo(page, canvas, 150, 'Shift+Tab');
    await page.keyboard.press('Delete');
    expect((await arenaNow(page)).obstacles).toHaveLength(0);
    await expect(status).toHaveText('Box 1 removed');
  });

  test('[e2e] Undo reverses each edit', async ({ page }) => {
    await openArena(page);
    const states: ArenaDescription[] = [await arenaNow(page)];
    const record = async () => {
      const next = await arenaNow(page);
      expect(next).not.toEqual(states.at(-1));
      states.push(next);
    };
    await page.getByTestId('arena-add-cylinder').click();
    await record();
    const canvas = page.getByTestId('arena-canvas');
    await canvas.focus();
    for (const key of ['ArrowLeft', 'r', 'PageDown']) {
      await page.keyboard.press(key);
      await record();
    }
    await page.getByTestId('arena-grip-carpet').check();
    await record();
    await page.getByTestId('arena-item-start').click();
    await canvas.focus();
    await page.keyboard.press('ArrowDown');
    await record();
    await page.getByTestId('arena-preset-maze').click();
    await record();

    const undo = page.getByRole('button', { name: /^Undo/ });
    await expect(undo).toHaveAccessibleName('Undo edit the arena');
    for (let i = states.length - 2; i >= 0; i--) {
      await undo.click();
      await expect.poll(() => arenaNow(page)).toEqual(states[i]);
    }
    // And Redo brings the last back.
    await page.keyboard.press('ControlOrMeta+Shift+Z');
    await expect.poll(() => arenaNow(page)).toEqual(states[1]);
  });

  test("[e2e] choosing the maze preset and then Reset puts the robot at the maze's start", async ({
    page,
  }) => {
    await openArena(page);
    await page.getByTestId('arena-preset-maze').click();
    const { start } = await arenaNow(page);
    await expect
      .poll(async () => {
        const p = await drawnRobot(page);
        return p && [p.x, p.z];
      })
      .toEqual([start.x, start.z]);

    await pressRun(page);
    // During a Run the arena is locked.
    await expect(page.getByTestId('arena-editor-locked')).toBeVisible();
    await expect(page.getByTestId('arena-add-box')).toBeDisabled();
    await waitUntilDriving(page, start);

    await page.getByTestId('run-reset').click();
    await expect.poll(() => runState(page)).not.toBe('running');
    await expect
      .poll(async () => {
        const p = await drawnRobot(page);
        return (
          p && [Math.round(p.x * 100) / 100, Math.round(p.z * 100) / 100, Math.round(p.heading) + 0]
        );
      })
      .toEqual([start.x, start.z, start.heading]);
    await expect(page.getByTestId('arena-readout-position')).toHaveText(/x [-−]1\.08 m, z 1\.10 m/);
    await expect(page.getByTestId('arena-add-box')).toBeEnabled();
  });
});
