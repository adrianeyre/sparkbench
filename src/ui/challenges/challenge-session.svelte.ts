import type { Sections } from '../../learning/content/markdown';
import type { Challenge } from '../../learning/content/types';
import { evaluateCheck, liveMeasurement } from '../../model/checks/evaluate';
import type { CheckResult, LiveMeasurement, RunOutputView } from '../../model/checks/types';
import { builtInDefinitions, type StimulusValue } from '../../model/definitions';
import type { CollisionEvent } from '../../sim/arena/types';
import type { Sample } from '../../sim/transient';
import type { CircuitState } from '../circuit-state.svelte';
import type { SimulationState } from '../simulation/simulation-state.svelte';

/** Samples kept for one Run (1 ms apart: 30 s of simulated time). */
export const MAX_SAMPLES = 30_000;

/** A Challenge with its words, as the content loader gives it (#46). */
export interface OpenChallenge {
  readonly id: string;
  readonly item: Challenge;
  readonly text: Sections;
}

/** What happens when a Challenge is completed (progress and badges, #51). */
export type OnComplete = (challenge: OpenChallenge) => void;

/** Sets a Run Stimulus (the RunController's `setStimulus`). */
export type SetStimulus = (componentId: string, stimulus: string, value: StimulusValue) => void;

/** What the current Run's boards printed, drew and posted (#184), or undefined with no Run. */
export type RunOutputSource = () => RunOutputView | undefined;

/**
 * The Challenge in progress (#55, #56): loads its starting Circuit, records
 * the samples of each Run (the measurement hook fed by the worker's
 * snapshots, #47) and checks the goal as they arrive. Success sticks until
 * another Challenge starts.
 */
export class ChallengeSession {
  active: OpenChallenge | null = $state.raw(null);
  /** The goal check on the current (or last) Run; null before any samples. */
  result: CheckResult | null = $state.raw(null);
  /** The goal's measured value against its band, for the live indicator. */
  live: LiveMeasurement | null = $state.raw(null);
  completed = $state(false);
  /** The hint for the latest failure is showing (practice mode only, #52). */
  hintVisible = $state(false);

  readonly #editor: CircuitState;
  readonly #onComplete: OnComplete;
  readonly #setStimulus: SetStimulus;
  readonly #output: RunOutputSource;
  #samples: Sample[] = [];
  /** Contacts with obstacles in the current Arena Run (#211). */
  #collisions: CollisionEvent[] = [];
  /** Contacts that came with the batch of samples about to arrive. */
  #incoming: CollisionEvent[] = [];

  constructor(
    editor: CircuitState,
    simulation: SimulationState,
    onComplete: OnComplete = () => {},
    setStimulus: SetStimulus = () => {},
    output: RunOutputSource = () => undefined,
  ) {
    this.#editor = editor;
    this.#onComplete = onComplete;
    this.#setStimulus = setStimulus;
    this.#output = output;
    // A batch's contacts arrive just before its samples (#211).
    simulation.client.onCollisions((events) => {
      if (this.active) this.#incoming.push(...events);
    });
    simulation.client.onSamples((samples) => this.#record(samples));
    // Serial text, screens and requests arrive after the samples they go with (#184).
    simulation.client.onMessages(() => {
      if (this.#samples.length > 0) this.#evaluate();
    });
  }

  /** Components the parts drawer offers, or null for all of them. */
  get allowed(): readonly string[] | null {
    const allowed = this.active?.item.allowedComponents ?? [];
    return allowed.length > 0 ? allowed : null;
  }

  /** Opens a Challenge: its starting Circuit replaces the Bench (undoable, and it ends any Run). */
  start(challenge: OpenChallenge): void {
    this.#editor.apply({ type: 'replaceCircuit', circuit: challenge.item.circuit });
    // Starting Stimuli (a dim room, a magnet far away) apply to the next Run (#72).
    for (const [componentId, values] of Object.entries(challenge.item.stimuli ?? {}))
      for (const [stimulus, value] of Object.entries(values))
        this.#setStimulus(componentId, stimulus, value);
    this.active = challenge;
    this.result = null;
    this.live = null;
    this.completed = false;
    this.hintVisible = false;
    this.#samples = [];
    this.#collisions = [];
    this.#incoming = [];
  }

  leave(): void {
    this.active = null;
    this.result = null;
    this.live = null;
    this.hintVisible = false;
    this.#samples = [];
    this.#collisions = [];
    this.#incoming = [];
  }

  toggleHint(): void {
    this.hintVisible = !this.hintVisible;
  }

  #record(samples: readonly Sample[]): void {
    const challenge = this.active;
    const first = samples[0];
    if (!challenge || !first) return;
    // Simulated time going backwards means a new Run.
    const last = this.#samples.at(-1);
    if (last && first.time <= last.time) {
      this.#samples = [];
      this.#collisions = [];
    }
    this.#samples.push(...samples);
    this.#collisions.push(...this.#incoming.splice(0));
    if (this.#samples.length > MAX_SAMPLES)
      this.#samples.splice(0, this.#samples.length - MAX_SAMPLES);
    this.#evaluate();
  }

  #evaluate(): void {
    const challenge = this.active;
    if (!challenge) return;
    const context = {
      circuit: this.#editor.circuit,
      definitions: builtInDefinitions,
      samples: this.#samples,
      collisions: this.#collisions,
      output: this.#output(),
    };
    this.result = evaluateCheck(challenge.item.check, context);
    this.live = liveMeasurement(challenge.item.check, context);
    if (this.result.pass && !this.completed) {
      this.completed = true;
      this.#onComplete(challenge);
    }
  }
}
