import type { ElectricalNetlist } from '../../model';
import { loadArenaPhysics } from '../arena/loader';
import type { ArenaRunSpec, ArenaWorldFactory, CollisionEvent } from '../arena/types';
import { Run } from '../run';
import type { RunClock } from '../run-clock';
import type { Sample } from '../transient';
import { assertNever, type PageToWorker, type TimeScale, type WorkerToPage } from './protocol';

/**
 * Drives a Run from worker messages (ADR-0015). It runs batches of solver
 * steps against a wall-clock budget, aiming for simulated time = Time scale ×
 * wall time. When the solver can't keep up, simulated time falls behind and
 * the effective Time scale drops; steps are never skipped. Snapshots go to the
 * page at most once per animation frame.
 *
 * Everything environment-specific is injected, so this runs in Node tests with
 * a fake clock as well as in the worker.
 */
export interface RunnerEnvironment {
  post(message: WorkerToPage): void;
  /** Wall-clock milliseconds. */
  now(): number;
  /** Runs `callback` soon, off the current call stack. */
  schedule(callback: () => void): void;
  /** Blocks for `ms` (only for the slow-solver test hook). */
  wait(ms: number): void;
  /**
   * Loads the physics engine for Arena Runs. Called only when an Arena Run is
   * loaded, never for a Bench Run (ADR-0066). Defaults to Rapier, by dynamic import.
   */
  loadPhysics?: () => Promise<ArenaWorldFactory>;
  /**
   * The wall clock when a Run starts (#241): real-time clocks and GPS modules
   * start from it. Left out (tests), Runs start at `DEFAULT_RUN_CLOCK`.
   */
  clock?: () => RunClock;
}

/** Wall time spent stepping per batch before yielding (ms). */
export const BATCH_BUDGET_MS = 8;
/** At most one snapshot per this many ms (~60 Hz). */
export const SNAPSHOT_INTERVAL_MS = 16;
/** Effective Time scale is measured over this window (ms). */
export const EFFECTIVE_WINDOW_MS = 1000;
/** The target never runs more than this much wall time ahead of the solver (ms), so it can't race to catch up. */
export const MAX_LAG_MS = 100;

export class SimulationRunner {
  private readonly env: RunnerEnvironment;
  private run: Run | null = null;
  private netlist: ElectricalNetlist | null = null;
  /** The Arena of an Arena Run; null for a Bench Run. */
  private arena: ArenaRunSpec | null = null;
  /** The physics engine, once loaded. */
  private physics: ArenaWorldFactory | null = null;
  /** Counts loads, so a load that finishes after a newer one (or an unload) is ignored. */
  private generation = 0;
  private pendingCollisions: CollisionEvent[] = [];
  private sampleInterval = 1e-3;
  private running = false;
  private timeScale: TimeScale = 1;
  private stepDelayMs = 0;
  private ticking = false;
  /** Simulated time the solver should have reached. */
  private target = 0;
  private lastTick = 0;
  private lastSnapshot = -Infinity;
  private pendingSamples: Sample[] = [];
  private history: { wall: number; sim: number }[] = [];

  constructor(env: RunnerEnvironment) {
    this.env = env;
  }

  handle(message: PageToWorker): void {
    try {
      this.dispatch(message);
    } catch (error) {
      this.env.post({
        type: 'error',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  private dispatch(message: PageToWorker): void {
    switch (message.type) {
      case 'load':
        this.netlist = message.netlist;
        this.sampleInterval = message.sampleInterval ?? 1e-3;
        this.arena = message.arena ?? null;
        this.generation += 1;
        this.disposeRun();
        if (this.arena && !this.physics) this.loadPhysics(this.generation);
        else this.startRun();
        break;
      case 'start':
        // While the physics engine loads, the Run starts as soon as it is ready.
        if (!this.run && this.netlist && this.arena && !this.physics) {
          this.running = true;
          return;
        }
        if (!this.run || this.running || !this.run.ok) return;
        this.running = true;
        this.restartClock();
        this.ensureTicking();
        break;
      case 'pause':
        this.running = false;
        this.flush(true);
        break;
      case 'reset':
        if (this.netlist && (!this.arena || this.physics)) this.startRun();
        break;
      case 'unload':
        this.generation += 1;
        this.disposeRun();
        this.netlist = null;
        this.arena = null;
        this.pendingCollisions = [];
        this.running = false;
        this.pendingSamples = [];
        this.history = [];
        this.env.post({ type: 'fault', faults: [] });
        this.flush(true);
        break;
      case 'step':
        if (!this.run || this.running) return;
        this.collect(this.run.stepOnce());
        this.flush(true);
        break;
      case 'setTimeScale':
        this.timeScale = message.timeScale;
        this.restartClock();
        this.flush(true);
        break;
      case 'setSetting':
        if (message.settingId === 'mass' && typeof message.value === 'number')
          this.run?.setRobotMass(message.componentId, message.value);
        this.run?.setElements(message.elements, message.digital, message.outputs);
        if (message.sampleInterval !== undefined) {
          this.sampleInterval = message.sampleInterval;
          this.run?.setSampleInterval(message.sampleInterval);
        }
        break;
      case 'setStimulus':
        this.run?.setStimulus(message.componentId, message.stimulus, message.value);
        break;
      case 'serialInput':
        this.run?.serialInput(message.componentId, message.text);
        break;
      case 'debugSlowdown':
        this.stepDelayMs = message.stepDelayMs;
        break;
      default:
        assertNever(message);
    }
  }

  /** Loads the physics engine for an Arena Run, then starts it (ADR-0066). */
  private loadPhysics(generation: number): void {
    const load = this.env.loadPhysics ?? loadArenaPhysics;
    this.env.post({ type: 'physics', status: 'loading' });
    load().then(
      (factory) => {
        this.physics = factory;
        if (generation !== this.generation) return;
        this.env.post({ type: 'physics', status: 'ready' });
        this.startRun();
      },
      (error: unknown) => {
        if (generation !== this.generation) return;
        this.running = false;
        this.env.post({
          type: 'physics',
          status: 'failed',
          message: error instanceof Error ? error.message : String(error),
        });
        this.flush(true);
      },
    );
  }

  private disposeRun(): void {
    this.run?.dispose();
    this.run = null;
  }

  /** A new Run at t = 0 from the current netlist; keeps running if it was. */
  private startRun(): void {
    this.disposeRun();
    this.run = new Run(this.netlist!, {
      sampleInterval: this.sampleInterval,
      now: () => this.env.now(),
      ...(this.env.clock && { clock: this.env.clock() }),
      afterStep: () => {
        if (this.stepDelayMs > 0) this.env.wait(this.stepDelayMs);
      },
      ...(this.arena && this.physics && { arena: { spec: this.arena, createWorld: this.physics } }),
    });
    this.pendingSamples = [];
    this.pendingCollisions = [];
    this.restartClock();
    this.env.post({ type: 'fault', faults: this.run.faults });
    // Report t = 0 at once.
    this.collect(this.run.advance(0));
    if (!this.run.ok) this.running = false;
    this.flush(true);
    if (this.running) this.ensureTicking();
  }

  private restartClock(): void {
    const now = this.env.now();
    this.lastTick = now;
    this.target = this.run?.time ?? 0;
    this.history = [{ wall: now, sim: this.target }];
  }

  private ensureTicking(): void {
    if (this.ticking) return;
    this.ticking = true;
    this.env.schedule(() => this.tick());
  }

  private tick(): void {
    this.ticking = false;
    const run = this.run;
    if (!this.running || !run) return;

    const now = this.env.now();
    const elapsed = now - this.lastTick;
    this.lastTick = now;
    const scale = this.timeScale;
    this.target = Math.min(
      this.target + (elapsed / 1000) * scale,
      run.time + (MAX_LAG_MS / 1000) * scale,
    );
    this.target = Math.max(this.target, run.time);

    this.collect(run.advance(this.target, now + BATCH_BUDGET_MS, { exact: true }));
    if (!run.ok) this.running = false;

    this.recordProgress(run.time);

    this.flush(!this.running);
    if (this.running) this.ensureTicking();
  }

  /** Keeps (wall, simulated) time points covering the last second, at most one per 10 ms. */
  private recordProgress(simTime: number): void {
    const wall = this.env.now();
    const last = this.history[this.history.length - 1];
    if (last && this.history.length > 1 && wall - last.wall < 10) {
      this.history[this.history.length - 1] = { wall, sim: simTime };
    } else {
      this.history.push({ wall, sim: simTime });
    }
    // Drop points older than the window, keeping one at or before its start as the baseline.
    let drop = 0;
    while (
      drop + 1 < this.history.length &&
      wall - this.history[drop + 1]!.wall >= EFFECTIVE_WINDOW_MS
    )
      drop += 1;
    if (drop > 0) this.history.splice(0, drop);
  }

  private collect(result: {
    readonly samples: readonly Sample[];
    readonly faults?: readonly unknown[];
  }): void {
    this.pendingSamples.push(...result.samples);
    if (this.run?.arena) this.pendingCollisions.push(...this.run.takeCollisions());
    if (result.faults && this.run) this.env.post({ type: 'fault', faults: this.run.faults });
  }

  /** Simulated time advanced ÷ wall time over the last second (requested scale until there's enough data). */
  effectiveTimeScale(): number {
    const first = this.history[0];
    const last = this.history[this.history.length - 1];
    if (!first || !last || !this.running) return this.timeScale;
    const wall = (last.wall - first.wall) / 1000;
    if (wall < 0.2) return this.timeScale;
    return (last.sim - first.sim) / wall;
  }

  private flush(force: boolean): void {
    const now = this.env.now();
    if (!force && now - this.lastSnapshot < SNAPSHOT_INTERVAL_MS) return;
    this.lastSnapshot = now;
    const samples = this.pendingSamples;
    this.pendingSamples = [];
    const collisions = this.pendingCollisions;
    this.pendingCollisions = [];
    const { messages, dropped } = this.run?.takeMessages() ?? { messages: [], dropped: 0 };
    this.env.post({
      type: 'snapshot',
      time: this.run?.time ?? 0,
      running: this.running,
      requestedTimeScale: this.timeScale,
      effectiveTimeScale: this.effectiveTimeScale(),
      samples,
      ...(messages.length > 0 && { messages }),
      ...(dropped > 0 && { droppedSerial: dropped }),
      ...(collisions.length > 0 && { collisions }),
    });
  }
}
