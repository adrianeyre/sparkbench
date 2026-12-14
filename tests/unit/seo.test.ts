import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { brandFiles, ico, iconSvg, ogImageSvg } from '../../scripts/brand';
import { headTags, robotsTxt, sitemapXml, structuredData, withPageMeta } from '../../scripts/seo';
import { absoluteUrl, PAGES, SITE } from '../../src/site';

const ROOT = resolve(import.meta.dirname, '../..');
const en = JSON.parse(readFileSync(resolve(ROOT, 'messages/en.json'), 'utf8')) as Record<
  string,
  string
>;

/** A PNG's width and height, from its IHDR chunk. */
function pngSize(png: Uint8Array): [number, number] {
  expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  const view = new DataView(png.buffer, png.byteOffset);
  return [view.getUint32(16), view.getUint32(20)];
}

describe('search and social metadata (ADR-0039)', () => {
  it('gives every page a unique title and description of a length search engines show in full', () => {
    expect(new Set(PAGES.map((p) => p.title)).size).toBe(PAGES.length);
    expect(new Set(PAGES.map((p) => p.description)).size).toBe(PAGES.length);
    for (const page of PAGES) {
      expect(page.title.length, page.title).toBeLessThanOrEqual(60);
      expect(page.description.length, page.path).toBeGreaterThanOrEqual(70);
      expect(page.description.length, page.path).toBeLessThanOrEqual(200);
    }
  });

  it("matches the app's English page titles, so the title doesn't change as the app starts", () => {
    const keys: Record<string, string> = {
      '/': 'page.title.bench',
      '/missions': 'page.title.missions',
      '/lessons': 'page.title.lessons',
      '/quiz': 'page.title.quiz',
      '/library': 'page.title.library',
      '/settings': 'page.title.settings',
      '/embed': 'page.title.embed',
    };
    for (const page of PAGES) expect(en[keys[page.path]!], page.path).toBe(page.title);
  });

  it('writes the title, description, canonical address and social cards', () => {
    const lessons = PAGES.find((p) => p.path === '/lessons')!;
    const tags = headTags(lessons);
    expect(tags).toContain(`<title>${lessons.title}</title>`);
    expect(tags).toContain(`<link rel="canonical" href="${SITE.url}/lessons" />`);
    for (const property of [
      'og:title',
      'og:description',
      'og:url',
      'og:image',
      'og:image:width',
      'og:image:height',
      'og:image:alt',
      'og:type',
      'og:site_name',
    ])
      expect(tags).toContain(`property="${property}"`);
    for (const name of [
      'description',
      'twitter:card',
      'twitter:title',
      'twitter:description',
      'twitter:image',
    ])
      expect(tags).toContain(`name="${name}"`);
    expect(tags).toContain(`content="${absoluteUrl('/og-image.png')}"`);
    expect(tags).toContain('content="summary_large_image"');
    expect(tags).toContain('content="index, follow');
  });

  it('keeps the Embed view out of search results and the sitemap', () => {
    const embed = PAGES.find((p) => p.path === '/embed')!;
    expect(headTags(embed)).toContain('content="noindex, follow"');
    expect(sitemapXml('2026-12-08')).not.toContain('/embed');
    expect(robotsTxt()).toContain('Disallow: /embed');
    expect(robotsTxt()).toContain(`Sitemap: ${SITE.url}/sitemap.xml`);
  });

  it('lists every other page in the sitemap', () => {
    const sitemap = sitemapXml('2026-12-08');
    for (const page of PAGES.filter((p) => !p.noindex))
      expect(sitemap).toContain(`<loc>${absoluteUrl(page.path)}</loc>`);
    expect(sitemap).toContain('<lastmod>2026-12-08</lastmod>');
  });

  it('escapes what it writes into attributes and the JSON-LD script', () => {
    const page = { path: '/x', file: 'x.html', title: 'A "B" <C>', description: '</script><b>' };
    const tags = headTags(page);
    expect(tags).toContain('<title>A &quot;B&quot; &lt;C&gt;</title>');
    expect(tags).not.toContain('</script><b>');
    const json = /<script type="application\/ld\+json">(.*)<\/script>/.exec(tags)![1]!;
    expect(JSON.parse(json)).toEqual(structuredData(page));
  });

  it("replaces a page's tags with another page's, and needs the marker to start with", () => {
    const html = '<head>\n<!-- seo -->\n<meta charset="utf-8" /></head>';
    const home = withPageMeta(html, PAGES[0]!);
    const quiz = withPageMeta(
      home,
      PAGES.find((p) => p.path === '/quiz')!,
    );
    expect(quiz).toContain('<title>Electronics Quizzes — Sparkbench</title>');
    expect(quiz.match(/<title>/g)).toHaveLength(1);
    expect(quiz).toContain('<meta charset="utf-8" />');
    expect(() => withPageMeta('<head></head>', PAGES[0]!)).toThrow('SEO marker');
  });

  it('describes the app as a free educational web application (schema.org)', () => {
    const data = structuredData(PAGES[0]!) as { '@graph': { '@type': string }[] };
    const app = data['@graph'].find((n) => n['@type'] === 'WebApplication') as Record<
      string,
      unknown
    >;
    expect(app).toMatchObject({
      name: 'Sparkbench',
      applicationCategory: 'EducationalApplication',
      isAccessibleForFree: true,
      offers: { price: '0' },
    });
  });

  it('index.html holds the marker and never disables zoom', () => {
    const html = readFileSync(resolve(ROOT, 'index.html'), 'utf8');
    expect(html).toContain('<!-- seo -->');
    expect(html).not.toMatch(/maximum-scale|user-scalable\s*=\s*no/);
    expect(html).toMatch(/<html lang="en"/);
  });
});

describe('brand files (ADR-0039)', () => {
  const files = brandFiles();

  it('has an icon for every major platform', () => {
    for (const path of [
      'favicon.ico',
      'favicon.svg',
      'apple-touch-icon.png',
      'browserconfig.xml',
      'og-image.png',
      'icons/icon-192.png',
      'icons/icon-512.png',
      'icons/icon-maskable-512.png',
      'icons/icon-monochrome-512.png',
      'icons/mstile-150x150.png',
      'icons/safari-pinned-tab.svg',
    ])
      expect(files[path], path).toBeDefined();
  });

  it('rasterises each PNG at the size its name says, and the social card at 1200 × 630', () => {
    for (const [path, data] of Object.entries(files)) {
      const size = /-(\d+)(?:x\d+)?\.png$/.exec(path);
      if (size && typeof data !== 'string') {
        const n = Number(size[1]);
        expect(pngSize(data), path).toEqual([n, n]);
      }
    }
    expect(pngSize(files['apple-touch-icon.png'] as Uint8Array)).toEqual([180, 180]);
    expect(pngSize(files['og-image.png'] as Uint8Array)).toEqual([
      SITE.ogImage.width,
      SITE.ogImage.height,
    ]);
  });

  it('packs 16, 32 and 48 px favicons into favicon.ico', () => {
    const data = files['favicon.ico'] as Uint8Array;
    const view = new DataView(data.buffer, data.byteOffset);
    expect([view.getUint16(0, true), view.getUint16(2, true), view.getUint16(4, true)]).toEqual([
      0, 1, 3,
    ]);
    expect([0, 1, 2].map((i) => data[6 + i * 16])).toEqual([16, 32, 48]);
    // 256 px is written as 0, as the format says.
    const big = ico([{ size: 256, png: new Uint8Array([1]) }]);
    expect(big[6]).toBe(0);
  });

  it('draws a full-bleed maskable icon and a single-colour monochrome one', () => {
    expect(iconSvg('maskable')).toMatch(/<rect width="512" height="512" fill=/);
    expect(iconSvg('maskable')).not.toContain('rx="112"');
    expect(iconSvg('monochrome').match(/fill="#[0-9a-f]{6}"/gi)).toHaveLength(1);
    expect(ogImageSvg()).toContain(SITE.host);
  });
});
