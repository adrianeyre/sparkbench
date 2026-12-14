import { expect, test, type Page } from '@playwright/test';
import { boardId, inHoles, revealPart, waitForBench } from './helpers';

async function holeAt(page: Page, hole: string) {
  const board = await boardId(page);
  const p = await page.evaluate(([b, h]) => window.__sparkbench!.holeClientPosition(b, h), [
    board,
    hole,
  ] as const);
  if (!p) throw new Error(`No Hole ${hole}`);
  return p;
}

/** Drags a drawer entry and drops it with the footprint centred between two Holes. */
async function dragTo(page: Page, part: string, from: string, to: string) {
  const a = await holeAt(page, from);
  const b = await holeAt(page, to);
  const entry = page.getByTestId('parts-drawer').locator(`button[data-definition="${part}"]`);
  await revealPart(entry);
  await entry.scrollIntoViewIfNeeded();
  const box = (await entry.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 12 });
  await page.mouse.up();
}

const components = (page: Page) => page.evaluate(() => window.__sparkbench!.circuit().components);

test.describe('placing Components (#25)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    // A close top-down view makes individual Holes easy to target.
    await page.evaluate(() =>
      window.__sparkbench!.setCamera({
        target: { x: -40, y: 8, z: 0 },
        azimuth: 0,
        polar: 0.5,
        distance: 160,
      }),
    );
  });

  test('dragging a resistor onto the breadboard puts both legs in Holes', async ({ page }) => {
    await dragTo(page, 'resistor', 'c20', 'c24');
    await expect.poll(async () => (await components(page)).length).toBe(1);
    const [r] = await components(page);
    expect(r!.definitionId).toBe('resistor');
    expect(r!.placement).toEqual(inHoles(await boardId(page), { 1: 'c20', 2: 'c24' }));
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.componentObjectCount()))
      .toBe(1);
  });

  test('a resistor from a10 to a14 joins those columns only through the resistor', async ({
    page,
  }) => {
    await dragTo(page, 'resistor', 'a10', 'a14');
    await expect.poll(async () => (await components(page)).length).toBe(1);
    const [r] = await components(page);
    expect(r!.placement).toEqual(inHoles(await boardId(page), { 1: 'a10', 2: 'a14' }));
    const nets = await page.evaluate(
      ([b, id]) => {
        const h = window.__sparkbench!;
        return {
          a10: h.netOf(`hole:${b}:a10`),
          e10: h.netOf(`hole:${b}:e10`),
          a14: h.netOf(`hole:${b}:a14`),
          p1: h.netOf(`pin:${id}:1`),
          p2: h.netOf(`pin:${id}:2`),
        };
      },
      [await boardId(page), r!.id] as const,
    );
    expect(nets.a10).not.toBe(nets.a14);
    expect(nets.p1).toBe(nets.a10);
    expect(nets.p1).toBe(nets.e10);
    expect(nets.p2).toBe(nets.a14);
  });

  test('keyboard-only placement of an LED', async ({ page }) => {
    const led = page.getByTestId('parts-drawer').locator('button[data-definition="led"]');
    await led.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('canvas.bench-canvas')).toBeFocused();
    expect(await page.evaluate(() => window.__sparkbench!.placing())).toBe(true);
    const cameraBefore = await page.evaluate(() => window.__sparkbench!.getCamera());
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('r');
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await components(page)).length).toBe(1);
    const [led1] = await components(page);
    expect(led1!.definitionId).toBe('led');
    expect(led1!.rotation).toBe(90);
    expect(led1!.placement.type).toBe('board');
    const pins = (led1!.placement as { pins: Record<string, { type: string; holeId: string }> })
      .pins;
    expect(Object.keys(pins).sort()).toEqual(['anode', 'cathode']);
    for (const seat of Object.values(pins))
      expect(seat).toEqual({ type: 'hole', holeId: expect.stringMatching(/^[a-j]\d+$/) });
    // Arrow keys moved the preview, not the camera.
    expect(await page.evaluate(() => window.__sparkbench!.getCamera())).toEqual(cameraBefore);
    expect(await page.evaluate(() => window.__sparkbench!.placing())).toBe(false);
  });

  test('Escape cancels a keyboard placement', async ({ page }) => {
    await page.getByTestId('parts-drawer').locator('button[data-definition="capacitor"]').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => window.__sparkbench!.placing())).toBe(false);
    expect(await components(page)).toHaveLength(0);
  });

  test('dropping onto an invalid position leaves the Circuit unchanged with no error dialog', async ({
    page,
  }) => {
    let dialogs = 0;
    page.on('dialog', async (d) => {
      dialogs++;
      await d.dismiss();
    });
    await dragTo(page, 'resistor', 'c20', 'c24');
    await expect.poll(async () => (await components(page)).length).toBe(1);
    const before = await page.evaluate(() => window.__sparkbench!.circuit());

    // Overlapping the first resistor's Hole c24.
    await dragTo(page, 'resistor', 'c24', 'c28');
    // Off the board on the bench (far beyond the rails).
    const canvas = (await page.locator('canvas.bench-canvas').boundingBox())!;
    const entry = page.getByTestId('parts-drawer').locator('button[data-definition="resistor"]');
    await entry.scrollIntoViewIfNeeded();
    const box = (await entry.boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(canvas.x + canvas.width / 2, canvas.y + 10, { steps: 8 });
    expect(await page.evaluate(() => window.__sparkbench!.previewPosition())).not.toBeNull();
    await page.mouse.up();

    expect(await page.evaluate(() => window.__sparkbench!.circuit())).toEqual(before);
    expect(dialogs).toBe(0);
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});
