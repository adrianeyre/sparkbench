import type { ComponentDefinition } from './types';

/**
 * Components a board talks to over a bus (ADR-0063): the SSD1306 OLED
 * screen on I2C (#173) and the DHT11 and DHT22 temperature and humidity
 * sensors on one data line (#174). The bus traffic is modelled at the
 * transaction level; electrically each is its supply draw (plus, for the
 * screen module, its I2C pull-ups) around a digital block that reads its Nets.
 */

/** I2C addresses an SSD1306 module can be set to (a solder jumper on the back). */
export const OLED_ADDRESSES = ['0x3C', '0x3D'] as const;
/** The SSD1306 module's on-board pull-ups on SDA and SCL (Ω). */
export const OLED_PULLUP = 10_000;
export const OLED_WIDTH = 128;
export const OLED_HEIGHT = 64;

/** A 0.96" 128×64 OLED screen module (SSD1306, I2C). */
export const oledScreen: ComponentDefinition = {
  id: 'oled-screen',
  nameKey: 'component.oled.name',
  descriptionKey: 'component.oled.description',
  category: 'ic',
  group: 'indicators',
  geometry: { kind: 'oledScreen' },
  pins: [
    { id: 'gnd', name: 'GND', nameKey: 'pin.ground', offset: { x: 0, z: 0 } },
    { id: 'vcc', name: 'VCC', nameKey: 'pin.supply', offset: { x: 1, z: 0 } },
    { id: 'scl', name: 'SCL', nameKey: 'pin.i2c.scl', offset: { x: 2, z: 0 } },
    { id: 'sda', name: 'SDA', nameKey: 'pin.i2c.sda', offset: { x: 3, z: 0 } },
  ],
  settings: {
    address: { type: 'enum', options: OLED_ADDRESSES, default: '0x3C' },
  },
  electrical: [
    // About 20 mA with most pixels lit; the module's regulator takes 3.3–5 V.
    { id: 'draw', kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: 250 },
    { id: 'pullupSda', kind: 'resistor', terminals: ['vcc', 'sda'], resistance: OLED_PULLUP },
    { id: 'pullupScl', kind: 'resistor', terminals: ['vcc', 'scl'], resistance: OLED_PULLUP },
    {
      id: 'controller',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: {},
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {
        address: { lookup: 'address', table: { '0x3C': 0x3c, '0x3D': 0x3d } },
        // I2C_DEVICE_KINDS.ssd1306
        device: 1,
        width: OLED_WIDTH,
        height: OLED_HEIGHT,
      },
    },
  ],
  referencePin: 'gnd',
};

function dht(model: 11 | 22): ComponentDefinition {
  const dht11 = model === 11;
  return {
    id: `dht${model}`,
    nameKey: `component.dht${model}.name`,
    descriptionKey: `component.dht${model}.description`,
    category: 'sensor',
    group: 'sensors',
    geometry: { kind: 'dhtSensor', params: { model } },
    pins: [
      { id: 'vcc', name: 'VCC', nameKey: 'pin.supply', offset: { x: 0, z: 0 } },
      { id: 'data', name: 'DATA', nameKey: 'pin.data', offset: { x: 1, z: 0 } },
      { id: 'nc', name: 'NC', nameKey: 'pin.notConnected', offset: { x: 2, z: 0 }, optional: true },
      { id: 'gnd', name: 'GND', nameKey: 'pin.ground', offset: { x: 3, z: 0 } },
    ],
    settings: {},
    // The datasheets' ranges and steps: a DHT11 reads whole degrees and percent.
    stimuli: dht11
      ? {
          temperature: { type: 'number', unit: '°C', default: 20, min: 0, max: 50, step: 1 },
          humidity: { type: 'number', unit: '%', default: 50, min: 20, max: 90, step: 1 },
        }
      : {
          temperature: { type: 'number', unit: '°C', default: 20, min: -40, max: 80, step: 0.1 },
          humidity: { type: 'number', unit: '%', default: 50, min: 0, max: 100, step: 0.1 },
        },
    electrical: [
      // About 1 mA while measuring.
      { id: 'draw', kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: 3300 },
      {
        id: 'sensor',
        kind: 'digitalBlock',
        logic: 'dht',
        inputs: { data: { terminal: 'data' } },
        outputs: {},
        power: { vcc: 'vcc', gnd: 'gnd' },
        propagationDelay: 1e-6,
        outputResistance: 50,
        params: { model },
      },
    ],
    referencePin: 'gnd',
  };
}

/** DHT11: 0–50 °C in whole degrees, 20–90 % humidity, one read a second. */
export const dht11 = dht(11);
/** DHT22 (AM2302): −40–80 °C and 0–100 % in tenths, one read every 2 s. */
export const dht22 = dht(22);

export const busDeviceComponents: readonly ComponentDefinition[] = [oledScreen, dht11, dht22];
