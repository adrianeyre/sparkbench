import { expect, test } from '@playwright/test';

// The section illustrations (ADR-0047): one image each, with a text alternative,
// that plays its story while on screen and holds its poster frame when motion is reduced.
const SECTIONS = [
  { path: '/missions', label: /Light an LED Mission/ },
  { path: '/lessons', label: /Ohm's law Lesson/ },
  { path: '/quiz', label: /colour bands Quiz/ },
  { path: '/library', label: /datasheet for an LED/ },
] as const;

for (const { path, label } of SECTIONS) {
  test(`${path} shows its illustration as one labelled image`, async ({ page }) => {
    await page.goto(path);
    const image = page.getByRole('img', { name: label });
    await expect(image).toBeVisible();
    // Nothing inside an illustration can take focus.
    await expect(image.locator('a, button, input, select, textarea, [tabindex]')).toHaveCount(0);
  });
}

test('an illustration plays its story while on screen', async ({ page }) => {
  await page.goto('/missions');
  const stage = page.getByRole('img', { name: /Light an LED Mission/ });
  await expect(stage).not.toHaveAttribute('data-still');
  // The cursor presses Run: the button's label changes to Pause.
  await expect(stage.locator('[data-target="run"] .swap')).toHaveAttribute('data-on', '', {
    timeout: 10_000,
  });
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('an illustration holds its poster frame, with no cursor', async ({ page }) => {
    await page.goto('/quiz');
    const stage = page.getByRole('img', { name: /colour bands Quiz/ });
    await expect(stage).toHaveAttribute('data-still', '');
    await expect(stage.locator('.ss-cursor')).toHaveCount(0);
    // The poster tells the story on its own: the answer typed and marked right.
    await expect(stage).toContainText('4k7');
    await expect(stage).toContainText("Right! It's 4.7 kΩ.");
  });
});
