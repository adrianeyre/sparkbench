import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { ledCircuit } from './circuits';
import {
  boardId,
  circuitNow,
  expectNoSeriousAxeViolations,
  inHoles,
  openCircuit,
  revealPart,
  tabTo,
  waitForBench,
} from './helpers';

/**
 * Full keyboard wiring and placement (#105): build, wire and Run a Circuit
 * with the keyboard alone, hearing where the focus is as it moves.
 */

/** The 9 V battery, resistor and LED Circuit from the Run tests, in the import shape. */
function ledFixture() {
  const { components, wires } = ledCircuit();
  return { components: [...components], wires: [...wires] };
}

const canvas = (page: Page) => page.locator('canvas.bench-canvas');
const announced = (page: Page) => page.getByTestId('bench-focus');

/** World position of a Hole on the first Board (read-only test hook). */
async function holePos(page: Page, hole: string) {
  const board = await boardId(page);
  const p = await page.evaluate(([b, h]) => window.__sparkbench!.holeWorldPosition(b, h), [
    board,
    hole,
  ] as const);
  if (!p) throw new Error(`No Hole ${hole}`);
  return p;
}

/**
 * Presses arrow keys until `current()` reports the target Hole: along the row
 * first, then across rows, trying the other way when a gap blocks the way.
 */
async function steer(page: Page, current: () => Promise<string | null>, target: string) {
  const goal = await holePos(page, target);
  for (let i = 0; i < 150; i++) {
    const at = await current();
    if (!at) throw new Error('Nothing focused');
    if (at === target) return;
    const here = await holePos(page, at);
    const dx = goal.x - here.x;
    const dz = goal.z - here.z;
    const horizontal = Math.abs(dx) > 1.2 ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : null;
    const vertical = Math.abs(dz) > 1.2 ? (dz > 0 ? 'ArrowDown' : 'ArrowUp') : null;
    const keys = [horizontal, vertical].filter((k): k is string => k !== null);
    if (i % 7 === 6) keys.reverse();
    await page.keyboard.press(keys[0]!);
    if ((await current()) === at && keys[1]) await page.keyboard.press(keys[1]);
  }
  throw new Error(`Couldn't reach ${target}; at ${await current()}`);
}

/** Where the Hole cursor or keyboard wiring cursor is. */
const cursorHole = (page: Page) => () =>
  page.evaluate(() => {
    const f = window.__sparkbench!.focus();
    return f?.type === 'point' ? f.holeId : null;
  });

/** Where the first Pin of the Component being placed is. */
const placementHole = (page: Page, firstPin: string) => () =>
  page.evaluate((pin) => window.__sparkbench!.placement()?.pins?.[pin] ?? null, firstPin);

/** From the Bench, I goes back to the Parts list; arrow keys reach the entry. */
async function pickFromDrawer(page: Page, definitionId: string) {
  await page.keyboard.press('i');
  const entry = page.locator(
    `[data-testid="parts-drawer"] button[data-definition="${definitionId}"]`,
  );
  await revealPart(entry);
  for (let i = 0; i < 80 && !(await entry.evaluate((el) => el === document.activeElement)); i++)
    await page.keyboard.press('ArrowDown');
  await expect(entry).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(canvas(page)).toBeFocused();
}

test.describe('keyboard-only building (#105)', () => {
  test('battery, resistor and LED: placed, wired and Run with only the keyboard', async ({
    page,
  }) => {
    await page.goto('/?test-hooks');
    await waitForBench(page);
    const board = await boardId(page);

    // Into the Parts list with Tab, as a keyboard user would.
    await tabTo(
      page,
      page.locator('[data-testid="parts-drawer"] button[data-definition="battery"]'),
    );
    await page.keyboard.press('Enter');
    await expect(canvas(page)).toBeFocused();
    await steer(page, placementHole(page, 'positive'), 'tp5');
    await expect(announced(page)).toContainText('Hole 5 on the top + rail');
    await page.keyboard.press('Enter');

    await pickFromDrawer(page, 'resistor');
    await steer(page, placementHole(page, '1'), 'j8');
    await expect(announced(page)).toContainText('Hole J8');
    await expect(announced(page)).toContainText('Hole J12');
    await page.keyboard.press('Enter');

    await pickFromDrawer(page, 'led');
    await steer(page, placementHole(page, 'anode'), 'i12');
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await circuitNow(page)).components).toHaveLength(3);

    // Wires: H shows the Hole cursor, Enter starts a Wire, arrows and Enter finish it.
    const wire = async (from: string, to: string) => {
      await page.keyboard.press('h');
      await steer(page, cursorHole(page), from);
      await page.keyboard.press('Enter');
      await expect
        .poll(() => page.evaluate(() => window.__sparkbench!.wiring()?.started))
        .toBe(true);
      await steer(page, cursorHole(page), to);
      await expect(announced(page)).toContainText('Wire from');
      await page.keyboard.press('Enter');
    };
    await wire('tp6', 'h8');
    await wire('h13', 'tn11');
    await expect.poll(async () => (await circuitNow(page)).wires).toHaveLength(2);

    const circuit = await circuitNow(page);
    const byDef = (id: string) => circuit.components.find((c) => c.definitionId === id)!;
    expect(byDef('battery').placement).toEqual(
      inHoles(board, { positive: 'tp5', negative: 'tn5' }),
    );
    expect(byDef('resistor').placement).toEqual(inHoles(board, { 1: 'j8', 2: 'j12' }));
    expect(byDef('led').placement).toEqual(inHoles(board, { anode: 'i12', cathode: 'i13' }));

    // Space Runs the Circuit from the Bench, and the LED lights.
    await page.keyboard.press(' ');
    await expect(page.getByTestId('run-state')).toHaveAttribute('data-state', 'running');
    const led = byDef('led').id;
    await expect
      .poll(() => page.evaluate((id) => window.__sparkbench!.ledLevel(id), led))
      .toBeGreaterThan(0.05);
  });

  test('focused Holes, Pins and Boards are announced by name and position', async ({ page }) => {
    await page.goto('/?test-hooks');
    await waitForBench(page);
    await openCircuit(page, ledFixture());
    await canvas(page).focus();
    const live = announced(page);
    await expect(live).toHaveAttribute('aria-live', 'polite');
    await expect(canvas(page)).toHaveAttribute('aria-describedby', /bench-focus/);

    // H: the Hole cursor; arrow keys move it one Hole at a time.
    await page.keyboard.press('h');
    await steer(page, cursorHole(page), 'e12');
    await expect(live).toHaveText('Hole E12');
    await page.keyboard.press('ArrowRight');
    await expect(live).toHaveText('Hole E13');

    // A Pin seated in a Hole is named with its Component.
    await steer(page, cursorHole(page), 'b14');
    await expect(live).toHaveText('Hole B14: LED, Anode (long leg)');

    // Tab selects the LED; P walks its Pins.
    await page.keyboard.press('Escape');
    await expect(live).toHaveText('');
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      if ((await page.evaluate(() => window.__sparkbench!.selected())) === 'led') break;
    }
    await expect(live).toHaveText(
      'LED: Anode (long leg) in Hole B14, Cathode (flat side) in Hole B15',
    );
    await page.keyboard.press('p');
    await expect(live).toHaveText('Hole B14: LED, Anode (long leg)');
    await page.keyboard.press('p');
    await expect(live).toHaveText('Hole B15: LED, Cathode (flat side)');

    // B focuses the Board.
    await page.keyboard.press('b');
    await expect(live).toHaveText(/^Breadboard, Board 1 of 1/);
  });

  test('Board focus has a shape cue: corner brackets and a pointer, not the selection frame (#146)', async ({
    page,
  }) => {
    await page.goto('/?test-hooks');
    await waitForBench(page);
    await openCircuit(page, ledFixture());
    await canvas(page).focus();
    await page.keyboard.press('b');
    await expect(announced(page)).toHaveText(/^Breadboard, Board 1 of 1/);
    const focusOverlay = () => page.evaluate(() => window.__sparkbench!.focusOverlayNames());
    await expect
      .poll(focusOverlay)
      .toEqual(expect.arrayContaining(['focus-board', 'focus-brackets', 'focus-pointer']));
    const names = await focusOverlay();
    // The whole box frame is the selection's shape; focus never draws one.
    expect(names.filter((n) => n.startsWith('outline:'))).toEqual([]);
  });

  test('Escape cancels a Wire in progress without changing the Circuit', async ({ page }) => {
    await page.goto('/?test-hooks');
    await waitForBench(page);
    await openCircuit(page, ledFixture());
    const before = await circuitNow(page);
    const couldUndo = await page.evaluate(() => window.__sparkbench!.canUndo());

    await canvas(page).focus();
    await page.keyboard.press('h');
    await steer(page, cursorHole(page), 'c20');
    await page.keyboard.press('c');
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.wiring()?.started)).toBe(true);
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    await expect(announced(page)).toHaveText('Wire from Hole C20 to Hole C23');
    await page.keyboard.press('Escape');

    await expect.poll(() => page.evaluate(() => window.__sparkbench!.wiring())).toBeNull();
    expect(await circuitNow(page)).toEqual(before);
    expect(await page.evaluate(() => window.__sparkbench!.canUndo())).toBe(couldUndo);
  });

  test('a taken Hole cannot start a Wire, and says so', async ({ page }) => {
    await page.goto('/?test-hooks');
    await waitForBench(page);
    await openCircuit(page, ledFixture());
    await canvas(page).focus();
    await page.keyboard.press('h');
    // tp2 holds the end of Wire w1.
    await steer(page, cursorHole(page), 'tp2');
    await expect(announced(page)).toHaveText('Hole 2 on the top + rail, taken by a wire end');
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => window.__sparkbench!.wiring())).toBeNull();
  });

  test('axe passes on the Bench with keyboard focus on a Pin', async ({ page }) => {
    await page.goto('/?test-hooks');
    await waitForBench(page);
    await openCircuit(page, ledFixture());
    await canvas(page).focus();
    await page.keyboard.press('h');
    await steer(page, cursorHole(page), 'b14');
    await expect(announced(page)).toHaveText('Hole B14: LED, Anode (long leg)');
    await expect(canvas(page)).toBeFocused();
    await expectNoSeriousAxeViolations(await new AxeBuilder({ page }).analyze());
  });

  test('the shortcut list names the focus and wiring keys', async ({ page }) => {
    await page.goto('/?test-hooks');
    await waitForBench(page);
    await page.getByRole('button', { name: 'Keyboard controls' }).click();
    const help = page.locator('#bench-keys-help');
    await expect(help).toBeVisible();
    await expect(help).toContainText('H: show the Hole cursor');
    await expect(help).toContainText('C or Enter on a focused Hole or Pin');
    await expect(help).toContainText('I: go to the Parts list');
    await expect(help).toContainText('Space: Run or Pause');
  });
});
