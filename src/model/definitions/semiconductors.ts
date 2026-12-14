import type { ComponentDefinition, Param } from './types';

/**
 * Discrete semiconductors (PRD §6.2): diode, zener diode, bridge rectifier
 * and the NPN and PNP transistors. Model values are the usual SPICE models for
 * the parts they are styled on, reduced to the parameters our primitives have.
 */

// ---------------------------------------------------------------------------
// Diode (#65)
// ---------------------------------------------------------------------------

export const DIODE_MODELS = ['1N4148', '1N4001'] as const;
export type DiodeModel = (typeof DIODE_MODELS)[number];

export interface DiodeParameters {
  readonly saturationCurrent: number;
  readonly emissionCoefficient: number;
  readonly seriesResistance: number;
  readonly breakdownVoltage: number;
  readonly breakdownCurrent: number;
  /** Absolute maximum forward current (A). */
  readonly maxCurrent: number;
  /** Maximum repetitive reverse voltage (V). */
  readonly maxReverseVoltage: number;
}

/** 1N4148 small-signal and 1N4001 rectifier diodes (manufacturers' SPICE models). */
export const DIODE_PARAMETERS: Readonly<Record<DiodeModel, DiodeParameters>> = {
  '1N4148': {
    saturationCurrent: 4.352e-9,
    emissionCoefficient: 1.906,
    seriesResistance: 0.6458,
    breakdownVoltage: 110,
    breakdownCurrent: 1e-4,
    maxCurrent: 0.3,
    maxReverseVoltage: 100,
  },
  '1N4001': {
    saturationCurrent: 14.11e-9,
    emissionCoefficient: 1.984,
    seriesResistance: 0.03389,
    breakdownVoltage: 75,
    breakdownCurrent: 1e-5,
    maxCurrent: 1,
    maxReverseVoltage: 50,
  },
};

const byModel = (key: keyof DiodeParameters): Param => ({
  lookup: 'model',
  table: Object.fromEntries(DIODE_MODELS.map((m) => [m, DIODE_PARAMETERS[m][key]])),
});

export const diode: ComponentDefinition = {
  id: 'diode',
  nameKey: 'component.diode.name',
  descriptionKey: 'component.diode.description',
  category: 'semiconductor',
  group: 'semiconductors',
  geometry: { kind: 'axialDiode' },
  pins: [
    { id: 'anode', name: 'A', nameKey: 'pin.diodeAnode', offset: { x: 0, z: 0 } },
    { id: 'cathode', name: 'K', nameKey: 'pin.diodeCathode', offset: { x: 4, z: 0 } },
  ],
  settings: { model: { type: 'enum', options: DIODE_MODELS, default: '1N4148' } },
  electrical: [
    {
      id: 'd',
      kind: 'diode',
      terminals: ['anode', 'cathode'],
      saturationCurrent: byModel('saturationCurrent'),
      emissionCoefficient: byModel('emissionCoefficient'),
      seriesResistance: byModel('seriesResistance'),
      breakdownVoltage: byModel('breakdownVoltage'),
      breakdownCurrent: byModel('breakdownCurrent'),
    },
  ],
  ratings: {
    maxCurrent: byModel('maxCurrent'),
    maxReverseVoltage: byModel('maxReverseVoltage'),
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// Zener diode (#65)
// ---------------------------------------------------------------------------

/** Zener voltages offered (the common 500 mW BZX55 / 1N52xx values). */
export const ZENER_VOLTAGES = [2.7, 3.3, 3.9, 4.7, 5.1, 5.6, 6.2, 6.8, 9.1, 12] as const;

/** Test current at which the zener voltage is specified (A). */
export const ZENER_TEST_CURRENT = 5e-3;

export const zenerDiode: ComponentDefinition = {
  id: 'zener-diode',
  nameKey: 'component.zenerDiode.name',
  descriptionKey: 'component.zenerDiode.description',
  category: 'semiconductor',
  group: 'semiconductors',
  geometry: { kind: 'axialDiode', params: { glass: true } },
  pins: [
    { id: 'anode', name: 'A', nameKey: 'pin.diodeAnode', offset: { x: 0, z: 0 } },
    { id: 'cathode', name: 'K', nameKey: 'pin.diodeCathode', offset: { x: 4, z: 0 } },
  ],
  settings: {
    voltage: {
      type: 'number',
      unit: 'V',
      default: 5.1,
      min: 2.7,
      max: 12,
      allowed: ZENER_VOLTAGES,
    },
  },
  electrical: [
    {
      id: 'd',
      kind: 'diode',
      terminals: ['anode', 'cathode'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 2,
      breakdownVoltage: { setting: 'voltage' },
      breakdownCurrent: ZENER_TEST_CURRENT,
    },
  ],
  // Working in breakdown is normal for a zener, so only its power is rated.
  ratings: { maxPower: 0.5, whenDamaged: 'open' },
};

// ---------------------------------------------------------------------------
// Bridge rectifier (#65)
// ---------------------------------------------------------------------------

const RECTIFIER = DIODE_PARAMETERS['1N4001'];
const rectifierDiode = (id: string, anode: string, cathode: string) =>
  ({
    id,
    kind: 'diode',
    terminals: [anode, cathode],
    saturationCurrent: RECTIFIER.saturationCurrent,
    emissionCoefficient: RECTIFIER.emissionCoefficient,
    seriesResistance: RECTIFIER.seriesResistance,
  }) as const;

/** A W-series style bridge in an inline package: + ~ ~ − at 5.08 mm pitch. */
export const bridgeRectifier: ComponentDefinition = {
  id: 'bridge-rectifier',
  nameKey: 'component.bridgeRectifier.name',
  descriptionKey: 'component.bridgeRectifier.description',
  category: 'semiconductor',
  group: 'semiconductors',
  geometry: { kind: 'bridgeRectifier' },
  pins: [
    { id: 'positive', name: '+', nameKey: 'pin.dcPositive', offset: { x: 0, z: 0 } },
    { id: 'ac1', name: '~', nameKey: 'pin.ac1', offset: { x: 2, z: 0 } },
    { id: 'ac2', name: '~', nameKey: 'pin.ac2', offset: { x: 4, z: 0 } },
    { id: 'negative', name: '−', nameKey: 'pin.dcNegative', offset: { x: 6, z: 0 } },
  ],
  settings: {},
  electrical: [
    rectifierDiode('d1', 'ac1', 'positive'),
    rectifierDiode('d2', 'ac2', 'positive'),
    rectifierDiode('d3', 'negative', 'ac1'),
    rectifierDiode('d4', 'negative', 'ac2'),
  ],
  ratings: {
    maxCurrent: 1,
    maxReverseVoltage: 400,
    ratedChannels: [
      { primitive: 'd1', nameKey: 'channel.bridge1' },
      { primitive: 'd2', nameKey: 'channel.bridge2' },
      { primitive: 'd3', nameKey: 'channel.bridge3' },
      { primitive: 'd4', nameKey: 'channel.bridge4' },
    ],
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// Transistors (#66)
// ---------------------------------------------------------------------------

/** 2N3904-style NPN (Ebers–Moll subset of the usual SPICE model). */
export const NPN_PARAMETERS = {
  saturationCurrent: 6.734e-15,
  forwardBeta: 200,
  reverseBeta: 0.7371,
} as const;

/** 2N3906-style PNP. */
export const PNP_PARAMETERS = {
  saturationCurrent: 1.41e-15,
  forwardBeta: 180,
  reverseBeta: 4.977,
} as const;

/** 2N3904 / 2N3906 absolute maximum ratings. */
export const TRANSISTOR_RATINGS = {
  maxCurrent: 0.2,
  maxVoltage: 40,
  maxPower: 0.625,
} as const;

function transistor(polarity: 'npn' | 'pnp'): ComponentDefinition {
  const params = polarity === 'npn' ? NPN_PARAMETERS : PNP_PARAMETERS;
  const name = polarity === 'npn' ? 'npnTransistor' : 'pnpTransistor';
  return {
    id: `${polarity}-transistor`,
    nameKey: `component.${name}.name`,
    descriptionKey: `component.${name}.description`,
    category: 'semiconductor',
    group: 'semiconductors',
    geometry: { kind: 'to92', params: { label: polarity === 'npn' ? '3904' : '3906' } },
    // Legs E, B, C left to right, looking at the flat face.
    pins: [
      { id: 'emitter', name: 'E', nameKey: 'pin.emitter', offset: { x: 0, z: 0 } },
      { id: 'base', name: 'B', nameKey: 'pin.base', offset: { x: 1, z: 0 } },
      { id: 'collector', name: 'C', nameKey: 'pin.collector', offset: { x: 2, z: 0 } },
    ],
    settings: {},
    electrical: [
      {
        id: 'q',
        kind: 'bjt',
        terminals: ['collector', 'base', 'emitter'],
        polarity,
        ...params,
      },
    ],
    ratings: { ...TRANSISTOR_RATINGS, whenDamaged: 'open' },
  };
}

export const npnTransistor: ComponentDefinition = transistor('npn');
export const pnpTransistor: ComponentDefinition = transistor('pnp');
