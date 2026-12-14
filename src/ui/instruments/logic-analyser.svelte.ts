import { LOGIC_CHANNELS, type ConnectionPointRef, type LogicChannel } from '../../model/circuit';
import { builtInDefinitions } from '../../model/definitions';
import { connectionPointKey, deriveNetlist } from '../../model/netlist/deriveNetlist';
import type { BusTrace } from '../../sim/bus';
import type { Sample } from '../../sim/transient';
import type { CircuitState } from '../circuit-state.svelte';
import type { RunController } from '../simulation/run-controller.svelte';
import type { RunState } from '../simulation/run-machine';
import type { SimulationState } from '../simulation/simulation-state.svelte';
import {
  captureRange,
  DEFAULT_SPAN,
  defaultLogicSettings,
  followView,
  LogicCapture,
  panView,
  viewAll,
  zoomView,
  type LogicSettings,
  type LogicView,
} from './logic';

/**
 * The logic analyser Instrument (#249, ADR-0102): eight channels, D0–D7, each
 * with a probe clipped to a connection point like the oscilloscope's
 * (ADR-0035). Probes are ideal and saved with the Circuit through `setProbe`
 * commands; the threshold, view and cursors belong to the Instrument.
 *
 * Levels come from the solver's fixed-interval samples, with the Run's bus
 * messages (UART, I2C, SPI, NEC IR, 1-Wire) drawn over them from their bytes
 * and decoded (ADR-0063, ADR-0082). Times are simulated time.
 */
export class LogicAnalyserState {
  /** How many bus messages are kept for the screen and the decoders. */
  static readonly BUS_TRACES = 2000;
  open = $state(false);
  settings: LogicSettings = $state.raw(defaultLogicSettings);
  /** True while the view keeps to the latest samples. */
  follow = $state(true);
  /** The view when not following; while following, only its span counts. */
  view: LogicView = $state.raw({ start: 0, span: DEFAULT_SPAN });
  /** The cursors' times (s), or null when not set. */
  cursorA: number | null = $state(null);
  cursorB: number | null = $state(null);
  /** Bumped when new samples arrive, so the screen redraws. */
  revision = $state(0);
  readonly capture = new LogicCapture();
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
      if (traces.length === 0 || this.#run.state === 'idle') return;
      this.busTraces = [...this.busTraces, ...traces].slice(-LogicAnalyserState.BUS_TRACES);
      this.revision += 1;
    });
    run.subscribe(({ phase }) => {
      // A new Run starts a new capture; Reset (back to idle) keeps the last one to study.
      const previous = this.#phase;
      this.#phase = phase;
      if (previous === 'idle' && phase !== 'idle') this.clear();
    });
  }

  /** Where a channel's probe is, from the Circuit. */
  probe(channel: LogicChannel): ConnectionPointRef | null {
    return this.#editor.circuit.probes?.find((p) => p.channel === channel)?.at ?? null;
  }

  /** Puts a probe on a connection point, or takes it off (null): an undoable, saved change. */
  setProbe(channel: LogicChannel, at: ConnectionPointRef | null): void {
    if (at === null && this.probe(channel) === null) return;
    this.#editor.apply({ type: 'setProbe', channel, at });
  }

  update(change: Partial<LogicSettings>): void {
    this.settings = { ...this.settings, ...change };
    this.revision += 1;
  }

  /** The time the capture covers, or null before anything is captured. */
  range(): { readonly start: number; readonly end: number } | null {
    return captureRange(this.capture, this.busTraces);
  }

  /** The view on screen now. */
  current(): LogicView {
    return this.follow ? followView(this.range(), this.view.span) : this.view;
  }

  zoom(direction: 1 | -1, centre?: number): void {
    const next = zoomView(this.current(), direction, centre);
    // Zooming while following keeps following, so the latest edge stays in view.
    this.view = this.follow ? { ...this.view, span: next.span } : next;
  }

  pan(share: number): void {
    this.view = panView(this.current(), share);
    this.follow = false;
  }

  showAll(): void {
    const range = this.range();
    if (!range) return;
    this.view = viewAll(range);
    this.follow = false;
  }

  setFollow(follow: boolean): void {
    if (!follow) this.view = this.current();
    this.follow = follow;
  }

  setCursor(which: 'a' | 'b', time: number | null): void {
    if (which === 'a') this.cursorA = time;
    else this.cursorB = time;
  }

  clear(): void {
    this.capture.clear();
    this.busTraces = [];
    this.cursorA = null;
    this.cursorB = null;
    this.follow = true;
    this.revision += 1;
  }

  /** The Net each channel's probe touches (a Net id is the solver's Node name). */
  nets(): Record<LogicChannel, string | null> {
    const netlist = deriveNetlist(this.#editor.circuit, builtInDefinitions);
    return Object.fromEntries(
      LOGIC_CHANNELS.map((channel) => {
        const at = this.probe(channel);
        return [channel, at ? (netlist.netOf.get(connectionPointKey(at)) ?? null) : null];
      }),
    ) as Record<LogicChannel, string | null>;
  }

  #receive(samples: readonly Sample[]): void {
    if (this.#run.state === 'idle') return;
    const nets = this.nets();
    if (LOGIC_CHANNELS.every((c) => nets[c] === null)) return;
    for (const sample of samples) {
      const volts = Object.fromEntries(
        LOGIC_CHANNELS.map((c) => {
          const net = nets[c];
          return [c, net === null ? NaN : (sample.nodeVoltages[net] ?? NaN)];
        }),
      ) as Record<LogicChannel, number>;
      this.capture.push(sample.time, volts);
    }
    this.revision += 1;
  }
}
