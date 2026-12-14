import type {
  DigitalBlockElement,
  ElectricalElement,
  ElectricalNetlist,
  MainsOutput,
  StimulusValue,
} from '../model';
import { ArenaCoupling, arenaNetlist } from './arena/coupling';
import type {
  ArenaRunSpec,
  ArenaWorldFactory,
  CollisionEvent,
  RobotPose,
  RobotPoses,
} from './arena/types';
import type { DigitalMessage } from './digital';
import { FaultMonitor, type Fault } from './faults';
import { MainsMonitor, type CycleValues } from './mains';
import type { SolutionValues } from './results';
import { TransientSimulation, type Sample, type TransientOptions } from './transient';

/**
 * One Run of a Circuit: the transient simulation plus everything that belongs
 * to the Run rather than the Circuit (ADR-0016, ADR-0022): simulated time,
 * Stimuli, damage and Faults. `reset()` throws all of that away. The Circuit
 * itself is never touched; the Run only ever sees its derived netlist.
 */
export interface RunOptions extends TransientOptions {
  /** Called after every internal step (tests use this to slow the solver down). */
  readonly afterStep?: () => void;
  /**
   * Makes this an Arena Run (ADR-0066): the robots drive in this Arena, in a
   * physics world from `createWorld`, coupled to their motors. Absent for a
   * Bench Run, where the wheels spin freely.
   */
  readonly arena?: { readonly spec: ArenaRunSpec; readonly createWorld: ArenaWorldFactory };
}

export interface AdvanceResult {
  readonly samples: readonly Sample[];
  /** Set when the active Faults changed during this advance. */
  readonly faults?: readonly Fault[];
}

export class Run {
  private netlist: ElectricalNetlist;
  private readonly options: RunOptions;
  private sim!: TransientSimulation;
  private monitor!: FaultMonitor;
  /** Household wiring (#192): per-cycle RMS, protective devices, shocks and meters. */
  private mains: MainsMonitor | null = null;
  private failed = false;
  private coupling: ArenaCoupling | null = null;

  constructor(netlist: ElectricalNetlist, options: RunOptions = {}) {
    this.options = options;
    this.netlist = this.prepare(netlist);
    this.start();
  }

  /** True for an Arena Run. */
  get arena(): boolean {
    return this.options.arena !== undefined;
  }

  /** The physics world of an Arena Run (for tests and the sensors' ray casts, #209). */
  get physics(): ArenaCoupling | null {
    return this.coupling;
  }

  /** Contacts between robots and obstacles since the last take (Arena Runs only). */
  takeCollisions(): CollisionEvent[] {
    return this.coupling?.takeCollisions() ?? [];
  }

  /** A Robot chassis' mass Setting changed during an Arena Run. */
  setRobotMass(component: string, mass: number): void {
    this.coupling?.setMass(component, mass);
  }

  /** Frees the physics engine's memory (an Arena Run); the Run can't be used after. */
  dispose(): void {
    this.coupling?.free();
    this.coupling = null;
  }

  private prepare(netlist: ElectricalNetlist): ElectricalNetlist {
    const arena = this.options.arena;
    return arena ? arenaNetlist(netlist, arena.spec.robots) : netlist;
  }

  get time(): number {
    return this.sim.time;
  }

  get sampleInterval(): number {
    return this.sim.sampleInterval;
  }

  get faults(): readonly Fault[] {
    return this.mains ? [...this.monitor.faults, ...this.mains.faults] : this.monitor.faults;
  }

  /** RMS voltage and current and average power over the last mains cycle (#192), or null. */
  get lastCycle(): CycleValues | null {
    return this.mains?.lastCycle ?? null;
  }

  /** Energy an electricity meter has counted so far (kWh, #202). */
  meterKWh(component: string): number {
    return this.mains?.kWh(component) ?? 0;
  }

  /** False once the solver has failed (the failure is reported as a Fault). */
  get ok(): boolean {
    return !this.failed;
  }

  values(): SolutionValues {
    return this.sim.values();
  }

  /** Serial text and program errors since the last take (#101); see `DigitalEngine.takeMessages`. */
  takeMessages(): { messages: DigitalMessage[]; dropped: number } {
    return this.sim.takeMessages();
  }

  isDamaged(component: string): boolean {
    return this.monitor.isDamaged(component) || (this.mains?.isBlown(component) ?? false);
  }

  /** Discards simulated time, damage, Stimuli and Faults; starts again at t = 0. */
  reset(): void {
    this.start();
  }

  /** Replaces the netlist (a new `load`) and starts again at t = 0. */
  load(netlist: ElectricalNetlist): void {
    this.netlist = this.prepare(netlist);
    this.start();
  }

  /** A Setting changed: new values for that Component's elements, live (ADR-0022). */
  setElements(
    changed: readonly ElectricalElement[],
    digital: readonly DigitalBlockElement[] = [],
    outputs: readonly MainsOutput[] = [],
  ): void {
    // An Arena Run's back-EMF sources and open friction resistors stay as they are.
    const elements = this.prepare({ ...this.netlist, elements: changed }).elements;
    const replaced = new Map(elements.map((e) => [e.id, e]));
    this.netlist = {
      ...this.netlist,
      elements: this.netlist.elements.map((e) => replaced.get(e.id) ?? e),
    };
    this.sim.apply({ type: 'replaceElements', elements });
    if (this.mains) {
      // A Setting change must not close a tripped device, and may change the mains frequency.
      for (const change of this.mains.heldOpen()) this.sim.apply(change);
      this.mains.setPeriod(this.netlist);
      // A lamp's new bulb type lights it its own way (#291).
      const byComponent = new Map<string, MainsOutput[]>();
      for (const o of outputs)
        byComponent.set(o.component, [...(byComponent.get(o.component) ?? []), o]);
      for (const [component, list] of byComponent) this.mains.setOutputs(component, list);
    }
    const blocks = digital.flatMap((d) => (d.params ? [{ id: d.id, params: d.params }] : []));
    if (blocks.length > 0) this.sim.apply({ type: 'blockParams', blocks });
  }

  /** Changes the output sample interval from now on (a faster waveform, #63). */
  setSampleInterval(interval: number): void {
    this.sim.setSampleInterval(interval);
  }

  /**
   * A Stimulus changed (e.g. a push button held), live; never saved. In an
   * Arena Run a Robot chassis' sensors set its distance and bump Stimuli
   * (#209), so those from the page are ignored.
   */
  setStimulus(component: string, stimulus: string, value: StimulusValue): void {
    if (this.coupling?.senses(component, stimulus)) return;
    this.sim.apply({ type: 'stimulus', component, stimulus, value });
    for (const change of this.mains?.stimulus(component, stimulus, value) ?? [])
      this.sim.apply(change);
  }

  /** Text typed into the Serial Monitor for a board (#171), arriving at its `Serial` RX now. */
  serialInput(component: string, text: string): void {
    this.sim.apply({ type: 'serialInput', component, text });
  }

  /**
   * Simulates up to `until` (or until `deadline` on the options clock passes).
   * Faults are checked after every internal step.
   */
  advance(until: number, deadline?: number, options: { exact?: boolean } = {}): AdvanceResult {
    if (this.failed) return { samples: [] };
    // Land exactly on `until` so a paced Run never gets ahead of its target.
    if (options.exact) this.sim.landOn(until);
    let changed = false;
    const samples = this.sim.advance(until, {
      deadline,
      onStep: () => {
        this.coupling?.afterStep(this.sim);
        const values = this.sim.values();
        const mains = this.mains?.step(values, this.sim.time);
        if (mains) {
          for (const change of mains.changes) this.sim.apply(change);
          if (mains.faultsChanged) changed = true;
        }
        const check = this.monitor.check(values, this.sim.time, mains?.cycle);
        for (const { elements, mode, pin } of check.damaged) {
          for (const element of elements) this.sim.apply({ type: 'damage', element, mode });
          if (pin) this.sim.apply({ type: 'damagePin', block: pin.block, pin: pin.pin });
        }
        if (check.changed) changed = true;
        this.options.afterStep?.();
      },
    });
    changed = this.checkFailure() || changed;
    const coupling = this.coupling;
    const posed = coupling
      ? samples.map((s) => ({ ...s, robots: this.withHeads(coupling.posesAt(s.time), s) }))
      : samples;
    const reported = this.mains ? this.withMains(posed) : posed;
    return changed ? { samples: reported, faults: this.faults } : { samples: reported };
  }

  /** Adds each robot's head angle (its servo's) to its pose. */
  private withHeads(poses: RobotPoses, sample: Sample): RobotPoses {
    const out: Record<string, RobotPose> = {};
    for (const [id, pose] of Object.entries(poses)) {
      const angle = sample.digital?.[id]?.angle;
      out[id] = typeof angle === 'number' ? { ...pose, headAngle: angle } : pose;
    }
    return out;
  }

  /**
   * Advances by exactly one sample interval (a single Step while paused), from
   * wherever the Pause left simulated time.
   */
  stepOnce(): AdvanceResult {
    const target = this.sim.time + this.sim.sampleInterval;
    this.sim.landOn(target);
    return this.advance(target);
  }

  /** Adds what household Components show (a meter's kWh, a lamp's power) and the cycle's RMS values. */
  private withMains(samples: readonly Sample[]): Sample[] {
    const report = this.mains!.report();
    const rms = this.mains!.lastCycle;
    return samples.map((sample) => {
      const digital: Record<string, Readonly<Record<string, number | boolean>>> = {
        ...sample.digital,
      };
      for (const [component, state] of Object.entries(report))
        digital[component] = { ...digital[component], ...state };
      return { ...sample, digital, ...(rms && { rms }) };
    });
  }

  private start(): void {
    this.failed = false;
    this.sim = new TransientSimulation(this.netlist, this.options);
    this.monitor = new FaultMonitor(this.netlist);
    this.coupling?.free();
    this.coupling = null;
    const arena = this.options.arena;
    if (arena) {
      this.coupling = new ArenaCoupling(
        arena.createWorld(arena.spec),
        arena.spec.robots,
        arena.spec,
      );
      if (this.sim.result.status === 'ok') this.coupling.start(this.sim);
    }
    this.mains = this.netlist.mains ? new MainsMonitor(this.netlist) : null;
    // Faults are checked from the first step (t ≈ 10 µs at the default 1 ms sampling).
    this.checkFailure();
  }

  private checkFailure(): boolean {
    const result = this.sim.result;
    if (result.status === 'ok' || this.failed) return false;
    this.failed = true;
    this.monitor.solverFailure(
      result.status,
      result.components,
      this.sim.time,
      result.status === 'singular' ? result.floatingNodes : undefined,
    );
    return true;
  }
}
