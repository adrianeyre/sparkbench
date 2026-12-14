import type { ComponentDefinition, PinDefinition, PrimitiveDefinition } from './types';

/**
 * Time, location and ID (#241): the DS1307 and DS3231 real-time clock
 * modules, the NEO-6M GPS module and the RC522 RFID reader, each as the
 * common breakout board. The clocks and the reader answer the board message
 * by message (ADR-0063, ADR-0082) from a register map like the real chip's;
 * the GPS module sends real NMEA sentences on its TX line once a second.
 * Electrically each is its supply draw, its module's pull-ups and a digital
 * block that reads its Nets (`src/sim/clock-gps-rfid.ts`).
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

/** The clocks' fixed I2C address. */
export const RTC_ADDRESS = 0x68;

/** The coin cell's voltage (V): a CR2032. */
export const RTC_CELL_VOLTS = 3;

/**
 * A DS1307 real-time clock module: the time over I2C, kept by a coin cell
 * while the power is off, and a square wave on SQW.
 */
export const ds1307: ComponentDefinition = {
  id: 'ds1307-rtc',
  nameKey: 'component.ds1307Rtc.name',
  descriptionKey: 'component.ds1307Rtc.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'clockGpsRfidModule', params: { style: 'ds1307' } },
  pins: [
    pin('sqw', 'SQW', 'pin.mcu.labelled', 0, true),
    pin('scl', 'SCL', 'pin.i2c.scl', 1),
    pin('sda', 'SDA', 'pin.i2c.sda', 2),
    pin('vcc', 'VCC', 'pin.supply', 3),
    pin('gnd', 'GND', 'pin.ground', 4),
  ],
  settings: {
    // The CR2032 in its holder: without it, the time is lost when the power goes.
    coinCell: { type: 'boolean', default: true },
  },
  electrical: [
    // About 0.5 mA while it is powered.
    resistor('draw', 'vcc', 'gnd', 10_000),
    // The module's pull-ups: 3.3 kΩ on the bus, 10 kΩ on the open-drain SQW.
    resistor('pullupSda', 'vcc', 'sda', 3_300),
    resistor('pullupScl', 'vcc', 'scl', 3_300),
    resistor('pullupSqw', 'vcc', 'sqw', 10_000),
    {
      id: 'clock',
      kind: 'digitalBlock',
      logic: 'ds1307',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: { sqw: { terminal: 'sqw', type: 'openDrain' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: RTC_ADDRESS, cell: { flag: 'coinCell' } },
    },
  ],
  // The chip runs on 4.5–5.5 V (absolute maximum 7 V); reversed, it is damaged.
  ratings: { maxVoltage: 7, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

/**
 * A DS3231 real-time clock module: as the DS1307 but temperature-compensated,
 * with a temperature sensor, two alarms and an INT/SQW Pin.
 */
export const ds3231: ComponentDefinition = {
  id: 'ds3231-rtc',
  nameKey: 'component.ds3231Rtc.name',
  descriptionKey: 'component.ds3231Rtc.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'clockGpsRfidModule', params: { style: 'ds3231' } },
  pins: [
    pin('k32', '32K', 'pin.mcu.labelled', 0, true),
    pin('sqw', 'SQW', 'pin.interrupt', 1, true),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    pin('vcc', 'VCC', 'pin.supply', 4),
    pin('gnd', 'GND', 'pin.ground', 5),
  ],
  settings: {
    coinCell: { type: 'boolean', default: true },
  },
  stimuli: {
    // The chip's own temperature sensor reads the air round it.
    temperature: { type: 'number', unit: '°C', default: 21, min: -40, max: 85, step: 0.25 },
  },
  electrical: [
    // About 0.2 mA, and a power LED with its resistor (about 2 mA at 5 V).
    resistor('draw', 'vcc', 'gnd', 2_200),
    // 4.7 kΩ pull-ups on the bus and on the open-drain 32K and INT/SQW.
    resistor('pullupSda', 'vcc', 'sda', 4_700),
    resistor('pullupScl', 'vcc', 'scl', 4_700),
    resistor('pullupSqw', 'vcc', 'sqw', 4_700),
    resistor('pullupK32', 'vcc', 'k32', 4_700),
    {
      id: 'clock',
      kind: 'digitalBlock',
      logic: 'ds3231',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: { sqw: { terminal: 'sqw', type: 'openDrain' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: RTC_ADDRESS, cell: { flag: 'coinCell' } },
    },
  ],
  // VCC is 2.3–5.5 V (absolute maximum 6 V); reversed, the chip is damaged.
  ratings: { maxVoltage: 6.3, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

/** The GPS module's baud rate as it leaves the factory. */
export const GPS_BAUD = 9600;

/** A NEO-6M GPS module: NMEA sentences on TX at 9600 baud, once a second. */
export const gpsNeo6m: ComponentDefinition = {
  id: 'gps-neo6m',
  nameKey: 'component.gpsNeo6m.name',
  descriptionKey: 'component.gpsNeo6m.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'clockGpsRfidModule', params: { style: 'gps' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('rx', 'RX', 'pin.mcu.labelled', 1, true),
    pin('tx', 'TX', 'pin.mcu.labelled', 2),
    pin('gnd', 'GND', 'pin.ground', 3),
  ],
  settings: {},
  stimuli: {
    // Where the module is, and what it can see of the sky.
    latitude: { type: 'number', unit: '°', default: 51.5007, min: -90, max: 90, step: 0.0001 },
    longitude: { type: 'number', unit: '°', default: -0.1246, min: -180, max: 180, step: 0.0001 },
    satellites: { type: 'number', unit: '', default: 8, min: 0, max: 12, step: 1 },
    fix: { type: 'boolean', default: false },
  },
  electrical: [
    // The receiver draws about 45 mA while it searches the sky.
    resistor('draw', 'vcc', 'gnd', 110),
    // The module's 3.3 V regulator feeds the receiver, so TX swings 0–3.3 V
    // whatever VCC is (as `regulator()` in extras.ts).
    resistor('regBias', 'vcc', '#ref', 4_700),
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
      terminals: ['vcc', '#ref', '#v3'],
      polarity: 'npn',
      saturationCurrent: 1e-13,
      forwardBeta: 400,
      reverseBeta: 1,
    },
    resistor('regLoad', '#v3', 'gnd', 10_000),
    // RX is pulled up on the module, so an unwired RX idles HIGH.
    resistor('pullupRx', '#v3', 'rx', 10_000),
    {
      id: 'receiver',
      kind: 'digitalBlock',
      logic: 'gpsModule',
      // TX is read too, so the bus knows its Net.
      inputs: { rx: { terminal: 'rx' }, tx: { terminal: 'tx' } },
      outputs: { txLine: { terminal: 'tx' } },
      power: { vcc: '#v3', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 100,
      params: { baud: GPS_BAUD },
    },
  ],
  // The regulator takes 3–5 V on VCC (absolute maximum about 6 V); reversed, it is damaged.
  ratings: { maxVoltage: 6.5, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

/**
 * The tags the RFID reader's Stimulus can hold up to it: none, the white
 * card and the blue key fob that come with it, and a card it has never seen.
 */
export const RFID_TAGS = ['none', 'card', 'fob', 'unknown'] as const;
export type RfidTag = (typeof RFID_TAGS)[number];

/** Each tag's 4-byte UID, as printed by the examples (`card` is the one in the box). */
export const RFID_UIDS: Readonly<Record<Exclude<RfidTag, 'none'>, readonly number[]>> = {
  card: [0x93, 0x4a, 0x2c, 0x1b],
  fob: [0x5a, 0x81, 0x06, 0xd3],
  unknown: [0x27, 0xc4, 0xe8, 0x90],
};

/** An RC522 RFID reader module (SPI), with a MIFARE Classic 1K card and key fob. 3.3 V only. */
export const rfidRc522: ComponentDefinition = {
  id: 'rfid-rc522',
  nameKey: 'component.rfidRc522.name',
  descriptionKey: 'component.rfidRc522.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'clockGpsRfidModule', params: { style: 'rc522' } },
  pins: [
    pin('sda', 'SDA', 'pin.mcu.labelled', 0),
    pin('sck', 'SCK', 'pin.clock', 1),
    pin('mosi', 'MOSI', 'pin.mcu.labelled', 2),
    pin('miso', 'MISO', 'pin.mcu.labelled', 3),
    pin('irq', 'IRQ', 'pin.interrupt', 4, true),
    pin('gnd', 'GND', 'pin.ground', 5),
    pin('rst', 'RST', 'pin.mcu.reset', 6),
    pin('vcc', '3.3V', 'pin.supply', 7),
  ],
  settings: {},
  stimuli: {
    // Which tag is held to the reader (an index in `RFID_TAGS`).
    tag: { type: 'choice', options: RFID_TAGS, default: 0 },
  },
  electrical: [
    // About 20 mA while its antenna is on.
    resistor('draw', 'vcc', 'gnd', 165),
    // RST is pulled up on the module: unwired, the chip runs.
    resistor('pullupRst', 'vcc', 'rst', 10_000),
    {
      id: 'reader',
      kind: 'digitalBlock',
      logic: 'rc522',
      // SDA is the chip select; MISO is read so the bus knows its Net.
      inputs: {
        cs: { terminal: 'sda' },
        sck: { terminal: 'sck' },
        mosi: { terminal: 'mosi' },
        miso: { terminal: 'miso' },
        rst: { terminal: 'rst' },
      },
      outputs: { irq: { terminal: 'irq' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {},
    },
  ],
  // VCC is 2.5–3.6 V (absolute maximum 4 V): 5 V damages the chip.
  ratings: { maxVoltage: 4.2, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

export const clockGpsRfidComponents: readonly ComponentDefinition[] = [
  ds1307,
  ds3231,
  gpsNeo6m,
  rfidRc522,
];
