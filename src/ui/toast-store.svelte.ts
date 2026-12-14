/**
 * Short, non-blocking notices (a badge earned, #51). They are announced by a
 * polite live region and never take focus.
 */
export interface Toast {
  readonly id: number;
  readonly title: string;
  readonly body: string;
}

/** How long a toast stays (ms). */
export const TOAST_MS = 8000;

class Toasts {
  items = $state.raw<readonly Toast[]>([]);
  #next = 1;

  show(title: string, body: string): void {
    const toast = { id: this.#next++, title, body };
    this.items = [...this.items, toast];
    setTimeout(() => this.dismiss(toast.id), TOAST_MS);
  }

  dismiss(id: number): void {
    this.items = this.items.filter((t) => t.id !== id);
  }
}

export const toasts = new Toasts();
