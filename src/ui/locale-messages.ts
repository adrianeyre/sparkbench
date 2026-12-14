/// <reference types="vite/client" />
/**
 * The translated messages of the locales other than English, loaded one locale at a time
 * (#214, ADR-0085). Compiled message functions keep only their English text (see
 * `scripts/locale-split-plugin.ts`) and ask `localeMessage` for any other locale's;
 * until that locale's `messages/<locale>.json` has loaded, they answer in English.
 */

import { loadContentLanguage } from '../learning/content/entries';

type Inputs = Readonly<Record<string, unknown>> | undefined;
export type TranslatedMessage = (inputs: Inputs) => string;

/** Each translated locale's messages file, as its own lazy chunk. */
const files = import.meta.glob<Readonly<Record<string, string>>>(
  ['../../messages/*.json', '!../../messages/en.json'],
  { import: 'default' },
);

function localeOf(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1, -'.json'.length);
}

type Catalogue = Readonly<Record<string, string>>;
const loaders = new Map<string, () => Promise<Catalogue>>(
  Object.entries(files).map(([path, load]) => [localeOf(path), load]),
);
const catalogues = new Map<string, ReadonlyMap<string, TranslatedMessage>>();
const pending = new Map<string, Promise<void>>();
/** Locales whose messages and content texts have both loaded. */
const ready = new Set<string>();

/** `"{count} Wires"` → a function filling in `count`, as Paraglide's compiled messages do. */
function compileMessage(text: string): TranslatedMessage {
  const parts = text.split(/\{(\w+)\}/);
  if (parts.length === 1) return () => text;
  return (inputs) =>
    parts.map((part, index) => (index % 2 === 0 ? part : `${inputs?.[part]}`)).join('');
}

/** The locales whose messages load on demand: every shipped locale but English. */
export function lazyLocales(): string[] {
  return [...loaders.keys()];
}

/** Whether a locale's messages are ready (English always is). */
export function isLocaleLoaded(locale: string): boolean {
  return !loaders.has(locale) || ready.has(locale);
}

/**
 * Loads a locale's messages, and the learning content's titles and summaries in it, once;
 * later calls share the first load. English needs none.
 */
export function loadLocaleMessages(locale: string): Promise<void> {
  if (!loaders.has(locale) || ready.has(locale)) return Promise.resolve();
  return Promise.all([loadMessages(locale), loadContentLanguage(locale)]).then(() => {
    ready.add(locale);
  });
}

function loadMessages(locale: string): Promise<void> {
  const load = loaders.get(locale);
  if (!load || catalogues.has(locale)) return Promise.resolve();
  const already = pending.get(locale);
  if (already) return already;
  const loading = load().then(
    (json) => {
      const catalogue = new Map<string, TranslatedMessage>();
      for (const [key, text] of Object.entries(json)) {
        if (!key.startsWith('$') && typeof text === 'string')
          catalogue.set(key, compileMessage(text));
      }
      catalogues.set(locale, catalogue);
      pending.delete(locale);
    },
    (error: unknown) => {
      // Let a later choice of the same language try again (for example once back online).
      pending.delete(locale);
      throw error;
    },
  );
  pending.set(locale, loading);
  return loading;
}

/** A message in a translated locale, or undefined while that locale is still loading. */
export function localeMessage(locale: string, key: string): TranslatedMessage | undefined {
  return catalogues.get(locale)?.get(key);
}
