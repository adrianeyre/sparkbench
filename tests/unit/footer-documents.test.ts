import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(import.meta.dirname, '../..');
const LEGAL = join(ROOT, 'src/ui/footer/legal');
const { locales } = JSON.parse(
  readFileSync(join(ROOT, 'project.inlang/settings.json'), 'utf8'),
) as { locales: string[] };

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === 'paraglide') return [];
    return statSync(path).isDirectory()
      ? sourceFiles(path)
      : /\.(ts|svelte)$/.test(name) && !/\.test\./.test(name)
        ? [path]
        : [];
  });
}

describe("the footer's policies (ADR-0039)", () => {
  it('come in every language the app speaks', () => {
    for (const name of ['privacy', 'terms', 'cookies', 'accessibility'])
      for (const locale of locales)
        expect(statSync(join(LEGAL, `${name}.${locale}.md`)).isFile(), `${name}.${locale}`).toBe(
          true,
        );
  });

  it('the cookie policy lists every key the app stores in the browser', () => {
    const stored = new Set<string>();
    for (const file of sourceFiles(join(ROOT, 'src'))) {
      for (const [, key] of readFileSync(file, 'utf8').matchAll(/'(sparkbench\.[A-Za-z.]+)'/g))
        if (!key!.includes('adrianeyre')) stored.add(key!);
    }
    expect(stored.size).toBeGreaterThan(5);
    for (const locale of locales) {
      const policy = readFileSync(join(LEGAL, `cookies.${locale}.md`), 'utf8');
      for (const key of [...stored, 'sparkbench', 'PARAGLIDE_LOCALE'])
        expect(policy, `${key} in cookies.${locale}.md`).toContain(`\`${key}\``);
    }
  });

  it('the accessibility statement names the standard it is built to', () => {
    for (const locale of locales) {
      const statement = readFileSync(join(LEGAL, `accessibility.${locale}.md`), 'utf8');
      expect(statement).toContain('WCAG) 2.2');
      expect(statement).toContain('AA');
    }
  });
});
