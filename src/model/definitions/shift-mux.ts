import { dipPins } from './logic-sensors';
import type {
  ComponentDefinition,
  DigitalBlockPrimitive,
  PinDefinition,
  PrimitiveDefinition,
} from './types';

/**
 * Chips that save a board's Pins (#245): the 74HC595 and 74HC165 shift
 * registers, the CD4051 and 74HC4067 analog multiplexers and a TXS0108-style
 * 8-channel level shifter module. Each is built from the closed primitive set
 * (ADR-0005) around a digital block, so a board drives them with real edges
 * on real Wires (ADR-0104):
 *
 * - The shift registers are edge-driven blocks: the 74HC595 shifts SER in on
 *   each rising SRCLK and copies the register to its outputs on a rising
 *   RCLK; the 74HC165 loads A–H while SH/LD̄ is low and shifts towards QH on
 *   each rising CLK. QH' (and SER) chain them, as on the real chips.
 * - The multiplexers are real switches: an n-channel MOSFET from each channel
 *   to the common Pin, its gate driven by a decoder block from a supply twice
 *   VDD above ground (in place of the chip's complementary transmission
 *   gates), so a signal anywhere between the rails passes both ways with an
 *   on-resistance like the datasheet's.
 * - The level shifter passes each channel through an n-channel MOSFET whose
 *   gate sits at VA, with a pull-up on each side (the BSS138 principle of the
 *   TXS0108E's pass gates). OE low turns the gates and the pull-ups off, so
 *   both sides float.
 */

// ---------------------------------------------------------------------------
// Shared
// ---------------------------------------------------------------------------

/** 74HC-series logic at 5 V: about 50 Ω output resistance. */
const HC_OUTPUT_RESISTANCE = 50;

const resistor = (id: string, a: string, b: string, resistance: number): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

const modulePin = (
  id: string,
  name: string,
  nameKey: string,
  x: number,
  z: number,
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z }, ...(optional && { optional }) });

// ---------------------------------------------------------------------------
// 74HC595: 8-bit serial-in, parallel-out shift register with output latches
// ---------------------------------------------------------------------------

/** 74HC595 Pin labels, Pin 1 first (datasheet order). */
export const SHIFT_595_PINOUT = [
  'QB',
  'QC',
  'QD',
  'QE',
  'QF',
  'QG',
  'QH',
  'GND',
  "QH'",
  'SRCLR̄',
  'SRCLK',
  'RCLK',
  'OĒ',
  'SER',
  'QA',
  'VCC',
] as const;

/** The outputs QA–QH by Pin number. */
export const SHIFT_595_OUTPUTS = ['15', '1', '2', '3', '4', '5', '6', '7'] as const;

/** 74HC595 figures from the datasheet (at 5 V). */
export const SHIFT_595 = {
  /** Clock to output (s). */
  delay: 20e-9,
  /** Working maximum supply (V): 2–6 V; well above it (past 7 V absolute) is damage. */
  maxSupply: 6,
  /** Quiescent draw (Ω across VCC): about 50 µA at 5 V. */
  draw: 100e3,
} as const;

export const shiftRegister595: ComponentDefinition = {
  id: 'shift-register-74hc595',
  nameKey: 'component.shiftRegister595.name',
  descriptionKey: 'component.shiftRegister595.description',
  category: 'ic',
  group: 'logic',
  geometry: { kind: 'dip', params: { pins: 16, label: '74HC595' } },
  // The outputs and QH' may be left unused; every input must be tied somewhere.
  pins: dipPins(SHIFT_595_PINOUT, new Set([1, 2, 3, 4, 5, 6, 7, 9, 15])),
  settings: {},
  electrical: [
    resistor('draw', '16', '8', SHIFT_595.draw),
    {
      id: 'register',
      kind: 'digitalBlock',
      logic: 'shiftRegister595',
      inputs: {
        ser: { terminal: '14' },
        srclk: { terminal: '11' },
        rclk: { terminal: '12' },
        srclr: { terminal: '10' },
        oe: { terminal: '13' },
      },
      outputs: {
        ...Object.fromEntries(
          SHIFT_595_OUTPUTS.map((pin, bit) => [`q${bit}`, { terminal: pin }] as const),
        ),
        qh2: { terminal: '9' },
      },
      power: { vcc: '16', gnd: '8' },
      propagationDelay: SHIFT_595.delay,
      outputResistance: HC_OUTPUT_RESISTANCE,
    },
  ],
  ratings: {
    supplies: [
      {
        pin: '16',
        reference: '8',
        max: SHIFT_595.maxSupply,
        maxReverse: 0.5,
        nameKey: 'channel.supply',
      },
    ],
  },
  referencePin: '8',
};

// ---------------------------------------------------------------------------
// 74HC165: 8-bit parallel-in, serial-out shift register
// ---------------------------------------------------------------------------

/** 74HC165 Pin labels, Pin 1 first (datasheet order). */
export const SHIFT_165_PINOUT = [
  'SH/LD̄',
  'CLK',
  'E',
  'F',
  'G',
  'H',
  'Q̄H',
  'GND',
  'QH',
  'SER',
  'A',
  'B',
  'C',
  'D',
  'CLK INH',
  'VCC',
] as const;

/** The parallel inputs A–H by Pin number. */
export const SHIFT_165_INPUTS = ['11', '12', '13', '14', '3', '4', '5', '6'] as const;

export const shiftRegister165: ComponentDefinition = {
  id: 'shift-register-74hc165',
  nameKey: 'component.shiftRegister165.name',
  descriptionKey: 'component.shiftRegister165.description',
  category: 'ic',
  group: 'logic',
  geometry: { kind: 'dip', params: { pins: 16, label: '74HC165' } },
  // Q̄H is optional; SER needs tying (to GND, or the next chip's QH in a chain).
  pins: dipPins(SHIFT_165_PINOUT, new Set([7])),
  settings: {},
  electrical: [
    resistor('draw', '16', '8', SHIFT_595.draw),
    {
      id: 'register',
      kind: 'digitalBlock',
      logic: 'shiftRegister165',
      inputs: {
        load: { terminal: '1' },
        clk: { terminal: '2' },
        inh: { terminal: '15' },
        ser: { terminal: '10' },
        ...Object.fromEntries(SHIFT_165_INPUTS.map((pin, bit) => [`d${bit}`, { terminal: pin }])),
      },
      outputs: { qh: { terminal: '9' }, qhn: { terminal: '7' } },
      power: { vcc: '16', gnd: '8' },
      propagationDelay: SHIFT_595.delay,
      outputResistance: HC_OUTPUT_RESISTANCE,
    },
  ],
  ratings: {
    supplies: [
      {
        pin: '16',
        reference: '8',
        max: SHIFT_595.maxSupply,
        maxReverse: 0.5,
        nameKey: 'channel.supply',
      },
    ],
  },
  referencePin: '8',
};

// ---------------------------------------------------------------------------
// Analog multiplexers
// ---------------------------------------------------------------------------

/** The switch model of a multiplexer channel. */
export interface MuxSwitch {
  /** Threshold of each channel's MOSFET (V). */
  readonly threshold: number;
  /** KP (A/V²): sets the on-resistance. */
  readonly transconductance: number;
}

/** CD4051B: about 120 Ω on at 5 V mid-rail; works on 3–18 V (20 V absolute maximum). */
export const CD4051 = {
  switch: { threshold: 1, transconductance: 1.3e-3 },
  /** Address to switch (s): a few hundred ns at 5 V. */
  delay: 300e-9,
  maxSupply: 18,
} as const;

/** 74HC4067: about 70 Ω on at 5 V mid-rail; works on 2–6 V (7 V absolute maximum). */
export const HC4067 = {
  switch: { threshold: 1, transconductance: 2.2e-3 },
  delay: 30e-9,
  maxSupply: 6,
} as const;

/**
 * The parts every multiplexer shares: the gate-drive supply (twice VDD above
 * the switches' ground: a current into a resistor above VDD, set by VDD
 * itself, so it is off while VDD is), the address threshold (half VDD), the
 * decoder block and one MOSFET per channel.
 */
function muxCore(p: {
  readonly vdd: string;
  readonly vss: string;
  /** The most negative rail the switches pass (VEE, or GND). */
  readonly vee: string;
  readonly common: string;
  readonly channels: readonly string[];
  readonly address: readonly string[];
  /** INH (CD4051) or EN̄ (74HC4067): high turns every switch off. */
  readonly enable: string;
  readonly delay: number;
  readonly fet: MuxSwitch;
}): PrimitiveDefinition[] {
  const decoder: DigitalBlockPrimitive = {
    id: 'decoder',
    kind: 'digitalBlock',
    logic: 'analogMux',
    inputs: {
      ...Object.fromEntries(
        p.address.map((pin, i) => [`s${i}`, { terminal: pin, against: '#ref' }]),
      ),
      en: { terminal: p.enable, against: '#ref' },
    },
    outputs: Object.fromEntries(p.channels.map((_, i) => [`on${i}`, { terminal: `#g${i}` }])),
    power: { vcc: '#boost', gnd: p.vee },
    propagationDelay: p.delay,
    outputResistance: 100,
    params: { channels: p.channels.length },
  };
  return [
    // About 25 µA through the address threshold divider.
    resistor('refHigh', p.vdd, '#ref', 100e3),
    resistor('refLow', '#ref', p.vss, 100e3),
    // The gate drive: VDD − VSS again above VDD.
    { id: 'boostLoad', kind: 'resistor', terminals: ['#boost', p.vdd], resistance: 1e6 },
    {
      id: 'boost',
      kind: 'currentSource',
      terminals: [p.vss, '#boost'],
      current: 0,
      control: { terminals: [p.vdd, p.vss], gain: 1e-6 },
    },
    decoder,
    ...p.channels.map((pin, i): PrimitiveDefinition => ({
      id: `sw${i}`,
      kind: 'mosfet',
      terminals: [pin, `#g${i}`, p.common],
      polarity: 'nmos',
      thresholdVoltage: p.fet.threshold,
      transconductance: p.fet.transconductance,
    })),
  ];
}

/** CD4051 Pin labels, Pin 1 first (datasheet order): channels 0–7, COM, INH, VEE, VSS, A–C. */
export const MUX_4051_PINOUT = [
  '4',
  '6',
  'COM',
  '7',
  '5',
  'INH',
  'VEE',
  'VSS',
  'C',
  'B',
  'A',
  '3',
  '0',
  '1',
  '2',
  'VDD',
] as const;

/** The channel Pins 0–7 by Pin number. */
export const MUX_4051_CHANNELS = ['13', '14', '15', '12', '1', '5', '2', '4'] as const;

export const mux4051: ComponentDefinition = {
  id: 'mux-cd4051',
  nameKey: 'component.mux4051.name',
  descriptionKey: 'component.mux4051.description',
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 16, label: 'CD4051' } },
  pins: dipPins(MUX_4051_PINOUT, new Set([1, 2, 4, 5, 12, 13, 14, 15])),
  settings: {},
  electrical: muxCore({
    vdd: '16',
    vss: '8',
    vee: '7',
    common: '3',
    channels: MUX_4051_CHANNELS,
    address: ['11', '10', '9'],
    enable: '6',
    delay: CD4051.delay,
    fet: CD4051.switch,
  }),
  ratings: {
    supplies: [
      {
        pin: '16',
        reference: '8',
        max: CD4051.maxSupply,
        maxReverse: 0.5,
        nameKey: 'channel.supply',
      },
    ],
  },
  referencePin: '8',
};

/**
 * A 74HC4067 16-channel breakout: the sixteen channel Pins C0–C15 along the
 * near edge, and SIG, S3–S0, EN, VCC and GND along the far edge, 0.7 in apart.
 */
const MUX_4067_CONTROL: readonly (readonly [string, string, string])[] = [
  ['sig', 'SIG', 'pin.mcu.labelled'],
  ['s3', 'S3', 'pin.mcu.labelled'],
  ['s2', 'S2', 'pin.mcu.labelled'],
  ['s1', 'S1', 'pin.mcu.labelled'],
  ['s0', 'S0', 'pin.mcu.labelled'],
  ['en', 'EN', 'pin.mcu.labelled'],
  ['vcc', 'VCC', 'pin.supply'],
  ['gnd', 'GND', 'pin.ground'],
];
/** Pins between the two header rows of the wide modules (0.7 in, so each straddles the breadboard's middle with two Holes free on each strip). */
export const WIDE_MODULE_ROWS = 7;

export const mux4067: ComponentDefinition = {
  id: 'mux-74hc4067',
  nameKey: 'component.mux4067.name',
  descriptionKey: 'component.mux4067.description',
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'muxBreakout' },
  pins: [
    ...Array.from({ length: 16 }, (_, i) =>
      modulePin(`c${i}`, `C${i}`, 'pin.mcu.labelled', i, 0, true),
    ),
    ...MUX_4067_CONTROL.map(([id, name, key], i) =>
      modulePin(id, name, key, 4 + i, -WIDE_MODULE_ROWS),
    ),
  ],
  settings: {},
  electrical: [
    resistor('draw', 'vcc', 'gnd', SHIFT_595.draw),
    ...muxCore({
      vdd: 'vcc',
      vss: 'gnd',
      vee: 'gnd',
      common: 'sig',
      channels: Array.from({ length: 16 }, (_, i) => `c${i}`),
      address: ['s0', 's1', 's2', 's3'],
      enable: 'en',
      delay: HC4067.delay,
      fet: HC4067.switch,
    }),
  ],
  ratings: {
    supplies: [
      {
        pin: 'vcc',
        reference: 'gnd',
        max: HC4067.maxSupply,
        maxReverse: 0.5,
        nameKey: 'channel.supply',
      },
    ],
  },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// TXS0108-style 8-channel bidirectional level shifter module
// ---------------------------------------------------------------------------

/** TXS0108E figures: pull-ups, pass gates and supply limits. */
export const TXS0108 = {
  /**
   * Each side's pull-up (Ω): one fixed value in place of the chip's switched
   * 4 kΩ (passing a high) and 40 kΩ (passing a low).
   */
  pullUp: 10e3,
  /** Pass gate: on with its gate at VA and the low side pulled down. */
  pass: { threshold: 0.5, transconductance: 0.05 },
  /** The switches that connect the pull-ups while OE is high. */
  pullSwitch: { threshold: 0.4, transconductance: 0.01 },
  /** Enable time (s): about 200 ns. */
  delay: 200e-9,
  /** Working maximum VA (1.2–3.6 V) and VB (1.65–5.5 V); VA must not be above VB. */
  maxVa: 3.6,
  maxVb: 5.5,
} as const;

export const TXS0108_CHANNELS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

function txsChannel(n: number): PrimitiveDefinition[] {
  return [
    {
      id: `pass${n}`,
      kind: 'mosfet',
      terminals: [`b${n}`, '#pass', `a${n}`],
      polarity: 'nmos',
      thresholdVoltage: TXS0108.pass.threshold,
      transconductance: TXS0108.pass.transconductance,
    },
    {
      id: `pullA${n}`,
      kind: 'mosfet',
      terminals: [`#ra${n}`, '#pua', 'va'],
      polarity: 'pmos',
      thresholdVoltage: TXS0108.pullSwitch.threshold,
      transconductance: TXS0108.pullSwitch.transconductance,
    },
    resistor(`ra${n}`, `#ra${n}`, `a${n}`, TXS0108.pullUp),
    {
      id: `pullB${n}`,
      kind: 'mosfet',
      terminals: [`#rb${n}`, '#pub', 'vb'],
      polarity: 'pmos',
      thresholdVoltage: TXS0108.pullSwitch.threshold,
      transconductance: TXS0108.pullSwitch.transconductance,
    },
    resistor(`rb${n}`, `#rb${n}`, `b${n}`, TXS0108.pullUp),
  ];
}

/** One of the three enable blocks, all fed from OE and powered from VA. */
function txsEnable(
  id: string,
  logic: 'and' | 'nand',
  output: string,
  type: 'pushPull' | 'openDrain',
): DigitalBlockPrimitive {
  return {
    id,
    kind: 'digitalBlock',
    logic,
    inputs: { a: { terminal: 'oe' }, b: { terminal: 'oe' } },
    outputs: { y: { terminal: output, type } },
    power: { vcc: 'va', gnd: 'gnd' },
    propagationDelay: TXS0108.delay,
    outputResistance: 50,
  };
}

export const levelShifterTxs0108: ComponentDefinition = {
  id: 'level-shifter-txs0108',
  nameKey: 'component.txs0108.name',
  descriptionKey: 'component.txs0108.description',
  category: 'ic',
  group: 'microcontrollers',
  geometry: { kind: 'txs0108Module' },
  pins: [
    modulePin('va', 'VA', 'pin.mcu.labelled', 0, 0),
    ...TXS0108_CHANNELS.map((n) => modulePin(`a${n}`, `A${n}`, 'pin.mcu.labelled', n, 0, true)),
    modulePin('oe', 'OE', 'pin.mcu.labelled', 9, 0),
    modulePin('vb', 'VB', 'pin.mcu.labelled', 0, -WIDE_MODULE_ROWS),
    ...TXS0108_CHANNELS.map((n) =>
      modulePin(`b${n}`, `B${n}`, 'pin.mcu.labelled', n, -WIDE_MODULE_ROWS, true),
    ),
    modulePin('gnd', 'GND', 'pin.ground', 9, -WIDE_MODULE_ROWS),
  ],
  settings: {},
  electrical: [
    // A few µA of quiescent draw on each side.
    resistor('drawA', 'va', 'gnd', 1e6),
    resistor('drawB', 'vb', 'gnd', 1e6),
    // The pull-up switches' gates rest at their own side's supply (off) until OE pulls them down.
    resistor('restA', '#pua', 'va', 1e6),
    resistor('restB', '#pub', 'vb', 1e6),
    txsEnable('enable', 'and', '#pass', 'pushPull'),
    txsEnable('pullUpsA', 'nand', '#pua', 'openDrain'),
    txsEnable('pullUpsB', 'nand', '#pub', 'openDrain'),
    ...TXS0108_CHANNELS.flatMap(txsChannel),
  ],
  ratings: {
    supplies: [
      {
        pin: 'va',
        reference: 'gnd',
        max: TXS0108.maxVa,
        maxReverse: 0.5,
        nameKey: 'channel.lowVoltageSide',
      },
      {
        pin: 'vb',
        reference: 'gnd',
        max: TXS0108.maxVb,
        maxReverse: 0.5,
        nameKey: 'channel.highVoltageSide',
      },
    ],
  },
  referencePin: 'gnd',
};

/** The chips and modules, in parts-drawer order. */
export const shiftMuxComponents: readonly ComponentDefinition[] = [
  shiftRegister595,
  shiftRegister165,
  mux4051,
  mux4067,
  levelShifterTxs0108,
];
