import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun, selectInList } from './circuits';
import { expectNoSeriousAxeViolations } from './helpers';

/**
 * The colour Stimulus (#222, ADR-0088) on a TCS34725 during a Run: a preset,
 * any colour from the picker and a brightness slider worked with the
 * keyboard, each named in words beside the swatch, and the board's Program
 * reading the new colour over I2C.
 */
test.use({ viewport: { width: 1280, height: 860 } });

/** The last reading the Program printed: "R: … G: … B: … C: … Lux: …". */
async function lastReading(page: Page) {
  const text = (await page.getByTestId('serial-line').last().textContent()) ?? '';
  const match = /R: (\d+) G: (\d+) B: (\d+)/.exec(text);
  return match ? { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]) } : undefined;
}

test('[e2e] a colour sensor takes a preset, a picked colour and a brightness during a Run (#222)', async ({
  page,
}) => {
  await openWithHooks(page);
  await page.getByTestId('templates-button').click();
  const dialog = page.getByTestId('templates-dialog');
  await dialog.getByTestId('templates-search').fill('TCS34725 colour reader');
  await dialog.locator('li[data-template="tcs34725-colour-reader"]').getByRole('button').click();
  await expect(dialog).toBeHidden();

  await page.getByTestId('serial-toggle').click();
  await pressRun(page);
  await selectInList(page, 'sensor');

  const controls = page.locator('fieldset[data-stimulus="colour"]');
  await expect(controls).toBeVisible();
  const value = controls.getByTestId('stimulus-colour-value');
  const brightness = controls.getByTestId('stimulus-colour-brightness');
  const red = controls.locator('button[data-preset="red"]');
  // A white card in a dim room until something is set.
  await expect(value).toHaveText('White (#FFFFFF)');
  await expect(controls.locator('button[data-preset="white"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  const startBrightness = await brightness.inputValue();

  // A preset: the swatch's words and the pressed preset change; the brightness stays.
  await red.click();
  await expect(value).toHaveText('Red (#D32F2F)');
  await expect(red).toHaveAttribute('aria-pressed', 'true');
  await expect(controls.locator('button[data-preset="white"]')).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(brightness).toHaveValue(startBrightness);

  // The Program reads it over I2C: red is now the strongest channel.
  await expect
    .poll(
      async () => {
        const reading = await lastReading(page);
        return reading !== undefined && reading.r > 2 * reading.g && reading.r > 2 * reading.b;
      },
      { timeout: 15_000 },
    )
    .toBe(true);

  // Any colour from the picker: not a preset, so "Custom colour", and no preset pressed.
  await controls.getByTestId('stimulus-colour-picker').fill('#00ff00');
  await expect(value).toHaveText('Custom colour (#00FF00)');
  await expect(controls.locator('button[aria-pressed="true"]')).toHaveCount(0);
  await expect(brightness).toHaveValue(startBrightness);
  await expect
    .poll(
      async () => {
        const reading = await lastReading(page);
        return reading !== undefined && reading.g > 2 * reading.r && reading.g > 2 * reading.b;
      },
      { timeout: 15_000 },
    )
    .toBe(true);

  // The brightness with the keyboard: one step of 5 % up, then back down.
  const before = Number(startBrightness);
  await brightness.focus();
  await page.keyboard.press('ArrowRight');
  await expect(brightness).toHaveValue(String(before + 5));
  await expect(brightness).toHaveAttribute('aria-valuetext', new RegExp(`^${before + 5}\\s?%$`));
  await expect(value).toHaveText('Custom colour (#00FF00)');
  await page.keyboard.press('ArrowLeft');
  await expect(brightness).toHaveAttribute('aria-valuetext', new RegExp(`^${before}\\s?%$`));

  const results = await new AxeBuilder({ page })
    .include('fieldset[data-stimulus="colour"]')
    .analyze();
  await expectNoSeriousAxeViolations(results);
});
