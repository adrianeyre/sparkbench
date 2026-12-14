import type { Circuit } from '../../model/circuit';
import type { Command } from '../../model/commands/commands';
import { settingValue } from '../../model/definitions/params';
import type { DefinitionRegistry } from '../../model/definitions/types';
import type { StimulusValue } from '../../model/definitions/types';
import {
  buildElectricalNetlist,
  sampleIntervalFor,
  type ElectricalElement,
  type ElectricalNetlist,
  type StimulusValues,
} from '../../model/netlist/electrical';
import type { ArenaRunSpec, CollisionEvent } from '../../sim/arena/types';
import type { Sample } from '../../sim/transient';
import type { TimeScale } from '../../sim/worker/protocol';
import type { CircuitState } from '../circuit-state.svelte';
import { hasRun, transition, type RunEvent, type RunState } from './run-machine';
import type { SimulationState } from './simulation-state.svelte';

/**
 * A check that runs before a Run starts (the pre-power connection check, #37,
 * plugs in here). Returning false cancels the Run.
 */
export type PreRunCheck = (circuit: Circuit) => boolean | Promise<boolean>;

/** Extra solver elements an Instrument adds to the derived netlist (the multimeter's shunt, #41). */
export type NetlistExtension = () => readonly ElectricalElement[];

/** How long the "Run stopped: circuit changed" notice stays (ms). */
export const NOTICE_MS = 5000;

/** Samples kept for Mission checks (about five simulated seconds at 1 ms). */
const KEEP_SAMPLES = 5000;

/** The Run as plain data, for listeners outside Svelte (Missions, the tour). */
export interface RunSnapshot {
  readonly phase: RunState;
  /** The Run ended because the Circuit changed (the notice is showing). */
  readonly stoppedByEdit: boolean;
}

export interface RunControllerOptions {
  /** Whether Runs use each Component's actual value within its tolerance (#78). */
  readonly tolerances?: () => boolean;
  /**
   * The Arena a Run of this Circuit drives in (#208, ADR-0074), or null for a
   * Bench Run with the robot propped up. Asked once as each Run starts.
   */
  readonly arena?: (circuit: Circuit) => ArenaRunSpec | null;
}

const stimulusKey = (componentId: string, stimulus: string) => `${componentId}\u0000${stimulus}`;

/**
 * The user-facing Run (PRD WB-6, WB-16; ADR-0015, ADR-0022): Run, Pause, Step,
 * Reset and the Time scale, driven through the solver worker.
 *
 * - A structural edit (place, move, rotate, delete, Wires, import) while a Run
 *   exists ends it, like Reset, and raises a brief notice.
 * - A Setting change applies live: the Component's re-evaluated elements go to
 *   the worker. Stimuli (a held push button) go only to the worker; they never
 *   touch the Circuit, the undo history or a save.
 */
export class RunController {
  state: RunState = $state('idle');
  timeScale: TimeScale = $state(1);
  /** True while the "Run stopped: circuit changed" notice is showing. */
  stoppedByEdit = $state(false);

  readonly #editor: CircuitState;
  readonly #simulation: SimulationState;
  readonly #definitions: DefinitionRegistry;
  readonly #options: RunControllerOptions;
  /* eslint-disable svelte/prefer-svelte-reactivity -- internal registries, never rendered */
  readonly #checks = new Set<PreRunCheck>();
  readonly #extensions = new Set<NetlistExtension>();
  /** Stimuli set away from their default: `componentId\0stimulus` → value. Run state, never saved. */
  readonly #stimuli = new Map<
    string,
    { componentId: string; stimulus: string; value: StimulusValue }
  >();
  readonly #listeners = new Set<{ fn: (snapshot: RunSnapshot) => void }>();
  readonly #sampleListeners = new Set<{ fn: (samples: readonly Sample[]) => void }>();
  /* eslint-enable svelte/prefer-svelte-reactivity */
  readonly #cleanup: (() => void)[] = [];
  #samples: Sample[] = [];
  /** Contacts with obstacles in the current Arena Run (#211): few, so all are kept. */
  #collisions: CollisionEvent[] = [];
  /** Bumped on every Stimulus change, so Svelte readers of `stimulusValue` update. */
  #stimulusVersion = $state(0);
  #runs = 0;
  /** Whether the current Run is an Arena Run (#208). Reactive. */
  #arenaRun = $state(false);
  /** The current Run's output sample interval (s). */
  #sampleInterval = 1e-3;
  #noticeTimer: ReturnType<typeof setTimeout> | undefined;
  /** Bumped whenever a Run starts or ends, so a slow pre-run check can't start a stale Run. */
  #generation = 0;

  constructor(
    editor: CircuitState,
    simulation: SimulationState,
    definitions: DefinitionRegistry,
    options: RunControllerOptions = {},
  ) {
    this.#editor = editor;
    this.#options = options;
    this.#simulation = simulation;
    this.#definitions = definitions;

    this.#cleanup.push(
      editor.history.subscribe((event) => {
        if (!hasRun(this.state)) return;
        if (event.kind === 'structural') this.#endByEdit();
        else this.#applySettings(event.commands);
      }),
      // Replacing the whole Circuit outside the history (opening a share link) is structural too.
      editor.store.subscribe((_circuit, _previous, change) => {
        if (change.cause.type === 'replace' && hasRun(this.state)) this.#endByEdit();
      }),
      // The worker stops a Run itself when the solver fails; keep it paused so its Faults stay visible.
      simulation.client.subscribe((view) => {
        if (this.state !== 'running') return;
        const failed =
          view.error !== null ||
          view.faults.some((f) => f.kind === 'singular' || f.kind === 'couldNotSolve');
        if (failed) this.#dispatch('halt');
      }),
      // The worker sends a batch's contacts with its samples; the client passes them on first.
      simulation.client.onCollisions((events) => {
        if (hasRun(this.state)) this.#collisions.push(...events);
      }),
      simulation.client.onSamples((samples) => {
        if (!hasRun(this.state)) return;
        this.#samples.push(...samples);
        if (this.#samples.length > KEEP_SAMPLES)
          this.#samples.splice(0, this.#samples.length - KEEP_SAMPLES);
        for (const { fn } of [...this.#sampleListeners]) fn(this.#samples);
      }),
    );
  }

  /** Samples from the current Run, oldest first (empty when there is no Run). */
  get samples(): readonly Sample[] {
    return this.#samples;
  }

  /** Contacts between robots and obstacles in the current Arena Run, oldest first (#211). */
  get collisions(): readonly CollisionEvent[] {
    return this.#collisions;
  }

  /** Whether the current Run drives the robot in the Arena (false with no Run). Reactive. */
  get arenaRun(): boolean {
    return hasRun(this.state) && this.#arenaRun;
  }

  /** The output sample interval of the current Run (s). */
  get sampleInterval(): number {
    return this.#sampleInterval;
  }

  /** How many Runs have started (a new Run resets measurements). */
  get runCount(): number {
    return this.#runs;
  }

  /** Called now and after every change of phase or notice. Returns an unsubscribe function. */
  subscribe(fn: (snapshot: RunSnapshot) => void): () => void {
    const entry = { fn };
    this.#listeners.add(entry);
    fn(this.#snapshot());
    return () => this.#listeners.delete(entry);
  }

  /** Called with all of the Run's samples so far whenever new ones arrive. */
  onSamples(fn: (samples: readonly Sample[]) => void): () => void {
    const entry = { fn };
    this.#sampleListeners.add(entry);
    return () => this.#sampleListeners.delete(entry);
  }

  /** Stops listening and shuts the worker down (a Lesson's Bench closing). */
  dispose(): void {
    for (const fn of this.#cleanup.splice(0)) fn();
    clearTimeout(this.#noticeTimer);
    this.#listeners.clear();
    this.#sampleListeners.clear();
    this.#simulation.client.dispose();
  }

  #snapshot(): RunSnapshot {
    return { phase: this.state, stoppedByEdit: this.stoppedByEdit };
  }

  #notify(): void {
    const snapshot = this.#snapshot();
    for (const { fn } of [...this.#listeners]) fn(snapshot);
  }

  /** Registers a check to run before every Run. Returns a function that removes it. */
  addPreRunCheck(check: PreRunCheck): () => void {
    this.#checks.add(check);
    return () => this.#checks.delete(check);
  }

  /** Registers extra elements for the derived netlist. Returns a function that removes it. */
  addNetlistExtension(extension: NetlistExtension): () => void {
    this.#extensions.add(extension);
    return () => this.#extensions.delete(extension);
  }

  /** The netlist a Run of the current Circuit would use, Instrument elements included. */
  netlist(circuit: Circuit = this.#editor.circuit): ElectricalNetlist {
    const base = buildElectricalNetlist(circuit, this.#definitions, undefined, {
      tolerances: this.#options.tolerances?.() ?? false,
      stimuli: this.stimulusValues(),
    });
    const extra = [...this.#extensions].flatMap((extension) => extension());
    return extra.length === 0 ? base : { ...base, elements: [...base.elements, ...extra] };
  }

  /** Starts a Run from idle, or resumes a paused one. */
  async run(): Promise<void> {
    if (this.state === 'paused') {
      this.#dispatch('run');
      this.#simulation.client.send({ type: 'start' });
      return;
    }
    if (this.state !== 'idle') return;
    const generation = ++this.#generation;
    const circuit = this.#editor.circuit;
    for (const check of this.#checks) {
      if (!(await check(circuit))) return;
      if (generation !== this.#generation || this.state !== 'idle') return;
    }
    this.#clearNotice();
    this.#samples = [];
    this.#collisions = [];
    this.#runs += 1;
    const { client } = this.#simulation;
    const netlist = this.netlist(circuit);
    this.#sampleInterval = sampleIntervalFor(netlist);
    const arena = this.#options.arena?.(circuit) ?? null;
    this.#arenaRun = arena !== null;
    client.send({
      type: 'load',
      netlist,
      sampleInterval: this.#sampleInterval,
      ...(arena && { arena }),
    });
    client.send({ type: 'setTimeScale', timeScale: this.timeScale });
    for (const { componentId, stimulus, value } of this.#stimuli.values()) {
      client.send({ type: 'setStimulus', componentId, stimulus, value });
    }
    this.#dispatch('run');
    client.send({ type: 'start' });
  }

  pause(): void {
    if (this.#dispatch('pause')) this.#simulation.client.send({ type: 'pause' });
  }

  /** Run ⇄ Pause, for the Space key and a single toggle button. */
  toggle(): void {
    if (this.state === 'running') this.pause();
    else void this.run();
  }

  /** Advances exactly one sample interval while paused. */
  step(): void {
    if (this.#dispatch('step')) this.#simulation.client.send({ type: 'step' });
  }

  /** Ends the Run: simulated time, damage, Faults and Stimuli are all discarded (ADR-0016). */
  reset(): void {
    if (this.#dispatch('reset')) this.#unload();
  }

  setTimeScale(timeScale: TimeScale): void {
    this.timeScale = timeScale;
    if (hasRun(this.state)) this.#simulation.client.send({ type: 'setTimeScale', timeScale });
  }

  /**
   * An input from the world during a Run (ADR-0022): a held push button, a
   * light level, a temperature, a magnet or obstacle distance. Sent to the
   * worker only: the Circuit, undo history and saves never see it. Set before
   * a Run (by a Challenge, say), it is the Run's starting value.
   */
  setStimulus(componentId: string, stimulus: string, value: StimulusValue): void {
    const key = stimulusKey(componentId, stimulus);
    if (this.#stimuli.get(key)?.value === value) return;
    if (value === false) this.#stimuli.delete(key);
    else this.#stimuli.set(key, { componentId, stimulus, value });
    this.#stimulusVersion += 1;
    if (hasRun(this.state)) {
      this.#simulation.client.send({ type: 'setStimulus', componentId, stimulus, value });
    }
  }

  /**
   * Sends text typed into the Serial Monitor to a board during a Run (#171).
   * Like a Stimulus it is never saved; with no Run there is nothing to receive it.
   */
  serialInput(componentId: string, text: string): boolean {
    if (!hasRun(this.state)) return false;
    this.#simulation.client.send({ type: 'serialInput', componentId, text });
    return true;
  }

  /** Whether a Stimulus is currently held. */
  stimulus(componentId: string, stimulus: string): boolean {
    return this.stimulusValue(componentId, stimulus) === true;
  }

  /** A Stimulus's value, or undefined while it is at its default. Reactive. */
  stimulusValue(componentId: string, stimulus: string): StimulusValue | undefined {
    void this.#stimulusVersion;
    return this.#stimuli.get(stimulusKey(componentId, stimulus))?.value;
  }

  /** Every Stimulus away from its default, by Component. Reactive. */
  stimulusValues(): StimulusValues {
    void this.#stimulusVersion;
    const out: Record<string, Record<string, StimulusValue>> = {};
    for (const { componentId, stimulus, value } of this.#stimuli.values())
      (out[componentId] ??= {})[stimulus] = value;
    return out;
  }

  /**
   * Ends the Run because something structural changed outside the Circuit
   * (e.g. the multimeter put in series), with the same notice as an edit.
   */
  endForStructuralChange(): void {
    if (hasRun(this.state)) this.#endByEdit();
  }

  dismissNotice(): void {
    this.#clearNotice();
  }

  #dispatch(event: RunEvent): boolean {
    const next = transition(this.state, event);
    if (next === null) return false;
    if (next === 'idle') this.#generation += 1;
    this.state = next;
    this.#notify();
    return true;
  }

  #endByEdit(): void {
    if (!this.#dispatch('end')) return;
    this.#unload();
    this.#clearNotice();
    this.stoppedByEdit = true;
    this.#notify();
    this.#noticeTimer = setTimeout(() => {
      this.stoppedByEdit = false;
      this.#notify();
    }, NOTICE_MS);
  }

  #unload(): void {
    if (this.#stimuli.size > 0) this.#stimulusVersion += 1;
    this.#stimuli.clear();
    this.#samples = [];
    this.#collisions = [];
    this.#simulation.client.send({ type: 'unload' });
  }

  #clearNotice(): void {
    clearTimeout(this.#noticeTimer);
    if (!this.stoppedByEdit) return;
    this.stoppedByEdit = false;
    this.#notify();
  }

  /** Sends the re-evaluated elements of every Component whose Settings changed. */
  #applySettings(commands: readonly Command[]): void {
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- a local lookup, not state
    const changed = new Map<string, string>();
    for (const command of commands) {
      if (command.type === 'changeSetting') changed.set(command.componentId, command.settingId);
    }
    if (changed.size === 0) return;
    const circuit = this.#editor.circuit;
    const netlist = this.netlist(circuit);
    // A faster waveform needs closer samples (#63); sent with the first change.
    const interval = sampleIntervalFor(netlist);
    let sampleInterval: number | undefined =
      interval !== this.#sampleInterval ? interval : undefined;
    this.#sampleInterval = interval;
    for (const [componentId, settingId] of changed) {
      const component = circuit.components.find((c) => c.id === componentId);
      const definition = component && this.#definitions.component(component.definitionId);
      if (!component || !definition) continue;
      const value = settingValue(definition, component.settings, settingId);
      if (value === undefined) continue;
      this.#simulation.client.send({
        type: 'setSetting',
        componentId,
        settingId,
        value,
        elements: netlist.elements.filter((e) => e.component === componentId),
        digital: (netlist.digital ?? []).filter((d) => d.component === componentId),
        outputs: (netlist.mains?.outputs ?? []).filter((o) => o.component === componentId),
        ...(sampleInterval !== undefined && { sampleInterval }),
      });
      sampleInterval = undefined;
    }
  }
}
