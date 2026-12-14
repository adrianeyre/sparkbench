import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { m } from '../../src/paraglide/messages.js';
import { getLocale, locales } from '../../src/paraglide/runtime.js';
import { isLocaleLoaded, lazyLocales, loadLocaleMessages } from '../../src/ui/locale-messages';
import { reactiveLocale, switchLocale } from '../../src/ui/locale.svelte';
import { findEntry, localised } from '../../src/learning/content/entries';

/** Only the active locale's messages load (#214, ADR-0085). */

const ROOT = resolve(import.meta.dirname, '../..');
const read = (locale: string) =>
  JSON.parse(readFileSync(resolve(ROOT, `messages/${locale}.json`), 'utf8')) as Record<
    string,
    string
  >;
type Message = (inputs?: Record<string, unknown>, options?: { locale?: string }) => string;
const messages = m as unknown as Record<string, Message>;
const en = read('en');

/** Every placeholder filled with its own name, so a wrong substitution shows. */
function inputsFor(text: string): Record<string, string> {
  return Object.fromEntries(
    [...text.matchAll(/\{(\w+)\}/g)].map(([, name]) => [name, `<${name}>`]),
  );
}
const fill = (text: string) => text.replace(/\{(\w+)\}/g, (_, name: string) => `<${name}>`);

describe('loading only the active locale’s messages (#214)', () => {
  it('every locale but English loads on demand', () => {
    expect(lazyLocales().sort()).toEqual(locales.filter((l) => l !== 'en').sort());
    expect(isLocaleLoaded('en')).toBe(true);
    // The learning content index starts with English titles and summaries only.
    const entry = findEntry('missions', 'pico-weather-screen')!;
    expect(Object.keys(entry.titles)).toEqual(['en']);
    expect(localised(entry.titles, 'pl')).toBe(entry.titles.en);
  });

  it('[unit] a message falls back to English while its locale is loading, then translates', async () => {
    expect(isLocaleLoaded('cy')).toBe(false);
    const loading = loadLocaleMessages('cy');
    expect(messages['run.run']!({}, { locale: 'cy' })).toBe(en['run.run']);
    expect(messages['bench.debug.fps']!({ fps: 60 }, { locale: 'cy' })).toBe('FPS: 60');
    await loading;
    expect(isLocaleLoaded('cy')).toBe(true);
    expect(messages['run.run']!({}, { locale: 'cy' })).toBe(read('cy')['run.run']);
    // A second load shares the first.
    await expect(loadLocaleMessages('cy')).resolves.toBeUndefined();
  });

  it.each(locales.filter((l) => l !== 'en'))(
    '[unit] every message resolves in %s once loaded, placeholders filled',
    async (locale) => {
      await loadLocaleMessages(locale);
      const translated = read(locale);
      const wrong: string[] = [];
      for (const [key, text] of Object.entries(en)) {
        if (key.startsWith('$')) continue;
        const fn = messages[key];
        if (typeof fn !== 'function') {
          wrong.push(`${key}: no m function`);
          continue;
        }
        const expected = fill(translated[key] ?? text);
        if (fn(inputsFor(text), { locale }) !== expected) wrong.push(key);
      }
      expect(wrong).toEqual([]);
    },
  );

  it('[unit] every message still resolves in English', () => {
    for (const [key, text] of Object.entries(en)) {
      if (key.startsWith('$')) continue;
      expect(messages[key]!(inputsFor(text), { locale: 'en' }), key).toBe(fill(text));
    }
  });

  it('[unit] switching language loads that locale’s messages and then switches', async () => {
    expect(reactiveLocale()).toBe('en');
    const switching = switchLocale('sv');
    // The current language stays until the new one has loaded.
    expect(reactiveLocale()).toBe('en');
    await switching;
    expect(isLocaleLoaded('sv')).toBe(true);
    expect(reactiveLocale()).toBe('sv');
    expect(getLocale()).toBe('sv');
    expect(messages['run.run']!()).toBe(read('sv')['run.run']);
    await switchLocale('en');
    expect(messages['run.run']!()).toBe(en['run.run']);
  });

  it('[unit] a later choice made while an earlier one loads wins', async () => {
    const first = switchLocale('tr');
    const second = switchLocale('nb');
    await Promise.all([first, second]);
    expect(reactiveLocale()).toBe('nb');
    await switchLocale('en');
  });

  it('[unit] the learning content index carries English, and a language’s titles load with it', async () => {
    const entry = () => findEntry('missions', 'pico-weather-screen')!;
    await loadLocaleMessages('pl');
    expect(entry().titles.pl).toBeTypeOf('string');
    expect(entry().titles.pl).not.toBe(entry().titles.en);
    expect(localised(entry().summaries, 'pl')).not.toBe(entry().summaries.en);
  });
});
