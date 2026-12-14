import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun } from './circuits';
import { circuitNow, holeAt, loadParts, revealPart, waitForBench } from './helpers';

/**
 * The Robot chassis (#206, ADR-0072): a Board for a wheeled robot that stands
 * on the Bench beside the breadboard, with terminals to wire to.
 */
test.use({ viewport: { width: 1280, height: 860 } });

const canvas = (page: Page) => page.locator('canvas.bench-canvas');
const pose = (page: Page, id: string) =>
  page.evaluate((c) => window.__sparkbench!.robotPose(c), id);

/** A top-down view taking in the breadboard and the Bench to its right. */
async function viewBoardAndBench(page: Page): Promise<void> {
  await page.evaluate(() => {
    const hooks = window.__sparkbench!;
    const board = hooks.circuit().boards[0]!.id;
    const p = hooks.holeWorldPosition(board, 'j63')!;
    hooks.setCamera({ target: { ...p, x: p.x + 40 }, azimuth: 0, polar: 0.3, distance: 560 });
  });
}

test.describe('Robot chassis (#206)', () => {
  test('[e2e] the chassis can be placed and wired', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, {});
    await waitForBench(page);

    // From the Parts drawer with the keyboard: it starts beside the Board, ready to place.
    const entry = page
      .getByTestId('parts-drawer')
      .locator('button[data-definition="robot-chassis"]');
    await revealPart(entry);
    await entry.focus();
    await page.keyboard.press('Enter');
    await expect(canvas(page)).toBeFocused();
    await expect(page.getByTestId('bench-focus')).toHaveText(
      'Robot chassis: on the Bench beside the Board. Arrow keys move it; Enter places it.',
    );
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect
      .poll(async () => (await circuitNow(page)).components.map((c) => c.definitionId))
      .toEqual(['robot-chassis']);
    const robot = (await circuitNow(page)).components[0]!;
    expect(robot.placement.type).toBe('bench');
    if (robot.placement.type === 'bench') expect(robot.placement.position.y).toBe(0);

    // A Wire from the left motor's + terminal to the board, with the Wire tool.
    await viewBoardAndBench(page);
    await page.getByTestId('wire-tool').click();
    const terminal = await page.evaluate(
      (id) => window.__sparkbench!.pinClientPosition(id, 'leftPlus'),
      robot.id,
    );
    expect(terminal).not.toBeNull();
    await page.mouse.click(terminal!.x, terminal!.y);
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.wiring()?.started)).toBe(true);
    const target = await holeAt(page, 'j60');
    await page.mouse.click(target.x, target.y);
    await expect.poll(async () => (await circuitNow(page)).wires).toHaveLength(1);
    const [w] = (await circuitNow(page)).wires;
    expect([w!.from, w!.to]).toContainEqual({
      type: 'pin',
      componentId: robot.id,
      pinId: 'leftPlus',
    });
    expect([w!.from, w!.to]).toContainEqual({ type: 'hole', boardId: 'bb', holeId: 'j60' });
  });

  test('[e2e] its Template Runs with both wheels and the head moving', async ({ page }) => {
    await openWithHooks(page);
    await page.getByTestId('templates-button').click();
    const dialog = page.getByTestId('templates-dialog');
    await dialog.getByTestId('templates-search').fill('robot chassis');
    await dialog.locator('li[data-template="robot-chassis"]').getByRole('button').click();
    await expect(dialog).toBeHidden();
    await expect.poll(async () => (await pose(page, 'robot')) !== null).toBe(true);
    const before = (await pose(page, 'robot'))!;
    expect(before.head).toBeCloseTo(0, 0);

    await pressRun(page);
    // First both wheels roll forwards and the head looks right (servo at 45°).
    await expect
      .poll(async () => (await pose(page, 'robot'))!.wheels.left.turnsPerSecond, {
        timeout: 15_000,
      })
      .toBeGreaterThan(0.5);
    const forwards = (await pose(page, 'robot'))!;
    expect(forwards.wheels.right.turnsPerSecond).toBeGreaterThan(0.5);
    await expect
      .poll(async () => (await pose(page, 'robot'))!.head, { timeout: 10_000 })
      .toBeLessThan(-30);
    // The wheels really turn, frame by frame.
    await expect
      .poll(async () => (await pose(page, 'robot'))!.wheels.right.angle)
      .not.toBeCloseTo(forwards.wheels.right.angle, 2);
    // Then it spins on the spot: the left wheel backwards, and the head looks left.
    await expect
      .poll(async () => (await pose(page, 'robot'))!.wheels.left.turnsPerSecond, {
        timeout: 15_000,
      })
      .toBeLessThan(-0.5);
    await expect
      .poll(async () => (await pose(page, 'robot'))!.head, { timeout: 10_000 })
      .toBeGreaterThan(30);
  });
});

test.describe('Robot chassis datasheet (#206)', () => {
  test('[e2e] the datasheet names every Board feature and terminal', async ({ page }) => {
    await page.goto('/library');
    const entry = page.locator('[data-testid="index-entry"][data-definition="robot-chassis"]');
    await entry.getByRole('button', { name: 'Datasheet' }).click();
    const features = entry.getByTestId('datasheet-features');
    await expect(features).toBeVisible();
    const expected: Record<string, string[]> = {
      leftWheel: ['L+ (Left motor +)', 'L− (Left motor −)'],
      rightWheel: ['R+ (Right motor +)', 'R− (Right motor −)'],
      castor: [],
      head: [
        'Head servo signal',
        'Head servo power',
        'Head servo ground',
        'Head sensor VCC',
        'Head sensor Trig',
        'Head sensor Echo',
        'Head sensor GND',
      ],
      bumpLeft: ['Left bump switch 1', 'Left bump switch 2'],
      bumpRight: ['Right bump switch 1', 'Right bump switch 2'],
      encoders: [
        'EV (Encoder VCC)',
        'EG (Encoder GND)',
        'LA (Left encoder A)',
        'LB (Left encoder B)',
        'RA (Right encoder A)',
        'RB (Right encoder B)',
      ],
    };
    await expect(features.locator('li[data-feature]')).toHaveCount(Object.keys(expected).length);
    for (const [id, terminals] of Object.entries(expected)) {
      const item = features.locator(`li[data-feature="${id}"]`);
      await expect(item).toBeVisible();
      for (const terminal of terminals) await expect(item).toContainText(terminal);
    }
    await expect(features.locator('li[data-feature="castor"]')).toContainText('Nothing to wire');
  });
});
