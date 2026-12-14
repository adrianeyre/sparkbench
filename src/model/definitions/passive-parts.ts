import { E12_RESISTANCES } from './e12';
import { names, pin } from './extras';
import { dipPins, IC_PIN_KEY } from './logic-sensors';
import type { LibrarySchematic } from './library';
import type {
  ComponentDefinition,
  Param,
  PinDefinition,
  PrimitiveDefinition,
  RatedChannel,
  Terminal,
} from './types';

/**
 * More passives (#274): crystals, a ceramic resonator and a crystal
 * oscillator module; surge and inrush protection (a varistor, a gas
 * discharge tube and an inrush-limiting thermistor); resistor networks;
 * trimmer and tuning capacitors; a common-mode choke, a centre-tapped
 * transformer and an audio output transformer; and a DIP reed relay.
 *
 * Everything is built from the closed primitive set (ADR-0005):
 *
 * - A crystal is its shunt capacitance to the solver. What it does to the
 *   rest of the circuit, clocking a chip or setting a Pierce oscillator's
 *   frequency, comes from how it is wired (`clock`, ADR-0100; see
 *   `netlist/clocks.ts`).
 * - A varistor and a gas discharge tube are two diodes back to back that
 *   break down at the part's voltage, so they clamp both ways. Each has a
 *   `surge` Stimulus: a surge current arriving on the line across them.
 * - The inrush thermistor is a resistor that warms with its own power and
 *   whose resistance falls as it does (`heat` of kind `ntc`, ADR-0069).
 * - The choke and transformers are windings on one core (`coreWindings`).
 */

// ---------------------------------------------------------------------------
// Windings on a core
// ---------------------------------------------------------------------------

/** One winding: its two ends (the dotted end first), its turns relative to the core's reference winding, and its resistance. */
interface Winding {
  readonly id: string;
  readonly dot: Terminal;
  readonly end: Terminal;
  readonly turns: Param;
  readonly resistance: Param;
}

/** A winding's current sense (Ω): small enough to be lost in its resistance. */
const WINDING_SENSE = 0.01;
/** Resistance from each winding to the core's reference: isolated, but no Node may float (Ω). */
const WINDING_ISOLATION = 100e6;

/**
 * Windings on one magnetic core (#274), from voltage-controlled current
 * sources (ADR-0005), so a transformer, a centre tap and a common-mode choke
 * are all one model:
 *
 * - The core is an internal Node `#core` whose voltage (from `#ref`) is the
 *   volts per turn of the reference winding: every winding's voltage is its
 *   turns times it, plus its own resistance times its current.
 * - Each winding's ampere-turns flow into the core Node, which has only the
 *   magnetising inductance and the core loss to `#ref`. So the ampere-turns
 *   of all windings cancel, as in an ideal transformer, except for the small
 *   current that magnetises the core.
 * - At DC the magnetising inductance shorts the core: nothing passes from
 *   one winding to another, and a winding is just its resistance.
 */
function coreWindings(
  windings: readonly Winding[],
  core: { readonly inductance: Param; readonly loss: Param },
): PrimitiveDefinition[] {
  const out: PrimitiveDefinition[] = [
    { id: 'core', kind: 'inductor', terminals: ['#core', '#ref'], inductance: core.inductance },
    { id: 'coreLoss', kind: 'resistor', terminals: ['#core', '#ref'], resistance: core.loss },
  ];
  for (const w of windings) {
    const inner = `#${w.id}`;
    out.push(
      // The winding's voltage: turns × the core's volts per turn, behind its resistance.
      {
        id: `${w.id}Turns`,
        kind: 'currentSource',
        terminals: [w.end, inner],
        current: 0,
        control: {
          terminals: ['#core', '#ref'],
          gain: { product: [w.turns, { inverse: w.resistance }] },
        },
      },
      { id: `${w.id}Wire`, kind: 'resistor', terminals: [inner, w.end], resistance: w.resistance },
      {
        id: `${w.id}Sense`,
        kind: 'resistor',
        terminals: [w.dot, inner],
        resistance: WINDING_SENSE,
      },
      // Its ampere-turns into the core.
      {
        id: `${w.id}Flux`,
        kind: 'currentSource',
        terminals: ['#ref', '#core'],
        current: 0,
        control: { terminals: [w.dot, inner], gain: { product: [w.turns, 1 / WINDING_SENSE] } },
      },
      {
        id: `${w.id}Isolation`,
        kind: 'resistor',
        terminals: [w.end, '#ref'],
        resistance: WINDING_ISOLATION,
      },
    );
  }
  return out;
}

// ---------------------------------------------------------------------------
// Crystals, resonator and oscillator module
// ---------------------------------------------------------------------------

/** Frequencies the HC-49 crystal comes in (Hz). */
export const CRYSTAL_FREQUENCIES: readonly number[] = [4e6, 8e6, 12e6, 16e6, 20e6];
/** A watch crystal's frequency (Hz): 2¹⁵, so 15 halvings make one tick a second. */
export const WATCH_CRYSTAL_HZ = 32_768;

const twoLeads = (spacing: number): PinDefinition[] => [
  pin('1', '1', 'pin.lead1', 0),
  pin('2', '2', 'pin.lead2', spacing),
];

/** An HC-49/US quartz crystal: leads 4.88 mm apart, so two Holes. */
export const quartzCrystal: ComponentDefinition = {
  id: 'quartz-crystal',
  ...names('quartzCrystal'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'quartzCrystal' },
  pins: twoLeads(2),
  settings: {
    frequency: {
      type: 'number',
      unit: 'Hz',
      default: 16e6,
      min: 4e6,
      max: 20e6,
      allowed: CRYSTAL_FREQUENCIES,
    },
  },
  // Its shunt capacitance: the case and leads. The oscillation is behavioural (`clock`).
  electrical: [
    {
      id: 'shunt',
      kind: 'capacitor',
      terminals: ['1', '2'],
      capacitance: 5e-12,
      startsAtOperatingPoint: true,
    },
  ],
  ratings: { maxVoltage: 100, whenDamaged: 'open' },
  clock: { type: 'crystal', frequency: { setting: 'frequency' }, pins: ['1', '2'] },
};

/** A 32.768 kHz watch crystal: a 2 × 6 mm can on fine leads, one Hole apart. */
export const watchCrystal: ComponentDefinition = {
  id: 'watch-crystal',
  ...names('watchCrystal'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'watchCrystal' },
  pins: twoLeads(1),
  settings: {},
  electrical: [
    {
      id: 'shunt',
      kind: 'capacitor',
      terminals: ['1', '2'],
      capacitance: 1.5e-12,
      startsAtOperatingPoint: true,
    },
  ],
  ratings: { maxVoltage: 100, whenDamaged: 'open' },
  clock: { type: 'crystal', frequency: WATCH_CRYSTAL_HZ, pins: ['1', '2'] },
};

/** A 3-Pin ceramic resonator: its load capacitors are built in, on the middle (ground) Pin. */
export const ceramicResonator: ComponentDefinition = {
  id: 'ceramic-resonator',
  ...names('ceramicResonator'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'ceramicResonator' },
  pins: [
    pin('1', '1', 'pin.lead1', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('2', '2', 'pin.lead2', 2),
  ],
  settings: {
    frequency: {
      type: 'number',
      unit: 'Hz',
      default: 16e6,
      min: 4e6,
      max: 16e6,
      allowed: [4e6, 8e6, 16e6],
    },
  },
  electrical: [
    {
      id: 'shunt',
      kind: 'capacitor',
      terminals: ['1', '2'],
      capacitance: 5e-12,
      startsAtOperatingPoint: true,
    },
    { id: 'load1', kind: 'capacitor', terminals: ['1', 'gnd'], capacitance: 15e-12 },
    { id: 'load2', kind: 'capacitor', terminals: ['2', 'gnd'], capacitance: 15e-12 },
  ],
  ratings: { maxVoltage: 15, ratedPrimitive: 'shunt', whenDamaged: 'open' },
  clock: {
    type: 'resonator',
    frequency: { setting: 'frequency' },
    pins: ['1', '2'],
    ground: 'gnd',
  },
};

/**
 * A full-size crystal oscillator can (DIP-14 footprint, Pins 1, 7, 8 and 14
 * only): a square wave at its frequency on OUT while 5 V is on VCC.
 */
export const crystalOscillator: ComponentDefinition = {
  id: 'crystal-oscillator',
  ...names('crystalOscillator'),
  category: 'ic',
  group: 'passives',
  geometry: { kind: 'crystalOscillator' },
  pins: [
    pin('1', 'NC', 'pin.notConnected', 0, 0, true),
    pin('7', 'GND', 'pin.ground', 6, 0),
    pin('8', 'OUT', 'pin.output', 6, -3),
    pin('14', 'VCC', 'pin.supply', 0, -3),
  ],
  settings: {
    frequency: {
      type: 'number',
      unit: 'Hz',
      default: 16e6,
      min: 1e6,
      max: 20e6,
      allowed: [1e6, 4e6, 8e6, 16e6, 20e6],
    },
  },
  electrical: [
    {
      id: 'osc',
      kind: 'digitalBlock',
      logic: 'clockOscillator',
      inputs: {},
      outputs: { y: { terminal: '8' } },
      power: { vcc: '14', gnd: '7' },
      propagationDelay: 5e-9,
      outputResistance: 50,
      // Running a few milliseconds after power-up in a real can; a hundred periods here.
      params: { frequency: { setting: 'frequency' }, startPeriods: 100 },
    },
    // About 15 mA from 5 V.
    { id: 'draw', kind: 'resistor', terminals: ['14', '7'], resistance: 330 },
  ],
  ratings: {
    supplies: [{ pin: '14', reference: '7', max: 7, maxReverse: 0.5, nameKey: 'channel.supply' }],
  },
  referencePin: '7',
  clock: {
    type: 'oscillator',
    frequency: { setting: 'frequency' },
    pins: ['8', '7'],
    ground: '7',
  },
};

// ---------------------------------------------------------------------------
// Surge and inrush protection
// ---------------------------------------------------------------------------

/** A surge Stimulus: the current a surge on the line pushes across the part (A). */
const SURGE_STIMULUS = {
  surge: { type: 'number', unit: 'A', default: 0, min: 0, max: 20, step: 0.5 },
} as const;

/**
 * Two diodes back to back that break down at `volts` (less a diode drop, so
 * the part conducts 1 mA at its rated voltage), and the surge Stimulus's
 * current source across them. Each diode is a rated channel whose current is
 * averaged over a second: a surge for a moment is what it is for, but one
 * that goes on and on (or a supply above its rating) burns it out, short.
 */
function clamp(volts: Param, slope: Param): PrimitiveDefinition[] {
  const diode = (id: string, anode: string): PrimitiveDefinition => ({
    id,
    kind: 'diode',
    terminals: [anode, '#m'],
    saturationCurrent: 1e-12,
    emissionCoefficient: 1,
    seriesResistance: slope,
    breakdownVoltage: { product: [volts, 0.965] },
  });
  return [
    diode('d1', '1'),
    diode('d2', '2'),
    {
      id: 'surge',
      kind: 'currentSource',
      terminals: ['2', '1'],
      current: 1,
      scaleBy: { stimulus: 'surge', reference: 1 },
    },
  ];
}

const clampChannels = (average: number): RatedChannel[] =>
  (['d1', 'd2'] as const).map((primitive, i) => ({
    primitive,
    nameKey: `channel.pin.named:${i + 1}`,
    maxCurrent: average,
    surgeTime: 1,
  }));

/** Varistor voltages (V at 1 mA) for a 10 mm disc, from low-voltage DC up to mains. */
export const VARISTOR_VOLTAGES: readonly number[] = [
  18, 22, 27, 33, 39, 47, 56, 68, 82, 100, 220, 470,
];

/** A 10 mm metal-oxide varistor (MOV): leads 7.5 mm apart, three Holes. */
export const varistor: ComponentDefinition = {
  id: 'varistor',
  ...names('varistor'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'varistor' },
  pins: twoLeads(3),
  settings: {
    varistorVoltage: {
      type: 'number',
      unit: 'V',
      default: 18,
      min: 18,
      max: 470,
      allowed: VARISTOR_VOLTAGES,
    },
  },
  stimuli: SURGE_STIMULUS,
  // Its clamping voltage rises about 20% of its rating per amp.
  electrical: clamp(
    { setting: 'varistorVoltage' },
    { product: [{ setting: 'varistorVoltage' }, 0.2] },
  ),
  ratings: { maxCurrent: 25, ratedChannels: clampChannels(0.05), whenDamaged: 'short' },
};

/** Spark-over voltages of a small two-electrode gas discharge tube (V). */
export const GDT_VOLTAGES: readonly number[] = [75, 90, 150, 230, 350, 470, 600];

/**
 * A two-electrode gas discharge tube on radial leads. It is open until its
 * spark-over voltage, then clamps there. (The drop to its arc voltage once
 * it fires is not simulated.)
 */
export const gasDischargeTube: ComponentDefinition = {
  id: 'gas-discharge-tube',
  ...names('gasDischargeTube'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'gasDischargeTube' },
  pins: twoLeads(2),
  settings: {
    sparkoverVoltage: {
      type: 'number',
      unit: 'V',
      default: 90,
      min: 75,
      max: 600,
      allowed: GDT_VOLTAGES,
    },
  },
  stimuli: SURGE_STIMULUS,
  electrical: clamp({ setting: 'sparkoverVoltage' }, 0.5),
  ratings: { maxCurrent: 25, ratedChannels: clampChannels(0.5), whenDamaged: 'short' },
};

/** Cold resistances of inrush thermistors (Ω at 25 °C). */
export const INRUSH_RESISTANCES: readonly number[] = [2.5, 5, 10, 22, 47];

/**
 * A 9 mm inrush-limiting NTC thermistor (5D-9 style): about 5 Ω cold, so it
 * limits the rush of current at switch-on, then warmed by that current its
 * resistance falls to a fraction of an ohm. Rated 3 A steady.
 */
export const inrushNtc: ComponentDefinition = {
  id: 'inrush-ntc',
  ...names('inrushNtc'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'inrushNtc' },
  pins: twoLeads(2),
  settings: {
    resistance: {
      type: 'number',
      unit: 'Ω',
      default: 5,
      min: 2.5,
      max: 47,
      allowed: INRUSH_RESISTANCES,
    },
  },
  electrical: [
    {
      id: 'r',
      kind: 'resistor',
      terminals: ['1', '2'],
      resistance: { setting: 'resistance' },
      // About 11 mW/°C dissipation (90 °C per watt), warming over seconds.
      heat: { kind: 'ntc', beta: 2800, ratedPower: 1, ratedTemperature: 110, timeConstant: 8 },
    },
  ],
  ratings: { maxCurrent: 3, whenDamaged: 'open' },
};

// ---------------------------------------------------------------------------
// Resistor networks
// ---------------------------------------------------------------------------

/** Each resistor in a network is rated 1/8 W. */
const NETWORK_RESISTOR_POWER = 0.125;

const resistanceSetting = (value: number) =>
  ({
    type: 'number',
    unit: 'Ω',
    default: value,
    min: 10,
    max: 1_000_000,
    allowed: E12_RESISTANCES.filter((r) => r >= 10 && r <= 1_000_000),
  }) as const;

/** A SIP-9 bussed resistor array: eight resistors from the common Pin 1 (dot end) to Pins 2–9. */
export const sipResistorArray: ComponentDefinition = {
  id: 'sip-resistor-array',
  ...names('sipResistorArray'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'sipResistorArray' },
  pins: Array.from({ length: 9 }, (_, i) =>
    pin(String(i + 1), i === 0 ? 'COM' : `R${i}`, IC_PIN_KEY, i, 0, i > 0),
  ),
  settings: { resistance: resistanceSetting(10_000) },
  electrical: Array.from({ length: 8 }, (_, i) => ({
    id: `r${i + 1}`,
    kind: 'resistor' as const,
    terminals: ['1', String(i + 2)] as const,
    resistance: { setting: 'resistance' },
  })),
  ratings: {
    maxPower: NETWORK_RESISTOR_POWER,
    ratedChannels: Array.from({ length: 8 }, (_, i) => ({
      primitive: `r${i + 1}`,
      nameKey: `channel.pin.named:${i + 2}`,
    })),
    whenDamaged: 'open',
  },
  tolerance: { setting: 'resistance', fraction: 0.02 },
};

/** A DIP-16 isolated resistor network: eight resistors, each from Pin n to Pin 17 − n. */
export const dipResistorNetwork: ComponentDefinition = {
  id: 'dip-resistor-network',
  ...names('dipResistorNetwork'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'dip', params: { pins: 16, label: '16P8R' } },
  pins: dipPins(
    Array.from({ length: 16 }, (_, i) => `R${i < 8 ? i + 1 : 16 - i}`),
    new Set(Array.from({ length: 16 }, (_, i) => i + 1)),
  ),
  settings: { resistance: resistanceSetting(330) },
  electrical: Array.from({ length: 8 }, (_, i) => ({
    id: `r${i + 1}`,
    kind: 'resistor' as const,
    terminals: [String(i + 1), String(16 - i)] as const,
    resistance: { setting: 'resistance' },
  })),
  ratings: {
    maxPower: NETWORK_RESISTOR_POWER,
    ratedChannels: Array.from({ length: 8 }, (_, i) => ({
      primitive: `r${i + 1}`,
      nameKey: `channel.pin.named:${i + 1}`,
    })),
    whenDamaged: 'open',
  },
  tolerance: { setting: 'resistance', fraction: 0.02 },
};

// ---------------------------------------------------------------------------
// Trimmer and tuning capacitors
// ---------------------------------------------------------------------------

/** A 5 mm ceramic trimmer capacitor, 5–30 pF: turn its slot to set it. */
export const trimmerCapacitor: ComponentDefinition = {
  id: 'trimmer-capacitor',
  ...names('trimmerCapacitor'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'trimmerCapacitor' },
  pins: twoLeads(2),
  settings: {
    capacitance: { type: 'number', unit: 'F', default: 20e-12, min: 5e-12, max: 30e-12 },
  },
  electrical: [
    { id: 'c', kind: 'capacitor', terminals: ['1', '2'], capacitance: { setting: 'capacitance' } },
  ],
  ratings: { maxVoltage: 100, whenDamaged: 'short' },
};

/**
 * A single-gang air-spaced tuning capacitor, 10–365 pF, as in an AM radio:
 * the shaft turns the rotor's plates into the stator's.
 */
export const tuningCapacitor: ComponentDefinition = {
  id: 'tuning-capacitor',
  ...names('tuningCapacitor'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'tuningCapacitor' },
  pins: twoLeads(4),
  settings: {
    capacitance: { type: 'number', unit: 'F', default: 200e-12, min: 10e-12, max: 365e-12 },
  },
  electrical: [
    { id: 'c', kind: 'capacitor', terminals: ['1', '2'], capacitance: { setting: 'capacitance' } },
  ],
  ratings: { maxVoltage: 250, whenDamaged: 'short' },
};

// ---------------------------------------------------------------------------
// Choke and transformers
// ---------------------------------------------------------------------------

/**
 * A through-hole common-mode choke: two 10 mH windings on one core, 1 → 2
 * and 3 → 4, wound so a current going out on one and back on the other
 * cancels in the core and passes freely, while noise on both together meets
 * the full inductance. Rated 1 A per winding.
 */
export const commonModeChoke: ComponentDefinition = {
  id: 'common-mode-choke',
  ...names('commonModeChoke'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'commonModeChoke' },
  pins: [
    pin('1', '1', IC_PIN_KEY, 0, 0),
    pin('2', '2', IC_PIN_KEY, 0, -4),
    pin('3', '3', IC_PIN_KEY, 3, 0),
    pin('4', '4', IC_PIN_KEY, 3, -4),
  ],
  settings: {},
  electrical: coreWindings(
    [
      { id: 'a', dot: '1', end: '2', turns: 1, resistance: 0.05 },
      { id: 'b', dot: '3', end: '4', turns: 1, resistance: 0.05 },
    ],
    { inductance: 0.01, loss: 10e3 },
  ),
  ratings: {
    maxCurrent: 1,
    ratedChannels: [
      { primitive: 'aSense', nameKey: 'channel.pin.named:1' },
      { primitive: 'bSense', nameKey: 'channel.pin.named:3' },
    ],
    whenDamaged: 'open',
  },
};

/** √2 × 1.2: a winding's peak voltage 20% above its rated RMS. */
const PEAK_MARGIN = Math.SQRT2 * 1.2;

/**
 * A PCB-mount centre-tapped transformer (230 V to 9-0-9 V by default): the
 * primary across P1–P2, and two secondary halves, S1–CT and CT–S2. Its
 * primary and secondary voltages are Settings (RMS).
 */
export const centreTapTransformer: ComponentDefinition = {
  id: 'centre-tap-transformer',
  ...names('centreTapTransformer'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'centreTapTransformer' },
  pins: [
    pin('P1', 'P1', 'pin.primary1', 0, 0),
    pin('P2', 'P2', 'pin.primary2', 4, 0),
    pin('S1', 'S1', 'pin.secondary1', 0, -9),
    pin('CT', 'CT', 'pin.mcu.labelled', 2, -9),
    pin('S2', 'S2', 'pin.secondary2', 4, -9),
  ],
  settings: {
    primaryVoltage: { type: 'number', unit: 'V', default: 230, min: 6, max: 240 },
    secondaryVoltage: { type: 'number', unit: 'V', default: 9, min: 3, max: 30 },
  },
  electrical: (() => {
    const ratio: Param = {
      product: [{ setting: 'secondaryVoltage' }, { inverse: { setting: 'primaryVoltage' } }],
    };
    // Winding resistances that scale as a real 3 VA transformer's do with their voltage.
    const primary: Param = {
      product: [{ setting: 'primaryVoltage' }, { setting: 'primaryVoltage' }, 1000 / 230 ** 2],
    };
    const half: Param = {
      product: [{ setting: 'secondaryVoltage' }, { setting: 'secondaryVoltage' }, 2 / 81],
    };
    return coreWindings(
      [
        { id: 'p', dot: 'P1', end: 'P2', turns: 1, resistance: primary },
        { id: 's1', dot: 'S1', end: 'CT', turns: ratio, resistance: half },
        { id: 's2', dot: 'CT', end: 'S2', turns: ratio, resistance: half },
      ],
      { inductance: 30, loss: 1e6 },
    );
  })(),
  ratings: {
    // The core's volts per turn is the primary's voltage: 20% above its rating (peak) is a Fault.
    maxVoltage: { product: [{ setting: 'primaryVoltage' }, PEAK_MARGIN] },
    ratedPrimitive: 'coreLoss',
    whenDamaged: 'open',
  },
};

/**
 * A miniature audio output transformer (1 kΩ centre-tapped to 8 Ω): a
 * transistor drives the primary, P1–CT–P2, and a speaker goes on S1–S2. The
 * turns ratio is √(1000 / 8), about 11 : 1.
 */
export const audioTransformer: ComponentDefinition = {
  id: 'audio-output-transformer',
  ...names('audioTransformer'),
  category: 'passive',
  group: 'audio',
  geometry: { kind: 'audioTransformer' },
  pins: [
    pin('P1', 'P1', 'pin.primary1', 0, 0),
    pin('CT', 'CT', 'pin.mcu.labelled', 1, 0),
    pin('P2', 'P2', 'pin.primary2', 2, 0),
    pin('S1', 'S1', 'pin.secondary1', 0, -4),
    pin('S2', 'S2', 'pin.secondary2', 2, -4),
  ],
  settings: {},
  electrical: coreWindings(
    [
      { id: 'p1', dot: 'P1', end: 'CT', turns: 0.5, resistance: 30 },
      { id: 'p2', dot: 'CT', end: 'P2', turns: 0.5, resistance: 30 },
      { id: 's', dot: 'S1', end: 'S2', turns: Math.sqrt(8 / 1000), resistance: 0.6 },
    ],
    { inductance: 2, loss: 50e3 },
  ),
  ratings: { maxVoltage: 50, ratedPrimitive: 'coreLoss', whenDamaged: 'open' },
};

// ---------------------------------------------------------------------------
// Reed relay
// ---------------------------------------------------------------------------

/** The reed relay's Pins, as on the DIP-8 package: coil at the Pin 1 end, contacts at the other. */
const REED_RELAY_LABELS = ['COIL+', 'NC', 'NC', 'SW', 'SW', 'NC', 'NC', 'COIL−'];

/**
 * A 5 V DIP-8 reed relay (1 Form A): a 500 Ω coil round a reed switch, with
 * a diode across the coil built in, so its coil has a + end. The contacts
 * close at about 3.75 V and are rated 0.5 A, 100 V.
 */
export const reedRelay: ComponentDefinition = {
  id: 'reed-relay',
  ...names('reedRelay'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'dip', params: { pins: 8, label: 'DIP05-1A72' } },
  pins: dipPins(REED_RELAY_LABELS, new Set([2, 3, 6, 7])),
  settings: {},
  electrical: [
    { id: 'coilResistance', kind: 'resistor', terminals: ['1', '#c'], resistance: 500 },
    { id: 'coil', kind: 'inductor', terminals: ['#c', '8'], inductance: 0.005 },
    {
      id: 'flyback',
      kind: 'diode',
      terminals: ['8', '1'],
      saturationCurrent: 1e-9,
      emissionCoefficient: 1.8,
      seriesResistance: 0.5,
    },
    {
      id: 'contact',
      kind: 'switch',
      terminals: ['4', '5'],
      closed: 0,
      control: { primitive: 'coil', pullIn: 0.0075, dropOut: 0.002 },
    },
  ],
  ratings: {
    maxCurrent: 0.5,
    maxVoltage: 100,
    ratedPrimitive: 'contact',
    whenDamaged: 'open',
    supplies: [{ pin: '1', reference: '8', max: 7.5, maxReverse: 0.5, nameKey: 'channel.supply' }],
  },
};

export const passivePartComponents: readonly ComponentDefinition[] = [
  quartzCrystal,
  watchCrystal,
  ceramicResonator,
  crystalOscillator,
  varistor,
  gasDischargeTube,
  inrushNtc,
  sipResistorArray,
  dipResistorNetwork,
  trimmerCapacitor,
  tuningCapacitor,
  commonModeChoke,
  centreTapTransformer,
  audioTransformer,
  reedRelay,
];

/** How each is drawn on the schematic, and its designator prefix. */
export const PASSIVE_PART_SCHEMATIC: Readonly<Record<string, LibrarySchematic>> = {
  'quartz-crystal': { symbol: 'crystal', prefix: 'Y' },
  'watch-crystal': { symbol: 'crystal', prefix: 'Y' },
  'ceramic-resonator': { block: { name: 'RESONATOR', dip: false }, prefix: 'Y' },
  'crystal-oscillator': { block: { name: 'XO', dip: false }, prefix: 'X' },
  varistor: { symbol: 'varistor', prefix: 'RV' },
  'gas-discharge-tube': { symbol: 'gasDischargeTube', prefix: 'GDT' },
  'inrush-ntc': { symbol: 'thermistor', prefix: 'TH' },
  'sip-resistor-array': { block: { name: 'RN SIP-9', dip: false }, prefix: 'RN' },
  'dip-resistor-network': { block: { name: 'RN DIP-16', dip: true }, prefix: 'RN' },
  'trimmer-capacitor': { symbol: 'variableCapacitor', prefix: 'C' },
  'tuning-capacitor': { symbol: 'variableCapacitor', prefix: 'C' },
  'common-mode-choke': { block: { name: 'CM CHOKE', dip: false }, prefix: 'L' },
  'centre-tap-transformer': { block: { name: 'TRANSFORMER CT', dip: false }, prefix: 'T' },
  'audio-output-transformer': { block: { name: 'AUDIO XFMR', dip: false }, prefix: 'T' },
  'reed-relay': { block: { name: 'REED RELAY', dip: true }, prefix: 'K' },
};
