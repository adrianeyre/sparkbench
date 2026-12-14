import type { Circuit } from '../../model/circuit';
import { run } from '../session.svelte';
import { editor } from '../editor.svelte';
import { readStored, writeStored } from '../storage';

/**
 * The first-run tour (#61): build and Run an LED circuit. Each stop points at
 * a control and waits for its action, seen through model change events and
 * Run events, not checks. Shown once (remembered on the device), skippable,
 * and re-opened from Help.
 */
export const TOUR_SEEN_KEY = 'sparkbench.tour.seen';

export type TourWait = 'next' | 'battery' | 'resistor' | 'led' | 'wire' | 'run';

export interface TourStop {
  readonly id: 'welcome' | 'battery' | 'resistor' | 'led' | 'wire' | 'run' | 'done';
  /** CSS selector of the control to highlight, if any. */
  readonly target: string | null;
  readonly wait: TourWait;
}

export const TOUR_STOPS: readonly TourStop[] = [
  { id: 'welcome', target: null, wait: 'next' },
  { id: 'battery', target: '[data-definition="battery"]', wait: 'battery' },
  { id: 'resistor', target: '[data-definition="resistor"]', wait: 'resistor' },
  { id: 'led', target: '[data-definition="led"]', wait: 'led' },
  { id: 'wire', target: '[data-testid="wire-tool"]', wait: 'wire' },
  { id: 'run', target: '[data-testid="run-toggle"]', wait: 'run' },
  { id: 'done', target: null, wait: 'next' },
];

const PARTS: Partial<Record<TourWait, string>> = {
  battery: 'battery',
  resistor: 'resistor',
  led: 'led',
};

class Tour {
  /** The current stop, or null when the tour isn't showing. */
  index = $state<number | null>(null);
  #wiresAtStop = 0;

  constructor() {
    editor.store.subscribe((circuit) => this.#onCircuit(circuit));
    run.subscribe((state) => {
      if (state.phase === 'running' && this.stop?.wait === 'run') this.next();
    });
  }

  get stop(): TourStop | null {
    return this.index === null ? null : (TOUR_STOPS[this.index] ?? null);
  }

  get seen(): boolean {
    return readStored(TOUR_SEEN_KEY) === 'true';
  }

  /** Starts the tour the first time the Bench opens. */
  startIfFirstRun(): void {
    if (!this.seen && this.index === null) this.start();
  }

  start(): void {
    this.#enter(0);
  }

  next(): void {
    if (this.index === null) return;
    if (this.index >= TOUR_STOPS.length - 1) this.finish();
    else this.#enter(this.index + 1);
  }

  /** Ends the tour (skipped or finished); it won't start on its own again. */
  finish(): void {
    this.index = null;
    writeStored(TOUR_SEEN_KEY, 'true');
  }

  #enter(index: number): void {
    this.index = index;
    this.#wiresAtStop = editor.circuit.wires.length;
    // A part that is already on the Bench counts: move straight on.
    this.#onCircuit(editor.circuit);
  }

  #onCircuit(circuit: Circuit): void {
    const stop = this.stop;
    if (!stop) return;
    const part = PARTS[stop.wait];
    if (part && circuit.components.some((c) => c.definitionId === part)) this.next();
    else if (stop.wait === 'wire' && circuit.wires.length > this.#wiresAtStop) this.next();
  }
}

export const tour = new Tour();
