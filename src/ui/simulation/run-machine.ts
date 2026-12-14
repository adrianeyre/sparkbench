/**
 * The Run lifecycle the toolbar shows (PRD WB-6): idle → running ⇄ paused → idle.
 *
 * - `run` starts a Run from idle, or resumes a paused one.
 * - `pause` stops simulated time; `step` advances one sample interval while paused.
 * - `reset` (the Reset button) and `end` (a structural edit, WB-16) discard the Run.
 * - `halt` is the worker stopping on its own (the solver failed): the Run is kept,
 *   paused, so its Faults stay on screen until Reset.
 *
 * Any other event in a state is ignored (`transition` returns null).
 */
export type RunState = 'idle' | 'running' | 'paused';
export type RunEvent = 'run' | 'pause' | 'step' | 'reset' | 'end' | 'halt';

const TABLE: Readonly<Record<RunState, Partial<Record<RunEvent, RunState>>>> = {
  idle: { run: 'running' },
  running: { pause: 'paused', reset: 'idle', end: 'idle', halt: 'paused' },
  paused: { run: 'running', step: 'paused', reset: 'idle', end: 'idle' },
};

/** The next state, or null if the event doesn't apply in this state. */
export function transition(state: RunState, event: RunEvent): RunState | null {
  return TABLE[state][event] ?? null;
}

/** Whether a Run exists (running or paused), so edits must decide whether to end it. */
export const hasRun = (state: RunState): boolean => state !== 'idle';
