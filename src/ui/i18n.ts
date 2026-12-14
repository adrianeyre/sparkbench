import { locales } from '../paraglide/runtime.js';
import { localeReady, reactiveLocale, switchLocale } from './locale.svelte';

export type Locale = (typeof locales)[number];

/** Locales from `messages/*.json`, as compiled by Paraglide. */
export const availableLocales: readonly Locale[] = locales;

/**
 * Where the browser's own name for a language is not what its speakers call it
 * ("Indonesia"), or where a browser has no data for it and answers in English ("Welsh").
 */
const OWN_NAMES: Readonly<Record<string, string>> = { cy: 'Cymraeg', id: 'Bahasa Indonesia' };

/** A locale's name in its own language, for example "English" or "Cymraeg". */
export function localeName(locale: string): string {
  const own = OWN_NAMES[locale];
  if (own) return own;
  try {
    const name = new Intl.DisplayNames([locale], { type: 'language' }).of(locale);
    return name ? name.charAt(0).toLocaleUpperCase(locale) + name.slice(1) : locale;
  } catch {
    return locale;
  }
}

/** The active locale. Reactive: templates and `$derived` values that read it update on a switch. */
export function currentLocale(): Locale {
  return reactiveLocale();
}

/** Remembers the choice (localStorage, via Paraglide) and switches language without a reload (#122). */
export function chooseLocale(locale: Locale): Promise<void> {
  return switchLocale(locale);
}

/** Keeps `<html lang>` in step with the active locale. */
export function applyDocumentLocale(): void {
  document.documentElement.lang = reactiveLocale();
}

/** Resolves once the remembered locale's messages have loaded (#214); English needs none. */
export function documentLocaleReady(): Promise<void> {
  return localeReady();
}
