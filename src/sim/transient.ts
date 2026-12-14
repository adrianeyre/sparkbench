import type { ElectricalElement, ElectricalNetlist, StimulusValue } from '../model';
import { DAY_SECONDS, junctionCapacitance, responseResistance, timerClosed } from '../model';
import { ConverterModel } from './converters';
import { HeatModel } from './heat';
import { nonlinearComponents, singularResult } from './dc';
import {
  CROSSING_TOLERANCE,
  DigitalEngine,
  type DigitalEvent,
  type DigitalMessage,
  type DigitalState,
} from './digital';
import {
  defaultStamps,
  MnaSystem,
  rampValue,
  restoreJunctions,
  saveJunctions,
  type CapacitorMode,
  type DamageMode,
  type StampTable,
} from './mna';
import {
  defaultNewtonOptions,
  newtonSolve,
  solveOperatingPoint,
  type NewtonOptions,
} from './newton';
import { readSolution, type ElementValues, type SolutionValues } from './results';
import type { RunClock } from './run-clock';
import { nextWaveformBreak, waveformMaxStep } from './waveform';
import type { RobotPoses } from './arena/types';

/**
 * Transient analysis with variable internal time steps (ADR-0013, PRD SIM-2).
 *
 * - Capacitors and inductors use the trapezoidal companion model, with
 *   backward Euler for the first step and for the first step after every
 *   breakpoint. An inductor's current is held across a breakpoint, as a
 *   capacitor's voltage is.
 * - A local truncation error estimate (divided differences of each capacitor
 *   voltage and inductor current) sets the step size; steps that miss the tolerance are rejected and
 *   retried smaller.
 * - Breakpoints force a step to land exactly on the time of any known change.
 * - Values are reported at fixed simulated-time intervals, interpolated
 *   between internal steps.
 *
 * - Relay contacts (#76) follow their coil's current with pull-in and
 *   drop-out hysteresis; a step in which a coil would cross a threshold is
 *   retried shorter, like a digital input, and the contacts change at a
 *   breakpoint just after it.
 * - Square-wave edges and triangle corners of time-varying sources are
 *   forced time steps too.
 * - Heat, thermostats, time switches and converters (ADR-0069): heated
 *   resistors' temperatures move with each accepted step's power, thermostat
 *   contacts follow them like relay contacts, a time switch's on and off
 *   times are forced time steps, and an inverter's input current is set after
 *   each accepted step to balance its output power.
 * - Digital blocks (ADR-0014) run on the same clock: a step in which a block's
 *   input would cross its threshold is retried shorter so it ends just after
 *   the crossing, and every digital output change is a forced step. After a
 *   discontinuity (an output change, an edge, a Stimulus) the circuit is
 *   re-solved at that instant with capacitor voltages held, so the inputs see
 *   the new values straight away.
 *
 * Step control uses only deterministic arithmetic, so the same netlist gives
 * the same steps and results every time in one engine (ADR-0003).
 */
export interface TransientOptions extends Partial<NewtonOptions> {
  /** Output sampling interval in simulated seconds (default 1 ms). */
  readonly sampleInterval?: number;
  /** Largest internal step (default 10 × sampleInterval). */
  readonly maxStep?: number;
  /** Smallest internal step before giving up (default 1e-14 s). */
  readonly minStep?: number;
  /**
   * First step, and first step after a breakpoint (default sampleInterval / 100,
   * and at most 0.1 µs in a circuit with an inductor).
   */
  readonly initialStep?: number;
  /** Relative truncation-error tolerance (default 1e-4). */
  readonly truncationRelTol?: number;
  /** Absolute truncation-error tolerance in volts (default 1 µV). */
  readonly truncationAbsTol?: number;
  /** Absolute truncation-error tolerance for inductor currents in amps (default 1 µA). */
  readonly truncationAbsTolCurrent?: number;
  /** Replace element stamps (tests only). */
  readonly stamps?: StampTable;
  /** The wall-clock time the Run starts at (#241): default `DEFAULT_RUN_CLOCK`, so Runs are deterministic. */
  readonly clock?: RunClock;
}

/** A change to the running circuit. Each one is applied at a breakpoint. */
export type CircuitChange =
  | { readonly type: 'switch'; readonly element: string; readonly closed: boolean }
  /** A Stimulus on a Component, e.g. a held push button (`pressed`) or a light level. */
  | {
      readonly type: 'stimulus';
      readonly component: string;
      readonly stimulus: string;
      readonly value: StimulusValue;
      /** Sent by a heat part warming the Component (#288), not by the learner. */
      readonly fromHeat?: boolean;
    }
  /** New values for existing elements, e.g. after a Setting change. Ids and Nodes must match. */
  | { readonly type: 'replaceElements'; readonly elements: readonly ElectricalElement[] }
  /** New params for digital blocks (by block id), after a Setting change: a sound module's tune. */
  | {
      readonly type: 'blockParams';
      readonly blocks: readonly {
        readonly id: string;
        readonly params: Readonly<Record<string, number>>;
      }[];
    }
  /** A damaged element for the rest of the Run (ADR-0016). */
  | { readonly type: 'damage'; readonly element: string; readonly mode: DamageMode }
  /** A board's I/O Pin damaged by over-voltage (#164): its block reads it as unknown. */
  | { readonly type: 'damagePin'; readonly block: string; readonly pin: string }
  /** Text typed into the Serial Monitor for a board (#171). */
  | { readonly type: 'serialInput'; readonly component: string; readonly text: string };

export interface Sample extends SolutionValues {
  readonly time: number;
  /** Digital block state by Component id (e.g. a servo's arm angle), when there are any. */
  readonly digital?: Readonly<Record<string, DigitalState>>;
  /** In an Arena Run, each Robot chassis' pose by Component id (ADR-0066). */
  readonly robots?: RobotPoses;
  /**
   * In a household wiring Circuit (#192): each element's RMS voltage and
   * current and average power over the last whole mains cycle.
   */
  readonly rms?: Readonly<Record<string, ElementValues>>;
}

export interface StepInfo {
  readonly time: number;
  readonly step: number;
  readonly method: 'backwardEuler' | 'trapezoidal';
}

export type TransientStatus =
  | { readonly status: 'ok' }
  | {
      readonly status: 'singular';
      readonly floatingNodes: readonly string[];
      readonly components: readonly string[];
    }
  | { readonly status: 'couldNotSolve'; readonly components: readonly string[] };

/** Largest internal step for a sine source is its period ÷ this. */
export const STEPS_PER_CYCLE = 200;

/**
 * A landing (breakpoint or event) at most this far ahead (s) is reached by moving
 * the clock, not by a step: far below CROSSING_TOLERANCE, and a step this short
 * would make the matrix look singular (see `step`).
 */
export const LANDING_SNAP = 1e-9;

/** Largest first step after a breakpoint in a circuit with an inductor (s): see the constructor. */
export const INDUCTIVE_INITIAL_STEP = 1e-7;

interface Breakpoint {
  readonly time: number;
  readonly changes: CircuitChange[];
}

export class TransientSimulation {
  readonly system: MnaSystem;
  private sampleEvery: number;
  /** Largest step from the options and sine sources, before waveform limits. */
  private baseMaxStep: number;
  private readonly maxStepOption: number | undefined;
  /** A sine source needs enough steps per cycle to be followed accurately. */
  private readonly sineMaxStep: number;
  private maxStep: number;
  private readonly minStep: number;
  private readonly initialStep: number;
  private readonly relTol: number;
  private readonly absTol: number;
  private readonly absTolCurrent: number;
  private readonly newton: NewtonOptions;

  private x: Float64Array;
  private trial: Float64Array;
  private timeNow = 0;
  private proposedStep: number;
  private status: TransientStatus = { status: 'ok' };
  private readonly breakpoints: Breakpoint[] = [];
  /** Capacitor element indices. */
  private readonly capacitors: number[];
  /** Inductor element indices. */
  private readonly inductors: number[];
  /** Relay contacts (#76): switch element index, its coil's element index, and whether energised. */
  private readonly contacts: { index: number; coil: number; energised: boolean }[];
  /** Accepted points since the last breakpoint (newest last), at most 3: capacitor voltages, inductor currents. */
  private readonly history: {
    time: number;
    voltages: Float64Array;
    currents: Float64Array;
    /** Inductor voltages: what a Node across an inductor shows, so their error is bounded too. */
    inductorVoltages: Float64Array;
  }[] = [];
  private nextSample = 0;
  /** The solution at a landing point before its changes were applied (for sampling). */
  private beforeLanding: Float64Array | null = null;
  /** The digital blocks' engine, when the netlist has any (ADR-0014). */
  private readonly digital: DigitalEngine | null;
  /** Heated resistors and thermostats (ADR-0069), when there are any. */
  private readonly heat: HeatModel | null;
  /** Inverters (ADR-0069), when there are any. */
  private readonly converters: ConverterModel | null;
  /** Time switches' element indices (ADR-0069). */
  private readonly timers: number[];
  /** Voltage sources' waveforms, re-read when a Setting changes one during a Run (#63). */
  private waveforms: NonNullable<
    Extract<ElectricalElement, { kind: 'voltageSource' }>['waveform']
  >[];
  /** Re-solve after discontinuities (only needed with digital blocks or waveforms). */
  private readonly resolveAfterChanges: boolean;
  /** Steps since the start, for tests and diagnostics. */
  readonly steps: StepInfo[] = [];
  private recordSteps: boolean;

  constructor(
    netlist: ElectricalNetlist,
    options: TransientOptions & { recordSteps?: boolean } = {},
  ) {
    const { stamps = defaultStamps } = options;
    this.system = new MnaSystem(netlist, stamps);
    this.sampleEvery = options.sampleInterval ?? 1e-3;
    this.maxStepOption = options.maxStep;
    this.sineMaxStep = Math.min(
      Infinity,
      // A time-varying source needs enough steps per cycle to be followed accurately.
      ...netlist.elements.flatMap((e) =>
        e.kind === 'voltageSource' && e.sine && e.sine.frequency > 0
          ? [1 / (STEPS_PER_CYCLE * e.sine.frequency)]
          : [],
      ),
    );
    this.baseMaxStep = this.maxStep = Math.min(
      options.maxStep ?? 10 * this.sampleEvery,
      this.sineMaxStep,
    );
    this.minStep = options.minStep ?? 1e-14;
    // An inductor's kick when it is switched off lasts about L/R, often a few
    // microseconds (a motor winding: 10 mH / 2.2 kΩ). Restarting from a step
    // short enough to follow it lets the fault monitor see the real peak, the
    // spike a flyback diode prevents, instead of one smeared over 10 µs (#87).
    const hasInductor = netlist.elements.some((e) => e.kind === 'inductor');
    this.initialStep =
      options.initialStep ??
      (hasInductor
        ? Math.min(this.sampleEvery / 100, INDUCTIVE_INITIAL_STEP)
        : this.sampleEvery / 100);
    this.relTol = options.truncationRelTol ?? 1e-4;
    this.absTol = options.truncationAbsTol ?? 1e-6;
    this.absTolCurrent = options.truncationAbsTolCurrent ?? 1e-6;
    this.newton = {
      ...defaultNewtonOptions,
      ...Object.fromEntries(
        (Object.keys(defaultNewtonOptions) as (keyof NewtonOptions)[])
          .filter((k) => options[k] !== undefined)
          .map((k) => [k, options[k]]),
      ),
    };
    this.recordSteps = options.recordSteps ?? false;
    this.proposedStep = this.initialStep;
    this.x = new Float64Array(this.system.size);
    this.trial = new Float64Array(this.system.size);
    this.capacitors = this.system.compiled.flatMap((c, i) =>
      c.element.kind === 'capacitor' ? [i] : [],
    );
    this.inductors = this.system.compiled.flatMap((c, i) =>
      c.element.kind === 'inductor' ? [i] : [],
    );
    this.contacts = this.system.compiled.flatMap((c, i) => {
      const e = c.element;
      if (e.kind !== 'switch' || !e.control) return [];
      const coil = this.system.byId.get(e.control.element);
      return coil === undefined ? [] : [{ index: i, coil, energised: false }];
    });
    this.timers = this.system.compiled.flatMap((c, i) =>
      c.element.kind === 'switch' && c.element.timer ? [i] : [],
    );
    const heat = new HeatModel(this.system);
    this.heat = heat.empty ? null : heat;
    const converters = new ConverterModel(this.system);
    this.converters = converters.empty ? null : converters;
    this.waveforms = [];
    this.updateWaveforms();
    this.digital =
      netlist.digital && netlist.digital.length > 0
        ? new DigitalEngine(netlist.digital, this.system, options.clock)
        : null;
    this.resolveAfterChanges =
      this.digital !== null ||
      this.waveforms.length > 0 ||
      this.contacts.length > 0 ||
      this.heat !== null ||
      this.converters !== null ||
      this.timers.length > 0;
    this.solveInitial();
    if (this.status.status === 'ok') this.digital?.start(0, this.x);
  }

  /** Output sampling interval in simulated seconds. */
  get sampleInterval(): number {
    return this.sampleEvery;
  }

  /**
   * Changes the output sampling interval from now on (a faster waveform, #62,
   * #63). Samples stay on multiples of the new interval.
   */
  setSampleInterval(interval: number): void {
    if (!(interval > 0) || interval === this.sampleEvery) return;
    const next = this.nextSample * this.sampleEvery;
    this.sampleEvery = interval;
    this.nextSample = Math.ceil(next / interval - 1e-9);
    this.baseMaxStep = Math.min(this.maxStepOption ?? 10 * interval, this.sineMaxStep);
    this.updateWaveforms();
  }

  /**
   * Reads the sources' waveforms from the live elements (a Setting may have
   * changed one mid-Run) and keeps steps short enough for smooth ones.
   */
  private updateWaveforms(): void {
    this.waveforms = this.system.states.flatMap(({ element: e }) =>
      e.kind === 'voltageSource' && e.waveform ? [e.waveform] : [],
    );
    this.maxStep = Math.min(this.baseMaxStep, ...this.waveforms.map(waveformMaxStep));
  }

  /**
   * Serial text and program errors from digital blocks since the last take
   * (#101), and how many characters of serial text were dropped.
   */
  takeMessages(): { messages: DigitalMessage[]; dropped: number } {
    return this.digital?.takeMessages() ?? { messages: [], dropped: 0 };
  }

  /** The digital event log (inputs, outputs, power, Stimuli), oldest first. */
  get digitalEvents(): readonly DigitalEvent[] {
    return this.digital?.events ?? [];
  }

  /** Digital block state by Component id, now. */
  digitalState(): Readonly<Record<string, DigitalState>> | undefined {
    return this.snapshot(this.timeNow);
  }

  /** One digital block's report now (e.g. a servo's `angle`), by block id. */
  blockReport(blockId: string): DigitalState | undefined {
    return this.digital?.report(blockId, this.timeNow);
  }

  /**
   * Sets a Stimulus that digital blocks read only when they measure, with no
   * breakpoint (#209): the Arena's ultrasonic distance, every physics step.
   * See `DigitalEngine.sense`.
   */
  sense(component: string, stimulus: string, value: StimulusValue): void {
    this.digital?.sense(component, stimulus, value);
  }

  /**
   * Digital block state, plus each relay's `energised` (#76), each heated
   * Component's temperature and thermostat's contacts, each time switch's
   * `closed` and each converter's `running` (ADR-0069), by Component id.
   */
  private snapshot(time: number): Readonly<Record<string, DigitalState>> | undefined {
    const digital = this.digital?.snapshot(time);
    if (this.contacts.length === 0 && !this.heat && !this.converters && this.timers.length === 0)
      return digital;
    const out: Record<string, DigitalState> = { ...digital };
    const merge = (extra: Readonly<Record<string, DigitalState>>) => {
      for (const [component, state] of Object.entries(extra))
        out[component] = { ...out[component], ...state };
    };
    if (this.heat) merge(this.heat.report());
    if (this.converters) merge(this.converters.report());
    for (const i of this.timers) {
      const component = this.system.compiled[i]!.element.component;
      if (component !== undefined)
        out[component] = { ...out[component], closed: this.system.states[i]!.closed };
    }
    for (const contact of this.contacts) {
      const component = this.system.compiled[contact.index]!.element.component;
      if (component === undefined) continue;
      out[component] = { ...out[component], energised: contact.energised };
    }
    return out;
  }

  /** Simulated time of the latest accepted point. */
  get time(): number {
    return this.timeNow;
  }

  get result(): TransientStatus {
    return this.status;
  }

  /** Values at the latest accepted point. */
  values(): SolutionValues {
    return readSolution(this.system, this.x);
  }

  /**
   * The current through an element with a branch (a voltage source, capacitor
   * or inductor) at the latest accepted point, from nodes[0] to nodes[1].
   */
  branchCurrent(elementId: string): number {
    const index = this.system.byId.get(elementId);
    const branch = index === undefined ? -1 : this.system.compiled[index]!.branch;
    return branch >= 0 ? this.x[branch]! : 0;
  }

  /**
   * Moves a voltage source from its value now to `to` over the next `span`
   * seconds, in a straight line (ADR-0066). No breakpoint: the value is
   * continuous, so integration carries on.
   */
  rampVoltage(elementId: string, to: number, span: number): void {
    const index = this.system.byId.get(elementId);
    const state = index === undefined ? undefined : this.system.states[index];
    if (!state || state.element.kind !== 'voltageSource') return;
    const from = state.ramp ? rampValue(state.ramp, this.timeNow) : state.element.voltage;
    state.ramp = { from, to, start: this.timeNow, end: this.timeNow + span };
  }

  /** Applies `change` at `time` (now or later); a step will land exactly on it. */
  schedule(time: number, change: CircuitChange): void {
    const at = Math.max(time, this.timeNow);
    if (at === this.timeNow) {
      this.applyNow([change]);
      return;
    }
    let entry = this.breakpoints.find((b) => b.time === at);
    if (!entry) {
      entry = { time: at, changes: [] };
      this.breakpoints.push(entry);
      this.breakpoints.sort((a, b) => a.time - b.time);
    }
    entry.changes.push(change);
  }

  /** Makes a step land exactly on `time` without changing anything there. */
  landOn(time: number): void {
    if (time <= this.timeNow || this.breakpoints.some((b) => b.time === time)) return;
    this.breakpoints.push({ time, changes: [] });
    this.breakpoints.sort((a, b) => a.time - b.time);
  }

  /** Applies a change at the current time, as a breakpoint. */
  apply(change: CircuitChange): void {
    this.applyNow([change]);
  }

  /**
   * Takes one accepted internal step (retrying smaller steps as needed).
   * Returns false if the simulation has failed.
   */
  step(): boolean {
    if (this.status.status !== 'ok') return false;
    const { system } = this;
    const deadline = this.newton.now() + this.newton.timeBudgetMs;
    let h = Math.min(this.proposedStep, this.maxStep, this.converters?.stepLimit() ?? Infinity);

    for (;;) {
      const method: StepInfo['method'] = this.history.length >= 2 ? 'trapezoidal' : 'backwardEuler';
      const { time: landing, edge } = this.nextLanding();
      let landsOn = false;
      if (landing < Infinity && this.timeNow + h >= landing - 1e-15 * Math.max(1, landing)) {
        h = landing - this.timeNow;
        landsOn = true;
      }
      if (landsOn && h <= LANDING_SNAP) {
        // A landing a whisker away: a paced Run's target a rounding error past the last
        // one, or two events a femtosecond apart. Nothing changes in that time, and a step
        // that short makes capacitor conductances (C ÷ step) so large that a Node held only
        // by a digital input's leak looks singular. So move the clock there and land.
        this.timeNow = landing;
        this.beforeLanding = Float64Array.from(this.x);
        this.land(landing, this.contactChanges());
        return true;
      }
      const newTime = landsOn ? landing : this.timeNow + h;

      const junctions = saveJunctions(system);
      this.trial.set(this.x);
      // Landing on an edge: the value just before it (land() then applies the edge).
      // Any other step is after the edges it is within tolerance of: a tiny step just
      // past an edge must not see the old level again (a glitch a counter would count).
      system.time = newTime;
      system.side = landsOn && edge ? 'left' : 'right';
      const outcome = newtonSolve(
        system,
        this.trial,
        { type: 'companion', method, step: h },
        this.newton,
        deadline,
      );
      const companion: CapacitorMode = { type: 'companion', method, step: h };
      if (outcome.status === 'singular' && system.structurallySingular(companion)) {
        this.status = singularResult(system, true) as TransientStatus;
        return false;
      }
      if (outcome.status !== 'converged') {
        restoreJunctions(system, junctions);
        h /= 8;
        if (h < this.minStep || this.newton.now() > deadline) {
          this.status = {
            status: 'couldNotSolve',
            components: nonlinearComponents(system.netlist),
          };
          return false;
        }
        continue;
      }

      const ratio = this.truncationRatio(newTime, method);
      if (ratio > 1 && h > this.minStep * 2) {
        restoreJunctions(system, junctions);
        const order = method === 'trapezoidal' ? 2 : 1;
        h = Math.max(h * Math.max(0.125, 0.9 * ratio ** (-1 / (order + 1))), this.minStep);
        continue;
      }

      // A digital input or relay coil crossing inside the step: end the step just after it.
      const crossing = earliest(
        this.digital?.crossing(this.timeNow, this.x, newTime, this.trial) ?? null,
        this.contactCrossing(this.timeNow, this.x, newTime, this.trial),
      );
      if (crossing !== null && newTime - crossing > CROSSING_TOLERANCE && h > this.minStep * 4) {
        system.states.forEach((s, i) => (s.junctionVoltage = junctions[i]!));
        h = Math.max(crossing - this.timeNow + CROSSING_TOLERANCE / 2, this.minStep * 2);
        continue;
      }

      this.accept(newTime, h, method);
      const contactChanges = this.contactChanges();
      if (landsOn) {
        // Samples up to this instant follow the solution before any change here.
        this.beforeLanding = Float64Array.from(this.x);
        this.land(newTime, contactChanges);
      } else if (contactChanges.length > 0) {
        this.beforeLanding = Float64Array.from(this.x);
        this.applyNow(contactChanges);
      } else {
        const order = method === 'trapezoidal' ? 2 : 1;
        const growth = ratio === 0 ? 2 : Math.min(2, 0.9 * ratio ** (-1 / (order + 1)));
        this.proposedStep = Math.min(h * Math.max(growth, 0.125), this.maxStep);
        this.digital?.accept(this.timeNow, this.x);
      }
      return true;
    }
  }

  /**
   * The next time a step must land on: a breakpoint, a waveform edge or a
   * digital event. `edge` is set when a waveform edge falls on it.
   */
  private nextLanding(): { time: number; edge: boolean } {
    let next = this.breakpoints[0]?.time ?? Infinity;
    if (this.digital) next = Math.min(next, this.digital.nextEventTime());
    for (const i of this.timers) next = Math.min(next, this.nextTimerChange(i));
    let edge = Infinity;
    for (const w of this.waveforms) edge = Math.min(edge, nextWaveformBreak(w, this.timeNow));
    return edge <= next ? { time: edge, edge: true } : { time: next, edge: false };
  }

  /** |coil current| − threshold for a relay contact: ≥ 0 means its contacts should change over. */
  private contactMargin(contact: TransientSimulation['contacts'][number], x: Float64Array): number {
    const switchElement = this.system.compiled[contact.index]!.element;
    if (switchElement.kind !== 'switch' || !switchElement.control) return -1;
    const current = Math.abs(x[this.system.compiled[contact.coil]!.branch]!);
    const { pullIn, dropOut } = switchElement.control;
    return contact.energised ? dropOut - current : current - pullIn;
  }

  /** The earliest time in (t0, t1] at which a relay coil would cross a threshold, or null. */
  private contactCrossing(
    t0: number,
    x0: Float64Array,
    t1: number,
    x1: Float64Array,
  ): number | null {
    let first: number | null = null;
    for (const contact of this.contacts) {
      const f0 = this.contactMargin(contact, x0);
      const f1 = this.contactMargin(contact, x1);
      if (f0 >= 0 || f1 < 0) continue;
      const t = t0 + ((t1 - t0) * -f0) / (f1 - f0);
      first = earliest(first, t);
    }
    return first;
  }

  /** The next time after now that time switch `index` (an element index) opens or closes. */
  private nextTimerChange(index: number): number {
    const element = this.system.states[index]!.element;
    if (element.kind !== 'switch' || !element.timer) return Infinity;
    const day = Math.floor(this.timeNow / DAY_SECONDS) * DAY_SECONDS;
    const margin = 1e-12 * Math.max(1, this.timeNow);
    let next = Infinity;
    for (const offset of [0, DAY_SECONDS])
      for (const at of [element.timer.on, element.timer.off]) {
        const t = day + offset + at;
        if (t > this.timeNow + margin && t < next) next = t;
      }
    return next;
  }

  /**
   * Contacts that change at the accepted point: relay contacts whose coil has
   * crossed a threshold, and (ADR-0069) thermostats past their temperature,
   * time switches at their times and converters starting or stopping. Also
   * sets each converter's input current for the new point.
   */
  private contactChanges(): CircuitChange[] {
    const changes: CircuitChange[] = [];
    if (this.heat) changes.push(...this.heat.changes(), ...this.heat.warmedChanges());
    if (this.converters) changes.push(...this.converters.update(this.timeNow, this.x));
    for (const i of this.timers) {
      const state = this.system.states[i]!;
      const element = state.element;
      if (element.kind !== 'switch' || !element.timer) continue;
      const closed = timerClosed(element.timer, this.timeNow);
      if (closed !== state.closed) changes.push({ type: 'switch', element: element.id, closed });
    }
    for (const contact of this.contacts) {
      if (this.contactMargin(contact, this.x) < 0) continue;
      contact.energised = !contact.energised;
      const element = this.system.compiled[contact.index]!.element;
      if (element.kind !== 'switch' || !element.control) continue;
      changes.push({
        type: 'switch',
        element: element.id,
        closed: contact.energised !== (element.control.normallyClosed === true),
      });
    }
    return changes;
  }

  /** Handles everything due at `time`, which a step has just landed on. */
  private land(time: number, extra: readonly CircuitChange[] = []): void {
    const near = (t: number) => Math.abs(t - time) <= 1e-15 * Math.max(1, time) * 4;
    const changes: CircuitChange[] = [...extra];
    let discontinuity = false;
    while (this.breakpoints.length > 0 && near(this.breakpoints[0]!.time)) {
      const breakpoint = this.breakpoints.shift()!;
      changes.push(...breakpoint.changes);
    }
    // nextWaveformBreak looks strictly after `time` (by more than a tiny fraction of a
    // period), so ask from a little before it: 1e-7 of a period is well past that margin.
    for (const w of this.waveforms) {
      const back = w.frequency > 0 ? 1e-7 / w.frequency : 0;
      if (near(nextWaveformBreak(w, time - back))) discontinuity = true;
    }
    if (this.digital && this.digital.nextEventTime() <= time + 1e-15 * Math.max(1, time) * 4) {
      const elements = this.digital.fire(time, this.x);
      if (elements.length > 0) changes.push({ type: 'replaceElements', elements });
    }
    if (changes.length > 0 || discontinuity) this.applyNow(changes);
    else this.digital?.accept(this.timeNow, this.x);
  }

  /**
   * Steps until simulated time reaches `until` (or `deadline`, a wall-clock
   * time from `options.now`, passes). Reports every sample point crossed.
   * Returns the samples taken.
   */
  advance(
    until: number,
    options: { deadline?: number; onStep?: (info: StepInfo) => void } = {},
  ): Sample[] {
    const samples: Sample[] = [];
    this.collectSamples(this.timeNow, this.x, this.timeNow, this.x, samples);
    while (this.status.status === 'ok' && this.timeNow < until) {
      if (options.deadline !== undefined && this.newton.now() > options.deadline) break;
      // Two landings a rounding error apart are handled as one (see `land`); `until` may be
      // the later of them, so a whisker short of it counts as there rather than taking a step.
      if (until - this.timeNow <= 4e-15 * Math.max(1, until)) {
        this.timeNow = until;
        break;
      }
      const previousTime = this.timeNow;
      const previous = Float64Array.from(this.x);
      this.beforeLanding = null;
      if (!this.step()) break;
      // At an edge or event, interpolate towards the level just before it, not the re-solved one.
      this.collectSamples(
        previousTime,
        previous,
        this.timeNow,
        this.beforeLanding ?? this.x,
        samples,
      );
      options.onStep?.({
        time: this.timeNow,
        step: this.timeNow - previousTime,
        method: this.lastMethod,
      });
    }
    return samples;
  }

  /** The time of the next output sample. */
  get nextSampleTime(): number {
    return this.nextSample * this.sampleEvery;
  }

  private lastMethod: StepInfo['method'] = 'backwardEuler';

  private solveInitial(): void {
    this.system.time = 0;
    this.system.side = 'right';
    const outcome = solveOperatingPoint(this.system, this.x, { type: 'initial' }, this.newton);
    if (outcome.status === 'singular') {
      this.status = singularResult(this.system, true) as TransientStatus;
      return;
    }
    if (outcome.status === 'failed') {
      this.status = {
        status: 'couldNotSolve',
        components: nonlinearComponents(this.system.netlist),
      };
      return;
    }
    this.updateCapacitorStates();
    this.history.length = 0;
    this.pushHistory(0);
    // A coil carrying current from the start (an initial current) energises its contacts at once.
    const changes = this.contactChanges();
    if (changes.length > 0) this.applyNow(changes);
  }

  private applyNow(changes: readonly CircuitChange[]): void {
    const { system } = this;
    for (const change of changes) {
      switch (change.type) {
        case 'switch': {
          const index = system.byId.get(change.element);
          if (index !== undefined) system.states[index]!.closed = change.closed;
          break;
        }
        case 'stimulus':
          system.states.forEach((state) => {
            const element = state.element;
            if (element.component !== change.component) return;
            if (element.kind === 'switch' && element.stimulus === change.stimulus) {
              state.closed = switchPosition(element, state.closed, change.value);
            } else if (
              element.kind === 'resistor' &&
              element.response?.stimulus === change.stimulus &&
              typeof change.value === 'number'
            ) {
              state.element = {
                ...element,
                resistance: responseResistance(element.response.curve, change.value),
              };
            } else if (
              element.kind === 'currentSource' &&
              element.scaleBy?.stimulus === change.stimulus &&
              typeof change.value === 'number'
            ) {
              state.element = {
                ...element,
                current: (element.scaleBy.full * change.value) / element.scaleBy.reference,
              };
            }
          });
          if (!change.fromHeat)
            this.heat?.stimulus(change.component, change.stimulus, change.value);
          this.digital?.stimulus(change.component, change.stimulus, change.value, this.timeNow);
          break;
        case 'blockParams':
          for (const block of change.blocks)
            this.digital?.setParams(block.id, block.params, this.timeNow);
          break;
        case 'replaceElements':
          for (const element of change.elements) {
            const index = system.byId.get(element.id);
            if (index === undefined) continue;
            const state = system.states[index]!;
            if (state.element.kind !== element.kind) continue;
            state.element = element;
            // A Stimulus, a relay coil, a thermostat or a timer decides those switches, not the new element.
            if (
              element.kind === 'switch' &&
              element.stimulus === undefined &&
              !element.control &&
              !element.thermostat &&
              !element.timer
            )
              state.closed = element.closed;
          }
          this.updateWaveforms();
          break;
        case 'damage': {
          const index = system.byId.get(change.element);
          if (index !== undefined) system.states[index]!.damage = change.mode;
          break;
        }
        case 'damagePin':
          this.digital?.damagePin(change.block, change.pin);
          break;
        case 'serialInput':
          this.digital?.serialInput(change.component, change.text, this.timeNow);
          break;
      }
    }
    // A breakpoint: restart integration with backward Euler and a small step.
    this.history.length = 0;
    this.proposedStep = this.initialStep;
    if (this.resolveAfterChanges && this.status.status === 'ok') this.resolveNow();
    this.pushHistory(this.timeNow);
    this.digital?.accept(this.timeNow, this.x);
  }

  /**
   * Re-solves the circuit at the current instant after a discontinuity, with
   * capacitor voltages held, so Node voltages (and digital inputs) reflect the
   * change at once. Keeps the old solution if this fails.
   */
  private resolveNow(): void {
    const saved = Float64Array.from(this.x);
    this.system.time = this.timeNow;
    this.system.side = 'right';
    const outcome = solveOperatingPoint(this.system, this.x, { type: 'initial' }, this.newton);
    if (outcome.status !== 'converged') {
      this.x.set(saved);
      return;
    }
    // Capacitor voltages are unchanged; their currents now follow the new circuit.
    for (const i of this.capacitors) {
      this.system.states[i]!.capCurrent = this.x[this.system.compiled[i]!.branch]!;
    }
    // Inductor currents are unchanged; their voltages now follow the new circuit (an inductive kick).
    for (const i of this.inductors) {
      const c = this.system.compiled[i]!;
      this.system.states[i]!.indVoltage =
        (c.a >= 0 ? this.x[c.a]! : 0) - (c.b >= 0 ? this.x[c.b]! : 0);
    }
  }

  private accept(time: number, step: number, method: StepInfo['method']): void {
    [this.x, this.trial] = [this.trial, this.x];
    // The previous point is now in `trial`.
    this.heat?.advance(this.timeNow, this.trial, time, this.x);
    this.timeNow = time;
    this.lastMethod = method;
    this.updateCapacitorStates();
    this.pushHistory(time);
    if (this.recordSteps) this.steps.push({ time, step, method });
  }

  private updateCapacitorStates(): void {
    const { system, x } = this;
    for (const i of this.capacitors) {
      const c = system.compiled[i]!;
      const state = system.states[i]!;
      state.capVoltage = (c.a >= 0 ? x[c.a]! : 0) - (c.b >= 0 ? x[c.b]! : 0);
      state.capCurrent = x[c.branch]!;
      // A varactor's junction (#273): its capacitance follows the voltage across it.
      const element = state.element;
      if (element.kind === 'capacitor' && element.junction) {
        const original = c.element;
        const cjo = original.kind === 'capacitor' ? original.capacitance : element.capacitance;
        const capacitance = junctionCapacitance(cjo, element.junction, state.capVoltage);
        if (capacitance !== element.capacitance) state.element = { ...element, capacitance };
      }
    }
    for (const i of this.inductors) {
      const c = system.compiled[i]!;
      const state = system.states[i]!;
      state.indVoltage = (c.a >= 0 ? x[c.a]! : 0) - (c.b >= 0 ? x[c.b]! : 0);
      state.indCurrent = x[c.branch]!;
    }
  }

  private pushHistory(time: number): void {
    const voltages = new Float64Array(this.capacitors.length);
    this.capacitors.forEach((i, k) => (voltages[k] = this.system.states[i]!.capVoltage));
    const currents = new Float64Array(this.inductors.length);
    const inductorVoltages = new Float64Array(this.inductors.length);
    this.inductors.forEach((i, k) => {
      currents[k] = this.system.states[i]!.indCurrent;
      inductorVoltages[k] = this.system.states[i]!.indVoltage;
    });
    this.history.push({ time, voltages, currents, inductorVoltages });
    if (this.history.length > 3) this.history.shift();
  }

  /**
   * Largest (estimated truncation error ÷ tolerance) over all capacitor
   * voltages and inductor currents for the trial point. 0 when there isn't
   * enough history to estimate it.
   */
  private truncationRatio(time: number, method: StepInfo['method']): number {
    const n = this.history.length;
    if (n < 2 || (this.capacitors.length === 0 && this.inductors.length === 0)) return 0;
    const { system, trial } = this;
    const ts = [...this.history.map((h) => h.time), time];
    const h = time - ts[ts.length - 2]!;
    const ratio = (vs: readonly number[], absTol: number): number => {
      let error: number;
      if (method === 'trapezoidal' && ts.length >= 4) {
        // Trapezoidal LTE = h³/12 · v''' and v''' ≈ 6 · (third divided difference).
        error = (Math.abs(h ** 3 * dividedDifference(ts.slice(-4), vs.slice(-4))) * 6) / 12;
      } else {
        // Backward Euler LTE = h²/2 · v'' and v'' ≈ 2 · (second divided difference).
        error = Math.abs(h ** 2 * dividedDifference(ts.slice(-3), vs.slice(-3)));
      }
      const v = vs[vs.length - 1]!;
      const previous = vs[vs.length - 2]!;
      return error / (this.relTol * Math.max(Math.abs(v), Math.abs(previous)) + absTol);
    };
    let worst = 0;
    this.capacitors.forEach((index, k) => {
      const c = system.compiled[index]!;
      const v = (c.a >= 0 ? trial[c.a]! : 0) - (c.b >= 0 ? trial[c.b]! : 0);
      worst = Math.max(worst, ratio([...this.history.map((p) => p.voltages[k]!), v], this.absTol));
    });
    this.inductors.forEach((index, k) => {
      const c = system.compiled[index]!;
      const i = trial[c.branch]!;
      const v = (c.a >= 0 ? trial[c.a]! : 0) - (c.b >= 0 ? trial[c.b]! : 0);
      worst = Math.max(
        worst,
        ratio([...this.history.map((p) => p.currents[k]!), i], this.absTolCurrent),
        ratio([...this.history.map((p) => p.inductorVoltages[k]!), v], this.absTol),
      );
    });
    return worst;
  }

  private collectSamples(
    t0: number,
    x0: Float64Array,
    t1: number,
    x1: Float64Array,
    out: Sample[],
  ): void {
    const interpolated = new Float64Array(this.system.size);
    for (;;) {
      const time = this.nextSample * this.sampleEvery;
      if (time > t1 + 1e-12 * Math.max(1, t1)) return;
      const span = t1 - t0;
      const f = span > 0 ? Math.min(1, Math.max(0, (time - t0) / span)) : 1;
      for (let i = 0; i < interpolated.length; i += 1)
        interpolated[i] = x0[i]! + (x1[i]! - x0[i]!) * f;
      const digital = this.snapshot(time);
      out.push({ time, ...readSolution(this.system, interpolated), ...(digital && { digital }) });
      this.nextSample += 1;
    }
  }
}

function earliest(a: number | null, b: number | null): number | null {
  if (a === null) return b;
  if (b === null) return a;
  return Math.min(a, b);
}

/** A Stimulus-driven switch's new position (a reed switch has hysteresis). */
function switchPosition(
  element: Extract<ElectricalElement, { kind: 'switch' }>,
  closed: boolean,
  value: StimulusValue,
): boolean {
  // A position switch (#289): closed at its own positions only.
  if (element.closedAt && typeof value === 'number')
    return element.closedAt.includes(Math.round(value));
  if (element.threshold && typeof value === 'number') {
    if (value <= element.threshold.closeAtOrBelow) return true;
    if (value > element.threshold.openAbove) return false;
    return closed;
  }
  return (
    (value === true || (typeof value === 'number' && value !== 0)) !== (element.invert === true)
  );
}

function dividedDifference(ts: readonly number[], vs: readonly number[]): number {
  const values = [...vs];
  for (let level = 1; level < ts.length; level += 1) {
    for (let i = ts.length - 1; i >= level; i -= 1) {
      values[i] = (values[i]! - values[i - 1]!) / (ts[i]! - ts[i - level]!);
    }
  }
  return values[ts.length - 1]!;
}
