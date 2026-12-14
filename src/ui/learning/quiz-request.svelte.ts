import { router } from '../router.svelte';

/**
 * A Quiz to open when the Quiz section next shows, for links from elsewhere
 * in the app, such as a board's Library datasheet (#183).
 */
class QuizRequest {
  pending = $state<{ id: string; type: string } | null>(null);

  /** Goes to the Quiz section with this Quiz open. */
  open(id: string, type: string): void {
    this.pending = { id, type };
    router.go('quiz');
  }

  /** The requested Quiz, once; null when there is none. */
  take(): { id: string; type: string } | null {
    const pending = this.pending;
    this.pending = null;
    return pending;
  }
}

export const quizRequest = new QuizRequest();
