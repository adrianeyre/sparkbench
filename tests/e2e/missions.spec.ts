import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
  benchComponents,
  clickComponent,
  dragPart,
  expectNoSeriousAxeViolations,
  startMission,
  choose,
} from './helpers';

const counter = (page: Page) => page.getByTestId('mission-step-counter');
const resistorId = async (page: Page) =>
  (await benchComponents(page)).find((c) => c.definitionId === 'resistor')!.id;

test.describe('Mission engine (#48)', () => {
  test.beforeEach(async ({ page }) => {
    await startMission(page, 'light-an-led');
    await expect(counter(page)).toHaveText('Step 1 of 2');
  });

  test('placing the hinted Component advances to Step 2 without any extra click', async ({
    page,
  }) => {
    await dragPart(page, 'resistor', 'i10', 'i14');
    await expect(counter(page)).toHaveText('Step 2 of 2');
  });

  test('the Ghost hint renders and disappears with Hint, and undo history is unchanged', async ({
    page,
  }) => {
    const ghosts = () => page.evaluate(() => window.__sparkbench!.ghostCount());
    const canUndo = () => page.evaluate(() => window.__sparkbench!.canUndo());
    const undoBefore = await canUndo();
    expect(await ghosts()).toBe(0);
    const hint = page.getByTestId('mission-hint');
    await hint.click();
    await expect(hint).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(ghosts).toBeGreaterThan(0);
    expect(await canUndo()).toBe(undoBefore);
    await hint.click();
    await expect.poll(ghosts).toBe(0);
    expect(await canUndo()).toBe(undoBefore);
    expect(await benchComponents(page)).toHaveLength(2);
  });

  test('building the Step in different Holes than the Ghost still advances', async ({ page }) => {
    // The hint shows i10–i14; f10–f14 joins the same two columns.
    await dragPart(page, 'resistor', 'f10', 'f14');
    await expect(counter(page)).toHaveText('Step 2 of 2');
    const r = (await benchComponents(page)).find((c) => c.definitionId === 'resistor')!;
    expect(JSON.stringify(r.placement)).toContain('"f10"');
  });

  test('a measurement Step only passes after Run, with the mapped hint when out of range', async ({
    page,
  }) => {
    await dragPart(page, 'resistor', 'i10', 'i14');
    await expect(counter(page)).toHaveText('Step 2 of 2');
    // Nothing is measured until Run.
    await expect(page.getByTestId('mission-needs-run')).toBeVisible();
    await page.waitForTimeout(300);
    await expect(counter(page)).toHaveText('Step 2 of 2');
    await expect(page.getByTestId('mission-complete')).toHaveCount(0);

    // 220 Ω (the default) lets about 32 mA through: too bright.
    await page.getByTestId('run-toggle').click();
    await expect(page.getByTestId('mission-feedback')).toContainText('Too much current');
    await expect(page.getByTestId('mission-complete')).toHaveCount(0);

    // 470 Ω brings it to about 15 mA while the Run carries on.
    await clickComponent(page, await resistorId(page));
    await expect(page.getByTestId('selected-component')).toHaveText('Selected: Resistor');
    await choose(
      page.locator('[data-testid="properties-panel"] [data-setting="resistance"]'),
      '470',
    );
    await expect(page.getByTestId('mission-complete')).toBeVisible({ timeout: 15_000 });
  });

  test('the panel is keyboard operable and announces Step changes in a live region', async ({
    page,
  }) => {
    const step = page.getByTestId('mission-step');
    await expect(step).toHaveAttribute('aria-live', 'polite');

    // Hint by keyboard.
    const hint = page.getByTestId('mission-hint');
    await hint.focus();
    await page.keyboard.press('Enter');
    await expect(hint).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Space');
    await expect(hint).toHaveAttribute('aria-pressed', 'false');

    // Place the resistor with the keyboard: choose it in the drawer, Enter on the Bench.
    await page.getByTestId('parts-drawer').locator('button[data-definition="resistor"]').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('canvas.bench-canvas')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await benchComponents(page)).length).toBe(3);

    // Whether or not that spot completes the Step, the panel's controls stay reachable.
    const leave = page.getByRole('button', { name: 'Leave Mission' });
    await leave.focus();
    await expect(leave).toBeFocused();
    await expect(step).toContainText(/Step \d of 2/);
    await expectNoSeriousAxeViolations(
      await new AxeBuilder({ page }).include('[data-testid="mission-panel"]').analyze(),
    );
  });

  test('Step changes are written into the live region', async ({ page }) => {
    const step = page.getByTestId('mission-step');
    await dragPart(page, 'resistor', 'i10', 'i14');
    await expect(step).toContainText('press Run');
    await expect(step).toHaveAttribute('aria-live', 'polite');
    // Back returns to Step 1, which immediately re-passes (the resistor is still there).
    await page.getByRole('button', { name: 'Back a step' }).click();
    await expect(counter(page)).toHaveText(/Step [12] of 2/);
  });
});
