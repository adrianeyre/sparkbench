import { listContent, localised } from '../../learning/content/entries';
import { loadContent } from '../../learning/content/loader';
import { TOPICS, type IndexEntry, type Topic } from '../../learning/content/types';
import { filterSearch } from '../drawer/search';
import type { CircuitState } from '../circuit-state.svelte';

/**
 * Templates (#97): ready-made Circuits, kept as content (`content/templates/`)
 * in the versioned save format, so they go through the same migrations and
 * validation as a saved Circuit. The list comes from the build-time content
 * index; a Template's Circuit loads only when it is opened.
 */

/** Every Template, in order. */
export function templateEntries(): readonly IndexEntry[] {
  return listContent('templates');
}

/** A Template's name and summary in the reader's language. */
export function templateText(entry: IndexEntry, language: string): TemplateItem {
  return {
    id: entry.id,
    name: localised(entry.titles, language),
    summary: localised(entry.summaries, language),
    topic: entry.topic ?? 'basics',
  };
}

/**
 * Opens a Template on the Bench as one undoable step (it ends any Run, like
 * every structural edit). Returns what to try once it runs, from its Markdown.
 */
export async function openTemplate(
  editor: CircuitState,
  id: string,
  language: string,
): Promise<{ run: string }> {
  const { item, text } = await loadContent('templates', id, language);
  editor.apply({ type: 'replaceCircuit', circuit: item.circuit });
  // Plain text for a toast: the Markdown here only bolds control names.
  return { run: (text.run ?? '').replace(/\*\*(.+?)\*\*/g, '$1').trim() };
}

/** A Template as the picker lists it. */
export interface TemplateItem {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
  readonly topic: Topic;
}

/** Templates under one category (a Lesson topic), in course order. */
export interface TemplateCategory {
  readonly topic: Topic;
  readonly name: string;
  readonly templates: readonly TemplateItem[];
}

/**
 * The Templates grouped by category, in topic order (empty categories left
 * out), keeping only those that match the search query: every word must
 * appear in the name, the summary or the category name.
 */
export function templateCategories(
  items: readonly TemplateItem[],
  query: string,
  topicName: (topic: Topic) => string,
): TemplateCategory[] {
  return TOPICS.map((topic) => {
    const name = topicName(topic);
    const templates = filterSearch(
      items.filter((t) => t.topic === topic),
      query,
      (t) => ({ name: t.name, category: name, aliases: [t.summary] }),
    );
    return { topic, name, templates };
  }).filter((c) => c.templates.length > 0);
}
