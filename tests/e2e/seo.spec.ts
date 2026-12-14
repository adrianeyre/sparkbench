import { expect, test } from '@playwright/test';
import { choose } from './helpers';

const pages = [
  { path: '/', title: 'Sparkbench — 3D Electronics Simulator in Your Browser' },
  { path: '/missions', title: 'Electronics Missions — Sparkbench' },
  { path: '/lessons', title: 'Electronics Lessons — Sparkbench' },
  { path: '/quiz', title: 'Electronics Quizzes — Sparkbench' },
  { path: '/library', title: 'Component Library — Sparkbench' },
];

test.describe('search and social metadata (ADR-0039)', () => {
  for (const { path, title } of pages) {
    test(`${path} is served with its own title, canonical address and social card`, async ({
      request,
    }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain(`<title>${title}</title>`);
      const url = `https://sparkbench.adrianeyre.co.uk${path}`;
      expect(html).toContain(`<link rel="canonical" href="${url}" />`);
      expect(html).toContain(`<meta property="og:url" content="${url}" />`);
      expect(html).toContain(`<meta property="og:title" content="${title}" />`);
      expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
      expect(html).toContain(
        '<meta property="og:image" content="https://sparkbench.adrianeyre.co.uk/og-image.png" />',
      );
    });
  }

  test('keeps the document title as you move between sections (WCAG 2.4.2)', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(pages[0]!.title);
    await page.getByRole('link', { name: 'Library' }).click();
    await expect(page).toHaveTitle('Component Library — Sparkbench');
    await choose(page.getByLabel('Language'), 'de');
    await expect(page).toHaveTitle('Bauteilbibliothek — Sparkbench');
  });

  test('serves the social card, icons, manifest, robots.txt and sitemap', async ({ request }) => {
    for (const [path, type] of [
      ['/og-image.png', 'image/png'],
      ['/favicon.ico', 'image/'],
      ['/favicon.svg', 'image/svg+xml'],
      ['/apple-touch-icon.png', 'image/png'],
      ['/icons/icon-maskable-512.png', 'image/png'],
      ['/browserconfig.xml', 'xml'],
      ['/robots.txt', 'text/plain'],
      ['/sitemap.xml', 'xml'],
    ] as const) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      expect(response.headers()['content-type'], path).toContain(type);
    }
    const manifest = (await (await request.get('/manifest.webmanifest')).json()) as {
      icons: { purpose: string }[];
    };
    expect(manifest.icons.map((i) => i.purpose)).toEqual(
      expect.arrayContaining(['any', 'maskable', 'monochrome']),
    );
  });
});
