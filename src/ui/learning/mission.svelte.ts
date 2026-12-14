import type { Sections } from '../../learning/content/markdown';
import type { Ghost, Mission } from '../../learning/content/types';
import {
  damagedComponents,
  MissionSession,
  type MissionSnapshot,
} from '../../learning/mission/session';
import { planDoStep } from '../../learning/mission/do-step';
import type { Command } from '../../model/commands/commands';
import { builtInDefinitions } from '../../model/definitions';
import { randomId } from '../../model/ids';
import { editor } from '../editor.svelte';
import { currentLocale } from '../i18n';
import { router } from '../router.svelte';
import { run, runOutput, simulation } from '../session.svelte';
import { hasRun } from '../simulation/run-machine';
import { tolerances } from '../settings/tolerances.svelte';
import { Countdown, examTimer } from './exam-timer.svelte';
import { learningMode } from './mode.svelte';
import { progress } from './progress.svelte';

/**
 * Mission mode of the Bench (#48): the open Mission, its session over the
 * editor's Circuit and the main Run, and whether the Ghost hint is showing.
 */
class MissionState {
  active = $state.raw<{ id: string; mission: Mission; text: Sections } | null>(null);
  snapshot = $state.raw<MissionSnapshot | null>(null);
  hintVisible = $state(false);
  /** The exam timer (#120), when the Mission started in exam mode with one set. */
  countdown = $state.raw<Countdown | null>(null);
  timeUp = $state(false);
  /** "Do this Step" found a Hole of the Ghost hint already taken (#188). */
  doStepBlocked = $state(false);
  /** Hints were never available: exam mode for the whole Mission (#52). */
  #examThroughout = false;
  #session: MissionSession | null = null;
  /** The last "Do this Step" command and the Step it built, so undoing it goes back to that Step. */
  #helped: { command: Command; index: number } | null = null;
  #cleanup: (() => void)[] = [];

  /** The Ghost hint to draw on the Bench: only when asked for, and never in exam mode. */
  get ghosts(): readonly Ghost[] {
    const snapshot = this.snapshot;
    if (!this.active || !snapshot || snapshot.completed || !this.hintVisible || learningMode.exam)
      return [];
    return snapshot.step?.ghost ?? [];
  }

  /**
   * The current Step, as `<mission>:<step>`, when it switches Pin callouts on
   * (#252); null otherwise.
   */
  get pinCalloutsStep(): string | null {
    const snapshot = this.snapshot;
    const step = snapshot?.step;
    if (!this.active || !snapshot || snapshot.completed || !step?.pinCallouts) return null;
    return `${this.active.id}:${step.id}`;
  }

  /** Whether "Do this Step" is offered (#188): the Step has a Ghost hint, and not in exam mode. */
  get canDoStep(): boolean {
    const snapshot = this.snapshot;
    if (!this.active || !snapshot || snapshot.completed || learningMode.exam) return false;
    return (snapshot.step?.ghost.length ?? 0) > 0;
  }

  /**
   * Builds the current Step from its Ghost hint as one undoable command (#188).
   * Changes nothing if the Circuit already meets the Step. A Mission finished
   * this way still counts, but not as an exam result.
   */
  doStep(): void {
    const session = this.#session;
    const snapshot = this.snapshot;
    if (!session || !snapshot?.step || !this.canDoStep) return;
    const plan = planDoStep({
      circuit: editor.store.get(),
      step: snapshot.step,
      definitions: builtInDefinitions,
      ids: randomId,
      samples: run.samples,
      damaged: damagedComponents(hasRun(run.state) ? simulation.view.faults : []),
    });
    this.doStepBlocked = plan.type === 'blocked';
    if (plan.type === 'blocked') {
      // Show where the Ghost wants to go, so the learner can clear those Holes.
      this.hintVisible = true;
      this.#examThroughout = false;
      return;
    }
    if (plan.type !== 'command') return;
    this.#examThroughout = false;
    this.#helped = { command: plan.command, index: snapshot.index };
    editor.apply(plan.command);
  }

  /** Opens a Mission on the Bench with its starting Circuit (an undoable replace). */
  async start(id: string): Promise<void> {
    this.leave();
    const { loadContent } = await import('../../learning/content/loader');
    const { item: mission, text } = await loadContent('missions', id, currentLocale());
    run.reset();
    tolerances.missionOverride = mission.tolerances ?? null;
    editor.apply({ type: 'replaceCircuit', circuit: mission.circuit });
    const session = new MissionSession({
      mission,
      store: editor.store,
      definitions: builtInDefinitions,
      samples: () => run.samples,
      damaged: () => damagedComponents(hasRun(run.state) ? simulation.view.faults : []),
      collisions: () => run.collisions,
      output: () => (hasRun(run.state) ? runOutput : undefined),
    });
    this.#session = session;
    this.#examThroughout = learningMode.exam;
    this.active = { id, mission, text };
    this.hintVisible = false;
    this.doStepBlocked = false;
    this.#helped = null;
    this.timeUp = false;
    const limit = examTimer.limit;
    this.countdown =
      limit === null
        ? null
        : new Countdown(limit, () => {
            this.timeUp = true;
          });
    this.#cleanup.push(
      session.subscribe((event) => {
        this.snapshot = session.snapshot;
        if (event.type === 'step-changed') {
          this.hintVisible = false;
          this.doStepBlocked = false;
        }
        if (event.type === 'mission-completed') {
          this.countdown?.stop();
          // Finished after the exam timer ran out: it still counts, but not as an exam result.
          const exam = this.#examThroughout && learningMode.exam && !this.timeUp;
          void progress.complete('missions', id, { score: 1, exam });
        }
      }),
      run.onSamples(() => {
        session.evaluate('run');
        this.snapshot = session.snapshot;
      }),
      // Serial text, screens and requests arrive with the samples, after them (#184).
      simulation.client.onMessages(() => {
        if (!hasRun(run.state)) return;
        session.evaluate('run');
        this.snapshot = session.snapshot;
      }),
      // The session re-checks first (it subscribed earlier); then show its latest result.
      editor.store.subscribe(() => {
        this.snapshot = session.snapshot;
      }),
      // Undoing "Do this Step" takes the Mission back to the Step it built (#188).
      editor.history.subscribe((event) => {
        const helped = this.#helped;
        if (event.cause !== 'undo' || !helped || event.commands[0] !== helped.command) return;
        while (!session.snapshot.completed && session.snapshot.index > helped.index) session.back();
        this.snapshot = session.snapshot;
      }),
      // Reset (or an edit ending the Run) clears samples and damage: re-check without a hint.
      run.subscribe(() => {
        session.evaluate('model');
        this.snapshot = session.snapshot;
      }),
      // Damage arrives as a Fault list, separately from samples (ADR-0016).
      watchFaults(() => {
        if (!hasRun(run.state)) return;
        session.evaluate('run');
        this.snapshot = session.snapshot;
      }),
    );
    session.evaluate('model');
    this.snapshot = session.snapshot;
    router.go('bench');
  }

  back(): void {
    this.#session?.back();
  }

  toggleHint(): void {
    if (learningMode.exam) return;
    this.hintVisible = !this.hintVisible;
    if (this.hintVisible) this.#examThroughout = false;
  }

  /** Leaves Mission mode. The Circuit stays on the Bench, to carry on in Sandbox. */
  leave(): void {
    this.countdown?.stop();
    this.countdown = null;
    this.timeUp = false;
    for (const fn of this.#cleanup.splice(0)) fn();
    this.#session?.dispose();
    this.#session = null;
    tolerances.missionOverride = null;
    this.active = null;
    this.snapshot = null;
    this.hintVisible = false;
    this.doStepBlocked = false;
    this.#helped = null;
  }
}

/** Calls `fn` whenever the main Run's Fault list changes (not on every snapshot). */
function watchFaults(fn: () => void): () => void {
  let last = simulation.client.state.faults;
  return simulation.client.subscribe((view) => {
    if (view.faults === last) return;
    last = view.faults;
    fn();
  });
}

export const missionState = new MissionState();
