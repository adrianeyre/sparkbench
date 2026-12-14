import { parse } from 'svelte/compiler';

/**
 * Finds text written straight into `.svelte` markup or into user-facing
 * attributes (#12 / #24: all user-facing text comes from Paraglide messages).
 * Symbols and units are allowed.
 */
const ALLOWED = new Set([
  '«',
  '»',
  '×',
  '+',
  '−',
  '-',
  '/',
  '·',
  '…',
  'Ω',
  'kΩ',
  'MΩ',
  'V',
  'A',
  'mA',
  'F',
  'µF',
  'nF',
  'W',
  '%',
  'Hz',
]);
const TEXT_ATTRIBUTES = new Set([
  'aria-label',
  'title',
  'data-tooltip',
  'alt',
  'placeholder',
  'aria-roledescription',
  'aria-valuetext',
]);

export function findHardCodedText(source: string): string[] {
  const ast = parse(source, { modern: true });
  const found: string[] = [];
  const isUserText = (text: string) => {
    const t = text.trim();
    return t.length > 0 && /\p{L}/u.test(t) && !ALLOWED.has(t);
  };
  const walk = (node: unknown): void => {
    if (!node || typeof node !== 'object') return;
    const n = node as { type?: string; data?: string; name?: string; value?: unknown };
    if (n.type === 'Text' && typeof n.data === 'string' && isUserText(n.data))
      found.push(n.data.trim());
    if (n.type === 'Attribute') {
      // Only user-facing attributes matter; ids, classes, roles and URLs are not text.
      if (n.name && TEXT_ATTRIBUTES.has(n.name) && Array.isArray(n.value)) {
        for (const part of n.value as { type: string; data?: string }[]) {
          if (part.type === 'Text' && part.data && isUserText(part.data))
            found.push(`${n.name}="${part.data}"`);
        }
      }
      return;
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === 'parent' || key === 'instance' || key === 'module' || key === 'css') continue;
      if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === 'object') walk(value);
    }
  };
  walk(ast.fragment);
  return found;
}
