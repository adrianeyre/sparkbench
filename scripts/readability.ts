/**
 * `node scripts/readability.ts`: Flesch-Kincaid grade level of the learning
 * content's main text (#58, #59, #60), for the reading-age check recorded in
 * pull requests. Lessons aim for grade ≤ 7 (reading age about 12); the unit
 * tests hold Lessons to that.
 *
 * Main text is every section except titles, hints and "Go deeper" sections
 * (written for adults and hobbyists). Display maths lines are left out.
 */
import { pathToFileURL } from 'node:url';

import { parseSections } from '../src/learning/content/markdown.ts';
import { readContent } from './content-files.ts';

/** Sections that count as main text for a kind. */
const MAIN: Readonly<Record<string, (key: string) => boolean>> = {
  lessons: (k) => ['summary', 'overview', 'components', 'circuit', 'maths'].includes(k),
  missions: (k) => k === 'summary' || k === 'complete' || /^(step|tip):/.test(k),
  templates: (k) => k === 'summary' || k === 'run',
};

/** Markdown to plain sentences: no maths, markup or list markers. */
export function plainText(markdown: string): string {
  return (
    markdown
      .split('\n')
      .filter((line) => !/^\s*\$\$.*\$\$\s*$/.test(line))
      // A live value (#96) reads as a number and a unit, e.g. "6.30 V".
      .map((line) => line.replace(/\{\{[^{}]*\}\}/g, '1.00 V'))
      .map((line) => line.replace(/^\s*(?:[-*]|\d+\.)\s+/, ''))
      .map((line) => line.replace(/\*\*|\*|`/g, ''))
      .map((line) => (line.trim() && !/[.!?:]$/.test(line.trim()) ? `${line.trim()}.` : line))
      .join('\n')
  );
}

/** Rough English syllable count (good enough for a grade estimate). */
export function syllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (w.length === 0) return 1; // numbers and symbols such as 9, Ω, mA
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups?.length ?? 1);
}

export interface Readability {
  readonly words: number;
  readonly sentences: number;
  readonly syllables: number;
  readonly grade: number;
}

/** Flesch-Kincaid grade level. */
export function fleschKincaid(text: string): Readability {
  const sentences = Math.max(
    1,
    text.split(/[.!?:]+(?:\s|$)/).filter((s) => /[A-Za-z0-9]/.test(s)).length,
  );
  const words = text.split(/\s+/).filter((w) => /[A-Za-z0-9Ω]/.test(w));
  const count = Math.max(1, words.length);
  const total = words.reduce((sum, w) => sum + syllables(w), 0);
  const grade = 0.39 * (count / sentences) + 11.8 * (total / count) - 15.59;
  return { words: words.length, sentences, syllables: total, grade };
}

/** The main text of one item's English Markdown. */
export function mainText(kind: string, markdown: string): string {
  const keep = MAIN[kind] ?? (() => false);
  const { sections } = parseSections(markdown);
  return Object.entries(sections)
    .filter(([key]) => keep(key))
    .map(([, body]) => plainText(body))
    .join('\n');
}

/** Grade per Lesson and Mission, in folder order. */
export function contentReadability(root: string): { item: string; result: Readability }[] {
  return readContent(root)
    .filter((i) => i.kind in MAIN && i.markdown.en !== undefined)
    .map((i) => ({
      item: `${i.kind}/${i.id}`,
      result: fleschKincaid(mainText(i.kind, i.markdown.en!)),
    }));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const rows = contentReadability(process.cwd());
  console.log('| Item | Words | Flesch-Kincaid grade |');
  console.log('| --- | ---: | ---: |');
  for (const { item, result } of rows)
    console.log(`| ${item} | ${result.words} | ${result.grade.toFixed(1)} |`);
}
