import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import { contentIndexPlugin } from './scripts/content-plugin.ts';
import { localeSplitPlugin } from './scripts/locale-split-plugin.ts';
import { paraglideOptions } from './scripts/paraglide-options.ts';
import { readFileSync } from 'node:fs';
import { BACKGROUND_COLOUR, THEME_COLOUR } from './scripts/brand.ts';
import { siteFilesPlugin } from './scripts/site-files-plugin.ts';
import { syncLocales } from './scripts/sync-locales.ts';
import DurationSequencer from './scripts/test-sequencer.ts';
import { SITE } from './src/site.ts';

/** The version the footer shows: package.json's, which each release sets (ADR-0040). */
const { version } = JSON.parse(readFileSync(new URL('package.json', import.meta.url), 'utf8')) as {
  version: string;
};

// Adding messages/<locale>.json adds a locale with no code change (#12).
syncLocales(import.meta.dirname);

// The site is served from the root of sparkbench.adrianeyre.co.uk.
export default defineConfig({
  base: '/',
  // The dev server's port (`pnpm dev`). `pnpm preview` and the end-to-end tests keep 4173.
  server: { port: 5221 },
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
  // The solver worker is an ES module worker, so the physics engine it loads only for an
  // Arena Run (#207, ADR-0073) stays a chunk of its own instead of being inlined into it.
  worker: { format: 'es' },
  plugins: [
    svelte(),
    paraglideVitePlugin(paraglideOptions),
    // Only English stays in each compiled message; other locales load on demand (#214).
    localeSplitPlugin(import.meta.dirname),
    contentIndexPlugin(import.meta.dirname),
    siteFilesPlugin(),
    // Installable, works offline, never updates mid-session (#108, ADR-0031).
    VitePWA({
      // Unit tests that build the app in memory (solver-chunk.test.ts) must not write sw.js to disk.
      disable: process.env.VITEST === 'true',
      // A new version waits until the user accepts the 'Update available' prompt.
      registerType: 'prompt',
      // Registered by src/ui/pwa/pwa.svelte.ts, which owns the prompt.
      injectRegister: false,
      manifestFilename: 'manifest.webmanifest',
      manifest: {
        id: '/',
        name: `${SITE.name}: ${SITE.tagline}`,
        short_name: SITE.name,
        description: SITE.description,
        lang: 'en',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        theme_color: THEME_COLOUR,
        background_color: BACKGROUND_COLOUR,
        categories: ['education', 'productivity', 'utilities'],
        icons: [
          { src: '/icons/icon-96.png', sizes: '96x96', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-1024.png', sizes: '1024x1024', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          {
            src: '/icons/icon-maskable-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/icons/icon-monochrome-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'monochrome',
          },
        ],
        // Long-press (Android) or right-click (desktop) the installed app's icon.
        shortcuts: [
          {
            name: 'Missions',
            url: '/missions',
            icons: [{ src: '/icons/icon-96.png', sizes: '96x96' }],
          },
          {
            name: 'Lessons',
            url: '/lessons',
            icons: [{ src: '/icons/icon-96.png', sizes: '96x96' }],
          },
          { name: 'Quiz', url: '/quiz', icons: [{ src: '/icons/icon-96.png', sizes: '96x96' }] },
          {
            name: 'Library',
            url: '/library',
            icons: [{ src: '/icons/icon-96.png', sizes: '96x96' }],
          },
        ],
      },
      workbox: {
        // The app shell and every hashed chunk, lazy ones included (the Bench, the solver
        // and its worker, the save format, learning content), so everything works offline
        // after the first visit even if it was never opened online.
        globPatterns: ['**/*.{html,js,css,svg,png,webmanifest}'],
        // The social card and the biggest icons are for other sites and installers, not the app.
        globIgnores: [
          '404.html',
          'og-image.png',
          'apple-touch-icon.png',
          'icons/icon-1024.png',
          'icons/mstile-*.png',
          'icons/icon-monochrome-*.png',
          'icons/icon-maskable-*.png',
          // The physics engine (#207, ADR-0066): about 1.6 MB gzipped and only for the Arena,
          // so it is cached when first used (below), never downloaded up front.
          'assets/rapier-*.js',
          // Learning content and part descriptions in the 13 other languages (#219, #314):
          // thousands of small chunks, and a visitor reads one language. Each is cached when
          // first opened (below); offline, one never opened shows in English.
          'assets/content-*-{cy,da,de,es,fr,id,it,nb,nl,pl,pt-BR,sv,tr}-????????.js',
        ],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/404\.html$/],
        cleanupOutdatedCaches: true,
        // No skipWaiting/clientsClaim: the running version stays until the user reloads.
        skipWaiting: false,
        clientsClaim: false,
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        runtimeCaching: [
          {
            // Anything under /assets/ missing from the precache: the physics engine, once the
            // Arena has loaded it, so the Arena works offline after its first use.
            urlPattern: ({ url }) => url.pathname.startsWith('/assets/'),
            handler: 'CacheFirst',
            // Room for the translated learning content a visitor opens (#314), as well.
            options: { cacheName: 'sparkbench-assets', expiration: { maxEntries: 1000 } },
          },
        ],
      },
    }),
  ],
  build: {
    target: 'es2023',
    // three.js lives in the lazily loaded `scene` chunk (#14), which is bigger than Vite's default warning size.
    chunkSizeWarningLimit: 1000,
    rolldownOptions: {
      output: {
        // Each learning content file is its own lazy chunk (#46), named after the item so
        // it is easy to spot: content/lessons/ohms-law/en.md → content-lessons-ohms-law-en-<hash>.js
        chunkFileNames: (chunk) => {
          // Each translated locale's messages (#214): messages/de.json → messages-de-<hash>.js
          const messages = /\/messages\/([A-Za-z-]+)\.json$/.exec(chunk.facadeModuleId ?? '');
          if (messages) return `assets/messages-${messages[1]}-[hash].js`;
          const match = /\/content\/([a-z]+)\/([a-z0-9-]+)\/([A-Za-z0-9-]+)\.(json|md)/.exec(
            chunk.facadeModuleId ?? '',
          );
          if (!match) return 'assets/[name]-[hash].js';
          const [, kind, id, file] = match;
          const suffix = file === id ? '' : `-${file}`;
          return `assets/content-${kind}-${id}${suffix}-[hash].js`;
        },
      },
    },
  },
  test: {
    include: [
      'src/**/*.test.ts',
      'tests/unit/**/*.test.ts',
      'reference/**/*.test.ts',
      'scripts/**/*.test.ts',
      'release/**/*.test.ts',
    ],
    // The model and solver must run without a DOM (in Node and in the worker),
    // so every unit test runs in Node. UI tests render with `svelte/server`.
    environment: 'node',
    // Content checks read every Lesson, Mission and Template and solve their Circuits:
    // a few seconds alone, but more than the default 5 s while every file runs at once.
    testTimeout: 30_000,
    // `--shard` splits the files by how long each takes (tests/unit-timings.json), so
    // every CI shard finishes at about the same time.
    sequence: { sequencer: DurationSequencer },
    // Type-level tests (e.g. the Circuit is read-only) live in *.test-d.ts.
    typecheck: {
      enabled: true,
      include: ['src/**/*.test-d.ts'],
      tsconfig: './tsconfig.app.json',
    },
  },
});
