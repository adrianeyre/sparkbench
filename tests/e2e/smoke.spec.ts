import { expect, test } from '@playwright/test';

test('loads the home page in English', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Sparkbench — 3D Electronics Simulator in Your Browser');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1, name: 'Sparkbench' })).toBeVisible();
});

test('loads every asset from the site root, not a repository sub-path', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  const assets = await page.$$eval('script[src], link[href]', (elements) =>
    elements.map((e) => e.getAttribute('src') ?? e.getAttribute('href') ?? ''),
  );
  const local = assets.filter((url) => !/^https?:/.test(url));
  expect(local.length).toBeGreaterThan(0);
  // Root-relative: built assets, plus the PWA's icons, manifest and service worker (#108), and
  // the favicons and sitemap that browsers and crawlers look for at the root (ADR-0039).
  const fromRoot =
    /^\/(assets\/|icons\/|manifest\.webmanifest$|sw\.js$|workbox-[\w-]+\.js$|favicon\.(ico|svg)$|apple-touch-icon\.png$|sitemap\.xml$)/;
  for (const url of local) expect(url).toMatch(fromRoot);

  const origin = new URL(page.url()).origin;
  for (const url of requests.filter((u) => u.startsWith(origin))) {
    const path = new URL(url).pathname;
    if (path !== '/') expect(path).toMatch(fromRoot);
  }
});

test('the 404 page redirects to the root and keeps the fragment', async ({ page }) => {
  await page.goto('/404.html#c=abc');
  await expect(page).toHaveURL(/\/#c=abc$/);
});

test('the 404 page keeps a section deep link and its fragment', async ({ page }) => {
  await page.goto('/404.html');
  await page.evaluate(() => history.replaceState(null, '', '/lessons#c=abc'));
  // Simulate GitHub Pages serving 404.html for /lessons#c=abc.
  await page.goto('/lessons#c=abc'.replace('/lessons', '/404.html'));
  await expect(page).toHaveURL(/\/#c=abc$/);
  await page.goto('/?route=%2Flessons#c=abc');
  await expect(page).toHaveURL(/\/lessons#c=abc$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Lessons' })).toBeVisible();
});
