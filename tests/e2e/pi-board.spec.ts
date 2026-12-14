import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun, selectInList } from './circuits';
import { circuitNow, componentIn, holeAt, ledLevel, loadParts, revealPart } from './helpers';

/**
 * The Pi-style single-board computer (#178): placed from the parts drawer on
 * the Bench beside the breadboard, wired to an LED with the Wire tool onto its
 * header Pins, and Run: it boots, then its Python Program blinks GPIO 17.
 */

/** A 330 Ω resistor and an LED on the breadboard: e40 → 330 Ω → LED → c45. */
const LED_PARTS = {
  components: [
    componentIn('r1', 'resistor', { 1: 'e40', 2: 'e44' }, { resistance: 330 }),
    componentIn('led', 'led', { anode: 'c44', cathode: 'c45' }, { colour: 'green' }),
  ],
  wires: [],
};

const clientOf = (page: Page, point: { x: number; y: number; z: number }) =>
  page.evaluate((p) => window.__sparkbench!.worldClientPosition(p), point);

const pinAt = async (page: Page, componentId: string, pinId: string) => {
  const p = await page.evaluate(([c, pin]) => window.__sparkbench!.pinClientPosition(c, pin), [
    componentId,
    pinId,
  ] as const);
  if (!p) throw new Error(`No Pin ${componentId}.${pinId}`);
  return p;
};

/** Drags the Pi-style board from the drawer and drops it on the Bench at a world point. */
async function dropOnBench(page: Page, at: { x: number; z: number }): Promise<void> {
  const entry = page.getByTestId('parts-drawer').locator('button[data-definition="pi-board"]');
  await revealPart(entry);
  await entry.scrollIntoViewIfNeeded();
  const box = (await entry.boundingBox())!;
  const target = await clientOf(page, { x: at.x, y: 0, z: at.z });
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(target.x, target.y, { steps: 12 });
  await page.mouse.up();
}

test.describe('Pi-style single-board computer (#178)', () => {
  test('is placed on the Bench, wired to an LED and Run: it boots, then blinks GPIO 17', async ({
    page,
  }) => {
    await openWithHooks(page);
    await loadParts(page, LED_PARTS);
    // Looking down on the breadboard and the Bench behind it.
    await page.evaluate(() =>
      window.__sparkbench!.setCamera({
        target: { x: -10, y: 0, z: -40 },
        azimuth: 0,
        polar: 0.2,
        distance: 260,
      }),
    );

    await dropOnBench(page, { x: -40, z: -80 });
    const pi = (await circuitNow(page)).components.find((c) => c.definitionId === 'pi-board');
    expect(pi?.placement.type).toBe('bench');
    const id = pi!.id;

    // The Wire tool joins its header Pins to the breadboard: GPIO 17 to the resistor, GND to the LED.
    await page.getByTestId('wire-tool').click();
    for (const [n, [pinId, hole]] of (
      [
        ['GPIO17', 'a40'],
        ['GND', 'a45'],
      ] as const
    ).entries()) {
      const from = await pinAt(page, id, pinId);
      await page.mouse.click(from.x, from.y);
      const to = await holeAt(page, hole);
      await page.mouse.click(to.x, to.y);
      // Each Wire is made before the next starts (slow to land on a software renderer).
      await expect.poll(async () => (await circuitNow(page)).wires.length).toBe(n + 1);
    }
    await page.keyboard.press('Escape');
    const wires = (await circuitNow(page)).wires;
    expect(wires).toHaveLength(2);
    expect(wires.map((w) => w.from)).toEqual(
      expect.arrayContaining([
        { type: 'pin', componentId: id, pinId: 'GPIO17' },
        { type: 'pin', componentId: id, pinId: 'GND' },
      ]),
    );

    await selectInList(page, id);
    await pressRun(page);
    // It boots first (the status says so), then runs its Program.
    await expect(page.getByTestId('board-status')).toContainText(/Starting up|Running/);
    await expect(page.getByTestId('board-status')).toContainText('Running its Program', {
      timeout: 15_000,
    });
    // The default Program: LED(17) on for a second, off for a second.
    await expect.poll(() => ledLevel(page, 'led'), { timeout: 15_000 }).toBeGreaterThan(0.3);
    await expect.poll(() => ledLevel(page, 'led'), { timeout: 15_000 }).toBeLessThan(0.05);
  });

  test('keyboard placement puts it on the Bench beside the breadboard', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, LED_PARTS);
    const entry = page.getByTestId('parts-drawer').locator('button[data-definition="pi-board"]');
    await revealPart(entry);
    await entry.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('bench-focus')).toContainText(/on the Bench/i);
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Enter');
    const pi = (await circuitNow(page)).components.find((c) => c.definitionId === 'pi-board');
    expect(pi?.placement.type).toBe('bench');
  });
});
