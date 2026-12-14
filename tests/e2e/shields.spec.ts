import { expect, test, type Page } from '@playwright/test';
import { load, openWithHooks, pressRun } from './circuits';
import { circuitNow, ledLevel, revealPart } from './helpers';
import type { Circuit } from '../../src/model';

/**
 * Shields (#267, ADR-0096): a Shield from the Board list snaps onto the Uno-
 * style board on the Bench, a resistor and an LED go on its mini breadboard
 * and Wires to its stacking-header sockets, and the board's Program drives
 * the LED through the stacked headers with no Wire to the board itself.
 * Deleting the board then asks about the Shield.
 */

const BLINK = `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(400);
  digitalWrite(13, LOW);
  delay(400);
}
`;

const unoOnBench: Circuit = {
  boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
  components: [
    {
      id: 'uno',
      definitionId: 'uno-board',
      placement: { type: 'bench', position: { x: -20.32, y: 0, z: -101.6 } },
      rotation: 0,
      settings: {},
      program: BLINK,
    },
  ],
  wires: [],
};

/** Client position of a Hole on a Board. */
async function holePoint(page: Page, boardId: string, holeId: string) {
  const p = await page.evaluate(([b, h]) => window.__sparkbench!.holeClientPosition(b, h), [
    boardId,
    holeId,
  ] as const);
  if (!p) throw new Error(`No Hole ${holeId} on ${boardId}`);
  return p;
}

/** Drags a part from the drawer onto the Shield, centred between two of its Holes. */
async function dragOnto(page: Page, part: string, boardId: string, from: string, to: string) {
  const a = await holePoint(page, boardId, from);
  const b = await holePoint(page, boardId, to);
  const entry = page.getByTestId('parts-drawer').locator(`button[data-definition="${part}"]`);
  await revealPart(entry);
  await entry.scrollIntoViewIfNeeded();
  const box = (await entry.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 12 });
  await page.mouse.up();
}

/** Draws a Wire between two Holes of the Shield with the Wire tool. */
async function wireOn(page: Page, boardId: string, from: string, to: string) {
  const tool = page.getByTestId('wire-tool');
  if ((await tool.getAttribute('aria-pressed')) !== 'true') await tool.click();
  for (const hole of [from, to]) {
    const p = await holePoint(page, boardId, hole);
    await page.mouse.click(p.x, p.y);
  }
  await page.keyboard.press('Escape');
}

test('a Shield stacks onto the board and a Program runs through it', async ({ page }) => {
  await openWithHooks(page);
  await load(page, unoOnBench);

  // The prototyping shield from the Board list snaps onto the Uno-style board.
  const entry = page.getByTestId('parts-drawer').locator('button[data-board="prototyping-shield"]');
  await revealPart(entry);
  await entry.click();
  await expect
    .poll(async () => (await circuitNow(page)).boards.find((b) => b.stackedOn === 'uno')?.kind)
    .toBe('prototyping-shield');
  const circuit = await circuitNow(page);
  const shield = circuit.boards.find((b) => b.stackedOn === 'uno')!;
  expect(shield.position.y).toBeGreaterThan(10);

  // Its header Holes are joined to the board's Pins with no Wire.
  const joined = await page.evaluate(
    (id) =>
      window.__sparkbench!.netOf(`hole:${id}:D13`) === window.__sparkbench!.netOf('pin:uno:D13'),
    shield.id,
  );
  expect(joined).toBe(true);

  // Look straight down on the Shield.
  await page.evaluate(() =>
    window.__sparkbench!.setCamera({
      target: { x: -10, y: 14, z: -125 },
      azimuth: 0,
      polar: 0.05,
      distance: 140,
    }),
  );
  await page.waitForTimeout(300);

  // A resistor and an LED on the mini breadboard, like on any Board.
  await dragOnto(page, 'resistor', shield.id, 'a3', 'a7');
  await expect.poll(async () => (await circuitNow(page)).components.length).toBe(2);
  await dragOnto(page, 'led', shield.id, 'b7', 'b8');
  await expect.poll(async () => (await circuitNow(page)).components.length).toBe(3);
  const placed = await circuitNow(page);
  const led = placed.components.find((c) => c.definitionId === 'led')!;
  const resistor = placed.components.find((c) => c.definitionId === 'resistor')!;
  expect(led.placement.type === 'board' && led.placement.boardId).toBe(shield.id);
  expect(resistor.placement.type === 'board' && resistor.placement.boardId).toBe(shield.id);

  // Wires from the stacking header's D13 and GND sockets to the strips the parts are in.
  const strip = (component: typeof led, pin: string) => {
    const seat = component.placement.type === 'board' ? component.placement.pins[pin] : undefined;
    return seat?.type === 'hole' ? seat.holeId : '';
  };
  const resistorColumn = strip(resistor, '1').replace(/^[a-e]/, 'd');
  const ledCathodeColumn = strip(led, 'cathode').replace(/^[a-e]/, 'd');
  await wireOn(page, shield.id, 'D13', resistorColumn);
  await wireOn(page, shield.id, ledCathodeColumn, 'GND_2');
  await expect.poll(async () => (await circuitNow(page)).wires.length).toBe(2);
  // The resistor's far lead shares a strip with the LED's anode.
  expect(strip(resistor, '2').slice(1)).toBe(strip(led, 'anode').slice(1));

  // Run: the board's Blink on D13 lights the LED on the Shield, on and off.
  await pressRun(page);
  await expect.poll(() => ledLevel(page, led.id), { timeout: 15_000 }).toBeGreaterThan(0.3);
  await expect.poll(() => ledLevel(page, led.id), { timeout: 15_000 }).toBeLessThan(0.05);
  await page.getByTestId('run-toggle').click();
});

test('deleting the board asks about its Shield', async ({ page }) => {
  await openWithHooks(page);
  await load(page, {
    ...unoOnBench,
    boards: [
      ...unoOnBench.boards,
      {
        id: 'proto',
        kind: 'prototyping-shield',
        position: { x: -20.32, y: 13.1, z: -101.6 },
        rotation: 0,
        stackedOn: 'uno',
      },
    ],
  });
  await expect(page.locator('[data-board-id="proto"] [data-testid="shield-on"]')).toBeVisible();

  // Select the board in the Components list and press Delete: the dialog asks.
  await page.locator('[data-component-id="uno"]').getByTestId('select-component').click();
  await page.locator('canvas.bench-canvas').focus();
  await page.keyboard.press('Delete');
  const dialog = page.getByTestId('shield-delete-dialog');
  await expect(dialog).toBeVisible();
  await expect(page.getByTestId('shield-delete-keep')).toBeFocused();

  // Cancel keeps everything.
  await page.getByTestId('shield-delete-cancel').click();
  await expect(dialog).toBeHidden();
  expect((await circuitNow(page)).components.map((c) => c.id)).toEqual(['uno']);

  // Keep: the board goes, the Shield lies on the Bench.
  await page.locator('[data-component-id="uno"]').getByTestId('remove-component').click();
  await page.getByTestId('shield-delete-keep').click();
  const after = await circuitNow(page);
  expect(after.components).toEqual([]);
  const proto = after.boards.find((b) => b.id === 'proto')!;
  expect(proto.stackedOn).toBeUndefined();
  expect(proto.position.y).toBe(0);
});
