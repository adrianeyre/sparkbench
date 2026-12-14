import type {
  DigitalBlockElement,
  MainsOutput,
  ElectricalElement,
  ElectricalNetlist,
  SettingValue,
  StimulusValue,
} from '../../model';
import type { ArenaRunSpec, CollisionEvent } from '../arena/types';
import type { DigitalMessage } from '../digital';
import type { Fault } from '../faults';
import type { Sample } from '../transient';

/**
 * The typed message protocol between the page and the solver worker
 * (ADR-0015). Plain `postMessage` with discriminated unions, shared by both
 * sides, so an unknown message type is a compile error.
 */

/** Requested Time scale presets: real time, slow motion and very slow. Single step is the `step` message. */
export const TIME_SCALE_PRESETS = [1, 0.1, 0.01] as const;
export type TimeScale = (typeof TIME_SCALE_PRESETS)[number];

/** The page shows "running at N×" when the effective Time scale is below this fraction of the requested one. */
export const SLOW_RUNNING_THRESHOLD = 0.9;

export type PageToWorker =
  /**
   * A full derived netlist. Replaces any current one and resets simulated time to 0.
   * With `arena` it is an Arena Run (ADR-0066): the worker loads the physics engine
   * on first use (reporting `physics` messages) and couples it to each Robot chassis.
   * Without it, a Bench Run: the wheels spin freely.
   */
  | {
      readonly type: 'load';
      readonly netlist: ElectricalNetlist;
      readonly sampleInterval?: number;
      readonly arena?: ArenaRunSpec;
    }
  | { readonly type: 'start' }
  | { readonly type: 'pause' }
  /** Clears all Run state: simulated time, damage, Stimuli and Faults. */
  | { readonly type: 'reset' }
  /**
   * Ends the Run (the Reset button, or a structural edit, WB-16): discards the
   * Run and its netlist, so simulated time is 0, there are no Faults and no
   * values until the next `load`.
   */
  | { readonly type: 'unload' }
  /** While paused, advance by exactly one sample interval. */
  | { readonly type: 'step' }
  | { readonly type: 'setTimeScale'; readonly timeScale: TimeScale }
  /** A Setting changed during the Run; `elements` are the Component's re-evaluated primitives. */
  | {
      readonly type: 'setSetting';
      readonly componentId: string;
      readonly settingId: string;
      readonly value: SettingValue;
      readonly elements: readonly ElectricalElement[];
      /** The Component's digital blocks, whose params may follow the Setting (a tune, a tempo). */
      readonly digital?: readonly DigitalBlockElement[];
      /** The Component's lamps on the mains, whose bulb may follow the Setting (#291). */
      readonly outputs?: readonly MainsOutput[];
      /** A new output sample interval, when a waveform's frequency needs one (#63). */
      readonly sampleInterval?: number;
    }
  | {
      readonly type: 'setStimulus';
      readonly componentId: string;
      readonly stimulus: string;
      readonly value: StimulusValue;
    }
  /** Text typed into the Serial Monitor for a board's `Serial` port (#171). */
  | { readonly type: 'serialInput'; readonly componentId: string; readonly text: string }
  /** Test hook: busy-wait this long after every solver step, to simulate a slow device. */
  | { readonly type: 'debugSlowdown'; readonly stepDelayMs: number };

export interface Snapshot {
  readonly type: 'snapshot';
  /** Simulated time of the latest accepted step (s). */
  readonly time: number;
  readonly running: boolean;
  readonly requestedTimeScale: TimeScale;
  /** Simulated time advanced ÷ wall time over the last second. */
  readonly effectiveTimeScale: number;
  /** Values sampled at fixed simulated-time intervals since the previous snapshot. */
  readonly samples: readonly Sample[];
  /**
   * A microcontroller's `Serial.print` text and program errors since the
   * previous snapshot (#101), when there are any. Delivered with snapshots, so
   * at most about 60 times a second however fast a program prints.
   */
  readonly messages?: readonly DigitalMessage[];
  /** Characters of serial text dropped since the previous snapshot because the buffer was full. */
  readonly droppedSerial?: number;
  /**
   * In an Arena Run, robots touching or leaving obstacles since the previous
   * snapshot, oldest first. Robot poses ride on each sample (`Sample.robots`).
   */
  readonly collisions?: readonly CollisionEvent[];
}

export type WorkerToPage =
  | Snapshot
  /** The complete list of active Faults, sent whenever it changes. */
  | { readonly type: 'fault'; readonly faults: readonly Fault[] }
  /** Something went wrong inside the worker (not a Circuit problem; those are Faults). */
  | { readonly type: 'error'; readonly message: string }
  /**
   * The physics engine for an Arena Run (ADR-0066): 'loading' the first time one
   * starts (the page shows "Loading the physics engine…"), then 'ready', or
   * 'failed' (offline on first use) with the reason.
   */
  | { readonly type: 'physics'; readonly status: PhysicsStatus; readonly message?: string };

export type PhysicsStatus = 'loading' | 'ready' | 'failed';

export type PageToWorkerType = PageToWorker['type'];
export type WorkerToPageType = WorkerToPage['type'];

/** Exhaustiveness helper: a switch over a message type that misses a case fails to compile. */
export function assertNever(value: never): never {
  throw new Error(`Unexpected message: ${JSON.stringify(value)}`);
}
