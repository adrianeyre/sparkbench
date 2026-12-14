/**
 * Parts drawer search (#80): matches a query against a Component's name, its
 * drawer category and its aliases (e.g. "LDR", "photoresistor"), in the
 * current language. Framework-free and pure.
 *
 * Matching ignores case, accents, hyphens and extra spaces; every word of the
 * query must appear somewhere in the entry (in any order), so "light emit"
 * finds the LED through its alias "light-emitting diode".
 */

export interface Searchable {
  readonly name: string;
  readonly category: string;
  readonly aliases: readonly string[];
}

/** Lower case, no accents, with hyphens, slashes and runs of space folded to one space. */
export function normaliseForSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[\s\-‐-―_/]+/gu, ' ')
    .trim();
}

/** Splits a translated alias list ("LDR, photoresistor, …") into aliases. */
export function splitAliases(text: string): string[] {
  return text
    .split(',')
    .map((a) => a.trim())
    .filter((a) => a !== '');
}

/** The words of a query, normalised. An empty query has no words and matches everything. */
export function queryWords(query: string): string[] {
  const normal = normaliseForSearch(query);
  return normal === '' ? [] : normal.split(' ');
}

export function matchesSearch(item: Searchable, query: string): boolean {
  const words = queryWords(query);
  if (words.length === 0) return true;
  const haystack = normaliseForSearch([item.name, item.category, ...item.aliases].join(' | '));
  return words.every((word) => haystack.includes(word));
}

/** The items that match, in their original order. */
export function filterSearch<T>(
  items: readonly T[],
  query: string,
  searchable: (item: T) => Searchable,
): T[] {
  return items.filter((item) => matchesSearch(searchable(item), query));
}
