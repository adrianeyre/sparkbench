import type { LibrarySchematic } from './library';
import { dipPins } from './logic-sensors';
import type { ComponentDefinition, PinDefinition, PrimitiveDefinition, Terminal } from './types';

/**
 * Thyristors and power switching (#272): the C106 SCR, the BT136 TRIAC, the
 * DB3 DIAC, the MOC3021 opto-TRIAC and the 2N2646 unijunction transistor.
 * Generic look-alikes with their datasheet pinouts and ratings.
 *
 * Each is a macro-model built from the closed primitive set (ADR-0005), so
 * the solver needs no new primitive, and each is checked against ngspice
 * running the same model (ADR-0019, `reference/circuits/scr-*`, `triac-*`,
 * `diac-*`, `ujt-*`, `opto-triac-*`):
 *
 * - An **SCR** is the classic two-transistor model: a PNP and an NPN that
 *   feed each other's base. Gate current turns the NPN on, the pair latches,
 *   and it stays on with no gate current until the anode current falls below
 *   its holding current. The gate–cathode resistor sets the trigger current;
 *   the PNP's low gain sets the holding current. Small junction capacitances
 *   let it switch off cleanly.
 * - A **TRIAC** is two SCRs back to back. Gate current into the gate fires the
 *   one that conducts from MT2 to MT1; gate current out of the gate fires the
 *   other through a remote-gate transistor, so a DIAC's pulses of either sign
 *   fire it on both half-cycles.
 * - A **DIAC** is, each way, a blocking diode, a 24 V zener and a Shockley
 *   diode (an SCR fired by its own 6.2 V zener): it blocks until about 32 V,
 *   then snaps back to about 26 V and conducts until its current dies away.
 * - A **UJT** is the programmable-UJT model: an SCR from emitter to B1 whose
 *   anode gate sits on the B2–B1 resistance at its intrinsic stand-off ratio
 *   η, so it fires at η·V_BB + a diode drop and lets go below its valley current.
 * - The **MOC3021** is an infrared LED whose light (a current in proportion to
 *   the LED current) fires a small TRIAC both ways.
 */

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

const pin = (id: string, name: string, nameKey: string, x: number): PinDefinition => ({
  id,
  name,
  nameKey,
  offset: { x, z: 0 },
});

const resistor = (
  id: string,
  a: Terminal,
  b: Terminal,
  resistance: number,
): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});
const capacitor = (
  id: string,
  a: Terminal,
  b: Terminal,
  capacitance: number,
): PrimitiveDefinition => ({ id, kind: 'capacitor', terminals: [a, b], capacitance });
const diode = (
  id: string,
  anode: Terminal,
  cathode: Terminal,
  extra: { seriesResistance?: number; breakdownVoltage?: number } = {},
): PrimitiveDefinition => ({
  id,
  kind: 'diode',
  terminals: [anode, cathode],
  saturationCurrent: 1e-14,
  emissionCoefficient: 1,
  seriesResistance: extra.seriesResistance ?? 0,
  ...(extra.breakdownVoltage !== undefined && { breakdownVoltage: extra.breakdownVoltage }),
});
const bjt = (
  id: string,
  [c, b, e]: readonly [Terminal, Terminal, Terminal],
  polarity: 'npn' | 'pnp',
  forwardBeta: number,
  reverseBeta = 0.1,
): PrimitiveDefinition => ({
  id,
  kind: 'bjt',
  terminals: [c, b, e],
  polarity,
  saturationCurrent: 1e-14,
  forwardBeta,
  reverseBeta,
});

/** The two-transistor thyristor model's numbers. */
export interface ThyristorModel {
  /** Gate–cathode resistance (Ω): the trigger current is about 0.6 V over it. */
  readonly gateResistance: number;
  /** The PNP's gain: lower holds on only at higher current (the holding current). */
  readonly pnpBeta: number;
  /** The NPN's gain. */
  readonly npnBeta: number;
  /** Junction capacitance gate–cathode and anode–base (F). */
  readonly junctionCapacitance: number;
}

/**
 * One SCR, `p`-prefixed: PNP (emitter on `anode`) and NPN (emitter on
 * `cathode`) latched through `gate` and the internal node `#<p>n`.
 */
export function scrModel(
  p: string,
  anode: Terminal,
  cathode: Terminal,
  gate: Terminal,
  model: ThyristorModel,
): PrimitiveDefinition[] {
  const n = `#${p}n`;
  return [
    bjt(`${p}qp`, [gate, n, anode], 'pnp', model.pnpBeta, 0.01),
    bjt(`${p}qn`, [n, gate, cathode], 'npn', model.npnBeta),
    resistor(`${p}rgk`, gate, cathode, model.gateResistance),
    capacitor(`${p}cgk`, gate, cathode, model.junctionCapacitance),
    capacitor(`${p}can`, anode, n, model.junctionCapacitance),
  ];
}

/**
 * A TRIAC: SCR `a` conducts MT2 → MT1, SCR `b` MT1 → MT2. With `gate`, current
 * into the gate fires `a` (through a diode to its gate) and current out of it
 * fires `b` (a remote-gate NPN pulling on `b`'s PNP base).
 */
export function triacModel(
  p: string,
  mt2: Terminal,
  mt1: Terminal,
  gate: Terminal | null,
  model: ThyristorModel,
): PrimitiveDefinition[] {
  const ga = `#${p}ga`;
  const gb = `#${p}gb`;
  return [
    ...scrModel(`${p}a`, mt2, mt1, ga, model),
    ...scrModel(`${p}b`, mt1, mt2, gb, model),
    ...(gate === null
      ? []
      : [
          diode(`${p}dg`, gate, ga, { seriesResistance: 10 }),
          bjt(`${p}qg`, [`#${p}bn`, mt1, gate], 'npn', 100),
        ]),
  ];
}

/** One way through a DIAC, `from` → `to`: a blocking diode, a zener and a Shockley diode. */
function diacBranch(
  p: string,
  from: Terminal,
  to: Terminal,
  model: DiacModel,
): PrimitiveDefinition[] {
  const blocked = `#${p}1`;
  const shockley = `#${p}2`;
  const n = `#${p}sn`;
  const q = `#${p}sq`;
  return [
    diode(`${p}d`, from, blocked),
    diode(`${p}z`, shockley, blocked, { seriesResistance: 10, breakdownVoltage: model.zener }),
    bjt(`${p}sqp`, [q, n, shockley], 'pnp', 0.5, 0.1),
    bjt(`${p}sqn`, [n, q, to], 'npn', 100),
    resistor(`${p}srgk`, q, to, model.gateResistance),
    capacitor(`${p}scgk`, q, to, model.junctionCapacitance),
    capacitor(`${p}scan`, shockley, n, model.junctionCapacitance),
    diode(`${p}szt`, q, n, { breakdownVoltage: model.trigger }),
  ];
}

export interface DiacModel {
  /** The zener in series (V): sets where it snaps back to. */
  readonly zener: number;
  /** The Shockley diode's trigger zener (V): with `zener`, the breakover voltage. */
  readonly trigger: number;
  readonly gateResistance: number;
  readonly junctionCapacitance: number;
}

export function diacModel(p: string, a: Terminal, b: Terminal, model: DiacModel) {
  return [...diacBranch(`${p}f`, a, b, model), ...diacBranch(`${p}r`, b, a, model)];
}

export interface UjtModel {
  /** Interbase resistance R_BB (Ω). */
  readonly interbase: number;
  /** Intrinsic stand-off ratio η. */
  readonly standOff: number;
  /** The inner SCR's gate resistance (Ω): sets the peak-point current. */
  readonly gateResistance: number;
  readonly junctionCapacitance: number;
  /** Emitter resistance once on (Ω): sets V_EB1(sat). */
  readonly emitterResistance: number;
}

/** A UJT: R_B2 and R_B1 from B2 to B1, and an SCR from E to B1 gated at their junction. */
export function ujtModel(
  p: string,
  emitter: Terminal,
  b1: Terminal,
  b2: Terminal,
  model: UjtModel,
): PrimitiveDefinition[] {
  const n = `#${p}n`;
  const q = `#${p}q`;
  const e = `#${p}e`;
  return [
    resistor(`${p}rb2`, b2, n, model.interbase * (1 - model.standOff)),
    resistor(`${p}rb1`, n, b1, model.interbase * model.standOff),
    resistor(`${p}re`, emitter, e, model.emitterResistance),
    bjt(`${p}qp`, [q, n, e], 'pnp', 1),
    bjt(`${p}qn`, [n, q, b1], 'npn', 2),
    resistor(`${p}rgk`, q, b1, model.gateResistance),
    capacitor(`${p}cq`, q, b1, model.junctionCapacitance),
    capacitor(`${p}cn`, e, n, model.junctionCapacitance),
  ];
}

// ---------------------------------------------------------------------------
// The parts
// ---------------------------------------------------------------------------

/** C106: sensitive gate, I_GT about 60 µA, I_H under 1 mA. */
export const C106_MODEL: ThyristorModel = {
  gateResistance: 10e3,
  pnpBeta: 0.15,
  npnBeta: 100,
  junctionCapacitance: 1e-9,
};

/** C106D in TO-126: legs K, A, G with the writing towards you; the metal back is the anode. */
export const c106Scr: ComponentDefinition = {
  id: 'c106-scr',
  ...names('c106'),
  category: 'semiconductor',
  group: 'semiconductors',
  geometry: { kind: 'to126', params: { label: 'C106D' } },
  pins: [
    pin('cathode', 'K', 'pin.scrCathode', 0),
    pin('anode', 'A', 'pin.scrAnode', 1),
    pin('gate', 'G', 'pin.gate', 2),
  ],
  settings: {},
  electrical: [
    // The on-state's bulk resistance: about 1.2 V at 1 A, 2.2 V at 4 A as on the datasheet.
    resistor('ra', 'anode', '#a', 0.25),
    // The gate's spreading resistance: it also keeps the junction capacitances off the Pins.
    resistor('rg', 'gate', '#g', 10),
    ...scrModel('s', '#a', 'cathode', '#g', C106_MODEL),
  ],
  ratings: {
    // 4 A RMS on-state current; 400 V off-state both ways (the "D" grade).
    maxCurrent: 4,
    rms: true,
    ratedPrimitive: 'ra',
    supplies: [
      {
        pin: 'anode',
        reference: 'cathode',
        max: 400,
        maxReverse: 400,
        nameKey: 'channel.anodeCathode',
      },
    ],
    whenDamaged: 'short',
  },
};

/** BT136: I_GT about 5 mA, I_H a few mA. */
export const BT136_MODEL: ThyristorModel = {
  gateResistance: 120,
  pnpBeta: 3,
  npnBeta: 100,
  junctionCapacitance: 1e-9,
};

/** BT136-600 in TO-220: legs MT1, MT2, G; the tab is MT2. */
export const bt136Triac: ComponentDefinition = {
  id: 'bt136-triac',
  ...names('bt136'),
  category: 'semiconductor',
  group: 'semiconductors',
  geometry: { kind: 'to220Power', params: { label: 'BT136-600', tab: 'mt2' } },
  pins: [
    pin('mt1', 'T1', 'pin.mainTerminal1', 0),
    pin('mt2', 'T2', 'pin.mainTerminal2', 1),
    pin('gate', 'G', 'pin.gate', 2),
  ],
  settings: {},
  electrical: [
    // About 1.4 V on at 5 A, as on the datasheet.
    resistor('ra', 'mt2', '#t2', 0.1),
    ...triacModel('t', '#t2', 'mt1', 'gate', BT136_MODEL),
  ],
  ratings: {
    // 4 A RMS on-state current: a cold lamp's brief inrush is within its surge rating.
    maxCurrent: 4,
    rms: true,
    ratedPrimitive: 'ra',
    supplies: [
      { pin: 'mt2', reference: 'mt1', max: 600, maxReverse: 600, nameKey: 'channel.mainTerminals' },
    ],
    whenDamaged: 'short',
  },
};

/** DB3: breaks over at about 32 V and snaps back by about 6 V, either way. */
export const DB3_MODEL: DiacModel = {
  zener: 24,
  trigger: 6.2,
  gateResistance: 20e3,
  junctionCapacitance: 100e-12,
};

/** DB3 in a DO-35 glass body: no band, it works the same either way round. */
export const db3Diac: ComponentDefinition = {
  id: 'db3-diac',
  ...names('db3'),
  category: 'semiconductor',
  group: 'semiconductors',
  geometry: { kind: 'do35Diac', params: { label: 'DB3' } },
  pins: [pin('a1', 'A1', 'pin.a1', 0), { ...pin('a2', 'A2', 'pin.a2', 4) }],
  settings: {},
  electrical: [resistor('r', 'a1', '#a1', 1), ...diacModel('d', '#a1', 'a2', DB3_MODEL)],
  // 2 A peak pulses (as when it dumps a capacitor into a TRIAC's gate).
  ratings: { maxCurrent: 2, ratedPrimitive: 'r', whenDamaged: 'open' },
};

/** 2N2646: R_BB about 7 kΩ, η about 0.65, I_P a few µA, I_V several mA. */
export const UJT_2N2646_MODEL: UjtModel = {
  interbase: 7000,
  standOff: 0.65,
  gateResistance: 200e3,
  junctionCapacitance: 100e-12,
  emitterResistance: 20,
};

/** 2N2646 in a TO-18 can, its legs formed into a row: E, B1, B2. */
export const ujt2n2646: ComponentDefinition = {
  id: '2n2646-ujt',
  ...names('ujt2n2646'),
  category: 'semiconductor',
  group: 'semiconductors',
  geometry: { kind: 'to18', params: { label: '2N2646' } },
  pins: [
    pin('emitter', 'E', 'pin.emitter', 0),
    pin('b1', 'B1', 'pin.b1', 1),
    pin('b2', 'B2', 'pin.b2', 2),
  ],
  settings: {},
  electrical: ujtModel('u', 'emitter', 'b1', 'b2', UJT_2N2646_MODEL),
  ratings: {
    // 2 A peak emitter current; 35 V between the bases.
    maxCurrent: 2,
    ratedPrimitive: 'ure',
    supplies: [{ pin: 'b2', reference: 'b1', max: 35, nameKey: 'channel.interbase' }],
    whenDamaged: 'open',
  },
};

/** The MOC3021's inner TRIAC: fired by about 0.2 mA of light current. */
export const MOC3021_MODEL: ThyristorModel = {
  gateResistance: 3000,
  pnpBeta: 3,
  npnBeta: 100,
  junctionCapacitance: 100e-12,
};

/** Light current per volt across the LED's sense resistor: about 8 mA of LED current fires it. */
export const MOC3021_SENSE = 10;
export const MOC3021_GAIN = 0.003;

/** MOC3021 in DIP-6: LED on 1–2, the TRIAC's main terminals on 4 and 6; 3 and 5 not connected. */
export const moc3021: ComponentDefinition = {
  id: 'moc3021-opto-triac',
  ...names('moc3021'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 6, label: 'MOC3021' } },
  pins: dipPins(['A', 'K', 'NC', 'MT1', 'NC', 'MT2'], new Set([3, 5])),
  settings: {},
  electrical: [
    {
      id: 'led',
      kind: 'diode',
      terminals: ['1', '#k'],
      saturationCurrent: 1e-18,
      emissionCoefficient: 1.6,
      seriesResistance: 2,
    },
    resistor('sense', '#k', '2', MOC3021_SENSE),
    // About 1.8 V on at 100 mA.
    resistor('ra', '6', '#t2', 5),
    ...triacModel('t', '#t2', '4', null, MOC3021_MODEL),
    {
      id: 'light-a',
      kind: 'currentSource',
      terminals: ['4', '#tga'],
      current: 0,
      control: { terminals: ['#k', '2'], gain: MOC3021_GAIN },
    },
    {
      id: 'light-b',
      kind: 'currentSource',
      terminals: ['#tbn', '4'],
      current: 0,
      control: { terminals: ['#k', '2'], gain: MOC3021_GAIN },
    },
    // The isolation barrier: at least 10^11 Ω in the datasheet, 1 GΩ here so
    // the solver always has a path between the two sides (a battery-driven
    // LED side would otherwise float against the Mains side). It takes 0.3 µA
    // at 325 V, nothing a learner can see.
    { id: 'isolation', kind: 'resistor', terminals: ['2', '4'], resistance: 1e9 },
  ],
  ratings: {
    // LED: 60 mA, 3 V reverse. Output: 1 A peak; 400 V off-state either way.
    maxReverseVoltage: 3,
    ratedChannels: [
      { primitive: 'led', nameKey: 'channel.input', maxCurrent: 0.06 },
      { primitive: 'ra', nameKey: 'channel.output', maxCurrent: 1 },
    ],
    supplies: [
      { pin: '6', reference: '4', max: 400, maxReverse: 400, nameKey: 'channel.mainTerminals' },
    ],
    whenDamaged: 'open',
  },
};

export const thyristorComponents: readonly ComponentDefinition[] = [
  c106Scr,
  bt136Triac,
  db3Diac,
  moc3021,
  ujt2n2646,
];

export const THYRISTOR_SCHEMATIC: Readonly<Record<string, LibrarySchematic>> = {
  'c106-scr': { symbol: 'scr', prefix: 'Q' },
  'bt136-triac': { symbol: 'triac', prefix: 'Q' },
  'db3-diac': { symbol: 'diac', prefix: 'D' },
  '2n2646-ujt': { symbol: 'ujt', prefix: 'Q' },
  'moc3021-opto-triac': { block: { name: 'MOC3021', dip: true }, prefix: 'U' },
};
