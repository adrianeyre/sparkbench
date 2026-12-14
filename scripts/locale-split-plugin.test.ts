import { describe, expect, it } from 'vitest';
import { splitMessageModule } from './locale-split-plugin.ts';

/** A message module as Paraglide 3 compiles it (trimmed JSDoc). */
const compiled = (key: string, head: string, en: string, de: string) => `/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';
const fn = /** @type {any} */ ((${head}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "de") return /** @type {LocalizedString} */ (${de})
	if (locale === "pt-BR") return /** @type {LocalizedString} */ ("Executar")
	return /** @type {LocalizedString} */ (${en})
});
${key}`;

describe('locale split of compiled messages (#214)', () => {
  it('keeps only the base locale text and looks other locales up by key', () => {
    const out = splitMessageModule(
      compiled('export { fn as "run.run" }', 'inputs = {}', '"Run"', '"Start"'),
      'en',
      '/abs/locale-messages.ts',
    );
    expect(out).not.toContain('Start');
    expect(out).not.toContain('Executar');
    expect(out).toContain('return /** @type {LocalizedString} */ ("Run")');
    expect(out).toContain(
      'import { localeMessage as __localeMessage } from "/abs/locale-messages.ts"',
    );
    expect(out).toContain('__localeMessage(locale, "run.run")');
    expect(out).toContain('translated(inputs)');
    expect(out.indexOf('__localeMessage(locale')).toBeLessThan(out.indexOf('("Run")'));
  });

  it('passes the inputs on, and reads identifier keys from `export const`', () => {
    const out = splitMessageModule(
      compiled('', 'i', '`FPS: ${i?.fps}`', '`FPS: ${i?.fps}`').replace(
        'const fn =',
        'export const bench_fps =',
      ),
      'en',
      '/r.ts',
    );
    expect(out).toContain('__localeMessage(locale, "bench_fps")');
    expect(out).toContain('translated(i)');
  });

  it('fails loudly on a shape it does not know, rather than shipping every locale', () => {
    expect(() => splitMessageModule('export const x = 1', 'en', '/r.ts')).toThrow(/unexpected/);
    const odd = compiled('export { fn as "a.b" }', 'inputs = {}', '"A"', '"B"').replace(
      'if (locale === "de") return',
      'if (locale === "de")\n\t\treturn',
    );
    expect(() => splitMessageModule(odd, 'en', '/r.ts')).toThrow(/not recognised/);
  });
});
