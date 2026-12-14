/**
 * Reads the learning content folder (`content/<kind>/<id>/`) from disk, for
 * the Vite content-index plugin and the validation script (#46).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const CONTENT_KINDS = [
  'missions',
  'lessons',
  'quizzes',
  'challenges',
  'badges',
  'templates',
] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];

export interface ContentFolder {
  readonly kind: ContentKind;
  readonly id: string;
  /** Relative to the project root, e.g. `content/missions/blink`. */
  readonly dir: string;
  readonly json: unknown;
  readonly jsonError?: string;
  /** Language code → Markdown. */
  readonly markdown: Record<string, string>;
}

export function readContent(root: string): ContentFolder[] {
  const out: ContentFolder[] = [];
  const base = join(root, 'content');
  if (!existsSync(base)) return out;
  for (const kind of CONTENT_KINDS) {
    const kindDir = join(base, kind);
    if (!existsSync(kindDir)) continue;
    for (const id of readdirSync(kindDir).sort()) {
      const dir = join(kindDir, id);
      if (!statSync(dir).isDirectory()) continue;
      const markdown: Record<string, string> = {};
      for (const name of readdirSync(dir).sort()) {
        const lang = /^([a-z]{2,3}(?:-[A-Z]{2})?)\.md$/.exec(name)?.[1];
        if (lang) markdown[lang] = readFileSync(join(dir, name), 'utf8');
      }
      const jsonPath = join(dir, `${id}.json`);
      let json: unknown;
      let jsonError: string | undefined;
      if (!existsSync(jsonPath)) jsonError = `missing ${id}.json`;
      else {
        try {
          json = JSON.parse(readFileSync(jsonPath, 'utf8'));
        } catch (error) {
          jsonError = `not valid JSON (${String(error)})`;
        }
      }
      out.push({
        kind,
        id,
        dir: `content/${kind}/${id}`,
        json,
        markdown,
        ...(jsonError !== undefined && { jsonError }),
      });
    }
  }
  return out;
}
