import { listContent, localised } from '../../learning/content/entries';
import type { ContentRef } from '../../learning/content/types';
import {
  awardBadges,
  emptyProgress,
  isCompleted,
  recordCompletion,
  type ProgressKind,
  type ProgressRecord,
} from '../../learning/progress/record';
import { loadProgress, saveProgress } from '../../learning/progress/storage';
import { m } from '../../paraglide/messages.js';
import { currentLocale } from '../i18n';
import { toasts } from '../toast-store.svelte';

/**
 * The learner's progress (#51) as reactive state, kept in IndexedDB. Completing
 * something records it, awards any newly earned badges (each once, with a toast)
 * and saves.
 */
class Progress {
  record = $state.raw<ProgressRecord>(emptyProgress());
  loaded = $state(false);
  #ready: Promise<void> | null = null;

  /** Loads the stored record once. */
  ready(): Promise<void> {
    this.#ready ??= loadProgress().then((record) => {
      this.record = record;
      this.loaded = true;
    });
    return this.#ready;
  }

  isCompleted(ref: ContentRef): boolean {
    return isCompleted(this.record, ref);
  }

  async complete(
    kind: ProgressKind,
    id: string,
    result: { score: number; exam: boolean; time?: number },
  ) {
    await this.ready();
    const date = new Date().toISOString();
    const updated = recordCompletion(this.record, kind, id, { ...result, date });
    const badges = listContent('badges').flatMap((b) =>
      b.condition ? [{ id: b.id, condition: b.condition }] : [],
    );
    const { record, awarded } = awardBadges(updated, badges, date);
    this.record = record;
    await saveProgress(record);
    const language = currentLocale();
    for (const id of awarded) {
      const entry = listContent('badges').find((b) => b.id === id);
      if (!entry) continue;
      toasts.show(
        m['learning.badge.earned']({ name: localised(entry.titles, language) }),
        localised(entry.summaries, language),
      );
    }
  }

  async reset(): Promise<void> {
    await this.ready();
    this.record = emptyProgress();
    await saveProgress(this.record);
  }
}

export const progress = new Progress();
