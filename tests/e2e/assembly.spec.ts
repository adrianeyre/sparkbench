import { expect, test, type Page } from '@playwright/test';
import { ledCircuit, load, openWithHooks } from './circuits';
import { circuitNow, holeAt, tabTo, topView } from './helpers';

/**
 * Assembly mode (#83). There are no Templates yet (#97), so Assembly takes
 * apart the Circuit on the Bench: here the LED Circuit (resistor a10–a14, LED
 * b14–b15).
 */
const tray = (page: Page, id: string) =>
  page.locator(`[data-testid="assembly-tray-item"][data-component="${id}"]`);
const feedback = (page: Page) => page.getByTestId('assembly-feedback');
const tweening = (page: Page) => page.evaluate(() => window.__sparkbench!.tweeningCount());

async function openAssembly(page: Page) {
  await openWithHooks(page);
  await load(page, ledCircuit());
  await topView(page);
  await page.getByTestId('assembly-toggle').click();
  await expect(page.getByTestId('assembly-panel')).toBeVisible();
}

/** Drags a tray Component onto the Bench, dropping it between two Holes. */
async function dragFromTray(page: Page, id: string, from: string, to: string) {
  const a = await holeAt(page, from);
  const b = await holeAt(page, to);
  const box = (await tray(page, id).boundingBox())!;
  await page.mouse.move(box.x + 10, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 12 });
  await page.mouse.up();
}

test.describe('Assembly mode (#83)', () => {
  test('taking the Circuit apart and putting every Component back completes Assembly', async ({
    page,
  }) => {
    await openAssembly(page);
    await page.getByTestId('assembly-start').click();
    // Both board Components are in the tray, off the board.
    await expect(page.getByTestId('assembly-tray-item')).toHaveCount(2);
    const apart = await circuitNow(page);
    expect(apart.components.filter((c) => c.placement.type === 'board')).toHaveLength(0);
    await expect(page.getByTestId('assembly-progress')).toHaveText(
      'Placed 0 of 2 components · Soldered 0 of 4 pins',
    );
    await expect.poll(() => tweening(page)).toBe(0);

    await dragFromTray(page, 'resistor', 'a10', 'a14');
    await expect(feedback(page)).toHaveAttribute('data-kind', 'placed');
    // Any Holes making the same connections count: the LED goes one row down from where it was.
    await dragFromTray(page, 'led', 'c14', 'c15');
    await expect(feedback(page)).toHaveAttribute('data-kind', 'placed');
    await expect(page.getByTestId('assembly-tray-item')).toHaveCount(0);
    await expect(page.getByTestId('assembly-progress')).toHaveText(
      'Placed 2 of 2 components · Soldered 0 of 4 pins',
    );
    await expect(page.getByTestId('assembly-complete')).toHaveCount(0);

    // Solder every Pin, with feedback for each.
    const solder = page.getByTestId('assembly-solder');
    await expect(solder).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      await solder.nth(i).click();
      await expect(feedback(page)).toHaveAttribute('data-kind', 'soldered');
    }
    await expect(page.getByTestId('assembly-progress')).toHaveText(
      'Placed 2 of 2 components · Soldered 4 of 4 pins',
    );
    await expect(page.getByTestId('assembly-complete')).toBeVisible();
    await expect(page.getByTestId('assembly-complete')).toContainText('Assembly complete');
    expect(await page.evaluate(() => window.__sparkbench!.solderJointCount())).toBe(4);
    // Back together: the same connections as before Assembly.
    const net = (key: string) => page.evaluate((k) => window.__sparkbench!.netOf(k), key);
    expect(await net('pin:led:anode')).toBe(await net('pin:resistor:2'));
  });

  test('placing an LED the wrong way round is refused with an explanation', async ({ page }) => {
    await openAssembly(page);
    await page.getByTestId('assembly-start').click();
    await expect.poll(() => tweening(page)).toBe(0);
    // Keyboard placement starts at d14 for this camera; turned round, then one step right,
    // the anode is in column 15 and the cathode in column 14: reversed.
    await tray(page, 'led').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('r');
    await page.keyboard.press('r');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(feedback(page)).toHaveAttribute('data-kind', 'reversed');
    await expect(feedback(page)).toContainText('the wrong way round');
    await expect(feedback(page)).toContainText(/Anode.*and Cathode.*are swapped/);
    await expect(feedback(page)).toContainText('current only flows through it one way');
    // Still in the tray, not on the board.
    await expect(tray(page, 'led')).toBeVisible();
    const led = (await circuitNow(page)).components.find((c) => c.id === 'led')!;
    expect(led.placement.type).toBe('bench');
  });

  test('reduced motion moves the parts to the tray at once, with no animation', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openAssembly(page);
    await page.getByTestId('assembly-start').click();
    await expect(page.getByTestId('assembly-tray-item')).toHaveCount(2);
    // Checked straight away and over a few frames: nothing ever tweens.
    for (let i = 0; i < 5; i++) {
      expect(await tweening(page)).toBe(0);
      await page.waitForTimeout(50);
    }
  });

  test('without reduced motion the parts glide to the tray', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openAssembly(page);
    await page.getByTestId('assembly-start').click();
    expect(await tweening(page)).toBeGreaterThan(0);
    await expect.poll(() => tweening(page)).toBe(0);
  });

  test('Assembly is fully operable by keyboard', async ({ page }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
    await topView(page);
    await tabTo(page, page.getByTestId('assembly-toggle'));
    await page.keyboard.press('Enter');
    await tabTo(page, page.getByTestId('assembly-start'));
    await page.keyboard.press('Enter');
    await expect.poll(() => tweening(page)).toBe(0);

    // Keyboard placement starts with the first Pin at d14; four steps left puts the
    // resistor in d10–d14 (the same strips as a10–a14).
    await tabTo(page, tray(page, 'resistor'));
    await page.keyboard.press('Enter');
    for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Enter');
    await expect(feedback(page)).toHaveAttribute('data-kind', 'placed');

    await expect(page.getByTestId('assembly-progress')).toContainText('Placed 1 of 2');

    // The resistor now fills d14, so the LED goes one row down: e14–e15.
    await tabTo(page, tray(page, 'led'));
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('assembly-progress')).toContainText('Placed 2 of 2');

    for (let i = 0; i < 4; i++) {
      await tabTo(page, page.locator('[data-testid="assembly-solder"]:not([disabled])').first());
      await page.keyboard.press('Enter');
      await expect(feedback(page)).toHaveAttribute('data-kind', 'soldered');
    }
    await expect(page.getByTestId('assembly-complete')).toBeVisible();
  });
});
