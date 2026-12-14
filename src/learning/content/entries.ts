import index, { languages } from 'virtual:sparkbench-content';
import type { ContentKind, IndexEntry } from './types';

/**
 * The build-time content index (#46): enough to list, order and unlock items
 * without downloading them. Small and free of the validation library, so the
 * app shell can use it; `loader.ts` loads the items themselves.
 */

export const DEFAULT_LANGUAGE = 'en';

/** Every item of a kind, in order. */
export function listContent(kind: ContentKind): readonly IndexEntry[] {
  return index
    .filter((e) => e.kind === kind)
    .sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1));
}

export function findEntry(kind: ContentKind, id: string): IndexEntry | undefined {
  return index.find((e) => e.kind === kind && e.id === id);
}

const loaded = new Map<string, Promise<void>>();

/**
 * Adds a language's titles and summaries to the index (#214, ADR-0085). Only English is
 * in the initial load; the UI loads a language's texts with its messages, before it
 * switches, so `localised` finds them. Later calls share the first load.
 */
export function loadContentLanguage(language: string): Promise<void> {
  const load = languages[language];
  if (!load) return Promise.resolve();
  const already = loaded.get(language);
  if (already) return already;
  const loading = load().then(
    ({ default: texts }) => {
      for (const entry of index) {
        const text = texts[`${entry.kind}/${entry.id}`];
        if (!text) continue;
        const [title, summary] = text;
        if (title) (entry.titles as Record<string, string>)[language] = title;
        if (summary) (entry.summaries as Record<string, string>)[language] = summary;
      }
    },
    (error: unknown) => {
      loaded.delete(language);
      throw error;
    },
  );
  loaded.set(language, loading);
  return loading;
}

/** A title or summary in the reader's language, falling back to English. */
export function localised(texts: Readonly<Record<string, string>>, language: string): string {
  return texts[language] ?? texts[DEFAULT_LANGUAGE] ?? '';
}
