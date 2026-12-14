/**
 * The Flow chart's highlight is held for at least this long (ms) before it
 * moves on, so it can be followed at real-time speed (#189).
 */
export const HIGHLIGHT_HOLD_MS = 150;

/**
 * A value that changes at most once per `hold` ms. A change that comes sooner
 * waits until the hold is over, and only the latest such change is shown;
 * a change back to the value already shown cancels the wait.
 */
export class HeldValue<T> {
  #shown: T;
  #changedAt = -Infinity;
  #pending: { value: T } | null = null;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    initial: T,
    private readonly onchange: (value: T) => void,
    private readonly hold = HIGHLIGHT_HOLD_MS,
  ) {
    this.#shown = initial;
  }

  get shown(): T {
    return this.#shown;
  }

  set(value: T): void {
    if (Object.is(value, this.#shown)) {
      this.#pending = null;
      return;
    }
    const wait = this.#changedAt + this.hold - Date.now();
    if (wait <= 0) {
      this.#show(value);
      return;
    }
    this.#pending = { value };
    this.#timer ??= setTimeout(() => {
      this.#timer = undefined;
      const next = this.#pending;
      this.#pending = null;
      if (next) this.#show(next.value);
    }, wait);
  }

  dispose(): void {
    clearTimeout(this.#timer);
    this.#timer = undefined;
    this.#pending = null;
  }

  #show(value: T): void {
    this.#shown = value;
    this.#changedAt = Date.now();
    this.onchange(value);
  }
}
