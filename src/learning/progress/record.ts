import type { BadgeCondition, ContentKind, ContentRef, IndexEntry, Topic } from '../content/types';

/**
 * The learner's progress, stored on the device (#51, ADR-0001, ADR-0009).
 * Versioned like the Circuit format: older records are migrated forward one
 * version at a time on load, and anything unreadable starts fresh.
 */
export const PROGRESS_VERSION = 2;

export type ProgressKind = Exclude<ContentKind, 'badges' | 'templates'>;
export const PROGRESS_KINDS: readonly ProgressKind[] = [
  'missions',
  'lessons',
  'quizzes',
  'challenges',
];

export interface Completion {
  /** Best score so far (Missions and Lessons score 1). */
  readonly bestScore: number;
  /** When it was first completed (ISO 8601). */
  readonly date: string;
  /** Earned in exam mode, with hints off (#52). */
  readonly exam: boolean;
  /** Shortest time taken, in seconds, for Quizzes scored on time (Rebuild the board, #183). */
  readonly bestTime?: number;
}

export interface ProgressRecord {
  readonly version: typeof PROGRESS_VERSION;
  readonly completed: { readonly [K in ProgressKind]: Readonly<Record<string, Completion>> };
  /** Badge id → when it was awarded. */
  readonly badges: Readonly<Record<string, string>>;
}

export function emptyProgress(): ProgressRecord {
  return {
    version: PROGRESS_VERSION,
    completed: { missions: {}, lessons: {}, quizzes: {}, challenges: {} },
    badges: {},
  };
}

/** Version 1 kept only lists of completed Mission and Lesson ids. */
interface ProgressV1 {
  readonly version: 1;
  readonly missions?: readonly string[];
  readonly lessons?: readonly string[];
}

type Migration = (old: Record<string, unknown>) => Record<string, unknown>;

const MIGRATIONS: Readonly<Record<number, Migration>> = {
  1: (old) => {
    const v1 = old as unknown as ProgressV1;
    const done = (ids: readonly string[] | undefined) =>
      Object.fromEntries(
        (Array.isArray(ids) ? ids : [])
          .filter((id): id is string => typeof id === 'string')
          .map((id) => [id, { bestScore: 1, date: '', exam: false }]),
      );
    return {
      version: 2,
      completed: {
        missions: done(v1.missions),
        lessons: done(v1.lessons),
        quizzes: {},
        challenges: {},
      },
      badges: {},
    };
  },
};

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function cleanCompletions(value: unknown): Record<string, Completion> {
  const out: Record<string, Completion> = {};
  if (!isObject(value)) return out;
  for (const [id, c] of Object.entries(value)) {
    if (!isObject(c) || id === '__proto__') continue;
    out[id] = {
      bestScore: typeof c.bestScore === 'number' && Number.isFinite(c.bestScore) ? c.bestScore : 0,
      date: typeof c.date === 'string' ? c.date : '',
      exam: c.exam === true,
      ...(typeof c.bestTime === 'number' && Number.isFinite(c.bestTime) && c.bestTime >= 0
        ? { bestTime: c.bestTime }
        : {}),
    };
  }
  return out;
}

/** Reads a stored record of any version, migrating it forward. Never throws. */
export function migrateProgress(data: unknown): ProgressRecord {
  if (!isObject(data) || typeof data.version !== 'number') return emptyProgress();
  let record: Record<string, unknown> = data;
  while ((record.version as number) < PROGRESS_VERSION) {
    const step = MIGRATIONS[record.version as number];
    if (!step) return emptyProgress();
    record = step(record);
  }
  if (record.version !== PROGRESS_VERSION) return emptyProgress();
  const completed = isObject(record.completed) ? record.completed : {};
  const badges: Record<string, string> = {};
  if (isObject(record.badges))
    for (const [id, date] of Object.entries(record.badges))
      if (typeof date === 'string' && id !== '__proto__') badges[id] = date;
  return {
    version: PROGRESS_VERSION,
    completed: {
      missions: cleanCompletions(completed.missions),
      lessons: cleanCompletions(completed.lessons),
      quizzes: cleanCompletions(completed.quizzes),
      challenges: cleanCompletions(completed.challenges),
    },
    badges,
  };
}

/** Records a completion, keeping the best score and flagging exam-mode results. */
export function recordCompletion(
  record: ProgressRecord,
  kind: ProgressKind,
  id: string,
  result: {
    readonly score: number;
    readonly exam: boolean;
    readonly date: string;
    /** Time taken (s), when the Quiz is scored on time: the shortest is kept. */
    readonly time?: number;
  },
): ProgressRecord {
  const before = record.completed[kind][id];
  const times = [before?.bestTime, result.time].filter((t): t is number => t !== undefined);
  const after: Completion = {
    bestScore: Math.max(before?.bestScore ?? 0, result.score),
    date: before?.date || result.date,
    exam: (before?.exam ?? false) || result.exam,
    ...(times.length > 0 ? { bestTime: Math.min(...times) } : {}),
  };
  return {
    ...record,
    completed: { ...record.completed, [kind]: { ...record.completed[kind], [id]: after } },
  };
}

export function isCompleted(record: ProgressRecord, ref: ContentRef): boolean {
  const [kind, id] = ref.split('/') as [ContentKind, string];
  return kind !== 'badges' && kind !== 'templates' && record.completed[kind][id] !== undefined;
}

/** Whether an item is unlocked, and if not, which items it is waiting for (#51). */
export function unlockState(
  entry: Pick<IndexEntry, 'requires'>,
  record: ProgressRecord,
): { readonly unlocked: boolean; readonly missing: readonly ContentRef[] } {
  const missing = entry.requires.filter((ref) => !isCompleted(record, ref));
  return { unlocked: missing.length === 0, missing };
}

/** Whether a badge's condition holds over the record. */
export function badgeEarned(condition: BadgeCondition, record: ProgressRecord): boolean {
  const done = Object.entries(record.completed[condition.kind]).filter(
    ([id, c]) => (!condition.ids || condition.ids.includes(id)) && (!condition.exam || c.exam),
  );
  const needed = condition.count ?? condition.ids?.length ?? 1;
  return done.length >= needed;
}

/** Awards every badge whose condition now holds and that wasn't awarded before. Each is awarded once. */
export function awardBadges(
  record: ProgressRecord,
  badges: readonly { readonly id: string; readonly condition: BadgeCondition }[],
  date: string,
): { readonly record: ProgressRecord; readonly awarded: readonly string[] } {
  const awarded = badges
    .filter((b) => record.badges[b.id] === undefined && badgeEarned(b.condition, record))
    .map((b) => b.id);
  if (awarded.length === 0) return { record, awarded };
  const added = Object.fromEntries(awarded.map((id) => [id, date]));
  return { record: { ...record, badges: { ...record.badges, ...added } }, awarded };
}

/** Per-topic counters, e.g. "3/9 Resistors Lessons" (#51). */
export function topicCounts(
  entries: readonly IndexEntry[],
  record: ProgressRecord,
  kind: ProgressKind,
): Map<Topic, { done: number; total: number }> {
  const out = new Map<Topic, { done: number; total: number }>();
  for (const entry of entries) {
    if (entry.kind !== kind || !entry.topic) continue;
    const count = out.get(entry.topic) ?? { done: 0, total: 0 };
    count.total += 1;
    if (record.completed[kind][entry.id]) count.done += 1;
    out.set(entry.topic, count);
  }
  return out;
}
