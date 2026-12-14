/**
 * The active locale as reactive state (#122). Paraglide's `getLocale()` is
 * pointed at this state, so every `m.*()` call and every number formatted in
 * a template re-renders when the language changes, with no page reload.
 *
 * Only English is in the initial load (#214, ADR-0085): another locale's
 * messages are fetched when it is chosen, and the switch happens once they
 * have arrived, so the interface never shows a mix of two languages.
 */
import {
  baseLocale,
  getLocale,
  isLocale,
  overwriteGetLocale,
  setLocale,
} from '../paraglide/runtime.js';
import { isLocaleLoaded, loadLocaleMessages } from './locale-messages';

type Locale = ReturnType<typeof getLocale>;

function initialLocale(): Locale {
  try {
    return getLocale();
  } catch {
    return baseLocale;
  }
}

const state = $state<{ current: Locale; loaded: number }>({
  current: initialLocale(),
  loaded: 0,
});

overwriteGetLocale(() => {
  // Read so templates also re-render when the active locale's messages finish loading.
  void state.loaded;
  return state.current;
});

/** The active locale. Reading it inside a template or `$derived` tracks it. */
export function reactiveLocale(): Locale {
  return state.current;
}

let latestChoice = 0;

/**
 * Loads the remembered locale's messages at start-up. Until they arrive (or if they
 * can't), messages fall back to English, and they re-render once loaded.
 */
export function localeReady(): Promise<void> {
  const locale = state.current;
  if (isLocaleLoaded(locale)) return Promise.resolve();
  return loadLocaleMessages(locale).then(
    () => {
      state.loaded++;
    },
    () => undefined,
  );
}

/**
 * Switches language in place: remembers the choice, loads its messages if needed and
 * re-renders, without a reload. The current language stays until the new one is ready.
 */
export async function switchLocale(locale: string): Promise<void> {
  if (!isLocale(locale) || locale === state.current) return;
  const choice = ++latestChoice;
  try {
    await loadLocaleMessages(locale);
  } catch {
    // Offline before the language was ever loaded: switch anyway, in English until it can load.
  }
  // A later choice made while this one was loading wins.
  if (choice !== latestChoice) return;
  // Paraglide writes the choice to localStorage; reload: false keeps the page (and the Bench) as it is.
  void setLocale(locale, { reload: false });
  state.current = locale;
  if (typeof document !== 'undefined') document.documentElement.lang = locale;
}
