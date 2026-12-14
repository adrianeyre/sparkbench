/**
 * Extra files the static site needs, made at build time so nothing binary is
 * committed (#21, ADR-0039):
 * - the brand files: favicons, app icons for every platform, Windows tiles
 *   and the social card (scripts/brand.ts);
 * - each page's search and social metadata (scripts/seo.ts), written into
 *   index.html, and a copy of it per page (`lessons.html`, `embed.html`, …)
 *   with that page's own tags, so GitHub Pages serves `/lessons` itself (its
 *   pretty-URL rule maps it to `lessons.html`) with a 200, not via 404.html,
 *   which would drop the path (#119);
 * - robots.txt and sitemap.xml.
 * In `pnpm dev` the brand files are served from memory and index.html gets
 * the home page's tags.
 */
import type { Plugin } from 'vite';
import { PAGES } from '../src/site.ts';
import { brandFiles, contentType } from './brand.ts';
import { HOME, robotsTxt, sitemapXml, withPageMeta } from './seo.ts';

export function siteFilesPlugin(): Plugin {
  // Rasterising takes a moment: only once, and only when something asks.
  let files: Record<string, string | Uint8Array> | undefined;
  const brand = () => (files ??= brandFiles());
  return {
    name: 'sparkbench-site-files',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '').split('?')[0]!.replace(/^\//, '');
        const file = brand()[path];
        if (file === undefined) return next();
        res.setHeader('Content-Type', contentType(path));
        res.end(typeof file === 'string' ? file : Buffer.from(file));
      });
    },
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => withPageMeta(html, HOME),
    },
    generateBundle: {
      // After Vite's own HTML plugin has put index.html in the bundle.
      order: 'post',
      handler(_options, bundle) {
        for (const [fileName, source] of Object.entries(brand())) {
          this.emitFile({ type: 'asset', fileName, source });
        }
        const index = bundle['index.html'];
        if (index?.type !== 'asset') throw new Error('index.html is missing from the bundle');
        const html = String(index.source);
        for (const page of PAGES) {
          if (page.file === 'index.html') continue;
          this.emitFile({ type: 'asset', fileName: page.file, source: withPageMeta(html, page) });
        }
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt() });
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: sitemapXml(new Date().toISOString().slice(0, 10)),
        });
      },
    },
  };
}
