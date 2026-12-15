import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun, runState, selectInList } from './circuits';
import {
  componentIn,
  expectNoSeriousAxeViolations,
  componentAt,
  ledLevel,
  loadParts,
  dragPart,
  topView,
  viewAround,
  wire,
  choose,
} from './helpers';

/**
 * The microcontroller Board (#99), its code editor (#100), the Serial monitor
 * (#101) and the example sketches (#102).
 *
 * The Board straddles the centre gap with D13 in column 10: its near header
 * is in row d, its far header in row h.
 *
 *   column:  10  11  12 13 14 15 16 17 18 19 20 21  22 23  24
 *   row d:   D13 3V3 ·  A0 A1 A2 A3 A4 A5 ·  ·  5V  ·  GND VIN
 *   row h:   D12 D11 D10 D9 D8 D7 D6 D5 D4 D3 D2 GND ·  D0  D1
 */
const NEAR = ['D13', '3V3', '', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', '', '', '5V', '', 'GND', 'VIN'];
const FAR = [
  'D12',
  'D11',
  'D10',
  'D9',
  'D8',
  'D7',
  'D6',
  'D5',
  'D4',
  'D3',
  'D2',
  'GND2',
  '',
  'D0',
  'D1',
];

function boardPins(column = 10): Record<string, string> {
  const pins: Record<string, string> = {};
  NEAR.forEach((p, i) => p && (pins[p] = `d${column + i}`));
  FAR.forEach((p, i) => p && (pins[p] = `h${column + i}`));
  return pins;
}

/** The Board with a program, an LED and 220 Ω resistor from D13 to GND. */
function blinkParts(program?: string) {
  const board = componentIn('mcu', 'microcontroller', boardPins());
  return {
    components: [
      program === undefined ? board : { ...board, program },
      componentIn('r1', 'resistor', { 1: 'e30', 2: 'e34' }, { resistance: 220 }),
      componentIn('led', 'led', { anode: 'c34', cathode: 'c35' }, { colour: 'red' }),
    ],
    wires: [wire('a10', 'a30'), wire('a35', 'a23')],
  };
}

const editorContent = (page: Page) => page.getByTestId('code-editor-content');

/** Selects all the editor's text and types `text` in its place. */
async function replaceProgram(page: Page, text: string): Promise<void> {
  await editorContent(page).click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText(text);
}

const programNow = (page: Page) =>
  page.evaluate(
    () => window.__sparkbench!.circuit().components.find((c) => c.id === 'mcu')?.program,
  );

const SERIAL_PROGRAM = `int n = 0;
void setup() {
  Serial.begin(9600);
}
void loop() {
  Serial.println(n);
  n = n + 1;
  delay(100);
}
`;

test.describe('microcontroller Board (#99)', () => {
  test('a Board placed from the drawer runs the default Blink on an LED wired to D13', async ({
    page,
  }) => {
    await openWithHooks(page);
    await loadParts(page, {
      components: blinkParts().components.slice(1),
      wires: blinkParts().wires,
    });
    await topView(page);
    // The drawer lists the Board; dropped across the centre gap it plugs into rows d and h.
    await dragPart(page, 'microcontroller', 'd10', 'h24');
    const board = await page.evaluate(() =>
      window.__sparkbench!.circuit().components.find((c) => c.definitionId === 'microcontroller'),
    );
    expect(board).toBeDefined();
    const placed = board!.placement as { type: string; pins: Record<string, { holeId: string }> };
    expect(placed.type).toBe('board');
    // Wherever it landed, wire D13 to the resistor and GND to the LED's cathode.
    const d13 = placed.pins.D13!.holeId.replace(/^[a-e]/, 'a');
    const gnd = placed.pins.GND!.holeId.replace(/^[a-e]/, 'a');
    await page.evaluate(
      ([d, g]) => {
        const hooks = window.__sparkbench!;
        const c = hooks.circuit();
        const hole = (holeId: string) => ({ type: 'hole' as const, boardId: 'bb', holeId });
        window.__sparkbenchSim!.load({
          ...c,
          wires: [
            { id: 'w-sig', from: hole(d), to: hole('a30'), bendPoints: [], colour: '#f4c430' },
            { id: 'w-gnd', from: hole('a35'), to: hole(g), bendPoints: [], colour: '#1d1d1d' },
          ],
        } as never);
      },
      [d13, gnd] as const,
    );

    await pressRun(page);
    // Blink: one second on, one second off. Both states are seen within a few seconds.
    await expect.poll(() => ledLevel(page, 'led'), { timeout: 15_000 }).toBeGreaterThan(0.3);
    await expect.poll(() => ledLevel(page, 'led'), { timeout: 15_000 }).toBeLessThan(0.05);
    await expect.poll(() => ledLevel(page, 'led'), { timeout: 15_000 }).toBeGreaterThan(0.3);
  });
});

test.describe('code editor (#100)', () => {
  test('selecting the Board opens the editor, loaded lazily', async ({ page }) => {
    await openWithHooks(page);
    const editorChunks = () =>
      page.evaluate(() =>
        performance
          .getEntriesByType('resource')
          .map((e) => e.name)
          .filter((n) => /\/CodeEditor-[\w-]+\.js$/.test(n)),
      );
    await loadParts(page, blinkParts());
    // Nothing selected: the editor chunk has not loaded.
    expect(await editorChunks()).toEqual([]);
    await expect(page.getByTestId('code-panel')).toHaveCount(0);

    await selectInList(page, 'mcu');
    await expect(page.getByTestId('code-panel')).toBeVisible();
    await expect(editorContent(page)).toContainText('digitalWrite(LED_BUILTIN, HIGH)');
    expect((await editorChunks()).length).toBeGreaterThan(0);
  });

  test('a syntax error shows on its line and stops the Run', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, blinkParts());
    await selectInList(page, 'mcu');
    await replaceProgram(page, 'void setup() {\n  pinMode(13, OUTPUT)\n}\nvoid loop() {}\n');
    await expect.poll(() => programNow(page)).toContain('OUTPUT)\n}');
    // An inline marker on the line and an entry in the Problems list.
    await expect(page.locator('.cm-lint-marker-error')).toHaveCount(1);
    await expect(page.getByTestId('code-problems')).toContainText(/Line 3/);

    await page.getByTestId('run-toggle').click();
    await expect(page.getByTestId('program-check')).toBeVisible();
    await expect(page.getByTestId('program-check')).toContainText(/Line 3/);
    expect(await runState(page)).not.toBe('running');

    // Fixing it clears the error, and the Run starts.
    await replaceProgram(page, 'void setup() {\n  pinMode(13, OUTPUT);\n}\nvoid loop() {}\n');
    await expect(page.getByTestId('code-no-problems')).toBeVisible();
    await expect(page.getByTestId('program-check')).toHaveCount(0);
    await pressRun(page);
    await expect.poll(() => runState(page)).toBe('running');
  });

  test('Undo restores the program, and editing during a Run ends it', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, blinkParts());
    await selectInList(page, 'mcu');
    await expect(editorContent(page)).toContainText('delay(1000)');
    const before = await programNow(page);

    await pressRun(page);
    await expect.poll(() => runState(page)).toBe('running');
    await replaceProgram(page, 'void setup() {}\nvoid loop() {}\n');
    // The edit is a structural change: the Run ends.
    await expect.poll(() => runState(page)).toBe('idle');
    await expect.poll(() => programNow(page)).toBe('void setup() {}\nvoid loop() {}\n');

    // Leaving the editor and pressing Undo puts the program back.
    await page.getByRole('button', { name: /^Undo/ }).click();
    await expect.poll(() => programNow(page)).toBe(before);
    await expect(editorContent(page)).toContainText('delay(1000)');
    // Redo from inside the editor uses the same history.
    await editorContent(page).click();
    await page.keyboard.press('ControlOrMeta+Shift+KeyZ');
    await expect.poll(() => programNow(page)).toBe('void setup() {}\nvoid loop() {}\n');
  });

  test('the editor is reachable and escapable by keyboard, and passes axe', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, blinkParts());
    await selectInList(page, 'mcu');
    const content = editorContent(page);
    await expect(content).toBeVisible();
    await expect(content).toHaveAccessibleName(/Program/);

    // Tab in from the file tools before it (#224); Tab inside indents; Escape then Tab leaves.
    await page.getByTestId('code-file-add').focus();
    await page.keyboard.press('Tab');
    await expect(content).toBeFocused();
    await page.keyboard.press('ControlOrMeta+End');
    await page.keyboard.press('Tab');
    await expect(content).toBeFocused();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Tab');
    await expect(content).not.toBeFocused();

    const results = await new AxeBuilder({ page }).include('[data-testid="code-panel"]').analyze();
    await expectNoSeriousAxeViolations(results);
  });
});

test.describe('Serial monitor (#101)', () => {
  test('Serial output shows during a Run and Reset clears it', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, blinkParts(SERIAL_PROGRAM));
    await page.getByTestId('serial-toggle').click();
    await selectInList(page, 'mcu');
    const log = page.getByTestId('serial-log');
    await expect(log).toBeVisible();
    await expect(log).toHaveAttribute('role', 'log');

    await pressRun(page);
    await expect(page.getByTestId('serial-line').first()).toContainText('0');
    await expect.poll(() => page.getByTestId('serial-line').count()).toBeGreaterThan(3);
    await expect(page.getByTestId('serial-line').nth(2)).toContainText('2');

    const results = await new AxeBuilder({ page }).include('[data-testid="serial-log"]').analyze();
    await expectNoSeriousAxeViolations(results);

    await page.getByTestId('run-reset').click();
    await expect(page.getByTestId('serial-line')).toHaveCount(0);
  });

  test('a runtime error stops the program and says where', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(
      page,
      blinkParts('int z = 0;\nvoid setup() {}\nvoid loop() {\n  int x = 10 / z;\n}\n'),
    );
    await page.getByTestId('serial-toggle').click();
    await selectInList(page, 'mcu');
    await pressRun(page);
    await expect(page.getByTestId('serial-error')).toContainText(/line 4/i);
    await expect(page.getByTestId('code-runtime-error')).toContainText(/zero/i);
  });
});

test.describe('example sketches (#102)', () => {
  async function openExample(page: Page, id: string) {
    await choose(page.getByTestId('code-example-select'), id);
    await page.getByTestId('code-example-open').click();
    await expect(page.getByTestId('code-panel')).toBeVisible();
  }

  test('each example opens its Circuit and runs', async ({ page }) => {
    test.setTimeout(120_000);
    await openWithHooks(page);
    await loadParts(page, blinkParts());
    await selectInList(page, 'mcu');

    // Blink: the LED goes on and off.
    await openExample(page, 'blink');
    await viewAround(page, 'e30');
    await pressRun(page);
    await expect.poll(() => ledLevel(page, 'led'), { timeout: 15_000 }).toBeGreaterThan(0.3);
    await expect.poll(() => ledLevel(page, 'led'), { timeout: 15_000 }).toBeLessThan(0.05);

    // Button: a press toggles the LED.
    await openExample(page, 'button');
    await expect.poll(() => runState(page)).toBe('idle');
    await pressRun(page);
    await expect.poll(() => runState(page)).toBe('running');
    expect(await ledLevel(page, 'led')).toBeLessThan(0.05);
    await viewAround(page, 'e41', 160);
    const btn = await componentAt(page, 'button');
    await page.mouse.move(btn.x, btn.y);
    await page.mouse.down();
    await page.waitForTimeout(300);
    await page.mouse.up();
    await expect.poll(() => ledLevel(page, 'led'), { timeout: 10_000 }).toBeGreaterThan(0.3);

    // Fade: the LED's brightness rises and falls (drawn brightness is perceptual, so
    // the dimmest steps still glow a little).
    await openExample(page, 'fade');
    await pressRun(page);
    const levels: number[] = [];
    await expect
      .poll(
        async () => {
          levels.push(await ledLevel(page, 'led'));
          return Math.max(...levels) - Math.min(...levels);
        },
        { timeout: 15_000, intervals: [100] },
      )
      .toBeGreaterThan(0.4);

    // Potentiometer: the Serial monitor prints the reading.
    await openExample(page, 'potentiometer');
    if ((await page.getByTestId('serial-log').count()) === 0)
      await page.getByTestId('code-serial-toggle').click();
    await pressRun(page);
    await expect(page.getByTestId('serial-line').first()).toHaveText(/\b5\d\d\b/, {
      timeout: 15_000,
    });

    // Servo: the arm sweeps.
    await openExample(page, 'servo');
    await pressRun(page);
    const angle = () => page.evaluate(() => window.__sparkbench!.servoAngle('servo') ?? 0);
    await expect.poll(angle, { timeout: 15_000 }).toBeGreaterThan(80);
  });
});
