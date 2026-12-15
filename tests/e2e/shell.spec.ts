import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { expectNoSeriousAxeViolations, choose } from './helpers';

test.describe('i18n (#12)', () => {
  test('<html lang="en"> on first load', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('language selector lists each language by its own name', async ({ page }) => {
    await page.goto('/');
    const language = page.getByLabel('Language');
    await expect(language).toHaveAttribute('data-value', 'en');
    await language.click();
    // Fourteen languages (ADR-0051, ADR-0057), in alphabetical order of their own names.
    await expect(page.getByRole('listbox').getByRole('option')).toHaveText([
      'Bahasa Indonesia',
      'Cymraeg',
      'Dansk',
      'Deutsch',
      'English',
      'Español',
      'Français',
      'Italiano',
      'Nederlands',
      'Norsk bokmål',
      'Polski',
      'Português (Brasil)',
      'Svenska',
      'Türkçe',
    ]);
    await expect(page.getByRole('option', { name: 'English' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  test('switching language re-renders in place and is remembered (#122)', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => ((window as unknown as { noReload: boolean }).noReload = true));
    await choose(page.getByLabel('Language'), 'de');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await expect(page.getByLabel('Sprache')).toHaveAttribute('data-value', 'de');
    expect(await page.evaluate(() => (window as unknown as { noReload?: boolean }).noReload)).toBe(
      true,
    );
    await page.reload();
    await expect(page.getByLabel('Sprache')).toHaveAttribute('data-value', 'de');
  });

  test('French is offered and translates the interface (ADR-0051)', async ({ page }) => {
    await page.goto('/');
    await choose(page.getByLabel('Language'), 'fr');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.getByLabel('Langue')).toHaveAttribute('data-value', 'fr');
    await expect(page.getByRole('link', { name: 'Leçons' })).toBeVisible();
  });
});

test.describe('app shell (#13)', () => {
  const sections = [
    { link: 'Missions', path: '/missions', heading: 'Missions' },
    { link: 'Lessons', path: '/lessons', heading: 'Lessons' },
    { link: 'Quiz', path: '/quiz', heading: 'Quiz' },
    { link: 'Library', path: '/library', heading: 'Library' },
  ];

  test('each nav link changes the section and path; back/forward work', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(page.getByTestId('bench')).toBeVisible();
    for (const s of sections) {
      await nav.getByRole('link', { name: s.link, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${s.path}$`));
      await expect(page.getByRole('heading', { level: 1, name: s.heading })).toBeVisible();
      await expect(nav.getByRole('link', { name: s.link, exact: true })).toHaveAttribute(
        'aria-current',
        'page',
      );
    }
    await page.goBack();
    await expect(page).toHaveURL(/\/quiz$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Quiz' })).toBeVisible();
    await page.goBack();
    await page.goBack();
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByTestId('bench')).toBeVisible();
    await page.goForward();
    await expect(page).toHaveURL(/\/missions$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Missions' })).toBeVisible();
  });

  test('navigating between sections keeps an existing #c=… fragment', async ({ page }) => {
    await page.goto('/#c=abc123');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await nav.getByRole('link', { name: 'Library', exact: true }).click();
    await expect(page).toHaveURL(/\/library#c=abc123$/);
    await nav.getByRole('link', { name: 'Bench', exact: true }).click();
    await expect(page).toHaveURL(/\/#c=abc123$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/library#c=abc123$/);
  });

  test('deep links load the right section', async ({ page }) => {
    await page.goto('/quiz');
    await expect(page.getByRole('heading', { level: 1, name: 'Quiz' })).toBeVisible();
  });

  test('axe: no serious or critical violations on every section', async ({ page }) => {
    // Six full pages, each a large tree (the Parts drawer, the Library): slow in software.
    test.setTimeout(180_000);
    for (const path of ['/', '/missions', '/lessons', '/quiz', '/library', '/settings']) {
      await page.goto(path);
      // Not 'networkidle': the service worker's precache of the whole build can keep the
      // network busy for minutes on a slow machine. The page is ready once it has its heading.
      await page.waitForLoadState('load');
      await expect(page.locator('h1').first()).toBeAttached();
      // Let fade-ins finish: colours part-way through one fail the contrast check.
      await page.evaluate(() =>
        Promise.all(
          document
            .getAnimations()
            .map((a) => (a.effect?.getTiming().iterations === Infinity ? null : a.finished)),
        ),
      );
      await expectNoSeriousAxeViolations(await new AxeBuilder({ page }).analyze());
    }
  });

  test('skip link moves focus to the Bench', async ({ page, browserName }) => {
    await page.goto('/#c=keep');
    // Safari (WebKit) only tabs to links with Option+Tab by default.
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    const skip = page.getByRole('link', { name: 'Skip to the Bench' });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main#bench')).toBeFocused();
    await expect(page).toHaveURL(/#c=keep$/);
  });

  test('landmarks are present', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(page.getByRole('main')).toBeVisible();
    // On small screens the closed sheets are hidden, so check the elements rather than roles.
    await expect(page.locator('aside[aria-label="Parts"]')).toBeAttached();
    await expect(page.locator('aside[aria-label="Properties"]')).toBeAttached();
  });
});

test.describe('small screens (#13)', () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test('no horizontal scroll at 360 × 740; drawer and panel open as sheets', async ({ page }) => {
    for (const path of ['/', '/missions', '/lessons', '/quiz', '/library', '/settings']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
    await page.goto('/');
    const drawer = page.getByRole('complementary', { name: 'Parts' });
    const panel = page.getByRole('complementary', { name: 'Properties' });
    await expect(drawer).toBeHidden();
    await expect(panel).toBeHidden();

    await page.getByRole('button', { name: 'Parts', exact: true }).click();
    await expect(drawer).toBeVisible();
    expect(await drawer.evaluate((el) => getComputedStyle(el).position)).toBe('fixed');
    await expect(drawer.locator('button[data-definition="resistor"]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();

    await page.getByRole('button', { name: 'Properties', exact: true }).click();
    await expect(panel).toBeVisible();
    expect(await panel.evaluate((el) => getComputedStyle(el).position)).toBe('fixed');
    await panel.getByRole('button', { name: 'Close' }).click();
    await expect(panel).toBeHidden();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe('lazy three.js (#14)', () => {
  test('the Lessons page does not download the scene chunk', async ({ page }) => {
    const scripts: string[] = [];
    page.on('request', (r) => {
      if (r.resourceType() === 'script') scripts.push(r.url());
    });
    await page.goto('/lessons');
    await page.waitForLoadState('networkidle');
    expect(scripts.some((u) => /\/assets\/scene-/.test(u))).toBe(false);
    await page.getByRole('link', { name: 'Bench', exact: true }).click();
    await expect.poll(() => scripts.some((u) => /\/assets\/scene-/.test(u))).toBe(true);
  });
});
