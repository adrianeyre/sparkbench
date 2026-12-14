import { expect, test, type Page } from '@playwright/test';
import { ledCircuit, load, openWithHooks, runFor, runState, simTime } from './circuits';
import { circuitNow } from './helpers';

const hooks = (page: Page) => ({
  visibleWires: () => page.evaluate(() => window.__sparkbench!.visibleWireCount()),
  strips: () => page.evaluate(() => window.__sparkbench!.visibleStripCount()),
});

test.describe('hide wires and ghost board (#81)', () => {
  test('hiding Wires changes neither the Circuit nor the Run', async ({ page }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
    const h = hooks(page);
    await expect.poll(h.visibleWires).toBe(4);
    await runFor(page, 0.05);
    const before = await circuitNow(page);

    const toggle = page.getByTestId('hide-wires-toggle');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(h.visibleWires).toBe(0);
    // The Run carries on: simulated time still moves, and the LED is still lit.
    expect(await runState(page)).toMatch(/running/i);
    const t = await simTime(page);
    await expect.poll(() => simTime(page)).toBeGreaterThan(t);
    expect(await page.evaluate(() => window.__sparkbench!.ledLevel('led'))).toBeGreaterThan(0);
    expect(await circuitNow(page)).toEqual(before);
    expect(await page.evaluate(() => window.__sparkbench!.wireObjectCount())).toBe(4);

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(h.visibleWires).toBe(4);
    expect(await runState(page)).toMatch(/running/i);
  });

  test("the ghost board shows the breadboard's internal strips", async ({ page }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
    const h = hooks(page);
    expect(await h.strips()).toBe(0);
    const toggle = page.getByTestId('ghost-board-toggle');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    // A full-size breadboard: 63 columns × 2 halves, plus 4 power rails.
    await expect.poll(h.strips).toBe(130);
    expect(await page.evaluate(() => window.__sparkbench!.ghostBoard())).toBe(true);
    await toggle.click();
    await expect.poll(h.strips).toBe(0);
  });

  test('the toggles work from the keyboard', async ({ page }) => {
    await openWithHooks(page);
    const toggle = page.getByTestId('ghost-board-toggle');
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });
});
