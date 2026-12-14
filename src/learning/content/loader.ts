import { DEFAULT_LANGUAGE } from './entries';
import { withFallback, parseSections, type Sections } from './markdown';
import { parseItem } from './schema';
import type { ContentKind, Loaded } from './types';

export { DEFAULT_LANGUAGE, findEntry, listContent, localised } from './entries';

/**
 * Loads learning content at runtime (#46). Each item's JSON and each Markdown
 * file is its own lazily loaded chunk, fetched only when the item is opened;
 * the library pages list items from the small build-time index instead.
 */

const jsonFiles = import.meta.glob<unknown>('/content/*/*/*.json', { import: 'default' });
const markdownFiles = import.meta.glob<string>('/content/*/*/*.md', {
  query: '?raw',
  import: 'default',
});

export class ContentError extends Error {
  override readonly name = 'ContentError';
}

function warnMissing(dir: string, language: string) {
  return (key: string) => {
    if (import.meta.env.DEV)
      console.warn(`[content] ${dir}/${language}.md has no "## ${key}"; showing English.`);
  };
}

/**
 * The sections for `language`, with any missing section taken from English
 * (a console warning in development only).
 */
export function sectionsFor(
  dir: string,
  markdown: Readonly<Record<string, string | undefined>>,
  language: string,
): Sections {
  const english = parseSections(markdown[DEFAULT_LANGUAGE] ?? '').sections;
  if (language === DEFAULT_LANGUAGE) return english;
  const own = markdown[language];
  return withFallback(
    english,
    own === undefined ? undefined : parseSections(own).sections,
    warnMissing(dir, language),
  );
}

const cache = new Map<string, Promise<Loaded<ContentKind>>>();

/** Loads one item with its words in `language`. Throws `ContentError` if it doesn't exist or is invalid. */
export function loadContent<K extends ContentKind>(
  kind: K,
  id: string,
  language: string = DEFAULT_LANGUAGE,
): Promise<Loaded<K>> {
  const key = `${kind}/${id}/${language}`;
  let pending = cache.get(key);
  if (!pending) {
    pending = load(kind, id, language);
    cache.set(key, pending);
    pending.catch(() => cache.delete(key));
  }
  return pending as Promise<Loaded<K>>;
}

async function load<K extends ContentKind>(
  kind: K,
  id: string,
  language: string,
): Promise<Loaded<K>> {
  const dir = `/content/${kind}/${id}`;
  const json = jsonFiles[`${dir}/${id}.json`];
  const english = markdownFiles[`${dir}/${DEFAULT_LANGUAGE}.md`];
  if (!json || !english) throw new ContentError(`No ${kind} item "${id}"`);
  const translated =
    language === DEFAULT_LANGUAGE ? undefined : markdownFiles[`${dir}/${language}.md`];
  // A translation that can't be fetched (offline and never opened, #314) shows English.
  const [data, en, own] = await Promise.all([
    json(),
    english(),
    translated?.().catch(() => undefined),
  ]);
  const parsed = parseItem(kind, data);
  if (!parsed.ok) throw new ContentError(`${dir}: ${parsed.errors.join('; ')}`);
  return {
    kind,
    item: parsed.value,
    text: sectionsFor(
      dir.slice(1),
      language === DEFAULT_LANGUAGE
        ? { [DEFAULT_LANGUAGE]: en }
        : { [DEFAULT_LANGUAGE]: en, [language]: own },
      language,
    ),
  };
}
