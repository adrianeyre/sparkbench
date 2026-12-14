import { names, pin } from './extras';
import { LED_EMISSION_COEFFICIENT, LED_SATURATION_CURRENT } from './components';
import type {
  ComponentDefinition,
  LineSensorProfile,
  PrimitiveDefinition,
  SettingSchema,
  StimulusSchema,
} from './types';

/**
 * More infrared and light Components (#235), each built from the closed
 * primitive set (ADR-0005):
 *
 * - **IR phototransistor**: an NPN transistor whose base current is a
 *   photocurrent that follows the IR light Stimulus (a current source scaled
 *   by it), so its collector current follows the light until it saturates.
 * - **TCRT5000 reflective sensor** (bare): an IR LED and a phototransistor
 *   side by side. Light from the LED reaches the transistor only by bouncing
 *   off a surface: the photocurrent is the LED's current × the surface's
 *   reflectance × how much of it reaches back at that distance. Each factor
 *   is one controlled current source into a resistor that follows its
 *   Stimulus, so the product comes from linear primitives.
 * - **5-channel line sensor array**: five such pairs on a board, each with
 *   a pull-up for its analog output and a comparator (LM339-style, open
 *   collector with a pull-up) against a reference set by the sensitivity pot,
 *   for its digital output. Each digital output also lights an indicator LED.
 * - **VEML6070 UV sensor**: an I2C device (ADR-0063) that answers 0x38 and
 *   0x39 (and the alert response address 0x0C), reading its UV index Stimulus.
 *
 * The line sensors (with the `line-tracking-sensor` module) carry a
 * `lineSensor` profile and a `mount` Setting: in an Arena Run they read the
 * floor under the Robot chassis where they are mounted (#236, ADR-0090).
 */

// ---------------------------------------------------------------------------
// Mounting under a Robot chassis (#236, ADR-0090)
// ---------------------------------------------------------------------------

/** Where a line sensor can be mounted across the front of a Robot chassis. */
export const LINE_SENSOR_MOUNTS = ['centre', 'left', 'right', 'farLeft', 'farRight'] as const;
export type LineSensorMount = (typeof LINE_SENSOR_MOUNTS)[number];

/**
 * The mounting bar under the chassis' front, in the chassis frame (mm): this
 * far along z (forward is −z), the sensors' faces this high above the floor,
 * and each mount this far to the right (+x) of the middle.
 */
export const LINE_SENSOR_MOUNT = {
  z: -72,
  height: 8,
  across: { centre: 0, left: -15, right: 15, farLeft: -40, farRight: 40 },
} as const satisfies { z: number; height: number; across: Record<LineSensorMount, number> };

export const MOUNT_SETTING: SettingSchema = {
  type: 'enum',
  options: LINE_SENSOR_MOUNTS,
  default: 'centre',
};

/**
 * The `line-tracking-sensor` module (ADR-0059's sensor modules) with its line
 * sensing: its one channel sets the distance Stimulus (cm), near over a
 * surface that reflects and out of reach over one that doesn't.
 */
export function withLineSensing(definition: ComponentDefinition): ComponentDefinition {
  return {
    ...definition,
    settings: { ...definition.settings, mount: MOUNT_SETTING },
    lineSensor: { channels: [{ across: 0, stimulus: 'distance', reads: 'proximity' }] },
  };
}

// ---------------------------------------------------------------------------
// IR phototransistor
// ---------------------------------------------------------------------------

/** A 5 mm IR phototransistor (PT334-style), its real figures. */
export const PHOTOTRANSISTOR = {
  /** Current gain of the transistor. */
  beta: 400,
  /** Collector light current (A) at 1 mW/cm² of 940 nm light, Vce 5 V. */
  lightCurrent: 2e-3,
  /** Irradiance (mW/cm²) at which it gives `lightCurrent`. */
  reference: 1,
  /** Collector current (A), collector–emitter (V) and emitter–collector (V) limits. */
  maxCurrent: 0.02,
  maxVoltage: 30,
  maxReverseVoltage: 5,
} as const;

const IR_STIMULUS: StimulusSchema = {
  type: 'number',
  unit: 'mW/cm²',
  default: 0.5,
  min: 0.001,
  max: 10,
  step: 0.01,
  logarithmic: true,
};

export const irPhototransistor: ComponentDefinition = {
  id: 'ir-phototransistor',
  ...names('irPhototransistor'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'irPhototransistor' },
  pins: [pin('c', 'C', 'pin.collector', 0), pin('e', 'E', 'pin.emitter', 1)],
  settings: {},
  stimuli: { ir: IR_STIMULUS },
  electrical: [
    {
      id: 'photo',
      kind: 'currentSource',
      terminals: ['c', '#b'],
      current: PHOTOTRANSISTOR.lightCurrent / PHOTOTRANSISTOR.beta,
      scaleBy: { stimulus: 'ir', reference: PHOTOTRANSISTOR.reference },
    },
    { id: 'bleed', kind: 'resistor', terminals: ['#b', 'e'], resistance: 10e6 },
    {
      id: 'q',
      kind: 'bjt',
      terminals: ['c', '#b', 'e'],
      polarity: 'npn',
      saturationCurrent: 1e-14,
      forwardBeta: PHOTOTRANSISTOR.beta,
      reverseBeta: 1,
    },
  ],
  ratings: {
    maxCurrent: PHOTOTRANSISTOR.maxCurrent,
    maxVoltage: PHOTOTRANSISTOR.maxVoltage,
    maxReverseVoltage: PHOTOTRANSISTOR.maxReverseVoltage,
    ratedPrimitive: 'q',
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// Reflective pairs: the TCRT5000 and the 5-channel array
// ---------------------------------------------------------------------------

/** A TCRT5000's real figures. */
export const TCRT5000 = {
  beta: 300,
  /**
   * Current transfer ratio (collector ÷ LED current) off white paper (90 %)
   * at the best distance, 2.5 mm: about 1 mA for 20 mA, as in the datasheet.
   */
  ctr: 0.055,
  /** Reflectance (%) of the datasheet's white test card. */
  whiteReflectance: 90,
  /** Closer than this (mm) the response is at its peak; it falls away beyond. */
  peakDistance: 2.5,
  /** How fast the response falls with distance past the peak: ∝ d^−falloff. */
  falloff: 1.6,
  /** LED forward current, collector current and reverse voltages (A, A, V). */
  maxLedCurrent: 0.06,
  maxVoltage: 70,
  maxReverseVoltage: 5,
} as const;

const REFLECTANCE_STIMULUS: StimulusSchema = {
  type: 'number',
  unit: '%',
  default: 80,
  min: 1,
  max: 100,
  step: 1,
};

/**
 * The light that bounces back: a current `gain × V(control)` into `#node`,
 * through a resistor (1 Ω at full scale) that follows `stimulus` by `curve`,
 * so V(#node) = gain × V(control) × curve(stimulus). Both are returned to `ref`.
 */
function scaledStage(
  id: string,
  node: string,
  control: readonly [string, string],
  gain: number,
  ref: string,
  stimulus: string,
  curve: { r0: number; x0: number; gamma: number; min: number; max: number },
): PrimitiveDefinition[] {
  return [
    {
      id: `${id}Feed`,
      kind: 'currentSource',
      terminals: [ref, node],
      current: 0,
      control: { terminals: control, gain },
    },
    {
      id,
      kind: 'resistor',
      terminals: [node, ref],
      resistance: 1,
      response: { stimulus, curve: { type: 'power', ...curve } },
    },
  ];
}

/** Reflectance (%) as a resistance r = x / 100 Ω: linear, 0.01 to 1. */
const REFLECTANCE_CURVE = { r0: 1, x0: 100, gamma: -1, min: 0.01, max: 1 };
/** Distance (mm) as a resistance: 1 Ω up to the peak, falling as d^−1.6 beyond it. */
const DISTANCE_CURVE = {
  r0: 1,
  x0: TCRT5000.peakDistance,
  gamma: TCRT5000.falloff,
  min: 1e-3,
  max: 1,
};

/** The LED's sense resistor (Ω): its voltage is the LED current's measure. */
const LED_SENSE = 10;

export const tcrt5000: ComponentDefinition = {
  id: 'tcrt5000',
  ...names('tcrt5000'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'tcrt5000' },
  // Detector leads on the near side, emitter leads across the gap (datasheet pins 1–4).
  pins: [
    pin('c', 'C', 'pin.collector', 0),
    pin('e', 'E', 'pin.emitter', 1),
    pin('a', 'A', 'pin.diodeAnode', 1, -3),
    pin('k', 'K', 'pin.diodeCathode', 0, -3),
  ],
  settings: { mount: MOUNT_SETTING },
  stimuli: {
    reflectance: REFLECTANCE_STIMULUS,
    surfaceDistance: {
      type: 'number',
      unit: 'mm',
      default: TCRT5000.peakDistance,
      min: 0.5,
      max: 30,
      step: 0.5,
    },
  },
  electrical: [
    {
      id: 'd',
      kind: 'diode',
      terminals: ['a', '#k'],
      saturationCurrent: 1e-18,
      emissionCoefficient: 1.7,
      seriesResistance: 2,
    },
    { id: 'sense', kind: 'resistor', terminals: ['#k', 'k'], resistance: LED_SENSE },
    // LED current (A) × reflectance ÷ 100 …
    ...scaledStage(
      'surface',
      '#r',
      ['#k', 'k'],
      1 / LED_SENSE,
      'e',
      'reflectance',
      REFLECTANCE_CURVE,
    ),
    // … × how much of it comes back at that distance …
    ...scaledStage('gap', '#g', ['#r', 'e'], 1, 'e', 'surfaceDistance', DISTANCE_CURVE),
    // … sets the photocurrent into the transistor's base.
    {
      id: 'photo',
      kind: 'currentSource',
      terminals: ['c', '#b'],
      current: 0,
      control: {
        terminals: ['#g', 'e'],
        gain: (TCRT5000.ctr * 100) / (TCRT5000.whiteReflectance * TCRT5000.beta),
      },
    },
    { id: 'bleed', kind: 'resistor', terminals: ['#b', 'e'], resistance: 10e6 },
    {
      id: 'q',
      kind: 'bjt',
      terminals: ['c', '#b', 'e'],
      polarity: 'npn',
      saturationCurrent: 1e-14,
      forwardBeta: TCRT5000.beta,
      reverseBeta: 1,
    },
  ],
  ratings: {
    maxCurrent: TCRT5000.maxLedCurrent,
    maxVoltage: TCRT5000.maxVoltage,
    maxReverseVoltage: TCRT5000.maxReverseVoltage,
    ratedChannels: [
      { primitive: 'd', nameKey: 'channel.input' },
      { primitive: 'q', nameKey: 'channel.output' },
    ],
    whenDamaged: 'open',
  },
  lineSensor: {
    channels: [
      { across: 0, stimulus: 'reflectance', reads: 'reflectance', distance: 'surfaceDistance' },
    ],
  },
};

/** The 5-channel array: its board's resistors and limits. */
export const LINE_ARRAY = {
  channels: 5,
  /** Between neighbouring sensors (mm). */
  pitch: 15,
  /** Each IR LED with its 220 Ω resistor, as a load on the supply (Ω): about 17 mA at 5 V. */
  irLoad: 290,
  /** Each analog output's pull-up, and each digital output's (Ω). */
  pullUp: 10e3,
  /** The board's own draw (comparator and power LED, Ω). */
  draw: 2.5e3,
  /** Highest supply (V) the board takes; its parts are 5 V parts. */
  maxVoltage: 6.5,
  maxReverseVoltage: 0.5,
  /** Comparator delay (s). */
  delay: 1e-6,
} as const;

export const LINE_ARRAY_CHANNELS = [1, 2, 3, 4, 5] as const;

/**
 * Each sensor's phototransistor seen from its analog output, at the module's
 * height off the floor: a resistance that falls as more IR comes back,
 * r = 1 kΩ × (reflectance / 80 %)^−1.5 (about 700 Ω over white tape, 64 kΩ
 * over black). Linear between Stimulus changes, so five of them cost a
 * robot's Arena Run (ADR-0090) next to nothing.
 */
const ARRAY_SENSOR_CURVE = { r0: 1e3, x0: 80, gamma: 1.5, min: 300, max: 1e6 };

function arrayChannel(n: number): PrimitiveDefinition[] {
  const a = `a${n}`;
  const d = `d${n}`;
  return [
    // The IR LED and its 220 Ω resistor: about 17 mA from 5 V, always on.
    { id: `ir${n}`, kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: LINE_ARRAY.irLoad },
    {
      id: `sensor${n}`,
      kind: 'resistor',
      terminals: [a, 'gnd'],
      resistance: 1,
      response: { stimulus: `reflectance${n}`, curve: { type: 'power', ...ARRAY_SENSOR_CURVE } },
    },
    { id: `pullA${n}`, kind: 'resistor', terminals: ['vcc', a], resistance: LINE_ARRAY.pullUp },
    // Comparator: its open-collector output pulls D low while the surface reflects (A below the reference).
    {
      id: `cmp${n}`,
      kind: 'digitalBlock',
      logic: 'not',
      inputs: { a: { terminal: a, against: '#ref', inverted: true } },
      outputs: { y: { terminal: d, type: 'openDrain' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: LINE_ARRAY.delay,
      outputResistance: 50,
    },
    { id: `pullD${n}`, kind: 'resistor', terminals: ['vcc', d], resistance: LINE_ARRAY.pullUp },
    // The indicator LED lights while D is low.
    { id: `indR${n}`, kind: 'resistor', terminals: ['vcc', `#i${n}`], resistance: 1e3 },
    {
      id: `ind${n}`,
      kind: 'diode',
      terminals: [`#i${n}`, d],
      saturationCurrent: LED_SATURATION_CURRENT.red,
      emissionCoefficient: LED_EMISSION_COEFFICIENT,
      seriesResistance: 10,
    },
  ];
}

/** The sensitivity pot sets the reference: 80 % of VCC at 0 down to 20 % at 100. */
const sensitivity: PrimitiveDefinition[] = [
  { id: 'potTop', kind: 'resistor', terminals: ['vcc', '#pt'], resistance: 2e3 },
  {
    id: 'potUpper',
    kind: 'resistor',
    terminals: ['#pt', '#ref'],
    resistance: { product: [60, { setting: 'sensitivity' }] },
  },
  {
    id: 'potLower',
    kind: 'resistor',
    terminals: ['#ref', '#pb'],
    resistance: { product: [6e3, { complement: { product: [0.01, { setting: 'sensitivity' }] } }] },
  },
  { id: 'potBottom', kind: 'resistor', terminals: ['#pb', 'gnd'], resistance: 2e3 },
];

const ARRAY_PROFILE: LineSensorProfile = {
  channels: LINE_ARRAY_CHANNELS.map((n) => ({
    across: (n - 3) * LINE_ARRAY.pitch,
    stimulus: `reflectance${n}`,
    reads: 'reflectance' as const,
  })),
};

export const lineSensorArray: ComponentDefinition = {
  id: 'line-sensor-array',
  ...names('lineSensorArray'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'lineSensorArray' },
  pins: [
    pin('gnd', 'GND', 'pin.ground', 0),
    pin('vcc', 'VCC', 'pin.supply', 1),
    ...LINE_ARRAY_CHANNELS.map((n) => ({
      ...pin(`d${n}`, `D${n}`, 'pin.mcu.labelled', 1 + n),
      optional: true,
    })),
    ...LINE_ARRAY_CHANNELS.map((n) => ({
      ...pin(`a${n}`, `A${n}`, 'pin.mcu.labelled', 6 + n),
      optional: true,
    })),
  ],
  settings: {
    sensitivity: { type: 'number', unit: '%', default: 50, min: 0, max: 100 },
    mount: MOUNT_SETTING,
  },
  stimuli: Object.fromEntries(
    LINE_ARRAY_CHANNELS.map((n) => [`reflectance${n}`, REFLECTANCE_STIMULUS]),
  ),
  electrical: [
    { id: 'draw', kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: LINE_ARRAY.draw },
    ...sensitivity,
    ...LINE_ARRAY_CHANNELS.flatMap(arrayChannel),
  ],
  ratings: {
    maxVoltage: LINE_ARRAY.maxVoltage,
    maxReverseVoltage: LINE_ARRAY.maxReverseVoltage,
    ratedPrimitive: 'draw',
    whenDamaged: 'open',
  },
  lights: LINE_ARRAY_CHANNELS.map((n) => ({
    primitive: `ind${n}`,
    colour: 'red',
    fullCurrent: 0.003,
  })),
  lineSensor: ARRAY_PROFILE,
};

// ---------------------------------------------------------------------------
// VEML6070 UV sensor (I2C)
// ---------------------------------------------------------------------------

/** The VEML6070's I2C addresses: commands and the low byte, the high byte, and alert response. */
export const VEML6070_ADDRESSES = { command: 0x38, high: 0x39, alert: 0x0c } as const;

export const VEML6070 = {
  /**
   * Counts per UV index step with the integration time at 1 T and the module's
   * 270 kΩ Rset: the Adafruit library's risk bands (low up to 560 at UVI 2–3,
   * extreme from 2055 at UVI 11).
   */
  countsPerIndex: 187,
  /** One integration time (1 T) in seconds with a 270 kΩ Rset. */
  integrationTime: 0.125,
  /** Supply limits (V): the chip runs from 2.7 to 5.5 V, 6 V absolute. */
  maxVoltage: 6.5,
  maxReverseVoltage: 0.5,
} as const;

export const veml6070: ComponentDefinition = {
  id: 'veml6070-uv-sensor',
  ...names('veml6070'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'veml6070' },
  pins: [
    pin('vin', 'VIN', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    { ...pin('ack', 'ACK', 'pin.mcu.labelled', 4), optional: true },
  ],
  settings: {},
  stimuli: {
    uvIndex: { type: 'number', unit: 'UVI', default: 3, min: 0, max: 15, step: 0.1 },
  },
  electrical: [
    // About 100 µA in use; this breakout has no I2C pull-ups of its own.
    { id: 'draw', kind: 'resistor', terminals: ['vin', 'gnd'], resistance: 33e3 },
    {
      id: 'chip',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: {},
      power: { vcc: 'vin', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      // I2C_DEVICE_KINDS.veml6070
      params: { address: VEML6070_ADDRESSES.command, device: 6070 },
    },
  ],
  ratings: {
    maxVoltage: VEML6070.maxVoltage,
    maxReverseVoltage: VEML6070.maxReverseVoltage,
    ratedPrimitive: 'draw',
    whenDamaged: 'open',
  },
  referencePin: 'gnd',
};

/** The #235 Components, in parts-drawer order. */
export const irLightSensorComponents: readonly ComponentDefinition[] = [
  irPhototransistor,
  tcrt5000,
  lineSensorArray,
  veml6070,
];
