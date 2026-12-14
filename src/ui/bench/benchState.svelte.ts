import type { SceneController, SceneStatus } from '../../scene';

/** Shared handle on the lazily loaded Bench, for the drawer, toolbar and status bar. */
class BenchState {
  controller = $state.raw<SceneController | null>(null);
  status = $state.raw<SceneStatus | null>(null);
  unsupported = $state(false);
}

export const bench = new BenchState();
