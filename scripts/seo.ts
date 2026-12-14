/**
 * Search and social metadata, written into the built HTML (ADR-0039).
 *
 * index.html holds a `<!-- seo -->` marker in its head; the build replaces it
 * with the home page's title, description, canonical address, Open Graph and
 * X/Twitter card tags and structured data (JSON-LD). Each other page
 * (/missions, /lessons, …) gets its own copy of the HTML with its own tags,
 * so a shared link previews the right page and the address answers 200 rather
 * than going through 404.html. robots.txt and sitemap.xml list the pages.
 */
import { absoluteUrl, PAGES, SITE, type PageMeta } from '../src/site.ts';

const START = '<!-- seo:start -->';
const END = '<!-- seo:end -->';
const MARKER = '<!-- seo -->';

function attr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Structured data (schema.org) for search engines' rich results. */
export function structuredData(page: PageMeta): object {
  const url = absoluteUrl(page.path);
  const image = absoluteUrl(SITE.ogImage.path);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE.url}/#website`,
        url: `${SITE.url}/`,
        name: SITE.name,
        description: SITE.description,
        inLanguage: [...SITE.languages],
        publisher: { '@id': `${SITE.url}/#author` },
      },
      {
        '@type': 'Person',
        '@id': `${SITE.url}/#author`,
        name: SITE.author,
        url: SITE.repository.replace(/\/[^/]+$/, ''),
      },
      {
        '@type': 'WebApplication',
        '@id': `${SITE.url}/#app`,
        name: SITE.name,
        url: `${SITE.url}/`,
        description: SITE.description,
        image,
        applicationCategory: 'EducationalApplication',
        applicationSubCategory: 'Electronics simulator',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript and WebGL 2 or WebGPU.',
        isAccessibleForFree: true,
        inLanguage: [...SITE.languages],
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' },
        author: { '@id': `${SITE.url}/#author` },
        license: 'https://opensource.org/licenses/MIT',
        accessibilitySummary:
          'Built to meet WCAG 2.2 Level AA: every feature works from the keyboard, with screen reader support, sufficient contrast and reduced motion.',
      },
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: page.title,
        description: page.description,
        isPartOf: { '@id': `${SITE.url}/#website` },
        about: { '@id': `${SITE.url}/#app` },
        primaryImageOfPage: image,
        inLanguage: 'en',
      },
    ],
  };
}

/** Every tag a page's head gets from its metadata. */
export function headTags(page: PageMeta): string {
  const url = absoluteUrl(page.path);
  const image = absoluteUrl(SITE.ogImage.path);
  const { width, height, alt } = SITE.ogImage;
  const meta = (key: 'name' | 'property', name: string, content: string) =>
    `<meta ${key}="${name}" content="${attr(content)}" />`;
  const json = JSON.stringify(structuredData(page)).replace(/</g, '\\u003c');
  return [
    START,
    `<title>${attr(page.title)}</title>`,
    meta('name', 'description', page.description),
    `<link rel="canonical" href="${url}" />`,
    meta(
      'name',
      'robots',
      page.noindex
        ? 'noindex, follow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', SITE.name),
    meta('property', 'og:title', page.title),
    meta('property', 'og:description', page.description),
    meta('property', 'og:url', url),
    meta('property', 'og:locale', SITE.locale),
    ...SITE.alternateLocales.map((l) => meta('property', 'og:locale:alternate', l)),
    meta('property', 'og:image', image),
    meta('property', 'og:image:secure_url', image),
    meta('property', 'og:image:type', 'image/png'),
    meta('property', 'og:image:width', String(width)),
    meta('property', 'og:image:height', String(height)),
    meta('property', 'og:image:alt', alt),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', page.title),
    meta('name', 'twitter:description', page.description),
    meta('name', 'twitter:image', image),
    meta('name', 'twitter:image:alt', alt),
    `<script type="application/ld+json">${json}</script>`,
    END,
  ].join('\n    ');
}

/** `html` with `page`'s tags in place of the marker (or of another page's tags). */
export function withPageMeta(html: string, page: PageMeta): string {
  const tags = headTags(page);
  if (html.includes(MARKER)) return html.replace(MARKER, tags);
  const start = html.indexOf(START);
  const end = html.indexOf(END);
  if (start === -1 || end === -1) throw new Error('The HTML has no SEO marker to replace');
  return `${html.slice(0, start)}${tags}${html.slice(end + END.length)}`;
}

export function robotsTxt(): string {
  return `# ${SITE.name}\nUser-agent: *\nAllow: /\nDisallow: /embed\n\nSitemap: ${absoluteUrl('/sitemap.xml')}\n`;
}

/** The sitemap: every indexable page, last modified `date` (YYYY-MM-DD). */
export function sitemapXml(date: string): string {
  const urls = PAGES.filter((p) => !p.noindex).map(
    (p) =>
      `  <url>\n    <loc>${absoluteUrl(p.path)}</loc>\n    <lastmod>${date}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${p.path === '/' ? '1.0' : '0.8'}</priority>\n  </url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

/** The home page; the others are copies of its HTML with their own tags. */
export const HOME = PAGES.find((p) => p.path === '/')!;
