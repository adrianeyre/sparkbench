import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun, selectInList } from './circuits';
import { ledLevel, choose } from './helpers';
import { TEMPLATE_COUNT } from './content-counts';

/**
 * Templates (#97): a picker in the Sandbox opens six ready-made Circuits,
 * each ready to Run. Sound stays off throughout: buzzers are checked through
 * the Properties panel, never by listening.
 */
test.use({ viewport: { width: 1280, height: 860 } });

const faults = (page: Page) => page.getByTestId('fault-panel').getByTestId('fault');

async function openTemplate(page: Page, id: string): Promise<void> {
  await page.getByTestId('templates-button').click();
  const dialog = page.getByTestId('templates-dialog');
  await expect(dialog).toBeVisible();
  // Categories after the first start closed (ADR-0052): searching opens the one it is in.
  await dialog.getByTestId('templates-search').fill(id.replace(/-/g, ' '));
  await dialog.locator(`li[data-template="${id}"]`).getByRole('button').click();
  await expect(dialog).toBeHidden();
  await expect
    .poll(() => page.evaluate(() => window.__sparkbench!.circuit().components.length))
    .toBeGreaterThan(2);
}

async function setStimulus(page: Page, id: string, name: string, key: 'Home' | 'End') {
  await selectInList(page, id);
  const slider = page.getByTestId('properties-panel').locator(`input[data-stimulus="${name}"]`);
  await slider.focus();
  await page.keyboard.press(key);
}

async function setSetting(page: Page, id: string, setting: string, value: string) {
  await selectInList(page, id);
  const field = page.locator(`[data-testid="properties-panel"] [data-setting="${setting}"]`);
  if ((await field.getAttribute('role')) === 'combobox') {
    await choose(field, value);
    return;
  }
  await field.fill(value);
  await field.dispatchEvent('change');
}

/** Polls an LED until it has been seen both on and off. */
async function expectBlinks(page: Page, id: string, timeout = 10_000) {
  let on = false;
  let off = false;
  await expect
    .poll(
      async () => {
        const level = await ledLevel(page, id);
        if (level > 0.3) on = true;
        if (level < 0.05) off = true;
        return on && off;
      },
      { timeout, intervals: [50] },
    )
    .toBe(true);
}

test.beforeEach(async ({ page }) => {
  await openWithHooks(page);
});

test('the picker lists every Template in 20 categories, is keyboard operable and returns focus', async ({
  page,
}) => {
  const button = page.getByTestId('templates-button');
  await button.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByTestId('templates-dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading').first()).toBeVisible();
  await expect(dialog.locator('li[data-template]')).toHaveCount(TEMPLATE_COUNT);
  await expect(dialog.locator('details[data-category]')).toHaveCount(20);
  // Only the first category starts open.
  await expect(dialog.locator('details[data-category][open]')).toHaveCount(1);
  // Only its Templates' Open buttons show.
  const firstCategory = await dialog
    .locator('details[data-category]')
    .first()
    .locator('li[data-template]')
    .count();
  expect(firstCategory).toBeGreaterThan(0);
  await expect(dialog.locator('li[data-template] button:visible')).toHaveText(
    Array.from({ length: firstCategory }, () => 'Open'),
  );
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(button).toBeFocused();
});

test('Flasher: the LED blinks on its own', async ({ page }) => {
  await openTemplate(page, 'flasher');
  await pressRun(page);
  await expectBlinks(page, 'led');
  // The LED's state is in words too, for screen readers (#106).
  await selectInList(page, 'led');
  const lit = page.getByTestId('lights-lit');
  await expect(lit).toHaveText('Lit', { timeout: 10_000 });
  await expect(lit).toHaveText('Not lit', { timeout: 10_000 });
  await expect(faults(page)).toHaveCount(0);
});

test('Traffic light: red, amber and green each light in turn', async ({ page }) => {
  await openTemplate(page, 'traffic-light');
  await pressRun(page);
  for (const led of ['red', 'amber', 'green']) await expectBlinks(page, led, 15_000);
  await expect(faults(page)).toHaveCount(0);
});

test('Night light: the LED comes on when the room goes dark', async ({ page }) => {
  await openTemplate(page, 'night-light');
  await pressRun(page);
  await setStimulus(page, 'ldr', 'light', 'End');
  await expect.poll(() => ledLevel(page, 'led')).toBeLessThan(0.05);
  await setStimulus(page, 'ldr', 'light', 'Home');
  await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.3);
  await expect(faults(page)).toHaveCount(0);
});

test('Heat alarm: heating the thermistor lights the LED and sounds the buzzer', async ({
  page,
}) => {
  await openTemplate(page, 'heat-alarm');
  await pressRun(page);
  await selectInList(page, 'buzzer');
  await expect(page.getByTestId('buzzer-state')).not.toHaveText(/Hz/);
  await setStimulus(page, 'thermistor', 'temperature', 'End');
  await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.3);
  await selectInList(page, 'buzzer');
  await expect(page.getByTestId('buzzer-state')).toHaveText(/2[ ,.]?300 Hz/);
  await expect(faults(page)).toHaveCount(0);
});

test('Tone generator: the buzzer plays a note', async ({ page }) => {
  await openTemplate(page, 'tone-generator');
  await pressRun(page);
  await selectInList(page, 'buzzer');
  await expect(page.getByTestId('buzzer-state')).toHaveText(/\b[67]\d\d Hz/);
  await expect(faults(page)).toHaveCount(0);
});

test('PWM dimmer: turning the knob dims and brightens the LED', async ({ page }) => {
  await openTemplate(page, 'pwm-dimmer');
  await pressRun(page);
  await setSetting(page, 'pot', 'wiper', '0');
  await expect.poll(() => ledLevel(page, 'led'), { timeout: 10_000 }).toBeLessThan(0.15);
  await setSetting(page, 'pot', 'wiper', '100');
  await expect.poll(() => ledLevel(page, 'led'), { timeout: 10_000 }).toBeGreaterThan(0.5);
  await expect(faults(page)).toHaveCount(0);
});

test("a Template's Components can be swapped, and Undo puts the previous Circuit back", async ({
  page,
}) => {
  const before = await page.evaluate(() => window.__sparkbench!.circuit().components.length);
  await openTemplate(page, 'flasher');
  // An ordinary Circuit: change the LED's colour and the timing capacitor like any other part.
  await setSetting(page, 'led', 'colour', 'green');
  await setSetting(page, 'c1', 'capacitance', String(22e-6));
  const settings = (id: string) =>
    page.evaluate(
      (c) => window.__sparkbench!.circuit().components.find((x) => x.id === c)?.settings,
      id,
    );
  await expect.poll(() => settings('led')).toMatchObject({ colour: 'green' });
  await expect.poll(() => settings('c1')).toMatchObject({ capacitance: 22e-6 });
  await pressRun(page);
  await expectBlinks(page, 'led');

  // Opening the Template was one edit: undo the two changes, then the opening.
  await page.getByTestId('run-toggle').click();
  const undo = page.getByRole('toolbar').getByRole('button', { name: /^Undo/ });
  for (let i = 0; i < 3; i++) await undo.click();
  await expect
    .poll(() => page.evaluate(() => window.__sparkbench!.circuit().components.length))
    .toBe(before);
});

test('Music box: plays its tune, and a new Tune is heard at once (ADR-0058)', async ({ page }) => {
  await openTemplate(page, 'music-box');
  await pressRun(page);
  await selectInList(page, 'music-box');
  // Twinkle, Twinkle opens on C4 (262 Hz); Ode to Joy on E4 (330 Hz).
  await expect(page.getByTestId('buzzer-state')).toHaveText(/\b26[12] Hz/);
  await setSetting(page, 'music-box', 'tune', 'ode');
  await expect(page.getByTestId('buzzer-state')).toHaveText(/\b3(29|30) Hz/);
  await expect(faults(page)).toHaveCount(0);
});

test('Theremin: the note follows the hand distance (ADR-0058)', async ({ page }) => {
  await openTemplate(page, 'theremin');
  await pressRun(page);
  await setStimulus(page, 'theremin', 'hand', 'End');
  await expect(page.getByTestId('buzzer-state')).toHaveText(/\b200 Hz/);
  await setStimulus(page, 'theremin', 'hand', 'Home');
  await expect(page.getByTestId('buzzer-state')).toHaveText(/1[ ,.]?600 Hz/);
  await expect(faults(page)).toHaveCount(0);
});

test('Step sequencer: a 555 clock steps it through its notes (ADR-0058)', async ({ page }) => {
  await openTemplate(page, 'step-sequencer');
  await pressRun(page);
  await selectInList(page, 'sequencer');
  await expect(page.getByTestId('sequencer-step')).toHaveText(/Step 3 of 8/, { timeout: 10_000 });
  await expect(faults(page)).toHaveCount(0);
});
