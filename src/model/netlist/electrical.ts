import type { Circuit, ProgramFile, ProgramSource } from '../circuit';
import { evaluateParam } from '../definitions/params';
import { responseResistance } from '../definitions/physics';
import { pinVoltageLimit } from '../definitions/board-builder';
import { programLanguageOf, programTextOf } from '../definitions/program';
import { programFiles } from '../definitions/program-files';
import type {
  ProgramLanguage,
  BoardProfile,
  ComponentDefinition,
  DefinitionRegistry,
  DigitalBlockPrimitive,
  DigitalLogic,
  HeatDefinition,
  Param,
  Ratings,
  StimulusResponse,
  StimulusValue,
  Terminal,
  ThermostatMode,
  VoltageSourcePrimitive,
} from '../definitions/types';
import { THERMOSTAT_MODES } from '../definitions/types';
import { actualSettings, circuitSeed } from '../tolerance';
import { analyseClocks } from './clocks';
import { deriveNetlist, pinKey, type Netlist } from './deriveNetlist';
import { warmingLinks, type WarmingLink } from './warming';

/**
 * The solver's input: Nodes (named by Net id) and instances of the closed set of
 * primitives with concrete values. Plain JSON, so it is posted to the worker
 * as-is and is also the format of the SPICE reference circuits (#31).
 */
interface ElementBase {
  /** Unique within the netlist; `<componentId>/<primitiveId>` when built from a Circuit. */
  readonly id: string;
  /** The Component this element belongs to, if any. */
  readonly component?: string;
  /** Node names. Direction conventions are per kind. */
  readonly nodes: readonly [string, string];
}

/** Ebers–Moll parameters shared by a BJT element and its primitive. */
export interface BjtParameters {
  readonly polarity: 'npn' | 'pnp';
  readonly saturationCurrent: number;
  readonly forwardBeta: number;
  readonly reverseBeta: number;
}

export interface ResistorElement extends ElementBase {
  readonly kind: 'resistor';
  readonly resistance: number;
  /** The resistance follows this numeric Stimulus during a Run (an LDR, a thermistor). */
  readonly response?: StimulusResponse;
  /** The resistor warms with its power (ADR-0069). */
  readonly heat?: HeatElement;
}

/** The temperature everything starts at, and cools back to (°C, ADR-0069). */
export const ROOM_TEMPERATURE = 20;

/** A warming resistor's thermal model (ADR-0069). */
export interface HeatElement {
  readonly kind: 'element' | 'filament' | 'ntc';
  /**
   * An inrush-limiting thermistor's (#274): its resistance at 25 °C and its
   * beta (K). Its resistance follows its own temperature during a Run.
   */
  readonly ntc?: { readonly r25: number; readonly beta: number };
  /** °C per W: it settles `thermalResistance × P` above the room. */
  readonly thermalResistance: number;
  /** s. */
  readonly timeConstant: number;
  /** °C above the room at its rated power: full glow for a filament. */
  readonly ratedRise: number;
  /**
   * A tungsten filament (#273): its resistance cold (Ω) and hot, at its rated
   * temperature. The solver moves the resistance between them with the
   * temperature during a Run.
   */
  readonly coldResistance?: number;
  readonly hotResistance?: number;
  /**
   * A filament whose resistance follows its temperature (#291): `ratio` of
   * `hot` when cold, all of `hot` at the rated rise.
   */
  readonly cold?: { readonly ratio: number; readonly hot: number };
}

export interface CapacitorElement extends ElementBase {
  readonly kind: 'capacitor';
  readonly capacitance: number;
  /**
   * Voltage (nodes[0] − nodes[1]) at the start of a transient Run. Defaults
   * to 0. 'operatingPoint' starts it at whatever the DC operating point gives
   * (an IC's internal capacitor, which has no meaningful discharged state).
   */
  readonly initialVoltage?: number | 'operatingPoint';
  /**
   * A varactor's junction (#273): `capacitance` is CJO at 0 V, and the solver
   * sets it from the reverse voltage V(nodes[1]) − V(nodes[0]) after each step,
   * CJO / (1 + Vr / potential)^grading (SPICE's junction capacitance, FC = 0.5).
   */
  readonly junction?: { readonly potential: number; readonly grading: number };
}

export interface VoltageSourceElement extends ElementBase {
  readonly kind: 'voltageSource';
  /** V(nodes[0]) − V(nodes[1]) with no load (the value at t = 0 for a waveform). */
  readonly voltage: number;
  readonly seriesResistance?: number;
  /** A sine added to `voltage` in a transient: amplitude (V) and frequency (Hz). Starts at 0°. */
  readonly sine?: { readonly amplitude: number; readonly frequency: number };
  /** A time-varying source (the function generator); replaces `voltage` during a Run. */
  readonly waveform?: Waveform;
}

export const WAVEFORM_SHAPES = ['square', 'sine', 'triangle'] as const;
export type WaveformShape = (typeof WAVEFORM_SHAPES)[number];

/** offset + amplitude × shape(frequency · t). Square edges are forced time steps. */
export interface Waveform {
  readonly shape: WaveformShape;
  /** Hz. */
  readonly frequency: number;
  /** Peak, in volts: the output swings between offset − amplitude and offset + amplitude. */
  readonly amplitude: number;
  readonly offset: number;
  /** Fraction of each period a square wave is high (0–1); 0.5 when unset. */
  readonly duty?: number;
}

export interface CurrentSourceElement extends ElementBase {
  readonly kind: 'currentSource';
  /** Flows from nodes[0], through the source, to nodes[1] (SPICE convention). */
  readonly current: number;
  /** Voltage control: adds `gain × (V(control[0]) − V(control[1]))` amps (a VCCS). */
  readonly control?: readonly [string, string];
  /** Transconductance (A/V) of the voltage control. */
  readonly gain?: number;
  /** The current is `current × x / reference` for the numeric Stimulus `stimulus` (ADR-0069). */
  readonly scaleBy?: {
    readonly stimulus: string;
    readonly reference: number;
    readonly full: number;
  };
  /** The DC side of a converter: the solver sets the current to balance the power (ADR-0069). */
  readonly converter?: {
    /** Element ids of the output voltage source and its enabling switch. */
    readonly output: string;
    readonly enable: string;
    readonly efficiency: number;
    readonly idlePower: number;
    readonly startVoltage: number;
    readonly stopVoltage: number;
    readonly retryAfter: number;
    /** A DC-DC converter's regulated output (#246): see `ConverterDefinition`. */
    readonly setpoint?: number;
    readonly regulates?: 'down' | 'up';
    readonly headroom?: number;
  };
}

export interface DiodeElement extends ElementBase {
  readonly kind: 'diode';
  /** [anode, cathode] */
  readonly saturationCurrent: number;
  readonly emissionCoefficient: number;
  readonly seriesResistance: number;
  /** Reverse breakdown voltage (V); omitted means no breakdown. */
  readonly breakdownVoltage?: number;
  /** Reverse current at the breakdown voltage (A); default 1 mA. */
  readonly breakdownCurrent?: number;
}

export interface BjtElement extends Omit<ElementBase, 'nodes'>, BjtParameters {
  readonly kind: 'bjt';
  /** [collector, base, emitter] */
  readonly nodes: readonly [string, string, string];
}

/** A MOSFET (#163): SPICE Level 1 with W = L. Its body diode, if any, is a separate diode element. */
export interface MosfetElement extends Omit<ElementBase, 'nodes'> {
  readonly kind: 'mosfet';
  /** [drain, gate, source] */
  readonly nodes: readonly [string, string, string];
  readonly polarity: 'nmos' | 'pmos';
  /** |Vto| (V); negative for a depletion device such as a JFET's channel (its pinch-off). */
  readonly thresholdVoltage: number;
  /** KP (A/V²). */
  readonly transconductance: number;
  /** λ (1/V). */
  readonly channelLengthModulation: number;
  /**
   * The channel of a JFET (#271): the same square law with a negative
   * `thresholdVoltage` (the pinch-off), compared with ngspice's JFET (BETA = KP ÷ 2).
   */
  readonly junction?: boolean;
}

export interface SwitchElement extends ElementBase {
  readonly kind: 'switch';
  readonly closed: boolean;
  /** When set, a Stimulus of this name drives the switch during a Run. */
  readonly stimulus?: string;
  /** With a boolean Stimulus: closed while it is false (a two-way switch's other contact). */
  readonly invert?: boolean;
  /** For a numeric Stimulus: closes at or below `closeAtOrBelow`, opens above `openAbove`. */
  readonly threshold?: { readonly closeAtOrBelow: number; readonly openAbove: number };
  /** For a numeric Stimulus: closed while its rounded value is one of these (#289). */
  readonly closedAt?: readonly number[];
  /**
   * A relay contact (#76): follows the current through the inductor element
   * `element` (its coil), energised from |i| ≥ `pullIn` until |i| < `dropOut`.
   * `closed` is the de-energised position.
   */
  readonly control?: {
    readonly element: string;
    readonly pullIn: number;
    readonly dropOut: number;
    readonly normallyClosed?: boolean;
  };
  /**
   * A thermostat's contacts (ADR-0069): they follow the heating element wired
   * in series with them, or `temperature` (the Stimulus, °C) when there is none.
   */
  readonly thermostat?: {
    readonly setTemperature: number;
    readonly differential: number;
    readonly mode: ThermostatMode;
    readonly stimulus?: string;
    readonly temperature: number;
  };
  /** A time switch (ADR-0069): closed from `on` until `off`, seconds after midnight, daily. */
  readonly timer?: { readonly on: number; readonly off: number };
}

/** Seconds in a day: a time switch repeats every day (ADR-0069). */
export const DAY_SECONDS = 86_400;

/** Whether a time switch's contacts are closed at simulated time `time` (s). */
export function timerClosed(
  timer: { readonly on: number; readonly off: number },
  time: number,
): boolean {
  const t = ((time % DAY_SECONDS) + DAY_SECONDS) % DAY_SECONDS;
  return timer.on <= timer.off ? t >= timer.on && t < timer.off : t >= timer.on || t < timer.off;
}

/** Where a thermostat's contacts sit at `temperature` (°C), from `closed`; a cut-out stays open once open. */
export function thermostatClosed(
  thermostat: {
    readonly setTemperature: number;
    readonly differential: number;
    readonly mode: ThermostatMode;
  },
  temperature: number,
  closed: boolean,
): boolean {
  const { setTemperature: set, differential, mode } = thermostat;
  const half = differential / 2;
  switch (mode) {
    case 'heating':
      if (temperature >= set + half) return false;
      if (temperature <= set - half) return true;
      return closed;
    case 'cooling':
      if (temperature >= set + half) return true;
      if (temperature <= set - half) return false;
      return closed;
    case 'cut-out':
      return closed && temperature < set;
  }
}

export interface InductorElement extends ElementBase {
  readonly kind: 'inductor';
  /** Henries. */
  readonly inductance: number;
  /** Current from nodes[0] to nodes[1] at the start of a transient Run (A). Defaults to 0. */
  readonly initialCurrent?: number;
}

/**
 * A behavioural digital block (ADR-0014). Its outputs are ordinary elements in
 * `elements` (a resistor plus a current source for a push-pull output, a
 * switch for an open-drain one) that the solver's digital engine drives; its
 * inputs are read from Node voltages through comparators.
 */
export interface DigitalBlockElement {
  readonly id: string;
  readonly component?: string;
  readonly logic: DigitalLogic;
  readonly vcc: string;
  readonly gnd: string;
  readonly inputs: Readonly<
    Record<
      string,
      { readonly node: string; readonly against?: string; readonly inverted?: boolean }
    >
  >;
  readonly outputs: Readonly<
    Record<
      string,
      | { readonly type: 'pushPull'; readonly resistor: string; readonly source: string }
      | { readonly type: 'openDrain'; readonly switch: string }
      /** #277: a resistor to another Node, or a current source into one, set by the logic. */
      | { readonly type: 'resistance'; readonly resistor: string }
      | { readonly type: 'current'; readonly source: string }
    >
  >;
  readonly propagationDelay: number;
  readonly outputResistance: number;
  readonly params?: Readonly<Record<string, number>>;
  /** The program a microcontroller block runs (#99): its entry file's source text (ADR-0008). */
  readonly program?: string;
  /**
   * Every file of the Program, the entry file first (ADR-0083): only when it
   * has more than one, so a one-file Program's block is as before.
   */
  readonly files?: readonly ProgramFile[];
  /** The Program's language (ADR-0061); absent means C. */
  readonly language?: 'c' | 'python';
  /** The board a microcontroller block belongs to (ADR-0065). */
  readonly board?: BoardProfile;
  /**
   * The board's serial ports (ADR-0063): the Nodes its TX and RX Pins are on.
   * Bytes sent on a port reach another board's port whose RX Node is this TX Node.
   */
  readonly serial?: readonly SerialLinkElement[];
  /** Stimulus values at the start of the Run (e.g. a Hall sensor's magnet distance). */
  readonly stimuli?: Readonly<Record<string, StimulusValue>>;
}

/** One serial port of a board's block: its name and the Nodes of its TX and RX Pins. */
export interface SerialLinkElement {
  readonly port: string;
  readonly tx: string;
  readonly rx: string;
  /** A USB port: it talks only to another USB port, and the cable carries the ground. */
  readonly usb?: boolean;
}

/** A floating (undriven or unpowered) output, and every block terminal's leak to 0 V (Ω). */
export const DIGITAL_FLOAT_RESISTANCE = 1e9;

/** The leak to 0 V of a capacitor's Node held only by semiconductor junctions (Ω); see `addJunctionLeaks`. */
export const JUNCTION_LEAK_RESISTANCE = 1e9;

export type ElectricalElement =
  | ResistorElement
  | CapacitorElement
  | VoltageSourceElement
  | CurrentSourceElement
  | DiodeElement
  | BjtElement
  | MosfetElement
  | SwitchElement
  | InductorElement;

export type ElementKind = ElectricalElement['kind'];

/** A Component's ratings, evaluated for its current Settings. */
export interface ComponentRatingInfo {
  readonly id: string;
  readonly definitionId: string;
  readonly maxCurrent?: number;
  readonly continuousCurrent?: number;
  readonly maxVoltage?: number;
  readonly maxReverseVoltage?: number;
  readonly maxPower?: number;
  /** Element whose current and voltage are rated. */
  readonly ratedElement?: string;
  /** Elements rated one by one instead (display segments, RGB channels). */
  readonly channels?: readonly {
    readonly primitive: string;
    readonly element: string;
    readonly maxCurrent?: number;
    /** Seconds the current is averaged over first (a board's fused 5 V pin). */
    readonly surgeTime?: number;
  }[];
  readonly whenDamaged?: 'open' | 'short';
  /** Rated in RMS over each mains cycle (#192). */
  readonly rms?: boolean;
  /**
   * A board's I/O Pins rated for voltage (#164): above `limit` (V, measured from
   * `reference`) the Pin is damaged, as is its rated channel `primitive`.
   */
  readonly pinVoltages?: readonly PinVoltageRating[];
  /** Supply Pins rated on their own (#243): with Node names in place of Pin ids. */
  readonly supplies?: readonly SupplyRatingInfo[];
}

/** A supply Pin's rating (#243, `SupplyRating`), with the Nodes it is measured between. */
export interface SupplyRatingInfo {
  readonly pin: string;
  readonly node: string;
  readonly reference: string;
  readonly max: number;
  readonly maxReverse?: number;
  readonly nameKey: string;
  /** The supply this one needs on first: its Node (from the same reference). */
  readonly needs?: {
    readonly pin: string;
    readonly node: string;
    readonly min: number;
    readonly above: number;
  };
}

/** One I/O Pin's over-voltage rating (#164). */
export interface PinVoltageRating {
  /** The Pin id. */
  readonly pin: string;
  /** The Pin's Node and the board's ground Node. */
  readonly node: string;
  readonly reference: string;
  /** Highest voltage without damage (V). */
  readonly limit: number;
  /** The board's Logic voltage (V), for the explanation. */
  readonly logicVoltage: number;
  /** The rated channel (the Pin resistor primitive) damaged with it. */
  readonly primitive: string;
  /** The digital block that reads the Pin. */
  readonly block: string;
}

/** A protective device in a Component (#195, #196), with element ids in place of primitive ids. */
export type ProtectionInfo =
  | {
      readonly id: string;
      readonly component: string;
      readonly definitionId: string;
      readonly type: 'fuse' | 'mcb';
      readonly sense: string;
      readonly rating: number;
      readonly opens: readonly string[];
      readonly reset?: string;
      readonly nameKey: string;
    }
  | {
      readonly id: string;
      readonly component: string;
      readonly definitionId: string;
      readonly type: 'rcd';
      readonly sense: readonly [string, string];
      readonly threshold: number;
      readonly opens: readonly string[];
      readonly reset?: string;
      readonly nameKey: string;
    };

/** Household wiring facts the Run watches (#192-#196, #202). */
export interface MainsInfo {
  readonly protections: readonly ProtectionInfo[];
  /** Exposed metal Nodes: a shock if they sit at a dangerous voltage (#196). */
  readonly exposedMetal: readonly {
    readonly component: string;
    readonly definitionId: string;
    readonly node: string;
    /** The element bonding the metal to the earth Pin, which carries any earth fault current. */
    readonly bond?: string;
  }[];
  /** Electricity meters (#202): the series element and the Nodes the voltage is read across. */
  readonly meters: readonly {
    readonly component: string;
    readonly sense: string;
    readonly nodes: readonly [string, string];
  }[];
  /** Filament lamps (#193) and fans (#198): the element whose average power lights or turns them. */
  readonly outputs: readonly MainsOutput[];
}

/** A lamp or fan on the mains: the element whose average power lights or turns it. */
export interface MainsOutput {
  readonly component: string;
  readonly element: string;
  readonly fullPower: number;
  /** A lamp's bulb (#291), with its Params worked out for the lamp's Settings. */
  readonly bulb?: {
    readonly ratedLevel: number;
    readonly ratedPower: number;
    readonly regulated: boolean;
    readonly dropOut: number;
    readonly warmUp: number;
    readonly warmStart: number;
  };
}

export type NetlistWarning = { readonly type: 'missingGround'; readonly reference: string };

export interface ElectricalNetlist {
  /** The reference Node (0 V). */
  readonly ground: string;
  readonly elements: readonly ElectricalElement[];
  /** Behavioural digital blocks (gates, counters, the 555 …) driving some of `elements`. */
  readonly digital?: readonly DigitalBlockElement[];
  /** Ratings for Components that have them, for fault detection during a Run. */
  readonly components?: readonly ComponentRatingInfo[];
  readonly warnings?: readonly NetlistWarning[];
  /** Present when the Circuit has household wiring Components (#192). */
  readonly mains?: MainsInfo;
  /** Heat parts warming the temperature Stimulus of Components near them (#288). */
  readonly warming?: readonly WarmingLink[];
}

const internalNode = (componentId: string, terminal: Terminal) => `${componentId}${terminal}`;

/** Stimulus values by Component id, then Stimulus name. Never part of the Circuit (ADR-0022). */
export type StimulusValues = Readonly<Record<string, Readonly<Record<string, StimulusValue>>>>;

/** A Component's Stimulus value, falling back to its definition's default. */
export function stimulusValue(
  definition: ComponentDefinition,
  stimuli: Readonly<Record<string, StimulusValue>> | undefined,
  name: string,
): StimulusValue | undefined {
  return stimuli?.[name] ?? definition.stimuli?.[name]?.default;
}

/** Options for building the netlist. */
export interface ElectricalOptions {
  /**
   * Use each Component's actual value, drawn within its tolerance from the
   * Circuit seed (#78). Off by default: every value is nominal.
   */
  readonly tolerances?: boolean;
  /** Stimulus values during a Run (ADR-0022): a held button, a light level, a distance. */
  readonly stimuli?: StimulusValues;
}

/**
 * Turns a Circuit into the solver's netlist: derives the Nets, evaluates each
 * Component's electrical model for its Settings, and picks the reference Node:
 * the Ground Component's Net, otherwise a battery or supply − terminal (with a
 * 'missing ground' warning).
 */
export function buildElectricalNetlist(
  circuit: Circuit,
  definitions: DefinitionRegistry,
  netlist: Netlist = deriveNetlist(circuit, definitions),
  options: ElectricalOptions = {},
): ElectricalNetlist {
  const elements: ElectricalElement[] = [];
  const digital: DigitalBlockElement[] = [];
  /** Block terminal Nodes that get a leak to 0 V once the reference Node is known. */
  const leaks: DigitalLeak[] = [];
  const components: ComponentRatingInfo[] = [];
  const warnings: NetlistWarning[] = [];
  let groundNet: string | undefined;
  let earthNet: string | undefined;
  let fallbackReference: { componentId: string; net: string } | undefined;
  const mains = {
    protections: [] as ProtectionInfo[],
    exposedMetal: [] as { component: string; definitionId: string; node: string; bond?: string }[],
    meters: [] as { component: string; sense: string; nodes: readonly [string, string] }[],
    outputs: [] as MainsOutput[],
  };
  let hasMains = false;

  const sorted = [...circuit.components].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const component of sorted) {
    const definition = definitions.component(component.definitionId);
    if (!definition) continue;
    const nodeOf = (terminal: Terminal): string => {
      if (terminal.startsWith('#')) return internalNode(component.id, terminal);
      const net = netlist.pinNet.get(pinKey(component.id, terminal));
      if (net === undefined)
        throw new Error(`Pin '${terminal}' of '${component.id}' is not in the netlist`);
      return net;
    };
    const settings = options.tolerances
      ? actualSettings(component, definition, circuitSeed(circuit))
      : component.settings;
    const value = (param: Param): number => evaluateParam(param, definition, settings);

    if (definition.isGround && groundNet === undefined) {
      const pin = definition.pins[0];
      if (pin) groundNet = nodeOf(pin.id);
    }
    if (definition.referencePin !== undefined && fallbackReference === undefined) {
      fallbackReference = { componentId: component.id, net: nodeOf(definition.referencePin) };
    }
    // The Mains supply's earth is the 0 V reference, as the ground under a house is.
    const supply = definition.mains?.supply;
    if (supply && earthNet === undefined) earthNet = nodeOf(supply.earth);
    if (definition.mains || definition.protection || definition.meter) {
      hasMains = true;
      addMainsInfo(mains, component.id, definition, value, nodeOf);
    }

    const built = componentElements(
      component.id,
      definition,
      settings,
      nodeOf,
      options.stimuli?.[component.id],
      component.program,
      component.programLanguage,
    );
    elements.push(...built.elements);
    digital.push(...built.digital);
    leaks.push(...built.leaks);

    const ratings = ratingInfo(component.id, definition, (p) => value(p), nodeOf);
    if (ratings) components.push(ratings);
  }

  let ground = groundNet ?? earthNet;
  if (ground === undefined) {
    const reference = fallbackReference?.net ?? lowestNode(elements);
    ground = reference ?? 'gnd';
    if (elements.length > 0) warnings.push({ type: 'missingGround', reference: ground });
  }

  addDigitalLeaks(elements, leaks, ground);
  addClocks(circuit, definitions, netlist, digital);
  addJunctionLeaks(elements, ground);
  addTerminalLeaks(circuit, definitions, netlist, elements, ground);
  const warming = warmingLinks(circuit, definitions, netlist, options.stimuli);

  return {
    ground,
    elements,
    ...(digital.length > 0 && { digital }),
    components,
    warnings,
    ...(hasMains && { mains }),
    ...(warming.length > 0 && { warming }),
  };
}

/**
 * Clocks (#269, #274, ADR-0100; see `clocks.ts`): each Microcontroller chip's
 * block learns its clock (`clockHz`, and `clockStopped` 1 when it has none),
 * an inverter in a Pierce oscillator its crystal's frequency (`crystalHz`),
 * and an oscillator module clocking a chip that its edges are implied.
 */
function addClocks(
  circuit: Circuit,
  definitions: DefinitionRegistry,
  netlist: Netlist,
  digital: DigitalBlockElement[],
): void {
  const clocks = analyseClocks(circuit, definitions, netlist);
  const extra = new Map<string, Record<string, number>>();
  const add = (id: string, params: Record<string, number>) =>
    extra.set(id, { ...extra.get(id), ...params });
  for (const chip of clocks.chips)
    for (const block of digital)
      if (block.component === chip.component && block.logic === 'microcontroller')
        add(block.id, {
          clockHz: chip.hz,
          clockStopped: chip.state === 'internal' || chip.state === 'running' ? 0 : 1,
        });
  for (const p of clocks.pierce)
    if (p.missing === undefined) add(`${p.inverter}/${p.block}`, { crystalHz: p.hz });
  for (const id of clocks.clockingOscillators)
    for (const block of digital)
      if (block.component === id && block.logic === 'clockOscillator')
        add(block.id, { implied: 1 });
  if (extra.size === 0) return;
  digital.forEach((block, i) => {
    const params = extra.get(block.id);
    if (params) digital[i] = { ...block, params: { ...block.params, ...params } };
  });
}

/** A Bench terminal's leak to 0 V when nothing is wired to it (Ω). */
export const TERMINAL_LEAK_RESISTANCE = 1e9;

/**
 * A Component that sits on the Bench (a Robot chassis, ADR-0072) need not have
 * every terminal wired: an unused bump switch is no mistake. Each terminal
 * with nothing on it leaks to 0 V through a resistance far too large to
 * notice, so it never leaves the solver a floating Node.
 */
function addTerminalLeaks(
  circuit: Circuit,
  definitions: DefinitionRegistry,
  netlist: Netlist,
  elements: ElectricalElement[],
  ground: string,
): void {
  const benched = new Set(
    circuit.components
      .filter((c) => {
        const def = definitions.component(c.definitionId);
        // A board on the Bench (#178) needs none: its Pins are block terminals, which
        // leak already. Household wiring (#192) keeps its own handling of loose terminals.
        return def?.mount === 'bench' && def.board === undefined && def.group !== 'household';
      })
      .map((c) => c.id),
  );
  for (const pin of netlist.unconnectedPins) {
    if (!benched.has(pin.componentId)) continue;
    const node = netlist.pinNet.get(pinKey(pin.componentId, pin.pinId));
    if (node === undefined || node === ground) continue;
    elements.push({
      id: `${pin.componentId}:leak:${pin.pinId}`,
      component: pin.componentId,
      kind: 'resistor',
      nodes: [node, ground],
      resistance: TERMINAL_LEAK_RESISTANCE,
    });
  }
}

/** Adds one Component's protective devices, exposed metal, meter and lamp to `mains`. */
function addMainsInfo(
  mains: {
    protections: ProtectionInfo[];
    exposedMetal: { component: string; definitionId: string; node: string; bond?: string }[];
    meters: { component: string; sense: string; nodes: readonly [string, string] }[];
    outputs: MainsOutput[];
  },
  componentId: string,
  definition: ComponentDefinition,
  value: (param: Param) => number,
  nodeOf: (terminal: Terminal) => string,
): void {
  const element = (primitive: string) => `${componentId}/${primitive}`;
  for (const p of definition.protection ?? []) {
    const common = {
      id: `${componentId}:${p.id}`,
      component: componentId,
      definitionId: definition.id,
      opens: p.opens.map(element),
      nameKey: p.nameKey,
      ...(p.reset !== undefined && { reset: p.reset }),
    };
    mains.protections.push(
      p.type === 'rcd'
        ? {
            ...common,
            type: 'rcd',
            sense: [element(p.sense[0]), element(p.sense[1])],
            threshold: p.threshold,
          }
        : { ...common, type: p.type, sense: element(p.sense), rating: value(p.rating) },
    );
  }
  const role = definition.mains;
  if (role?.exposedMetal !== undefined)
    mains.exposedMetal.push({
      component: componentId,
      definitionId: definition.id,
      node: nodeOf(role.exposedMetal),
      ...(role.bond !== undefined && { bond: element(role.bond) }),
    });
  if (definition.meter)
    mains.meters.push({
      component: componentId,
      sense: element(definition.meter.sense),
      nodes: [nodeOf(definition.meter.voltage[0]), nodeOf(definition.meter.voltage[1])],
    });
  for (const light of definition.lights ?? [])
    if (light.fullPower !== undefined) {
      const bulb = light.bulb;
      mains.outputs.push({
        component: componentId,
        element: element(light.primitive),
        fullPower: light.fullPower,
        ...(bulb && {
          bulb: {
            ratedLevel: value(bulb.ratedLevel),
            ratedPower: value(bulb.ratedPower),
            regulated: value(bulb.regulated) !== 0,
            dropOut: value(bulb.dropOut),
            warmUp: value(bulb.warmUp),
            warmStart: value(bulb.warmStart),
          },
        }),
      });
    }
  if (role?.output)
    mains.outputs.push({
      component: componentId,
      element: element(role.output.primitive),
      fullPower: role.output.fullPower,
    });
}

/** A Block terminal Node that gets a leak to 0 V once the reference Node is known. */
export interface DigitalLeak {
  readonly id: string;
  readonly component: string;
  readonly node: string;
}

/**
 * One Component's solver elements for its Settings and Stimuli, with Pins
 * mapped to Nodes by `nodeOf`. Digital blocks also return the Nodes that need
 * a leak to 0 V (see `addDigitalLeaks`).
 */
export function componentElements(
  componentId: string,
  definition: ComponentDefinition,
  settings: Circuit['components'][number]['settings'],
  nodeOf: (terminal: Terminal) => string,
  stimuli?: Readonly<Record<string, StimulusValue>>,
  program?: ProgramSource,
  language?: ProgramLanguage,
): { elements: ElectricalElement[]; digital: DigitalBlockElement[]; leaks: DigitalLeak[] } {
  const elements: ElectricalElement[] = [];
  const digital: DigitalBlockElement[] = [];
  const leaks: DigitalLeak[] = [];
  const value = (param: Param): number => evaluateParam(param, definition, settings);
  const stimulus = (name: string) => stimulusValue(definition, stimuli, name);
  for (const primitive of definition.electrical) {
    const id = `${componentId}/${primitive.id}`;
    if (primitive.kind === 'digitalBlock') {
      const block = digitalBlock(
        id,
        componentId,
        primitive,
        nodeOf,
        definition,
        stimulus,
        { program, programLanguage: language },
        value,
      );
      digital.push(block.element);
      elements.push(...block.elements);
      for (const [name, node] of block.terminals)
        leaks.push({ id: `${id}:leak:${name}`, component: componentId, node });
      continue;
    }
    const base = {
      id,
      component: componentId,
      nodes: [nodeOf(primitive.terminals[0]!), nodeOf(primitive.terminals[1]!)] as const,
    };
    switch (primitive.kind) {
      case 'bjt':
        elements.push({
          id,
          component: componentId,
          kind: 'bjt',
          nodes: [
            nodeOf(primitive.terminals[0]),
            nodeOf(primitive.terminals[1]),
            nodeOf(primitive.terminals[2]),
          ],
          polarity: primitive.polarity,
          saturationCurrent: value(primitive.saturationCurrent),
          forwardBeta: value(primitive.forwardBeta),
          reverseBeta: value(primitive.reverseBeta),
        });
        break;
      case 'mosfet': {
        const [drainPin, gatePin, source] = primitive.terminals;
        // A series resistance (#271) sits between the drain Pin and the die's drain,
        // and a gate capacitance behind the gate's own resistance R_G.
        const drain = primitive.seriesResistance === undefined ? drainPin : `#${primitive.id}.die`;
        const gate = primitive.gateCapacitance === undefined ? gatePin : `#${primitive.id}.gate`;
        elements.push({
          id,
          component: componentId,
          kind: 'mosfet',
          nodes: [nodeOf(drain), nodeOf(gate), nodeOf(source)],
          polarity: primitive.polarity,
          thresholdVoltage: value(primitive.thresholdVoltage),
          transconductance: value(primitive.transconductance),
          channelLengthModulation:
            primitive.channelLengthModulation === undefined
              ? 0
              : value(primitive.channelLengthModulation),
        });
        if (primitive.seriesResistance !== undefined)
          elements.push({
            id: `${id}#rd`,
            component: componentId,
            kind: 'resistor',
            nodes: [nodeOf(drainPin), nodeOf(drain)],
            resistance: value(primitive.seriesResistance),
          });
        if (primitive.bodyDiode !== undefined) {
          // The body diode: source to drain for N-channel, drain to source for P-channel.
          const [anode, cathode] =
            primitive.polarity === 'nmos' ? [source, drain] : [drain, source];
          elements.push({
            id: `${id}#body`,
            component: componentId,
            kind: 'diode',
            nodes: [nodeOf(anode), nodeOf(cathode)],
            saturationCurrent: value(primitive.bodyDiode),
            emissionCoefficient: 1,
            seriesResistance: 0,
          });
        }
        if (primitive.gateCapacitance !== undefined) {
          const capacitance = value(primitive.gateCapacitance);
          elements.push(
            {
              id: `${id}#rg`,
              component: componentId,
              kind: 'resistor',
              nodes: [nodeOf(gatePin), nodeOf(gate)],
              resistance:
                primitive.gateResistance === undefined ? 1 : value(primitive.gateResistance),
            },
            {
              id: `${id}#cg`,
              component: componentId,
              kind: 'capacitor',
              nodes: [nodeOf(gate), nodeOf(source)],
              capacitance,
            },
          );
          // A floating gate drifts towards the drain over `gateDriftTime` (#271).
          if (primitive.gateDriftTime !== undefined)
            elements.push({
              id: `${id}#drift`,
              component: componentId,
              kind: 'resistor',
              nodes: [nodeOf(gate), nodeOf(drainPin)],
              resistance: value(primitive.gateDriftTime) / capacitance,
            });
        }
        break;
      }
      case 'jfet': {
        // A JFET (#271) is the MOSFET square law with a negative threshold, the
        // pinch-off: KP = 2·I_DSS ÷ V_P² gives I_DSS at V_GS = 0. The gate is a
        // pn junction to the channel, so it gets a diode to the source and to the drain.
        const [drain, gate, source] = primitive.terminals;
        const idss = value(primitive.saturationCurrent);
        const pinchOff = Math.abs(value(primitive.pinchOffVoltage));
        elements.push({
          id,
          component: componentId,
          kind: 'mosfet',
          nodes: [nodeOf(drain), nodeOf(gate), nodeOf(source)],
          polarity: 'nmos',
          thresholdVoltage: -pinchOff,
          transconductance: (2 * idss) / (pinchOff * pinchOff),
          channelLengthModulation:
            primitive.channelLengthModulation === undefined
              ? 0
              : value(primitive.channelLengthModulation),
          junction: true,
        });
        const gateIs =
          primitive.gateSaturationCurrent === undefined
            ? 1e-14
            : value(primitive.gateSaturationCurrent);
        for (const [suffix, other] of [
          ['gs', source],
          ['gd', drain],
        ] as const)
          elements.push({
            id: `${id}#${suffix}`,
            component: componentId,
            kind: 'diode',
            nodes: [nodeOf(gate), nodeOf(other)],
            saturationCurrent: gateIs,
            emissionCoefficient: 1,
            seriesResistance: 0,
          });
        break;
      }
      case 'resistor': {
        const response = primitive.response;
        const x = response ? stimulus(response.stimulus) : undefined;
        const resistance =
          response && typeof x === 'number'
            ? responseResistance(response.curve, x)
            : value(primitive.resistance);
        const heat = primitive.heat && heatOf(primitive.heat, value, resistance);
        elements.push({
          ...base,
          kind: 'resistor',
          resistance: heat?.ntc
            ? // An inrush thermistor starts cold, at room temperature (#274).
              responseResistance({ type: 'beta', ...heat.ntc }, ROOM_TEMPERATURE)
            : heat?.cold
              ? // A filament starts cold, at a fraction of its resistance (#291).
                resistance * heat.cold.ratio
              : resistance,
          ...(response && { response }),
          ...(heat && { heat }),
        });
        break;
      }
      case 'capacitor':
        elements.push({
          ...base,
          kind: 'capacitor',
          capacitance: value(primitive.capacitance),
          ...(primitive.startsAtOperatingPoint && {
            initialVoltage: 'operatingPoint' as const,
          }),
          ...(primitive.junction && {
            junction: {
              potential: value(primitive.junction.potential),
              grading: value(primitive.junction.grading),
            },
          }),
        });
        break;
      case 'voltageSource':
        elements.push({
          ...base,
          kind: 'voltageSource',
          voltage: value(primitive.voltage),
          ...(primitive.seriesResistance !== undefined && {
            seriesResistance: value(primitive.seriesResistance),
          }),
          ...(primitive.sine && {
            sine: {
              amplitude: value(primitive.sine.amplitude),
              frequency: value(primitive.sine.frequency),
            },
          }),
          ...(primitive.waveform && {
            waveform: waveformOf(primitive.waveform, definition, settings, value),
          }),
        });
        break;
      case 'currentSource': {
        const full = value(primitive.current);
        const scaleBy = primitive.scaleBy;
        const x = scaleBy ? stimulus(scaleBy.stimulus) : undefined;
        const converter = primitive.converter;
        elements.push({
          ...base,
          kind: 'currentSource',
          current: scaleBy && typeof x === 'number' ? (full * x) / scaleBy.reference : full,
          ...(scaleBy && { scaleBy: { ...scaleBy, full } }),
          ...(converter && {
            converter: {
              output: `${componentId}/${converter.output}`,
              enable: `${componentId}/${converter.enable}`,
              efficiency: value(converter.efficiency),
              idlePower: value(converter.idlePower),
              startVoltage: value(converter.startVoltage),
              stopVoltage: value(converter.stopVoltage),
              retryAfter: converter.retryAfter,
              ...(converter.setpoint !== undefined && { setpoint: value(converter.setpoint) }),
              ...(converter.regulates && { regulates: converter.regulates }),
              ...(converter.headroom !== undefined && { headroom: value(converter.headroom) }),
            },
          }),
          ...(primitive.control && {
            control: [
              nodeOf(primitive.control.terminals[0]),
              nodeOf(primitive.control.terminals[1]),
            ] as const,
            gain: value(primitive.control.gain),
          }),
        });
        break;
      }
      case 'diode':
        elements.push({
          ...base,
          kind: 'diode',
          saturationCurrent: value(primitive.saturationCurrent),
          emissionCoefficient: value(primitive.emissionCoefficient),
          seriesResistance: value(primitive.seriesResistance),
          ...(primitive.breakdownVoltage !== undefined && {
            breakdownVoltage: value(primitive.breakdownVoltage),
          }),
          ...(primitive.breakdownCurrent !== undefined && {
            breakdownCurrent: value(primitive.breakdownCurrent),
          }),
        });
        break;
      case 'switch': {
        const x = primitive.stimulus === undefined ? undefined : stimulus(primitive.stimulus);
        const control = primitive.control;
        const thermostat = primitive.thermostat && {
          setTemperature: value(primitive.thermostat.setTemperature),
          differential: value(primitive.thermostat.differential),
          mode:
            primitive.thermostat.mode ??
            thermostatMode(
              primitive.thermostat.modeSetting === undefined
                ? undefined
                : settingOf(definition, settings, primitive.thermostat.modeSetting),
            ),
          ...(primitive.thermostat.stimulus !== undefined && {
            stimulus: primitive.thermostat.stimulus,
          }),
          temperature: Number(
            (primitive.thermostat.stimulus === undefined
              ? undefined
              : stimulus(primitive.thermostat.stimulus)) ?? ROOM_TEMPERATURE,
          ),
        };
        const timer = primitive.timer && {
          on: value(primitive.timer.on),
          off: value(primitive.timer.off),
        };
        const closed = thermostat
          ? thermostatClosed(thermostat, thermostat.temperature, true)
          : timer
            ? timerClosed(timer, 0)
            : control
              ? control.normallyClosed === true
              : x === undefined
                ? value(primitive.closed) !== 0
                : primitive.closedAt && typeof x === 'number'
                  ? primitive.closedAt.includes(Math.round(x))
                  : primitive.threshold && typeof x === 'number'
                    ? x <= primitive.threshold.closeAtOrBelow
                    : (x === true || (typeof x === 'number' && x !== 0)) !==
                      (primitive.invert === true);
        elements.push({
          ...base,
          kind: 'switch',
          closed,
          ...(primitive.stimulus !== undefined && { stimulus: primitive.stimulus }),
          ...(primitive.invert && { invert: true }),
          ...(primitive.threshold && { threshold: primitive.threshold }),
          ...(primitive.closedAt && { closedAt: primitive.closedAt }),
          ...(control && {
            control: {
              element: `${componentId}/${control.primitive}`,
              pullIn: control.pullIn,
              dropOut: control.dropOut,
              ...(control.normallyClosed && { normallyClosed: true }),
            },
          }),
          ...(thermostat && { thermostat }),
          ...(timer && { timer }),
        });
        break;
      }
      case 'inductor':
        elements.push({ ...base, kind: 'inductor', inductance: value(primitive.inductance) });
        break;
    }
  }

  return { elements, digital, leaks };
}

/**
 * Every digital block terminal leaks to 0 V through a very large resistance,
 * so unused gate Pins and an unpowered IC never leave a Node without a DC path.
 */
export function addDigitalLeaks(
  elements: ElectricalElement[],
  leaks: readonly DigitalLeak[],
  ground: string,
): void {
  const leaked = new Set<string>();
  for (const leak of leaks) {
    const key = `${leak.component}|${leak.node}`;
    if (leak.node === ground || leaked.has(key)) continue;
    leaked.add(key);
    elements.push({
      id: leak.id,
      component: leak.component,
      kind: 'resistor',
      nodes: [leak.node, ground],
      resistance: DIGITAL_FLOAT_RESISTANCE,
    });
  }
}

/**
 * A capacitor whose Nodes reach 0 V only through diode or transistor
 * junctions gets a leak to 0 V through a very large resistance on each of
 * those Nodes. A floating bridge rectifier's smoothed DC side is the usual
 * case: while the capacitor holds the output above the AC input, all four
 * diodes are reverse biased and only the junctions' gmin (1e-12 S) sets the
 * side's voltage relative to 0 V. The capacitor's companion model puts large,
 * opposite currents on those Nodes, and their rounding then moves the whole
 * side by microvolts each Newton iteration, more than the convergence
 * tolerance, so the Run fails with "couldn't settle". A real part leaks far
 * more than 1 nA, so the leak changes nothing visible. Nodes with no DC path
 * at all are left alone (a floating-Node Fault), as are junction-held Nodes
 * without a capacitor, such as a driver IC's unused outputs.
 */
export function addJunctionLeaks(elements: ElectricalElement[], ground: string): void {
  const conducting = connectedNodes(elements, { junctions: false, capacitors: false });
  const held = connectedNodes(elements, { junctions: true, capacitors: false });
  const island = connectedNodes(elements, { junctions: false, capacitors: true });
  const grounded = conducting(ground);
  const capacitorIslands = new Set(
    elements.flatMap((e) => (e.kind === 'capacitor' ? [island(e.nodes[0])] : [])),
  );
  // Nodes joined by resistors, wires or sources need only one leak between them.
  const leaked = new Set<string>([grounded]);
  const nodes = [...new Set(elements.flatMap((e) => e.nodes))].sort();
  for (const node of nodes) {
    const group = conducting(node);
    if (leaked.has(group) || held(node) !== held(ground)) continue;
    if (!capacitorIslands.has(island(node))) continue;
    leaked.add(group);
    elements.push({
      id: `junction-leak:${node}`,
      kind: 'resistor',
      nodes: [node, ground],
      resistance: JUNCTION_LEAK_RESISTANCE,
    });
  }
}

/**
 * Groups Nodes joined by elements that conduct at DC (never current sources;
 * junctions and capacitors only when asked). Returns each Node's group.
 */
function connectedNodes(
  elements: readonly ElectricalElement[],
  joins: { readonly junctions: boolean; readonly capacitors: boolean },
): (node: string) => string {
  const parent = new Map<string, string>();
  const find = (node: string): string => {
    const next = parent.get(node);
    if (next === undefined) return node;
    const root = find(next);
    parent.set(node, root);
    return root;
  };
  for (const element of elements) {
    if (element.kind === 'currentSource') continue;
    if (element.kind === 'capacitor' && !joins.capacitors) continue;
    if (
      (element.kind === 'diode' || element.kind === 'bjt' || element.kind === 'mosfet') &&
      !joins.junctions
    )
      continue;
    const [first, ...rest] = element.nodes;
    for (const node of rest) {
      const a = find(first);
      const b = find(node);
      if (a !== b) parent.set(a, b);
    }
  }
  return find;
}

function heatOf(
  heat: HeatDefinition,
  value: (param: Param) => number,
  resistance: number,
): HeatElement {
  const ratedRise = value(heat.ratedTemperature) - ROOM_TEMPERATURE;
  const ratio = heat.coldRatio === undefined ? 1 : value(heat.coldRatio);
  return {
    kind: heat.kind,
    ...(heat.kind === 'ntc' &&
      heat.beta !== undefined && { ntc: { r25: resistance, beta: value(heat.beta) } }),
    thermalResistance: ratedRise / value(heat.ratedPower),
    timeConstant: value(heat.timeConstant),
    ratedRise,
    ...(heat.coldResistance !== undefined && {
      coldResistance: value(heat.coldResistance),
      hotResistance: resistance,
    }),
    ...(ratio > 0 && ratio < 1 && { cold: { ratio, hot: resistance } }),
  };
}

function settingOf(
  definition: ComponentDefinition,
  settings: Circuit['components'][number]['settings'],
  id: string,
): unknown {
  return settings[id] ?? definition.settings[id]?.default;
}

const thermostatMode = (value: unknown): ThermostatMode =>
  (THERMOSTAT_MODES as readonly unknown[]).includes(value) ? (value as ThermostatMode) : 'heating';

function waveformOf(
  waveform: NonNullable<VoltageSourcePrimitive['waveform']>,
  definition: ComponentDefinition,
  settings: Circuit['components'][number]['settings'],
  value: (param: Param) => number,
): Waveform {
  const shape =
    settings[waveform.shapeSetting] ?? definition.settings[waveform.shapeSetting]?.default;
  return {
    shape: (WAVEFORM_SHAPES as readonly unknown[]).includes(shape)
      ? (shape as WaveformShape)
      : 'square',
    frequency: value(waveform.frequency),
    amplitude: value(waveform.amplitude),
    offset: value(waveform.offset),
    ...(waveform.duty !== undefined && { duty: value(waveform.duty) }),
  };
}

/** A digital block's netlist entry and the output elements it drives. */
function digitalBlock(
  id: string,
  componentId: string,
  primitive: DigitalBlockPrimitive,
  nodeOf: (terminal: Terminal) => string,
  definition: ComponentDefinition,
  stimulus: (name: string) => StimulusValue | undefined,
  program: { readonly program?: ProgramSource; readonly programLanguage?: ProgramLanguage },
  value: (param: Param) => number,
): {
  element: DigitalBlockElement;
  elements: ElectricalElement[];
  terminals: [string, string][];
} {
  const gnd = nodeOf(primitive.power.gnd);
  const elements: ElectricalElement[] = [];
  const terminals = new Map<string, string>();
  const note = (terminal: Terminal) => terminals.set(terminal, nodeOf(terminal));
  note(primitive.power.vcc);
  note(primitive.power.gnd);
  const inputs: Record<string, { node: string; against?: string; inverted?: boolean }> = {};
  for (const [name, input] of Object.entries(primitive.inputs)) {
    note(input.terminal);
    if (input.against !== undefined) note(input.against);
    inputs[name] = {
      node: nodeOf(input.terminal),
      ...(input.against !== undefined && { against: nodeOf(input.against) }),
      ...(input.inverted && { inverted: true }),
    };
  }
  const outputs: DigitalBlockElement['outputs'][string][] = [];
  const outputNames = Object.keys(primitive.outputs);
  for (const name of outputNames) {
    const output = primitive.outputs[name]!;
    note(output.terminal);
    const node = nodeOf(output.terminal);
    if (output.type === 'resistance' || output.type === 'current') {
      // #277: between the output and `to` (the block's ground by default).
      if (output.to !== undefined) note(output.to);
      const to = output.to === undefined ? gnd : nodeOf(output.to);
      const element = `${id}:${name}`;
      if (output.type === 'resistance') {
        elements.push({
          id: element,
          component: componentId,
          kind: 'resistor',
          nodes: [node, to],
          resistance: output.initial ?? DIGITAL_FLOAT_RESISTANCE,
        });
        outputs.push({ type: 'resistance', resistor: element });
      } else {
        elements.push({
          id: element,
          component: componentId,
          kind: 'currentSource',
          nodes: [node, to],
          current: 0,
        });
        outputs.push({ type: 'current', source: element });
      }
    } else if (output.type === 'openDrain') {
      const sw = `${id}:${name}`;
      elements.push({
        id: sw,
        component: componentId,
        kind: 'switch',
        nodes: [node, gnd],
        closed: false,
      });
      outputs.push({ type: 'openDrain', switch: sw });
    } else {
      // Norton form, so a floating output is just a very large resistance.
      const resistor = `${id}:${name}#r`;
      const source = `${id}:${name}#i`;
      elements.push({
        id: resistor,
        component: componentId,
        kind: 'resistor',
        nodes: [node, gnd],
        resistance: DIGITAL_FLOAT_RESISTANCE,
      });
      elements.push({
        id: source,
        component: componentId,
        kind: 'currentSource',
        nodes: [gnd, node],
        current: 0,
      });
      outputs.push({ type: 'pushPull', resistor, source });
    }
  }
  const startStimuli = Object.fromEntries(
    Object.keys(definition.stimuli ?? {}).flatMap((name) => {
      const v = stimulus(name);
      return v === undefined ? [] : [[name, v]];
    }),
  );
  return {
    element: {
      id,
      component: componentId,
      logic: primitive.logic,
      vcc: nodeOf(primitive.power.vcc),
      gnd,
      inputs,
      outputs: Object.fromEntries(outputNames.map((name, i) => [name, outputs[i]!])),
      propagationDelay: primitive.propagationDelay,
      outputResistance: primitive.outputResistance,
      ...(primitive.params && {
        params: Object.fromEntries(
          Object.entries(primitive.params).map(([name, param]) => [name, value(param)]),
        ),
      }),
      ...(primitive.logic === 'microcontroller' && {
        program: programTextOf(program, definition),
        ...(typeof program.program === 'object' &&
          program.program.length > 1 && { files: programFiles(program, definition) }),
        language: programLanguageOf(program, definition),
        ...(definition.board && { board: definition.board }),
        ...(definition.board &&
          (definition.board.uarts.length > 0 || definition.board.usb) && {
            serial: [
              ...definition.board.uarts.map((u) => ({
                port: u.port,
                tx: nodeOf(u.tx),
                rx: nodeOf(u.rx),
              })),
              // A USB link (ADR-0071) sends and receives on the USB Pin's Net.
              ...(definition.board.usb
                ? [
                    {
                      port: definition.board.usb.port,
                      tx: nodeOf(definition.board.usb.pin),
                      rx: nodeOf(definition.board.usb.pin),
                      usb: true,
                    },
                  ]
                : []),
            ],
          }),
      }),
      // A serial device's port (#241): its messages reach Python boards as a board's do.
      ...(primitive.logic === 'gpsModule' && {
        serial: [{ port: 'gps', tx: nodeOf('tx'), rx: nodeOf('rx') }],
      }),
      // A block's own serial ports (a USB-serial bridge, #278; the #279 adapter).
      ...(primitive.logic !== 'microcontroller' &&
        primitive.serial && {
          serial: primitive.serial.map((s) => ({
            port: s.port,
            tx: nodeOf(s.tx),
            rx: nodeOf(s.rx),
          })),
        }),
      ...(Object.keys(startStimuli).length > 0 && { stimuli: startStimuli }),
    },
    elements,
    terminals: [...terminals.entries()].map(([terminal, node]) => [
      terminal.replace(/^#/, 'internal-'),
      node,
    ]),
  };
}

/** A Component's ratings for its Settings, with its board Pins' voltage ratings when `nodeOf` is given. */
export function ratingInfo(
  componentId: string,
  definition: ComponentDefinition,
  value: (param: Param) => number,
  nodeOf?: (terminal: Terminal) => string,
): ComponentRatingInfo | undefined {
  const ratings: Ratings | undefined = definition.ratings;
  if (!ratings) return undefined;
  const first = definition.electrical[0];
  const rated = ratings.ratedPrimitive ?? first?.id;
  const optional = (key: (keyof Ratings & `max${string}`) | 'continuousCurrent') => {
    const param = ratings[key];
    return param === undefined ? {} : { [key]: value(param) };
  };
  return {
    id: componentId,
    definitionId: definition.id,
    ...optional('maxCurrent'),
    ...optional('continuousCurrent'),
    ...optional('maxVoltage'),
    ...optional('maxReverseVoltage'),
    ...optional('maxPower'),
    ...(rated !== undefined && { ratedElement: `${componentId}/${rated}` }),
    ...(ratings.ratedChannels && {
      channels: ratings.ratedChannels.map((c) => ({
        primitive: c.primitive,
        element: `${componentId}/${c.primitive}`,
        ...(c.maxCurrent !== undefined && { maxCurrent: c.maxCurrent }),
        ...(c.surgeTime !== undefined && { surgeTime: c.surgeTime }),
      })),
    }),
    ...(ratings.whenDamaged !== undefined && { whenDamaged: ratings.whenDamaged }),
    ...(ratings.rms && { rms: true }),
    ...(nodeOf &&
      definition.board && { pinVoltages: pinVoltageRatings(componentId, definition, nodeOf) }),
    ...(nodeOf &&
      ratings.supplies && {
        supplies: ratings.supplies.map((s) => ({
          pin: s.pin,
          node: nodeOf(s.pin),
          reference: nodeOf(s.reference),
          max: s.max,
          ...(s.maxReverse !== undefined && { maxReverse: s.maxReverse }),
          nameKey: s.nameKey,
          ...(s.needs && { needs: { ...s.needs, node: nodeOf(s.needs.pin) } }),
        })),
      }),
  };
}

/** Each external I/O Pin of a board, rated for voltage (#164). */
export function pinVoltageRatings(
  componentId: string,
  definition: ComponentDefinition,
  nodeOf: (terminal: Terminal) => string,
): PinVoltageRating[] {
  const board = definition.board;
  if (!board) return [];
  const block = definition.electrical.find((p) => p.kind === 'digitalBlock');
  if (!block || block.kind !== 'digitalBlock') return [];
  const reference = nodeOf(block.power.gnd);
  return board.io
    .filter((io) => !io.pin.startsWith('#'))
    .map((io) => ({
      pin: io.pin,
      node: nodeOf(io.pin),
      reference,
      limit: pinVoltageLimit(board, io.pin),
      logicVoltage: board.logicVoltage,
      primitive: `p${io.pin}`,
      block: `${componentId}/${block.id}`,
    }));
}

function lowestNode(elements: readonly ElectricalElement[]): string | undefined {
  let lowest: string | undefined;
  for (const element of elements) {
    for (const node of element.nodes) if (lowest === undefined || node < lowest) lowest = node;
  }
  return lowest;
}

/** The default output sample interval of a Run (s). */
export const DEFAULT_SAMPLE_INTERVAL = 1e-3;
/** The shortest sample interval a fast waveform may ask for (s). */
export const MIN_SAMPLE_INTERVAL = 5e-6;

/**
 * The output sample interval a Run of this netlist needs (#62, #63): 1 ms,
 * or short enough for about 40 samples per period of the fastest waveform,
 * rounded down to 1, 2 or 5 × 10ⁿ so sample times stay tidy.
 */
export function sampleIntervalFor(netlist: ElectricalNetlist): number {
  let fastest = 0;
  for (const element of netlist.elements)
    if (element.kind === 'voltageSource' && element.waveform)
      fastest = Math.max(fastest, element.waveform.frequency);
  // A program that uses PWM (#99): about 10 samples per PWM period, so an LED's
  // average brightness (and a scope trace) follows the duty cycle without aliasing.
  // Python Programs (#177, #178) use PWM, PWMOutputDevice or Motor instead.
  let pwm = 0;
  for (const block of netlist.digital ?? [])
    if (
      block.program !== undefined &&
      [block.program, ...(block.files ?? []).map((f) => f.text)].some((text) =>
        /analogWrite|PWM|Motor/.test(text),
      )
    )
      pwm = Math.max(pwm, block.params?.pwmFrequency ?? 0);
  if (fastest <= 0 && pwm <= 0) return DEFAULT_SAMPLE_INTERVAL;
  const wanted = Math.min(
    DEFAULT_SAMPLE_INTERVAL,
    fastest > 0 ? 1 / (40 * fastest) : Infinity,
    pwm > 0 ? 1 / (10 * pwm) : Infinity,
  );
  const decade = 10 ** Math.floor(Math.log10(wanted));
  const nice = [5, 2, 1].map((k) => k * decade).find((v) => v <= wanted * (1 + 1e-9)) ?? decade;
  return Math.max(MIN_SAMPLE_INTERVAL, Number(nice.toPrecision(1)));
}
