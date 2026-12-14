import { dipPins } from './logic-sensors';
import type { ComponentDefinition, DigitalBlockPrimitive, PrimitiveDefinition } from './types';

/**
 * Data converters and memory chips (#277): the MCP3008 ADC, MCP4131 digital
 * potentiometer and 23LC1024 SRAM on SPI (ADR-0082), the ADC0804 parallel
 * ADC and the DAC0808 current-output DAC. Each is the bare DIP chip with the
 * datasheet's pinout, built around a digital block (`src/sim/data-converters.ts`).
 * Electrically each is its supply draw (which carries its voltage Faults), the
 * block, and what the chip puts on its analogue Pins: the MCP4131's track,
 * the ADC0804's VREF/2 divider, the DAC0808's reference input and IOUT.
 */

/** Must match `DATA_SPI_KINDS` in `src/sim/data-converters.ts` (the model can't import the sim). */
export const DATA_SPI_DEVICE = { mcp3008: 101, mcp4131: 102, sram23lc1024: 103 } as const;

const draw = (from: string, to: string, resistance: number): PrimitiveDefinition => ({
  id: 'draw',
  kind: 'resistor',
  terminals: [from, to],
  resistance,
});

/** A CMOS chip on 2.7–5.5 V (absolute maximum 6.5–7 V): too much or reversed power damages it. */
const cmosRatings = (max: number) =>
  ({
    maxVoltage: max,
    maxReverseVoltage: 0.3,
    ratedPrimitive: 'draw',
    whenDamaged: 'open',
  }) as const;

/** TTL-compatible inputs on a 5 V chip: HIGH above about 2 V, LOW below about 0.8 V. */
const TTL_INPUTS = { inputThreshold: 0.28, inputHysteresis: 0.04 } as const;

const spiBlock = (
  inputs: Readonly<Record<string, string>>,
  power: { vcc: string; gnd: string },
  params: DigitalBlockPrimitive['params'],
  outputs: DigitalBlockPrimitive['outputs'] = {},
): DigitalBlockPrimitive => ({
  id: 'chip',
  kind: 'digitalBlock',
  logic: 'spiDevice',
  inputs: Object.fromEntries(Object.entries(inputs).map(([k, t]) => [k, { terminal: t }])),
  outputs,
  power,
  propagationDelay: 1e-7,
  outputResistance: 100,
  ...(params && { params }),
});

// ---- MCP3008 --------------------------------------------------------------------------

/** MCP3008: an 8-channel 10-bit ADC on SPI, in a 16-pin DIP. */
export const mcp3008: ComponentDefinition = {
  id: 'mcp3008',
  nameKey: 'component.mcp3008.name',
  descriptionKey: 'component.mcp3008.description',
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 16, label: 'MCP3008' } },
  pins: dipPins(
    [
      'CH0',
      'CH1',
      'CH2',
      'CH3',
      'CH4',
      'CH5',
      'CH6',
      'CH7',
      'DGND',
      'CS/SHDN',
      'DIN',
      'DOUT',
      'CLK',
      'AGND',
      'VREF',
      'VDD',
    ],
    // Unused channels may be left open.
    new Set([1, 2, 3, 4, 5, 6, 7, 8, 12]),
  ),
  // AGND and DGND are both ground: on the bench they are wired together.
  internalShorts: [['9', '14']],
  settings: {},
  electrical: [
    // About 0.5 mA while converting at 5 V.
    draw('16', '9', 10_000),
    spiBlock(
      {
        ch0: '1',
        ch1: '2',
        ch2: '3',
        ch3: '4',
        ch4: '5',
        ch5: '6',
        ch6: '7',
        ch7: '8',
        cs: '10',
        mosi: '11',
        miso: '12',
        sck: '13',
        vref: '15',
      },
      { vcc: '16', gnd: '9' },
      { device: DATA_SPI_DEVICE.mcp3008 },
    ),
    // VREF draws about 100 µA while converting.
    { id: 'vrefLoad', kind: 'resistor', terminals: ['15', '9'], resistance: 50_000 },
  ],
  // VDD 2.7–5.5 V; absolute maximum 7 V.
  ratings: cmosRatings(7),
  referencePin: '9',
};

// ---- MCP4131 --------------------------------------------------------------------------

/** The MCP4131's track resistances (its part number's -502, -103, -503 and -104). */
export const MCP4131_TRACKS = ['5k', '10k', '50k', '100k'] as const;
const TRACK_OHMS = { '5k': 5_000, '10k': 10_000, '50k': 50_000, '100k': 100_000 } as const;

/** MCP4131: a 7-bit (129-step) digital potentiometer on SPI, in an 8-pin DIP. */
export const mcp4131: ComponentDefinition = {
  id: 'mcp4131',
  nameKey: 'component.mcp4131.name',
  descriptionKey: 'component.mcp4131.description',
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 8, label: 'MCP4131' } },
  // As a variable resistor one end of the track may be left open.
  pins: dipPins(['CS', 'SCK', 'SDI/SDO', 'VSS', 'P0A', 'P0W', 'P0B', 'VDD'], new Set([5, 7])),
  settings: { resistance: { type: 'enum', options: MCP4131_TRACKS, default: '10k' } },
  electrical: [
    // About 1 µA standing current.
    draw('8', '4', 1e6),
    // The track: P0A to the wiper and the wiper to P0B, each set by the wiper's position.
    spiBlock(
      { cs: '1', sck: '2', mosi: '3' },
      { vcc: '8', gnd: '4' },
      {
        device: DATA_SPI_DEVICE.mcp4131,
        resistance: { lookup: 'resistance', table: TRACK_OHMS },
      },
      {
        aw: { terminal: '6', type: 'resistance', to: '5', initial: 5_075 },
        wb: { terminal: '6', type: 'resistance', to: '7', initial: 5_075 },
      },
    ),
  ],
  // VDD 1.8–5.5 V; absolute maximum 6.5 V.
  ratings: cmosRatings(6.5),
  referencePin: '4',
};

// ---- 23LC1024 -------------------------------------------------------------------------

/** 23LC1024: 1 Mbit (128 KB) of SPI SRAM, in an 8-pin DIP. */
export const sram23lc1024: ComponentDefinition = {
  id: 'sram-23lc1024',
  nameKey: 'component.sram23lc1024.name',
  descriptionKey: 'component.sram23lc1024.description',
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 8, label: '23LC1024' } },
  // SIO2 is only used in quad SPI mode.
  pins: dipPins(
    ['CS', 'SO/SIO1', 'SIO2', 'VSS', 'SI/SIO0', 'SCK', 'HOLD/SIO3', 'VCC'],
    new Set([3]),
  ),
  settings: {},
  electrical: [
    // About 50 µA between messages.
    draw('8', '4', 100_000),
    spiBlock(
      { cs: '1', miso: '2', mosi: '5', sck: '6', hold: '7' },
      { vcc: '8', gnd: '4' },
      { device: DATA_SPI_DEVICE.sram23lc1024 },
    ),
    { id: 'sio2Leak', kind: 'resistor', terminals: ['3', '4'], resistance: 1e9 },
  ],
  // VCC 2.5–5.5 V; absolute maximum 6.5 V.
  ratings: cmosRatings(6.5),
  referencePin: '4',
};

// ---- ADC0804 --------------------------------------------------------------------------

/** ADC0804: an 8-bit ADC with a parallel output, in a 20-pin DIP. */
export const adc0804: ComponentDefinition = {
  id: 'adc0804',
  nameKey: 'component.adc0804.name',
  descriptionKey: 'component.adc0804.description',
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 20, label: 'ADC0804' } },
  pins: dipPins(
    [
      'CS',
      'RD',
      'WR',
      'CLK IN',
      'INTR',
      'VIN(+)',
      'VIN(−)',
      'A GND',
      'VREF/2',
      'D GND',
      'DB7',
      'DB6',
      'DB5',
      'DB4',
      'DB3',
      'DB2',
      'DB1',
      'DB0',
      'CLK R',
      'VCC',
    ],
    // The clock's resistor and capacitor are taken as fitted; VREF/2 may be left open (VCC/2).
    new Set([4, 5, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19]),
  ),
  internalShorts: [['8', '10']],
  settings: {},
  electrical: [
    // About 1.1 mA at 5 V, most of it through the VREF/2 divider below.
    draw('20', '10', 100_000),
    // VREF/2 sits at half of VCC through the chip's own divider (about 1.1 kΩ seen from the Pin).
    { id: 'vrefHigh', kind: 'resistor', terminals: ['20', '9'], resistance: 2_200 },
    { id: 'vrefLow', kind: 'resistor', terminals: ['9', '8'], resistance: 2_200 },
    { id: 'clockLeakIn', kind: 'resistor', terminals: ['4', '10'], resistance: 1e9 },
    { id: 'clockLeakR', kind: 'resistor', terminals: ['19', '10'], resistance: 1e9 },
    {
      id: 'adc',
      kind: 'digitalBlock',
      logic: 'adc0804',
      inputs: {
        cs: { terminal: '1' },
        rd: { terminal: '2' },
        wr: { terminal: '3' },
        vinp: { terminal: '6' },
        vinm: { terminal: '7' },
        vref2: { terminal: '9' },
      },
      outputs: {
        intr: { terminal: '5' },
        db7: { terminal: '11' },
        db6: { terminal: '12' },
        db5: { terminal: '13' },
        db4: { terminal: '14' },
        db3: { terminal: '15' },
        db2: { terminal: '16' },
        db1: { terminal: '17' },
        db0: { terminal: '18' },
      },
      power: { vcc: '20', gnd: '10' },
      propagationDelay: 2e-7,
      outputResistance: 200,
      params: { ...TTL_INPUTS, conversionTime: 100e-6 },
    },
  ],
  // VCC 4.5–6.3 V; absolute maximum 6.5 V.
  ratings: cmosRatings(6.5),
  referencePin: '10',
};

// ---- DAC0808 --------------------------------------------------------------------------

/** DAC0808: an 8-bit current-output DAC, in a 16-pin DIP; an op-amp turns IOUT into a voltage. */
export const dac0808: ComponentDefinition = {
  id: 'dac0808',
  nameKey: 'component.dac0808.name',
  descriptionKey: 'component.dac0808.description',
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 16, label: 'DAC0808' } },
  pins: dipPins(
    [
      'NC',
      'GND',
      'VEE',
      'IOUT',
      'A1',
      'A2',
      'A3',
      'A4',
      'A5',
      'A6',
      'A7',
      'A8',
      'VCC',
      'VREF(+)',
      'VREF(−)',
      'COMPEN',
    ],
    new Set([1, 16]),
  ),
  settings: {},
  electrical: [
    // About 2.3 mA from VCC and 4 mA into VEE.
    draw('13', '2', 2_200),
    { id: 'veeDraw', kind: 'resistor', terminals: ['2', '3'], resistance: 2_200 },
    // The reference amplifier holds VREF(+) at VREF(−), which is near ground in the usual
    // circuit and takes only a bias current: a small sense resistance to GND stands in.
    { id: 'reference', kind: 'resistor', terminals: ['14', '2'], resistance: 1 },
    { id: 'vrefMinusLeak', kind: 'resistor', terminals: ['15', '2'], resistance: 1e9 },
    // IOUT can't be pulled below VEE: there it stops sinking.
    {
      id: 'ioutClamp',
      kind: 'diode',
      terminals: ['3', '4'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 10,
    },
    { id: 'ncLeak', kind: 'resistor', terminals: ['1', '2'], resistance: 1e9 },
    { id: 'compenLeak', kind: 'resistor', terminals: ['16', '3'], resistance: 1e9 },
    {
      id: 'dac',
      kind: 'digitalBlock',
      logic: 'dac0808',
      inputs: {
        a1: { terminal: '5' },
        a2: { terminal: '6' },
        a3: { terminal: '7' },
        a4: { terminal: '8' },
        a5: { terminal: '9' },
        a6: { terminal: '10' },
        a7: { terminal: '11' },
        a8: { terminal: '12' },
        vrefp: { terminal: '14' },
      },
      outputs: { iout: { terminal: '4', type: 'current', to: '3' } },
      power: { vcc: '13', gnd: '2' },
      propagationDelay: 1.5e-7,
      outputResistance: 100,
      params: { ...TTL_INPUTS, sense: 1 },
    },
  ],
  // VCC 4.5–18 V; absolute maximum 18 V.
  ratings: {
    maxVoltage: 18,
    maxReverseVoltage: 0.5,
    ratedPrimitive: 'draw',
    whenDamaged: 'open',
  },
  referencePin: '2',
};

/** #277 data converters and memory chips, in parts-drawer order. */
export const dataConverterComponents: readonly ComponentDefinition[] = [
  mcp3008,
  adc0804,
  dac0808,
  mcp4131,
  sram23lc1024,
];
