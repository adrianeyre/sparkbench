import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun, selectInList } from './circuits';
import { componentIn, loadParts } from './helpers';

/**
 * The Serial plotter (#250): beside the Serial monitor, it plots the numbers a
 * Board prints, from C's `Serial.print` and Python's `print`, and its data
 * table shows the recent points.
 */
const WCAG_22_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Header Pins in breadboard Holes, as in microcontroller.spec.ts and pico-python.spec.ts. */
function pins(near: readonly string[], far: readonly string[], column = 10) {
  const holes: Record<string, string> = {};
  near.forEach((p, i) => p && (holes[p] = `d${column + i}`));
  far.forEach((p, i) => p && (holes[p] = `h${column + i}`));
  return holes;
}
const MCU_NEAR = [
  'D13',
  '3V3',
  '',
  'A0',
  'A1',
  'A2',
  'A3',
  'A4',
  'A5',
  '',
  '',
  '5V',
  '',
  'GND',
  'VIN',
];
const MCU_FAR = [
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
const PICO_NEAR = [
  'GP0',
  'GP1',
  'GND',
  'GP2',
  'GP3',
  'GP4',
  'GP5',
  'GND_2',
  'GP6',
  'GP7',
  'GP8',
  'GP9',
];

/** Two labelled series, each line printed in pieces (so partial lines are buffered). */
const C_PROGRAM = `int n = 0;
void setup() {
  Serial.begin(9600);
}
void loop() {
  Serial.print("up:");
  Serial.print(n);
  Serial.print(",down:");
  Serial.println(100 - n);
  n = n + 1;
  delay(100);
}
`;

const PYTHON_PROGRAM = `import time

n = 0
while True:
    print(n, n * 2)
    n += 1
    time.sleep(0.1)
`;

const plotter = (page: Page) => page.getByTestId('serial-plotter');
const rows = (page: Page) => page.getByTestId('serial-plotter-row');

async function openPlotter(page: Page, board: string): Promise<void> {
  await page.getByTestId('serial-toggle').click();
  await selectInList(page, board);
  await page.getByTestId('serial-plotter-toggle').click();
  await expect(page.getByTestId('serial-plotter-toggle')).toHaveAttribute('aria-pressed', 'true');
  await expect(plotter(page)).toBeVisible();
}

test.describe('Serial plotter (#250)', () => {
  test('plots labelled values from Serial.print and shows them in the data table', async ({
    page,
  }) => {
    await openWithHooks(page);
    await loadParts(page, {
      components: [
        { ...componentIn('mcu', 'microcontroller', pins(MCU_NEAR, MCU_FAR)), program: C_PROGRAM },
      ],
      wires: [],
    });
    await openPlotter(page, 'mcu');
    await expect(page.getByTestId('serial-plotter-empty')).toBeVisible();

    await pressRun(page);
    const chart = page.getByTestId('serial-plotter-chart');
    await expect
      .poll(() => plotter(page).locator('figure').getAttribute('data-points'))
      .not.toBe('0');
    await expect(chart).toHaveAttribute('role', 'img');
    await expect(chart).toHaveAttribute('aria-label', /2 series/);
    await expect(page.getByTestId('serial-plotter-legend')).toContainText('up:');
    await expect(page.getByTestId('serial-plotter-legend')).toContainText('down:');

    // The data table: one column per series, updating as points arrive.
    const toggle = page.getByTestId('serial-plotter-table-toggle');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const table = page.getByTestId('serial-plotter-table');
    await expect(table.locator('thead th')).toHaveText(['Point', 'Time (s)', 'up', 'down']);
    await expect.poll(() => rows(page).count()).toBeGreaterThan(2);
    // Newest first; each row's values add up to 100 (up:n, down:100 − n).
    // Read the row in one go: the table moves on as points arrive, so two reads could
    // take `up` from one point and `down` from the next.
    const [, up, down] = await rows(page)
      .first()
      .locator('td')
      .evaluateAll((cells) => cells.map((cell) => cell.textContent?.trim() ?? ''));
    expect(Number(up) + Number(down)).toBe(100);

    // Pause holds the table; Resume follows again.
    await page.getByTestId('serial-plotter-pause').click();
    await expect(page.getByTestId('serial-plotter-pause')).toHaveAttribute('aria-pressed', 'true');
    const held = await rows(page).first().locator('th').innerText();
    await page.waitForTimeout(600);
    await expect(rows(page).first().locator('th')).toHaveText(held);
    await page.getByTestId('serial-plotter-pause').click();
    await expect.poll(() => rows(page).first().locator('th').innerText()).not.toBe(held);

    // A fixed Y axis.
    await page.getByTestId('serial-plotter-fixed').check();
    await page.getByTestId('serial-plotter-min').fill('0');
    await page.getByTestId('serial-plotter-max').fill('100');
    await expect(chart).toHaveAttribute('aria-label', /from 0 to 100/);

    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      const results = await new AxeBuilder({ page })
        .withTags(WCAG_22_AA)
        .include('[data-testid="serial-plotter"]')
        .analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    }

    // Clear empties it; Reset does too.
    await page.getByTestId('serial-plotter-clear').click();
    await page.getByTestId('run-reset').click();
    await expect(rows(page)).toHaveCount(0);
    await expect(page.getByTestId('serial-plotter-empty')).toBeVisible();
  });

  test('plots Python print output, naming unlabelled values by position', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, {
      components: [
        {
          ...componentIn('pico', 'pico-board', pins(PICO_NEAR, [])),
          program: PYTHON_PROGRAM,
          programLanguage: 'python',
        },
      ],
      wires: [],
    });
    await openPlotter(page, 'pico');
    await pressRun(page);
    await page.getByTestId('serial-plotter-table-toggle').click();
    const table = page.getByTestId('serial-plotter-table');
    await expect(table.locator('thead th')).toHaveText(['Point', 'Time (s)', 'value 1', 'value 2']);
    await expect.poll(() => rows(page).count()).toBeGreaterThan(2);
    const cells = rows(page).nth(1).locator('td');
    expect(Number(await cells.nth(2).innerText())).toBe(2 * Number(await cells.nth(1).innerText()));
  });
});
