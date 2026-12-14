/**
 * Vite plugin: `virtual:sparkbench-content` is a small build-time index of the
 * learning content (ids, order, topics, unlock rules and titles per language),
 * so library pages can list items without downloading each one. The items
 * themselves load lazily, one chunk each (#46).
 */
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { parseSections } from '../src/learning/content/markdown.ts';
import { readContent, type ContentFolder } from './content-files.ts';

const ID = 'virtual:sparkbench-content';
const RESOLVED = `\0${ID}`;
/**
 * One module per language besides English (#214, ADR-0085): that language's titles and
 * summaries, `{ "<kind>/<id>": [title, summary] }`, loaded when the language is chosen,
 * so the index in the initial load carries only English.
 */
const LOCALE_PREFIX = 'virtual:sparkbench-content-locale/';
const LOCALE_RESOLVED = `\0${LOCALE_PREFIX}`;
const BASE_LANGUAGE = 'en';

/**
 * Every Circuit an item holds: a Lesson's or Template's `circuit`, and each
 * question's in a Quiz. Each is a saved-circuit file (`{ format, version, circuit }`).
 */
function circuitsIn(json: Record<string, unknown>): Record<string, unknown>[] {
  const files: unknown[] = [json.circuit];
  if (Array.isArray(json.questions))
    for (const q of json.questions) files.push((q as { circuit?: unknown } | null)?.circuit);
  return files
    .map((file) => (file as { circuit?: unknown } | null | undefined)?.circuit)
    .filter((c): c is Record<string, unknown> => typeof c === 'object' && c !== null);
}

/** What a Quiz type is about when it has no Circuit to look in. */
const QUIZ_TYPE_PARTS: Readonly<Record<string, readonly string[]>> = {
  'colour-bands': ['resistor'],
};

/**
 * The Component and Board definitions an item uses, sorted: every Component
 * and Board in its Circuits, the board a board Quiz is about, and the part a
 * Quiz type with no Circuit is about. For the Components index's Lesson
 * links (#79) and a part's info in the parts drawer.
 */
export function componentsIn(json: Record<string, unknown>): string[] {
  const ids = new Set<string>();
  const add = (id: unknown) => {
    if (typeof id === 'string') ids.add(id);
  };
  for (const circuit of circuitsIn(json)) {
    if (Array.isArray(circuit.components))
      for (const c of circuit.components)
        add((c as { definitionId?: unknown } | null)?.definitionId);
    if (Array.isArray(circuit.boards))
      for (const b of circuit.boards) add((b as { kind?: unknown } | null)?.kind);
  }
  add(json.board);
  if (typeof json.type === 'string') for (const id of QUIZ_TYPE_PARTS[json.type] ?? []) add(id);
  return [...ids].sort();
}

/** The kinds whose index entries list the parts they use. */
const LISTS_PARTS = new Set(['lessons', 'templates', 'quizzes']);

export function contentIndexPlugin(root: string): Plugin {
  const contentDir = join(root, 'content');
  return {
    name: 'sparkbench-content-index',
    // In dev, rebuild the index when anything in content/ changes. Watched through the
    // server's own watcher: `this.addWatchFile(dir)` made Vite 8 resolve the folder as an
    // import and fail ("Failed to resolve import …/content").
    configureServer(server) {
      server.watcher.add(contentDir);
      server.watcher.on('all', (_event, file) => {
        if (!file.startsWith(contentDir)) return;
        const index = server.moduleGraph.getModuleById(RESOLVED);
        if (!index) return;
        server.moduleGraph.invalidateModule(index);
        server.ws.send({ type: 'full-reload' });
      });
    },
    resolveId(id) {
      if (id === ID) return RESOLVED;
      if (id.startsWith(LOCALE_PREFIX)) return `\0${id}`;
      return undefined;
    },
    load(id) {
      if (id.startsWith(LOCALE_RESOLVED)) {
        const language = id.slice(LOCALE_RESOLVED.length);
        return `export default ${JSON.stringify(localeTexts(readContent(root), language))};`;
      }
      if (id !== RESOLVED) return undefined;
      const entries = readContent(root).map((folder) => {
        if (folder.jsonError !== undefined) throw new Error(`${folder.dir}: ${folder.jsonError}`);
        const json = folder.json as Record<string, unknown>;
        const titles: Record<string, string> = {};
        const summaries: Record<string, string> = {};
        const english = folder.markdown[BASE_LANGUAGE];
        if (english !== undefined) {
          const [title, summary] = titleAndSummary(english);
          if (title) titles[BASE_LANGUAGE] = title;
          if (summary) summaries[BASE_LANGUAGE] = summary;
        }
        return {
          kind: folder.kind,
          id: folder.id,
          order: typeof json.order === 'number' ? json.order : 0,
          ...(typeof json.topic === 'string' && { topic: json.topic }),
          requires: Array.isArray(json.requires) ? json.requires : [],
          ...(typeof json.type === 'string' && { type: json.type }),
          ...(json.condition !== undefined && { condition: json.condition }),
          ...(typeof json.board === 'string' && { board: json.board }),
          ...(LISTS_PARTS.has(folder.kind) && { components: componentsIn(json) }),
          titles,
          summaries,
        };
      });
      const languages = [
        ...new Set(readContent(root).flatMap((folder) => Object.keys(folder.markdown))),
      ]
        .filter((language) => language !== BASE_LANGUAGE)
        .sort();
      const loaders = languages
        .map(
          (language) =>
            `${JSON.stringify(language)}: () => import(${JSON.stringify(LOCALE_PREFIX + language)})`,
        )
        .join(', ');
      return `export default ${JSON.stringify(entries)};\nexport const languages = { ${loaders} };`;
    },
  };
}

/** A content file's title and summary (or a Badge's description). */
function titleAndSummary(markdown: string): [string, string] {
  const { sections } = parseSections(markdown);
  return [sections.title ?? '', sections.summary ?? sections.description ?? ''];
}

/** Every translated title and summary in one language, by `<kind>/<id>`. */
export function localeTexts(
  folders: readonly ContentFolder[],
  language: string,
): Record<string, [string, string]> {
  const texts: Record<string, [string, string]> = {};
  for (const folder of folders) {
    const markdown = folder.markdown[language];
    if (markdown === undefined) continue;
    const [title, summary] = titleAndSummary(markdown);
    if (title || summary) texts[`${folder.kind}/${folder.id}`] = [title, summary];
  }
  return texts;
}
