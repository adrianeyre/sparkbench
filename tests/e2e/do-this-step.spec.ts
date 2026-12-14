import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { benchComponents, expectNoSeriousAxeViolations, startMission } from './helpers';

const counter = (page: Page) => page.getByTestId('mission-step-counter');
const doStep = (page: Page) => page.getByRole('button', { name: 'Do this Step', exact: true });
const resistors = async (page: Page) =>
  (await benchComponents(page)).filter((c) => c.definitionId === 'resistor');

test.describe('Do this Step (#188)', () => {
  test('pressing Do this Step on the first Step of "Light an LED" passes it, and Undo takes it back', async ({
    page,
  }) => {
    await startMission(page, 'light-an-led');
    await expect(counter(page)).toHaveText('Step 1 of 2');
    expect(await resistors(page)).toHaveLength(0);

    await doStep(page).click();
    await expect(counter(page)).toHaveText('Step 2 of 2');
    const placed = await resistors(page);
    expect(placed).toHaveLength(1);
    expect(placed[0]!.placement).toMatchObject({
      type: 'board',
      boardId: 'bb',
      pins: { '1': { type: 'hole', holeId: 'i10' }, '2': { type: 'hole', holeId: 'i14' } },
    });

    // One undo step takes the resistor away and the Mission back to Step 1.
    const undo = page.getByRole('button', { name: /^Undo/ });
    await expect(undo).toHaveAccessibleName('Undo do this Step');
    await undo.click();
    await expect(counter(page)).toHaveText('Step 1 of 2');
    expect(await resistors(page)).toHaveLength(0);
    await expect(doStep(page)).toBeVisible();
  });

  test('the button is absent on a Step with no Ghost hint', async ({ page }) => {
    await startMission(page, 'light-an-led');
    await expect(doStep(page)).toBeVisible();
    await doStep(page).click();
    // Step 2 is "press Run": nothing to place, so no Do this Step.
    await expect(counter(page)).toHaveText('Step 2 of 2');
    await expect(page.getByTestId('mission-do-step')).toHaveCount(0);
    await expect(page.getByTestId('mission-hint')).toBeVisible();
  });

  test('the button is absent in exam mode', async ({ page }) => {
    await page.goto('/missions');
    const toggle = page.getByTestId('exam-toggle');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await startMission(page, 'light-an-led');
    await expect(page.getByTestId('mission-mode')).toHaveText('Exam mode: no hints');
    await expect(counter(page)).toHaveText('Step 1 of 2');
    await expect(page.getByTestId('mission-do-step')).toHaveCount(0);
  });

  test('the button is reachable and usable from the keyboard and has an accessible name', async ({
    page,
  }) => {
    await startMission(page, 'light-an-led');
    const button = page.getByTestId('mission-do-step');
    await expect(button).toHaveAccessibleName('Do this Step');

    // Tab from Hint, the control before it, reaches Do this Step.
    await page.getByTestId('mission-hint').focus();
    await page.keyboard.press('Tab');
    await expect(button).toBeFocused();
    await expectNoSeriousAxeViolations(
      await new AxeBuilder({ page }).include('[data-testid="mission-panel"]').analyze(),
    );

    await page.keyboard.press('Enter');
    await expect(counter(page)).toHaveText('Step 2 of 2');
    expect(await resistors(page)).toHaveLength(1);
    // The button has gone with the Step; focus stays in the Mission panel.
    await expect(page.getByRole('heading', { level: 2, name: 'Light an LED' })).toBeFocused();
  });
});
