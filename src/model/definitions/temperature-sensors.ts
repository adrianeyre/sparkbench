import type {
  ComponentDefinition,
  PinDefinition,
  PrimitiveDefinition,
  StimulusSchema,
} from './types';

/**
 * Temperature and gas sensors (#238, ADR-0112): a DS18B20 waterproof probe on
 * a 1-Wire line, the LM35 analog temperature sensor, a MAX6675 thermocouple
 * amplifier with its K-type probe, and the MQ-7, MQ-135 and MQ-3 gas sensor
 * modules (variants of the MQ-2 `gas-sensor`, each with its own curve, heater
 * and warm-up).
 *
 * The DS18B20 and the MAX6675 are digital blocks that answer a board through
 * the bus hub (`src/sim/temperature-sensors.ts`): 1-Wire time slots and an SPI
 * read. The LM35 and the MQ sensors are made of primitives only: the LM35's
 * output is a current set by its temperature Stimulus into an output
 * resistance (10 mV/°C); an MQ sensor's sensing element is a resistance that
 * falls as the gas rises, over the module's load resistor, with an LM393-style
 * comparator for DO.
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

const resistor = (id: string, a: string, b: string, resistance: number): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

/** A 5 V part's supply: damaged above 6.5 V or reversed (ADR-0016), rated on its draw. */
const FIVE_VOLT = {
  maxVoltage: 6.5,
  maxReverseVoltage: 0.5,
  ratedPrimitive: 'draw',
  whenDamaged: 'open',
} as const;

// ---------------------------------------------------------------------------
// DS18B20 waterproof probe (1-Wire)
// ---------------------------------------------------------------------------

/** The pull-up a 1-Wire line needs (Ω), as the datasheet and every guide use. */
export const ONE_WIRE_PULLUP = 4_700;

/**
 * A DS18B20 in a stainless steel tube on a metre of cable: black GND, yellow
 * DQ and red VDD, tinned ends in the breadboard. It talks 1-Wire: one data
 * line that a 4.7 kΩ resistor pulls up to VDD, which several probes can share,
 * each with its own 64-bit ROM code. It reads −55 to 125 °C, to 1/16 °C at
 * 12 bits, taking 750 ms a conversion.
 */
export const ds18b20Probe: ComponentDefinition = {
  id: 'ds18b20-probe',
  ...names('ds18b20Probe'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'temperatureSensor', params: { style: 'ds18b20' } },
  pins: [
    pin('gnd', 'GND', 'pin.ground', 0),
    pin('dq', 'DQ', 'pin.data', 1),
    pin('vdd', 'VDD', 'pin.supply', 2),
  ],
  settings: {},
  stimuli: {
    temperature: { type: 'number', unit: '°C', default: 20, min: -55, max: 125, step: 0.5 },
  },
  electrical: [
    // About 1 mA while converting (it idles at under 1 µA).
    resistor('draw', 'vdd', 'gnd', 5_000),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'ds18b20',
      inputs: { dq: { terminal: 'dq' } },
      outputs: {},
      power: { vcc: 'vdd', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
    },
  ],
  // VDD is 3.0–5.5 V, 6 V at most; reversed, the chip is damaged.
  ratings: FIVE_VOLT,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// LM35 analog temperature sensor
// ---------------------------------------------------------------------------

export const LM35 = {
  /** Output per degree (V/°C). */
  scale: 0.01,
  /** The model's output resistance (Ω): the current source drives this. */
  outputResistance: 1_000,
  /** Quiescent current about 60 µA (Ω from +VS to GND at 5 V). */
  draw: 83_000,
} as const;

/**
 * An LM35 in a TO-92 package: +VS, VOUT and GND with the flat face toward
 * you. Its output is 10 mV for each degree Celsius (250 mV at 25 °C), from
 * any supply of 4 to 30 V, so a board's ADC reads the temperature directly.
 */
export const lm35: ComponentDefinition = {
  id: 'lm35',
  ...names('lm35'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'to92', params: { label: 'LM35' } },
  pins: [
    pin('vs', '+VS', 'pin.supply', 0),
    pin('out', 'VOUT', 'pin.output', 1),
    pin('gnd', 'GND', 'pin.ground', 2),
  ],
  settings: {},
  stimuli: {
    // The basic circuit (no negative supply) reads 2–150 °C.
    temperature: { type: 'number', unit: '°C', default: 25, min: 0, max: 150, step: 0.5 },
  },
  electrical: [
    resistor('draw', 'vs', 'gnd', LM35.draw),
    {
      id: 'sense',
      kind: 'currentSource',
      terminals: ['gnd', 'out'],
      // 10 µA per degree into the output resistance: 10 mV/°C.
      current: LM35.scale / LM35.outputResistance,
      scaleBy: { stimulus: 'temperature', reference: 1 },
    },
    resistor('rout', 'out', 'gnd', LM35.outputResistance),
  ],
  // +VS up to 30 V (35 V absolute); reversed by more than 0.2 V it is damaged.
  ratings: { maxVoltage: 35, maxReverseVoltage: 0.2, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// MAX6675 thermocouple amplifier with a K-type probe (SPI)
// ---------------------------------------------------------------------------

/**
 * A MAX6675 module with its K-type thermocouple screwed into the terminal
 * block: GND, VCC, SCK, CS and SO along its header. It reads 0 to 1024 °C in
 * quarter degrees and sends 16 bits on SO while CS is low; bit 2 says the
 * thermocouple is open (unplugged or broken).
 */
export const max6675Module: ComponentDefinition = {
  id: 'max6675-module',
  ...names('max6675Module'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'temperatureSensor', params: { style: 'max6675' } },
  pins: [
    pin('gnd', 'GND', 'pin.ground', 0),
    pin('vcc', 'VCC', 'pin.supply', 1),
    pin('sck', 'SCK', 'pin.clock', 2),
    pin('cs', 'CS', 'pin.mcu.labelled', 3),
    pin('so', 'SO', 'pin.mcu.labelled', 4),
  ],
  settings: {},
  stimuli: {
    temperature: { type: 'number', unit: '°C', default: 25, min: 0, max: 1024, step: 1 },
    probeOpen: { type: 'boolean', default: false },
  },
  electrical: [
    // About 1.5 mA.
    resistor('draw', 'vcc', 'gnd', 3_300),
    {
      id: 'amplifier',
      kind: 'digitalBlock',
      logic: 'max6675',
      // SO is listed so the block knows its Net; the bus carries what it sends.
      inputs: { sck: { terminal: 'sck' }, cs: { terminal: 'cs' }, so: { terminal: 'so' } },
      outputs: {},
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
    },
  ],
  // VCC is 3.0–5.5 V (6 V absolute).
  ratings: FIVE_VOLT,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// MQ-7, MQ-135 and MQ-3 gas sensor modules
// ---------------------------------------------------------------------------

/**
 * What makes each MQ sensor its own: the sensing element's resistance
 * Rs = r0 · (ppm / x0)^−gamma (the straight line on its datasheet's log–log
 * chart), the module's load resistor, the heater's resistance and how long the
 * element takes to warm up (compressed from the datasheets' preheat, so a Run
 * shows it).
 */
export interface MqProfile {
  readonly curve: {
    readonly r0: number;
    readonly x0: number;
    readonly gamma: number;
    readonly min: number;
    readonly max: number;
  };
  readonly load: number;
  readonly heater: number;
  readonly warmup: number;
  readonly gas: StimulusSchema;
}

export const MQ_PROFILES = {
  /**
   * MQ-7, carbon monoxide: Rs = R0 at 100 ppm CO, falling to 0.4 R0 at
   * 400 ppm; a 33 Ω heater (150 mA at 5 V) and a long warm-up.
   */
  mq7: {
    curve: { r0: 10e3, x0: 100, gamma: 0.67, min: 500, max: 200e3 },
    load: 10e3,
    heater: 33,
    warmup: 30,
    gas: {
      type: 'number',
      unit: 'ppm',
      default: 10,
      min: 1,
      max: 4_000,
      step: 1,
      logarithmic: true,
    },
  },
  /**
   * MQ-135, air quality: the MQ135 library's carbon-dioxide curve,
   * ppm = 116.6 · (Rs/R0)^−2.77 with R0 = 76.6 kΩ; fresh air (400 ppm) reads
   * about 49 kΩ. A 33 Ω heater.
   */
  mq135: {
    curve: { r0: 76.63e3, x0: 116.6, gamma: 0.361, min: 5e3, max: 500e3 },
    load: 10e3,
    heater: 33,
    warmup: 20,
    gas: {
      type: 'number',
      unit: 'ppm',
      default: 400,
      min: 100,
      max: 10_000,
      step: 10,
      logarithmic: true,
    },
  },
  /**
   * MQ-3, alcohol: Rs = R0 (2 MΩ) at about 200 ppm of alcohol in air
   * (0.4 mg/L), falling to 0.13 R0 at 5000 ppm, over a 200 kΩ load; a 31 Ω
   * heater (160 mA).
   */
  mq3: {
    curve: { r0: 2e6, x0: 200, gamma: 0.64, min: 50e3, max: 20e6 },
    load: 200e3,
    heater: 31,
    warmup: 10,
    gas: {
      type: 'number',
      unit: 'ppm',
      default: 20,
      min: 1,
      max: 10_000,
      step: 1,
      logarithmic: true,
    },
  },
} as const satisfies Readonly<Record<string, MqProfile>>;

/**
 * An MQ gas sensor module: VCC, GND, DO and AO. AO is the sensing element over
 * the load resistor, so it rises with the gas; DO goes LOW when AO passes the
 * level set by the module's trimmer (`sensitivity`). The heater draws its
 * current from VCC all the time.
 */
export function mqModule(
  id: string,
  key: string,
  label: string,
  pcb: string,
  p: MqProfile,
): ComponentDefinition {
  return {
    id,
    ...names(key),
    category: 'sensor',
    group: 'sensors',
    geometry: { kind: 'sensorModule', params: { style: 'gas', label, pcb } },
    pins: [
      pin('vcc', 'VCC', 'pin.supply', 0),
      pin('gnd', 'GND', 'pin.ground', 1),
      pin('do', 'DO', 'pin.mcu.labelled', 2),
      pin('ao', 'AO', 'pin.mcu.labelled', 3),
    ],
    settings: {
      sensitivity: { type: 'number', unit: '%', default: 50, min: 0, max: 100 },
    },
    stimuli: { gas: p.gas },
    electrical: [
      // The heater: the module's main load.
      resistor('draw', 'vcc', 'gnd', p.heater),
      {
        id: 'element',
        kind: 'resistor',
        terminals: ['vcc', 'ao'],
        resistance: p.curve.r0,
        response: { stimulus: 'gas', curve: { type: 'power', ...p.curve } },
      },
      resistor('load', 'ao', 'gnd', p.load),
      // A cold element reads high: AO is pulled up until the heater has warmed it.
      {
        id: 'heater',
        kind: 'digitalBlock',
        logic: 'gasHeater',
        inputs: {},
        outputs: { ao: { terminal: 'ao' } },
        power: { vcc: 'vcc', gnd: 'gnd' },
        propagationDelay: 1e-6,
        outputResistance: Math.min(2_000, p.load / 5),
        params: { warmup: p.warmup },
      },
      // The trimmer sets DO's level: 80 % of VCC at 0 % sensitivity down to 20 % at 100 %.
      resistor('potTop', 'vcc', '#pt', 2e3),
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
        resistance: {
          product: [6e3, { complement: { product: [0.01, { setting: 'sensitivity' }] } }],
        },
      },
      resistor('potBottom', '#pb', 'gnd', 2e3),
      // The comparator's open-collector output pulls DO low while AO is above the level.
      {
        id: 'comparator',
        kind: 'digitalBlock',
        logic: 'not',
        inputs: { a: { terminal: 'ao', against: '#ref' } },
        outputs: { y: { terminal: 'do', type: 'openDrain' } },
        power: { vcc: 'vcc', gnd: 'gnd' },
        propagationDelay: 1e-6,
        outputResistance: 50,
      },
      resistor('pullDo', 'vcc', 'do', 10e3),
    ],
    // The heater is a 5 V ± 0.1 V part: 6.5 V or a reversed supply damages the module.
    ratings: { ...FIVE_VOLT, ratedPrimitive: 'draw' },
    referencePin: 'gnd',
  };
}

export const mq7Sensor = mqModule('mq7-sensor', 'mq7Sensor', 'MQ-7', '#1d5fa8', MQ_PROFILES.mq7);
export const mq135Sensor = mqModule(
  'mq135-sensor',
  'mq135Sensor',
  'MQ-135',
  '#1d5fa8',
  MQ_PROFILES.mq135,
);
export const mq3Sensor = mqModule('mq3-sensor', 'mq3Sensor', 'MQ-3', '#1d5fa8', MQ_PROFILES.mq3);

/** The #238 Components (this lane's part), in parts-drawer order. */
export const temperatureSensorComponents: readonly ComponentDefinition[] = [
  ds18b20Probe,
  lm35,
  max6675Module,
  mq7Sensor,
  mq135Sensor,
  mq3Sensor,
];

/** How each is drawn on the schematic (as in `LIBRARY_SCHEMATIC`): a labelled block. */
export const TEMPERATURE_SENSOR_SCHEMATIC: Readonly<
  Record<
    string,
    {
      readonly symbol?: string;
      readonly block: { readonly name: string; readonly dip: false };
      readonly prefix: string;
    }
  >
> = {
  'ds18b20-probe': { block: { name: 'DS18B20', dip: false }, prefix: 'U' },
  lm35: { block: { name: 'LM35', dip: false }, prefix: 'U' },
  'max6675-module': { block: { name: 'MAX6675', dip: false }, prefix: 'U' },
  'mq7-sensor': { block: { name: 'MQ-7', dip: false }, prefix: 'U' },
  'mq135-sensor': { block: { name: 'MQ-135', dip: false }, prefix: 'U' },
  'mq3-sensor': { block: { name: 'MQ-3', dip: false }, prefix: 'U' },
};
