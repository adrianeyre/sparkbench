import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun, runState, selectInList } from './circuits';
import {
  choose,
  componentIn,
  expectNoSeriousAxeViolations,
  ledLevel,
  loadParts,
  wire,
} from './helpers';

/**
 * The Pico-style board (#169 minimum) running MicroPython (#177): its Program
 * is C by default (#215), can be switched to Python in the code panel, and a
 * MicroPython Program blinks an LED and prints to the Serial monitor.
 *
 * The board straddles the centre gap from column 10: its near header (GP0 …
 * GP15) in row d, its far header (VBUS … GP16) in row i.
 */
const NEAR = ['GP0', 'GP1', 'GND', 'GP2', 'GP3', 'GP4', 'GP5', 'GND_2', 'GP6', 'GP7', 'GP8', 'GP9'];

function picoPins(column = 10): Record<string, string> {
  const pins: Record<string, string> = {};
  NEAR.forEach((p, i) => (pins[p] = `d${column + i}`));
  return pins;
}

/** GP9 (d21) → 220 Ω → LED → GND (d12). */
function picoParts(program?: string, language?: 'python' | 'c') {
  const board = componentIn('pico', 'pico-board', picoPins());
  return {
    components: [
      {
        ...board,
        ...(program !== undefined && { program }),
        ...(language !== undefined && { programLanguage: language }),
      },
      componentIn('r1', 'resistor', { 1: 'e40', 2: 'e44' }, { resistance: 220 }),
      componentIn('led', 'led', { anode: 'c44', cathode: 'c45' }, { colour: 'red' }),
    ],
    wires: [wire('a21', 'a40'), wire('a45', 'a12')],
  };
}

const BLINK = `from machine import Pin
import time

led = Pin(9, Pin.OUT)
n = 0
while True:
    led.toggle()
    print(f"blink {n}")
    n += 1
    time.sleep(0.5)
`;

const editorContent = (page: Page) => page.getByTestId('code-editor-content');
const picoNow = (page: Page) =>
  page.evaluate(() => window.__sparkbench!.circuit().components.find((c) => c.id === 'pico'));

test.describe('Pico-style board in Python (#177)', () => {
  test('a MicroPython Program blinks an LED and prints to the Serial monitor', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, picoParts(BLINK, 'python'));
    await page.getByTestId('serial-toggle').click();
    await selectInList(page, 'pico');
    await expect(editorContent(page)).toContainText('led.toggle()');
    await pressRun(page);
    await expect.poll(() => runState(page)).toBe('running');
    await expect(page.getByTestId('serial-line').first()).toContainText('blink 0');
    await expect.poll(() => ledLevel(page, 'led'), { timeout: 15_000 }).toBeGreaterThan(0.3);
    await expect.poll(() => ledLevel(page, 'led'), { timeout: 15_000 }).toBeLessThan(0.05);
  });

  test('the Program is C by default and can be switched to Python, and Undo switches back', async ({
    page,
  }) => {
    await openWithHooks(page);
    await loadParts(page, picoParts());
    await selectInList(page, 'pico');
    const language = page.getByTestId('code-language-select');
    await expect(language).toContainText('C');
    await expect(editorContent(page)).toContainText('digitalWrite(LED_BUILTIN, HIGH)');

    await choose(language, 'python');
    await expect.poll(async () => (await picoNow(page))?.programLanguage).toBe('python');
    await expect(editorContent(page)).toContainText('Pin(25, Pin.OUT)');

    await page.getByRole('button', { name: /^Undo/ }).click();
    await expect.poll(async () => (await picoNow(page))?.programLanguage).toBeUndefined();
    await expect(editorContent(page)).toContainText('digitalWrite(LED_BUILTIN, HIGH)');

    const results = await new AxeBuilder({ page }).include('[data-testid="code-panel"]').analyze();
    await expectNoSeriousAxeViolations(results);
  });

  test('a class is an error naming the feature and its line', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, picoParts('import time\n\nclass Foo:\n    pass\n', 'python'));
    await selectInList(page, 'pico');
    await expect(page.getByTestId('code-problems')).toContainText(/Line 3/);
    await expect(page.getByTestId('code-problems')).toContainText(/class definition/);
    await page.getByTestId('run-toggle').click();
    await expect(page.getByTestId('program-check')).toContainText(/Line 3/);
    expect(await runState(page)).not.toBe('running');
  });
});
