import type { Circuit } from '../../model';
import { builtInDefinitions } from '../../model/definitions';
import { checkConnections, type ConnectionFault } from '../../model/netlist/check';
import type { Highlight } from '../../scene';
import type { CircuitState } from '../circuit-state.svelte';
import type { RunController } from './run-controller.svelte';

/** Something that can highlight Components, Wires and Pins on the Bench. */
export interface Highlighter {
  setHighlight(highlight: Highlight | null): void;
}

/**
 * The pre-power connection check (#37), run on the derived Nets each time a
 * Run starts from idle (Run button, Space, Step). A blocking Fault (a shorted
 * source) waits for "Run anyway"; warnings are listed but don't stop the Run.
 * Resuming a paused Run skips it: the Circuit hasn't changed (an edit ends the Run).
 */
export class RunCheck {
  faults: readonly ConnectionFault[] = $state.raw([]);
  /** A blocking Fault was found: waiting for Run anyway or Cancel. */
  confirming = $state(false);
  /** The Fault shown on the Bench, if any. */
  highlighted: string | null = $state(null);

  readonly #run: RunController;
  readonly #bench: () => Highlighter | null;
  /** "Run anyway" lets the next Run start despite a blocking Fault. */
  #bypass = false;

  constructor(editor: CircuitState, run: RunController, bench: () => Highlighter | null) {
    this.#run = run;
    this.#bench = bench;
    run.addPreRunCheck((circuit) => this.#check(circuit));
    // Results describe the Circuit as it was: any edit makes them stale.
    editor.history.subscribe(({ kind }) => {
      if (kind === 'structural') this.clear();
    });
  }

  #check(circuit: Circuit): boolean {
    if (this.#bypass) {
      this.#bypass = false;
      return true;
    }
    this.show(null);
    this.faults = checkConnections(circuit, builtInDefinitions);
    this.confirming = this.faults.some((f) => f.severity === 'blocking');
    return !this.confirming;
  }

  runAnyway(): void {
    this.confirming = false;
    this.#bypass = true;
    void this.#run.run();
  }

  clear(): void {
    this.confirming = false;
    this.faults = [];
    this.show(null);
  }

  /** Highlights a Fault's Components, Wires and Pins on the Bench (null clears). */
  show(fault: ConnectionFault | null): void {
    this.highlighted = fault?.id ?? null;
    this.#bench()?.setHighlight(
      fault ? { components: fault.components, wires: fault.wires, pins: fault.pins } : null,
    );
  }
}
