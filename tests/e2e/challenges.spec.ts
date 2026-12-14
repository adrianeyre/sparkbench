import { expect, test, type Page } from '@playwright/test';

import type { Command } from '../../src/model/commands/commands';
import { openWithHooks, pressRun } from './circuits';

/** #55 Target Challenges and #56 Debug-this Challenges, solved by scripted edits. */

const hole = (holeId: string) => ({ type: 'hole' as const, boardId: 'bb', holeId });
const onBoard = (pins: Record<string, string>) => ({
  type: 'board' as const,
  boardId: 'bb',
  pins: Object.fromEntries(Object.entries(pins).map(([p, h]) => [p, { type: 'hole', holeId: h }])),
});
const wire = (id: string, from: object, to: object) =>
  ({ type: 'addWire', wire: { id, from, to, bendPoints: [], colour: '#2a9d8f' } }) as Command;
const setting = (componentId: string, settingId: string, value: number) =>
  ({ type: 'changeSetting', componentId, settingId, value }) as Command;

async function start(page: Page, id: string) {
  await openWithHooks(page);
  await page.getByTestId('challenges-toggle').click();
  await page.locator(`[data-testid="challenge-start"][data-challenge="${id}"]`).click();
  await expect(page.getByTestId('challenge-active')).toHaveAttribute('data-challenge', id);
}

async function apply(page: Page, commands: Command[]) {
  for (const command of commands)
    await page.evaluate((c) => window.__sparkbenchSim!.apply(c), command);
}

async function run(page: Page) {
  await pressRun(page);
  await expect(page.getByTestId('run-state')).toHaveText(/Running/);
}

const status = (page: Page) => page.getByTestId('challenge-status');

async function expectComplete(page: Page) {
  await expect(status(page)).toHaveAttribute('data-complete', 'true', { timeout: 20_000 });
  await expect(status(page)).toContainText('Challenge complete!');
}

/** Not complete, and the practice-mode hint for the failure matches `hint`. */
async function expectNotComplete(page: Page, hint: RegExp) {
  await expect(status(page)).toContainText('Not yet', { timeout: 20_000 });
  await expect(status(page)).toHaveAttribute('data-complete', 'false');
  const text = page.getByTestId('challenge-hint-text');
  if ((await text.count()) === 0) await page.getByTestId('challenge-hint').click();
  await expect(text).toHaveText(hint, { timeout: 20_000 });
}

test.describe('Target Challenges (#55)', () => {
  test('LED at half brightness: solved with 1.5 kΩ, failed out of band with 220 Ω', async ({
    page,
  }) => {
    await start(page, 'led-half-brightness');
    await run(page);
    await expectNotComplete(page, /^Too bright/);
    await expect(page.getByTestId('challenge-indicator')).toHaveAttribute('data-in-band', 'false');
    // A Setting change keeps the Run going; the check follows it.
    await apply(page, [setting('resistor', 'resistance', 1500)]);
    await expectComplete(page);
    await expect(page.getByTestId('challenge-indicator')).toHaveAttribute('data-in-band', 'true');
  });

  test('3 V divider: solved with 6.8 kΩ over 3.3 kΩ, failed out of band with two 1 kΩ', async ({
    page,
  }) => {
    await start(page, 'divider-3v');
    await run(page);
    await expectNotComplete(page, /^Two resistors in series/);
    await apply(page, [
      setting('r-top', 'resistance', 6800),
      setting('r-bottom', 'resistance', 3300),
    ]);
    await expectComplete(page);
  });

  test('capacitor reaches 5 V at 2 s: solved with 12 kΩ and 220 µF, failed when it is too fast', async ({
    page,
  }) => {
    await start(page, 'capacitor-5v-2s');
    await run(page);
    await expectNotComplete(page, /^It reached 5 V too soon/);
    await page.getByTestId('run-reset').click();
    await apply(page, [
      setting('resistor', 'resistance', 12_000),
      setting('capacitor', 'capacitance', 220e-6),
    ]);
    await run(page);
    await expectComplete(page);
  });

  test('the live indicator updates during the Run', async ({ page }) => {
    await start(page, 'capacitor-5v-2s');
    await apply(page, [
      setting('resistor', 'resistance', 12_000),
      setting('capacitor', 'capacitance', 220e-6),
    ]);
    const indicator = page.getByTestId('challenge-indicator');
    await run(page);
    await expect(indicator).toContainText(/Now .* V, aiming for 5\.00 V/);
    const first = await indicator.textContent();
    await expect(indicator).not.toHaveText(first!);
    const second = await indicator.textContent();
    await expect(indicator).not.toHaveText(second!);
  });
});

test.describe('Debug-this Challenges (#56)', () => {
  test('LED in the wrong row: fixed by moving the LED', async ({ page }) => {
    await start(page, 'debug-led-wrong-row');
    await expect(page.getByTestId('challenge-symptom')).not.toBeEmpty();
    await run(page);
    await expectNotComplete(page, /^Follow the current from the resistor/);
    await apply(page, [
      {
        type: 'moveComponent',
        componentId: 'led',
        placement: onBoard({ anode: 'b14', cathode: 'b15' }),
      } as Command,
    ]);
    await run(page);
    await expectComplete(page);
  });

  test('LED in the wrong row: an extra Wire bridging the rows also passes', async ({ page }) => {
    await start(page, 'debug-led-wrong-row');
    await apply(page, [wire('bridge', hole('c14'), hole('c16'))]);
    await run(page);
    await expectComplete(page);
  });

  test('LED the wrong way round: fixed by turning it round', async ({ page }) => {
    await start(page, 'debug-led-reversed');
    await run(page);
    await expectNotComplete(page, /^An LED only lets current through one way/);
    await apply(page, [
      {
        type: 'moveComponent',
        componentId: 'led',
        placement: onBoard({ anode: 'b14', cathode: 'b15' }),
        rotation: 0,
      } as Command,
    ]);
    await run(page);
    await expectComplete(page);
  });

  test('LED the wrong way round: swapping the battery leads also passes', async ({ page }) => {
    await start(page, 'debug-led-reversed');
    const pin = (pinId: string) => ({ type: 'pin', componentId: 'battery', pinId });
    await apply(page, [
      { type: 'removeWire', wireId: 'lead-plus' } as Command,
      { type: 'removeWire', wireId: 'lead-minus' } as Command,
      wire('lead-plus-2', pin('positive'), hole('tn1')),
      wire('lead-minus-2', pin('negative'), hole('tp1')),
    ]);
    await run(page);
    await expectComplete(page);
  });

  test('shorted battery: fixed by removing the shorting Wire', async ({ page }) => {
    await start(page, 'debug-short-battery');
    await run(page);
    await expectNotComplete(page, /^The supply is short-circuited/);
    await apply(page, [{ type: 'removeWire', wireId: 'short' } as Command]);
    await run(page);
    await expectComplete(page);
  });

  test('shorted battery: re-routing the Wire to feed the resistor also passes', async ({
    page,
  }) => {
    await start(page, 'debug-short-battery');
    await apply(page, [
      { type: 'removeWire', wireId: 'short' } as Command,
      wire('feed', hole('tp20'), hole('d10')),
    ]);
    await run(page);
    await expectComplete(page);
  });
});

test.describe('Challenges with progress and exam mode (#51, #52)', () => {
  test('a solved Challenge is recorded as completed in the list', async ({ page }) => {
    await start(page, 'debug-short-battery');
    await apply(page, [{ type: 'removeWire', wireId: 'short' } as Command]);
    await run(page);
    await expectComplete(page);
    await page.getByTestId('challenge-leave').click();
    const item = page.locator('li', {
      has: page.locator('[data-testid="challenge-start"][data-challenge="debug-short-battery"]'),
    });
    await expect(item).toContainText('Completed');
  });

  test('exam mode hides the hint; the check still runs', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('sparkbench.learning.mode', 'exam'));
    await start(page, 'debug-short-battery');
    await run(page);
    await expect(status(page)).toContainText('Not yet', { timeout: 20_000 });
    await expect(page.getByTestId('challenge-hint')).toHaveCount(0);
    await expect(page.getByTestId('challenge-hint-text')).toHaveCount(0);
    await apply(page, [{ type: 'removeWire', wireId: 'short' } as Command]);
    await run(page);
    await expectComplete(page);
  });

  test('a locked Challenge says what to complete first', async ({ page }) => {
    await openWithHooks(page);
    await page.getByTestId('challenges-toggle').click();
    const brighter = page.locator('[data-testid="challenge-start"][data-challenge="brighter-led"]');
    await expect(brighter).toBeDisabled();
    await expect(page.getByTestId('challenge-lock').first()).toContainText('Light an LED');
  });
});
