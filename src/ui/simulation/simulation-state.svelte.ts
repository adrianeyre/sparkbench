import { SLOW_RUNNING_THRESHOLD } from '../../sim/worker/protocol';
import type { SimulationClient, SimulationView } from './client';

/** The simulation client as reactive Svelte state. */
export class SimulationState {
  view: SimulationView = $state.raw() as SimulationView;
  readonly client: SimulationClient;

  /** True while the solver can't keep up and simulated time runs slower than requested (ADR-0015). */
  readonly runningSlow = $derived(
    this.view.running &&
      this.view.effectiveTimeScale < SLOW_RUNNING_THRESHOLD * this.view.requestedTimeScale,
  );

  constructor(client: SimulationClient) {
    this.client = client;
    this.view = client.state;
    client.subscribe((view) => {
      this.view = view;
    });
  }
}
