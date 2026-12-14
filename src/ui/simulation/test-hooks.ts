import type { Circuit } from '../../model/circuit';
import type { RobotPose } from '../../sim/arena/types';
import type { Command } from '../../model/commands/commands';
import type { CircuitState } from '../circuit-state.svelte';
import { demoCircuits, type DemoCircuitName } from './demo-circuits';
import type { RunController } from './run-controller.svelte';
import type { RunState } from './run-machine';
import type { SimulationState } from './simulation-state.svelte';

/**
 * End-to-end test hooks, installed only when the page is opened with
 * `?test-hooks`. They load test Circuits and read live values; the Run itself
 * is driven through the same RunController as the toolbar.
 */
export interface SparkbenchTestHooks {
  /** Opens a demo Circuit and starts a Run of it. */
  run(name: DemoCircuitName): void;
  /** Replaces the Circuit, as an import would (one undoable command). */
  load(circuit: Circuit): void;
  /** Applies a command through the undo history, exactly as a user edit does. */
  apply(command: Command): void;
  pause(): void;
  reset(): void;
  runState(): RunState;
  /** Whether the worker's last snapshot said it was running (it lags a Pause by a message). */
  workerRunning(): boolean;
  /** Simulated time of the latest snapshot (s). */
  time(): number;
  /** The latest sample's value for an element, e.g. `led/d`, or a Node voltage. */
  elementValue(id: string): { voltage: number; current: number; power: number } | null;
  nodeVoltage(node: string): number | null;
  /** A Robot chassis's pose in the latest sample of an Arena Run (#207), or null. */
  robotPose(componentId: string): RobotPose | null;
  faults(): readonly { kind: string; severity: string; components: readonly string[] }[];
  /** Slows every solver step by `ms` of busy-waiting (0 to recover). */
  slowdown(ms: number): void;
  /** What a Component reports in the latest sample, e.g. a lamp's `level` or a meter's `kWh`. */
  digital(componentId: string): Readonly<Record<string, number | boolean>> | null;
  /** An element's RMS values over the last whole mains cycle (#192), e.g. `lamp/filament`. */
  rms(id: string): { voltage: number; current: number; power: number } | null;
}

declare global {
  interface Window {
    __sparkbenchSim?: SparkbenchTestHooks;
  }
}

export function installTestHooks(
  editor: CircuitState,
  simulation: SimulationState,
  run: RunController,
): void {
  const { client } = simulation;
  window.__sparkbenchSim = {
    run(name) {
      editor.apply({ type: 'replaceCircuit', circuit: demoCircuits[name] });
      void run.run();
    },
    load: (circuit) => editor.apply({ type: 'replaceCircuit', circuit }),
    apply: (command) => editor.apply(command),
    pause: () => run.pause(),
    reset: () => run.reset(),
    runState: () => run.state,
    workerRunning: () => client.state.running,
    time: () => client.state.time,
    elementValue: (id) => client.state.latest?.elements[id] ?? null,
    robotPose: (id) => client.state.latest?.robots?.[id] ?? null,
    nodeVoltage: (node) => client.state.latest?.nodeVoltages[node] ?? null,
    faults: () => client.state.faults,
    slowdown: (ms) => client.send({ type: 'debugSlowdown', stepDelayMs: ms }),
    digital: (id) => client.state.latest?.digital?.[id] ?? null,
    rms: (id) => client.state.latest?.rms?.[id] ?? null,
  };
}
