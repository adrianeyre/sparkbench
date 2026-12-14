import { readFile } from 'node:fs/promises';

import { expect, test, type Page } from '@playwright/test';

import { ledCircuit, load, openWithHooks, runFor, topView } from './circuits';

/** #82: the Schematic view and the Bench/Schematic toggle. #121: Schematic export. */

const symbol = (page: Page, componentId: string) =>
  page.locator(`[data-testid="schematic-symbol"][data-component-id="${componentId}"]`);

/** The `componentId:pinId` keys of the Schematic net a Pin is drawn in. */
const netOf = async (page: Page, pinKey: string) => {
  const pins = await page
    .getByTestId('schematic-net')
    .evaluateAll(
      (nets, key) =>
        nets.map((n) => n.getAttribute('data-pins') ?? '').find((p) => p.split(' ').includes(key)),
      pinKey,
    );
  return (pins ?? '').split(' ').filter(Boolean);
};

/** PNG width and height from its IHDR chunk. */
const pngSize = (bytes: Buffer) => {
  expect(bytes.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
};

async function showSchematic(page: Page) {
  await page.getByTestId('view-schematic').click();
  await expect(page.getByTestId('schematic-view')).toBeVisible();
}

test.describe('Schematic view (#82)', () => {
  test('selecting the LED on the Bench highlights its symbol, and selecting a symbol selects on the Bench', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
    await topView(page);
    // Click the LED in the 3D Bench.
    const at = await page.evaluate(() => window.__sparkbench!.componentClientPosition('led'));
    expect(at).not.toBeNull();
    await page.mouse.click(at!.x, at!.y);
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.selected())).toBe('led');

    await showSchematic(page);
    await expect(symbol(page, 'led')).toHaveAttribute('aria-pressed', 'true');
    await expect(symbol(page, 'resistor')).toHaveAttribute('aria-pressed', 'false');

    // And the other way: choose the resistor's symbol, then go back to the Bench.
    await symbol(page, 'resistor').click();
    await expect(symbol(page, 'resistor')).toHaveAttribute('aria-pressed', 'true');
    await expect(symbol(page, 'led')).toHaveAttribute('aria-pressed', 'false');
    await page.getByTestId('view-bench').click();
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.selected())).toBe('resistor');
  });

  test("moving a resistor leg to another Hole updates the Schematic's connections", async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
    await showSchematic(page);
    // Resistor a10–a14, LED anode b14: resistor pin 2 and the LED anode share a net.
    expect(await netOf(page, 'resistor:2')).toContain('led:anode');

    // Move the resistor's second leg from a14 to a12 (an empty column): the link is broken.
    await page.evaluate(() =>
      window.__sparkbenchSim!.apply({
        type: 'moveComponent',
        componentId: 'resistor',
        placement: {
          type: 'board',
          boardId: 'bb',
          pins: { '1': { type: 'hole', holeId: 'a10' }, '2': { type: 'hole', holeId: 'a12' } },
        },
      }),
    );
    await expect.poll(() => netOf(page, 'resistor:2')).toEqual(['resistor:2']);
    await expect.poll(() => netOf(page, 'led:anode')).toEqual(['led:anode']);
    // Moving it back joins them again.
    await page.evaluate(() =>
      window.__sparkbenchSim!.apply({
        type: 'moveComponent',
        componentId: 'resistor',
        placement: {
          type: 'board',
          boardId: 'bb',
          pins: { '1': { type: 'hole', holeId: 'a10' }, '2': { type: 'hole', holeId: 'a14' } },
        },
      }),
    );
    await expect.poll(() => netOf(page, 'resistor:2')).toContain('led:anode');
  });

  test('the view toggle works from the keyboard and announces the active view', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
    const toggle = page.getByRole('group', { name: 'Circuit view' });
    await expect(toggle.getByRole('button', { name: 'Bench' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await page.getByTestId('view-bench').focus();
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('view-schematic')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('view-schematic')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('view-bench')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByRole('status').filter({ hasText: 'Schematic view shown' })).toHaveCount(
      1,
    );
    await expect(page.getByTestId('schematic-view')).toBeVisible();
    await expect(page.locator('canvas.bench-canvas')).toBeHidden();

    // Symbols are reachable and named for screen readers.
    await symbol(page, 'led').focus();
    await expect(symbol(page, 'led')).toHaveAccessibleName(/^LED1: .*LED/);
    await page.keyboard.press('Enter');
    await expect(symbol(page, 'led')).toHaveAttribute('aria-pressed', 'true');

    await page.getByTestId('view-bench').focus();
    await page.keyboard.press('Space');
    await expect(page.getByRole('status').filter({ hasText: 'Bench view shown' })).toHaveCount(1);
    await expect(page.locator('canvas.bench-canvas')).toBeVisible();
  });

  test('shows live values on each symbol in Explain mode during a Run', async ({ page }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
    await runFor(page, 0.1);
    await page.getByTestId('explain-toggle').click();
    await showSchematic(page);
    const live = symbol(page, 'resistor').getByTestId('schematic-live');
    // About 7 V across 470 Ω, about 15 mA through it.
    await expect(live).toHaveText(/^\d\.\d\d V · \d+\.\d+ mA$/);
    await expect(symbol(page, 'resistor')).toHaveAccessibleName(/V · .*mA/);
    // Explain mode off: no live values.
    await page.getByTestId('explain-toggle').click();
    await expect(page.getByTestId('schematic-live')).toHaveCount(0);
  });
});

test.describe('Schematic export (#121)', () => {
  test('SVG export is valid SVG with every Component symbol', async ({ page }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
    await showSchematic(page);
    const download = page.waitForEvent('download');
    await page.getByTestId('schematic-export-svg').click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('sparkbench-schematic.svg');
    const text = await readFile((await file.path())!, 'utf8');
    const result = await page.evaluate((svg) => {
      const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
      return {
        error: doc.querySelector('parsererror')?.textContent ?? null,
        root: doc.documentElement.localName,
        namespace: doc.documentElement.namespaceURI,
        symbols: [...doc.querySelectorAll('g[data-component-id]')].map((g) => ({
          id: g.getAttribute('data-component-id'),
          paths: g.querySelectorAll('path').length,
          label: g.querySelector('text.designator')?.textContent,
        })),
        nets: doc.querySelectorAll('g[data-net]').length,
      };
    }, text);
    expect(result.error).toBeNull();
    expect(result.root).toBe('svg');
    expect(result.namespace).toBe('http://www.w3.org/2000/svg');
    expect(result.symbols.map((s) => s.id).sort()).toEqual(['led', 'resistor', 'supply']);
    for (const s of result.symbols) expect(s.paths, s.id!).toBeGreaterThan(0);
    expect(result.symbols.map((s) => s.label).sort()).toEqual(['BT1', 'LED1', 'R1']);
    expect(result.nets).toBeGreaterThanOrEqual(3);
  });

  test('PNG export downloads at the documented resolution: 2 pixels per Schematic unit', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
    await showSchematic(page);
    const viewBox = (await page.getByTestId('schematic-svg').getAttribute('viewBox'))!
      .split(' ')
      .map(Number);
    const expected = { width: Math.ceil(viewBox[2]! * 2), height: Math.ceil(viewBox[3]! * 2) };
    await expect(page.getByTestId('schematic-png-size')).toHaveText(
      `PNG: ${expected.width} × ${expected.height} pixels`,
    );
    const download = page.waitForEvent('download');
    await page.getByTestId('schematic-export-png').click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('sparkbench-schematic.png');
    expect(pngSize(await readFile((await file.path())!))).toEqual(expected);
  });

  test('the mouse wheel zooms in and out', async ({ page }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
    await showSchematic(page);
    const svg = page.getByTestId('schematic-svg');
    const width = async () => (await svg.boundingBox())!.width;
    const start = await width();
    const area = (await page.getByTestId('schematic-scroll').boundingBox())!;
    await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
    await page.mouse.wheel(0, -300);
    await expect.poll(width).toBeGreaterThan(start * 1.3);
    await page.mouse.wheel(0, 600);
    await expect.poll(width).toBeLessThan(start);
  });
});
