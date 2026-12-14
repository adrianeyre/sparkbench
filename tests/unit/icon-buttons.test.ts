import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { parse } from 'svelte/compiler';
import { describe, expect, it } from 'vitest';

/**
 * A button that shows only an icon names itself with `aria-label` and shows that
 * name (or more) as a tooltip, through `data-tooltip` (see `src/ui/tooltip.ts`).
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

interface Node {
  type?: string;
  name?: string;
  data?: string;
  attributes?: { name: string; value: unknown }[];
  fragment?: { nodes: Node[] };
  consequent?: { nodes: Node[] };
  alternate?: { nodes: Node[] } | null;
  start?: number;
}

/** The text a sighted user sees in a button, ignoring icons and aria-hidden parts. */
function visibleText(nodes: readonly Node[] = []): string {
  let out = '';
  for (const n of nodes) {
    if (n.type === 'Text') out += n.data ?? '';
    else if (n.type === 'ExpressionTag') out += '{text}';
    else if (n.type === 'RegularElement') {
      const hidden = n.attributes?.some(
        (a) =>
          a.name === 'aria-hidden' ||
          (a.name === 'class' && JSON.stringify(a.value).includes('visually-hidden')),
      );
      if (!hidden && n.name !== 'svg') out += visibleText(n.fragment?.nodes);
    } else if (n.type === 'IfBlock')
      out += visibleText(n.consequent?.nodes) + visibleText(n.alternate?.nodes);
  }
  return out.replace(/\s+/g, ' ').trim();
}

/** Icon-only buttons missing `aria-label` or `data-tooltip`, as `line: problem`. */
export function iconButtonProblems(source: string): string[] {
  const problems: string[] = [];
  const walk = (node: unknown): void => {
    if (!node || typeof node !== 'object') return;
    const n = node as Node;
    if (n.type === 'RegularElement' && n.name === 'button') {
      const text = visibleText(n.fragment?.nodes);
      const iconOnly = text === '' || /^[^\p{L}{]{1,3}$/u.test(text);
      const names = new Set(n.attributes?.map((a) => a.name));
      if (iconOnly) {
        const line = source.slice(0, n.start).split('\n').length;
        if (!names.has('aria-label')) problems.push(`${line}: no aria-label`);
        if (!names.has('data-tooltip')) problems.push(`${line}: no data-tooltip`);
      }
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === 'parent' || key === 'instance' || key === 'module' || key === 'css') continue;
      if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === 'object') walk(value);
    }
  };
  walk(parse(source, { modern: true }).fragment);
  return problems;
}

describe('icon-only buttons have a tooltip', () => {
  const files = svelteFiles(UI);

  it.each(files.map((f) => [relative(ROOT, f), f]))('%s', (_, file) => {
    expect(iconButtonProblems(readFileSync(file, 'utf8'))).toEqual([]);
  });

  it('the check catches an icon button with only a title', () => {
    const source = '<button aria-label="Undo" title="Undo"><svg></svg></button>';
    expect(iconButtonProblems(source)).toEqual(['1: no data-tooltip']);
  });

  it('a button with visible text needs no tooltip', () => {
    expect(iconButtonProblems('<button>{label}</button>')).toEqual([]);
  });
});
