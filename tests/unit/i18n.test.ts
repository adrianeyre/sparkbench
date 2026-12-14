import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { m } from '../../src/paraglide/messages.js';
import { locales, baseLocale } from '../../src/paraglide/runtime.js';
import { componentTextKeys } from '../../src/ui/componentText';
import { featureTextKeys } from '../../src/ui/featureText';
import { definitions } from '../../src/model';
import { localeName } from '../../src/ui/i18n';
import { hasPinName } from '../../src/ui/pinText';
import { SITE } from '../../src/site';

const ROOT = resolve(import.meta.dirname, '../..');

function messages(locale: string): Record<string, string> {
  return JSON.parse(readFileSync(resolve(ROOT, `messages/${locale}.json`), 'utf8')) as Record<
    string,
    string
  >;
}

const en = messages('en');

/** A message's placeholders, e.g. "{count} wires" → ["count"]. */
function placeholders(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]!).sort();
}

describe('Paraglide messages (#12)', () => {
  it('generated m.* functions return the English strings from messages/en.json', () => {
    expect(baseLocale).toBe('en');
    expect(locales).toContain('en');
    for (const [key, value] of Object.entries(en)) {
      if (key.startsWith('$') || value.includes('{')) continue;
      const fn = (m as unknown as Record<string, () => string>)[key];
      expect(fn, key).toBeTypeOf('function');
      expect(fn!()).toBe(value);
    }
    expect(m['bench.debug.fps']({ fps: 60 })).toBe('FPS: 60');
  });

  it('every Component and Board name and description has a message (#23, #24)', () => {
    const keys = [
      ...definitions.components().flatMap((d) => [d.nameKey, d.descriptionKey]),
      ...definitions.boards().flatMap((d) => [d.nameKey, d.descriptionKey]),
    ];
    for (const key of keys) {
      expect(en[key], key).toBeTypeOf('string');
      expect(componentTextKeys).toContain(key);
    }
    for (const def of definitions.components())
      for (const pin of def.pins)
        expect(hasPinName(def.id, pin.id), `${def.id}/${pin.id}`).toBe(true);
  });

  it('every Board feature has a name and purpose in every language (#180)', () => {
    const boards = definitions.components().filter((d) => d.board);
    const byLocale = locales.map((locale) => [locale, messages(locale)] as const);
    const missing: string[] = [];
    for (const def of boards)
      for (const feature of def.boardBody?.features ?? [])
        for (const key of [feature.nameKey, feature.purposeKey]) {
          if (!featureTextKeys.includes(key)) missing.push(`${def.id}/${feature.id}: ${key}`);
          for (const [locale, text] of byLocale)
            if (typeof text[key] !== 'string') missing.push(`${locale}: ${key}`);
        }
    expect(missing).toEqual([]);
  });

  it('names locales in their own language', () => {
    expect(localeName('en')).toBe('English');
    expect(localeName('de')).toBe('Deutsch');
    expect(localeName('fr')).toBe('Français');
    expect(localeName('cy')).toBe('Cymraeg');
    expect(localeName('es')).toBe('Español');
    expect(localeName('pt-BR')).toBe('Português (Brasil)');
    expect(localeName('nb')).toBe('Norsk bokmål');
    expect(localeName('id')).toBe('Bahasa Indonesia');
  });
});

describe('every shipped language is complete (ADR-0051)', () => {
  const translated = locales.filter((locale) => locale !== baseLocale);

  it('ships fourteen languages (ADR-0051, ADR-0057)', () => {
    expect([...locales]).toEqual([
      'en',
      'cy',
      'da',
      'de',
      'es',
      'fr',
      'id',
      'it',
      'nb',
      'nl',
      'pl',
      'pt-BR',
      'sv',
      'tr',
    ]);
    expect([...SITE.languages]).toEqual([...locales]);
    expect(SITE.alternateLocales).toHaveLength(translated.length);
  });

  it.each(translated)('%s has every English message, and no others', (locale) => {
    const keys = (record: Record<string, string>) =>
      Object.keys(record)
        .filter((key) => !key.startsWith('$'))
        .sort();
    expect(keys(messages(locale))).toEqual(keys(en));
  });

  it.each(translated)('%s keeps every placeholder of the English message', (locale) => {
    const translation = messages(locale);
    for (const [key, value] of Object.entries(en)) {
      if (key.startsWith('$')) continue;
      expect(placeholders(translation[key] ?? ''), `${locale}: ${key}`).toEqual(
        placeholders(value),
      );
    }
  });
});
