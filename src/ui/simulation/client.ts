import type { DigitalMessage } from '../../sim/digital';
import type { Fault } from '../../sim/faults';
import type { Sample } from '../../sim/transient';
import type { CollisionEvent } from '../../sim/arena/types';
import type {
  PageToWorker,
  PhysicsStatus,
  TimeScale,
  WorkerToPage,
} from '../../sim/worker/protocol';
import { averageRecent, PERSISTENCE_SECONDS, type AveragedValues } from './persistence';

/** Recent samples kept for display averaging (simulated seconds). */
const RECENT_SECONDS = 0.5;

/**
 * The page side of the solver worker: posts protocol messages and keeps the
 * latest snapshot values and Faults for the scene and Instruments to read.
 * Framework-free; `SimulationState` adapts it for Svelte. The worker is a
 * separate chunk, created on first use, so it is not in the first-load bundle.
 */
export interface SimulationView {
  readonly loaded: boolean;
  readonly running: boolean;
  /** Simulated time (s). */
  readonly time: number;
  readonly requestedTimeScale: TimeScale;
  readonly effectiveTimeScale: number;
  /** The most recent sample, for live values. */
  readonly latest: Sample | null;
  readonly faults: readonly Fault[];
  readonly error: string | null;
  /**
   * The physics engine for an Arena Run (#207, ADR-0073): 'loading' while it is
   * downloaded the first time, then 'ready'; 'failed' when it could not load
   * (offline on first use). Null for a Bench Run.
   */
  readonly physics: PhysicsStatus | null;
}

export interface WorkerLike {
  postMessage(message: PageToWorker): void;
  onmessage: ((event: MessageEvent<WorkerToPage>) => void) | null;
  terminate(): void;
}

export const createSolverWorker = (): WorkerLike =>
  new Worker(new URL('../../sim/worker/solver.worker.ts', import.meta.url), {
    type: 'module',
    name: 'solver',
  }) as unknown as WorkerLike;

const initialView: SimulationView = {
  loaded: false,
  running: false,
  time: 0,
  requestedTimeScale: 1,
  effectiveTimeScale: 1,
  latest: null,
  faults: [],
  error: null,
  physics: null,
};

/**
 * Serial text and program errors from a Run (#101), or `clear` when the Run
 * they belong to is gone (Reset, a new Run, an edit that ends it).
 */
export type RunMessageEvent =
  | {
      readonly type: 'messages';
      readonly messages: readonly DigitalMessage[];
      /** Characters of serial text the worker dropped because the page fell behind. */
      readonly dropped: number;
    }
  | { readonly type: 'clear' };

export class SimulationClient {
  private worker: WorkerLike | null = null;
  private readonly createWorker: () => WorkerLike;
  private view: SimulationView = initialView;
  private readonly listeners = new Set<{ listener: (view: SimulationView) => void }>();
  private readonly sampleListeners = new Set<{ listener: (samples: readonly Sample[]) => void }>();
  private recent: Sample[] = [];
  private readonly messageListeners = new Set<{ listener: (event: RunMessageEvent) => void }>();
  private readonly collisionListeners = new Set<{
    listener: (events: readonly CollisionEvent[]) => void;
  }>();

  constructor(createWorker: () => WorkerLike = createSolverWorker) {
    this.createWorker = createWorker;
  }

  get state(): SimulationView {
    return this.view;
  }

  /**
   * Element values as the eye would see them (#63): averaged over the last
   * 40 ms of wall-clock time, so fast flicker blends into a steady glow.
   * Null with no Run.
   */
  displayValues(): AveragedValues | null {
    if (!this.view.latest) return null;
    const scale = Math.max(this.view.effectiveTimeScale, 0);
    return averageRecent(this.recent, PERSISTENCE_SECONDS * scale);
  }

  /** The Run's samples from the last half second, oldest first (for RMS on AC). */
  recentSamples(): readonly Sample[] {
    return this.recent;
  }

  send(message: PageToWorker): void {
    if (!this.worker) {
      this.worker = this.createWorker();
      this.worker.onmessage = (event) => this.receive(event.data);
    }
    if (message.type === 'load' || message.type === 'unload' || message.type === 'reset') {
      this.recent = [];
      this.emitMessages({ type: 'clear' });
    }
    if (message.type === 'load')
      this.update({
        loaded: true,
        error: null,
        latest: null,
        physics: message.arena ? (this.view.physics === 'ready' ? 'ready' : 'loading') : null,
      });
    // The Run is gone: drop its values at once rather than waiting for the worker.
    if (message.type === 'unload')
      this.update({ running: false, time: 0, latest: null, faults: [], error: null });
    this.worker.postMessage(message);
  }

  /** Called with the latest view after every change. Returns an unsubscribe function. */
  subscribe(listener: (view: SimulationView) => void): () => void {
    const entry = { listener };
    this.listeners.add(entry);
    return () => {
      this.listeners.delete(entry);
    };
  }

  /** Called with every batch of fixed-interval samples (for graphs and the oscilloscope). */
  onSamples(listener: (samples: readonly Sample[]) => void): () => void {
    const entry = { listener };
    this.sampleListeners.add(entry);
    return () => {
      this.sampleListeners.delete(entry);
    };
  }

  /** Called with serial text and program errors as they arrive, and when they are cleared. */
  onMessages(listener: (event: RunMessageEvent) => void): () => void {
    const entry = { listener };
    this.messageListeners.add(entry);
    return () => {
      this.messageListeners.delete(entry);
    };
  }

  /**
   * Called with an Arena Run's collisions as they arrive (#207): a robot's body
   * or bump switch starting or stopping touching an obstacle. Poses come with
   * every sample (`Sample.robots`).
   */
  onCollisions(listener: (events: readonly CollisionEvent[]) => void): () => void {
    const entry = { listener };
    this.collisionListeners.add(entry);
    return () => {
      this.collisionListeners.delete(entry);
    };
  }

  private emitMessages(event: RunMessageEvent): void {
    for (const { listener } of [...this.messageListeners]) listener(event);
  }

  dispose(): void {
    this.worker?.terminate();
    this.worker = null;
    this.update(initialView);
  }

  private receive(message: WorkerToPage): void {
    switch (message.type) {
      case 'snapshot':
        this.update({
          running: message.running,
          time: message.time,
          requestedTimeScale: message.requestedTimeScale,
          effectiveTimeScale: message.effectiveTimeScale,
          latest: message.samples.at(-1) ?? this.view.latest,
        });
        // Contacts first, so a Step check on these samples sees them (#211).
        if (message.collisions?.length)
          for (const { listener } of [...this.collisionListeners]) listener(message.collisions);
        if (message.samples.length > 0) {
          this.recent.push(...message.samples);
          const cutoff = message.samples.at(-1)!.time - RECENT_SECONDS;
          const keep = this.recent.findIndex((sample) => sample.time >= cutoff);
          if (keep > 0) this.recent.splice(0, keep);
          for (const { listener } of [...this.sampleListeners]) listener(message.samples);
        }
        if (message.messages || message.droppedSerial)
          this.emitMessages({
            type: 'messages',
            messages: message.messages ?? [],
            dropped: message.droppedSerial ?? 0,
          });
        break;
      case 'physics':
        this.update({
          physics: message.status,
          ...(message.status === 'failed' && { running: false }),
        });
        break;
      case 'fault':
        this.update({ faults: message.faults });
        break;
      case 'error':
        this.update({ error: message.message, running: false });
        break;
    }
  }

  private update(change: Partial<SimulationView>): void {
    this.view = { ...this.view, ...change };
    for (const { listener } of [...this.listeners]) listener(this.view);
  }
}
