import { checkNeedsRun, evaluateCheck } from '../../model/checks/evaluate';
import type {
  CheckResult,
  MeasurementSample,
  RobotContact,
  RunOutputView,
} from '../../model/checks/types';
import type { DefinitionRegistry } from '../../model/definitions/types';
import type { CircuitStore } from '../../model/store';
import type { Fault } from '../../sim/faults';
import type { Mission, MissionStep } from '../content/types';

/**
 * The Mission state machine (#48): which Step is current, re-checked after
 * every change to the Circuit (a model change event, never a timer), after
 * each batch of Run samples, and when the Run's damage changes or it is Reset. A passing Step advances on its own; passing the
 * last one completes the Mission.
 */
export type MissionEvent =
  | { readonly type: 'step-changed'; readonly index: number }
  | { readonly type: 'feedback'; readonly reason: string | null }
  | { readonly type: 'mission-completed'; readonly missionId: string };

export interface MissionSessionOptions {
  readonly mission: Mission;
  readonly store: CircuitStore;
  readonly definitions: DefinitionRegistry;
  /** The current Run's samples (empty when not running). */
  readonly samples: () => readonly MeasurementSample[];
  /** Ids of Components damaged in the current Run (empty when not running). */
  readonly damaged?: () => ReadonlySet<string>;
  /** Contacts with obstacles in the current Arena Run (#211; empty when not running). */
  readonly collisions?: () => readonly RobotContact[];
  /** Serial text, screens and network requests of the current Run (#184); undefined with no Run. */
  readonly output?: () => RunOutputView | undefined;
}

export interface MissionSnapshot {
  readonly index: number;
  readonly step: MissionStep | undefined;
  readonly completed: boolean;
  /** The reason code to show a hint for, after a Run whose check failed. */
  readonly feedback: string | null;
  readonly lastResult: CheckResult | null;
}

/** Components damaged in a Run (ADR-0016), from its Fault list. */
export function damagedComponents(faults: readonly Fault[]): ReadonlySet<string> {
  return new Set(faults.filter((f) => f.severity === 'damage').flatMap((f) => f.components));
}

export class MissionSession {
  readonly mission: Mission;
  #options: MissionSessionOptions;
  #index = 0;
  #completed = false;
  #feedback: string | null = null;
  #lastResult: CheckResult | null = null;
  #unsubscribe: () => void;
  readonly #listeners = new Set<{ fn: (event: MissionEvent) => void }>();

  constructor(options: MissionSessionOptions) {
    this.mission = options.mission;
    this.#options = options;
    this.#unsubscribe = options.store.subscribe(() => this.evaluate('model'));
  }

  get snapshot(): MissionSnapshot {
    return {
      index: this.#index,
      step: this.mission.steps[this.#index],
      completed: this.#completed,
      feedback: this.#feedback,
      lastResult: this.#lastResult,
    };
  }

  /** Whether the current Step can only pass with a Run (it measures something). */
  get currentNeedsRun(): boolean {
    const step = this.mission.steps[this.#index];
    return step !== undefined && checkNeedsRun(step.check);
  }

  subscribe(fn: (event: MissionEvent) => void): () => void {
    const entry = { fn };
    this.#listeners.add(entry);
    return () => this.#listeners.delete(entry);
  }

  /**
   * Re-checks the current Step. `run` means new Run samples arrived: a failure
   * then shows the hint for its reason (unless it just needs more of the Run).
   */
  evaluate(trigger: 'model' | 'run'): CheckResult | null {
    if (this.#completed) return null;
    let advanced = false;
    for (;;) {
      const step = this.mission.steps[this.#index];
      if (!step) return null;
      const result = evaluateCheck(step.check, {
        circuit: this.#options.store.get(),
        definitions: this.#options.definitions,
        samples: this.#options.samples(),
        ...(this.#options.damaged && { damaged: this.#options.damaged() }),
        ...(this.#options.collisions && { collisions: this.#options.collisions() }),
        ...(this.#options.output?.() && { output: this.#options.output()! }),
      });
      this.#lastResult = result;
      if (!result.pass) {
        // Hints follow a Run; between Runs the last one stays until the next Run says otherwise.
        if (trigger === 'run' && !advanced && !result.needsRun) this.#setFeedback(result.reason);
        return result;
      }
      this.#setFeedback(null);
      if (this.#index === this.mission.steps.length - 1) {
        this.#completed = true;
        this.#emit({ type: 'mission-completed', missionId: this.mission.id });
        return result;
      }
      this.#index += 1;
      advanced = true;
      this.#emit({ type: 'step-changed', index: this.#index });
    }
  }

  /** Back to the previous Step, to read it again. It advances again on the next change. */
  back(): void {
    if (this.#completed || this.#index === 0) return;
    this.#index -= 1;
    this.#setFeedback(null);
    this.#emit({ type: 'step-changed', index: this.#index });
  }

  dispose(): void {
    this.#unsubscribe();
    this.#listeners.clear();
  }

  #setFeedback(reason: string | null): void {
    if (reason === this.#feedback) return;
    this.#feedback = reason;
    this.#emit({ type: 'feedback', reason });
  }

  #emit(event: MissionEvent): void {
    for (const { fn } of [...this.#listeners]) fn(event);
  }
}
