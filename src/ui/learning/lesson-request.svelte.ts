import { router } from '../router.svelte';

/**
 * A Lesson to open when the Lessons section next shows, for links from
 * elsewhere in the app such as the Components index (#79).
 */
class LessonRequest {
  id = $state<string | null>(null);

  /** Goes to the Lessons section with this Lesson open. */
  open(id: string): void {
    this.id = id;
    router.go('lessons');
  }

  /** The requested Lesson, once; null when there is none. */
  take(): string | null {
    const id = this.id;
    this.id = null;
    return id;
  }
}

export const lessonRequest = new LessonRequest();
