import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { findHardCodedText } from './hard-coded-text';

/**
 * #12 / #24: all user-facing text comes from Paraglide messages.
 * Fails on text written straight into `.svelte` markup or into user-facing
 * attributes. Symbols and units are allowed.
 */
const ROOT = resolve(import.meta.dirname, '../..');
const UI = join(ROOT, 'src/ui');

function svelteFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory()
      ? svelteFiles(path)
      : path.endsWith('.svelte')
        ? [path]
        : [];
  });
}

describe('no hard-coded UI strings', () => {
  const files = svelteFiles(UI);

  it('finds the UI files', () => {
    expect(files.length).toBeGreaterThan(5);
  });

  it.each(files.map((f) => [relative(ROOT, f), f]))(
    '%s renders text only from messages',
    (_, file) => {
      expect(findHardCodedText(readFileSync(file, 'utf8'))).toEqual([]);
    },
  );

  it('the check catches a hard-coded English sentence', () => {
    expect(findHardCodedText('<p>Hello there, welcome to the bench.</p>')).toEqual([
      'Hello there, welcome to the bench.',
    ]);
    expect(findHardCodedText('<button aria-label="Close menu">×</button>')).toEqual([
      'aria-label="Close menu"',
    ]);
    expect(findHardCodedText('<p>{m.hello()}</p><span>Ω</span>')).toEqual([]);
  });
});

describe('no hard-coded colours (#13)', () => {
  const files = svelteFiles(UI);

  it.each(files.map((f) => [relative(ROOT, f), f]))('%s uses theme tokens', (_, file) => {
    const source = readFileSync(file, 'utf8')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|[^:])\/\/.*$/gm, '$1');
    expect(source.match(/#[0-9a-fA-F]{3,8}\b(?![-\w])|\brgba?\(|\bhsla?\(/g) ?? []).toEqual([]);
  });
});
