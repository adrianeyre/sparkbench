import { names } from './extras';
import { mqModule, type MqProfile } from './temperature-sensors';
import type {
  ComponentDefinition,
  DigitalOutput,
  PinDefinition,
  PrimitiveDefinition,
  Ratings,
  StimulusSchema,
} from './types';

/**
 * Body, temperature and air sensors (#281, ADR-0113): the parts of health,
 * weather and air-quality projects.
 *
 * - **Analogue pulse sensor** and **AD8232 ECG module**: their outputs are a
 *   waveform, the blood-volume pulse and the heart's electrical trace, made
 *   from the `heartRate` Stimulus. A digital block can only drive high or
 *   low, so each draws its waveform through an 8-bit DAC of binary-weighted
 *   resistors (`dac`), built from the closed primitive set (ADR-0005): the
 *   Pin's voltage is the supply × code / 255, and a board's ADC reads it.
 * - **MLX90614** non-contact thermometer, **AMG8833** 8 × 8 thermal camera and
 *   **SCD40** CO₂ sensor on I2C, and the **MAX31865** with its PT100 probe on
 *   SPI: register models on the bus hub, as #238's are.
 * - **PMS5003** particle sensor and **MH-Z19** CO₂ sensor on UART: each is a
 *   serial port on the bus hub at 9600 baud with 3.3 V logic from its own
 *   regulator (a Zener from its 5 V supply); the MH-Z19 also gives its
 *   reading as PWM.
 * - **GP2Y1010** dust sensor: its infrared LED is pulsed by the board (LOW
 *   on), and Vo shows the dust only while it is lit, through the same DAC.
 *
 * - The MQ gas sensor Family's **MQ-2**, **MQ-4**, **MQ-5**, **MQ-8** and
 *   **MQ-9**: #238's four-pin MQ module (`mqModule` in
 *   `temperature-sensors.ts`) with each one's datasheet curve, heater and
 *   warm-up (`MQ_281_PROFILES`).
 */

const pin = (
  id: string,
  name: string,
  nameKey: string,
  x: number,
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z: 0 }, ...(optional && { optional }) });

/** A Pin with only its printed name ("TX pin"). */
const labelled = (id: string, name: string, x: number, optional = false) =>
  pin(id, name, 'pin.mcu.labelled', x, optional);

const resistor = (id: string, a: string, b: string, resistance: number): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

/** Pull-ups on these modules' lines (Ω). */
export const BODY_AIR_PULLUP = 10_000;

/** A module whose supply takes up to `max` V (warning from 80 %); reversed, it is damaged. */
const supplyRatings = (max: number, ratedPrimitive = 'draw'): Ratings => ({
  maxVoltage: max,
  maxReverseVoltage: 0.3,
  ratedPrimitive,
  whenDamaged: 'open',
});

// ---------------------------------------------------------------------------
// The 8-bit DAC that draws an analog waveform
// ---------------------------------------------------------------------------

/** The DAC's most significant bit's resistor (Ω); each lower bit doubles it. */
export const DAC_R = 10_000;
/** The DAC's bits. */
export const DAC_BITS = 8;
/** Its largest code: the output is supply × code / `DAC_FULL`. */
export const DAC_FULL = (1 << DAC_BITS) - 1;

/**
 * An 8-bit DAC from binary-weighted resistors: the block's outputs `d0`
 * (least significant) to `d7` each drive one resistor into `out`, so with
 * nothing else on `out` it sits at supply × code / 255 (Millman's theorem),
 * with about 5 kΩ of output resistance, like a small op-amp's output
 * through a resistor.
 */
export function dac(out: string): {
  readonly resistors: readonly PrimitiveDefinition[];
  readonly outputs: Readonly<Record<string, DigitalOutput>>;
} {
  const resistors: PrimitiveDefinition[] = [];
  const outputs: Record<string, DigitalOutput> = {};
  for (let i = 0; i < DAC_BITS; i++) {
    resistors.push(resistor(`dac${i}`, `#d${i}`, out, DAC_R * 2 ** (DAC_BITS - 1 - i)));
    outputs[`d${i}`] = { terminal: `#d${i}` };
  }
  return { resistors, outputs };
}

/**
 * A 3.3 V rail from the 5 V supply for a module's logic: a resistor and a
 * Zener, as the module's regulator. `#v33` powers the logic block, so its
 * TX idles at 3.3 V, which a 3.3 V board's RX takes safely.
 */
const logicRail = (supply: string, gnd: string): PrimitiveDefinition[] => [
  resistor('regulator', supply, '#v33', 220),
  {
    id: 'reference',
    kind: 'diode',
    terminals: [gnd, '#v33'],
    saturationCurrent: 1e-14,
    emissionCoefficient: 1,
    seriesResistance: 1,
    breakdownVoltage: 3.3,
    breakdownCurrent: 1e-3,
  },
];

const HEART_RATE: StimulusSchema = {
  type: 'number',
  unit: 'bpm',
  default: 72,
  min: 30,
  max: 200,
  step: 1,
};

const temperature = (min: number, max: number, def = 21, step = 0.5): StimulusSchema => ({
  type: 'number',
  unit: '°C',
  default: def,
  min,
  max,
  step,
});

const HUMIDITY: StimulusSchema = {
  type: 'number',
  unit: '%',
  default: 45,
  min: 0,
  max: 100,
  step: 1,
};

const CO2: StimulusSchema = {
  type: 'number',
  unit: 'ppm',
  default: 420,
  min: 400,
  max: 5000,
  step: 10,
};

// ---------------------------------------------------------------------------
// Analogue pulse sensor
// ---------------------------------------------------------------------------

/**
 * An optical pulse sensor (a round board with a green LED and a light
 * sensor on its face, and an amplifier on its back) on a three-wire cable:
 * S, + and −. With a finger on it, S follows the blood in the fingertip at
 * the heart rate, around half the supply; with none it sits at half the
 * supply. Read it with `analogRead` and count the peaks.
 */
export const pulseSensor: ComponentDefinition = {
  id: 'pulse-sensor',
  ...names('pulseSensor'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'bodySensor', params: { style: 'pulse' } },
  pins: [
    pin('s', 'S', 'pin.signal', 0),
    pin('vcc', '+', 'pin.supply', 1),
    pin('gnd', '−', 'pin.ground', 2),
  ],
  settings: {},
  stimuli: { finger: { type: 'boolean', default: false }, heartRate: HEART_RATE },
  electrical: [
    // The LED and the amplifier: about 4 mA at 5 V.
    resistor('draw', 'vcc', 'gnd', 1_200),
    ...dac('s').resistors,
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'pulseSensor',
      inputs: {},
      outputs: dac('s').outputs,
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
    },
  ],
  // 3–5.5 V.
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// AD8232 ECG module
// ---------------------------------------------------------------------------

/**
 * An AD8232 single-lead heart monitor module: GND, 3.3V, OUTPUT, LO−, LO+
 * and SDN on its header, and a 3.5 mm jack for the three electrode leads.
 * OUTPUT is the heart's electrical trace (the ECG: P wave, QRS spike, T
 * wave) amplified about 1100 times around half the supply. LO+ and LO− go
 * HIGH when an electrode comes off; SDN LOW shuts it down. It runs on
 * 2.0–3.5 V: 5 V damages it.
 */
export const ad8232: ComponentDefinition = {
  id: 'ad8232',
  ...names('ad8232'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'bodySensor', params: { style: 'ad8232' } },
  pins: [
    pin('gnd', 'GND', 'pin.ground', 0),
    pin('vcc', '3.3V', 'pin.supply', 1),
    pin('out', 'OUTPUT', 'pin.analogOutput', 2),
    labelled('lom', 'LO-', 3),
    labelled('lop', 'LO+', 4),
    labelled('sdn', 'SDN', 5, true),
  ],
  settings: {},
  stimuli: { electrodes: { type: 'boolean', default: true }, heartRate: HEART_RATE },
  electrical: [
    // About 170 µA.
    resistor('draw', 'vcc', 'gnd', 20_000),
    resistor('pullupSdn', 'vcc', 'sdn', BODY_AIR_PULLUP),
    ...dac('out').resistors,
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'ecgMonitor',
      inputs: { sdn: { terminal: 'sdn' } },
      outputs: { ...dac('out').outputs, lop: { terminal: 'lop' }, lom: { terminal: 'lom' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
    },
  ],
  // Supply absolute maximum 3.6 V (the bare module has no regulator): 5 V damages it.
  ratings: supplyRatings(4.25),
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// MLX90614 non-contact thermometer (I2C)
// ---------------------------------------------------------------------------

export const MLX90614_ADDRESS = 0x5a;

/**
 * A GY-906-style MLX90614 module: VIN, GND, SCL and SDA, at 0x5A. The can on
 * its face looks at whatever is in front of it through a silicon window and
 * measures its temperature from the infrared it gives off, without touching
 * it; it also measures its own (ambient) temperature. The module has a
 * 3.3 V regulator and 10 kΩ pull-ups.
 */
export const mlx90614: ComponentDefinition = {
  id: 'mlx90614',
  ...names('mlx90614'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'bodySensor', params: { style: 'mlx90614' } },
  pins: [
    pin('vin', 'VIN', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
  ],
  settings: {},
  stimuli: {
    objectTemperature: temperature(-70, 380, 36.5, 0.1),
    temperature: temperature(-40, 125),
  },
  electrical: [
    // About 1.5 mA.
    resistor('draw', 'vin', 'gnd', 3_300),
    resistor('pullupSda', 'vin', 'sda', BODY_AIR_PULLUP),
    resistor('pullupScl', 'vin', 'scl', BODY_AIR_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'mlx90614',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: {},
      power: { vcc: 'vin', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: MLX90614_ADDRESS },
    },
  ],
  // The regulator takes 3–5 V.
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// AMG8833 8 × 8 thermal camera (I2C)
// ---------------------------------------------------------------------------

/** AD_SELECT low or high (the module pulls it up). */
export const AMG8833_ADDRESS_LOW = 0x68;
export const AMG8833_ADDRESS_HIGH = 0x69;

/**
 * An AMG8833 thermal camera module: VIN, GND, SCL, SDA, INT and AD0. Its
 * lens sees an 8 × 8 grid of temperatures, 0–80 °C, ten frames a second.
 * The picture is a background (`temperature`) with a warm object (a hand, a
 * face, a mug) at `objectX`, `objectY` across the grid. AD0 is pulled up
 * (0x69); tie it to GND for 0x68.
 */
export const amg8833: ComponentDefinition = {
  id: 'amg8833',
  ...names('amg8833'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'bodySensor', params: { style: 'amg8833' } },
  pins: [
    pin('vin', 'VIN', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    pin('int', 'INT', 'pin.interrupt', 4, true),
    pin('ad0', 'AD0', 'pin.address', 5, true),
  ],
  settings: {},
  stimuli: {
    temperature: temperature(0, 80),
    objectTemperature: temperature(0, 80, 34),
    objectX: { type: 'number', unit: '', default: 3.5, min: 0, max: 7, step: 0.5 },
    objectY: { type: 'number', unit: '', default: 3.5, min: 0, max: 7, step: 0.5 },
  },
  electrical: [
    // About 4.5 mA.
    resistor('draw', 'vin', 'gnd', 1_100),
    resistor('pullupSda', 'vin', 'sda', BODY_AIR_PULLUP),
    resistor('pullupScl', 'vin', 'scl', BODY_AIR_PULLUP),
    resistor('pullupInt', 'vin', 'int', BODY_AIR_PULLUP),
    resistor('pullupAd0', 'vin', 'ad0', BODY_AIR_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'amg8833',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' }, ad0: { terminal: 'ad0' } },
      outputs: {},
      power: { vcc: 'vin', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: AMG8833_ADDRESS_LOW, addressHigh: AMG8833_ADDRESS_HIGH },
    },
  ],
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// MAX31865 with a PT100 probe (SPI)
// ---------------------------------------------------------------------------

/** The module's reference resistor (Ω) for a PT100, and the probe's resistance at 0 °C. */
export const MAX31865_RREF = 430;
export const PT100_R0 = 100;

/**
 * A MAX31865 RTD amplifier module with its PT100 probe: VIN, GND, 3V3, CLK,
 * SDO, SDI, CS and DRDY on the header, the probe's wires in the screw
 * terminal (3-wire). It measures the probe's resistance against a 430 Ω
 * reference and sends the ratio over SPI (modes 1 and 3); a PT100 is 100 Ω
 * at 0 °C and about 0.39 Ω more for each degree. The module has a 3.3 V
 * regulator (out on 3V3) and level shifters.
 */
export const max31865: ComponentDefinition = {
  id: 'max31865',
  ...names('max31865'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'bodySensor', params: { style: 'max31865' } },
  pins: [
    pin('vin', 'VIN', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('v3', '3V3', 'pin.mcu.threeVolts', 2, true),
    pin('clk', 'CLK', 'pin.clock', 3),
    pin('sdo', 'SDO', 'pin.spiDataOut', 4),
    labelled('sdi', 'SDI', 5),
    pin('cs', 'CS', 'pin.chipSelect', 6),
    labelled('drdy', 'DRDY', 7, true),
  ],
  settings: {},
  stimuli: {
    temperature: temperature(-200, 550, 21, 0.5),
    probeOpen: { type: 'boolean', default: false },
  },
  electrical: [
    // About 2 mA, with the probe's bias current.
    resistor('draw', 'vin', 'gnd', 2_200),
    // The 3.3 V regulator's output.
    resistor('regulator', 'vin', 'v3', 470),
    {
      id: 'reference',
      kind: 'diode',
      terminals: ['gnd', 'v3'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
      breakdownVoltage: 3.3,
      breakdownCurrent: 1e-3,
    },
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'max31865',
      inputs: {
        sck: { terminal: 'clk' },
        mosi: { terminal: 'sdi' },
        miso: { terminal: 'sdo' },
        cs: { terminal: 'cs' },
      },
      outputs: { drdy: { terminal: 'drdy' } },
      power: { vcc: 'vin', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { rref: MAX31865_RREF, r0: PT100_R0 },
    },
  ],
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// PMS5003 particle sensor (UART)
// ---------------------------------------------------------------------------

/** The PMS5003 and MH-Z19 talk at 9600 baud, 8N1. */
export const SENSOR_UART_BAUD = 9600;

/**
 * A PMS5003 laser particle sensor: a metal box with a fan that draws air
 * past a laser, on its 8-way cable (two not connected): VCC, GND, SET, RX,
 * TX and RESET. The fan needs 5 V; the serial lines are 3.3 V. In active
 * mode it sends a 32-byte frame about once a second: the mass of particles
 * under 1, 2.5 and 10 µm (µg/m³) and counts by size. SET LOW sleeps it
 * (the fan stops); SET and RESET are pulled up inside.
 */
export const pms5003: ComponentDefinition = {
  id: 'pms5003',
  ...names('pms5003'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'bodySensor', params: { style: 'pms5003' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    labelled('set', 'SET', 2, true),
    labelled('rx', 'RX', 3, true),
    labelled('tx', 'TX', 4),
    pin('reset', 'RESET', 'pin.mcu.reset', 5, true),
  ],
  settings: {},
  stimuli: {
    pm25: { type: 'number', unit: 'µg/m³', default: 8, min: 0, max: 500, step: 1 },
    pm10: { type: 'number', unit: 'µg/m³', default: 12, min: 0, max: 500, step: 1 },
  },
  electrical: [
    // The fan and laser: about 100 mA at 5 V.
    resistor('draw', 'vcc', 'gnd', 50),
    ...logicRail('vcc', 'gnd'),
    resistor('pullupSet', '#v33', 'set', BODY_AIR_PULLUP),
    resistor('pullupReset', '#v33', 'reset', BODY_AIR_PULLUP),
    resistor('pullupRx', '#v33', 'rx', BODY_AIR_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'pms5003',
      inputs: {
        tx: { terminal: 'tx' },
        rx: { terminal: 'rx' },
        set: { terminal: 'set' },
        reset: { terminal: 'reset' },
        fan: { terminal: 'vcc' },
      },
      outputs: { tx: { terminal: 'tx' } },
      power: { vcc: '#v33', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { baud: SENSOR_UART_BAUD },
      serial: [{ port: 'UART', tx: 'tx', rx: 'rx' }],
    },
  ],
  // VCC 4.5–5.5 V.
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// GP2Y1010 dust sensor (pulsed LED)
// ---------------------------------------------------------------------------

/**
 * Its output with the LED lit: about 0.9 V in clean air, and 0.5 V more for
 * each 0.1 mg/m³ of dust, up to about 3.6 V.
 */
export const GP2Y1010 = {
  clean: 0.9,
  perMgM3: 5,
  max: 3.6,
  /** The output peaks this long after the LED lights (s); sample then. */
  peak: 280e-6,
} as const;

/**
 * A GP2Y1010-style optical dust sensor: a black box with a hole through it,
 * an infrared LED and a photodiode looking across the hole, on a six-wire
 * cable: V-LED, LED-GND, LED, S-GND, Vo and Vcc. The board pulses the LED
 * (LED LOW lights it) for 0.32 ms every 10 ms and reads Vo 0.28 ms in, when
 * the light scattered by the dust peaks. V-LED wants 150 Ω and 220 µF from
 * 5 V. With the LED dark, Vo is near 0 V.
 */
export const gp2y1010: ComponentDefinition = {
  id: 'gp2y1010',
  ...names('gp2y1010'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'bodySensor', params: { style: 'gp2y1010' } },
  pins: [
    labelled('vled', 'V-LED', 0),
    labelled('ledgnd', 'LED-GND', 1),
    pin('led', 'LED', 'pin.ledControl', 2),
    pin('sgnd', 'S-GND', 'pin.ground', 3),
    pin('vo', 'Vo', 'pin.analogOutput', 4),
    pin('vcc', 'Vcc', 'pin.supply', 5),
  ],
  settings: {},
  stimuli: {
    dust: { type: 'number', unit: 'mg/m³', default: 0.02, min: 0, max: 0.8, step: 0.01 },
  },
  electrical: [
    // The amplifier: about 11 mA.
    resistor('draw', 'vcc', 'sgnd', 450),
    // The LED's driver: LED floating or HIGH keeps it dark.
    resistor('pullupLed', 'vled', 'led', 33_000),
    // The LED's average current, pulsed 3 % of the time.
    resistor('ledDraw', 'vled', 'ledgnd', 15_000),
    ...dac('vo').resistors,
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'dustSensor',
      inputs: { led: { terminal: 'led' }, vled: { terminal: 'vled' } },
      outputs: dac('vo').outputs,
      power: { vcc: 'vcc', gnd: 'sgnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
    },
  ],
  // Vcc 4.5–5.5 V, absolute maximum 7 V.
  ratings: supplyRatings(7),
  referencePin: 'sgnd',
};

// ---------------------------------------------------------------------------
// MH-Z19 CO₂ sensor (UART and PWM)
// ---------------------------------------------------------------------------

/** The MH-Z19's PWM cycle (s) and its measuring range (ppm). */
export const MHZ19_CYCLE = 1.004;
export const MHZ19_RANGE = 5000;
/** Preheat (s): until then it reads 400 ppm. */
export const MHZ19_PREHEAT = 60;

/**
 * An MH-Z19 infrared CO₂ sensor: the gold-coloured gas chamber on a small
 * board, with Vin, GND, TX, RX, PWM and HD. It measures CO₂ by how much
 * infrared light the air in its chamber absorbs. Ask it over UART (9600
 * baud, 3.3 V logic) with the 0x86 command, or time its PWM output: HIGH
 * for 2 ms + 1000 ms × ppm / 5000 of each 1004 ms cycle. It preheats for a
 * minute after power-up. HD LOW for 7 s zero-calibrates it to 400 ppm.
 */
export const mhz19: ComponentDefinition = {
  id: 'mh-z19',
  ...names('mhz19'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'bodySensor', params: { style: 'mhz19' } },
  pins: [
    pin('vin', 'Vin', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    labelled('tx', 'TX', 2, true),
    labelled('rx', 'RX', 3, true),
    labelled('pwm', 'PWM', 4, true),
    labelled('hd', 'HD', 5, true),
  ],
  settings: {},
  stimuli: { co2: CO2, temperature: temperature(-10, 50) },
  electrical: [
    // About 20 mA on average (the lamp pulses).
    resistor('draw', 'vin', 'gnd', 250),
    ...logicRail('vin', 'gnd'),
    resistor('pullupRx', '#v33', 'rx', BODY_AIR_PULLUP),
    resistor('pullupHd', '#v33', 'hd', BODY_AIR_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'mhz19',
      inputs: {
        tx: { terminal: 'tx' },
        rx: { terminal: 'rx' },
        hd: { terminal: 'hd' },
        lamp: { terminal: 'vin' },
      },
      outputs: { tx: { terminal: 'tx' }, pwm: { terminal: 'pwm' } },
      power: { vcc: '#v33', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { baud: SENSOR_UART_BAUD, range: MHZ19_RANGE, preheat: MHZ19_PREHEAT },
      serial: [{ port: 'UART', tx: 'tx', rx: 'rx' }],
    },
  ],
  // Vin 4.5–5.5 V.
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// SCD40 CO₂ sensor (I2C)
// ---------------------------------------------------------------------------

export const SCD40_ADDRESS = 0x62;

/**
 * An SCD40 CO₂ sensor module: VIN, GND, SCL and SDA, at 0x62. It measures
 * CO₂ itself (photoacoustically: a pulsed light makes the CO₂ in its tiny
 * chamber hum), with temperature and humidity, every 5 seconds once
 * started. The module has a regulator and 10 kΩ pull-ups.
 */
export const scd40: ComponentDefinition = {
  id: 'scd40',
  ...names('scd40'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'bodySensor', params: { style: 'scd40' } },
  pins: [
    pin('vin', 'VIN', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
  ],
  settings: {},
  stimuli: { co2: CO2, temperature: temperature(-10, 60), humidity: HUMIDITY },
  electrical: [
    // About 15 mA on average.
    resistor('draw', 'vin', 'gnd', 330),
    resistor('pullupSda', 'vin', 'sda', BODY_AIR_PULLUP),
    resistor('pullupScl', 'vin', 'scl', BODY_AIR_PULLUP),
    {
      id: 'sensor',
      kind: 'digitalBlock',
      logic: 'scd40',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: {},
      power: { vcc: 'vin', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: SCD40_ADDRESS },
    },
  ],
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

/**
 * The #281 members of the MQ gas sensor Family: Rs = r0 · (ppm / x0)^−gamma
 * from each datasheet's log–log chart, the module's load resistor, the
 * heater's resistance and its (compressed) warm-up.
 */
export const MQ_281_PROFILES = {
  // Smoke and flammable gases (LPG, propane) as LPG-equivalent ppm: 200–10 000 is its range.
  // Rs/R0 about 1.6 at 200 ppm LPG and 0.27 at 10 000 ppm: a gentle slope.
  mq2: {
    curve: { r0: 10_000, x0: 1000, gamma: 0.47, min: 1_000, max: 200_000 },
    load: 10_000,
    heater: 33,
    warmup: 20,
    gas: {
      type: 'number',
      unit: 'ppm',
      default: 10,
      min: 10,
      max: 10_000,
      step: 10,
      logarithmic: true,
    },
  },
  // Methane (natural gas): 300–10 000 ppm; it barely notices smoke or alcohol.
  mq4: {
    curve: { r0: 20_000, x0: 1000, gamma: 0.36, min: 2_000, max: 300_000 },
    load: 20_000,
    heater: 33,
    warmup: 30,
    gas: {
      type: 'number',
      unit: 'ppm',
      default: 10,
      min: 10,
      max: 10_000,
      step: 10,
      logarithmic: true,
    },
  },
  // LPG and natural gas together (a kitchen leak), 200–10 000 ppm.
  mq5: {
    curve: { r0: 10_000, x0: 1000, gamma: 0.39, min: 1_000, max: 150_000 },
    load: 10_000,
    heater: 31,
    warmup: 20,
    gas: {
      type: 'number',
      unit: 'ppm',
      default: 10,
      min: 10,
      max: 10_000,
      step: 10,
      logarithmic: true,
    },
  },
  // Hydrogen, 100–10 000 ppm: a steep curve, and it hardly sees other gases.
  mq8: {
    curve: { r0: 10_000, x0: 1000, gamma: 1.2, min: 200, max: 1_000_000 },
    load: 10_000,
    heater: 31,
    warmup: 30,
    gas: {
      type: 'number',
      unit: 'ppm',
      default: 10,
      min: 10,
      max: 10_000,
      step: 10,
      logarithmic: true,
    },
  },
  // Carbon monoxide (10–1000 ppm) and flammable gases; its heater is made to cycle
  // between 5 V and 1.5 V, here held at 5 V.
  mq9: {
    curve: { r0: 10_000, x0: 100, gamma: 0.45, min: 800, max: 150_000 },
    load: 10_000,
    heater: 31,
    warmup: 30,
    gas: { type: 'number', unit: 'ppm', default: 5, min: 1, max: 2000, step: 1, logarithmic: true },
  },
} as const satisfies Readonly<Record<string, MqProfile>>;

const MQ_CAN = '#1b4f9c';
export const mq2Sensor = mqModule('mq-2', 'mq2', 'MQ-2', MQ_CAN, MQ_281_PROFILES.mq2);
export const mq4Sensor = mqModule('mq-4', 'mq4', 'MQ-4', MQ_CAN, MQ_281_PROFILES.mq4);
export const mq5Sensor = mqModule('mq-5', 'mq5', 'MQ-5', MQ_CAN, MQ_281_PROFILES.mq5);
export const mq8Sensor = mqModule('mq-8', 'mq8', 'MQ-8', MQ_CAN, MQ_281_PROFILES.mq8);
export const mq9Sensor = mqModule('mq-9', 'mq9', 'MQ-9', MQ_CAN, MQ_281_PROFILES.mq9);

/** The #281 Components, in parts-drawer order. */
export const bodyAirSensorComponents: readonly ComponentDefinition[] = [
  pulseSensor,
  ad8232,
  mlx90614,
  amg8833,
  max31865,
  pms5003,
  gp2y1010,
  mhz19,
  scd40,
  mq2Sensor,
  mq4Sensor,
  mq5Sensor,
  mq8Sensor,
  mq9Sensor,
];

/** How each is drawn on the schematic (as in `LIBRARY_SCHEMATIC`): a labelled block. */
export const BODY_AIR_SENSOR_SCHEMATIC: Readonly<
  Record<
    string,
    {
      readonly symbol?: string;
      readonly block: { readonly name: string; readonly dip: false };
      readonly prefix: string;
    }
  >
> = {
  'pulse-sensor': { block: { name: 'PULSE', dip: false }, prefix: 'U' },
  ad8232: { block: { name: 'AD8232', dip: false }, prefix: 'U' },
  mlx90614: { block: { name: 'MLX90614', dip: false }, prefix: 'U' },
  amg8833: { block: { name: 'AMG8833', dip: false }, prefix: 'U' },
  max31865: { block: { name: 'MAX31865', dip: false }, prefix: 'U' },
  pms5003: { block: { name: 'PMS5003', dip: false }, prefix: 'U' },
  gp2y1010: { block: { name: 'GP2Y1010', dip: false }, prefix: 'U' },
  'mh-z19': { block: { name: 'MH-Z19', dip: false }, prefix: 'U' },
  scd40: { block: { name: 'SCD40', dip: false }, prefix: 'U' },
  'mq-2': { block: { name: 'MQ-2', dip: false }, prefix: 'U' },
  'mq-4': { block: { name: 'MQ-4', dip: false }, prefix: 'U' },
  'mq-5': { block: { name: 'MQ-5', dip: false }, prefix: 'U' },
  'mq-8': { block: { name: 'MQ-8', dip: false }, prefix: 'U' },
  'mq-9': { block: { name: 'MQ-9', dip: false }, prefix: 'U' },
};
