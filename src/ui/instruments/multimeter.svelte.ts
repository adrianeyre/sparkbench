import type { ConnectionPointRef } from '../../model/circuit';
import { builtInDefinitions } from '../../model/definitions';
import { connectionPointKey, deriveNetlist } from '../../model/netlist/deriveNetlist';
import type { CircuitState } from '../circuit-state.svelte';
import type { RunController } from '../simulation/run-controller.svelte';
import { hasRun } from '../simulation/run-machine';
import { shuntElement, type MeterMode } from './meter-reading';

export type ProbeName = 'red' | 'black';

/**
 * The multimeter Instrument (#41): two probes on connection points and a mode.
 * In DC amps mode the meter is part of the Circuit (a 0.1 Ω shunt between the
 * probes), so switching into or out of it, or moving a probe while in it, is a
 * structural change and ends the Run (WB-16). Ohms are solved separately, with
 * the Run stopped, in a lazily loaded solver module.
 */
export class MultimeterState {
  open = $state(false);
  mode: MeterMode = $state('volts');
  red: ConnectionPointRef | null = $state.raw(null);
  black: ConnectionPointRef | null = $state.raw(null);
  /** The probe waiting to be placed on the Bench. */
  placing: ProbeName | null = $state(null);
  /** Ohms between the probes, solved with the Run stopped; null until known. */
  resistance:
    { readonly status: 'ok'; readonly ohms: number } | { readonly status: 'open' } | null =
    $state.raw(null);

  readonly #editor: CircuitState;
  readonly #run: RunController;
  #solve = 0;

  constructor(editor: CircuitState, run: RunController) {
    this.#editor = editor;
    this.#run = run;
    run.addNetlistExtension(() => this.#elements());
  }

  /** What the meter adds to the derived netlist: the shunt, in DC amps mode across a break. */
  #elements() {
    if (!this.open || this.mode !== 'amps') return [];
    const { redNet, blackNet } = this.nets();
    return redNet && blackNet && redNet !== blackNet ? [shuntElement(redNet, blackNet)] : [];
  }

  /** The Net each probe touches in the current Circuit (a Net id is the solver's Node name). */
  nets(): { redNet: string | null; blackNet: string | null } {
    const netlist = deriveNetlist(this.#editor.circuit, builtInDefinitions);
    const net = (ref: ConnectionPointRef | null) =>
      ref ? (netlist.netOf.get(connectionPointKey(ref)) ?? null) : null;
    return { redNet: net(this.red), blackNet: net(this.black) };
  }

  setOpen(open: boolean): void {
    if (this.open === open) return;
    this.#structural(() => (this.open = open));
    if (!open) this.placing = null;
  }

  setMode(mode: MeterMode): void {
    if (this.mode === mode) return;
    this.#structural(() => (this.mode = mode));
  }

  setProbe(probe: ProbeName, ref: ConnectionPointRef | null): void {
    const apply = () => {
      if (probe === 'red') this.red = ref;
      else this.black = ref;
    };
    this.#structural(apply);
    this.placing = null;
  }

  /**
   * Re-solves the resistance between the probes. Only meaningful with the Run
   * stopped; loads the solver code on first use.
   */
  async refreshResistance(): Promise<void> {
    const solve = ++this.#solve;
    const { redNet, blackNet } = this.nets();
    if (!redNet || !blackNet || (this.mode !== 'ohms' && this.mode !== 'continuity')) {
      this.resistance = null;
      return;
    }
    const { measureResistance } = await import('../../sim/instruments/multimeter');
    if (solve !== this.#solve) return;
    this.resistance = measureResistance(this.#run.netlist(), redNet, blackNet);
  }

  /** Runs a change; if it alters what the meter adds to the netlist, a Run in progress ends. */
  #structural(change: () => void): void {
    const before = JSON.stringify(this.#elements());
    change();
    if (hasRun(this.#run.state) && JSON.stringify(this.#elements()) !== before)
      this.#run.endForStructuralChange();
  }
}
