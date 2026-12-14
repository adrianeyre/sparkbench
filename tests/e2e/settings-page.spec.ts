import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { expectNoSeriousAxeViolations, choose } from './helpers';

/** The Settings page (#109): every preference persists, applies at once, and the page is accessible. */

const page$ = (page: Page) => page.getByTestId('settings-page');

async function openSettings(page: Page) {
  await page.goto('/settings');
  await expect(page$(page)).toBeVisible();
}

/** Presses Tab (Option+Tab in WebKit, which otherwise skips some controls) until `target` has focus. */
async function tabTo(page: Page, target: Locator, browserName: string) {
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  for (let i = 0; i < 60 && !(await target.evaluate((el) => el === document.activeElement)); i++)
    await page.keyboard.press(tab);
  await expect(target).toBeFocused();
}

test.describe('Settings page (#109)', () => {
  test('[e2e] each setting persists across a reload', async ({ page }) => {
    await openSettings(page);
    const sound = page.getByTestId('settings-sound');
    const motion = page.getByTestId('settings-reduced-motion');
    const tolerances = page.getByTestId('tolerances-toggle');
    await expect(sound).not.toBeChecked();
    await expect(tolerances).not.toBeChecked();
    await expect(page.getByTestId('settings-mode-system')).toBeChecked();
    await expect(page.getByTestId('settings-theme-workshop')).toBeChecked();

    await sound.check();
    await motion.setChecked(true);
    await page.getByTestId('settings-mode-dark').check();
    await page.getByTestId('settings-theme-blueprint').check();
    await page.getByTestId('settings-quality-low').check();
    await tolerances.check();
    await choose(page.locator('#settings-language-selector'), 'de');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Einstellungen');
    // Applied at once, without a reload.
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'blueprint');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');

    await page.reload();
    await expect(page$(page)).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Einstellungen');
    await expect(sound).toBeChecked();
    await expect(motion).toBeChecked();
    await expect(page.getByTestId('settings-mode-dark')).toBeChecked();
    await expect(page.getByTestId('settings-theme-blueprint')).toBeChecked();
    await expect(page.getByTestId('settings-quality-low')).toBeChecked();
    await expect(tolerances).toBeChecked();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'blueprint');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');

    // And back: the opposite choices persist too.
    await sound.uncheck();
    await motion.setChecked(false);
    await page.getByTestId('settings-mode-light').check();
    await page.getByTestId('settings-theme-workshop').check();
    await page.getByTestId('settings-quality-high').check();
    await tolerances.uncheck();
    await choose(page.locator('#settings-language-selector'), 'en');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Settings');
    await expect(sound).not.toBeChecked();
    await expect(motion).not.toBeChecked();
    await expect(page.getByTestId('settings-mode-light')).toBeChecked();
    await expect(page.getByTestId('settings-theme-workshop')).toBeChecked();
    await expect(page.getByTestId('settings-quality-high')).toBeChecked();
    await expect(tolerances).not.toBeChecked();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'workshop');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
  });

  test('[e2e] changing the language updates the interface without a reload, loading only that language (#214)', async ({
    page,
  }) => {
    const localeChunks: string[] = [];
    page.on('request', (request) => {
      const match = /\/assets\/messages-([A-Za-z-]+)-[^/]+\.js$/.exec(request.url());
      if (match) localeChunks.push(match[1]!);
    });
    await openSettings(page);
    // English is built in: no language's messages are fetched at start-up.
    expect(localeChunks).toEqual([]);
    await page.evaluate(() => ((window as unknown as { noReload: boolean }).noReload = true));

    await choose(page.locator('#settings-language-selector'), 'de');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Einstellungen');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    expect(localeChunks).toEqual(['de']);

    await choose(page.locator('#settings-language-selector'), 'cy');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gosodiadau');
    expect(localeChunks).toEqual(['de', 'cy']);

    // Back to English needs nothing more, and the page never reloaded.
    await choose(page.locator('#settings-language-selector'), 'en');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Settings');
    expect(localeChunks).toEqual(['de', 'cy']);
    expect(await page.evaluate(() => (window as unknown as { noReload?: boolean }).noReload)).toBe(
      true,
    );
  });

  test('[e2e] Mission titles change language with the interface (#214)', async ({ page }) => {
    await page.goto('/missions');
    await page.locator('summary', { hasText: 'Microcontroller boards' }).first().click();
    const heading = (title: string) => page.getByRole('heading', { name: title });
    await expect(heading('A Pico weather screen in Python')).toBeVisible();
    await choose(page.getByLabel('Language'), 'fr');
    await expect(heading('Un écran météo Pico en Python')).toBeVisible();
    await expect(heading('A Pico weather screen in Python')).toHaveCount(0);
  });

  test('[e2e] a remembered language loads at start-up with no English flash (#214)', async ({
    page,
  }) => {
    await openSettings(page);
    await choose(page.locator('#settings-language-selector'), 'fr');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Réglages');
    const headings: string[] = [];
    await page.exposeFunction('recordHeading', (text: string) => headings.push(text));
    await page.addInitScript(() => {
      new MutationObserver(() => {
        const h1 = document.querySelector('h1');
        if (h1?.textContent)
          (window as unknown as { recordHeading: (t: string) => void }).recordHeading(
            h1.textContent,
          );
      }).observe(document, { subtree: true, childList: true, characterData: true });
    });
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Réglages');
    expect(headings).not.toContain('Settings');
  });

  test.describe('on a device that asks for reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('[e2e] reduced motion defaults to the operating system', async ({ page }) => {
      await openSettings(page);
      await expect(page.getByTestId('settings-reduced-motion')).toBeChecked();
      await expect(page.locator('#settings-motion-hint')).toContainText("Following your device's");
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
      // The user can still choose otherwise, and that choice wins.
      await page.getByTestId('settings-reduced-motion').uncheck();
      await page.reload();
      await expect(page.getByTestId('settings-reduced-motion')).not.toBeChecked();
    });
  });

  test('reduced motion is off by default when the operating system does not ask for it', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openSettings(page);
    await expect(page.getByTestId('settings-reduced-motion')).not.toBeChecked();
  });

  test('lists the keyboard shortcuts', async ({ page }) => {
    await openSettings(page);
    const list = page.getByTestId('settings-shortcuts').getByRole('listitem');
    expect(await list.count()).toBeGreaterThan(10);
    await expect(page.getByTestId('settings-shortcuts')).toContainText('Ctrl');
  });

  test('[e2e] passes axe and is fully keyboard operable', async ({ page, browserName }) => {
    await openSettings(page);
    await expectNoSeriousAxeViolations(await new AxeBuilder({ page }).analyze());

    // Every control is reachable with Tab and works from the keyboard.
    const sound = page.getByTestId('settings-sound');
    await tabTo(page, sound, browserName);
    await page.keyboard.press('Space');
    await expect(sound).toBeChecked();

    const motion = page.getByTestId('settings-reduced-motion');
    await tabTo(page, motion, browserName);
    const wasReduced = await motion.isChecked();
    await page.keyboard.press('Space');
    await expect(motion).toBeChecked({ checked: !wasReduced });

    // Radio groups: Tab reaches the checked one, arrows move between them.
    const system = page.getByTestId('settings-mode-system');
    await tabTo(page, system, browserName);
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('settings-mode-light')).toBeChecked();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('settings-mode-dark')).toBeChecked();
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');

    const workshop = page.getByTestId('settings-theme-workshop');
    await tabTo(page, workshop, browserName);
    await page.keyboard.press('ArrowDown');
    await expect(page.getByTestId('settings-theme-blueprint')).toBeChecked();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'blueprint');

    const quality = page.locator('input[name="settings-quality"]:checked');
    await tabTo(page, quality, browserName);
    const before = await quality.getAttribute('value');
    await page.keyboard.press(before === 'low' ? 'ArrowDown' : 'ArrowUp');
    await expect(quality).not.toHaveAttribute('value', before ?? '');

    await tabTo(page, page.getByTestId('tolerances-toggle'), browserName);
    // The language drop-down opens, moves and chooses from the keyboard (ADR-0057).
    const language = page.locator('#settings-language-selector');
    await tabTo(page, language, browserName);
    await page.keyboard.press('ArrowDown');
    await expect(language).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(language).toHaveAttribute('aria-expanded', 'false');
    await expect(language).toHaveAttribute('data-value', 'en');

    // Reset: open with Enter, Escape cancels and returns focus, then confirm from the keyboard.
    const reset = page.getByTestId('settings-reset');
    await tabTo(page, reset, browserName);
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('settings-reset-yes')).toBeFocused();
    await expectNoSeriousAxeViolations(await new AxeBuilder({ page }).analyze());
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('settings-reset-confirm')).toBeHidden();
    await expect(reset).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('settings-reset-status')).toHaveText('Progress reset.');
    await expect(reset).toBeFocused();
  });

  test('is reachable from the main navigation', async ({ page }) => {
    await page.goto('/library');
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Settings' })
      .click();
    await expect(page).toHaveURL(/\/settings$/);
    await expect(page$(page)).toBeVisible();
  });
});
