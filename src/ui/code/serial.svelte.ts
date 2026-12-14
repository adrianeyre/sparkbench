import type { RunMessageEvent, SimulationClient } from '../simulation/client';
import { SerialLog, type ProgramError, type SerialLine } from './serial-log';

/**
 * The Serial monitor's state (#101) as Svelte state: the current Run's lines
 * and program errors. Output belongs to the Run (ADR-0016): starting a Run,
 * Reset, and an edit that ends the Run all clear it. The Clear button clears
 * it too. Everything arrives with worker snapshots, so heavy printing reaches
 * the page at most about 60 times a second.
 */
export class SerialMonitor {
  lines: readonly SerialLine[] = $state.raw([]);
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- replaced immutably in $state.raw
  errors: ReadonlyMap<string, ProgramError> = $state.raw(new Map());
  truncated = $state(false);
  /** Whether the Serial monitor panel is open. */
  open = $state(false);
  /** Whether the Serial plotter (#250) shows beside the log. */
  plotterOpen = $state(false);
  readonly #log = new SerialLog();
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- listeners, not state
  readonly #listeners = new Set<(event: RunMessageEvent) => void>();

  constructor(client: SimulationClient) {
    client.onMessages((event) => {
      if (event.type === 'clear') this.#log.clear();
      else this.#log.append(event.messages, event.dropped);
      this.#publish();
      for (const listener of this.#listeners) listener(event);
    });
  }

  /**
   * Called with each Run's messages after the log has them, and with `clear`
   * when a Run starts or is Reset: the Serial plotter (#250), loaded lazily,
   * reads the same printed text.
   */
  onMessages(listener: (event: RunMessageEvent) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  clear(): void {
    this.#log.clear();
    this.#publish();
  }

  #publish(): void {
    this.lines = [...this.#log.lines];
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- replaced immutably in $state.raw
    this.errors = new Map(this.#log.errors);
    this.truncated = this.#log.truncated;
  }
}
