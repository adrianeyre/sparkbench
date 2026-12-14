import { expect, test, type Page } from '@playwright/test';
import { choose, reveal, FIRST_FRAMES_TIMEOUT } from './helpers';

/** #96: the Maths tab's live values. */

const embed = (page: Page) =>
  page.waitForFunction(() => (window.__sparkbenchEmbeds?.lesson?.frameCount() ?? 0) > 3, null, {
    timeout: FIRST_FRAMES_TIMEOUT,
  });

async function openLesson(page: Page, id: string, title: string) {
  await page.goto('/lessons');
  await reveal(page, `[data-lesson="${id}"]`);
  await page.locator(`[data-lesson="${id}"]`).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
}

const maths = (page: Page) => page.getByRole('tabpanel', { name: 'Maths' });

test.describe('Lesson Maths live values (#96)', () => {
  test("changing the resistor's Setting updates the Maths values live", async ({ page }) => {
    await openLesson(page, 'ohms-law', "Ohm's law");
    // Before a Run: Settings are filled in, live values wait for one.
    await page.getByRole('tab', { name: 'Maths' }).click();
    await expect(maths(page).getByTestId('maths-note')).toContainText('Press Run');
    await expect(maths(page)).toContainText('With a 1.00 kΩ resistor');
    await expect(maths(page).locator('math').nth(1)).toContainText('?');

    // Run the Circuit: the live values appear.
    await page.getByRole('tab', { name: 'Circuit' }).click();
    await embed(page);
    const circuit = page.getByRole('tabpanel', { name: 'Circuit' });
    await circuit.getByTestId('run-toggle').click();
    await page.getByRole('tab', { name: 'Maths' }).click();
    await expect(maths(page).getByTestId('maths-note')).toContainText('as it runs');
    const current = maths(page).locator('math').nth(2);
    // About 7 mA through 1 kΩ.
    await expect(current).toContainText(/\d\.\d\dmA$/);
    const at1k = await current.textContent();
    expect(Number(at1k!.match(/(\d\.\d\d)mA$/)![1])).toBeGreaterThan(6);

    // Swap to 220 Ω while the Run goes on: the Maths follow.
    await page.getByRole('tab', { name: 'Circuit' }).click();
    await choose(circuit.locator('[data-setting="resistance"]'), '220');
    await expect(circuit.getByTestId('run-state')).toContainText('Running');
    await page.getByRole('tab', { name: 'Maths' }).click();
    await expect(maths(page)).toContainText('With a 220 Ω resistor');
    await expect(current).toContainText('220Ω');
    await expect(current).not.toHaveText(at1k!);
    await expect
      .poll(async () => Number((await current.textContent())!.match(/(\d+(?:\.\d+)?)mA$/)![1]))
      .toBeGreaterThan(25);
  });

  test('the voltage divider Lesson recalculates as the knob turns, without a Run', async ({
    page,
  }) => {
    await openLesson(page, 'voltage-dividers', 'Voltage dividers');
    await page.getByRole('tab', { name: 'Maths' }).click();
    await expect(maths(page)).toContainText('the knob at 30 %');
    await expect(maths(page).locator('math').nth(1)).toContainText('6.30V');

    await page.getByRole('tab', { name: 'Circuit' }).click();
    await embed(page);
    const knob = page.getByRole('tabpanel', { name: 'Circuit' }).getByLabel('Knob position (%)');
    await knob.fill('50');
    await knob.dispatchEvent('change');
    await page.getByRole('tab', { name: 'Maths' }).click();
    await expect(maths(page)).toContainText('the knob at 50 %');
    await expect(maths(page).locator('math').nth(1)).toContainText('4.50V');
  });

  test('equations are MathML a screen reader can read, values with their units', async ({
    page,
  }) => {
    await openLesson(page, 'rc-time-constant', 'The RC time constant');
    await page.getByRole('tab', { name: 'Maths' }).click();
    // Each equation is exposed to assistive technology as maths.
    const equations = maths(page).getByRole('math');
    await expect(equations).toHaveCount(3);
    for (const equation of await equations.all()) await expect(equation).toBeVisible();
    // τ = R × C worked out: 10 kΩ × 100 µF = 1 s, numbers as <mn>, units as identifiers.
    const tau = equations.nth(1);
    await expect(tau).toContainText('τ=10.0kΩ×100µF=1.00s');
    await expect(tau.locator('mn')).toHaveText(['10.0', '100', '1.00']);
    await expect(tau.locator('mi[mathvariant="normal"]')).toHaveText(['kΩ', 'µF', 's']);
    // Nothing falls back to plain code, and the prose carries the same values as text.
    await expect(maths(page).locator('code')).toHaveCount(0);
    await expect(maths(page)).toContainText('The time constant is called τ');
  });
});
