import { dipPins } from './logic-sensors';
import type {
  ComponentDefinition,
  DigitalBlockPrimitive,
  DigitalInput,
  DigitalLogic,
  Ratings,
} from './types';

/**
 * Logic chips (#275): CD4000 counters, a flip-flop and display decoders, and
 * 74HC decoders, counters, multiplexers, bus chips, an adder and a comparator.
 * Each is a digital block (ADR-0014) on the real chip's DIP pinout. The two
 * families differ the way the real chips do:
 *
 * - **CD4000** chips run from 3 to 15 V, are slow (hundreds of ns from input to
 *   output) and have weak outputs.
 * - **74HC** chips run from 2 to 6 V, are fast (10 to 25 ns) and have strong
 *   outputs.
 *
 * The supply range is a rating: above it gives an over-voltage Fault, and a
 * supply wired backwards a reversed-supply Fault. Below the lowest voltage
 * the chip stays off. `LOGIC_CHIP_PINS` says which Pins are inputs, for the
 * floating-input and unpowered-chip Diagnoses.
 */

/** A logic family: its working supply range and output strength. */
interface Family {
  /** Highest working supply (V); 20% above it the chip is damaged. */
  readonly max: number;
  /** Lowest supply it works from (V). */
  readonly min: number;
  readonly outputResistance: number;
}

/** CD4000B: 3 to 15 V, about 200 Ω outputs at 9 V. */
export const CD4000: Family = { max: 15, min: 3, outputResistance: 200 };
/** 74HC: 2 to 6 V, about 50 Ω outputs. */
export const HC74: Family = { max: 6, min: 2, outputResistance: 50 };

/** Typical propagation delays at 5 V from the datasheets (s). */
export const LOGIC_CHIP_DELAYS = {
  cd4017: 325e-9,
  cd4060: 370e-9,
  cd4040: 180e-9,
  cd4013: 150e-9,
  cd4026: 300e-9,
  cd4511: 500e-9,
  hc4511: 60e-9,
  hc138: 13e-9,
  hc161: 17e-9,
  hc157: 11e-9,
  hc245: 9e-9,
  hc573: 14e-9,
  hc283: 20e-9,
  hc85: 23e-9,
} as const;

/** A family's supply rating on its power Pins. */
function supplyRating(family: Family, vdd: string, vss: string): Ratings {
  return {
    supplies: [
      { pin: vdd, reference: vss, max: family.max, maxReverse: 0.5, nameKey: 'channel.supply' },
    ],
  };
}

/** One digital block on the chip's Pins. */
function block(
  id: string,
  logic: DigitalLogic,
  family: Family,
  delay: number,
  power: { vcc: string; gnd: string },
  inputs: Readonly<Record<string, string | DigitalInput>>,
  outputs: Readonly<Record<string, string>>,
  params: Readonly<Record<string, number>> = {},
): DigitalBlockPrimitive {
  return {
    id,
    kind: 'digitalBlock',
    logic,
    inputs: Object.fromEntries(
      Object.entries(inputs).map(([name, i]) => [
        name,
        typeof i === 'string' ? { terminal: i } : i,
      ]),
    ),
    outputs: Object.fromEntries(
      Object.entries(outputs).map(([name, t]) => [name, { terminal: t }]),
    ),
    power,
    propagationDelay: delay,
    outputResistance: family.outputResistance,
    // Below its lowest supply voltage the chip does nothing.
    params: { powerOn: family.min, powerOff: family.min - 0.5, ...params },
  };
}

/** Every Pin but the supply Pins may be left unconnected. */
const signalPins = (n: number, power: readonly number[]) =>
  new Set(Array.from({ length: n }, (_, i) => i + 1).filter((p) => !power.includes(p)));

/** Where a chip's supply and input Pins are (the Diagnoses read this). */
export interface LogicChipPins {
  readonly vdd: string;
  readonly vss: string;
  readonly inputs: readonly string[];
}

const pinsOf: Record<string, LogicChipPins> = {};
const parts: ComponentDefinition[] = [];

function chip(
  def: Omit<
    ComponentDefinition,
    'nameKey' | 'descriptionKey' | 'category' | 'group' | 'settings'
  > & {
    readonly key: string;
  },
  family: Family,
  power: { vdd: number; vss: number },
): ComponentDefinition {
  const { key, ...rest } = def;
  const vdd = String(power.vdd);
  const vss = String(power.vss);
  const inputs = new Set<string>();
  for (const p of def.electrical)
    if (p.kind === 'digitalBlock')
      for (const i of Object.values(p.inputs))
        if (
          !def.electrical.some(
            (o) =>
              o.kind === 'digitalBlock' &&
              Object.values(o.outputs).some((x) => x.terminal === i.terminal),
          )
        )
          inputs.add(i.terminal);
  const out: ComponentDefinition = {
    ...rest,
    nameKey: `component.${key}.name`,
    descriptionKey: `component.${key}.description`,
    category: 'ic',
    group: 'logic',
    settings: {},
    ratings: supplyRating(family, vdd, vss),
  };
  pinsOf[def.id] = {
    vdd,
    vss,
    inputs: [...inputs].sort((a, b) => Number(a) - Number(b)),
  };
  parts.push(out);
  return out;
}

const range = (n: number, f: (i: number) => [string, string]) =>
  Object.fromEntries(Array.from({ length: n }, (_, i) => f(i)));

// ---------------------------------------------------------------------------
// CD4000 counters
// ---------------------------------------------------------------------------

const CD16 = { vcc: '16', gnd: '8' };

/** CD4017: a decade counter with ten decoded outputs, one high at a time. */
export const cd4017 = chip(
  {
    id: 'cd4017-counter',
    key: 'cd4017',
    geometry: { kind: 'logicChip', params: { pins: 16, label: 'CD4017BE' } },
    pins: dipPins(
      [
        'Q5',
        'Q1',
        'Q0',
        'Q2',
        'Q6',
        'Q7',
        'Q3',
        'VSS',
        'Q8',
        'Q4',
        'Q9',
        'CO',
        'CLK INH',
        'CLK',
        'RST',
        'VDD',
      ],
      signalPins(16, [8, 16]),
    ),
    electrical: [
      block(
        'counter',
        'decadeCounter',
        CD4000,
        LOGIC_CHIP_DELAYS.cd4017,
        CD16,
        { clk: '14', inh: '13', rst: '15' },
        {
          q0: '3',
          q1: '2',
          q2: '4',
          q3: '7',
          q4: '10',
          q5: '1',
          q6: '5',
          q7: '6',
          q8: '9',
          q9: '11',
          co: '12',
        },
      ),
    ],
  },
  CD4000,
  { vdd: 16, vss: 8 },
);

/** CD4060 Pin → stage: Q4–Q10 and Q12–Q14 come out (Q1–Q3 and Q11 don't). */
const CD4060_STAGES: Readonly<Record<string, string>> = {
  q4: '7',
  q5: '5',
  q6: '4',
  q7: '6',
  q8: '14',
  q9: '13',
  q10: '15',
  q12: '1',
  q13: '2',
  q14: '3',
};

/**
 * CD4060: a 14-stage ripple counter with its own oscillator. φI (Pin 11) is
 * the oscillator's input and the counter's clock; φO̅ (Pin 10) is its
 * inverse (held low while MR is high), and φO (Pin 9) follows φI, as the
 * chip's second inverter makes it. Both are worked out from φI itself, so
 * they can never disagree. A resistor from φO̅ and a capacitor from φO to a
 * junction, and a resistor from the junction back to φI, make it oscillate
 * at about 1 / (2.2 R C).
 */
export const cd4060 = chip(
  {
    id: 'cd4060-counter',
    key: 'cd4060',
    geometry: { kind: 'logicChip', params: { pins: 16, label: 'CD4060BE' } },
    pins: dipPins(
      [
        'Q12',
        'Q13',
        'Q14',
        'Q6',
        'Q5',
        'Q7',
        'Q4',
        'VSS',
        'φO',
        'φŌ',
        'φI',
        'MR',
        'Q9',
        'Q8',
        'Q10',
        'VDD',
      ],
      signalPins(16, [8, 16]),
    ),
    electrical: [
      block('oscillator', 'nor', CD4000, 60e-9, CD16, { a: '11', b: '12' }, { y: '10' }),
      block('oscillatorOut', 'and', CD4000, 60e-9, CD16, { a: '11', b: '11' }, { y: '9' }),
      block(
        'counter',
        'rippleCounter',
        CD4000,
        LOGIC_CHIP_DELAYS.cd4060,
        CD16,
        { clk: '11', mr: '12' },
        CD4060_STAGES,
        { bits: 14, stageDelay: 100e-9 },
      ),
    ],
  },
  CD4000,
  { vdd: 16, vss: 8 },
);

/** CD4040: a 12-stage ripple counter, counting on the clock's falling edge. */
export const cd4040 = chip(
  {
    id: 'cd4040-counter',
    key: 'cd4040',
    geometry: { kind: 'logicChip', params: { pins: 16, label: 'CD4040BE' } },
    pins: dipPins(
      [
        'Q12',
        'Q6',
        'Q5',
        'Q7',
        'Q4',
        'Q3',
        'Q2',
        'VSS',
        'Q1',
        'CLK',
        'RST',
        'Q9',
        'Q8',
        'Q10',
        'Q11',
        'VDD',
      ],
      signalPins(16, [8, 16]),
    ),
    electrical: [
      block(
        'counter',
        'rippleCounter',
        CD4000,
        LOGIC_CHIP_DELAYS.cd4040,
        CD16,
        { clk: '10', mr: '11' },
        {
          q1: '9',
          q2: '7',
          q3: '6',
          q4: '5',
          q5: '3',
          q6: '2',
          q7: '4',
          q8: '13',
          q9: '12',
          q10: '14',
          q11: '15',
          q12: '1',
        },
        { bits: 12, stageDelay: 100e-9 },
      ),
    ],
  },
  CD4000,
  { vdd: 16, vss: 8 },
);

/**
 * CD4013: two rising-edge D flip-flops with active-high Set and Reset (both
 * high gives Q = Q̄ = high). The 74HC74's flip-flop with those inputs read
 * the other way up.
 */
export const cd4013 = chip(
  {
    id: 'cd4013-flip-flop',
    key: 'cd4013',
    geometry: { kind: 'logicChip', params: { pins: 14, label: 'CD4013BE' } },
    pins: dipPins(
      [
        'Q1',
        'Q̄1',
        'CLK1',
        'RST1',
        'D1',
        'SET1',
        'VSS',
        'SET2',
        'D2',
        'RST2',
        'CLK2',
        'Q̄2',
        'Q2',
        'VDD',
      ],
      signalPins(14, [7, 14]),
    ),
    electrical: [
      { q: '1', qn: '2', clk: '3', rst: '4', d: '5', set: '6' },
      { q: '13', qn: '12', clk: '11', rst: '10', d: '9', set: '8' },
    ].map((p, i) =>
      block(
        `ff${i + 1}`,
        'dFlipFlop',
        CD4000,
        LOGIC_CHIP_DELAYS.cd4013,
        { vcc: '14', gnd: '7' },
        {
          d: p.d,
          clk: p.clk,
          pre: { terminal: p.set, inverted: true },
          clr: { terminal: p.rst, inverted: true },
        },
        { q: p.q, qn: p.qn },
      ),
    ),
  },
  CD4000,
  { vdd: 14, vss: 7 },
);

/**
 * The CD4026's segment outputs are weak (a few mA at 9 V), which is why a
 * display can go straight on them, with no resistors.
 */
const CD4026_FAMILY: Family = { ...CD4000, outputResistance: 800 };

/**
 * CD4026: a decade counter that drives a common-cathode 7-segment display
 * itself. Display Enable In high lights the segments; the ungated c segment
 * is lit whatever it says. Carry Out goes high at 0, to clock the next digit.
 */
export const cd4026 = chip(
  {
    id: 'cd4026-counter',
    key: 'cd4026',
    geometry: { kind: 'logicChip', params: { pins: 16, label: 'CD4026BE' } },
    pins: dipPins(
      [
        'CLK',
        'CLK INH',
        'DEI',
        'DEO',
        'CO',
        'f',
        'g',
        'VSS',
        'd',
        'a',
        'e',
        'b',
        'c',
        'UNGATED c',
        'RST',
        'VDD',
      ],
      signalPins(16, [8, 16]),
    ),
    electrical: [
      block(
        'counter',
        'decadeDisplayCounter',
        CD4026_FAMILY,
        LOGIC_CHIP_DELAYS.cd4026,
        CD16,
        { clk: '1', inh: '2', dei: '3', rst: '15' },
        { deo: '4', co: '5', f: '6', g: '7', d: '9', a: '10', e: '11', b: '12', c: '13', cu: '14' },
      ),
    ],
  },
  CD4026_FAMILY,
  { vdd: 16, vss: 8 },
);

// ---------------------------------------------------------------------------
// BCD to 7-segment latch/decoders: the CD4511 and 74HC4511 Family
// ---------------------------------------------------------------------------

const DECODER_4511_LABELS = [
  'B',
  'C',
  'LT̄',
  'BĪ',
  'LE',
  'D',
  'A',
  'VSS',
  'e',
  'd',
  'c',
  'b',
  'a',
  'g',
  'f',
  'VDD',
];
const DECODER_4511_IO = {
  inputs: { d0: '7', d1: '1', d2: '2', d3: '6', lt: '3', bi: '4', le: '5' },
  outputs: { a: '13', b: '12', c: '11', d: '10', e: '9', f: '15', g: '14' },
};

/** The CD4511's outputs source up to 25 mA each: much stiffer than other CD4000 outputs. */
const CD4511_FAMILY: Family = { ...CD4026_FAMILY, outputResistance: 40 };

/**
 * CD4511: a BCD to 7-segment latch/decoder/driver for a common-cathode
 * display. It draws 6 and 9 without their tails, and blanks codes above 9.
 */
export const cd4511 = chip(
  {
    id: 'cd4511-decoder',
    key: 'cd4511',
    geometry: { kind: 'logicChip', params: { pins: 16, label: 'CD4511BE' } },
    pins: dipPins(DECODER_4511_LABELS, signalPins(16, [8, 16])),
    electrical: [
      block(
        'decoder',
        'bcdDecoder',
        CD4511_FAMILY,
        LOGIC_CHIP_DELAYS.cd4511,
        CD16,
        DECODER_4511_IO.inputs,
        DECODER_4511_IO.outputs,
        { tails: 0 },
      ),
    ],
  },
  CD4511_FAMILY,
  { vdd: 16, vss: 8 },
);

/** 74HC4511: the CD4511's pinout at 74HC speed and supply, drawing 6 and 9 with tails. */
export const decoder74hc4511 = chip(
  {
    id: 'decoder-74hc4511',
    key: 'decoder74hc4511',
    geometry: { kind: 'logicChip', params: { pins: 16, label: '74HC4511N' } },
    pins: dipPins(
      DECODER_4511_LABELS.map((l) => (l === 'VSS' ? 'GND' : l === 'VDD' ? 'VCC' : l)),
      signalPins(16, [8, 16]),
    ),
    electrical: [
      block(
        'decoder',
        'bcdDecoder',
        HC74,
        LOGIC_CHIP_DELAYS.hc4511,
        CD16,
        DECODER_4511_IO.inputs,
        DECODER_4511_IO.outputs,
        { tails: 1 },
      ),
    ],
  },
  HC74,
  { vdd: 16, vss: 8 },
);

// ---------------------------------------------------------------------------
// 74HC chips
// ---------------------------------------------------------------------------

/** 74HC138: a 3-to-8 line decoder with active-low outputs and three enables. */
export const decoder74hc138 = chip(
  {
    id: 'decoder-74hc138',
    key: 'decoder74hc138',
    geometry: { kind: 'logicChip', params: { pins: 16, label: '74HC138N' } },
    pins: dipPins(
      [
        'A0',
        'A1',
        'A2',
        'Ē1',
        'Ē2',
        'E3',
        'Ȳ7',
        'GND',
        'Ȳ6',
        'Ȳ5',
        'Ȳ4',
        'Ȳ3',
        'Ȳ2',
        'Ȳ1',
        'Ȳ0',
        'VCC',
      ],
      signalPins(16, [8, 16]),
    ),
    electrical: [
      block(
        'decoder',
        'decoder3to8',
        HC74,
        LOGIC_CHIP_DELAYS.hc138,
        CD16,
        { a0: '1', a1: '2', a2: '3', e1: '4', e2: '5', e3: '6' },
        { y0: '15', y1: '14', y2: '13', y3: '12', y4: '11', y5: '10', y6: '9', y7: '7' },
      ),
    ],
  },
  HC74,
  { vdd: 16, vss: 8 },
);

/**
 * 74HC161: a synchronous 4-bit binary counter with parallel load and an
 * asynchronous active-low reset. It counts on the rising clock edge while
 * CEP and CET are high; TC is high at 15 while CET is high.
 */
export const counter74hc161 = chip(
  {
    id: 'counter-74hc161',
    key: 'counter74hc161',
    geometry: { kind: 'logicChip', params: { pins: 16, label: '74HC161N' } },
    pins: dipPins(
      [
        'MR̄',
        'CP',
        'D0',
        'D1',
        'D2',
        'D3',
        'CEP',
        'GND',
        'PĒ',
        'CET',
        'Q3',
        'Q2',
        'Q1',
        'Q0',
        'TC',
        'VCC',
      ],
      signalPins(16, [8, 16]),
    ),
    electrical: [
      block(
        'counter',
        'presetCounter',
        HC74,
        LOGIC_CHIP_DELAYS.hc161,
        CD16,
        { mr: '1', clk: '2', d0: '3', d1: '4', d2: '5', d3: '6', cep: '7', pe: '9', cet: '10' },
        { q0: '14', q1: '13', q2: '12', q3: '11', tc: '15' },
      ),
    ],
  },
  HC74,
  { vdd: 16, vss: 8 },
);

/** 74HC157: four 2-to-1 multiplexers sharing a select and an active-low enable. */
export const mux74hc157 = chip(
  {
    id: 'mux-74hc157',
    key: 'mux74hc157',
    geometry: { kind: 'logicChip', params: { pins: 16, label: '74HC157N' } },
    pins: dipPins(
      [
        'S',
        '1I0',
        '1I1',
        '1Y',
        '2I0',
        '2I1',
        '2Y',
        'GND',
        '3Y',
        '3I1',
        '3I0',
        '4Y',
        '4I1',
        '4I0',
        'Ē',
        'VCC',
      ],
      signalPins(16, [8, 16]),
    ),
    electrical: [
      block(
        'mux',
        'mux2',
        HC74,
        LOGIC_CHIP_DELAYS.hc157,
        CD16,
        {
          s: '1',
          e: '15',
          a1: '2',
          b1: '3',
          a2: '5',
          b2: '6',
          a3: '11',
          b3: '10',
          a4: '14',
          b4: '13',
        },
        { y1: '4', y2: '7', y3: '9', y4: '12' },
      ),
    ],
  },
  HC74,
  { vdd: 16, vss: 8 },
);

const HC20 = { vcc: '20', gnd: '10' };

/**
 * 74HC245: an octal bus transceiver. With OE̅ low it drives B from A while
 * DIR is high, and A from B while DIR is low; with OE̅ high both sides float.
 */
export const transceiver74hc245 = chip(
  {
    id: 'transceiver-74hc245',
    key: 'transceiver74hc245',
    geometry: { kind: 'logicChip', params: { pins: 20, label: '74HC245N' } },
    pins: dipPins(
      [
        'DIR',
        'A0',
        'A1',
        'A2',
        'A3',
        'A4',
        'A5',
        'A6',
        'A7',
        'GND',
        'B7',
        'B6',
        'B5',
        'B4',
        'B3',
        'B2',
        'B1',
        'B0',
        'OĒ',
        'VCC',
      ],
      signalPins(20, [10, 20]),
    ),
    electrical: [
      block(
        'transceiver',
        'busTransceiver',
        HC74,
        LOGIC_CHIP_DELAYS.hc245,
        HC20,
        {
          dir: '1',
          oe: '19',
          ...range(8, (i) => [`a${i}`, String(2 + i)]),
          ...range(8, (i) => [`b${i}`, String(18 - i)]),
        },
        {
          ...range(8, (i) => [`a${i}`, String(2 + i)]),
          ...range(8, (i) => [`b${i}`, String(18 - i)]),
        },
      ),
    ],
  },
  HC74,
  { vdd: 20, vss: 10 },
);

/**
 * 74HC573: eight transparent latches. While LE is high the outputs follow
 * the inputs; when LE falls they hold. OE̅ high lets the outputs float.
 */
export const latch74hc573 = chip(
  {
    id: 'latch-74hc573',
    key: 'latch74hc573',
    geometry: { kind: 'logicChip', params: { pins: 20, label: '74HC573N' } },
    pins: dipPins(
      [
        'OĒ',
        'D0',
        'D1',
        'D2',
        'D3',
        'D4',
        'D5',
        'D6',
        'D7',
        'GND',
        'LE',
        'Q7',
        'Q6',
        'Q5',
        'Q4',
        'Q3',
        'Q2',
        'Q1',
        'Q0',
        'VCC',
      ],
      signalPins(20, [10, 20]),
    ),
    electrical: [
      block(
        'latch',
        'octalLatch',
        HC74,
        LOGIC_CHIP_DELAYS.hc573,
        HC20,
        { oe: '1', le: '11', ...range(8, (i) => [`d${i}`, String(2 + i)]) },
        range(8, (i) => [`q${i}`, String(19 - i)]),
      ),
    ],
  },
  HC74,
  { vdd: 20, vss: 10 },
);

/** 74HC283: a 4-bit binary full adder with fast carry: S = A + B + CIN. */
export const adder74hc283 = chip(
  {
    id: 'adder-74hc283',
    key: 'adder74hc283',
    geometry: { kind: 'logicChip', params: { pins: 16, label: '74HC283N' } },
    pins: dipPins(
      [
        'S1',
        'B1',
        'A1',
        'S0',
        'A0',
        'B0',
        'CIN',
        'GND',
        'COUT',
        'S3',
        'B3',
        'A3',
        'S2',
        'A2',
        'B2',
        'VCC',
      ],
      signalPins(16, [8, 16]),
    ),
    electrical: [
      block(
        'adder',
        'adder4',
        HC74,
        LOGIC_CHIP_DELAYS.hc283,
        CD16,
        { a0: '5', b0: '6', a1: '3', b1: '2', a2: '14', b2: '15', a3: '12', b3: '11', cin: '7' },
        { s0: '4', s1: '1', s2: '13', s3: '10', cout: '9' },
      ),
    ],
  },
  HC74,
  { vdd: 16, vss: 8 },
);

/**
 * 74HC85: a 4-bit magnitude comparator. Its A > B, A = B and A < B outputs
 * say how A compares with B; when they are equal, the cascade inputs (from a
 * less significant chip) decide. A single chip has I(A=B) tied high.
 */
export const comparator74hc85 = chip(
  {
    id: 'comparator-74hc85',
    key: 'comparator74hc85',
    geometry: { kind: 'logicChip', params: { pins: 16, label: '74HC85N' } },
    pins: dipPins(
      [
        'B3',
        'IA<B',
        'IA=B',
        'IA>B',
        'QA>B',
        'QA=B',
        'QA<B',
        'GND',
        'B0',
        'A0',
        'B1',
        'A1',
        'A2',
        'B2',
        'A3',
        'VCC',
      ],
      signalPins(16, [8, 16]),
    ),
    electrical: [
      block(
        'comparator',
        'magnitudeComparator',
        HC74,
        LOGIC_CHIP_DELAYS.hc85,
        CD16,
        {
          a0: '10',
          b0: '9',
          a1: '12',
          b1: '11',
          a2: '13',
          b2: '14',
          a3: '15',
          b3: '1',
          ilt: '2',
          ieq: '3',
          igt: '4',
        },
        { gt: '5', eq: '6', lt: '7' },
      ),
    ],
  },
  HC74,
  { vdd: 16, vss: 8 },
);

/** The logic chips of #275, in parts-drawer order. */
export const logicChipComponents: readonly ComponentDefinition[] = parts;

/** Each logic chip's supply and input Pins, by definition id. */
export const LOGIC_CHIP_PINS: Readonly<Record<string, LogicChipPins>> = pinsOf;

/** How each logic chip is drawn on the schematic: a DIP block with the U designator. */
export const LOGIC_CHIP_SCHEMATIC: Readonly<
  Record<
    string,
    {
      readonly symbol?: string;
      readonly block: { readonly name: string; readonly dip: boolean };
      readonly prefix: string;
    }
  >
> = Object.fromEntries(
  parts.map((p) => [
    p.id,
    {
      block: { name: String(p.geometry.params?.label ?? p.id).replace(/(BE|N)$/, ''), dip: true },
      prefix: 'U',
    },
  ]),
);
