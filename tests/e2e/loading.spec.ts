import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page, type Route } from '@playwright/test';

/** Every WCAG 2.0, 2.1 and 2.2 rule at Levels A and AA that axe-core checks. */
const WCAG_22_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/**
 * Holds back the lazy chunks whose file names match `chunk` (such as the 3D engine's
 * `scene-*.js`) until `release` is called, so a test can see what shows while they are on
 * their way. Everything else, including the entry script and its imports, loads as usual.
 */
async function holdChunks(page: Page, chunk: RegExp): Promise<() => void> {
  const held: Route[] = [];
  let holding = true;
  await page.route(
    (url) => chunk.test(url.pathname),
    (route) => {
      if (holding) held.push(route);
      else void route.continue();
    },
  );
  return () => {
    holding = false;
    for (const route of held.splice(0)) void route.continue();
  };
}

test.describe('loading feedback: a spinner, a progress bar and what is happening', () => {
  test('the start-up screen shows its step until the app takes over', async ({ page }) => {
    let releaseEntry: () => void = () => {};
    const entryHeld = new Promise<void>((resolve) => (releaseEntry = resolve));
    await page.route('**/*.js', async (route) => {
      if (route.request().resourceType() === 'script') await entryHeld;
      await route.continue();
    });
    await page.goto('/', { waitUntil: 'commit' });

    const boot = page.locator('#boot-loading');
    await expect(boot.getByRole('status')).toContainText('Loading Sparkbench');
    await expect(boot.locator('.spinner')).toBeVisible();
    await expect(boot.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      'Step 1 of 2: Downloading Sparkbench',
    );

    releaseEntry();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(boot).toHaveCount(0);
  });

  test('the Bench shows its steps, and part pictures spin, while the 3D engine downloads', async ({
    page,
  }) => {
    const release = await holdChunks(page, /^\/assets\/scene-[\w-]+\.js$/);
    // Not the load event: some engines hold it until the held chunk arrives.
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const loading = page.getByTestId('loading-indicator').filter({ hasText: 'Loading the Bench' });
    await expect(loading).toBeVisible();
    await expect(loading.locator('.spinner')).toBeVisible();
    await expect(loading).toHaveAttribute('data-step', '1');
    await expect(loading).toHaveAttribute('data-steps', '3');
    await expect(loading.getByRole('progressbar', { name: 'Loading the Bench' })).toHaveAttribute(
      'aria-valuetext',
      'Step 1 of 3: Downloading the 3D engine',
    );
    await expect(loading).toContainText('Step 1 of 3: Downloading the 3D engine');

    // The Parts drawer's pictures wait for the Bench to draw them: each spins meanwhile.
    if (page.viewportSize()!.width >= 768) {
      await expect(page.locator('.loading-image[data-loading] .spinner').first()).toBeVisible();
    }

    // The loading state meets WCAG 2.2 AA too.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const results = await new AxeBuilder({ page })
      .withTags(WCAG_22_AA)
      .include('[data-testid="loading-indicator"]')
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);

    release();
    await expect(loading).toHaveCount(0, { timeout: 60_000 });
    // Then the Bench draws, or says it cannot (no WebGL, as in Firefox on CI).
    await expect(
      page.getByRole('application', { name: /Bench/ }).or(page.getByTestId('renderer-unsupported')),
    ).toBeVisible();
  });

  test('a content page names what is loading while its code downloads', async ({ page }) => {
    const release = await holdChunks(page, /^\/assets\/MissionsSection-[\w-]+\.js$/);
    // Not the load event: some engines hold it until the held chunk arrives.
    await page.goto('/missions', { waitUntil: 'domcontentloaded' });
    const loading = page.getByRole('status').filter({ hasText: 'Loading Missions' });
    await expect(loading).toBeVisible();
    await expect(loading.getByRole('progressbar', { name: 'Loading Missions…' })).toBeVisible();
    release();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'Loading' })).toHaveCount(0);
  });
});
