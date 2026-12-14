import { LED_EMISSION_COEFFICIENT, LED_SATURATION_CURRENT } from './components';
import type { ComponentDefinition, PinDefinition, PrimitiveDefinition } from './types';

/**
 * Motion and position sensors (#239, ADR-0108): an MPU6050 six-axis IMU, an
 * ADXL345 accelerometer, a QMC5883L-style compass, a VL53L0X laser
 * time-of-flight distance sensor, a Sharp GP2Y0A21 analog IR distance
 * sensor, an RCWL-0516 microwave radar and an SW-420 vibration module, each
 * as the common breakout module.
 *
 * The four I2C chips answer the board message by message (ADR-0063) from a
 * register map like the real chip's (`src/sim/motion-sensors.ts`), reading
 * their Stimuli: tilt and rotation rate, heading, distance. On a Robot
 * chassis in an Arena Run, the IMUs, the compass and the time-of-flight
 * sensor read the robot's real pose and a ray cast instead (ADR-0076). The
 * GP2Y0A21's output is a voltage that follows its non-linear curve, fold-back
 * below 7 cm included; the RCWL-0516 holds its output high for 2 s after
 * motion; the SW-420 compares its vibration switch against a sensitivity pot.
 */

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

const pin = (id: string, name: string, nameKey: string, x: number, optional = false) =>
  ({ id, name, nameKey, offset: { x, z: 0 }, ...(optional && { optional }) }) as PinDefinition;

const labelled = (id: string, name: string, x: number, optional = false) =>
  pin(id, name, 'pin.mcu.labelled', x, optional);

const resistor = (id: string, a: string, b: string, resistance: number): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

/**
 * A breakout with its own 3.3 V regulator: runs from 3.3 to 5 V, damaged
 * above about 6.5 V (the regulator's limit) or with its supply reversed.
 */
const MODULE_RATINGS = {
  maxVoltage: 6.5,
  maxReverseVoltage: 0.5,
  ratedPrimitive: 'draw',
  whenDamaged: 'open',
} as const;

/**
 * The module's 3.3 V regulator, whose output (terminal `v3`) feeds the chip's
 * pull-ups and logic: a zener reference and a pass transistor, as the
 * TCS34725 module's.
 */
function regulator(vin: string, gnd: string, v3: string): PrimitiveDefinition[] {
  return [
    resistor('regBias', vin, '#ref3', 4_700),
    {
      id: 'regZener',
      kind: 'diode',
      terminals: [gnd, '#ref3'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
      breakdownVoltage: 3.3 + 0.62,
      breakdownCurrent: 1e-4,
    },
    {
      id: 'regPass',
      kind: 'bjt',
      terminals: [vin, '#ref3', v3],
      polarity: 'npn',
      saturationCurrent: 1e-13,
      forwardBeta: 400,
      reverseBeta: 1,
    },
    resistor('regBleed', v3, gnd, 100_000),
  ];
}

/** The tilt Stimuli an accelerometer reads (degrees): roll right side down, pitch nose (X arrow) up. */
const TILT = {
  roll: { type: 'number', unit: '°', default: 0, min: -180, max: 180, step: 1 },
  pitch: { type: 'number', unit: '°', default: 0, min: -90, max: 90, step: 1 },
} as const;

/** A rotation rate Stimulus about one axis (°/s). */
const RATE = { type: 'number', unit: '°/s', default: 0, min: -500, max: 500, step: 5 } as const;

// ---------------------------------------------------------------------------
// MPU6050 (GY-521)
// ---------------------------------------------------------------------------

/** The MPU6050's two addresses: AD0 low (or open: the module pulls it down) or high. */
export const MPU6050_ADDRESS_LOW = 0x68;
export const MPU6050_ADDRESS_HIGH = 0x69;

/**
 * An MPU6050 six-axis IMU on a GY-521 module: a three-axis accelerometer and
 * gyroscope and a temperature sensor over I2C. AD0 picks 0x68 or 0x69; INT
 * goes high when the chip has something to say (motion, by default).
 */
export const mpu6050Module: ComponentDefinition = {
  id: 'mpu6050-module',
  ...names('mpu6050Module'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'motionSensorModule', params: { style: 'mpu6050' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    labelled('xda', 'XDA', 4, true),
    labelled('xcl', 'XCL', 5, true),
    pin('ad0', 'AD0', 'pin.address', 6, true),
    pin('int', 'INT', 'pin.interrupt', 7, true),
  ],
  settings: {},
  stimuli: {
    ...TILT,
    rateX: RATE,
    rateY: RATE,
    rateZ: RATE,
    temperature: { type: 'number', unit: '°C', default: 25, min: -40, max: 85, step: 0.5 },
  },
  electrical: [
    // About 4 mA for the chip, its regulator and the power LED.
    resistor('draw', 'vcc', 'gnd', 1_200),
    ...regulator('vcc', 'gnd', '#v3'),
    // The module's 4.7 kΩ pull-ups go to its own 3.3 V, so it suits 3.3 and 5 V boards alike.
    resistor('pullupSda', '#v3', 'sda', 4_700),
    resistor('pullupScl', '#v3', 'scl', 4_700),
    resistor('pullupXda', '#v3', 'xda', 4_700),
    resistor('pullupXcl', '#v3', 'xcl', 4_700),
    // AD0 is pulled down on the module: open or low is 0x68.
    resistor('pulldownAd0', 'ad0', 'gnd', 4_700),
    {
      id: 'imu',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' }, ad0: { terminal: 'ad0' } },
      outputs: { int: { terminal: 'int' } },
      power: { vcc: '#v3', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {
        address: MPU6050_ADDRESS_LOW,
        addressHigh: MPU6050_ADDRESS_HIGH,
        // I2C_DEVICE_KINDS.mpu6050
        device: 6050,
      },
    },
  ],
  ratings: MODULE_RATINGS,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// ADXL345 (GY-291)
// ---------------------------------------------------------------------------

/** The ADXL345's two I2C addresses: SDO low (the module pulls it down) or high. */
export const ADXL345_ADDRESS_LOW = 0x53;
export const ADXL345_ADDRESS_HIGH = 0x1d;

/**
 * An ADXL345 three-axis accelerometer on a GY-291 module: I2C with CS high
 * (the module pulls it up), or SPI (mode 3) with CS driven low by the board,
 * SDO then being its data out. It detects taps (the tap Stimulus) and raises
 * INT1 or INT2 for them.
 */
export const adxl345Module: ComponentDefinition = {
  id: 'adxl345-module',
  ...names('adxl345Module'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'motionSensorModule', params: { style: 'adxl345' } },
  pins: [
    pin('gnd', 'GND', 'pin.ground', 0),
    pin('vcc', 'VCC', 'pin.supply', 1),
    labelled('cs', 'CS', 2, true),
    pin('int1', 'INT1', 'pin.interrupt', 3, true),
    pin('int2', 'INT2', 'pin.interrupt', 4, true),
    pin('sdo', 'SDO', 'pin.address', 5, true),
    pin('sda', 'SDA', 'pin.i2c.sda', 6),
    pin('scl', 'SCL', 'pin.i2c.scl', 7),
  ],
  settings: {},
  stimuli: {
    ...TILT,
    // A tap on the board: a momentary button.
    tap: { type: 'boolean', default: false },
  },
  electrical: [
    // About 0.4 mA for the chip and regulator, and 2 mA for the power LED.
    resistor('draw', 'vcc', 'gnd', 2_000),
    ...regulator('vcc', 'gnd', '#v3'),
    resistor('pullupSda', '#v3', 'sda', 4_700),
    resistor('pullupScl', '#v3', 'scl', 4_700),
    // CS pulled up picks I2C; SDO pulled down picks 0x53.
    resistor('pullupCs', '#v3', 'cs', 10_000),
    resistor('pulldownSdo', 'sdo', 'gnd', 10_000),
    {
      id: 'accel',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: {
        sda: { terminal: 'sda' },
        scl: { terminal: 'scl' },
        sdo: { terminal: 'sdo' },
        cs: { terminal: 'cs' },
      },
      outputs: { int1: { terminal: 'int1' }, int2: { terminal: 'int2' } },
      power: { vcc: '#v3', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {
        address: ADXL345_ADDRESS_LOW,
        addressHigh: ADXL345_ADDRESS_HIGH,
        // I2C_DEVICE_KINDS.adxl345
        device: 345,
      },
    },
  ],
  ratings: MODULE_RATINGS,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// QMC5883L compass (GY-271)
// ---------------------------------------------------------------------------

/** The QMC5883L's fixed I2C address (an HMC5883L, which the module once carried, is at 0x1E). */
export const QMC5883L_ADDRESS = 0x0d;

/**
 * A three-axis compass module (GY-271, with the QMC5883L chip that replaced
 * the HMC5883L on these boards): the Earth's magnetic field over I2C. The
 * heading Stimulus turns the module: 0° faces its X arrow north, 90° east.
 */
export const compassModule: ComponentDefinition = {
  id: 'compass-module',
  ...names('compassModule'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'motionSensorModule', params: { style: 'qmc5883l' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    labelled('drdy', 'DRDY', 4, true),
  ],
  settings: {},
  stimuli: {
    heading: { type: 'number', unit: '°', default: 0, min: 0, max: 359, step: 1 },
  },
  electrical: [
    // About 2.6 mA measuring, with the regulator and power LED.
    resistor('draw', 'vcc', 'gnd', 1_900),
    ...regulator('vcc', 'gnd', '#v3'),
    resistor('pullupSda', '#v3', 'sda', 4_700),
    resistor('pullupScl', '#v3', 'scl', 4_700),
    {
      id: 'compass',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: { drdy: { terminal: 'drdy' } },
      power: { vcc: '#v3', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      // I2C_DEVICE_KINDS.qmc5883l
      params: { address: QMC5883L_ADDRESS, device: 5883 },
    },
  ],
  ratings: MODULE_RATINGS,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// VL53L0X laser time-of-flight distance sensor
// ---------------------------------------------------------------------------

/** The VL53L0X's address at power-up; a Program can move it (`setAddress`) until XSHUT or power resets it. */
export const VL53L0X_ADDRESS = 0x29;

/** What the VL53L0X measures (mm): 30 to 2000; past that it reports out of range. */
export const VL53L0X_RANGE = { min: 30, max: 2000 } as const;

/**
 * A VL53L0X laser time-of-flight module: times a pulse of infrared laser
 * light to the nearest thing ahead and back, over I2C. XSHUT low shuts it
 * down (the module pulls it up); GPIO1 is its interrupt, open drain.
 */
export const vl53l0xModule: ComponentDefinition = {
  id: 'vl53l0x-module',
  ...names('vl53l0xModule'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'motionSensorModule', params: { style: 'vl53l0x' } },
  pins: [
    pin('vin', 'VIN', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    pin('gpio1', 'GPIO1', 'pin.interrupt', 4, true),
    labelled('xshut', 'XSHUT', 5, true),
  ],
  settings: {},
  stimuli: {
    // Up to 2.5 m: past 2 m the sensor sees nothing and says so.
    distance: { type: 'number', unit: 'mm', default: 500, min: 10, max: 2500, step: 5 },
  },
  electrical: [
    // About 19 mA while ranging (the laser's pulses), with the regulator.
    resistor('draw', 'vin', 'gnd', 270),
    ...regulator('vin', 'gnd', '#v3'),
    resistor('pullupSda', '#v3', 'sda', 10_000),
    resistor('pullupScl', '#v3', 'scl', 10_000),
    resistor('pullupXshut', '#v3', 'xshut', 47_000),
    resistor('pullupGpio1', '#v3', 'gpio1', 10_000),
    {
      id: 'tof',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' }, xshut: { terminal: 'xshut' } },
      outputs: { gpio1: { terminal: 'gpio1', type: 'openDrain' } },
      power: { vcc: '#v3', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      // I2C_DEVICE_KINDS.vl53l0x
      params: { address: VL53L0X_ADDRESS, device: 530 },
    },
  ],
  ratings: MODULE_RATINGS,
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// Sharp GP2Y0A21 analog IR distance sensor
// ---------------------------------------------------------------------------

/**
 * The GP2Y0A21's output (V, on a 5 V supply) against distance (cm), from the
 * datasheet's typical curve for a white card: it peaks at about 3.1 V near
 * 7 cm, falls as 1/distance out to 80 cm and beyond, and folds back below
 * 7 cm, so a very near object reads like a far one.
 */
export const GP2Y0A21_CURVE: readonly (readonly [number, number])[] = [
  [0, 0.4],
  [1, 0.6],
  [2, 1.0],
  [3, 1.55],
  [4, 2.1],
  [5, 2.6],
  [6, 2.95],
  [7, 3.1],
  [8, 2.95],
  [9, 2.6],
  [10, 2.3],
  [12, 1.95],
  [15, 1.6],
  [20, 1.3],
  [25, 1.07],
  [30, 0.92],
  [40, 0.74],
  [50, 0.61],
  [60, 0.53],
  [70, 0.47],
  [80, 0.42],
  [100, 0.36],
  [150, 0.3],
];

/** The GP2Y0A21's output stage: an output resistance into a load that sets its voltage. */
export const GP2Y0A21 = {
  /** The output resistor from VCC to Vo (Ω). */
  top: 1_000,
  /** The supply its curve is for (V). */
  supply: 5,
} as const;

/** The output voltage (V, 5 V supply) for something `cm` away, from the curve. */
export function gp2y0a21Voltage(cm: number): number {
  const pts = GP2Y0A21_CURVE;
  if (cm <= pts[0]![0]) return pts[0]![1];
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i]!;
    if (cm <= x1) {
      const [x0, y0] = pts[i - 1]!;
      return y0 + ((y1 - y0) * (cm - x0)) / (x1 - x0);
    }
  }
  return pts[pts.length - 1]![1];
}

/**
 * The lower resistor of the output divider for each point of the curve:
 * with `top` from VCC to Vo, this from Vo to GND gives the curve's voltage.
 */
const GP2Y0A21_POINTS = GP2Y0A21_CURVE.map(
  ([cm, v]) => [cm, (GP2Y0A21.top * v) / (GP2Y0A21.supply - v)] as const,
);

/**
 * A Sharp GP2Y0A21-style analog IR distance sensor (10–80 cm): an IR LED and
 * a position-sensing detector that triangulate the spot's reflection. Its Vo
 * is a voltage a board reads with `analogRead`: high near, low far, and
 * falling again closer than about 7 cm. Pins in its JST order: Vo, GND, VCC.
 */
export const gp2y0a21: ComponentDefinition = {
  id: 'gp2y0a21',
  ...names('gp2y0a21'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'motionSensorModule', params: { style: 'gp2y0a21' } },
  pins: [
    pin('vo', 'Vo', 'pin.output', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('vcc', 'VCC', 'pin.supply', 2),
  ],
  settings: {},
  stimuli: {
    distance: { type: 'number', unit: 'cm', default: 30, min: 1, max: 150, step: 0.5 },
  },
  electrical: [
    // About 30 mA, most of it the IR LED's pulses.
    resistor('draw', 'vcc', 'gnd', 167),
    resistor('out-top', 'vcc', 'vo', GP2Y0A21.top),
    {
      id: 'detector',
      kind: 'resistor',
      terminals: ['vo', 'gnd'],
      resistance: 1_000,
      response: { stimulus: 'distance', curve: { type: 'table', points: GP2Y0A21_POINTS } },
    },
  ],
  // 4.5–5.5 V; the absolute maximum is 7 V.
  ratings: { maxVoltage: 7, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// RCWL-0516 microwave radar motion sensor
// ---------------------------------------------------------------------------

/** How long OUT stays high after the last motion (s): the module's default 2 s. */
export const RCWL0516_HOLD = 2;

/**
 * An RCWL-0516 microwave Doppler radar module: sees movement through thin
 * walls and boxes, and holds OUT high (3.3 V) for 2 s after the last of it,
 * longer while movement goes on. VIN takes 4 to 28 V; 3V3 is its regulator's
 * output. CDS is for a light sensor: held low, it stops the module (so it
 * works only in the dark); left open it always works.
 */
export const rcwl0516: ComponentDefinition = {
  id: 'rcwl0516',
  ...names('rcwl0516'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'motionSensorModule', params: { style: 'rcwl0516' } },
  pins: [
    pin('v3', '3V3', 'pin.mcu.threeVolts', 0, true),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('out', 'OUT', 'pin.output', 2),
    pin('vin', 'VIN', 'pin.supply', 3),
    labelled('cds', 'CDS', 4, true),
  ],
  settings: {},
  stimuli: {
    // Someone moving near it: a momentary button.
    motion: { type: 'boolean', default: false },
  },
  electrical: [
    // About 3 mA.
    resistor('draw', 'vin', 'gnd', 1_700),
    ...regulator('vin', 'gnd', 'v3'),
    // CDS is pulled up: open, the module works in any light.
    resistor('pullupCds', 'v3', 'cds', 100_000),
    {
      id: 'radar',
      kind: 'digitalBlock',
      logic: 'radarMotion',
      inputs: { cds: { terminal: 'cds' } },
      outputs: { out: { terminal: 'out' } },
      power: { vcc: 'v3', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 100,
      params: { holdTime: RCWL0516_HOLD },
    },
  ],
  // VIN is 4–28 V; past 30 V, or reversed, the regulator is damaged.
  ratings: { maxVoltage: 30, maxReverseVoltage: 0.5, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// SW-420 vibration module
// ---------------------------------------------------------------------------

/**
 * How hard the SW-420's spring switch is shaken sets how long it is open: a
 * resistance from closed (still) to open (shaken hard), against a 10 kΩ
 * pull-up, so its voltage rises with the shaking.
 */
const SHAKE_CURVE = { type: 'power', r0: 10_000, x0: 50, gamma: -2, min: 100, max: 1e6 } as const;

/**
 * An SW-420 vibration sensor module: a normally closed spring switch and an
 * LM393 comparator. Still, DO is LOW and its DO light is on; shaken harder
 * than the sensitivity pot allows, DO goes HIGH and the light goes out.
 */
export const sw420: ComponentDefinition = {
  id: 'sw420',
  ...names('sw420'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'motionSensorModule', params: { style: 'sw420' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('do', 'DO', 'pin.output', 2),
  ],
  settings: {
    sensitivity: { type: 'number', unit: '%', default: 50, min: 0, max: 100 },
  },
  stimuli: {
    shake: { type: 'number', unit: '%', default: 0, min: 0, max: 100, step: 1 },
  },
  electrical: [
    // About 4 mA with the power light.
    resistor('draw', 'vcc', 'gnd', 1_200),
    resistor('pullSwitch', 'vcc', '#sw', 10_000),
    {
      id: 'switch',
      kind: 'resistor',
      terminals: ['#sw', 'gnd'],
      resistance: 100,
      response: { stimulus: 'shake', curve: SHAKE_CURVE },
    },
    // The sensitivity pot sets the reference: 80 % of VCC at 0 down to 20 % at 100.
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
    // The comparator's open-collector output pulls DO low while the switch is closed.
    {
      id: 'cmp',
      kind: 'digitalBlock',
      logic: 'not',
      inputs: { a: { terminal: '#sw', against: '#ref', inverted: true } },
      outputs: { y: { terminal: 'do', type: 'openDrain' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
    },
    resistor('pullDo', 'vcc', 'do', 10_000),
    // The DO light: lit while DO is low (still).
    resistor('indR', 'vcc', '#i', 1e3),
    {
      id: 'ind',
      kind: 'diode',
      terminals: ['#i', 'do'],
      saturationCurrent: LED_SATURATION_CURRENT.green,
      emissionCoefficient: LED_EMISSION_COEFFICIENT,
      seriesResistance: 10,
    },
  ],
  ratings: MODULE_RATINGS,
  lights: [{ primitive: 'ind', colour: 'green', fullCurrent: 0.003 }],
  referencePin: 'gnd',
};

/** The #239 Components, in parts-drawer order. */
export const motionSensorComponents: readonly ComponentDefinition[] = [
  mpu6050Module,
  adxl345Module,
  compassModule,
  vl53l0xModule,
  gp2y0a21,
  rcwl0516,
  sw420,
];

/** How each is drawn on the schematic (as in `LIBRARY_SCHEMATIC`): a labelled block. */
export const MOTION_SENSOR_SCHEMATIC: Readonly<
  Record<
    string,
    {
      readonly symbol?: string;
      readonly block: { readonly name: string; readonly dip: false };
      readonly prefix: string;
    }
  >
> = {
  'mpu6050-module': { block: { name: 'MPU6050', dip: false }, prefix: 'U' },
  'adxl345-module': { block: { name: 'ADXL345', dip: false }, prefix: 'U' },
  'compass-module': { block: { name: 'QMC5883L', dip: false }, prefix: 'U' },
  'vl53l0x-module': { block: { name: 'VL53L0X', dip: false }, prefix: 'U' },
  gp2y0a21: { block: { name: 'GP2Y0A21', dip: false }, prefix: 'U' },
  rcwl0516: { block: { name: 'RCWL-0516', dip: false }, prefix: 'U' },
  sw420: { block: { name: 'SW-420', dip: false }, prefix: 'U' },
};

/**
 * What each motion sensor reads from a Robot chassis it rides on in an Arena
 * Run (ADR-0076): its tilt and turning, the heading, or a ray ahead.
 */
export const MOTION_SENSOR_KINDS: Readonly<Record<string, 'imu' | 'compass' | 'tof'>> = {
  'mpu6050-module': 'imu',
  'adxl345-module': 'imu',
  'compass-module': 'compass',
  'vl53l0x-module': 'tof',
};
