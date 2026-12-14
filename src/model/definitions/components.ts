import { E12_RESISTANCES } from './e12';
import { fitSaturationCurrent } from './physics';
import type { ComponentDefinition } from './types';

/**
 * A potentiometer track's end resistance: real tracks never reach 0 Ω, and a
 * 0 Ω leg's huge conductance made the solver call a multiplexer circuit
 * singular with a Knob at 0 or 1 (#319).
 */
export const WIPER_END = 0.05;

/**
 * The Phase 1 Components (PRD §6.2 Core): electrical model and ratings, plus
 * where each Pin sits on the 2.54 mm grid and the recipe for its 3D model.
 */

export const LED_COLOURS = ['red', 'yellow', 'green', 'blue', 'white'] as const;
export type LedColour = (typeof LED_COLOURS)[number];

/** Forward voltage at 20 mA per colour (PRD: red 1.8 V … blue/white 3.0 V). */
export const LED_FORWARD_VOLTAGE: Readonly<Record<LedColour, number>> = {
  red: 1.8,
  yellow: 2.0,
  green: 2.1,
  blue: 3.0,
  white: 3.0,
};

export const LED_EMISSION_COEFFICIENT = 2;
export const LED_SERIES_RESISTANCE = 2;
export const LED_TEST_CURRENT = 0.02;

/** Saturation current per colour, fitted so the forward voltage at 20 mA matches the table. */
export const LED_SATURATION_CURRENT: Readonly<Record<LedColour, number>> = Object.fromEntries(
  LED_COLOURS.map((colour) => [
    colour,
    fitSaturationCurrent(
      LED_FORWARD_VOLTAGE[colour],
      LED_TEST_CURRENT,
      LED_EMISSION_COEFFICIENT,
      LED_SERIES_RESISTANCE,
    ),
  ]),
) as Record<LedColour, number>;

export const battery: ComponentDefinition = {
  id: 'battery',
  nameKey: 'component.battery.name',
  descriptionKey: 'component.battery.description',
  category: 'source',
  group: 'power',
  geometry: { kind: 'battery' },
  pins: [
    { id: 'positive', name: '+', nameKey: 'pin.positive', offset: { x: 0, z: 0 } },
    { id: 'negative', name: '−', nameKey: 'pin.negative', offset: { x: 0, z: 1 } },
  ],
  settings: { voltage: { type: 'number', unit: 'V', default: 9, min: 1.5, max: 12 } },
  electrical: [
    {
      id: 'source',
      kind: 'voltageSource',
      terminals: ['positive', 'negative'],
      voltage: { setting: 'voltage' },
      seriesResistance: 1,
    },
  ],
  referencePin: 'negative',
};

export const resistor: ComponentDefinition = {
  id: 'resistor',
  nameKey: 'component.resistor.name',
  descriptionKey: 'component.resistor.description',
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'axialResistor' },
  pins: [
    { id: '1', name: '1', nameKey: 'pin.lead1', offset: { x: 0, z: 0 } },
    { id: '2', name: '2', nameKey: 'pin.lead2', offset: { x: 4, z: 0 } },
  ],
  settings: {
    resistance: {
      type: 'number',
      unit: 'Ω',
      default: 220,
      min: 1,
      max: 10e6,
      allowed: E12_RESISTANCES,
    },
  },
  electrical: [
    { id: 'r', kind: 'resistor', terminals: ['1', '2'], resistance: { setting: 'resistance' } },
  ],
  // Rated 0.5 W rather than the 0.25 W in #23: with 0.25 W, the first Mission's
  // 9 V + 220 Ω + LED circuit would already warn (0.23 W in the resistor), and
  // 100 Ω would burn the resistor out instead of warning (#38).
  ratings: { maxPower: 0.5, whenDamaged: 'open' },
  tolerance: { setting: 'resistance', fraction: 0.05 },
};

/**
 * LED ratings. Designed for 20 mA continuously; the damage threshold is the
 * short-term absolute maximum, so a 9 V battery with 220 Ω (about 32 mA) runs
 * without a Fault, 100 Ω (about 70 mA) is in the 80–100% warning band, and no
 * resistor at all burns it out at once.
 */
export const LED_MAX_CURRENT = 0.08;

export const led: ComponentDefinition = {
  id: 'led',
  nameKey: 'component.led.name',
  descriptionKey: 'component.led.description',
  category: 'semiconductor',
  group: 'indicators',
  geometry: { kind: 'led' },
  pins: [
    { id: 'anode', name: 'anode', nameKey: 'pin.anode', offset: { x: 0, z: 0 } },
    { id: 'cathode', name: 'cathode', nameKey: 'pin.cathode', offset: { x: 1, z: 0 } },
  ],
  settings: { colour: { type: 'enum', options: LED_COLOURS, default: 'red' } },
  electrical: [
    {
      id: 'd',
      kind: 'diode',
      terminals: ['anode', 'cathode'],
      saturationCurrent: { lookup: 'colour', table: LED_SATURATION_CURRENT },
      emissionCoefficient: LED_EMISSION_COEFFICIENT,
      seriesResistance: LED_SERIES_RESISTANCE,
    },
  ],
  ratings: {
    maxCurrent: LED_MAX_CURRENT,
    continuousCurrent: LED_TEST_CURRENT,
    whenDamaged: 'open',
  },
  lights: [{ primitive: 'd', colour: { setting: 'colour' }, fullCurrent: LED_TEST_CURRENT }],
};

export const toggleSwitch: ComponentDefinition = {
  id: 'toggle-switch',
  nameKey: 'component.toggleSwitch.name',
  descriptionKey: 'component.toggleSwitch.description',
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'toggleSwitch' },
  pins: [
    { id: '1', name: '1', nameKey: 'pin.side1', offset: { x: 0, z: 0 } },
    { id: '2', name: '2', nameKey: 'pin.side2', offset: { x: 2, z: 0 } },
  ],
  settings: { on: { type: 'boolean', default: false } },
  electrical: [{ id: 's', kind: 'switch', terminals: ['1', '2'], closed: { flag: 'on' } }],
};

/** A 6 mm tactile button straddling the breadboard's centre gap: four legs in two joined pairs. */
export const pushButton: ComponentDefinition = {
  id: 'push-button',
  nameKey: 'component.pushButton.name',
  descriptionKey: 'component.pushButton.description',
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'pushButton' },
  pins: [
    { id: '1', name: '1', nameKey: 'pin.side1', offset: { x: 0, z: 0 } },
    { id: '2', name: '2', nameKey: 'pin.side2', offset: { x: 2, z: 0 } },
    { id: '1b', name: '1', nameKey: 'pin.side1', offset: { x: 0, z: -3 } },
    { id: '2b', name: '2', nameKey: 'pin.side2', offset: { x: 2, z: -3 } },
  ],
  settings: {},
  stimuli: { pressed: { type: 'boolean', default: false } },
  internalShorts: [
    ['1', '1b'],
    ['2', '2b'],
  ],
  // Normally open; held closed by the `pressed` Stimulus during a Run (ADR-0022).
  electrical: [{ id: 's', kind: 'switch', terminals: ['1', '2'], closed: 0, stimulus: 'pressed' }],
};

/** Electrolytic body (polarised, 16 V) from 1 µF up; ceramic disc (50 V) below. */
export const ELECTROLYTIC_FROM = 1e-6;

/** Whether a capacitor of this value has the electrolytic (can) body rather than a ceramic disc. */
export function isElectrolytic(capacitance: number): boolean {
  return capacitance >= ELECTROLYTIC_FROM;
}

export const capacitor: ComponentDefinition = {
  id: 'capacitor',
  nameKey: 'component.capacitor.name',
  descriptionKey: 'component.capacitor.description',
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'capacitor' },
  pins: [
    { id: 'positive', name: '+', nameKey: 'pin.positive', offset: { x: 0, z: 0 } },
    { id: 'negative', name: '−', nameKey: 'pin.negative', offset: { x: 1, z: 0 } },
  ],
  settings: {
    capacitance: { type: 'number', unit: 'F', default: 100e-6, min: 1e-9, max: 1000e-6 },
  },
  electrical: [
    {
      id: 'c',
      kind: 'capacitor',
      terminals: ['positive', 'negative'],
      capacitance: { setting: 'capacitance' },
    },
  ],
  ratings: {
    maxVoltage: {
      ifAtLeast: { setting: 'capacitance', atLeast: ELECTROLYTIC_FROM },
      then: 16,
      else: 50,
    },
    // An electrolytic tolerates only about 1 V the wrong way round; a ceramic disc isn't polarised.
    maxReverseVoltage: {
      ifAtLeast: { setting: 'capacitance', atLeast: ELECTROLYTIC_FROM },
      then: 1,
      else: 50,
    },
    whenDamaged: 'open',
  },
  tolerance: { setting: 'capacitance', fraction: 0.2 },
};

export const potentiometer: ComponentDefinition = {
  id: 'potentiometer',
  nameKey: 'component.potentiometer.name',
  descriptionKey: 'component.potentiometer.description',
  category: 'passive',
  group: 'passives',
  geometry: { kind: 'potentiometer' },
  pins: [
    { id: '1', name: '1', nameKey: 'pin.end1', offset: { x: 0, z: 0 } },
    { id: 'wiper', name: 'wiper', nameKey: 'pin.wiper', offset: { x: 1, z: 0 } },
    { id: '2', name: '2', nameKey: 'pin.end2', offset: { x: 2, z: 0 } },
  ],
  settings: {
    resistance: {
      type: 'number',
      unit: 'Ω',
      default: 10e3,
      min: 1e3,
      max: 100e3,
      allowed: [1e3, 10e3, 100e3],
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
  ratings: { maxPower: 0.5, whenDamaged: 'open' },
  tolerance: { setting: 'resistance', fraction: 0.2 },
};

export const dcSupply: ComponentDefinition = {
  id: 'dc-supply',
  nameKey: 'component.dcSupply.name',
  descriptionKey: 'component.dcSupply.description',
  category: 'source',
  group: 'power',
  geometry: { kind: 'dcSupply' },
  pins: [
    { id: 'positive', name: '+', nameKey: 'pin.positive', offset: { x: 0, z: 0 } },
    { id: 'negative', name: '−', nameKey: 'pin.negative', offset: { x: 0, z: 1 } },
  ],
  settings: {
    voltage: { type: 'number', unit: 'V', default: 5, min: 0, max: 30 },
    currentLimit: { type: 'number', unit: 'A', default: 1, min: 0, max: 5 },
  },
  electrical: [
    {
      id: 'source',
      kind: 'voltageSource',
      terminals: ['positive', 'negative'],
      voltage: { setting: 'voltage' },
      seriesResistance: 0.01,
    },
  ],
  referencePin: 'negative',
};

export const ground: ComponentDefinition = {
  id: 'ground',
  nameKey: 'component.ground.name',
  descriptionKey: 'component.ground.description',
  category: 'reference',
  group: 'power',
  geometry: { kind: 'ground' },
  pins: [{ id: 'gnd', name: '0 V', nameKey: 'pin.ground', offset: { x: 0, z: 0 } }],
  settings: {},
  electrical: [],
  isGround: true,
};

/** In parts-drawer order. */
export const phase1Components: readonly ComponentDefinition[] = [
  battery,
  dcSupply,
  ground,
  resistor,
  capacitor,
  potentiometer,
  led,
  toggleSwitch,
  pushButton,
];
