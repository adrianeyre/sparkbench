import { localised } from '../../learning/content/entries';
import type { IndexEntry } from '../../learning/content/types';

/**
 * Where a part is used (the ? beside it in the parts drawer): the Templates,
 * Lessons and Quizzes whose Circuits hold that exact Component or Board, from
 * the build-time content index. Framework-free and pure.
 */

export type UsageKind = 'templates' | 'lessons' | 'quizzes';
export const USAGE_KINDS: readonly UsageKind[] = ['templates', 'lessons', 'quizzes'];

export interface UsageItem {
  readonly id: string;
  readonly title: string;
  /** Quiz type, for opening a Quiz. */
  readonly type?: string;
}

export type PartUsage = Readonly<Record<UsageKind, readonly UsageItem[]>>;

/** The items of each kind that use `definitionId`, in their usual order (`entries` is already ordered). */
export function partUsage(
  definitionId: string,
  entries: Readonly<Record<UsageKind, readonly IndexEntry[]>>,
  language: string,
): PartUsage {
  const of = (kind: UsageKind): UsageItem[] =>
    entries[kind]
      .filter((e) => e.components?.includes(definitionId))
      .map((e) => ({
        id: e.id,
        title: localised(e.titles, language),
        ...(e.type !== undefined && { type: e.type }),
      }));
  return { templates: of('templates'), lessons: of('lessons'), quizzes: of('quizzes') };
}

/** The tabs worth showing: only kinds with something in them, in the usual order. */
export function usageTabs(usage: PartUsage): UsageKind[] {
  return USAGE_KINDS.filter((kind) => usage[kind].length > 0);
}
