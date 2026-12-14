import { DEFAULT_LANGUAGE } from './entries';
import { sectionsFor } from './loader';

/**
 * Part descriptions (ADR-0081): what each Component and Board in the parts
 * drawer is, in a few short paragraphs, shown in its info dialog. Each lives
 * in `content/parts/<definition id>/<language>.md` under `## about`, like the
 * rest of the learning content, so English can ship first and other languages
 * follow (ADR-0051). A missing translation shows English.
 */

const files = import.meta.glob<string>('/content/parts/*/*.md', {
  query: '?raw',
  import: 'default',
});

/** The part's description in `language` (Markdown), or null if it has none. */
export async function loadPartAbout(
  definitionId: string,
  language: string = DEFAULT_LANGUAGE,
): Promise<string | null> {
  const dir = `content/parts/${definitionId}`;
  const english = files[`/${dir}/${DEFAULT_LANGUAGE}.md`];
  if (!english) return null;
  const own = language === DEFAULT_LANGUAGE ? undefined : files[`/${dir}/${language}.md`];
  // A translation that can't be fetched (offline and never opened, #219) shows English.
  const [en, translated] = await Promise.all([english(), own?.().catch(() => undefined)]);
  const markdown: Record<string, string | undefined> = { [DEFAULT_LANGUAGE]: en };
  if (translated !== undefined) markdown[language] = translated;
  return sectionsFor(dir, markdown, language).about ?? null;
}
