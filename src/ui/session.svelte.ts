import { definitions } from '../model';
import { bench } from './bench/benchState.svelte';
import { ChallengeSession } from './challenges/challenge-session.svelte';
import { daily, isDaily } from './challenges/daily.svelte';
import { editor } from './editor.svelte';
import { MultimeterState } from './instruments/multimeter.svelte';
import { OscilloscopeState } from './instruments/oscilloscope.svelte';
import { GraphsState } from './instruments/graphs.svelte';
import { LogicAnalyserState } from './instruments/logic-analyser.svelte';
import { learningMode } from './learning/mode.svelte';
import { progress } from './learning/progress.svelte';
import { Selection } from './selection.svelte';
import { SimulationClient } from './simulation/client';
import { RunCheck } from './simulation/run-check.svelte';
import { RunOutput } from './simulation/run-output.svelte';
import { RunController } from './simulation/run-controller.svelte';
import { hasRun } from './simulation/run-machine';
import { SimulationState } from './simulation/simulation-state.svelte';
import { tolerances } from './settings/tolerances.svelte';
import { SerialMonitor } from './code/serial.svelte';
import { ProgramCheck } from './code/program-check.svelte';
import { arenaRunSpec } from './arena/robots';

/**
 * The app's shared session state around the one Circuit: the solver worker
 * client, the Run, the selection and the Bench modes. Framework state only;
 * the Circuit itself lives in `editor` and changes only through commands.
 */
export const simulation = new SimulationState(new SimulationClient());
export const run = new RunController(editor, simulation, definitions, {
  tolerances: () => tolerances.enabled,
  // Once the Arena has been opened, a Circuit with a Robot chassis Runs in it, whichever
  // view is shown (ADR-0074); before that the robot is propped up on the Bench.
  arena: (circuit) => (views.arenaOpened ? arenaRunSpec(circuit, definitions) : null),
});
/** Pressing Run on the main Bench passes the pre-power connection check first (#37). */
export const runCheck = new RunCheck(editor, run, () => bench.controller);
export const selection = new Selection(editor.store);
export const meter = new MultimeterState(editor, run);
export const scope = new OscilloscopeState(editor, simulation, run);
export const graphs = new GraphsState(editor, simulation, run);
/** The logic analyser (#249): eight probes, decoded bus bytes. */
export const logic = new LogicAnalyserState(editor, simulation, run);
/** OLED screens, network requests and serial text of the current Run (#173, #179, #184). */
export const runOutput = new RunOutput(simulation.client);
/** A completed Challenge is recorded (#51), as exam if exam mode was on (#52). */
export const challenges = new ChallengeSession(
  editor,
  simulation,
  (challenge) => {
    // The daily challenge (#117) keeps a streak on this device instead.
    if (isDaily(challenge.id)) daily.complete(challenge.id);
    else void progress.complete('challenges', challenge.id, { score: 1, exam: learningMode.exam });
  },
  (componentId, stimulus, value) => run.setStimulus(componentId, stimulus, value),
  // Serial, screen and network goals (#184) look at what this Run's boards produced.
  () => (hasRun(run.state) ? runOutput : undefined),
);

class Modes {
  /** Explain mode (#42): clicking a Component shows what it is doing instead of operating it. */
  explain = $state(false);
  /** Whether the Explain card is open for the selection (Escape closes it). */
  explainCardOpen = $state(false);
  /** The card was opened from the keyboard, so focus moves into it. */
  explainFromKeyboard = $state(false);
  /** Which side panel the toolbar has open on the Bench. */
  challengesOpen = $state(false);
  /** The Assembly panel (#83). */
  assemblyOpen = $state(false);
}

export const modes = new Modes();

/**
 * What the Bench area shows (#82, #116, #208): the 3D Bench, the Schematic, the
 * PCB view, or the Arena (offered only when the Circuit has a Robot chassis).
 */
export const BENCH_VIEWS = ['bench', 'schematic', 'pcb', 'arena'] as const;
export type BenchView = (typeof BENCH_VIEWS)[number];

class Views {
  view = $state<BenchView>('bench');
  /** The Arena has been shown this session, so Runs of a robot drive in it (ADR-0074). */
  arenaOpened = $state(false);
}

export const views = new Views();

/** The Serial monitor (#101): a microcontroller's `Serial.print` output for the current Run. */
export const serial = new SerialMonitor(simulation.client);
/** A microcontroller program that doesn't compile blocks the Run (#100). */
export const programCheck = new ProgramCheck(editor, run, selection, definitions);
