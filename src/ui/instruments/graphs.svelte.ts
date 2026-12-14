import { builtInDefinitions } from '../../model/definitions';
import { deriveNetlist } from '../../model/netlist/deriveNetlist';
import type { Sample } from '../../sim/transient';
import type { CircuitState } from '../circuit-state.svelte';
import type { RunController } from '../simulation/run-controller.svelte';
import type { RunState } from '../simulation/run-machine';
import type { SimulationState } from '../simulation/simulation-state.svelte';
import { graphValue, GraphSeries, type GraphQuantity } from './graphs';

export interface Graph {
  readonly id: string;
  readonly componentId: string;
  readonly quantity: GraphQuantity;
  readonly series: GraphSeries;
}

/**
 * The live graph panel (#64): graphs of a Component's voltage, current or
 * power over simulated time, stacked, each removable. Graphs clear when the
 * Run is Reset (or a new one starts) and carry on across Pause and Resume.
 */
export class GraphsState {
  open = $state(false);
  graphs: readonly Graph[] = $state.raw([]);
  /** Bumped when new samples arrive, so graphs redraw. */
  revision = $state(0);

  readonly #editor: CircuitState;
  #phase: RunState = 'idle';
  #next = 1;

  constructor(editor: CircuitState, simulation: SimulationState, run: RunController) {
    this.#editor = editor;
    simulation.client.onSamples((samples) => {
      if (this.#phase !== 'idle') this.#receive(samples);
    });
    run.subscribe(({ phase }) => {
      const previous = this.#phase;
      this.#phase = phase;
      if (phase === 'idle' || previous === 'idle') this.clear();
    });
    // A deleted Component's graphs go with it.
    editor.store.subscribe((circuit) => {
      const kept = this.graphs.filter((g) =>
        circuit.components.some((c) => c.id === g.componentId),
      );
      if (kept.length !== this.graphs.length) this.graphs = kept;
    });
  }

  add(componentId: string, quantity: GraphQuantity): void {
    if (this.graphs.some((g) => g.componentId === componentId && g.quantity === quantity)) return;
    this.graphs = [
      ...this.graphs,
      { id: `graph-${this.#next++}`, componentId, quantity, series: new GraphSeries() },
    ];
  }

  remove(id: string): void {
    this.graphs = this.graphs.filter((g) => g.id !== id);
  }

  clear(): void {
    for (const graph of this.graphs) graph.series.clear();
    this.revision += 1;
  }

  #receive(samples: readonly Sample[]): void {
    if (this.graphs.length === 0) return;
    const circuit = this.#editor.circuit;
    const netlist = deriveNetlist(circuit, builtInDefinitions);
    for (const graph of this.graphs) {
      const component = circuit.components.find((c) => c.id === graph.componentId);
      const definition = component && builtInDefinitions.component(component.definitionId);
      if (!component || !definition) continue;
      for (const sample of samples)
        graph.series.push(
          sample.time,
          graphValue(component, definition, netlist, sample, graph.quantity),
        );
    }
    this.revision += 1;
  }
}
