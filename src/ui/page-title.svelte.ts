/**
 * Each section has its own document title (WCAG 2.4.2), in the reader's
 * language. In English they match the titles the build writes into each
 * page's HTML from src/site.ts (ADR-0039; tests/unit/seo.test.ts checks).
 */
import { m } from '../paraglide/messages.js';
import { currentLocale } from './i18n';
import type { Section } from './router.svelte';

export type TitledPage = Section | 'embed';

export const pageTitles: Record<TitledPage, () => string> = {
  bench: m['page.title.bench'],
  missions: m['page.title.missions'],
  lessons: m['page.title.lessons'],
  quiz: m['page.title.quiz'],
  library: m['page.title.library'],
  settings: m['page.title.settings'],
  embed: m['page.title.embed'],
};

/** Keeps `document.title` on the current page's title, re-read on a language switch. */
export function usePageTitle(page: () => TitledPage): void {
  $effect(() => {
    currentLocale();
    document.title = pageTitles[page()]();
  });
}
