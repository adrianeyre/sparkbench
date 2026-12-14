import { colourValue } from './stimulus-colour';
import type { ComponentDefinition, PinDefinition, PrimitiveDefinition } from './types';

/**
 * Light and colour sensors (#237, ADR-0092): the BH1750 light meter, the
 * TCS34725 and TCS3200 colour sensors and the APDS-9960 gesture, proximity
 * and colour sensor, each as the common breakout module. The I2C ones answer
 * the board message by message (ADR-0063) from a register map like the real
 * chip's; the TCS3200 sends a square wave whose frequency follows the light.
 * Electrically each is its supply draw, its module's pull-ups and a digital
 * block that reads its Nets (`src/sim/light-sensors.ts`).
 */

const pin = (
  id: string,
  name: string,
  nameKey: string,
  x: number,
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z: 0 }, ...(optional && { optional }) });

const resistor = (id: string, a: string, b: string, resistance: number): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

/** I2C pull-ups on these modules (Ω), to their supply. */
export const LIGHT_MODULE_PULLUP = 10_000;

/** The BH1750's two addresses: ADDR low (or left open: the module pulls it down) or high. */
export const BH1750_ADDRESS_LOW = 0x23;
export const BH1750_ADDRESS_HIGH = 0x5c;

/** A BH1750 light meter module (GY-302 style): lux over I2C, address chosen by its ADDR pin. */
export const bh1750: ComponentDefinition = {
  id: 'bh1750',
  nameKey: 'component.bh1750.name',
  descriptionKey: 'component.bh1750.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'lightSensorModule', params: { style: 'bh1750' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    pin('addr', 'ADDR', 'pin.address', 4, true),
  ],
  settings: {},
  stimuli: {
    // The chip reads 1–65535 lx; a log slider covers a dark room to sunshine.
    light: {
      type: 'number',
      unit: 'lx',
      default: 300,
      min: 1,
      max: 65_535,
      step: 1,
      logarithmic: true,
    },
  },
  electrical: [
    // About 0.2 mA through the module's 3.3 V regulator.
    resistor('draw', 'vcc', 'gnd', 20_000),
    resistor('pullupSda', 'vcc', 'sda', LIGHT_MODULE_PULLUP),
    resistor('pullupScl', 'vcc', 'scl', LIGHT_MODULE_PULLUP),
    // ADDR is pulled down on the module: open or low is 0x23.
    resistor('pulldownAddr', 'addr', 'gnd', LIGHT_MODULE_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'bh1750',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' }, addr: { terminal: 'addr' } },
      outputs: {},
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: BH1750_ADDRESS_LOW, addressHigh: BH1750_ADDRESS_HIGH },
    },
  ],
  // The module's regulator takes up to about 7 V; reversed, the chip is damaged.
  ratings: { maxVoltage: 7, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

/** What a colour sensor sees before anything is set: a white card in a dim room. */
const DIM_WHITE = colourValue(255, 255, 255, 0.3);

/** The TCS34725's fixed I2C address. */
export const TCS34725_ADDRESS = 0x29;

/** A TCS34725 colour sensor module: red, green, blue and clear counts over I2C, with a white LED. */
export const tcs34725: ComponentDefinition = {
  id: 'tcs34725',
  nameKey: 'component.tcs34725.name',
  descriptionKey: 'component.tcs34725.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'lightSensorModule', params: { style: 'tcs34725' } },
  pins: [
    pin('vin', 'VIN', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('v3', '3V3', 'pin.mcu.threeVolts', 2, true),
    pin('scl', 'SCL', 'pin.i2c.scl', 3),
    pin('sda', 'SDA', 'pin.i2c.sda', 4),
    pin('int', 'INT', 'pin.interrupt', 5, true),
    pin('led', 'LED', 'pin.ledControl', 6, true),
  ],
  settings: {},
  stimuli: { colour: { type: 'colour', default: DIM_WHITE } },
  electrical: [
    // About 0.3 mA for the chip and regulator; the white LED adds about 10 mA while on.
    resistor('draw', 'vin', 'gnd', 15_000),
    resistor('pullupSda', 'vin', 'sda', LIGHT_MODULE_PULLUP),
    resistor('pullupScl', 'vin', 'scl', LIGHT_MODULE_PULLUP),
    // LED is pulled up: the LED is on unless LED is held low.
    resistor('pullupLed', 'vin', 'led', LIGHT_MODULE_PULLUP),
    resistor('pullupInt', 'vin', 'int', LIGHT_MODULE_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'tcs34725',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' }, led: { terminal: 'led' } },
      outputs: { int: { terminal: 'int', type: 'openDrain' } },
      power: { vcc: 'vin', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: TCS34725_ADDRESS },
    },
    // The module's 3.3 V regulator, whose output is on 3V3 for other parts: a
    // zener reference and a pass transistor, as `regulator()` in extras.ts.
    resistor('regBias', 'vin', '#ref', 4_700),
    {
      id: 'regZener',
      kind: 'diode',
      terminals: ['gnd', '#ref'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
      breakdownVoltage: 3.3 + 0.62,
      breakdownCurrent: 1e-4,
    },
    {
      id: 'regPass',
      kind: 'bjt',
      terminals: ['vin', '#ref', 'v3'],
      polarity: 'npn',
      saturationCurrent: 1e-13,
      forwardBeta: 400,
      reverseBeta: 1,
    },
    resistor('regBleed', 'v3', 'gnd', 100_000),
  ],
  ratings: { maxVoltage: 7, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

/** A TCS3200 colour sensor module: a square wave whose frequency follows the light. */
export const tcs3200: ComponentDefinition = {
  id: 'tcs3200',
  nameKey: 'component.tcs3200.name',
  descriptionKey: 'component.tcs3200.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'lightSensorModule', params: { style: 'tcs3200' } },
  pins: [
    pin('s0', 'S0', 'pin.scaleSelect', 0),
    pin('s1', 'S1', 'pin.scaleSelect', 1),
    pin('oe', 'OE', 'pin.outputEnable', 2, true),
    pin('gnd', 'GND', 'pin.ground', 3),
    pin('vcc', 'VCC', 'pin.supply', 4),
    pin('out', 'OUT', 'pin.output', 5),
    pin('s2', 'S2', 'pin.filterSelect', 6),
    pin('s3', 'S3', 'pin.filterSelect', 7),
  ],
  settings: {},
  stimuli: { colour: { type: 'colour', default: DIM_WHITE } },
  electrical: [
    // Four white LEDs light the colour in front: about 20 mA at 5 V.
    resistor('draw', 'vcc', 'gnd', 250),
    // The inputs are pulled down on the module: S0 and S1 low is power-down, OE low is enabled.
    resistor('pulldownS0', 's0', 'gnd', 100_000),
    resistor('pulldownS1', 's1', 'gnd', 100_000),
    resistor('pulldownS2', 's2', 'gnd', 100_000),
    resistor('pulldownS3', 's3', 'gnd', 100_000),
    resistor('pulldownOe', 'oe', 'gnd', LIGHT_MODULE_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'tcs3200',
      inputs: {
        s0: { terminal: 's0' },
        s1: { terminal: 's1' },
        s2: { terminal: 's2' },
        s3: { terminal: 's3' },
        oe: { terminal: 'oe' },
      },
      outputs: { out: { terminal: 'out' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-7,
      outputResistance: 50,
      params: {},
    },
  ],
  // The chip's supply is 2.7–5.5 V; well above that it is damaged.
  ratings: { maxVoltage: 7, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

/** The APDS-9960's fixed I2C address. */
export const APDS9960_ADDRESS = 0x39;

/** The gesture Stimuli: momentary buttons, one for each way a hand can sweep across. */
export const APDS9960_GESTURES = ['swipeUp', 'swipeDown', 'swipeLeft', 'swipeRight'] as const;

/** An APDS-9960 module: proximity, colour and gestures over I2C, with an interrupt pin. 3.3 V only. */
export const apds9960: ComponentDefinition = {
  id: 'apds9960',
  nameKey: 'component.apds9960.name',
  descriptionKey: 'component.apds9960.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'lightSensorModule', params: { style: 'apds9960' } },
  pins: [
    pin('vl', 'VL', 'pin.irLedSupply', 0, true),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('vcc', 'VCC', 'pin.supply', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    pin('scl', 'SCL', 'pin.i2c.scl', 4),
    pin('int', 'INT', 'pin.interrupt', 5, true),
  ],
  settings: {},
  stimuli: {
    // How far a hand or object is from the sensor: closer reads a higher proximity.
    distance: { type: 'number', unit: 'cm', default: 20, min: 0, max: 20, step: 0.5 },
    colour: { type: 'colour', default: DIM_WHITE },
    ...Object.fromEntries(
      APDS9960_GESTURES.map((g) => [g, { type: 'boolean', default: false } as const]),
    ),
  },
  electrical: [
    // About 1 mA; the module has no regulator (a jumper joins VL to VCC for the IR LED).
    resistor('draw', 'vcc', 'gnd', 3_300),
    resistor('pullupSda', 'vcc', 'sda', LIGHT_MODULE_PULLUP),
    resistor('pullupScl', 'vcc', 'scl', LIGHT_MODULE_PULLUP),
    resistor('pullupInt', 'vcc', 'int', LIGHT_MODULE_PULLUP),
    resistor('jumperVl', 'vl', 'vcc', 1),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'apds9960',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: { int: { terminal: 'int', type: 'openDrain' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: APDS9960_ADDRESS },
    },
  ],
  // VCC is 2.4–3.6 V (absolute maximum 3.8 V): 5 V damages the chip. The
  // rating sits a little above, so 3.3 V doesn't warn.
  ratings: { maxVoltage: 4.2, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

export const lightSensorComponents: readonly ComponentDefinition[] = [
  bh1750,
  tcs34725,
  tcs3200,
  apds9960,
];
