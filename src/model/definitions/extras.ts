import { opAmpChannel, comparatorChannel, OPAMP, COMPARATOR } from './ics';
import { dipPins } from './logic-sensors';
import { DC_MOTOR, RELAY } from './actuators';
import { WIPER_END } from './components';
import type {
  ComponentDefinition,
  DigitalBlockPrimitive,
  DigitalLogic,
  PinDefinition,
  PrimitiveDefinition,
  StimulusSchema,
} from './types';

/**
 * Fifty more Components for the parts drawer: other batteries, passives,
 * diodes, transistors, regulators, op-amps and comparators, CMOS logic,
 * switches, sensors and an actuator. Every one is built from the closed
 * primitive set (ADR-0005), like the original parts: regulators and the
 * Darlington pair are discrete transistor circuits, the optocoupler is an
 * LED whose current drives a transistor's base, and sensor modules are
 * switches driven by a Stimulus (ADR-0022).
 */

export const pin = (
  id: string,
  name: string,
  nameKey: string,
  x: number,
  z = 0,
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z }, ...(optional && { optional }) });

export const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

// ---------------------------------------------------------------------------
// Power
// ---------------------------------------------------------------------------

/**
 * A Li-ion cell's charge (#246): from 3.0 V empty to 4.2 V full, so each mAh
 * is 3.6 C over 1.2 V. The charge is kept on a small capacitor that a copy of
 * the cell's current fills, scaled down, rather than on a capacitor of
 * thousands of farads in series with it, whose companion conductance would
 * swamp the rest of the matrix. It adds to the source's voltage through a
 * transconductance into a 10 mΩ resistor.
 */
const LI_ION = {
  voltsPerCoulomb: 1.2 / 3.6,
  /** The small capacitor (F) and its leak (Ω): a self-discharge time of about a day. */
  store: 10e-6,
  leak: 10e9,
  /** The level resistor (Ω), part of the cell's internal resistance. */
  level: 0.01,
} as const;

/** A Li-ion cell's capacity, as Elements: the cell's source sits on `#a`, not on the negative Pin. */
function liIonCharge(): PrimitiveDefinition[] {
  return [
    // V(#a) = V(#q) less the level resistor's drop: the charge's voltage, plus the cell current's sense.
    {
      id: 'level',
      kind: 'currentSource',
      terminals: ['negative', '#a'],
      current: 0,
      control: { terminals: ['#q', 'negative'], gain: 1 / LI_ION.level },
    },
    {
      id: 'levelResistor',
      kind: 'resistor',
      terminals: ['#a', 'negative'],
      resistance: LI_ION.level,
    },
    // Charging current I gives V(#a) − V(#q) = I × level; this fills #q at I / (capacity × 3.6 C/mAh / 1.2 V).
    {
      id: 'fill',
      kind: 'currentSource',
      terminals: ['negative', '#q'],
      current: 0,
      control: {
        terminals: ['#a', '#q'],
        gain: {
          quotient: [
            (LI_ION.store * LI_ION.voltsPerCoulomb) / LI_ION.level,
            { setting: 'capacity' },
          ],
        },
      },
    },
    { id: 'charge', kind: 'capacitor', terminals: ['#q', 'negative'], capacitance: LI_ION.store },
    { id: 'leak', kind: 'resistor', terminals: ['#q', 'negative'], resistance: LI_ION.leak },
  ];
}

export function cell(
  id: string,
  key: string,
  voltage: { default: number; min: number; max: number },
  seriesResistance: number,
  /**
   * A Li-ion cell's capacity (mAh, #246): it then charges and discharges
   * during a Run, its voltage moving with the charge it holds (linearly, 3.0 V
   * empty to 4.2 V full). The voltage Setting is where it starts.
   */
  capacity?: { default: number; min: number; max: number },
): ComponentDefinition {
  return {
    id,
    ...names(key),
    category: 'source',
    group: 'power',
    geometry: { kind: 'battery' },
    pins: [pin('positive', '+', 'pin.positive', 0, 0), pin('negative', '−', 'pin.negative', 0, 1)],
    settings: {
      voltage: { type: 'number', unit: 'V', ...voltage },
      ...(capacity && { capacity: { type: 'number', unit: 'mAh', ...capacity } }),
    },
    electrical: [
      {
        id: 'source',
        kind: 'voltageSource',
        terminals: ['positive', capacity ? '#a' : 'negative'],
        voltage: { setting: 'voltage' },
        seriesResistance: capacity ? seriesResistance - LI_ION.level : seriesResistance,
      },
      ...(capacity ? liIonCharge() : []),
    ],
    referencePin: 'negative',
  };
}

/** One AA cell: 1.5 V fresh, down to about 1.2 V nearly flat. */
export const aaBattery = cell('aa-battery', 'aaBattery', { default: 1.5, min: 1.2, max: 1.6 }, 0.2);
/** Four AA cells in a holder: 6 V. */
export const batteryPack = cell(
  'battery-pack-4aa',
  'batteryPack',
  { default: 6, min: 4.8, max: 6.4 },
  0.6,
);
/** A CR2032 coin cell: 3 V with a high internal resistance, so it can light an LED on its own. */
export const coinCell = cell('coin-cell', 'coinCell', { default: 3, min: 2, max: 3.3 }, 15);
/** A single lithium-polymer cell: 3.7 V nominal, 4.2 V full. */
export const lipoBattery = cell(
  'lipo-battery',
  'lipoBattery',
  { default: 3.7, min: 3, max: 4.2 },
  0.1,
  { default: 1000, min: 20, max: 5000 },
);

/** A USB power adapter: a fixed 5 V. */
export const usbSupply: ComponentDefinition = {
  id: 'usb-supply',
  ...names('usbSupply'),
  category: 'source',
  group: 'power',
  geometry: { kind: 'dcSupply' },
  pins: [pin('positive', '+', 'pin.positive', 0, 0), pin('negative', '−', 'pin.negative', 0, 1)],
  settings: {},
  electrical: [
    {
      id: 'source',
      kind: 'voltageSource',
      terminals: ['positive', 'negative'],
      voltage: 5,
      seriesResistance: 0.05,
    },
  ],
  referencePin: 'negative',
};

// ---------------------------------------------------------------------------
// Passives
// ---------------------------------------------------------------------------

/** A ceramic disc capacitor: small values, not polarised, rated 50 V. */
export const ceramicCapacitor: ComponentDefinition = {
  id: 'ceramic-capacitor',
  ...names('ceramicCapacitor'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'capacitor' },
  pins: [pin('1', '1', 'pin.lead1', 0), pin('2', '2', 'pin.lead2', 1)],
  settings: {
    capacitance: { type: 'number', unit: 'F', default: 100e-9, min: 10e-12, max: 470e-9 },
  },
  electrical: [
    { id: 'c', kind: 'capacitor', terminals: ['1', '2'], capacitance: { setting: 'capacitance' } },
  ],
  ratings: { maxVoltage: 50, maxReverseVoltage: 50, whenDamaged: 'open' },
  tolerance: { setting: 'capacitance', fraction: 0.1 },
};

/** A tantalum capacitor: polarised, small for its value, rated 16 V and very little reverse voltage. */
export const tantalumCapacitor: ComponentDefinition = {
  id: 'tantalum-capacitor',
  ...names('tantalumCapacitor'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'capacitor' },
  pins: [pin('positive', '+', 'pin.positive', 0), pin('negative', '−', 'pin.negative', 1)],
  settings: {
    capacitance: { type: 'number', unit: 'F', default: 10e-6, min: 1e-6, max: 100e-6 },
  },
  electrical: [
    {
      id: 'c',
      kind: 'capacitor',
      terminals: ['positive', 'negative'],
      capacitance: { setting: 'capacitance' },
    },
  ],
  ratings: { maxVoltage: 16, maxReverseVoltage: 0.5, whenDamaged: 'short' },
  tolerance: { setting: 'capacitance', fraction: 0.1 },
};

/** A supercapacitor: a farad or more, but only 5.5 V. */
export const supercapacitor: ComponentDefinition = {
  id: 'supercapacitor',
  ...names('supercapacitor'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'capacitor' },
  pins: [pin('positive', '+', 'pin.positive', 0), pin('negative', '−', 'pin.negative', 1)],
  settings: { capacitance: { type: 'number', unit: 'F', default: 1, min: 0.1, max: 10 } },
  electrical: [
    {
      id: 'c',
      kind: 'capacitor',
      terminals: ['positive', 'negative'],
      capacitance: { setting: 'capacitance' },
    },
  ],
  ratings: { maxVoltage: 5.5, maxReverseVoltage: 0.5, ratedPrimitive: 'c', whenDamaged: 'open' },
  tolerance: { setting: 'capacitance', fraction: 0.2 },
};

/** A drum-core inductor with a little winding resistance. */
export const inductor: ComponentDefinition = {
  id: 'inductor',
  ...names('inductor'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'inductor' },
  pins: [pin('1', '1', 'pin.lead1', 0), pin('2', '2', 'pin.lead2', 3)],
  settings: {
    inductance: { type: 'number', unit: 'H', default: 10e-3, min: 10e-6, max: 100e-3 },
  },
  electrical: [
    { id: 'dcr', kind: 'resistor', terminals: ['1', '#w'], resistance: 2 },
    { id: 'l', kind: 'inductor', terminals: ['#w', '2'], inductance: { setting: 'inductance' } },
  ],
  ratings: { maxCurrent: 0.5, ratedPrimitive: 'dcr', whenDamaged: 'open' },
  tolerance: { setting: 'inductance', fraction: 0.1 },
};

export const FUSE_RATINGS = [0.1, 0.25, 0.5, 1] as const;

/** A glass fuse: almost no resistance, and it blows (opens) above its rating. */
export const fuse: ComponentDefinition = {
  id: 'fuse',
  ...names('fuse'),
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'fuse' },
  pins: [pin('1', '1', 'pin.lead1', 0), pin('2', '2', 'pin.lead2', 4)],
  settings: {
    rating: { type: 'number', unit: 'A', default: 0.5, min: 0.1, max: 1, allowed: FUSE_RATINGS },
  },
  electrical: [{ id: 'r', kind: 'resistor', terminals: ['1', '2'], resistance: 0.1 }],
  ratings: { maxCurrent: { setting: 'rating' }, whenDamaged: 'open' },
};

export function pot(id: string, key: string, allowed: readonly number[]): ComponentDefinition {
  return {
    id,
    ...names(key),
    category: 'passive',
    group: 'passives',
    geometry: { kind: 'potentiometer' },
    pins: [
      pin('1', '1', 'pin.end1', 0),
      pin('wiper', 'wiper', 'pin.wiper', 1),
      pin('2', '2', 'pin.end2', 2),
    ],
    settings: {
      resistance: {
        type: 'number',
        unit: 'Ω',
        default: 10e3,
        min: Math.min(...allowed),
        max: Math.max(...allowed),
        allowed,
      },
      wiper: { type: 'number', unit: '', default: 0.5, min: 0, max: 1 },
    },
    electrical: [
      {
        id: 'r1',
        kind: 'resistor',
        terminals: ['1', 'wiper'],
        resistance: {
          sum: [{ product: [{ setting: 'resistance' }, { setting: 'wiper' }] }, WIPER_END],
        },
      },
      {
        id: 'r2',
        kind: 'resistor',
        terminals: ['wiper', '2'],
        resistance: {
          sum: [
            { product: [{ setting: 'resistance' }, { complement: { setting: 'wiper' } }] },
            WIPER_END,
          ],
        },
      },
    ],
    ratings: { maxPower: 0.25, whenDamaged: 'open' },
    tolerance: { setting: 'resistance', fraction: 0.2 },
  };
}

/** A small trimmer, set once with a screwdriver. */
export const trimmerPotentiometer = pot(
  'trimmer-potentiometer',
  'trimmerPotentiometer',
  [1e3, 10e3, 100e3, 1e6],
);
/** A slide potentiometer (a fader). */
export const slidePotentiometer = pot(
  'slide-potentiometer',
  'slidePotentiometer',
  [10e3, 50e3, 100e3],
);

// ---------------------------------------------------------------------------
// Diodes
// ---------------------------------------------------------------------------

export function axialDiode(
  id: string,
  key: string,
  model: {
    saturationCurrent: number;
    emissionCoefficient: number;
    seriesResistance: number;
    breakdownVoltage: number;
    maxCurrent: number;
    maxReverseVoltage: number;
  },
  glass: boolean,
): ComponentDefinition {
  return {
    id,
    ...names(key),
    category: 'semiconductor',
    group: 'semiconductors',
    geometry: { kind: 'axialDiode', params: { glass } },
    pins: [pin('anode', 'A', 'pin.diodeAnode', 0), pin('cathode', 'K', 'pin.diodeCathode', 4)],
    settings: {},
    electrical: [
      {
        id: 'd',
        kind: 'diode',
        terminals: ['anode', 'cathode'],
        saturationCurrent: model.saturationCurrent,
        emissionCoefficient: model.emissionCoefficient,
        seriesResistance: model.seriesResistance,
        breakdownVoltage: model.breakdownVoltage,
        breakdownCurrent: 1e-5,
      },
    ],
    ratings: {
      maxCurrent: model.maxCurrent,
      maxReverseVoltage: model.maxReverseVoltage,
      whenDamaged: 'open',
    },
  };
}

/** 1N5819 Schottky: about 0.3 V forward, for low-loss rectifying and reverse-polarity protection. */
export const schottkyDiode = axialDiode(
  'schottky-diode',
  'schottkyDiode',
  {
    saturationCurrent: 1e-5,
    emissionCoefficient: 1.1,
    seriesResistance: 0.05,
    breakdownVoltage: 45,
    maxCurrent: 1,
    maxReverseVoltage: 40,
  },
  false,
);
/** 1N34A germanium: about 0.3 V forward at small currents, the crystal-radio detector. */
export const germaniumDiode = axialDiode(
  'germanium-diode',
  'germaniumDiode',
  {
    saturationCurrent: 2e-7,
    emissionCoefficient: 1.3,
    seriesResistance: 5,
    breakdownVoltage: 75,
    maxCurrent: 0.05,
    maxReverseVoltage: 60,
  },
  true,
);
/** 1N5408: a 3 A rectifier. */
export const rectifierDiode3a = axialDiode(
  'rectifier-diode-3a',
  'rectifierDiode3a',
  {
    saturationCurrent: 1e-8,
    emissionCoefficient: 1.8,
    seriesResistance: 0.02,
    breakdownVoltage: 1100,
    maxCurrent: 3,
    maxReverseVoltage: 1000,
  },
  false,
);

// ---------------------------------------------------------------------------
// Transistors
// ---------------------------------------------------------------------------

export interface BjtSpec {
  polarity: 'npn' | 'pnp';
  saturationCurrent: number;
  beta: number;
  maxCurrent: number;
  maxVoltage: number;
  maxPower: number;
}

/** A single transistor; `order` is the legs left to right looking at the face. */
export function bjt(
  id: string,
  key: string,
  spec: BjtSpec,
  geometry: { kind: string; label: string },
  order: readonly ('collector' | 'base' | 'emitter')[],
): ComponentDefinition {
  const legs = {
    collector: ['C', 'pin.collector'],
    base: ['B', 'pin.base'],
    emitter: ['E', 'pin.emitter'],
  } as const;
  return {
    id,
    ...names(key),
    category: 'semiconductor',
    group: 'semiconductors',
    geometry: { kind: geometry.kind, params: { label: geometry.label } },
    pins: order.map((leg, i) => pin(leg, legs[leg][0], legs[leg][1], i)),
    settings: {},
    electrical: [
      {
        id: 'q',
        kind: 'bjt',
        terminals: ['collector', 'base', 'emitter'],
        polarity: spec.polarity,
        saturationCurrent: spec.saturationCurrent,
        forwardBeta: spec.beta,
        reverseBeta: 1,
      },
    ],
    ratings: {
      maxCurrent: spec.maxCurrent,
      maxVoltage: spec.maxVoltage,
      maxPower: spec.maxPower,
      whenDamaged: 'open',
    },
  };
}

export const CBE = ['collector', 'base', 'emitter'] as const;
export const EBC = ['emitter', 'base', 'collector'] as const;
export const BCE = ['base', 'collector', 'emitter'] as const;
export const ECB = ['emitter', 'collector', 'base'] as const;

export const bc547 = bjt(
  'bc547-transistor',
  'bc547',
  {
    polarity: 'npn',
    saturationCurrent: 1.8e-14,
    beta: 300,
    maxCurrent: 0.1,
    maxVoltage: 45,
    maxPower: 0.5,
  },
  { kind: 'to92', label: 'BC547' },
  CBE,
);
export const bc557 = bjt(
  'bc557-transistor',
  'bc557',
  {
    polarity: 'pnp',
    saturationCurrent: 2e-14,
    beta: 250,
    maxCurrent: 0.1,
    maxVoltage: 45,
    maxPower: 0.5,
  },
  { kind: 'to92', label: 'BC557' },
  CBE,
);
export const transistor2n2222 = bjt(
  '2n2222-transistor',
  'transistor2n2222',
  {
    polarity: 'npn',
    saturationCurrent: 1.4e-14,
    beta: 150,
    maxCurrent: 0.8,
    maxVoltage: 40,
    maxPower: 0.5,
  },
  { kind: 'to92', label: '2N2222' },
  EBC,
);
export const bd139 = bjt(
  'bd139-transistor',
  'bd139',
  {
    polarity: 'npn',
    saturationCurrent: 5e-14,
    beta: 100,
    maxCurrent: 1.5,
    maxVoltage: 80,
    maxPower: 12.5,
  },
  { kind: 'to220', label: 'BD139' },
  ECB,
);

/** A Darlington pair in a TO-220 package: two transistors, gain about 1000, with base resistors. */
export function darlington(
  id: string,
  key: string,
  polarity: 'npn' | 'pnp',
  label: string,
  kind = 'to220',
) {
  const def: ComponentDefinition = {
    id,
    ...names(key),
    category: 'semiconductor',
    group: 'semiconductors',
    geometry: { kind, params: { label } },
    pins: BCE.map((leg, i) =>
      pin(
        leg,
        leg[0]!.toUpperCase(),
        leg === 'base' ? 'pin.base' : leg === 'collector' ? 'pin.collector' : 'pin.emitter',
        i,
      ),
    ),
    settings: {},
    electrical: [
      {
        id: 'q1',
        kind: 'bjt',
        terminals: ['collector', 'base', '#e1'],
        polarity,
        saturationCurrent: 1e-14,
        forwardBeta: 50,
        reverseBeta: 1,
      },
      {
        id: 'q',
        kind: 'bjt',
        terminals: ['collector', '#e1', 'emitter'],
        polarity,
        saturationCurrent: 1e-13,
        forwardBeta: 40,
        reverseBeta: 1,
      },
      { id: 'r1', kind: 'resistor', terminals: ['base', '#e1'], resistance: 8e3 },
      { id: 'r2', kind: 'resistor', terminals: ['#e1', 'emitter'], resistance: 120 },
    ],
    ratings: {
      maxCurrent: 5,
      maxVoltage: 60,
      maxPower: 65,
      ratedPrimitive: 'q',
      whenDamaged: 'open',
    },
  };
  return def;
}

export const tip120 = darlington('darlington-npn', 'tip120', 'npn', 'TIP120');
export const tip125 = darlington('darlington-pnp', 'tip125', 'pnp', 'TIP125');

// ---------------------------------------------------------------------------
// Voltage regulators: a zener reference and an emitter-follower pass transistor
// ---------------------------------------------------------------------------

export function regulator(
  id: string,
  key: string,
  output: number,
  label: string,
  maxCurrent: number,
  kind = 'to220',
): ComponentDefinition {
  return {
    id,
    ...names(key),
    category: 'ic',
    group: 'power',
    geometry: { kind, params: { label } },
    pins: [
      pin('input', 'IN', 'pin.regulatorInput', 0),
      pin('ground', 'GND', 'pin.ground', 1),
      pin('output', 'OUT', 'pin.output', 2),
    ],
    settings: {},
    electrical: [
      // Bias for the reference and the pass transistor's base.
      { id: 'bias', kind: 'resistor', terminals: ['input', '#ref'], resistance: 470 },
      {
        id: 'zener',
        kind: 'diode',
        terminals: ['ground', '#ref'],
        saturationCurrent: 1e-14,
        emissionCoefficient: 1,
        seriesResistance: 1,
        // Plus one base–emitter drop: the output sits a Vbe below the reference.
        breakdownVoltage: output + 0.62,
        breakdownCurrent: 1e-3,
      },
      {
        id: 'pass',
        kind: 'bjt',
        terminals: ['input', '#ref', 'output'],
        polarity: 'npn',
        saturationCurrent: 1e-13,
        forwardBeta: 400,
        reverseBeta: 1,
      },
      // A small internal load keeps the output defined with nothing connected.
      { id: 'bleed', kind: 'resistor', terminals: ['output', 'ground'], resistance: 10e3 },
    ],
    ratings: {
      maxCurrent,
      maxVoltage: 35,
      maxPower: 15,
      ratedPrimitive: 'pass',
      whenDamaged: 'open',
    },
  };
}

export const regulator7805 = regulator('regulator-7805', 'regulator7805', 5, '7805', 1.5);
export const regulator7809 = regulator('regulator-7809', 'regulator7809', 9, '7809', 1.5);
export const regulator3v3 = regulator('regulator-3v3', 'regulator3v3', 3.3, 'LD33', 0.8);

// ---------------------------------------------------------------------------
// Op-amps and comparators
// ---------------------------------------------------------------------------

export const ALL_BUT = (n: number, power: readonly number[]) =>
  new Set(Array.from({ length: n }, (_, i) => i + 1).filter((p) => !power.includes(p)));

/** LM358: two op-amps in one 8-pin package, running from a single supply. */
export const dualOpAmp: ComponentDefinition = {
  id: 'dual-op-amp',
  ...names('dualOpAmp'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 8, label: 'LM358' } },
  pins: dipPins(['1OUT', '1IN−', '1IN+', 'GND', '2IN+', '2IN−', '2OUT', 'VCC'], ALL_BUT(8, [4, 8])),
  settings: {},
  electrical: [
    ...opAmpChannel('1', { inp: '3', inm: '2', out: '1', vpos: '8', vneg: '4' }),
    ...opAmpChannel('2', { inp: '5', inm: '6', out: '7', vpos: '8', vneg: '4' }),
  ],
  ratings: {
    maxCurrent: OPAMP.maxOutputCurrent,
    ratedChannels: [
      { primitive: 'out1', nameKey: 'channel.output1' },
      { primitive: 'out2', nameKey: 'channel.output2' },
    ],
    whenDamaged: 'open',
  },
};

/** LM324: four op-amps in a 14-pin package. */
export const quadOpAmp: ComponentDefinition = {
  id: 'quad-op-amp',
  ...names('quadOpAmp'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 14, label: 'LM324' } },
  pins: dipPins(
    [
      '1OUT',
      '1IN−',
      '1IN+',
      'VCC',
      '2IN+',
      '2IN−',
      '2OUT',
      '3OUT',
      '3IN−',
      '3IN+',
      'GND',
      '4IN+',
      '4IN−',
      '4OUT',
    ],
    ALL_BUT(14, [4, 11]),
  ),
  settings: {},
  electrical: [
    ...opAmpChannel('1', { inp: '3', inm: '2', out: '1', vpos: '4', vneg: '11' }),
    ...opAmpChannel('2', { inp: '5', inm: '6', out: '7', vpos: '4', vneg: '11' }),
    ...opAmpChannel('3', { inp: '10', inm: '9', out: '8', vpos: '4', vneg: '11' }),
    ...opAmpChannel('4', { inp: '12', inm: '13', out: '14', vpos: '4', vneg: '11' }),
  ],
  ratings: {
    maxCurrent: OPAMP.maxOutputCurrent,
    ratedChannels: [1, 2, 3, 4].map((n) => ({
      primitive: `out${n}`,
      nameKey: n <= 2 ? `channel.output${n}` : 'channel.output',
    })),
    whenDamaged: 'open',
  },
};

/** LM339: four open-collector comparators in a 14-pin package. */
export const quadComparator: ComponentDefinition = {
  id: 'quad-comparator',
  ...names('quadComparator'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 14, label: 'LM339' } },
  pins: dipPins(
    [
      '2OUT',
      '1OUT',
      'VCC',
      '1IN−',
      '1IN+',
      '2IN−',
      '2IN+',
      '3IN−',
      '3IN+',
      '4IN−',
      '4IN+',
      'GND',
      '4OUT',
      '3OUT',
    ],
    ALL_BUT(14, [3, 12]),
  ),
  settings: {},
  electrical: [
    ...comparatorChannel(1, { inp: '5', inm: '4', out: '2' }, { vcc: '3', gnd: '12' }),
    ...comparatorChannel(2, { inp: '7', inm: '6', out: '1' }, { vcc: '3', gnd: '12' }),
    ...comparatorChannel(3, { inp: '9', inm: '8', out: '14' }, { vcc: '3', gnd: '12' }),
    ...comparatorChannel(4, { inp: '11', inm: '10', out: '13' }, { vcc: '3', gnd: '12' }),
  ],
  ratings: {
    maxCurrent: COMPARATOR.maxOutputCurrent,
    ratedChannels: [1, 2, 3, 4].map((n) => ({
      primitive: `q${n}`,
      nameKey: n <= 2 ? `channel.output${n}` : 'channel.output',
    })),
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// NE556 dual timer
// ---------------------------------------------------------------------------

function timerHalf(
  n: string,
  p: {
    gnd: string;
    trig: string;
    out: string;
    reset: string;
    ctrl: string;
    thr: string;
    dis: string;
    vcc: string;
  },
): PrimitiveDefinition[] {
  const low = `#low${n}`;
  return [
    { id: `divider1_${n}`, kind: 'resistor', terminals: [p.vcc, p.ctrl], resistance: 5000 },
    { id: `divider2_${n}`, kind: 'resistor', terminals: [p.ctrl, low], resistance: 5000 },
    { id: `divider3_${n}`, kind: 'resistor', terminals: [low, p.gnd], resistance: 5000 },
    { id: `resetPullUp${n}`, kind: 'resistor', terminals: [p.reset, p.vcc], resistance: 100e3 },
    {
      id: `control${n}`,
      kind: 'digitalBlock',
      logic: 'timer555',
      inputs: {
        threshold: { terminal: p.thr, against: p.ctrl },
        trigger: { terminal: p.trig, against: low, inverted: true },
        reset: { terminal: p.reset },
      },
      outputs: { out: { terminal: p.out }, discharge: { terminal: p.dis, type: 'openDrain' } },
      power: { vcc: p.vcc, gnd: p.gnd },
      propagationDelay: 100e-9,
      outputResistance: 10,
    },
  ];
}

export const dualTimer556: ComponentDefinition = {
  id: 'dual-timer-556',
  ...names('dualTimer556'),
  category: 'ic',
  group: 'logic',
  geometry: { kind: 'dip', params: { pins: 14, label: 'NE556' } },
  pins: dipPins(
    [
      '1DIS',
      '1THR',
      '1CTRL',
      '1RST',
      '1OUT',
      '1TRIG',
      'GND',
      '2TRIG',
      '2OUT',
      '2RST',
      '2CTRL',
      '2THR',
      '2DIS',
      'VCC',
    ],
    new Set([1, 3, 4, 5, 9, 10, 11, 13, 2, 6, 8, 12]),
  ),
  settings: {},
  electrical: [
    ...timerHalf('1', {
      gnd: '7',
      vcc: '14',
      dis: '1',
      thr: '2',
      ctrl: '3',
      reset: '4',
      out: '5',
      trig: '6',
    }),
    ...timerHalf('2', {
      gnd: '7',
      vcc: '14',
      trig: '8',
      out: '9',
      reset: '10',
      ctrl: '11',
      thr: '12',
      dis: '13',
    }),
  ],
};

// ---------------------------------------------------------------------------
// ULN2003 Darlington array and PC817 optocoupler
// ---------------------------------------------------------------------------

export const darlingtonArray: ComponentDefinition = {
  id: 'darlington-array',
  ...names('darlingtonArray'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 16, label: 'ULN2003' } },
  pins: dipPins(
    [
      '1B',
      '2B',
      '3B',
      '4B',
      '5B',
      '6B',
      '7B',
      'GND',
      'COM',
      '7C',
      '6C',
      '5C',
      '4C',
      '3C',
      '2C',
      '1C',
    ],
    ALL_BUT(16, [8]),
  ),
  settings: {},
  electrical: Array.from({ length: 7 }, (_, i): PrimitiveDefinition[] => {
    const n = i + 1;
    const input = String(n);
    const output = String(17 - n);
    return [
      { id: `rin${n}`, kind: 'resistor', terminals: [input, `#b${n}`], resistance: 2.7e3 },
      { id: `rbe${n}`, kind: 'resistor', terminals: [`#b${n}`, '8'], resistance: 7.2e3 },
      {
        id: `qa${n}`,
        kind: 'bjt',
        terminals: [output, `#b${n}`, `#e${n}`],
        polarity: 'npn',
        saturationCurrent: 1e-14,
        forwardBeta: 50,
        reverseBeta: 1,
      },
      {
        id: `q${n}`,
        kind: 'bjt',
        terminals: [output, `#e${n}`, '8'],
        polarity: 'npn',
        saturationCurrent: 1e-13,
        forwardBeta: 40,
        reverseBeta: 1,
      },
      { id: `rbe2_${n}`, kind: 'resistor', terminals: [`#e${n}`, '8'], resistance: 3e3 },
      // Flyback diode from each output to COM, for relay and motor coils.
      {
        id: `clamp${n}`,
        kind: 'diode',
        terminals: [output, '9'],
        saturationCurrent: 1e-9,
        emissionCoefficient: 1.9,
        seriesResistance: 0.5,
      },
    ];
  }).flat(),
  ratings: {
    maxCurrent: 0.5,
    ratedChannels: Array.from({ length: 7 }, (_, i) => ({
      primitive: `q${i + 1}`,
      nameKey: 'channel.output',
    })),
    whenDamaged: 'open',
  },
};

/** Sense resistor in series with the optocoupler's LED (Ω): its voltage drives the transistor. */
const OPTO_SENSE = 10;
/** Current transfer ratio: collector current per LED current. */
const OPTO_CTR = 1;
const OPTO_BETA = 200;

export const optocoupler: ComponentDefinition = {
  id: 'optocoupler',
  ...names('optocoupler'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 4, label: 'PC817' } },
  pins: dipPins(['A', 'K', 'E', 'C']),
  settings: {},
  electrical: [
    {
      id: 'd',
      kind: 'diode',
      terminals: ['1', '#k'],
      saturationCurrent: 1e-18,
      emissionCoefficient: 1.7,
      seriesResistance: 2,
    },
    { id: 'sense', kind: 'resistor', terminals: ['#k', '2'], resistance: OPTO_SENSE },
    {
      id: 'photo',
      kind: 'currentSource',
      terminals: ['4', '#b'],
      current: 0,
      control: { terminals: ['#k', '2'], gain: OPTO_CTR / (OPTO_SENSE * OPTO_BETA) },
    },
    { id: 'bleed', kind: 'resistor', terminals: ['#b', '3'], resistance: 1e6 },
    {
      id: 'q',
      kind: 'bjt',
      terminals: ['4', '#b', '3'],
      polarity: 'npn',
      saturationCurrent: 1e-14,
      forwardBeta: OPTO_BETA,
      reverseBeta: 1,
    },
  ],
  ratings: {
    maxCurrent: 0.05,
    ratedChannels: [
      { primitive: 'd', nameKey: 'channel.input' },
      { primitive: 'q', nameKey: 'channel.output' },
    ],
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// Logic
// ---------------------------------------------------------------------------

const CMOS_DELAY = 60e-9;
const CMOS_OUTPUT_RESISTANCE = 200;

export function cmosGate(
  id: string,
  logic: DigitalLogic,
  inputs: readonly string[],
  output: string,
  power: { vcc: string; gnd: string },
  cmos: boolean,
): DigitalBlockPrimitive {
  return {
    id,
    kind: 'digitalBlock',
    logic,
    inputs: Object.fromEntries(inputs.map((p, i) => [i === 0 ? 'a' : 'b', { terminal: p }])),
    outputs: { y: { terminal: output } },
    power,
    propagationDelay: cmos ? CMOS_DELAY : 10e-9,
    outputResistance: cmos ? CMOS_OUTPUT_RESISTANCE : 50,
  };
}

/** The CD4011/4001/4081/4071/4070 pinout: outputs on 3, 4, 10 and 11. */
export const CD40_LABELS = [
  '1A',
  '1B',
  '1Y',
  '2Y',
  '2A',
  '2B',
  'VSS',
  '3A',
  '3B',
  '3Y',
  '4Y',
  '4A',
  '4B',
  'VDD',
];
export const CD40_GATES = [
  ['1', '2', '3'],
  ['5', '6', '4'],
  ['8', '9', '10'],
  ['12', '13', '11'],
] as const;

export function cmosQuad(
  id: string,
  key: string,
  logic: DigitalLogic,
  label: string,
): ComponentDefinition {
  return {
    id,
    ...names(key),
    category: 'ic',
    group: 'logic',
    geometry: { kind: 'dip', params: { pins: 14, label } },
    pins: dipPins(CD40_LABELS, ALL_BUT(14, [7, 14])),
    settings: {},
    electrical: CD40_GATES.map(([a, b, y], i) =>
      cmosGate(`g${i + 1}`, logic, [a, b], y, { vcc: '14', gnd: '7' }, true),
    ),
  };
}

export const cd4011 = cmosQuad('cd4011-nand', 'cd4011', 'nand', 'CD4011');
export const cd4001 = cmosQuad('cd4001-nor', 'cd4001', 'nor', 'CD4001');
export const cd4081 = cmosQuad('cd4081-and', 'cd4081', 'and', 'CD4081');
export const cd4071 = cmosQuad('cd4071-or', 'cd4071', 'or', 'CD4071');
export const cd4070 = cmosQuad('cd4070-xor', 'cd4070', 'xor', 'CD4070');

export const HEX_INVERTER_LABELS = [
  '1A',
  '1Y',
  '2A',
  '2Y',
  '3A',
  '3Y',
  'GND',
  '4Y',
  '4A',
  '5Y',
  '5A',
  '6Y',
  '6A',
  'VCC',
];
export const HEX_INVERTERS = [
  ['1', '2'],
  ['3', '4'],
  ['5', '6'],
  ['9', '8'],
  ['11', '10'],
  ['13', '12'],
] as const;

export function hexInverter(
  id: string,
  key: string,
  label: string,
  cmos: boolean,
): ComponentDefinition {
  return {
    id,
    ...names(key),
    category: 'ic',
    group: 'logic',
    geometry: { kind: 'dip', params: { pins: 14, label } },
    pins: dipPins(HEX_INVERTER_LABELS, ALL_BUT(14, [7, 14])),
    settings: {},
    electrical: HEX_INVERTERS.map(([a, y], i) =>
      cmosGate(`g${i + 1}`, 'not', [a], y, { vcc: '14', gnd: '7' }, cmos),
    ),
  };
}

/** 74HC14: six inverters with Schmitt-trigger inputs (the logic inputs already have hysteresis). */
export const schmittInverter = hexInverter('schmitt-inverter', 'schmittInverter', '74HC14', false);
export const cd4069 = hexInverter('cd4069-not', 'cd4069', 'CD4069', true);

// ---------------------------------------------------------------------------
// Switches
// ---------------------------------------------------------------------------

/** A slide switch (SPDT): the common Pin joins Pin 1 when off and Pin 2 when on. */
export const slideSwitch: ComponentDefinition = {
  id: 'slide-switch',
  ...names('slideSwitch'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'slideSwitch' },
  pins: [
    pin('1', '1', 'pin.side1', 0, 0, true),
    pin('common', 'C', 'pin.common', 1),
    pin('2', '2', 'pin.side2', 2, 0, true),
  ],
  settings: { on: { type: 'boolean', default: false } },
  electrical: [
    {
      id: 's1',
      kind: 'switch',
      terminals: ['common', '1'],
      closed: { complement: { flag: 'on' } },
    },
    { id: 's2', kind: 'switch', terminals: ['common', '2'], closed: { flag: 'on' } },
  ],
};

/** Four tiny switches in a DIP package; each joins the Pins facing each other across it. */
export const dipSwitch: ComponentDefinition = {
  id: 'dip-switch',
  ...names('dipSwitch'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'dip', params: { pins: 8, label: 'ON 1234' } },
  pins: dipPins(['1', '2', '3', '4', '4', '3', '2', '1'], ALL_BUT(8, [])),
  settings: {
    on1: { type: 'boolean', default: false },
    on2: { type: 'boolean', default: false },
    on3: { type: 'boolean', default: false },
    on4: { type: 'boolean', default: false },
  },
  electrical: [1, 2, 3, 4].map((n) => ({
    id: `s${n}`,
    kind: 'switch' as const,
    terminals: [String(n), String(9 - n)] as const,
    closed: { flag: `on${n}` },
  })),
};

const TILT: StimulusSchema = { type: 'number', unit: '°', default: 0, min: 0, max: 90, step: 5 };

/** A ball tilt switch: closed while upright, open once tipped past about 45°. */
export const tiltSwitch: ComponentDefinition = {
  id: 'tilt-switch',
  ...names('tiltSwitch'),
  category: 'sensor',
  group: 'switches',
  geometry: { kind: 'tiltSwitch' },
  pins: [pin('1', '1', 'pin.lead1', 0), pin('2', '2', 'pin.lead2', 2)],
  settings: {},
  stimuli: { tilt: TILT },
  electrical: [
    {
      id: 's',
      kind: 'switch',
      terminals: ['1', '2'],
      closed: 0,
      stimulus: 'tilt',
      threshold: { closeAtOrBelow: 30, openAbove: 45 },
    },
  ],
};

/** A lever microswitch: its contacts close while the lever is held down, like a push button. */
export const limitSwitch: ComponentDefinition = {
  id: 'limit-switch',
  ...names('limitSwitch'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'slideSwitch', params: { lever: true } },
  pins: [pin('1', '1', 'pin.side1', 0), pin('2', '2', 'pin.side2', 2)],
  settings: {},
  stimuli: { pressed: { type: 'boolean', default: false } },
  electrical: [{ id: 's', kind: 'switch', terminals: ['1', '2'], closed: 0, stimulus: 'pressed' }],
};

/** A relay with a 12 V coil (about 400 Ω). */
export const relay12v: ComponentDefinition = {
  id: 'relay-12v',
  ...names('relay12v'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'relay' },
  pins: [
    pin('coil1', 'C1', 'pin.coil1', 0),
    pin('coil2', 'C2', 'pin.coil2', 4),
    pin('com', 'COM', 'pin.relayCommon', 0, -3),
    pin('nc', 'NC', 'pin.normallyClosed', 2, -3, true),
    pin('no', 'NO', 'pin.normallyOpen', 4, -3, true),
  ],
  settings: {},
  electrical: [
    { id: 'coilResistance', kind: 'resistor', terminals: ['coil1', '#c'], resistance: 400 },
    { id: 'coil', kind: 'inductor', terminals: ['#c', 'coil2'], inductance: 0.4 },
    { id: 'coilLoss', kind: 'resistor', terminals: ['#c', 'coil2'], resistance: 20e3 },
    ...(['no', 'nc'] as const).map((contact): PrimitiveDefinition => ({
      id: contact,
      kind: 'switch',
      terminals: ['com', contact],
      closed: contact === 'nc' ? 1 : 0,
      control: {
        primitive: 'coil',
        pullIn: 9 / 400,
        dropOut: 1.2 / 400,
        ...(contact === 'nc' && { normallyClosed: true }),
      },
    })),
  ],
  ratings: { maxCurrent: RELAY.contactCurrent, ratedPrimitive: 'no', whenDamaged: 'open' },
};

// ---------------------------------------------------------------------------
// Sensors
// ---------------------------------------------------------------------------

export function resistiveSensor(
  id: string,
  key: string,
  stimulus: string,
  schema: StimulusSchema,
  curve: { r0: number; x0: number; gamma: number; min: number; max: number },
  shape: string,
): ComponentDefinition {
  return {
    id,
    ...names(key),
    category: 'sensor',
    group: 'sensors',
    geometry: { kind: 'stripSensor', params: { shape } },
    pins: [pin('1', '1', 'pin.lead1', 0), pin('2', '2', 'pin.lead2', 2)],
    settings: {},
    stimuli: { [stimulus]: schema },
    electrical: [
      {
        id: 'r',
        kind: 'resistor',
        terminals: ['1', '2'],
        resistance: curve.r0,
        response: { stimulus, curve: { type: 'power', ...curve } },
      },
    ],
  };
}

/** A flex sensor: about 25 kΩ flat, rising to about 100 kΩ bent through 90°. */
export const flexSensor = resistiveSensor(
  'flex-sensor',
  'flexSensor',
  'bend',
  { type: 'number', unit: '°', default: 1, min: 1, max: 90, step: 1 },
  { r0: 25e3, x0: 1, gamma: -0.31, min: 25e3, max: 125e3 },
  'flex',
);
/** A force-sensitive resistor: very high resistance untouched, falling as it is pressed. */
export const forceSensor = resistiveSensor(
  'force-sensor',
  'forceSensor',
  'force',
  { type: 'number', unit: 'N', default: 0.01, min: 0.01, max: 100, step: 0.1, logarithmic: true },
  { r0: 10e3, x0: 1, gamma: 0.9, min: 250, max: 1e7 },
  'pad',
);
/** A soil moisture probe: dry soil barely conducts, wet soil does. */
export const soilMoistureSensor = resistiveSensor(
  'soil-moisture-sensor',
  'soilMoistureSensor',
  'moisture',
  { type: 'number', unit: '%', default: 10, min: 1, max: 100, step: 1 },
  { r0: 100e3, x0: 1, gamma: 1, min: 1e3, max: 1e6 },
  'fork',
);

/** A PTC thermistor: its resistance rises with temperature (1 kΩ at 25 °C). */
export const ptcThermistor: ComponentDefinition = {
  id: 'ptc-thermistor',
  ...names('ptcThermistor'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'thermistor' },
  pins: [pin('1', '1', 'pin.lead1', 0), pin('2', '2', 'pin.lead2', 2)],
  settings: {},
  stimuli: {
    temperature: { type: 'number', unit: '°C', default: 25, min: -20, max: 100, step: 1 },
  },
  electrical: [
    {
      id: 'r',
      kind: 'resistor',
      terminals: ['1', '2'],
      resistance: 1e3,
      response: { stimulus: 'temperature', curve: { type: 'beta', r25: 1e3, beta: -2500 } },
    },
  ],
};

/** A 3-pin sensor module: supply, ground and a digital output. */
export function sensorModule(
  id: string,
  key: string,
  style: string,
  stimulus: string,
  schema: StimulusSchema,
  output: 'activeHigh' | 'activeLow',
  threshold: { closeAtOrBelow: number; openAbove: number },
  look: { readonly label?: string; readonly pcb?: string } = {},
): ComponentDefinition {
  return {
    id,
    ...names(key),
    category: 'sensor',
    group: 'sensors',
    geometry: { kind: 'sensorModule', params: { style, ...look } },
    pins: [
      pin('vcc', 'VCC', 'pin.supply', 0),
      pin('gnd', 'GND', 'pin.ground', 1),
      pin('out', 'OUT', 'pin.output', 2),
    ],
    settings: {},
    stimuli: { [stimulus]: schema },
    electrical: [
      // The module's own supply current.
      { id: 'draw', kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: 2e3 },
      output === 'activeHigh'
        ? { id: 'pull', kind: 'resistor', terminals: ['out', 'gnd'], resistance: 10e3 }
        : { id: 'pull', kind: 'resistor', terminals: ['vcc', 'out'], resistance: 10e3 },
      {
        id: 's',
        kind: 'switch',
        terminals: output === 'activeHigh' ? ['vcc', 'out'] : ['out', 'gnd'],
        closed: 0,
        stimulus,
        threshold,
      },
    ],
  };
}

/** A PIR motion sensor: output high while someone moves within about 5 m. */
export const pirSensor = sensorModule(
  'pir-sensor',
  'pirSensor',
  'pir',
  'distance',
  { type: 'number', unit: 'cm', default: 800, min: 10, max: 1000, step: 10 },
  'activeHigh',
  { closeAtOrBelow: 500, openAbove: 550 },
);
/** A sound sensor module: output high when it is loud (a clap). */
export const soundSensor = sensorModule(
  'sound-sensor',
  'soundSensor',
  'mic',
  'quietness',
  { type: 'number', unit: '%', default: 100, min: 0, max: 100, step: 1 },
  'activeHigh',
  { closeAtOrBelow: 40, openAbove: 50 },
);
/** An infrared obstacle sensor: output pulled low when something is within 10 cm. */
export const irObstacleSensor = sensorModule(
  'ir-obstacle-sensor',
  'irObstacleSensor',
  'ir',
  'distance',
  { type: 'number', unit: 'cm', default: 30, min: 1, max: 50, step: 1 },
  'activeLow',
  { closeAtOrBelow: 10, openAbove: 12 },
);

// ---------------------------------------------------------------------------
// Actuators
// ---------------------------------------------------------------------------

/** A coin vibration motor: a small DC motor with an off-centre weight. */
export const vibrationMotor: ComponentDefinition = {
  id: 'vibration-motor',
  ...names('vibrationMotor'),
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'dcMotor' },
  pins: [pin('positive', '+', 'pin.positive', 0), pin('negative', '−', 'pin.negative', 3)],
  settings: {},
  electrical: [
    { id: 'armature', kind: 'resistor', terminals: ['positive', '#a'], resistance: 40 },
    { id: 'winding', kind: 'inductor', terminals: ['#a', '#b'], inductance: 0.002 },
    { id: 'loss', kind: 'resistor', terminals: ['#a', '#b'], resistance: 2200 },
    {
      id: 'emf',
      kind: 'capacitor',
      terminals: ['#b', 'negative'],
      capacitance: DC_MOTOR.inertia / 4 / DC_MOTOR.motorConstant ** 2,
    },
    {
      id: 'friction',
      kind: 'resistor',
      terminals: ['#b', 'negative'],
      resistance: DC_MOTOR.motorConstant ** 2 / (DC_MOTOR.friction * 2),
    },
  ],
  ratings: { maxCurrent: 0.2, ratedPrimitive: 'armature', whenDamaged: 'open' },
};

/** The fifty extra Components, in parts-drawer order within each group. */
export const extraComponents: readonly ComponentDefinition[] = [
  aaBattery,
  batteryPack,
  coinCell,
  lipoBattery,
  usbSupply,
  regulator7805,
  regulator7809,
  regulator3v3,
  ceramicCapacitor,
  tantalumCapacitor,
  supercapacitor,
  inductor,
  fuse,
  trimmerPotentiometer,
  slidePotentiometer,
  schottkyDiode,
  germaniumDiode,
  rectifierDiode3a,
  bc547,
  bc557,
  transistor2n2222,
  bd139,
  tip120,
  tip125,
  dualOpAmp,
  quadOpAmp,
  quadComparator,
  darlingtonArray,
  optocoupler,
  dualTimer556,
  schmittInverter,
  cd4011,
  cd4001,
  cd4081,
  cd4071,
  cd4070,
  cd4069,
  slideSwitch,
  dipSwitch,
  tiltSwitch,
  limitSwitch,
  relay12v,
  flexSensor,
  forceSensor,
  soilMoistureSensor,
  ptcThermistor,
  pirSensor,
  soundSensor,
  irObstacleSensor,
  vibrationMotor,
];
