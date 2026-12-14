import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { builtInDefinitions } from '../../src/model/definitions';
import { parseSections } from '../../src/learning/content/markdown';
import { locales } from '../../src/paraglide/runtime.js';

const root = resolve(import.meta.dirname, '../..');
const partsDir = join(root, 'content/parts');
const ids = [
  ...builtInDefinitions.components().map((d) => d.id),
  ...builtInDefinitions.boards().map((d) => d.id),
];

// Reads about 5,700 files: allow for a slow disk.
describe('part descriptions (ADR-0081)', { timeout: 120_000 }, () => {
  it('every part in the drawer has an English description under ## about', () => {
    const missing = ids.filter((id) => {
      const file = join(partsDir, id, 'en.md');
      if (!existsSync(file)) return true;
      const { sections, problems } = parseSections(readFileSync(file, 'utf8'));
      return problems.length > 0 || !sections.about;
    });
    expect(missing).toEqual([]);
  });

  it('has no description for a part that does not exist', () => {
    const known = new Set(ids);
    expect(readdirSync(partsDir).filter((id) => !known.has(id))).toEqual([]);
  });

  it('only uses the about section', () => {
    const extra = readdirSync(partsDir).flatMap((id) =>
      readdirSync(join(partsDir, id)).flatMap((name) => {
        const { sections } = parseSections(readFileSync(join(partsDir, id, name), 'utf8'));
        return Object.keys(sections)
          .filter((key) => key !== 'about')
          .map((key) => `${id}/${name}: ${key}`);
      }),
    );
    expect(extra).toEqual([]);
  });

  it('every part has a description in every shipped language (#219)', () => {
    const languages = readdirSync(join(root, 'messages'))
      .flatMap((name) => /^(.+)\.json$/.exec(name)?.[1] ?? [])
      .filter((lang) => lang !== 'en');
    expect(languages.length).toBeGreaterThan(10);
    const missing = ids.flatMap((id) =>
      languages.flatMap((lang) => {
        const file = join(partsDir, id, `${lang}.md`);
        if (!existsSync(file)) return [`${id}/${lang}.md`];
        const { sections, problems } = parseSections(readFileSync(file, 'utf8'));
        return problems.length > 0 || !sections.about ? [`${id}/${lang}.md`] : [];
      }),
    );
    expect(missing).toEqual([]);
  });

  it('only has descriptions in shipped languages', () => {
    const shipped = new Set(locales.map((locale) => `${locale}.md`));
    const stray = readdirSync(partsDir).flatMap((id) =>
      readdirSync(join(partsDir, id))
        .filter((name) => !shipped.has(name))
        .map((name) => `${id}/${name}`),
    );
    expect(stray).toEqual([]);
  });
});
