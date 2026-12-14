import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { load, openWithHooks, runFor, shortCircuit, topView } from './circuits';
import { pixelDifference } from './helpers';

/**
 * Themes and Modes (#110, ADR-0057): six Themes, each light or dark. The UI and
 * the 3D Bench change together, at once, and stay readable.
 */

const THEMES = ['workshop', 'blueprint', 'circuit', 'copper', 'ultraviolet', 'graphite'] as const;
const MODES = ['light', 'dark'] as const;

/** Choices in turn, with the Bench look each should give. */
const STEPS = [
  { control: 'mode-dark', theme: 'workshop', mode: 'dark', bench: 'darkLab', background: 0x0c0e11 },
  {
    control: 'theme-blueprint',
    theme: 'blueprint',
    mode: 'dark',
    bench: 'blueprint',
    background: 0x0b2545,
  },
  {
    control: 'theme-copper',
    theme: 'copper',
    mode: 'dark',
    bench: 'darkLab',
    background: 0x0c0e11,
  },
  {
    control: 'mode-light',
    theme: 'copper',
    mode: 'light',
    bench: 'workshop',
    background: 0x2b2f36,
  },
] as const;

const benchTheme = (page: Page) =>
  page.evaluate(() => ({
    theme: window.__sparkbench!.benchTheme(),
    background: window.__sparkbench!.benchBackground(),
  }));

const cssBackground = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);

async function chooseSetting(page: Page, control: string) {
  const nav = page.getByRole('navigation', { name: 'Main' });
  await nav.getByRole('link', { name: 'Settings' }).click();
  await page.getByTestId(`settings-${control}`).check();
  await nav.getByRole('link', { name: 'Bench', exact: true }).click();
}

test.describe('themes and modes (#110, ADR-0057)', () => {
  test('[e2e] switching theme or mode updates the Bench and the UI without a reload, and persists', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await openWithHooks(page);
    await topView(page);
    // System mode on a light device, Workshop theme: the wooden bench.
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'workshop');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
    expect(await benchTheme(page)).toEqual({ theme: 'workshop', background: 0x2b2f36 });
    await page.evaluate(() => ((window as unknown as { marker: number }).marker = 1));
    const canvas = page.locator('canvas.bench-canvas');
    let previousShot = await canvas.screenshot();
    let previousCss = await cssBackground(page);
    let previousBench = 'workshop';

    for (const step of STEPS) {
      await chooseSetting(page, step.control);
      await expect(page.locator('html')).toHaveAttribute('data-theme', step.theme);
      await expect(page.locator('html')).toHaveAttribute('data-mode', step.mode);
      await expect
        .poll(() => benchTheme(page))
        .toEqual({ theme: step.bench, background: step.background });
      // The page looks different; so does the Bench when its look changed. Nothing reloaded.
      expect(await cssBackground(page)).not.toBe(previousCss);
      await page.waitForTimeout(300);
      const shot = await canvas.screenshot();
      if (step.bench !== previousBench)
        expect(await pixelDifference(page, previousShot, shot)).toBeGreaterThan(0.2);
      expect(await page.evaluate(() => (window as unknown as { marker?: number }).marker)).toBe(1);
      previousShot = shot;
      previousCss = await cssBackground(page);
      previousBench = step.bench;
    }

    await page.reload();
    await page.waitForFunction(() => (window.__sparkbench?.frameCount() ?? 0) > 3);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'copper');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
    expect(await benchTheme(page)).toEqual({ theme: 'workshop', background: 0x2b2f36 });
  });

  test('System mode follows the device’s dark mode', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await openWithHooks(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'workshop');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
    expect((await benchTheme(page)).theme).toBe('darkLab');
  });

  test('an old combined theme choice keeps its look', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('sparkbench.theme', 'darkLab'));
    await page.emulateMedia({ colorScheme: 'light' });
    await openWithHooks(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'workshop');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  });

  test('Wire colours and Fault indicators are the same in every theme', async ({ page }) => {
    await openWithHooks(page);
    await load(page, shortCircuit());
    await topView(page);
    await runFor(page, 0.02);
    const looks: unknown[] = [];
    for (const step of STEPS.slice(0, 3)) {
      await chooseSetting(page, step.control);
      await expect.poll(async () => (await benchTheme(page)).theme).toBe(step.bench);
      looks.push(
        await page.evaluate(() => ({
          wire: window.__sparkbench!.wireAppearance('short'),
          label: document.querySelector('[data-testid="fault-label"]')?.textContent?.trim(),
        })),
      );
    }
    expect(looks[1]).toEqual(looks[0]);
    expect(looks[2]).toEqual(looks[0]);
    expect((looks[0] as { label?: string }).label).toMatch(/Short circuit/);
  });

  for (const theme of THEMES)
    for (const mode of MODES)
      test(`[e2e] axe colour contrast passes in the ${theme} theme, ${mode} mode`, async ({
        page,
      }) => {
        test.setTimeout(90_000);
        await page.addInitScript(
          ([t, m]) => {
            localStorage.setItem('sparkbench.theme', t!);
            localStorage.setItem('sparkbench.mode', m!);
          },
          [theme, mode],
        );
        for (const path of ['/', '/missions', '/lessons', '/quiz', '/library', '/settings']) {
          await page.goto(path);
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          await expect(page.locator('html')).toHaveAttribute('data-mode', mode);
          await page.waitForLoadState('networkidle');
          const results = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
          expect(
            results.violations.flatMap((v) => v.nodes.map((n) => `${path}: ${n.target.join(' ')}`)),
          ).toEqual([]);
        }
        // The Settings page's danger confirmation too.
        await page.getByTestId('settings-reset').click();
        const results = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
        expect(results.violations.flatMap((v) => v.nodes.map((n) => n.target.join(' ')))).toEqual(
          [],
        );
      });
});
