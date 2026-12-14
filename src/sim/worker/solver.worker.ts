/**
 * The solver Web Worker entry (PRD SIM-6). Loaded as its own code-split chunk
 * with `new Worker(new URL('./solver.worker.ts', import.meta.url), { type: 'module' })`.
 */
import type { PageToWorker, WorkerToPage } from './protocol';
import { wallRunClock } from '../run-clock';
import { SimulationRunner } from './runner';

/** The bits of the worker global scope this file uses (the app's tsconfig has DOM, not WebWorker, types). */
interface WorkerScope {
  postMessage(message: WorkerToPage): void;
  onmessage: ((event: MessageEvent<PageToWorker>) => void) | null;
}

const scope = self as unknown as WorkerScope;

// A MessageChannel yields to the event loop without setTimeout's 4 ms clamp.
const channel = new MessageChannel();
const queue: (() => void)[] = [];
channel.port1.onmessage = () => queue.shift()?.();

const runner = new SimulationRunner({
  post: (message) => scope.postMessage(message),
  now: () => performance.now(),
  // Real-time clocks and GPS modules start at the page's clock (#241).
  clock: () => wallRunClock(new Date()),
  schedule: (callback) => {
    queue.push(callback);
    channel.port2.postMessage(null);
  },
  wait: (ms) => {
    const end = performance.now() + ms;
    while (performance.now() < end) {
      // Busy-wait: the slow-solver test hook needs real blocking.
    }
  },
});

scope.onmessage = (event) => runner.handle(event.data);
