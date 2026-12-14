import { colourValue } from './stimulus-colour';
import type {
  ComponentDefinition,
  PinDefinition,
  PrimitiveDefinition,
  StimulusSchema,
} from './types';

/**
 * More precise light, orientation and distance sensors (#282), each as the
 * common breakout module:
 *
 * - Light: the TSL2561 and VEML7700 lux sensors (I2C), the GUVA-S12SD
 *   analogue UV sensor and the AS7341 eleven-channel spectral sensor (I2C),
 *   which reads the Colour Stimulus (ADR-0088).
 * - Motion: the MPU9250 nine-axis IMU and the BNO055 absolute orientation
 *   sensor (I2C), the ADXL335 analogue accelerometer and the PAJ7620 gesture
 *   sensor (I2C).
 * - Distance and speed: the JSN-SR04T waterproof ultrasonic sensor, the
 *   TF-Luna lidar (UART, or I2C with its CONFIG pin grounded) and a slotted
 *   speed sensor with its 20-slot encoder wheel.
 * - Power: the INA226 current and voltage monitor (I2C).
 *
 * The I2C chips answer the board message by message (ADR-0063) from a
 * register map like the real chip's (`src/sim/precision-sensors.ts`). The
 * IMUs, the ADXL335 and the distance sensors are in `PRECISION_MOTION_KINDS`,
 * so on a Robot chassis in an Arena Run they read the robot's pose and a ray
 * cast instead of their Stimuli (ADR-0076, ADR-0108, `motion-mount.ts`).
 */

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

const pin = (
  id: string,
  name: string,
  nameKey: string,
  x: number,
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z: 0 }, ...(optional && { optional }) });

const labelled = (id: string, name: string, x: number, optional = false) =>
  pin(id, name, 'pin.mcu.labelled', x, optional);

const resistor = (id: string, a: string, b: string, resistance: number): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

/**
 * A module's 3.3 V regulator from `vin` to `out` (a Pin or an internal
 * `#` terminal): a zener reference and a pass transistor, as `regulator()` in
 * extras.ts and the TCS34725's.
 */
const regulator = (vin: string, out: string, gnd = 'gnd'): PrimitiveDefinition[] => [
  resistor('regBias', vin, '#ref', 4_700),
  {
    id: 'regZener',
    kind: 'diode',
    terminals: [gnd, '#ref'],
    saturationCurrent: 1e-14,
    emissionCoefficient: 1,
    seriesResistance: 1,
    breakdownVoltage: 3.3 + 0.62,
    breakdownCurrent: 1e-4,
  },
  {
    id: 'regPass',
    kind: 'bjt',
    terminals: [vin, '#ref', out],
    polarity: 'npn',
    saturationCurrent: 1e-13,
    forwardBeta: 400,
    reverseBeta: 1,
  },
  resistor('regBleed', out, gnd, 100_000),
];

/** I2C pull-ups on these modules (Ω), to their supply. */
export const PRECISION_MODULE_PULLUP = 10_000;

/**
 * A 3–5 V module with its own 3.3 V regulator: damaged above about 6.5 V or
 * with its supply reversed (ADR-0016), as the #239 modules are.
 */
const MODULE_RATINGS = {
  maxVoltage: 6.5,
  maxReverseVoltage: 0.3,
  ratedPrimitive: 'draw',
  whenDamaged: 'open',
} as const;

/** A 3.3 V-only chip with no regulator: 5 V damages it (absolute maximum about 3.8 V). */
const CHIP_3V3_RATINGS = {
  maxVoltage: 4.2,
  maxReverseVoltage: 0.3,
  ratedPrimitive: 'draw',
  whenDamaged: 'open',
} as const;

/** A lux Stimulus on a log slider, from a dark room to sunshine. */
const lux = (max: number): StimulusSchema => ({
  type: 'number',
  unit: 'lx',
  default: 300,
  min: 0.1,
  max,
  step: 0.1,
  logarithmic: true,
});

/** The same tilt, turn-rate and heading Stimuli as the #239 IMUs (`motion-sensors.ts`). */
const ROLL: StimulusSchema = {
  type: 'number',
  unit: '°',
  default: 0,
  min: -180,
  max: 180,
  step: 1,
};
const PITCH: StimulusSchema = { type: 'number', unit: '°', default: 0, min: -90, max: 90, step: 1 };
const RATE: StimulusSchema = {
  type: 'number',
  unit: '°/s',
  default: 0,
  min: -500,
  max: 500,
  step: 1,
};
const HEADING: StimulusSchema = {
  type: 'number',
  unit: '°',
  default: 0,
  min: 0,
  max: 359,
  step: 1,
};
const TEMPERATURE: StimulusSchema = {
  type: 'number',
  unit: '°C',
  default: 25,
  min: -40,
  max: 85,
  step: 1,
};

// ---------------------------------------------------------------------------
// TSL2561 lux sensor
// ---------------------------------------------------------------------------

/** The TSL2561's three addresses: ADDR to GND, left open (floating) or to VCC. */
export const TSL2561_ADDRESS_LOW = 0x29;
export const TSL2561_ADDRESS_FLOAT = 0x39;
export const TSL2561_ADDRESS_HIGH = 0x49;

/**
 * A TSL2561 light-to-digital sensor module: a broadband photodiode (visible
 * and infrared) and an infrared-only one, whose two counts give lux the way
 * the human eye sees it. 3.3 V only, with no regulator. ADDR has three
 * states: low 0x29, open 0x39 (the module leaves it floating) and high 0x49;
 * here two comparators on ADDR, against a quarter and three quarters of the
 * supply, tell them apart. INT goes low when the light leaves the window the
 * board sets.
 */
export const tsl2561: ComponentDefinition = {
  id: 'tsl2561',
  ...names('tsl2561'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'precisionSensorModule', params: { style: 'tsl2561' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    pin('addr', 'ADDR', 'pin.address', 4, true),
    pin('int', 'INT', 'pin.interrupt', 5, true),
  ],
  settings: {},
  stimuli: { light: lux(40_000) },
  electrical: [
    // About 0.25 mA while powered up.
    resistor('draw', 'vcc', 'gnd', 13_000),
    resistor('pullupSda', 'vcc', 'sda', PRECISION_MODULE_PULLUP),
    resistor('pullupScl', 'vcc', 'scl', PRECISION_MODULE_PULLUP),
    resistor('pullupInt', 'vcc', 'int', PRECISION_MODULE_PULLUP),
    // Left open, ADDR floats to half the supply (two equal resistors inside the model).
    resistor('addrUp', 'vcc', 'addr', 100_000),
    resistor('addrDown', 'addr', 'gnd', 100_000),
    // The references the ADDR comparators measure against: ¾ and ¼ of the supply.
    resistor('refTop', 'vcc', '#hi', 10_000),
    resistor('refMid', '#hi', '#lo', 20_000),
    resistor('refBottom', '#lo', 'gnd', 10_000),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'tsl2561',
      inputs: {
        sda: { terminal: 'sda' },
        scl: { terminal: 'scl' },
        addrHigh: { terminal: 'addr', against: '#hi' },
        addrLow: { terminal: 'addr', against: '#lo', inverted: true },
      },
      outputs: { int: { terminal: 'int', type: 'openDrain' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {
        address: TSL2561_ADDRESS_FLOAT,
        addressLow: TSL2561_ADDRESS_LOW,
        addressHigh: TSL2561_ADDRESS_HIGH,
      },
    },
  ],
  ratings: CHIP_3V3_RATINGS,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// VEML7700 lux sensor
// ---------------------------------------------------------------------------

/** The VEML7700's fixed I2C address. */
export const VEML7700_ADDRESS = 0x10;

/**
 * A VEML7700 ambient light sensor module: one photodiode filtered to the
 * eye's response and a white channel, 16-bit counts over I2C at 0x10, from
 * 0.0036 lx a count up to about 120 000 lx. The module has a 3.3 V regulator
 * (3Vo is its output) and pull-ups, so it runs from 3.3 or 5 V.
 */
export const veml7700: ComponentDefinition = {
  id: 'veml7700',
  ...names('veml7700'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'precisionSensorModule', params: { style: 'veml7700' } },
  pins: [
    pin('vin', 'VIN', 'pin.supply', 0),
    pin('v3', '3Vo', 'pin.mcu.threeVolts', 1, true),
    pin('gnd', 'GND', 'pin.ground', 2),
    pin('scl', 'SCL', 'pin.i2c.scl', 3),
    pin('sda', 'SDA', 'pin.i2c.sda', 4),
  ],
  settings: {},
  stimuli: { light: lux(120_000) },
  electrical: [
    // About 0.1 mA with the regulator.
    resistor('draw', 'vin', 'gnd', 33_000),
    resistor('pullupSda', 'vin', 'sda', PRECISION_MODULE_PULLUP),
    resistor('pullupScl', 'vin', 'scl', PRECISION_MODULE_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'veml7700',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: {},
      power: { vcc: 'vin', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: VEML7700_ADDRESS },
    },
    ...regulator('vin', 'v3'),
  ],
  ratings: MODULE_RATINGS,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// GUVA-S12SD analogue UV sensor
// ---------------------------------------------------------------------------

/** The GUVA-S12SD module's output: about 0.1 V for each step of the UV index. */
export const GUVA_VOLTS_PER_UV_INDEX = 0.1;
const GUVA_REFERENCE = 2.5;
const GUVA_SENSE_TOP = 100e6;
const GUVA_SENSE_PER_INDEX = 1_000;
const GUVA_OUTPUT_LOAD = 1_000;

/**
 * A GUVA-S12SD UV sensor module: a gallium nitride photodiode that sees only
 * UV-A and UV-B (240–370 nm) and an op-amp that turns its tiny current into a
 * voltage on OUT, about 0.1 V for each step of the UV index, so `analogRead`
 * reads it. 2.5–5 V. Inside the model, as the LM35's: a reference from VCC
 * (so no output without power), a sense divider that follows the UV index and
 * an output stage.
 */
export const guvaS12sd: ComponentDefinition = {
  id: 'guva-s12sd',
  ...names('guvaS12sd'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'precisionSensorModule', params: { style: 'guvaS12sd' } },
  pins: [
    pin('gnd', 'GND', 'pin.ground', 0),
    pin('vcc', 'VCC', 'pin.supply', 1),
    pin('out', 'OUT', 'pin.analogOutput', 2),
  ],
  settings: {},
  stimuli: {
    uvIndex: { type: 'number', unit: '', default: 3, min: 0, max: 15, step: 0.5 },
  },
  electrical: [
    // About 0.1 mA for the op-amp.
    resistor('draw', 'vcc', 'gnd', 33_000),
    resistor('refBias', 'vcc', '#ref', 15_000),
    {
      id: 'reference',
      kind: 'diode',
      terminals: ['gnd', '#ref'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
      breakdownVoltage: GUVA_REFERENCE,
      breakdownCurrent: 5e-5,
    },
    resistor('senseTop', '#ref', '#t', GUVA_SENSE_TOP),
    {
      id: 'sense',
      kind: 'resistor',
      terminals: ['#t', 'gnd'],
      resistance: 3 * GUVA_SENSE_PER_INDEX,
      response: {
        stimulus: 'uvIndex',
        curve: { type: 'linear', r0: 0, slope: GUVA_SENSE_PER_INDEX, min: 1e-3, max: 30_000 },
      },
    },
    resistor('load', 'out', 'gnd', GUVA_OUTPUT_LOAD),
    {
      id: 'output',
      kind: 'currentSource',
      terminals: ['gnd', 'out'],
      current: 0,
      control: {
        terminals: ['#t', 'gnd'],
        // V(#t) ≈ Vref × R(UVI) / top, so out = gain × V(#t) × load is 0.1 V per index.
        gain:
          (GUVA_VOLTS_PER_UV_INDEX * GUVA_SENSE_TOP) /
          (GUVA_REFERENCE * GUVA_SENSE_PER_INDEX * GUVA_OUTPUT_LOAD),
      },
    },
  ],
  ratings: MODULE_RATINGS,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// AS7341 spectral sensor
// ---------------------------------------------------------------------------

/** The AS7341's fixed I2C address. */
export const AS7341_ADDRESS = 0x39;

/** What the spectral sensor sees before anything is set: a white card in a dim room. */
const DIM_WHITE = colourValue(255, 255, 255, 0.3);

/**
 * An AS7341 eleven-channel spectral sensor module: eight colour channels
 * from violet (415 nm) to deep red (680 nm), clear, near-infrared and
 * flicker, over I2C at 0x39. Its six ADCs read the channels through a
 * switch matrix (SMUX), so a board reads F1–F4 and then F5–F8. It sees the
 * Colour Stimulus (ADR-0088). The module has a 3.3 V regulator (3Vo) and a
 * white LED for lighting what it looks at.
 */
export const as7341: ComponentDefinition = {
  id: 'as7341',
  ...names('as7341'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'precisionSensorModule', params: { style: 'as7341' } },
  pins: [
    pin('vin', 'VIN', 'pin.supply', 0),
    pin('v3', '3Vo', 'pin.mcu.threeVolts', 1, true),
    pin('gnd', 'GND', 'pin.ground', 2),
    pin('scl', 'SCL', 'pin.i2c.scl', 3),
    pin('sda', 'SDA', 'pin.i2c.sda', 4),
    pin('int', 'INT', 'pin.interrupt', 5, true),
    labelled('gpio', 'GPIO', 6, true),
  ],
  settings: {},
  stimuli: { colour: { type: 'colour', default: DIM_WHITE } },
  electrical: [
    // About 0.3 mA for the chip and regulator.
    resistor('draw', 'vin', 'gnd', 15_000),
    resistor('pullupSda', 'vin', 'sda', PRECISION_MODULE_PULLUP),
    resistor('pullupScl', 'vin', 'scl', PRECISION_MODULE_PULLUP),
    resistor('pullupInt', 'vin', 'int', PRECISION_MODULE_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'as7341',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: { int: { terminal: 'int', type: 'openDrain' } },
      power: { vcc: 'vin', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: AS7341_ADDRESS },
    },
    ...regulator('vin', 'v3'),
  ],
  ratings: MODULE_RATINGS,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// MPU9250 nine-axis IMU (GY-9250)
// ---------------------------------------------------------------------------

/** The MPU9250's two addresses (AD0 low or high), and its AK8963 compass's. */
export const MPU9250_ADDRESS_LOW = 0x68;
export const MPU9250_ADDRESS_HIGH = 0x69;
export const AK8963_ADDRESS = 0x0c;

/**
 * An MPU9250 nine-axis IMU module (GY-9250): an MPU6050-style accelerometer
 * and gyroscope with an AK8963 compass inside, over I2C at 0x68 (AD0 high:
 * 0x69). The compass answers at 0x0C once the board turns on the chip's
 * bypass, as the libraries do. NCS high (pulled up) means I2C; EDA and ECL
 * are its auxiliary bus. A 3.3 V regulator lets it run from 3–5 V.
 */
export const mpu9250: ComponentDefinition = {
  id: 'mpu9250',
  ...names('mpu9250'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'precisionSensorModule', params: { style: 'mpu9250' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    labelled('eda', 'EDA', 4, true),
    labelled('ecl', 'ECL', 5, true),
    pin('ad0', 'AD0', 'pin.address', 6, true),
    pin('int', 'INT', 'pin.interrupt', 7, true),
    pin('ncs', 'NCS', 'pin.chipSelect', 8, true),
    labelled('fsync', 'FSYNC', 9, true),
  ],
  settings: {},
  stimuli: {
    roll: ROLL,
    pitch: PITCH,
    rateX: RATE,
    rateY: RATE,
    rateZ: RATE,
    heading: HEADING,
    temperature: TEMPERATURE,
  },
  electrical: [
    // About 3.7 mA for the chip, compass, regulator and power LED.
    resistor('draw', 'vcc', 'gnd', 1_300),
    resistor('pullupSda', 'vcc', 'sda', PRECISION_MODULE_PULLUP),
    resistor('pullupScl', 'vcc', 'scl', PRECISION_MODULE_PULLUP),
    resistor('pullupEda', 'vcc', 'eda', PRECISION_MODULE_PULLUP),
    resistor('pullupEcl', 'vcc', 'ecl', PRECISION_MODULE_PULLUP),
    // AD0 and FSYNC are pulled down, NCS up (I2C).
    resistor('pulldownAd0', 'ad0', 'gnd', PRECISION_MODULE_PULLUP),
    resistor('pulldownFsync', 'fsync', 'gnd', PRECISION_MODULE_PULLUP),
    resistor('pullupNcs', 'vcc', 'ncs', PRECISION_MODULE_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'mpu9250',
      inputs: {
        sda: { terminal: 'sda' },
        scl: { terminal: 'scl' },
        ad0: { terminal: 'ad0' },
        ncs: { terminal: 'ncs' },
      },
      outputs: { int: { terminal: 'int' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: MPU9250_ADDRESS_LOW, addressHigh: MPU9250_ADDRESS_HIGH },
    },
  ],
  ratings: MODULE_RATINGS,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// BNO055 absolute orientation
// ---------------------------------------------------------------------------

/** The BNO055's addresses: ADR low (the module pulls it down) or high. */
export const BNO055_ADDRESS_A = 0x28;
export const BNO055_ADDRESS_B = 0x29;

/**
 * A BNO055 absolute orientation sensor module: an accelerometer, gyroscope
 * and compass with a processor that fuses them, so it gives heading, roll and
 * pitch in degrees (and a quaternion) straight away, over I2C at 0x28 (ADR
 * high: 0x29). It takes about 650 ms to start after power-up or a reset. RST
 * is pulled up: held low, the chip is in reset. PS0 and PS1 are pulled low
 * (I2C). A 3.3 V regulator lets it run from 3–5 V.
 */
export const bno055: ComponentDefinition = {
  id: 'bno055',
  ...names('bno055'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'precisionSensorModule', params: { style: 'bno055' } },
  pins: [
    pin('vin', 'VIN', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('sda', 'SDA', 'pin.i2c.sda', 2),
    pin('scl', 'SCL', 'pin.i2c.scl', 3),
    pin('rst', 'RST', 'pin.mcu.reset', 4, true),
    pin('int', 'INT', 'pin.interrupt', 5, true),
    pin('adr', 'ADR', 'pin.address', 6, true),
    labelled('ps0', 'PS0', 7, true),
    labelled('ps1', 'PS1', 8, true),
  ],
  settings: {},
  stimuli: {
    heading: HEADING,
    roll: ROLL,
    pitch: PITCH,
    rateX: RATE,
    rateY: RATE,
    rateZ: RATE,
    temperature: TEMPERATURE,
  },
  electrical: [
    // About 12 mA with the fusion processor running.
    resistor('draw', 'vin', 'gnd', 400),
    resistor('pullupSda', 'vin', 'sda', PRECISION_MODULE_PULLUP),
    resistor('pullupScl', 'vin', 'scl', PRECISION_MODULE_PULLUP),
    resistor('pullupRst', 'vin', 'rst', PRECISION_MODULE_PULLUP),
    resistor('pulldownAdr', 'adr', 'gnd', PRECISION_MODULE_PULLUP),
    resistor('pulldownPs0', 'ps0', 'gnd', PRECISION_MODULE_PULLUP),
    resistor('pulldownPs1', 'ps1', 'gnd', PRECISION_MODULE_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'bno055',
      inputs: {
        sda: { terminal: 'sda' },
        scl: { terminal: 'scl' },
        adr: { terminal: 'adr' },
        rst: { terminal: 'rst' },
      },
      outputs: { int: { terminal: 'int' } },
      power: { vcc: 'vin', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: BNO055_ADDRESS_A, addressHigh: BNO055_ADDRESS_B },
    },
  ],
  ratings: MODULE_RATINGS,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// ADXL335 analogue accelerometer (GY-61)
// ---------------------------------------------------------------------------

/** The ADXL335 at 3.3 V: 1.65 V at 0 g and 330 mV per g (ratiometric, 10% of its supply a g). */
export const ADXL335 = {
  supply: 3.3,
  zero: 1.65,
  perG: 0.33,
  /** Each output's own resistance (Ω): 32 kΩ inside the chip, which sets its filter with Cx. */
  output: 32_000,
} as const;
const ADXL335_REFERENCE = 2.5;
const ADXL335_SENSE_TOP = 100e6;
/** Sense resistance (Ω) a volt of output. */
const ADXL335_SENSE_PER_VOLT = 10_000;

/** One axis Stimulus, in g. */
const accel = (def: number): StimulusSchema => ({
  type: 'number',
  unit: 'g',
  default: def,
  min: -3,
  max: 3,
  step: 0.05,
});

/** One ADXL335 axis: a sense resistor that follows its Stimulus and an output stage, as the LM35's. */
const adxl335Axis = (axis: 'x' | 'y' | 'z', stimulus: string): PrimitiveDefinition[] => [
  resistor(`senseTop${axis}`, '#ref', `#${axis}`, ADXL335_SENSE_TOP),
  {
    id: `sense${axis}`,
    kind: 'resistor',
    terminals: [`#${axis}`, 'gnd'],
    resistance: ADXL335.zero * ADXL335_SENSE_PER_VOLT,
    response: {
      stimulus,
      curve: {
        type: 'linear',
        r0: ADXL335.zero * ADXL335_SENSE_PER_VOLT,
        slope: ADXL335.perG * ADXL335_SENSE_PER_VOLT,
        min: 1,
        max: ADXL335.supply * ADXL335_SENSE_PER_VOLT,
      },
    },
  },
  resistor(`load${axis}`, axis, 'gnd', ADXL335.output),
  {
    id: `output${axis}`,
    kind: 'currentSource',
    terminals: ['gnd', axis],
    current: 0,
    control: {
      terminals: [`#${axis}`, 'gnd'],
      gain: ADXL335_SENSE_TOP / (ADXL335_REFERENCE * ADXL335_SENSE_PER_VOLT * ADXL335.output),
    },
  },
];

/**
 * An ADXL335 three-axis accelerometer on its GY-61 module: three analogue
 * outputs, X, Y and Z, each 1.65 V at 0 g and 330 mV more for each g along
 * its axis (±3 g), read with `analogRead`. Flat on the bench, Z feels 1 g
 * and X and Y none. The module's 3.3 V regulator lets it run from 3–5 V;
 * each output has the chip's own 32 kΩ resistance.
 */
export const adxl335: ComponentDefinition = {
  id: 'adxl335',
  ...names('adxl335'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'precisionSensorModule', params: { style: 'adxl335' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    labelled('x', 'X', 1),
    labelled('y', 'Y', 2),
    labelled('z', 'Z', 3),
    pin('gnd', 'GND', 'pin.ground', 4),
  ],
  settings: {},
  stimuli: { accelX: accel(0), accelY: accel(0), accelZ: accel(1) },
  electrical: [
    // About 0.35 mA with the regulator.
    resistor('draw', 'vcc', 'gnd', 14_000),
    // The output stage's reference, from the supply (no output without power).
    resistor('refBias', 'vcc', '#ref', 15_000),
    {
      id: 'reference',
      kind: 'diode',
      terminals: ['gnd', '#ref'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
      breakdownVoltage: ADXL335_REFERENCE,
      breakdownCurrent: 5e-5,
    },
    ...adxl335Axis('x', 'accelX'),
    ...adxl335Axis('y', 'accelY'),
    ...adxl335Axis('z', 'accelZ'),
  ],
  ratings: MODULE_RATINGS,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// PAJ7620 gesture sensor
// ---------------------------------------------------------------------------

/** The PAJ7620's fixed I2C address. */
export const PAJ7620_ADDRESS = 0x73;

/**
 * The nine gestures it recognises, in the order of the gesture result bits
 * (and of RevEng_PAJ7620's `Gesture` values 1–9): each is a momentary
 * Stimulus, one gesture a press.
 */
export const PAJ7620_GESTURES = [
  'swipeUp',
  'swipeDown',
  'swipeLeft',
  'swipeRight',
  'gestureForward',
  'gestureBackward',
  'gestureClockwise',
  'gestureAnticlockwise',
  'gestureWave',
] as const;

/**
 * A PAJ7620U2 gesture sensor module: an infrared LED and a tiny camera with
 * its own processor that recognises nine hand gestures 5–15 cm away (up,
 * down, left, right, forward, backward, clockwise, anticlockwise and a wave)
 * and reports each over I2C at 0x73. INT goes low when it sees one. The
 * module has a regulator, so it runs from 3.3 or 5 V.
 */
export const paj7620: ComponentDefinition = {
  id: 'paj7620',
  ...names('paj7620'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'precisionSensorModule', params: { style: 'paj7620' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    pin('int', 'INT', 'pin.interrupt', 4, true),
  ],
  settings: {},
  stimuli: Object.fromEntries(
    PAJ7620_GESTURES.map((g) => [g, { type: 'boolean', default: false } as const]),
  ),
  electrical: [
    // About 3 mA with its infrared LED pulsing.
    resistor('draw', 'vcc', 'gnd', 1_600),
    resistor('pullupSda', 'vcc', 'sda', PRECISION_MODULE_PULLUP),
    resistor('pullupScl', 'vcc', 'scl', PRECISION_MODULE_PULLUP),
    resistor('pullupInt', 'vcc', 'int', PRECISION_MODULE_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'paj7620',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: { int: { terminal: 'int', type: 'openDrain' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: PAJ7620_ADDRESS },
    },
  ],
  ratings: MODULE_RATINGS,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// JSN-SR04T waterproof ultrasonic sensor
// ---------------------------------------------------------------------------

/** What the JSN-SR04T can range (cm): closer than its blind zone it can't hear the echo apart. */
export const JSN_SR04T_RANGE = { min: 25, max: 450 } as const;

/**
 * A JSN-SR04T waterproof ultrasonic distance sensor: one sealed transducer
 * on a 2.5 m cable (it sends and listens with the same one) and a control
 * board with the HC-SR04's Pins. A 10 µs pulse on Trig starts a measurement;
 * Echo is high for the sound's round trip. Its blind zone is about 25 cm
 * (one transducer must stop ringing before it can listen) and it reaches
 * 4.5 m. It is built for water tanks, car parking and outdoor robots.
 */
export const jsnSr04t: ComponentDefinition = {
  id: 'jsn-sr04t',
  ...names('jsnSr04t'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'precisionSensorModule', params: { style: 'jsnSr04t' } },
  pins: [
    pin('vcc', '5V', 'pin.supply', 0),
    pin('trig', 'Trig', 'pin.trigger', 1),
    pin('echo', 'Echo', 'pin.echo', 2),
    pin('gnd', 'GND', 'pin.ground', 3),
  ],
  settings: {},
  stimuli: {
    distance: {
      type: 'number',
      unit: 'cm',
      default: 100,
      min: JSN_SR04T_RANGE.min,
      max: 600,
      step: 1,
    },
  },
  electrical: [
    // About 8 mA at 5 V while idle.
    resistor('draw', 'vcc', 'gnd', 620),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'ultrasonic',
      inputs: { trigger: { terminal: 'trig' } },
      outputs: { echo: { terminal: 'echo' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      // A longer burst than the HC-SR04's, and up to 4.5 m; out of range, Echo times out.
      params: { minTrigger: 10e-6, burst: 600e-6, maxRange: 4.5, timeout: 60e-3 },
    },
  ],
  // 3–5.5 V; above 6.5 V or reversed, it is damaged.
  ratings: MODULE_RATINGS,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// TF-Luna lidar
// ---------------------------------------------------------------------------

/** The TF-Luna's I2C address (with CONFIG grounded), its UART speed and frame rate. */
export const TF_LUNA = {
  address: 0x10,
  baud: 115_200,
  /** Frames a second over UART, and readings a second over I2C. */
  rate: 100,
  /** What it ranges (cm). */
  min: 20,
  max: 800,
} as const;

/**
 * A TF-Luna single-point lidar: an infrared VCSEL and a sensor that time the
 * light's round trip, 0.2–8 m, 100 times a second. Its six-way cable has
 * 5 V, RXD/SDA, TXD/SCL, GND, CONFIG and MUX. With CONFIG open it sends a
 * 9-byte frame (0x59 0x59, distance, strength, temperature, checksum) on TXD
 * at 115200 baud; with CONFIG grounded it is an I2C device at 0x10 instead.
 * Its signal lines are 3.3 V (from its own regulator), with no pull-ups.
 */
export const tfLuna: ComponentDefinition = {
  id: 'tf-luna',
  ...names('tfLuna'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'precisionSensorModule', params: { style: 'tfLuna' } },
  pins: [
    pin('vcc', '5V', 'pin.supply', 0),
    labelled('rxd', 'RXD/SDA', 1),
    labelled('txd', 'TXD/SCL', 2),
    pin('gnd', 'GND', 'pin.ground', 3),
    labelled('config', 'CONFIG', 4, true),
    labelled('mux', 'MUX', 5, true),
  ],
  settings: {},
  stimuli: {
    distance: {
      type: 'number',
      unit: 'cm',
      default: 100,
      min: TF_LUNA.min,
      max: 1_000,
      step: 1,
    },
  },
  electrical: [
    // About 70 mA while ranging.
    resistor('draw', 'vcc', 'gnd', 72),
    // CONFIG is pulled up inside to the 3.3 V logic: open is UART.
    resistor('pullupConfig', '#v33', 'config', 47_000),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'tfLuna',
      inputs: {
        sda: { terminal: 'rxd' },
        scl: { terminal: 'txd' },
        config: { terminal: 'config' },
      },
      outputs: { tx: { terminal: 'txd' }, mux: { terminal: 'mux' } },
      power: { vcc: '#v33', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: TF_LUNA.address, baud: TF_LUNA.baud, rate: TF_LUNA.rate },
      // Its frames reach a Python board's UART by message too (ADR-0063).
      serial: [{ port: 'TXD', tx: 'txd', rx: 'rxd' }],
    },
    ...regulator('vcc', '#v33'),
  ],
  // 3.7–5.2 V, so 5 V is fine; well above that (6.5 V) or reversed, it is damaged.
  ratings: { maxVoltage: 6.5, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// Slotted speed sensor with encoder wheel (HC-020K style)
// ---------------------------------------------------------------------------

/** Slots in the encoder wheel that comes with it. */
export const ENCODER_WHEEL_SLOTS = 20;

/**
 * A slotted optical speed sensor module with its 20-slot encoder wheel: an
 * infrared LED shines across the slot to a phototransistor, and an LM393
 * comparator squares it up. As the wheel turns, OUT goes high while a vane
 * blocks the light and low while a slot lets it through: 20 pulses a turn,
 * so a board counting them (with an interrupt) works out the speed. 4.5–5.5 V.
 */
export const speedSensor: ComponentDefinition = {
  id: 'speed-sensor',
  ...names('speedSensor'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'precisionSensorModule', params: { style: 'speedSensor' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('out', 'OUT', 'pin.output', 2),
  ],
  settings: {},
  stimuli: {
    wheelSpeed: { type: 'number', unit: 'rpm', default: 0, min: 0, max: 600, step: 1 },
  },
  electrical: [
    // About 12 mA: the infrared LED, the comparator and the power LED.
    resistor('draw', 'vcc', 'gnd', 420),
    resistor('pullupOut', 'vcc', 'out', PRECISION_MODULE_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'slotEncoder',
      inputs: {},
      outputs: { out: { terminal: 'out', type: 'openDrain' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { slots: ENCODER_WHEEL_SLOTS },
    },
  ],
  ratings: MODULE_RATINGS,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// INA226 power monitor
// ---------------------------------------------------------------------------

/** The module's shunt resistor (Ω): R100. */
export const INA226_SHUNT = 0.1;
export const INA226_ADDRESSES = ['0x40', '0x41', '0x44', '0x45'] as const;

/**
 * An INA226 current and power monitor module: the current through its
 * 0.1 Ω shunt (IN+ to IN−) and the voltage on VBUS (up to 36 V), each a
 * 16-bit reading over I2C, 2.5 µV and 1.25 mV a count, and the power worked
 * out inside. Wire VBUS to IN− to watch the load's own supply. ALERT goes low
 * when a reading passes the limit the board sets. The address is set by A0
 * and A1 pads (a Setting): 0x40 as it comes.
 */
export const ina226: ComponentDefinition = {
  id: 'ina226',
  ...names('ina226'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'precisionSensorModule', params: { style: 'ina226' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    pin('alert', 'ALE', 'pin.interrupt', 4, true),
    labelled('vbus', 'VBS', 5, true),
    labelled('inp', 'IN+', 6),
    labelled('inm', 'IN−', 7),
  ],
  settings: {
    address: { type: 'enum', options: INA226_ADDRESSES, default: '0x40' },
  },
  electrical: [
    // About 0.33 mA.
    resistor('draw', 'vcc', 'gnd', 15_000),
    resistor('pullupSda', 'vcc', 'sda', PRECISION_MODULE_PULLUP),
    resistor('pullupScl', 'vcc', 'scl', PRECISION_MODULE_PULLUP),
    resistor('pullupAlert', 'vcc', 'alert', PRECISION_MODULE_PULLUP),
    resistor('shunt', 'inp', 'inm', INA226_SHUNT),
    // The bus-voltage input's resistance inside the chip (about 830 kΩ).
    resistor('busInput', 'vbus', 'gnd', 830e3),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'ina226',
      inputs: {
        sda: { terminal: 'sda' },
        scl: { terminal: 'scl' },
        inp: { terminal: 'inp' },
        inm: { terminal: 'inm' },
        vbus: { terminal: 'vbus' },
      },
      outputs: { alert: { terminal: 'alert', type: 'openDrain' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {
        address: {
          lookup: 'address',
          table: { '0x40': 0x40, '0x41': 0x41, '0x44': 0x44, '0x45': 0x45 },
        },
      },
    },
  ],
  // VS 2.7–5.5 V (absolute maximum 6 V).
  ratings: MODULE_RATINGS,
  referencePin: 'gnd',
};

export const precisionSensorComponents: readonly ComponentDefinition[] = [
  tsl2561,
  veml7700,
  guvaS12sd,
  as7341,
  mpu9250,
  bno055,
  adxl335,
  paj7620,
  jsnSr04t,
  tfLuna,
  speedSensor,
  ina226,
];

/** The schematic block and designator of each (`src/model/schematic/symbols.ts`). */
export const PRECISION_SENSOR_SCHEMATIC: Readonly<
  Record<
    string,
    {
      readonly symbol?: string;
      readonly block: { readonly name: string; readonly dip: false };
      readonly prefix: string;
    }
  >
> = {
  tsl2561: { block: { name: 'TSL2561', dip: false }, prefix: 'U' },
  veml7700: { block: { name: 'VEML7700', dip: false }, prefix: 'U' },
  'guva-s12sd': { block: { name: 'GUVA-S12SD', dip: false }, prefix: 'U' },
  as7341: { block: { name: 'AS7341', dip: false }, prefix: 'U' },
  mpu9250: { block: { name: 'MPU9250', dip: false }, prefix: 'U' },
  bno055: { block: { name: 'BNO055', dip: false }, prefix: 'U' },
  adxl335: { block: { name: 'ADXL335', dip: false }, prefix: 'U' },
  paj7620: { block: { name: 'PAJ7620', dip: false }, prefix: 'U' },
  'jsn-sr04t': { block: { name: 'JSN-SR04T', dip: false }, prefix: 'U' },
  'tf-luna': { block: { name: 'TF-Luna', dip: false }, prefix: 'U' },
  'speed-sensor': { block: { name: 'SPEED', dip: false }, prefix: 'U' },
  ina226: { block: { name: 'INA226', dip: false }, prefix: 'U' },
};

/**
 * These sensors on a Robot chassis in an Arena Run read its pose (#282,
 * `motion-mount.ts`), in place of their Stimuli, as #239's do.
 */
export const PRECISION_MOTION_KINDS: Readonly<
  Record<string, 'imuCompass' | 'gravity' | 'rangeCm'>
> = {
  [mpu9250.id]: 'imuCompass',
  [bno055.id]: 'imuCompass',
  [adxl335.id]: 'gravity',
  [jsnSr04t.id]: 'rangeCm',
  [tfLuna.id]: 'rangeCm',
};
