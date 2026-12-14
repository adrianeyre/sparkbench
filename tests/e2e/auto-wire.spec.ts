import { expect, test, type Page } from '@playwright/test';
import type { Circuit } from '../../src/model/circuit';
import { ledCircuit, load, openWithHooks } from './circuits';
import { boardId, circuitNow, topView } from './helpers';

/** The LED Circuit without the Wire from the LED's cathode strip to the − rail. */
function openCathode(): Circuit {
  const base = ledCircuit();
  return { ...base, wires: base.wires.filter((w) => w.id !== 'w2') };
}

const wireCount = async (page: Page) => (await circuitNow(page)).wires.length;

async function turnAssistOn(page: Page) {
  const toggle = page.getByTestId('auto-wire-toggle');
  await toggle.check();
  await expect(toggle).toBeChecked();
}

/**
 * A client point 0.4 of a pitch right of and below a Hole: about 1.4 mm from it,
 * nearer it than any other Hole, but outside the usual Wire-end snap.
 */
async function nearHole(page: Page, column: number, row: string) {
  const board = await boardId(page);
  const at = (h: string) =>
    page.evaluate(([b, id]) => window.__sparkbench!.holeClientPosition(b, id), [board, h] as const);
  const nextRow = String.fromCharCode(row.charCodeAt(0) + 1);
  const p = (await at(`${row}${column}`))!;
  const right = (await at(`${row}${column + 1}`))!;
  const below = (await at(`${nextRow}${column}`))!;
  return {
    x: p.x + 0.4 * (right.x - p.x) + 0.4 * (below.x - p.x),
    y: p.y + 0.4 * (right.y - p.y) + 0.4 * (below.y - p.y),
  };
}

async function wireNear(page: Page) {
  const tool = page.getByTestId('wire-tool');
  if ((await tool.getAttribute('aria-pressed')) !== 'true') await tool.click();
  for (const [column, row] of [
    [30, 'a'],
    [34, 'a'],
  ] as const) {
    const p = await nearHole(page, column, row);
    await page.mouse.click(p.x, p.y);
  }
}

test.describe('auto-wire assist (#115)', () => {
  test('a Wire ended near a Hole snaps to it with the assist on, and not with it off', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
    await topView(page, { x: -20, y: 8, z: 0 });
    const before = await wireCount(page);

    // Off (the default): clicks between Holes don't make a Wire.
    await wireNear(page);
    await page.keyboard.press('Escape');
    expect(await wireCount(page)).toBe(before);

    await turnAssistOn(page);
    await wireNear(page);
    await expect.poll(() => wireCount(page)).toBe(before + 1);
    const added = (await circuitNow(page)).wires.at(-1)!;
    expect(added.from).toMatchObject({ type: 'hole', holeId: 'a30' });
    expect(added.to).toMatchObject({ type: 'hole', holeId: 'a34' });
  });

  test('accepting the suggestion adds the Wire as an undoable step; dismissing changes nothing', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, openCathode());
    await turnAssistOn(page);
    const suggestion = page.getByTestId('wire-suggestion');
    await expect(suggestion).toContainText('LED');
    await expect(suggestion).toContainText('− rail');
    // Drawn as a Ghost Wire, not added to the Circuit.
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.ghostCount()))
      .toBeGreaterThan(0);
    const before = await circuitNow(page);
    const undo = page.getByRole('button', { name: /^Undo/ });

    // Accept: one Wire from the LED's cathode strip to the − rail, as an undoable command.
    await page.getByTestId('wire-suggestion-accept').click();
    await expect.poll(() => wireCount(page)).toBe(before.wires.length + 1);
    await expect(suggestion).toHaveCount(0);
    const net = (key: string) => page.evaluate((k) => window.__sparkbench!.netOf(k), key);
    expect(await net('pin:led:cathode')).toBe(await net('pin:supply:negative'));
    await expect(undo).toHaveAccessibleName('Undo add wire');
    await undo.click();
    await expect.poll(() => circuitNow(page)).toEqual(before);
    await expect(suggestion).toBeVisible();

    // Dismiss: the Circuit is unchanged and no undo step is added.
    const undoName = await undo.evaluate((b) => b.getAttribute('aria-label') ?? b.textContent);
    await page.getByTestId('wire-suggestion-dismiss').click();
    await expect(suggestion).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.ghostCount())).toBe(0);
    expect(await circuitNow(page)).toEqual(before);
    expect(await undo.evaluate((b) => b.getAttribute('aria-label') ?? b.textContent)).toBe(
      undoName,
    );
  });

  test('exam mode shows no suggestions and no snapping', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('sparkbench.learning.mode', 'exam');
      localStorage.setItem('sparkbench.autoWire', 'on');
    });
    await openWithHooks(page);
    await load(page, openCathode());
    await expect(page.getByTestId('auto-wire-toggle')).toBeChecked();
    await expect(page.getByTestId('auto-wire-toggle')).toHaveAccessibleDescription(/exam mode/i);
    await page.waitForTimeout(300);
    await expect(page.getByTestId('wire-suggestion')).toHaveCount(0);
    expect(await page.evaluate(() => window.__sparkbench!.ghostCount())).toBe(0);
    await topView(page, { x: -20, y: 8, z: 0 });
    const before = await wireCount(page);
    await wireNear(page);
    await page.keyboard.press('Escape');
    expect(await wireCount(page)).toBe(before);
  });
});
