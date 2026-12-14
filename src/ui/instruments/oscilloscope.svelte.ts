import type { ConnectionPointRef, ScopeChannel } from '../../model/circuit';
import { builtInDefinitions } from '../../model/definitions';
import { connectionPointKey, deriveNetlist } from '../../model/netlist/deriveNetlist';
import type { BusTrace } from '../../sim/bus';
import type { Sample } from '../../sim/transient';
import type { CircuitState } from '../circuit-state.svelte';
import type { RunController } from '../simulation/run-controller.svelte';
import type { RunState } from '../simulation/run-machine';
import type { SimulationState } from '../simulation/simulation-state.svelte';
import {
  chooseSweep,
  defaultScopeSettings,
  SampleBuffer,
  type ScopeSettings,
  type Sweep,
} from './scope';

/**
 * The oscilloscope Instrument (#62): two channels, each with a probe on a
 * connection point. Probes are ideal (no current), so they never change the
 * Circuit's electrical behaviour; their positions are saved with the Circuit
 * through `setProbe` commands. Display settings (time/div, volts/div,
 * trigger) belong to the Instrument, not the Circuit.
 *
 * Samples come straight from the solver's fixed-interval output, so the time
 * axis is always simulated time (ADR-0015).
 */
export class OscilloscopeState {
  /** How many bus messages are kept for the screen. */
  static readonly BUS_TRACES = 400;
  open = $state(false);
  settings: ScopeSettings = $state.raw(defaultScopeSettings);
  /** The sweep on screen, or null before the first one. */
  sweep: Sweep | null = $state.raw(null);
  /** Bumped when new samples arrive, so the screen redraws. */
  revision = $state(0);
  readonly buffer = new SampleBuffer();
  /** The Run's latest SPI and LED messages, drawn as idealised waveforms (#221). */
  busTraces: readonly BusTrace[] = [];

  readonly #editor: CircuitState;
  readonly #run: RunController;
  #phase: RunState = 'idle';

  constructor(editor: CircuitState, simulation: SimulationState, run: RunController) {
    this.#editor = editor;
    this.#run = run;
    simulation.client.onSamples((samples) => this.#receive(samples));
    simulation.client.onMessages((event) => {
      if (event.type !== 'messages') return;
      const traces = event.messages.flatMap((m) => (m.type === 'busTrace' ? m.traces : []));
      if (traces.length === 0) return;
      this.busTraces = [...this.busTraces, ...traces].slice(-OscilloscopeState.BUS_TRACES);
      this.revision += 1;
    });
    run.subscribe(({ phase }) => {
      // A new Run starts a new trace; Reset (back to idle) clears the screen.
      const previous = this.#phase;
      this.#phase = phase;
      if (phase === 'idle' || previous === 'idle') this.clear();
    });
  }

  /** Where a channel's probe is, from the Circuit. */
  probe(channel: ScopeChannel): ConnectionPointRef | null {
    return this.#editor.circuit.probes?.find((p) => p.channel === channel)?.at ?? null;
  }

  /** Puts a probe on a connection point, or takes it off (null): an undoable, saved change. */
  setProbe(channel: ScopeChannel, at: ConnectionPointRef | null): void {
    if (at === null && this.probe(channel) === null) return;
    this.#editor.apply({ type: 'setProbe', channel, at });
  }

  update(change: Partial<ScopeSettings>): void {
    this.settings = { ...this.settings, ...change };
    this.#refresh();
  }

  clear(): void {
    this.buffer.clear();
    this.busTraces = [];
    this.sweep = null;
    this.revision += 1;
  }

  /** The Net each channel's probe touches (a Net id is the solver's Node name). */
  nets(): Record<ScopeChannel, string | null> {
    return this.#nets();
  }

  #nets(): Record<ScopeChannel, string | null> {
    const netlist = deriveNetlist(this.#editor.circuit, builtInDefinitions);
    const net = (channel: ScopeChannel) => {
      const at = this.probe(channel);
      return at ? (netlist.netOf.get(connectionPointKey(at)) ?? null) : null;
    };
    return { ch1: net('ch1'), ch2: net('ch2') };
  }

  #receive(samples: readonly Sample[]): void {
    if (this.#run.state === 'idle') return;
    const { ch1, ch2 } = this.#nets();
    const value = (sample: Sample, net: string | null) =>
      net === null ? NaN : (sample.nodeVoltages[net] ?? NaN);
    for (const sample of samples)
      this.buffer.push(sample.time, value(sample, ch1), value(sample, ch2));
    this.#refresh();
  }

  #refresh(): void {
    this.sweep = chooseSweep(this.buffer, this.settings, this.sweep);
    this.revision += 1;
  }
}
