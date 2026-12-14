import type {
  ComponentDefinition,
  PinDefinition,
  PrimitiveDefinition,
  StimulusSchema,
} from './types';

/**
 * Weather and air sensors (#238, ADR-0092): the BMP280 and BME280 pressure
 * sensors (I2C or SPI), the SHT31 and AHT20 temperature and humidity sensors
 * and the SGP30 air quality sensor (I2C), each as the common breakout
 * module. Each chip is a register (or command) model on the bus hub
 * (`src/sim/environment-sensors.ts`), so a board's library reads it byte by
 * byte, as the real Arduino and MicroPython drivers do, and every wiring
 * mistake the hub knows loses the message. Electrically each is its supply
 * draw, its module's pull-ups and the digital blocks that read its Nets.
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
export const ENVIRONMENT_MODULE_PULLUP = 10_000;

/** What `I2C_DEVICE_KINDS` and `SPI_DEVICE_KINDS` call each chip (`devices.ts`, `panels.ts`). */
export const ENVIRONMENT_DEVICE_KINDS = {
  bmp280: 280,
  bme280: 2800,
  sht31: 3131,
  aht20: 2020,
  sgp30: 3030,
} as const;

/** The BMP280's and BME280's addresses: SDO low (the module pulls it down) or high. */
export const BMX280_ADDRESS_LOW = 0x76;
export const BMX280_ADDRESS_HIGH = 0x77;
/** The SHT31's addresses: AD low (pulled down on the module) or high. */
export const SHT31_ADDRESS_LOW = 0x44;
export const SHT31_ADDRESS_HIGH = 0x45;
export const AHT20_ADDRESS = 0x38;
export const SGP30_ADDRESS = 0x58;

/** Standard sea-level pressure (hPa): what the libraries' `readAltitude` assumes by default. */
export const SEA_LEVEL_HPA = 1013.25;

const temperature = (min: number, max: number): StimulusSchema => ({
  type: 'number',
  unit: '°C',
  default: 20,
  min,
  max,
  step: 0.1,
});
const humidity: StimulusSchema = {
  type: 'number',
  unit: '%',
  default: 50,
  min: 0,
  max: 100,
  step: 0.1,
};
/** 300–1100 hPa: the BMP280's range, from about 9 km up to below sea level. */
const pressure: StimulusSchema = {
  type: 'number',
  unit: 'hPa',
  default: SEA_LEVEL_HPA,
  min: 300,
  max: 1100,
  step: 0.1,
};

/**
 * A 3.3 V-only Bosch module (no regulator): VCC is 1.71–3.6 V, absolute
 * maximum 4.25 V, so 5 V on VCC damages it. The rating sits a little above
 * 3.6 V so 3.3 V doesn't warn.
 */
const THREE_VOLT_ONLY = {
  maxVoltage: 4.2,
  maxReverseVoltage: 0.3,
  ratedPrimitive: 'draw',
  whenDamaged: 'open',
} as const;
/** A module with a 3.3 V regulator: 3.3–5 V on VIN; well above that it is damaged. */
const REGULATED = {
  maxVoltage: 7,
  maxReverseVoltage: 0.3,
  ratedPrimitive: 'draw',
  whenDamaged: 'open',
} as const;

/**
 * A six-pin Bosch module (BMP280 or BME280): VCC, GND, SCL, SDA, CSB, SDO.
 * With CSB left high (pulled up) it is on I2C, at 0x76 or with SDO high 0x77.
 * Pulling CSB low switches it to SPI until it is powered off: SCL is then
 * SCK, SDA is SDI (MOSI) and SDO is the data out (MISO). One chip answers
 * both ways (`src/sim/environment-sensors.ts`).
 */
function boschModule(model: 'bmp280' | 'bme280'): ComponentDefinition {
  const device = ENVIRONMENT_DEVICE_KINDS[model];
  return {
    id: model,
    nameKey: `component.${model}.name`,
    descriptionKey: `component.${model}.description`,
    category: 'sensor',
    group: 'sensors',
    geometry: { kind: 'environmentSensorModule', params: { style: model } },
    pins: [
      pin('vcc', 'VCC', 'pin.supply', 0),
      pin('gnd', 'GND', 'pin.ground', 1),
      pin('scl', 'SCL', 'pin.i2c.scl', 2),
      pin('sda', 'SDA', 'pin.i2c.sda', 3),
      pin('csb', 'CSB', 'pin.mcu.labelled', 4, true),
      pin('sdo', 'SDO', 'pin.mcu.labelled', 5, true),
    ],
    settings: {},
    stimuli:
      model === 'bme280'
        ? { temperature: temperature(-40, 85), humidity, pressure }
        : { temperature: temperature(-40, 85), pressure },
    electrical: [
      // About 1 mA while measuring, through the chip alone (no regulator on these modules).
      resistor('draw', 'vcc', 'gnd', 3_300),
      resistor('pullupSda', 'vcc', 'sda', ENVIRONMENT_MODULE_PULLUP),
      resistor('pullupScl', 'vcc', 'scl', ENVIRONMENT_MODULE_PULLUP),
      // CSB is pulled up (I2C); SDO is pulled down (address 0x76).
      resistor('pullupCsb', 'vcc', 'csb', ENVIRONMENT_MODULE_PULLUP),
      resistor('pulldownSdo', 'sdo', 'gnd', ENVIRONMENT_MODULE_PULLUP),
      {
        id: 'sensor',
        kind: 'digitalBlock',
        logic: 'i2cDevice',
        inputs: {
          sda: { terminal: 'sda' },
          scl: { terminal: 'scl' },
          sdo: { terminal: 'sdo' },
          csb: { terminal: 'csb' },
        },
        outputs: {},
        power: { vcc: 'vcc', gnd: 'gnd' },
        propagationDelay: 1e-6,
        outputResistance: 50,
        params: { device, address: BMX280_ADDRESS_LOW, addressHigh: BMX280_ADDRESS_HIGH },
      },
      // The same chip on SPI: SCK on SCL, SDI on SDA, its data out on SDO, CSB its chip select.
      {
        id: 'spi',
        kind: 'digitalBlock',
        logic: 'spiDevice',
        inputs: {
          sck: { terminal: 'scl' },
          mosi: { terminal: 'sda' },
          miso: { terminal: 'sdo' },
          cs: { terminal: 'csb' },
        },
        outputs: {},
        power: { vcc: 'vcc', gnd: 'gnd' },
        propagationDelay: 1e-6,
        outputResistance: 50,
        params: { device },
      },
    ],
    ratings: THREE_VOLT_ONLY,
    referencePin: 'gnd',
  };
}

/** A BMP280 module: pressure and temperature over I2C or SPI (3.3 V only). */
export const bmp280 = boschModule('bmp280');
/** A BME280 module: temperature, humidity and pressure over I2C or SPI (3.3 V only). */
export const bme280 = boschModule('bme280');

/** An SHT31 module (GY-SHT31-D style): temperature and humidity over I2C, address set by AD. */
export const sht31: ComponentDefinition = {
  id: 'sht31',
  nameKey: 'component.sht31.name',
  descriptionKey: 'component.sht31.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'environmentSensorModule', params: { style: 'sht31' } },
  pins: [
    pin('vin', 'VIN', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    pin('ad', 'AD', 'pin.address', 4, true),
    pin('al', 'AL', 'pin.mcu.labelled', 5, true),
  ],
  settings: {},
  stimuli: { temperature: temperature(-40, 125), humidity },
  electrical: [
    // About 0.8 mA while measuring, with the regulator.
    resistor('draw', 'vin', 'gnd', 6_200),
    resistor('pullupSda', 'vin', 'sda', ENVIRONMENT_MODULE_PULLUP),
    resistor('pullupScl', 'vin', 'scl', ENVIRONMENT_MODULE_PULLUP),
    // AD is pulled down on the module: open or low is 0x44.
    resistor('pulldownAd', 'ad', 'gnd', ENVIRONMENT_MODULE_PULLUP),
    // The alert output idles low; nothing here sets an alert limit.
    resistor('pulldownAl', 'al', 'gnd', 100_000),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' }, ad: { terminal: 'ad' } },
      outputs: {},
      power: { vcc: 'vin', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {
        device: ENVIRONMENT_DEVICE_KINDS.sht31,
        address: SHT31_ADDRESS_LOW,
        addressHigh: SHT31_ADDRESS_HIGH,
      },
    },
  ],
  ratings: REGULATED,
  referencePin: 'gnd',
};

/** An AHT20 module: temperature and humidity over I2C at 0x38. */
export const aht20: ComponentDefinition = {
  id: 'aht20',
  nameKey: 'component.aht20.name',
  descriptionKey: 'component.aht20.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'environmentSensorModule', params: { style: 'aht20' } },
  pins: [
    pin('vin', 'VIN', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
  ],
  settings: {},
  stimuli: { temperature: temperature(-40, 85), humidity },
  electrical: [
    // About 1 mA while measuring.
    resistor('draw', 'vin', 'gnd', 4_700),
    resistor('pullupSda', 'vin', 'sda', ENVIRONMENT_MODULE_PULLUP),
    resistor('pullupScl', 'vin', 'scl', ENVIRONMENT_MODULE_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: {},
      power: { vcc: 'vin', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { device: ENVIRONMENT_DEVICE_KINDS.aht20, address: AHT20_ADDRESS },
    },
  ],
  // The chip takes 2.2–5.5 V; well above that it is damaged.
  ratings: REGULATED,
  referencePin: 'gnd',
};

/** How long the SGP30 reads its fixed 400 ppm and 0 ppb after `iaq_init` (s). */
export const SGP30_WARM_UP = 15;

/** An SGP30 module: equivalent CO₂ and total VOCs over I2C at 0x58. */
export const sgp30: ComponentDefinition = {
  id: 'sgp30',
  nameKey: 'component.sgp30.name',
  descriptionKey: 'component.sgp30.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'environmentSensorModule', params: { style: 'sgp30' } },
  pins: [
    pin('vin', 'VIN', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
  ],
  settings: {},
  stimuli: {
    // Fresh outdoor air is about 400 ppm; a stuffy classroom 1500 and more.
    eco2: {
      type: 'number',
      unit: 'ppm',
      default: 400,
      min: 400,
      max: 60_000,
      step: 1,
      logarithmic: true,
    },
    // Total volatile organic compounds: 0 in clean air, hundreds near paint or cooking.
    tvoc: { type: 'number', unit: 'ppb', default: 0, min: 0, max: 60_000, step: 1 },
  },
  electrical: [
    // The hot plate draws about 48 mA at 1.8 V; from VIN through the module's regulator.
    resistor('draw', 'vin', 'gnd', 100),
    resistor('pullupSda', 'vin', 'sda', ENVIRONMENT_MODULE_PULLUP),
    resistor('pullupScl', 'vin', 'scl', ENVIRONMENT_MODULE_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: {},
      power: { vcc: 'vin', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { device: ENVIRONMENT_DEVICE_KINDS.sgp30, address: SGP30_ADDRESS },
    },
  ],
  ratings: REGULATED,
  referencePin: 'gnd',
};

export const environmentSensorComponents: readonly ComponentDefinition[] = [
  bmp280,
  bme280,
  sht31,
  aht20,
  sgp30,
];
