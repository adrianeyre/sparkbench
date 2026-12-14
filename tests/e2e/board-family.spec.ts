import { readFileSync } from 'node:fs';

import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun, selectInList } from './circuits';
import { boardId, circuitNow, dragPart, ledLevel, loadParts, revealPart } from './helpers';

/**
 * The board family on the Bench (#165–#169, #180): each board is placed from
 * the Parts drawer, given a Program, wired to an LED and Run; a board that
 * sits on the Bench is placed and wired with the keyboard alone (ADR-0028);
 * and F steps through its Board features.
 *
 * Each board's parts and wiring are its "Meet the board" Lesson's (#185), so
 * the layouts here are the ones the content tests already Run.
 */

interface Ref {
  type: 'hole' | 'pin';
  holeId?: string;
  componentId?: string;
  pinId?: string;
}
interface LessonComponent {
  id: string;
  definitionId: string;
  placement:
    | { type: 'board'; pins: Record<string, { holeId: string }> }
    | { type: 'bench'; position: { x: number; z: number } };
  program?: string;
}
interface LessonCircuit {
  components: LessonComponent[];
  wires: { from: Ref; to: Ref }[];
}

const LESSONS: Record<string, string> = {
  microcontroller: 'meet-the-nano',
  'uno-board': 'meet-the-uno',
  'mega-board': 'meet-the-mega',
  'esp32-board': 'meet-the-esp32',
  'nodemcu-board': 'meet-the-nodemcu',
  'pico-board': 'meet-the-pico',
  'blue-pill-board': 'meet-the-blue-pill',
};

function lesson(definitionId: string): LessonCircuit {
  const id = LESSONS[definitionId]!;
  const json = JSON.parse(
    readFileSync(new URL(`../../content/lessons/${id}/${id}.json`, import.meta.url), 'utf8'),
  ) as { circuit: { circuit: LessonCircuit } };
  return json.circuit.circuit;
}

const canvas = (page: Page) => page.locator('canvas.bench-canvas');
const announced = (page: Page) => page.getByTestId('bench-focus');

/** Selects all the code editor's text and types `text` in its place. */
async function replaceProgram(page: Page, text: string): Promise<void> {
  await page.getByTestId('code-editor-content').click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText(text);
}

/** World position of a Hole on breadboard `bb`, or of a header Pin (`@<componentId>`). */
async function pointPos(page: Page, boardId: string, holeId: string) {
  const p = await page.evaluate(
    ([b, h]) =>
      b.startsWith('@')
        ? window.__sparkbench!.connectionPointWorldPosition({
            type: 'pin',
            componentId: b.slice(1),
            pinId: h,
          })
        : window.__sparkbench!.holeWorldPosition(b, h),
    [boardId, holeId] as const,
  );
  if (!p) throw new Error(`No point ${boardId} ${holeId}`);
  return p;
}

/** Where the Hole cursor (or the keyboard wiring cursor) is. */
const cursor = (page: Page) =>
  page.evaluate(() => {
    const f = window.__sparkbench!.focus();
    return f?.type === 'point' ? { boardId: f.boardId, holeId: f.holeId } : null;
  });

/**
 * Presses arrow keys until the cursor is on the target point, a Hole or a
 * header Pin: along one axis, then the other, trying the other way first now
 * and then when a gap blocks the way.
 */
async function steer(page: Page, boardId: string, holeId: string): Promise<void> {
  const goal = await pointPos(page, boardId, holeId);
  for (let i = 0; i < 200; i++) {
    const at = await cursor(page);
    if (!at) throw new Error('Nothing focused');
    if (at.boardId === boardId && at.holeId === holeId) return;
    const here = await pointPos(page, at.boardId, at.holeId);
    const dx = goal.x - here.x;
    const dz = goal.z - here.z;
    const horizontal = Math.abs(dx) > 1.2 ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : null;
    const vertical = Math.abs(dz) > 1.2 ? (dz > 0 ? 'ArrowDown' : 'ArrowUp') : null;
    const keys = [vertical, horizontal].filter((k): k is string => k !== null);
    if (i % 7 === 6) keys.reverse();
    await page.keyboard.press(keys[0]!);
    const moved = await cursor(page);
    if (moved?.boardId === at.boardId && moved.holeId === at.holeId && keys[1])
      await page.keyboard.press(keys[1]);
  }
  throw new Error(`Couldn't reach ${boardId} ${holeId}; at ${JSON.stringify(await cursor(page))}`);
}

/** From the Bench, I goes back to the Parts list; arrow keys reach the entry; Enter picks it up. */
async function pickFromDrawer(page: Page, definitionId: string): Promise<void> {
  await page.keyboard.press('i');
  const entry = page.locator(
    `[data-testid="parts-drawer"] button[data-definition="${definitionId}"]`,
  );
  await revealPart(entry);
  for (let i = 0; i < 400 && !(await entry.evaluate((el) => el === document.activeElement)); i++)
    await page.keyboard.press('ArrowDown');
  await expect(entry).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(canvas(page)).toBeFocused();
}

/** The Lesson's resistor and LED, without the board or Wires. */
async function loadLed(page: Page, circuit: LessonCircuit): Promise<void> {
  await loadParts(page, {
    components: circuit.components.filter((c) => c.id !== 'board'),
    wires: [],
  });
}

/** The id of the one Component of a definition on the Bench. */
async function idOf(page: Page, definitionId: string): Promise<string> {
  await expect
    .poll(async () =>
      (await circuitNow(page)).components.some((c) => c.definitionId === definitionId),
    )
    .toBe(true);
  return (await circuitNow(page)).components.find((c) => c.definitionId === definitionId)!.id;
}

/** Points the camera straight down at a point, from far enough to see the boards. */
async function lookAt(page: Page, at: { x: number; z: number }, distance = 230) {
  await page.evaluate(
    ([t, d]) =>
      window.__sparkbench!.setCamera({
        target: { x: t.x, y: 8, z: t.z },
        azimuth: 0,
        polar: 0.3,
        distance: d,
      }),
    [at, distance] as const,
  );
  await page.waitForTimeout(300);
  await expect.poll(() => page.evaluate(() => window.__sparkbench!.tweeningCount())).toBe(0);
}

/** Wires the Lesson's Wires with the Wire tool: Hole to Hole, or Hole to a header Pin. */
async function wireUp(page: Page, circuit: LessonCircuit, boardId: string): Promise<void> {
  const tool = page.getByTestId('wire-tool');
  if ((await tool.getAttribute('aria-pressed')) !== 'true') await tool.click();
  const before = (await circuitNow(page)).wires.length;
  for (const { from, to } of circuit.wires) {
    for (const end of [from, to]) {
      // Close in on each end, so a click can't snap to a Pin next to it.
      const at =
        end.type === 'pin'
          ? await pointPos(page, `@${boardId}`, end.pinId!)
          : await pointPos(page, 'bb', end.holeId!);
      await lookAt(page, at, 110);
      const p = await page.evaluate(
        ([e, b]) =>
          e.type === 'pin'
            ? window.__sparkbench!.pinClientPosition(b, e.pinId!)
            : window.__sparkbench!.holeClientPosition('bb', e.holeId!),
        [end, boardId] as const,
      );
      if (!p) throw new Error(`Can't see ${JSON.stringify(end)}`);
      await page.mouse.click(p.x, p.y);
    }
  }
  await tool.click(); // The Wire tool off again.
  await expect
    .poll(async () => (await circuitNow(page)).wires.length)
    .toBe(before + circuit.wires.length);
  // Every Wire landed where the Lesson has it.
  const ends = (r: Ref) => (r.type === 'pin' ? `pin:${r.pinId}` : `hole:${r.holeId}`);
  const made = (await circuitNow(page)).wires.map(
    (w) => `${ends(w.from as Ref)}-${ends(w.to as Ref)}`,
  );
  expect(made.sort()).toEqual(circuit.wires.map((w) => `${ends(w.from)}-${ends(w.to)}`).sort());
}

/** Runs and waits for the LED to light, then to go dark again: it blinks. */
async function expectBlinks(page: Page): Promise<void> {
  await pressRun(page);
  await expect.poll(() => ledLevel(page, 'led'), { timeout: 15_000 }).toBeGreaterThan(0.3);
  await expect.poll(() => ledLevel(page, 'led'), { timeout: 15_000 }).toBeLessThan(0.05);
  await expect.poll(() => ledLevel(page, 'led'), { timeout: 15_000 }).toBeGreaterThan(0.3);
}

// A tall window, so Holes are far enough apart on screen to hit.
test.use({ viewport: { width: 1280, height: 1100 } });

test.describe('the board family on the Bench (#165–#169)', () => {
  for (const definitionId of Object.keys(LESSONS)) {
    test(`${definitionId}: placed from the drawer, wired to an LED and Run`, async ({ page }) => {
      await openWithHooks(page);
      const circuit = lesson(definitionId);
      const reference = circuit.components.find((c) => c.id === 'board')!;
      await loadLed(page, circuit);

      if (reference.placement.type === 'board') {
        // Drop it from the drawer with its footprint centred over the Lesson's Holes.
        const holes = Object.values(reference.placement.pins).map((s) => s.holeId);
        const column = (h: string) => Number(h.slice(1));
        const cols = holes.map(column);
        const rows = holes.map((h) => h[0]!).sort();
        const corner = (r: string, c: number) => `${r}${c}`;
        const a = corner(rows[0]!, Math.min(...cols));
        const b = corner(rows.at(-1)!, Math.max(...cols));
        const mid = await pointPos(
          page,
          'bb',
          corner(rows[0]!, Math.round((Math.min(...cols) + Math.max(...cols)) / 2)),
        );
        await lookAt(page, mid, 200);
        await dragPart(page, definitionId, a, b);
        const id = await idOf(page, definitionId);
        const placed = (await circuitNow(page)).components.find((c) => c.id === id)!;
        expect(placed.placement).toMatchObject({ type: 'board', pins: reference.placement.pins });
      } else {
        // A board that sits on the Bench: Enter puts it down at the nearest free spot.
        await canvas(page).focus();
        await pickFromDrawer(page, definitionId);
        await page.keyboard.press('Enter');
      }
      const id = await idOf(page, definitionId);

      await selectInList(page, id);
      await replaceProgram(page, reference.program!);
      await expect
        .poll(async () => (await circuitNow(page)).components.find((c) => c.id === id)?.program)
        .toBe(reference.program);

      await wireUp(page, circuit, id);
      await expectBlinks(page);
    });
  }
});

test.describe('keyboard alone (#166, #180)', () => {
  test('an Uno-style board is placed on the Bench and wired to the breadboard, then F names its chip', async ({
    page,
  }) => {
    await openWithHooks(page);
    await canvas(page).focus();
    await pickFromDrawer(page, 'uno-board');
    await page.keyboard.press('Enter');
    const uno = await idOf(page, 'uno-board');
    expect((await circuitNow(page)).components.find((c) => c.id === uno)!.placement.type).toBe(
      'bench',
    );

    // H shows the Hole cursor; Enter starts a Wire; arrow keys reach the board's header.
    const bb = await boardId(page);
    await page.keyboard.press('h');
    await steer(page, bb, 'a10');
    await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.wiring()?.started)).toBe(true);
    await steer(page, `@${uno}`, 'D13');
    await expect(announced(page)).toContainText('header');
    await page.keyboard.press('Enter');
    await expect
      .poll(async () => (await circuitNow(page)).wires)
      .toEqual([
        expect.objectContaining({
          from: { type: 'hole', boardId: bb, holeId: 'a10' },
          to: { type: 'pin', componentId: uno, pinId: 'D13' },
        }),
      ]);

    // F steps through the selected board's features, starting with its chip (#180).
    await page.keyboard.press('Escape');
    await selectInList(page, uno);
    await canvas(page).focus();
    await page.keyboard.press('f');
    await expect(announced(page)).toContainText('ATmega328P microcontroller');
  });
});

test('the Library names the Nano-style board (#165)', async ({ page }) => {
  await page.goto('/library');
  await expect(
    page.locator('[data-testid="index-entry"][data-definition="microcontroller"]'),
  ).toContainText('Nano-style board (ATmega328P)');
  // Nothing on the page calls it an Arduino.
  await expect(page.locator('body')).not.toContainText(/arduino/i);
});
