import { expect, test, type Page } from '@playwright/test';
import { openWithHooks } from './circuits';
import { circuitNow, componentIn, loadParts, wire } from './helpers';

/**
 * Pin callouts (#252): a Bench aid labelling each wired board Pin with its
 * name in code, and the same names as net labels in the Schematic.
 *
 * The Nano-style board straddles the centre gap with D13 in d10 and D7 in h15.
 * D13 reaches resistor r1 through strip 10 and a Wire; D7 reaches resistor r2
 * through strip 15 and a Wire.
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

async function loadBoardCircuit(page: Page): Promise<void> {
  await loadParts(page, {
    components: [
      componentIn('mcu', 'microcontroller', boardPins()),
      componentIn('r1', 'resistor', { 1: 'e30', 2: 'e34' }, { resistance: 220 }),
      componentIn('r2', 'resistor', { 1: 'f40', 2: 'f44' }, { resistance: 220 }),
    ],
    wires: [wire('a10', 'a30'), wire('j15', 'j40')],
  });
}

const labels = (page: Page) => page.getByTestId('pin-callout');

test.describe('pin callouts (#252)', () => {
  test.beforeEach(async ({ page }) => {
    // Start with callouts off, whatever an earlier test chose.
    await page.addInitScript(() => {
      if (!sessionStorage.getItem('pin-callouts-test')) {
        localStorage.removeItem('sparkbench.pinCallouts');
        sessionStorage.setItem('pin-callouts-test', '1');
      }
    });
  });

  test('the toggle labels wired board Pins as in code, without overlaps or edits', async ({
    page,
  }) => {
    await openWithHooks(page);
    await loadBoardCircuit(page);
    const before = await circuitNow(page);
    const couldUndo = await page.evaluate(() => window.__sparkbench!.canUndo());
    await expect(labels(page)).toHaveCount(0);

    const toggle = page.getByTestId('pin-callouts-toggle');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await expect(labels(page)).toHaveCount(2);
    await expect(page.locator('[data-testid="pin-callout"][data-code="D13"]')).toBeVisible();
    await expect(page.locator('[data-testid="pin-callout"][data-code="D7"]')).toBeVisible();
    await expect(page.getByTestId('pin-callout-leader')).toHaveCount(2);

    // No two labels overlap (once both are measured and placed).
    const overlaps = () =>
      labels(page).evaluateAll((els) => {
        const [a, b] = els.map((el) => el.getBoundingClientRect());
        return a!.left < b!.right && b!.left < a!.right && a!.top < b!.bottom && b!.top < a!.bottom
          ? JSON.stringify([a, b])
          : 'none';
      });
    await expect.poll(overlaps).toBe('none');

    // Advice only: the Circuit is unchanged and no undo step was added.
    expect(await circuitNow(page)).toEqual(before);
    expect(await page.evaluate(() => window.__sparkbench!.canUndo())).toBe(couldUndo);

    // The Schematic shows the same names as net labels.
    await page.getByTestId('view-schematic').click();
    const netLabels = page.getByTestId('schematic-net-label');
    await expect(netLabels).toHaveCount(2);
    await expect(netLabels).toContainText(['D13', 'D7'].sort());
    await page.getByTestId('view-bench').click();

    // Remembered on this device.
    await page.reload();
    await page.waitForFunction(() => (window.__sparkbench?.frameCount() ?? 0) > 3);
    await expect(page.getByTestId('pin-callouts-toggle')).toHaveAttribute('aria-pressed', 'true');
  });

  test('the labels follow the camera', async ({ page }) => {
    await openWithHooks(page);
    await loadBoardCircuit(page);
    await page.getByTestId('pin-callouts-toggle').click();
    const label = page.locator('[data-testid="pin-callout"][data-code="D13"]');
    await expect(label).toBeVisible();
    const before = await label.boundingBox();
    await page.evaluate(() => {
      const hooks = window.__sparkbench!;
      const camera = hooks.getCamera();
      hooks.setCamera({ azimuth: camera.azimuth + 30 });
    });
    await expect.poll(async () => (await label.boundingBox())?.x).not.toBe(before?.x);
  });

  test('the toggle works from the keyboard', async ({ page }) => {
    await openWithHooks(page);
    const toggle = page.getByTestId('pin-callouts-toggle');
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });
});
