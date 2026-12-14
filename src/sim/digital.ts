import type { DigitalBlockElement, ElectricalElement, StimulusValue } from '../model';
import { DIGITAL_FLOAT_RESISTANCE, stimulusText } from '../model';
import { BusHub } from './bus';
import type { MnaSystem } from './mna';
import type { RunClock } from './run-clock';
import { createLogic, type LogicContext, type LogicMessage, type LogicModel } from './logic';

/**
 * The event-driven side of the mixed-signal solver (ADR-0014).
 *
 * Each digital block reads its inputs through comparators on Node voltages,
 * with hysteresis, and drives its outputs as ordinary elements: a push-pull
 * output is a resistor plus a current source (its Norton form), an open-drain
 * output a switch. A logic model reacts to input changes, Stimuli and its own
 * timers by scheduling output changes after its propagation delay. Each
 * output change is a forced analog time step.
 *
 * The transient solver asks `crossing()` where in a trial step a comparator
 * would change, and shortens the step to land just after it, so input edges
 * are timed to within `CROSSING_TOLERANCE`. Events run in (time, sequence)
 * order, so the same Circuit gives the same event log every time (ADR-0003).
 */

/** How exactly an input crossing is located in time (s). */
export const CROSSING_TOLERANCE = 5e-8;
/** A logic input is high above 50% + 10% of the supply and low below 50% − 10%. */
export const INPUT_THRESHOLD = 0.5;
export const INPUT_HYSTERESIS = 0.1;
/** Comparators between two Nodes (the 555's) have a small fixed hysteresis (V). */
export const COMPARATOR_HYSTERESIS = 1e-3;
/** A block is powered above 2 V between its supply Pins and unpowered again below 1.5 V. */
export const POWER_ON_VOLTS = 2;
export const POWER_OFF_VOLTS = 1.5;
/** High outputs follow the supply when it drifts by more than this fraction. */
const SUPPLY_REFRESH = 0.02;
/** Pull-up resistance when a block doesn't give one (Ω). */
const PULLUP_RESISTANCE = 35_000;
/** Events kept in the log (oldest dropped first). */
const EVENT_LOG_LIMIT = 10_000;

/**
 * How an output is driven: to the supply, to ground, not at all, or weakly up
 * to the supply through the block's pull-up resistance (a microcontroller's
 * INPUT_PULLUP, #99).
 */
export type OutputLevel = 'high' | 'low' | 'float' | 'pullup' | DacLevel;

/**
 * A DAC output (#279): driven to this fraction of the supply through the
 * block's output resistance, a steady voltage rather than PWM.
 */
export type DacLevel = `dac:${number}`;

/** The fraction of the supply a DAC level drives to, or null for any other level. */
export function dacFraction(level: OutputLevel): number | null {
  return level.startsWith('dac:') ? Math.max(0, Math.min(1, Number(level.slice(4)))) : null;
}

/**
 * What a block sends to the page: a program's `Serial.print` output (#101)
 * and errors, a screen's frame (#173) and a network request (#179), each
 * with its Component and time.
 */
export type DigitalMessage = LogicMessage & {
  readonly time: number;
  /** The Component, as in snapshots. */
  readonly component: string;
};

/**
 * Most characters of serial text kept between two takes (#101). When a program
 * prints faster than the page collects it, the oldest text is dropped, so
 * memory never grows without limit; `takeMessages` reports how much.
 */
export const SERIAL_BUFFER_LIMIT = 16_384;

/** One entry in the event log: an input, output, power or Stimulus change. */
export interface DigitalEvent {
  readonly time: number;
  /** The digital block, `<componentId>/<primitiveId>`. */
  readonly block: string;
  /** e.g. `in:a`, `out:y`, `power`, `stimulus:distance`. */
  readonly signal: string;
  readonly value: boolean | number | string;
}

/** What a block reports with each sample, e.g. a servo's arm angle. */
export type DigitalState = Readonly<Record<string, boolean | number>>;

interface Comparator {
  readonly name: string;
  readonly plus: number;
  readonly against: number | null;
  readonly inverted: boolean;
  state: boolean;
}

interface BlockRuntime {
  readonly element: DigitalBlockElement;
  readonly vcc: number;
  readonly gnd: number;
  readonly comparators: Comparator[];
  logic: LogicModel;
  /** The block's params, updated in place when a Setting changes during the Run. */
  readonly params: Record<string, number>;
  readonly stimuli: Record<string, StimulusValue>;
  powered: boolean;
  /** Level each output is driven at now. */
  readonly levels: Record<string, OutputLevel>;
  /** Level each output will have once queued events have run. */
  readonly scheduled: Record<string, OutputLevel>;
  /** Supply voltage when the high outputs were last driven. */
  drivenSupply: number;
}

/** Whether `a` leaves the queue before `b`: sooner, or queued first at the same time. */
function earlier(a: QueuedEvent, b: QueuedEvent): boolean {
  return a.time < b.time || (a.time === b.time && a.seq < b.seq);
}

interface QueuedEvent {
  readonly time: number;
  readonly seq: number;
  readonly block: number;
  readonly action:
    | { readonly type: 'drive'; readonly output: string; readonly level: OutputLevel }
    /** #277: a 'resistance' output's ohms or a 'current' output's amps. */
    | { readonly type: 'analog'; readonly output: string; readonly value: number }
    | { readonly type: 'wake'; readonly tag: string }
    | {
        readonly type: 'serial';
        readonly port: string;
        readonly data: string;
        /** The sender also sent these as real edges on its UART TX (#185). */
        readonly edges: boolean;
      };
}

/** How long bytes take on a USB link (s): about one USB frame. */
export const USB_SERIAL_DELAY = 1e-3;
/** The baud rate assumed when a Program never set one. */
const DEFAULT_BAUD = 9600;

/**
 * A block's power-on and power-off voltages: the defaults, unless its params
 * set them (a speaker hears much smaller signals than a buzzer needs).
 */
const powerOn = (block: BlockRuntime) => block.params.powerOn ?? POWER_ON_VOLTS;
const powerOff = (block: BlockRuntime) => block.params.powerOff ?? POWER_OFF_VOLTS;

const at = (x: Float64Array, index: number) => (index >= 0 ? x[index]! : 0);

/** The largest resistor an LED data line passes through (Ω): guides use 300–500 Ω. */
const SERIES_DATA_RESISTANCE = 1000;

export class DigitalEngine {
  readonly #system: MnaSystem;
  readonly #blocks: BlockRuntime[];
  /** A binary min-heap by (time, seq): a board in a tight loop keeps thousands of events waiting. */
  #queue: QueuedEvent[] = [];
  #seq = 0;
  readonly events: DigitalEvent[] = [];
  #messages: DigitalMessage[] = [];
  #serialChars = 0;
  #droppedChars = 0;
  /** The latest accepted solution, for analog reads (`LogicContext.voltage`). */
  #x: Float64Array | null = null;
  /** The Run's buses and pretend network (ADR-0063, ADR-0064). */
  readonly bus: BusHub;
  /** The Nets joined to a Net by a small series resistor (see `BusEnvironment.seriesNets`). */
  readonly #series: (net: string) => readonly string[];

  constructor(blocks: readonly DigitalBlockElement[], system: MnaSystem, clock?: RunClock) {
    this.#system = system;
    const index = (node: string) => system.nodeIndex.get(node) ?? -1;
    let series: Map<string, string[]> | null = null;
    this.bus = new BusHub({
      ...(clock && { clock }),
      voltage: (node) => (this.#x ? at(this.#x, index(node)) : 0),
      // By its supply now, not by whether its power-on has been handled yet: a board's
      // setup() runs at the instant power arrives, when a device may not have had its turn.
      powered: (id) => {
        const block = this.#blocks.find((b) => b.element.id === id);
        if (!block || !this.#x) return false;
        const supply = at(this.#x, block.vcc) - at(this.#x, block.gnd);
        return block.powered || supply >= powerOn(block);
      },
      seriesNets: (net) => this.#series(net),
      outputNet: (id, output) => {
        const out = this.#blocks.find((b) => b.element.id === id)?.element.outputs[output];
        if (out === undefined) return undefined;
        // #279 (ADR-0115): a resistance output is its resistor; a current output its source.
        const element =
          out.type === 'openDrain'
            ? out.switch
            : out.type === 'current'
              ? out.source
              : out.resistor;
        return system.netlist.elements.find((e) => e.id === element)?.nodes[0];
      },
      // #270: an RS-485 or CAN bus's terminators, straight across its two lines.
      resistanceBetween: (a, b) => {
        let conductance = 0;
        for (const e of system.netlist.elements) {
          if (e.kind !== 'resistor' || !(e.resistance > 0)) continue;
          const [x, y] = e.nodes;
          if ((x === a && y === b) || (x === b && y === a)) conductance += 1 / e.resistance;
        }
        return conductance > 0 ? 1 / conductance : Infinity;
      },
      wake: (id, time, tag) => {
        const i = this.#blocks.findIndex((b) => b.element.id === id);
        if (i < 0) return;
        this.#enqueue({ time, seq: this.#seq++, block: i, action: { type: 'wake', tag } });
      },
    });
    this.#series = (net) => {
      if (series === null) {
        series = new Map();
        for (const e of system.netlist.elements) {
          if (e.kind !== 'resistor' || e.resistance > SERIES_DATA_RESISTANCE) continue;
          const [a, b] = e.nodes;
          if (a === undefined || b === undefined || a === b) continue;
          series.set(a, [...(series.get(a) ?? []), b]);
          series.set(b, [...(series.get(b) ?? []), a]);
        }
      }
      return series.get(net) ?? [];
    };
    // Boards run last at each instant: a board's setup() starts the moment power arrives,
    // and the screens and sensors it talks to must have powered up by then (ADR-0063).
    const last = (b: DigitalBlockElement) => (b.logic === 'microcontroller' ? 1 : 0);
    this.#blocks = [...blocks]
      .sort((a, b) => last(a) - last(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      .map((element) => ({
        element,
        vcc: index(element.vcc),
        gnd: index(element.gnd),
        comparators: Object.entries(element.inputs).map(([name, input]) => ({
          name,
          plus: index(input.node),
          against: input.against === undefined ? null : index(input.against),
          inverted: input.inverted ?? false,
          state: false,
        })),
        params: { ...element.params },
        logic: undefined as unknown as LogicModel,
        stimuli: { ...element.stimuli },
        powered: false,
        levels: Object.fromEntries(
          Object.keys(element.outputs).map((o) => [o, 'float' as OutputLevel]),
        ),
        scheduled: Object.fromEntries(
          Object.keys(element.outputs).map((o) => [o, 'float' as OutputLevel]),
        ),
        drivenSupply: 0,
      }));
    // Models keep this object: a live Setting change is seen at once.
    for (const block of this.#blocks)
      block.logic = createLogic(block.element.logic, block.params, block.element, {
        bus: this.bus,
      });
  }

  /** A Setting changed during the Run: the block's params, read live by its logic. */
  setParams(blockId: string, params: Readonly<Record<string, number>>, time: number): void {
    this.#blocks.forEach((block, i) => {
      if (block.element.id !== blockId) return;
      Object.assign(block.params, params);
      this.#log(time, block, 'params', true);
      if (block.powered) {
        const inputs = Object.fromEntries(block.comparators.map((c) => [c.name, c.state]));
        this.#run(i, time, { type: 'params' }, inputs);
      }
    });
  }

  get empty(): boolean {
    return this.#blocks.length === 0;
  }

  /** Reads every input at the start of the Run and lets powered blocks drive their outputs. */
  start(time: number, x: Float64Array): void {
    this.#x = x;
    for (let i = 0; i < this.#blocks.length; i += 1) {
      const block = this.#blocks[i]!;
      for (const c of block.comparators) c.state = this.#level(block, c, x) > 0;
    }
    this.accept(time, x);
  }

  /**
   * The earliest time in (t0, t1] at which an input or supply comparator would
   * change, by linear interpolation between the two solutions, or null.
   */
  crossing(t0: number, x0: Float64Array, t1: number, x1: Float64Array): number | null {
    let earliest: number | null = null;
    const consider = (f0: number, f1: number) => {
      // f crosses zero going the way that would flip the comparator.
      if (f0 > 0 || f1 <= 0) return;
      const t = t0 + ((t1 - t0) * -f0) / (f1 - f0);
      if (earliest === null || t < earliest) earliest = t;
    };
    for (const block of this.#blocks) {
      const s0 = this.#supply(block, x0);
      const s1 = this.#supply(block, x1);
      consider(
        block.powered ? powerOff(block) - s0 : s0 - powerOn(block),
        block.powered ? powerOff(block) - s1 : s1 - powerOn(block),
      );
      if (!block.powered) continue;
      for (const c of block.comparators) {
        const f0 = this.#margin(block, c, x0);
        const f1 = this.#margin(block, c, x1);
        consider(f0, f1);
      }
    }
    return earliest;
  }

  /** Updates power and inputs from an accepted solution and runs the logic for any change. */
  accept(time: number, x: Float64Array): void {
    this.#x = x;
    for (let i = 0; i < this.#blocks.length; i += 1) {
      const block = this.#blocks[i]!;
      const supply = this.#supply(block, x);
      const wasPowered = block.powered;
      if (!block.powered && supply >= powerOn(block)) block.powered = true;
      else if (block.powered && supply <= powerOff(block)) block.powered = false;
      if (block.powered !== wasPowered) {
        this.#log(time, block, 'power', block.powered);
        if (!block.powered) {
          for (const output of Object.keys(block.levels))
            this.#schedule(time, i, output, 'float', 0);
          block.logic.powerOff?.(time);
          continue;
        }
        for (const c of block.comparators) c.state = this.#level(block, c, x) > 0;
        this.#run(
          i,
          time,
          { type: 'power' },
          Object.fromEntries(block.comparators.map((c) => [c.name, c.state])),
        );
        block.drivenSupply = supply;
        continue;
      }
      if (!block.powered) continue;

      const previous: Record<string, boolean> = {};
      let changed = false;
      for (const c of block.comparators) {
        previous[c.name] = c.state;
        if (this.#margin(block, c, x) >= 0) {
          c.state = !c.state;
          changed = true;
          this.#log(time, block, `in:${c.name}`, c.state);
        }
      }
      if (changed) this.#run(i, time, { type: 'inputs' }, previous);

      // Keep high outputs at the supply as it drifts (e.g. a Setting change).
      if (Math.abs(supply - block.drivenSupply) > SUPPLY_REFRESH * Math.max(supply, 1)) {
        block.drivenSupply = supply;
        for (const [output, level] of Object.entries(block.levels))
          if (level === 'high' || level === 'pullup' || dacFraction(level) !== null)
            this.#schedule(time, i, output, level, 0, true);
      }
    }
  }

  /** A Stimulus changed during the Run, e.g. a magnet moved near a Hall sensor. */
  stimulus(component: string, name: string, value: StimulusValue, time: number): void {
    this.#blocks.forEach((block, i) => {
      if (block.element.component !== component) return;
      block.stimuli[name] = value;
      this.#log(time, block, `stimulus:${name}`, stimulusText(value));
      if (block.powered) {
        const inputs = Object.fromEntries(block.comparators.map((c) => [c.name, c.state]));
        this.#run(i, time, { type: 'stimulus', name }, inputs);
      }
    });
  }

  /**
   * A Stimulus that a block only reads when it measures, set from the Arena's
   * physics every step (#209): the ultrasonic sensor's distance. Unlike
   * `stimulus` it is not logged and wakes nothing, so a value that changes
   * every millisecond costs nothing until the block next looks at it.
   */
  sense(component: string, name: string, value: StimulusValue): void {
    for (const block of this.#blocks)
      if (block.element.component === component) block.stimuli[name] = value;
  }

  /** One block's report now (e.g. a servo's angle), by block id. */
  report(blockId: string, time: number): DigitalState | undefined {
    return this.#blocks.find((b) => b.element.id === blockId)?.logic.report?.(time);
  }

  /** A board's I/O Pin was damaged (#164): its block reads it as unknown from now on. */
  damagePin(blockId: string, pin: string): void {
    for (const block of this.#blocks) if (block.element.id === blockId) block.logic.damage?.(pin);
  }

  /** Text typed into the Serial Monitor for a board (#171); see `serialInput` on the block. */
  serialInput(component: string, text: string, time: number): void {
    this.#blocks.forEach((block, i) => {
      if (block.element.component !== component || !block.logic.serialInput) return;
      block.logic.serialInput(text, time);
      if (block.powered) {
        const inputs = Object.fromEntries(block.comparators.map((c) => [c.name, c.state]));
        this.#run(i, time, { type: 'wake', tag: 'serial' }, inputs);
      }
    });
  }

  /** Time of the next queued event, or Infinity. */
  nextEventTime(): number {
    return this.#queue[0]?.time ?? Infinity;
  }

  /**
   * Runs every event due at or before `time` and returns the element changes
   * to apply there.
   */
  fire(time: number, x: Float64Array): ElectricalElement[] {
    this.#x = x;
    const changes = new Map<string, ElectricalElement>();
    const due = time + 1e-15 * Math.max(1, time);
    while (this.#queue.length > 0 && this.#queue[0]!.time <= due) {
      const event = this.#dequeue();
      const block = this.#blocks[event.block]!;
      if (event.action.type === 'serial') {
        if (!block.powered || !block.logic.serialReceive) continue;
        this.#log(time, block, `serial:${event.action.port}`, event.action.data);
        block.logic.serialReceive(event.action.port, event.action.data, time, event.action.edges);
        const inputs = Object.fromEntries(block.comparators.map((c) => [c.name, c.state]));
        this.#run(event.block, time, { type: 'wake', tag: 'serial' }, inputs);
        continue;
      }
      if (event.action.type === 'wake') {
        if (block.powered) {
          const inputs = Object.fromEntries(block.comparators.map((c) => [c.name, c.state]));
          this.#run(event.block, time, { type: 'wake', tag: event.action.tag }, inputs);
        }
        continue;
      }
      if (event.action.type === 'analog') {
        const { output, value } = event.action;
        this.#log(time, block, `out:${output}`, value);
        const element = this.#analogElement(block, output, value);
        if (element) changes.set(element.id, element);
        continue;
      }
      const { output, level } = event.action;
      block.levels[output] = level;
      this.#log(time, block, `out:${output}`, level);
      for (const element of this.#elementsFor(block, output, level, x))
        changes.set(element.id, element);
    }
    return [...changes.values()];
  }

  /** Each block's reported state at `time`, keyed by Component id then block. */
  snapshot(time: number): Readonly<Record<string, DigitalState>> {
    const out: Record<string, Record<string, boolean | number>> = {};
    for (const block of this.#blocks) {
      const component = block.element.component ?? block.element.id;
      const entry = (out[component] ??= {});
      const report = block.logic.report?.(time);
      if (report) Object.assign(entry, report);
      entry.powered = entry.powered === true || block.powered;
    }
    return out;
  }

  /**
   * Serial text and errors since the last take, oldest first, and how many
   * characters of serial text were dropped because the buffer was full.
   */
  takeMessages(): { messages: DigitalMessage[]; dropped: number } {
    // Radio messages (#223), for the Network monitor: one message each, by its sender.
    for (const r of this.bus.radio.take())
      this.#messages.push({
        type: 'radio',
        link: r.link,
        from: r.from,
        to: r.to,
        bytes: r.bytes,
        ...(r.lost !== undefined && { lost: r.lost }),
        time: r.time,
        component: r.from,
      });
    const traces = this.bus.takeTraces();
    if (traces.length > 0)
      this.#messages.push({ type: 'busTrace', traces, time: traces.at(-1)!.time, component: '' });
    // #270: RS-485 and CAN frames for the Network monitor, I2S audio for the page's speaker.
    for (const frame of this.bus.takeFrames())
      this.#messages.push({
        type: 'busFrame',
        frame,
        time: frame.time,
        component: frame.component,
      });
    for (const a of this.bus.takeAudio())
      this.#messages.push({
        type: 'audio',
        rate: a.rate,
        samples: a.samples,
        time: a.time,
        component: a.component,
      });
    const out = { messages: this.#messages, dropped: this.#droppedChars };
    this.#messages = [];
    this.#serialChars = 0;
    this.#droppedChars = 0;
    return out;
  }

  /** The current output level of every block output (tests). */
  levels(blockId: string): Readonly<Record<string, OutputLevel>> | undefined {
    return this.#blocks.find((b) => b.element.id === blockId)?.levels;
  }

  // ---- internals ---------------------------------------------------------

  #supply(block: BlockRuntime, x: Float64Array): number {
    return at(x, block.vcc) - at(x, block.gnd);
  }

  /** Signed distance of the comparator's input past its threshold; ≥ 0 means it should flip. */
  #margin(block: BlockRuntime, c: Comparator, x: Float64Array): number {
    const level = this.#level(block, c, x);
    const hysteresis =
      c.against === null
        ? (block.params.inputHysteresis ?? INPUT_HYSTERESIS) * Math.max(this.#supply(block, x), 0)
        : COMPARATOR_HYSTERESIS;
    return c.state ? -level - hysteresis : level - hysteresis;
  }

  /** Input relative to its reference: > 0 means the comparator's 'true' side. */
  #level(block: BlockRuntime, c: Comparator, x: Float64Array): number {
    const ground = at(x, block.gnd);
    const reference =
      c.against === null
        ? ground + (block.params.inputThreshold ?? INPUT_THRESHOLD) * this.#supply(block, x)
        : at(x, c.against);
    const v = at(x, c.plus) - reference;
    return c.inverted ? -v : v;
  }

  #run(
    blockIndex: number,
    time: number,
    cause: Parameters<LogicModel['update']>[1],
    previous: Readonly<Record<string, boolean>>,
  ): void {
    const block = this.#blocks[blockIndex]!;
    const inputs = Object.fromEntries(block.comparators.map((c) => [c.name, c.state]));
    const x = this.#x;
    const ctx: LogicContext = {
      time,
      inputs,
      previous,
      stimuli: block.stimuli,
      params: block.params,
      outputs: block.levels,
      supply: x ? this.#supply(block, x) : 0,
      voltage: (input) => {
        const c = block.comparators.find((comparator) => comparator.name === input);
        return c && x ? at(x, c.plus) - at(x, block.gnd) : 0;
      },
      drive: (output, high, extraDelay = 0) =>
        this.#schedule(time, blockIndex, output, high ? 'high' : 'low', extraDelay),
      set: (output, level, extraDelay = 0) =>
        this.#schedule(time, blockIndex, output, level, extraDelay),
      message: (message) => this.#message(time, block, message),
      release: (output) => this.#schedule(time, blockIndex, output, 'float', 0),
      analog: (output, value, extraDelay = 0) => {
        if (!(output in block.levels)) return;
        this.#enqueue({
          time: time + block.element.propagationDelay + extraDelay,
          seq: this.#seq++,
          block: blockIndex,
          action: { type: 'analog', output, value },
        });
      },
      serialSend: (port, data, baud, when, edges = false) =>
        this.#serialSend(blockIndex, port, data, baud, Math.max(when, time), edges),
      wake: (when, tag) => {
        this.#enqueue({
          time: Math.max(when, time),
          seq: this.#seq++,
          block: blockIndex,
          action: { type: 'wake', tag },
        });
      },
    };
    block.logic.update(ctx, cause);
  }

  #schedule(
    time: number,
    blockIndex: number,
    output: string,
    level: OutputLevel,
    extra: number,
    force = false,
  ): void {
    const block = this.#blocks[blockIndex]!;
    if (!(output in block.levels)) return;
    if (!force && block.scheduled[output] === level) return;
    block.scheduled[output] = level;
    this.#enqueue({
      time: time + block.element.propagationDelay + extra,
      seq: this.#seq++,
      block: blockIndex,
      action: { type: 'drive', output, level },
    });
  }

  /**
   * Bytes leaving a board's serial port (ADR-0063): each other powered board
   * whose port receives on the sender's TX Node gets them after the time they
   * take on the wire. A UART needs a common ground; a USB link carries its own.
   */
  #serialSend(
    from: number,
    port: string,
    data: string,
    baud: number,
    time: number,
    edges: boolean,
  ): void {
    const sender = this.#blocks[from]!;
    for (const link of sender.element.serial ?? []) {
      if (link.port !== port) continue;
      this.#blocks.forEach((other, i) => {
        if (i === from) return;
        for (const r of other.element.serial ?? []) {
          // A module's RX may be behind a series resistor (a DFPlayer's 1 kΩ, #247).
          const joined = r.rx === link.tx || (!link.usb && this.#series(link.tx).includes(r.rx));
          if (!joined || Boolean(r.usb) !== Boolean(link.usb)) continue;
          if (!link.usb && other.gnd !== sender.gnd) continue;
          const delay = link.usb
            ? USB_SERIAL_DELAY
            : (data.length * 10) / (baud > 0 ? baud : DEFAULT_BAUD);
          this.#enqueue({
            time: time + delay,
            seq: this.#seq++,
            block: i,
            action: { type: 'serial', port: r.port, data, edges: edges && !link.usb },
          });
        }
      });
    }
  }

  /**
   * Puts an event in the queue. Events leave in time order, and in the order they
   * were queued at the same time (its seq is always the newest). A heap, not a
   * sorted array: shifting and splicing thousands of waiting events made long runs
   * quadratic.
   */
  #enqueue(event: QueuedEvent): void {
    const queue = this.#queue;
    let i = queue.push(event) - 1;
    while (i > 0) {
      const parent = (i - 1) >>> 1;
      if (!earlier(event, queue[parent]!)) break;
      queue[i] = queue[parent]!;
      i = parent;
    }
    queue[i] = event;
  }

  /** Takes the earliest event off the queue, which must not be empty. */
  #dequeue(): QueuedEvent {
    const queue = this.#queue;
    const first = queue[0]!;
    const last = queue.pop()!;
    if (queue.length === 0) return first;
    let i = 0;
    for (;;) {
      const left = 2 * i + 1;
      if (left >= queue.length) break;
      const right = left + 1;
      const child = right < queue.length && earlier(queue[right]!, queue[left]!) ? right : left;
      if (!earlier(queue[child]!, last)) break;
      queue[i] = queue[child]!;
      i = child;
    }
    queue[i] = last;
    return first;
  }

  #elementsFor(
    block: BlockRuntime,
    output: string,
    level: OutputLevel,
    x: Float64Array,
  ): ElectricalElement[] {
    const target = block.element.outputs[output];
    if (!target) return [];
    const current = (id: string) => {
      const index = this.#system.byId.get(id);
      return index === undefined ? undefined : this.#system.states[index]!.element;
    };
    if (target.type === 'openDrain') {
      const sw = current(target.switch);
      return sw?.kind === 'switch' ? [{ ...sw, closed: level === 'low' }] : [];
    }
    // #277: a resistance keeps its value; a current output stops when the block loses power.
    if (target.type === 'resistance') return [];
    if (target.type === 'current') {
      const s = current(target.source);
      return level === 'float' && s?.kind === 'currentSource' ? [{ ...s, current: 0 }] : [];
    }
    const resistor = current(target.resistor);
    const source = current(target.source);
    if (resistor?.kind !== 'resistor' || source?.kind !== 'currentSource') return [];
    const r =
      level === 'float'
        ? DIGITAL_FLOAT_RESISTANCE
        : level === 'pullup'
          ? (block.element.params?.pullupResistance ?? PULLUP_RESISTANCE)
          : block.element.outputResistance;
    const supply = Math.max(this.#supply(block, x), 0);
    const dac = dacFraction(level);
    const up = level === 'high' || level === 'pullup' || dac !== null;
    if (up) block.drivenSupply = supply;
    return [
      { ...resistor, resistance: r },
      { ...source, current: up ? (supply * (dac ?? 1)) / r : 0 },
    ];
  }

  /** #277: the element a 'resistance' or 'current' output becomes at `value` (Ω or A). */
  #analogElement(
    block: BlockRuntime,
    output: string,
    value: number,
  ): ElectricalElement | undefined {
    const target = block.element.outputs[output];
    if (target?.type !== 'resistance' && target?.type !== 'current') return undefined;
    const id = target.type === 'resistance' ? target.resistor : target.source;
    const index = this.#system.byId.get(id);
    const element = index === undefined ? undefined : this.#system.states[index]!.element;
    if (target.type === 'resistance' && element?.kind === 'resistor')
      return { ...element, resistance: Math.max(1e-3, value) };
    if (target.type === 'current' && element?.kind === 'currentSource')
      return { ...element, current: value };
    return undefined;
  }

  #message(
    time: number,
    block: BlockRuntime,
    message: Parameters<LogicContext['message']>[0],
  ): void {
    const component = block.element.component ?? block.element.id;
    if (message.type === 'screen' || message.type === 'leds') {
      // Only a screen's (or LED chain's) latest frame matters: replace one not yet taken.
      const i = this.#messages.findIndex(
        (m) => m.type === message.type && m.component === component,
      );
      if (i >= 0) this.#messages.splice(i, 1);
    }
    if (message.type !== 'serial') {
      this.#messages.push({ ...message, time: message.time ?? time, component });
      return;
    }
    const when = message.time ?? time;
    const last = this.#messages.at(-1);
    if (last?.type === 'serial' && last.component === component && last.time === when)
      this.#messages[this.#messages.length - 1] = { ...last, text: last.text + message.text };
    else this.#messages.push({ type: 'serial', time: when, component, text: message.text });
    this.#serialChars += message.text.length;
    // Drop the oldest serial text once the buffer is full.
    while (this.#serialChars > SERIAL_BUFFER_LIMIT) {
      const index = this.#messages.findIndex((m) => m.type === 'serial');
      const first = this.#messages[index];
      if (!first || first.type !== 'serial') break;
      const excess = this.#serialChars - SERIAL_BUFFER_LIMIT;
      if (first.text.length <= excess) {
        this.#messages.splice(index, 1);
        this.#serialChars -= first.text.length;
        this.#droppedChars += first.text.length;
      } else {
        this.#messages[index] = { ...first, text: first.text.slice(excess) };
        this.#serialChars -= excess;
        this.#droppedChars += excess;
      }
    }
  }

  #log(time: number, block: BlockRuntime, signal: string, value: DigitalEvent['value']): void {
    this.events.push({ time, block: block.element.id, signal, value });
    if (this.events.length > EVENT_LOG_LIMIT)
      this.events.splice(0, this.events.length - EVENT_LOG_LIMIT);
  }
}
