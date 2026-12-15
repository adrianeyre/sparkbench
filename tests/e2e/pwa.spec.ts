import { cp, mkdtemp, readFile, rm, appendFile, stat } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';

import { expect, test, type Page } from '@playwright/test';

import { ledCircuit, load, openWithHooks } from './circuits';
import { FIRST_FRAMES_TIMEOUT } from './helpers';

/** #108: installable PWA, offline use, and the update prompt. */

const dist = new URL('../../dist/', import.meta.url).pathname;

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
};

/** Serves a private copy of the built site, so a test can "deploy" a new build to it. */
async function serveCopy(): Promise<{ root: string; url: string; server: Server }> {
  const root = await mkdtemp(join(tmpdir(), 'sparkbench-pwa-'));
  await cp(dist, root, { recursive: true });
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent((req.url ?? '/').split(/[?#]/)[0]!));
    let file = join(root, path);
    try {
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    } catch {
      file = join(root, 'index.html');
    }
    try {
      const body = await readFile(file);
      res.writeHead(200, {
        'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
        'Cache-Control': 'no-cache',
      });
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  return { root, url: `http://127.0.0.1:${port}`, server };
}

/** Waits until the service worker is active (everything precached) and controls the page. */
async function waitForServiceWorker(page: Page) {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  if (!(await page.evaluate(() => navigator.serviceWorker.controller !== null))) {
    await page.reload();
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  }
  await expect
    .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null))
    .toBe(true);
}

test.describe('Installable PWA (#108)', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Service worker checks use Chromium');
  // The service worker precaches the whole build (thousands of files) before it is ready.
  test.describe.configure({ timeout: 240_000 });

  test('the manifest and service worker make the app installable', async ({ page }) => {
    await page.goto('/');
    await waitForServiceWorker(page);
    const manifest = await (await page.request.get('/manifest.webmanifest')).json();
    expect(manifest).toMatchObject({
      short_name: 'Sparkbench',
      display: 'standalone',
      start_url: '/',
    });
    const cdp = await page.context().newCDPSession(page);
    // The same check Lighthouse's "installable manifest" audit ran.
    await expect
      .poll(async () => (await cdp.send('Page.getInstallabilityErrors')).installabilityErrors, {
        timeout: 15_000,
      })
      .toEqual([]);
    const icon = await page.request.get('/icons/icon-512.png');
    expect(icon.headers()['content-type']).toContain('image/png');
  });

  test('after the first load, going offline and reloading still opens the Bench and the saved Circuit', async ({
    page,
    context,
  }) => {
    await openWithHooks(page);
    await waitForServiceWorker(page);
    await load(page, ledCircuit());
    // Wait for the auto-save to be written.
    await page.waitForTimeout(1500);

    await context.setOffline(true);
    await page.reload();
    await page.waitForFunction(() => (window.__sparkbench?.frameCount() ?? 0) > 3, null, {
      timeout: FIRST_FRAMES_TIMEOUT,
    });
    await expect(page.getByTestId('network-status')).toContainText('Offline');
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.circuit().components.map((c) => c.id)))
      .toEqual(['supply', 'resistor', 'led']);
    // Lazily loaded parts work offline too: the solver runs.
    await page.getByTestId('run-toggle').click();
    await expect
      .poll(() => page.evaluate(() => window.__sparkbenchSim!.time()), { timeout: 15_000 })
      .toBeGreaterThan(0.01);
    await context.setOffline(false);
    await expect(page.getByTestId('network-status')).not.toContainText('Offline');
  });

  test('a new deploy shows the update prompt; the old version keeps running until accepted', async ({
    page,
  }) => {
    const site = await serveCopy();
    try {
      await page.goto(`${site.url}/`);
      await waitForServiceWorker(page);
      await expect(page.getByTestId('update-prompt')).toHaveCount(0);
      await page.evaluate(() => ((window as unknown as { oldVersion: boolean }).oldVersion = true));

      // "Deploy" a new build: any change to sw.js is a new version.
      await appendFile(join(site.root, 'sw.js'), '\n// new build\n');
      await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()));

      const prompt = page.getByRole('alertdialog', { name: 'Update available' });
      await expect(prompt).toBeVisible({ timeout: 20_000 });
      // Not activated behind the user's back: same page, a new worker waiting.
      await page.waitForTimeout(1000);
      expect(
        await page.evaluate(() => (window as unknown as { oldVersion?: boolean }).oldVersion),
      ).toBe(true);
      expect(
        await page.evaluate(
          async () => (await navigator.serviceWorker.getRegistration())?.waiting !== null,
        ),
      ).toBe(true);

      // "Later" keeps the old version.
      await prompt.getByRole('button', { name: 'Later' }).click();
      await expect(prompt).toHaveCount(0);
      expect(
        await page.evaluate(() => (window as unknown as { oldVersion?: boolean }).oldVersion),
      ).toBe(true);

      // Next time, accepting reloads into the new version.
      await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()));
      await page.reload();
      const again = page.getByRole('alertdialog', { name: 'Update available' });
      await expect(again).toBeVisible({ timeout: 20_000 });
      await Promise.all([
        page.waitForEvent('load'),
        again.getByRole('button', { name: 'Reload' }).click(),
      ]);
      await expect
        .poll(() => page.evaluate(() => (window as unknown as { oldVersion?: boolean }).oldVersion))
        .toBeUndefined();
      await expect
        .poll(() =>
          page.evaluate(
            async () => (await navigator.serviceWorker.getRegistration())?.waiting ?? null,
          ),
        )
        .toBeNull();
      await expect(page.getByTestId('update-prompt')).toHaveCount(0);
    } finally {
      site.server.close();
      await rm(site.root, { recursive: true, force: true });
    }
  });
});
