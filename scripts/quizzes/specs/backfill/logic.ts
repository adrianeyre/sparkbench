/** Backfill Quizzes: #292 Logic and digital (ADR-0099). */
import type { BoardSpec, QuizSpec } from '../../types';
import {
  cap,
  CD40_GATE_PINS,
  hex,
  ledWithResistor,
  NOR_GATE_PINS,
  part,
  quadGate,
  astable555,
  res,
  toggle,
} from '../../../templates/specs/parts';
import { at, battery, through } from '../helpers';

const topic = 'logic-and-digital';

/** A switch from + and a 10 kΩ pull-down for each named input (on reads high). */
const switches = (inputs: Record<string, boolean>) =>
  Object.entries(inputs).flatMap(([net, on]) => [
    toggle(`switch-${net}`, '+', net, on),
    res(`pull-down-${net}`, net, '-', 10000),
  ]);

/** A load of `ohms` on net `y`. */
const load = (ohms: number) => [res('load', 'y', '-', ohms)];

/** A 14-Pin chip with only its power Pins wired: just for finding. */
const chip = (id: string, def: string) => quadGate(id, def, []);

/** A two-input gate (gate 1) on 5 V, with its inputs set and an output load. */
const gateBoard = (
  def: string,
  a: boolean,
  b: boolean,
  out: BoardSpec['parts'],
  layout?: readonly (readonly [string, string, string])[],
): BoardSpec => ({
  supply: battery(5),
  parts: [
    layout
      ? quadGate('chip', def, [['a', 'b', 'y']], layout)
      : quadGate('chip', def, [['a', 'b', 'y']]),
    ...switches({ a, b }),
    ...out,
  ],
});

const inverterBoard = (def: string, on: boolean, out: BoardSpec['parts']): BoardSpec => ({
  supply: battery(5),
  parts: [hex('chip', def, [['a', 'y']]), ...switches({ a: on }), ...out],
});

/** A gate with three inputs (Pins 1, 2, 13 → 12) and its switches. */
const threeBoard = (
  def: string,
  a: boolean,
  b: boolean,
  c: boolean,
  out: BoardSpec['parts'],
): BoardSpec => ({
  supply: battery(5),
  parts: [
    part('chip', def, { '14': '+', '7': '-', '1': 'a', '2': 'b', '13': 'c', '12': 'y' }),
    ...switches({ a, b, c }),
    ...out,
  ],
});

/** A gate with four inputs: a 74HC20/21 (1, 2, 4, 5 → 6) or a CD40xx (2–5 → 1). */
const fourBoard = (
  def: string,
  cmos: boolean,
  on: readonly [boolean, boolean, boolean, boolean],
  out: BoardSpec['parts'],
): BoardSpec => ({
  supply: battery(5),
  parts: [
    part(
      'chip',
      def,
      cmos
        ? { '14': '+', '7': '-', '2': 'a', '3': 'b', '4': 'c', '5': 'd', '1': 'y' }
        : { '14': '+', '7': '-', '1': 'a', '2': 'b', '4': 'c', '5': 'd', '6': 'y' },
    ),
    ...switches({ a: on[0], b: on[1], c: on[2], d: on[3] }),
    ...out,
  ],
});

/** An optocoupler: 5 V through an input resistor, and a load from + to the collector. */
const optoBoard = (
  def: string,
  sixPin: boolean,
  inputOhms: number,
  loadOhms: number,
): BoardSpec => ({
  supply: battery(5),
  parts: [
    res('input', '+', 'a', inputOhms),
    part(
      'opto',
      def,
      sixPin
        ? { '1': 'a', '2': '-', '4': '-', '5': 'out' }
        : { '1': 'a', '2': '-', '3': '-', '4': 'out' },
    ),
    res('load', '+', 'out', loadOhms),
  ],
});

/** A 555 clock that flashes the board's first LED and drives `out`. */
const clock = () => [
  ...astable555('clock', 'clk', 1000, 4700, 10e-6),
  ...ledWithResistor('clock-led', 'clk', '-', 'yellow', 330),
];

/** A 74HCT393 counter on a 555 clock with its first two outputs lit. */
const counterBoard = (): BoardSpec => ({
  supply: battery(5),
  parts: [
    ...clock(),
    part('counter', 'counter-74hct393', {
      '14': '+',
      '7': '-',
      '1': 'clk',
      '2': '-',
      '3': 'q0',
      '4': 'q1',
    }),
    ...ledWithResistor('bit1', 'q0', '-', 'green', 330),
    ...ledWithResistor('bit2', 'q1', '-', 'red', 330),
  ],
});

/** A D flip-flop that toggles on a 555 clock. */
const toggleBoard = (): BoardSpec => ({
  supply: battery(5),
  parts: [
    ...clock(),
    part('ff', 'd-flip-flop-74ls74', {
      '14': '+',
      '7': '-',
      '3': 'clk',
      '2': 'q-bar',
      '6': 'q-bar',
      '5': 'q',
    }),
    ...ledWithResistor('half-led', 'q', '-', 'red', 330),
  ],
});

/** A Schmitt NAND flasher, run by an enable switch. */
const gatedFlasher = (on: boolean): BoardSpec => ({
  supply: battery(5),
  parts: [
    quadGate('chip', 'schmitt-nand-74hc132', [['enable', 'cap', 'y']]),
    ...switches({ enable: on }),
    res('feedback', 'y', 'cap', 47000),
    cap('timing-cap', 'cap', '-', 100e-9),
    ...ledWithResistor('led', '+', 'y', 'blue', 330),
  ],
});

/** A buffer that turns a light sensor's voltage into an LED. */
const bufferBoard = (def: string): BoardSpec => ({
  supply: battery(5),
  parts: [
    part('ldr', 'ldr', { '1': '+', '2': 'sense' }),
    res('bottom', 'sense', '-', 10000),
    part('buffer', def, { '1': '+', '8': '-', '3': 'sense', '2': 'day' }),
    ...ledWithResistor('led', 'day', '-', 'yellow', 330),
  ],
});

/** An optocoupler switching an LED from a switch. */
const optoSwitch = (def: string, sixPin: boolean): BoardSpec => ({
  supply: battery(5),
  parts: [
    toggle('switch', '+', 'press', true),
    res('input-resistor', 'press', 'a', 1000),
    part(
      'opto',
      def,
      sixPin
        ? { '1': 'a', '2': '-', '4': '-', '5': 'out' }
        : { '1': 'a', '2': '-', '3': '-', '4': 'out' },
    ),
    ...ledWithResistor('led', '+', 'out', 'green', 1000),
  ],
});

export const LOGIC: QuizSpec[] = [
  {
    id: 'find-and-or-xor-chips',
    type: 'find-the-part',
    topic,
    title: 'AND, OR and XOR chips',
    summary: 'Five gate chips look alike. Read each label to find the one you want.',
    board: {
      supply: battery(5),
      parts: [
        chip('and-hct', 'and-gate-74hct08'),
        chip('and-ls', 'and-gate-74ls08'),
        chip('or-hct', 'or-gate-74hct32'),
        chip('or-ls', 'or-gate-74ls32'),
        chip('xor-hct', 'xor-gate-74hct86'),
      ],
    },
    ask: ['or-ls', 'xor-hct', 'and-hct', 'or-hct', 'and-ls'],
  },
  {
    id: 'find-nand-nor-not-chips',
    type: 'find-the-part',
    topic,
    title: 'NAND, NOR and NOT chips',
    summary: 'More look-alike chips: NAND, NOR and NOT. Read each label.',
    board: {
      supply: battery(5),
      parts: [
        chip('nand-hct', 'nand-gate-74hct00'),
        chip('nand-ls', 'nand-gate-74ls00'),
        chip('nor-hct', 'nor-gate-74hct02'),
        hex('not-hct', 'not-gate-74hct04', []),
        hex('not-ls', 'not-gate-74ls04', []),
      ],
    },
    ask: ['not-ls', 'nand-hct', 'nor-hct', 'nand-ls', 'not-hct'],
  },
  {
    id: 'find-schmitt-chips',
    type: 'find-the-part',
    topic,
    title: 'Schmitt trigger chips',
    summary: 'Schmitt inverters and Schmitt NAND gates clean up slow or noisy signals.',
    board: {
      supply: battery(5),
      parts: [
        hex('schmitt-hct', 'schmitt-inverter-74hct14', []),
        hex('schmitt-ls', 'schmitt-inverter-74ls14', []),
        hex('schmitt-cmos', 'schmitt-inverter-cd40106', []),
        chip('schmitt-nand-hc', 'schmitt-nand-74hc132'),
        chip('schmitt-nand-cd', 'schmitt-nand-cd4093'),
      ],
    },
    ask: ['schmitt-nand-cd', 'schmitt-ls', 'schmitt-hct', 'schmitt-nand-hc', 'schmitt-cmos'],
  },
  {
    id: 'find-hex-buffers',
    type: 'find-the-part',
    topic,
    title: 'Hex buffers and their helpers',
    summary: 'A hex buffer copies a signal with a strong output. Find both buffers and the sensor.',
    board: {
      supply: battery(5),
      parts: [
        part('ldr', 'ldr', { '1': '+', '2': 'sense' }),
        res('bottom', 'sense', '-', 10000),
        part('buffer-cd', 'hex-buffer-cd4050', { '1': '+', '8': '-', '3': 'sense', '2': 'day' }),
        part('buffer-hc', 'hex-buffer-74hc4050', { '1': '+', '8': '-', '3': 'day', '2': 'copy' }),
        ...ledWithResistor('led', 'copy', '-', 'yellow', 330),
      ],
    },
    ask: ['buffer-hc', 'ldr', 'buffer-cd', 'led'],
  },
  {
    id: 'find-three-input-chips',
    type: 'find-the-part',
    topic,
    title: 'Three and four inputs',
    summary: 'Gates with more inputs look just like the others. Find each by its label.',
    board: {
      supply: battery(5),
      parts: [
        chip('nand3', 'nand3-gate-74hc10'),
        chip('and3', 'and3-gate-74hc11'),
        chip('nor3', 'nor3-gate-74hc27'),
        chip('nand4-hc', 'nand4-gate-74hc20'),
        chip('and4-hc', 'and4-gate-74hc21'),
      ],
    },
    ask: ['and4-hc', 'nor3', 'nand4-hc', 'nand3', 'and3'],
  },
  {
    id: 'find-cmos-four-input-chips',
    type: 'find-the-part',
    topic,
    title: '4000-series four-input chips',
    summary: 'The CD4000 series has its own four-input gates. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        chip('nand4-cd', 'nand4-gate-cd4012'),
        chip('and4-cd', 'and4-gate-cd4082'),
        chip('or4-cd', 'or4-gate-cd4072'),
        chip('nor4-cd', 'nor4-gate-cd4002'),
      ],
    },
    ask: ['or4-cd', 'nand4-cd', 'nor4-cd', 'and4-cd'],
  },
  {
    id: 'find-flip-flop-chips',
    type: 'find-the-part',
    topic,
    title: 'Flip-flop chips',
    summary: 'D and JK flip-flops each come in 74HCT and 74LS versions. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        chip('d-hct', 'd-flip-flop-74hct74'),
        chip('d-ls', 'd-flip-flop-74ls74'),
        part('jk-hct', 'jk-flip-flop-74hct112', { '16': '+', '8': '-' }),
        part('jk-ls', 'jk-flip-flop-74ls112', { '16': '+', '8': '-' }),
      ],
    },
    ask: ['jk-ls', 'd-hct', 'jk-hct', 'd-ls'],
  },
  {
    id: 'find-counter-chips',
    type: 'find-the-part',
    topic,
    title: 'Counter chips',
    summary: 'Two binary counters count a clock in turn. Find them, the timer and the LEDs.',
    board: {
      supply: battery(5),
      parts: [
        ...astable555('clock', 'clk', 1000, 4700, 10e-6),
        part('counter-hct', 'counter-74hct393', {
          '14': '+',
          '7': '-',
          '1': 'clk',
          '2': '-',
          '3': 'q0',
          '6': 'q3',
        }),
        part('counter-ls', 'counter-74ls393', {
          '14': '+',
          '7': '-',
          '1': 'q3',
          '2': '-',
          '3': 'q4',
        }),
        ...ledWithResistor('first-led', 'q0', '-', 'red', 330),
      ],
    },
    ask: ['counter-ls', 'clock', 'counter-hct', 'first-led'],
  },
  {
    id: 'find-optocouplers',
    type: 'find-the-part',
    topic,
    title: 'Optocoupler line-up',
    summary: 'Optocouplers pass a signal by light. Four look alike, but two have six Pins.',
    board: {
      supply: battery(5),
      parts: [
        toggle('switch', '+', 'press', true),
        res('input-resistor', 'press', 'a1', 1000),
        part('tlp521', 'tlp521-optocoupler', { '1': 'a1', '2': 'a2', '4': 'out1', '3': '-' }),
        part('ltv817', 'ltv817-optocoupler', { '1': 'a2', '2': 'a3', '4': 'out2', '3': '-' }),
        part('opto-4n25', '4n25-optocoupler', { '1': 'a3', '2': 'a4', '5': 'out3', '4': '-' }),
        part('opto-4n35', '4n35-optocoupler', { '1': 'a4', '2': '-', '5': 'out4', '4': '-' }),
        ...ledWithResistor('led1', '+', 'out1', 'green', 1000),
        ...ledWithResistor('led2', '+', 'out2', 'green', 1000),
        ...ledWithResistor('led3', '+', 'out3', 'green', 1000),
        ...ledWithResistor('led4', '+', 'out4', 'green', 1000),
      ],
    },
    ask: ['opto-4n35', 'tlp521', 'switch', 'ltv817', 'opto-4n25'],
  },
  {
    id: 'chip-outputs-5v',
    type: 'predict-output',
    topic,
    title: 'Gate chips on 5 V',
    summary: 'Work out the output of each look-alike gate chip, from its inputs.',
    questions: [
      {
        id: 'and-hct08',
        question:
          'A 74HCT08 AND gate on 5 V has both inputs high. What voltage is at its output, with a 10 kΩ load?',
        explain:
          'AND is high when both inputs are high. They are, so the output is high: about 5 V.',
        board: gateBoard('and-gate-74hct08', true, true, load(10000)),
        target: at('and-gate-74hct08', '3'),
        byHand: 5,
      },
      {
        id: 'and-ls08',
        question:
          'A 74LS08 AND gate on 5 V has both inputs high and drives a 1 kΩ resistor. About what current flows in the resistor?',
        explain:
          'The output is high. The 74LS output is weaker than a 74HCT one: it acts like about 100 Ω in series with 5 V. The current is about 5 V ÷ (1000 + 100) Ω, which is 4.5 mA.',
        board: gateBoard('and-gate-74ls08', true, true, load(1000)),
        target: through('resistor', 1000),
        byHand: 5 / 1100,
      },
      {
        id: 'or-hct32',
        question:
          'A 74HCT32 OR gate on 5 V has one input high and one low. What voltage is at its output, with a 10 kΩ load?',
        explain: 'OR is high when any input is high. One is, so the output is about 5 V.',
        board: gateBoard('or-gate-74hct32', true, false, load(10000)),
        target: at('or-gate-74hct32', '3'),
        byHand: 5,
      },
      {
        id: 'or-ls32',
        question:
          'A 74LS32 OR gate on 5 V has both inputs high. What is the voltage at its output, with a 10 kΩ load?',
        explain: 'OR is high when any input is high. Both are, so the output is about 5 V.',
        board: gateBoard('or-gate-74ls32', true, true, load(10000)),
        target: at('or-gate-74ls32', '3'),
        byHand: 5,
      },
      {
        id: 'nand-hct00',
        question:
          'A 74HCT00 NAND gate on 5 V has both inputs low. What voltage is at its output, with a 10 kΩ load?',
        explain:
          'NAND is low only when both inputs are high. Here both are low, so it is high: 5 V.',
        board: gateBoard('nand-gate-74hct00', false, false, load(10000)),
        target: at('nand-gate-74hct00', '3'),
        byHand: 5,
      },
      {
        id: 'nand-ls00',
        question:
          'A 74LS00 NAND gate on 5 V has one input high and one low. It drives a 1 kΩ resistor. About what current flows in it?',
        explain:
          'One input is low, so the NAND output is high. The 74LS output acts like 100 Ω in series with 5 V, so the current is 5 V ÷ 1100 Ω, about 4.5 mA.',
        board: gateBoard('nand-gate-74ls00', true, false, load(1000)),
        target: through('resistor', 1000),
        byHand: 5 / 1100,
      },
      {
        id: 'xor-hct86',
        question:
          'A 74HCT86 XOR gate on 5 V has its inputs different. What voltage is at its output, with a 10 kΩ load?',
        explain: 'XOR is high when the inputs differ. They do, so the output is about 5 V.',
        board: gateBoard('xor-gate-74hct86', true, false, load(10000)),
        target: at('xor-gate-74hct86', '3'),
        byHand: 5,
      },
      {
        id: 'nor-hct02',
        question:
          'A 74HCT02 NOR gate on 5 V has both inputs low. What voltage is at its output (Pin 1), with a 10 kΩ load?',
        explain:
          'NOR is high only when both inputs are low. They are, so the output is about 5 V. On the 74HCT02, the output is Pin 1 and the inputs are Pins 2 and 3.',
        board: gateBoard('nor-gate-74hct02', false, false, load(10000), NOR_GATE_PINS),
        target: at('nor-gate-74hct02', '1'),
        byHand: 5,
      },
      {
        id: 'not-hct04',
        question:
          'A 74HCT04 NOT gate on 5 V has its input low. What current flows in a 1 kΩ load on its output?',
        explain:
          'Low in gives high out, about 5 V. The load carries about 5 V ÷ 1000 Ω, 5 mA, a little less because of the gate’s own resistance.',
        board: inverterBoard('not-gate-74hct04', false, load(1000)),
        target: through('resistor', 1000),
        byHand: 5 / 1050,
      },
    ],
  },
  {
    id: 'schmitt-and-buffer-outputs',
    type: 'predict-output',
    topic,
    title: 'Schmitt gates and buffers',
    summary: 'Predict the output of Schmitt gates, buffers and a level shifter.',
    questions: [
      {
        id: 'not-ls04',
        question:
          'A 74LS04 NOT gate on 5 V has its input low and drives a 1 kΩ load. About what current flows in the load?',
        explain:
          'Low in gives high out. The 74LS output acts like 100 Ω in series with 5 V, so the current is 5 V ÷ 1100 Ω, about 4.5 mA.',
        board: inverterBoard('not-gate-74ls04', false, load(1000)),
        target: through('resistor', 1000),
        byHand: 5 / 1100,
      },
      {
        id: 'schmitt-hct14',
        question:
          'A 74HCT14 Schmitt inverter on 5 V has its input low. What voltage is at its output, with a 10 kΩ load?',
        explain: 'A Schmitt inverter still flips its input. Low in gives high out: about 5 V.',
        board: inverterBoard('schmitt-inverter-74hct14', false, load(10000)),
        target: at('schmitt-inverter-74hct14', '2'),
        byHand: 5,
      },
      {
        id: 'schmitt-ls14',
        question:
          'A 74LS14 Schmitt inverter on 5 V has its input low and drives a 1 kΩ load. About what current flows in the load?',
        explain:
          'Low in gives high out. With the 74LS output’s 100 Ω, the current is about 5 V ÷ 1100 Ω, or 4.5 mA.',
        board: inverterBoard('schmitt-inverter-74ls14', false, load(1000)),
        target: through('resistor', 1000),
        byHand: 5 / 1100,
      },
      {
        id: 'schmitt-cd40106',
        question:
          'A CD40106 Schmitt inverter on 5 V has its input low. What voltage is at its output, with a 10 kΩ load?',
        explain: 'Low in gives high out: about 5 V.',
        board: inverterBoard('schmitt-inverter-cd40106', false, load(10000)),
        target: at('schmitt-inverter-cd40106', '2'),
        byHand: 5,
      },
      {
        id: 'schmitt-nand-hc132',
        question:
          'A 74HC132 Schmitt NAND gate on 5 V has both inputs low. What voltage is at its output, with a 10 kΩ load?',
        explain: 'NAND is high unless both inputs are high. Both are low, so the output is 5 V.',
        board: gateBoard('schmitt-nand-74hc132', false, false, load(10000)),
        target: at('schmitt-nand-74hc132', '3'),
        byHand: 5,
      },
      {
        id: 'schmitt-nand-cd4093',
        question:
          'A CD4093 Schmitt NAND gate on 5 V has one input high and one low. What voltage is at its output, with a 10 kΩ load?',
        explain: 'One input is low, so the NAND output is high: about 5 V.',
        board: gateBoard('schmitt-nand-cd4093', true, false, load(10000), CD40_GATE_PINS),
        target: at('schmitt-nand-cd4093', '3'),
        byHand: 5,
      },
      {
        id: 'buffer-cd4050',
        question:
          'A CD4050 buffer on 5 V has its input held high by a switch. What voltage is at its output, with a 10 kΩ load?',
        explain:
          'A buffer copies its input, but with a strong output. High in gives high out: about 5 V.',
        board: {
          supply: battery(5),
          parts: [
            part('buffer', 'hex-buffer-cd4050', { '1': '+', '8': '-', '3': 'a', '2': 'y' }),
            ...switches({ a: true }),
            ...load(10000),
          ],
        },
        target: at('hex-buffer-cd4050', '2'),
        byHand: 5,
      },
      {
        id: 'buffer-hc4050',
        question:
          'A 74HC4050 buffer on 5 V has its input held high by a switch, and drives a 1 kΩ load. About what current flows in the load?',
        explain:
          'High in gives high out. This buffer’s output acts like about 200 Ω in series with 5 V, so the load carries about 5 V ÷ 1200 Ω, which is 4.2 mA.',
        board: {
          supply: battery(5),
          parts: [
            part('buffer', 'hex-buffer-74hc4050', { '1': '+', '8': '-', '3': 'a', '2': 'y' }),
            ...switches({ a: true }),
            ...load(1000),
          ],
        },
        target: through('resistor', 1000),
        byHand: 5 / 1200,
      },
      {
        id: 'level-shifter-high-side',
        question:
          'A level shifter joins a 3.3 V side and a 5 V side. With nothing pressed, what voltage is on the 5 V side’s HV1 Pin?',
        explain:
          'Each channel has a pull-up on both sides. With no signal pulling it low, HV1 sits at the 5 V of the high side.',
        board: {
          supply: battery(5),
          parts: [
            part('regulator', 'regulator-3v3', { input: '+', ground: '-', output: 'lv' }),
            part('shifter', 'level-shifter', {
              hv: '+',
              gnd2: '-',
              gnd: '-',
              lv: 'lv',
              lv1: 'lv1',
              hv1: 'hv1',
            }),
          ],
        },
        target: at('level-shifter', 'hv1'),
        byHand: 5,
      },
    ],
  },
  {
    id: 'wide-gate-outputs',
    type: 'predict-output',
    topic,
    title: 'Three and four inputs',
    summary: 'Predict what gates with three or four inputs do with their switches.',
    questions: [
      {
        id: 'nand3-hc10',
        question:
          'A 74HC10 3-input NAND on 5 V has all three inputs low. What voltage is at its output, with a 10 kΩ load?',
        explain:
          'A 3-input NAND is low only when all three inputs are high. Here none is, so the output is high: about 5 V.',
        board: threeBoard('nand3-gate-74hc10', false, false, false, load(10000)),
        target: at('nand3-gate-74hc10', '12'),
        byHand: 5,
      },
      {
        id: 'and3-hc11',
        question:
          'A 74HC11 3-input AND on 5 V has all three inputs high. What voltage is at its output, with a 10 kΩ load?',
        explain: 'AND is high when all inputs are high. They are, so the output is about 5 V.',
        board: threeBoard('and3-gate-74hc11', true, true, true, load(10000)),
        target: at('and3-gate-74hc11', '12'),
        byHand: 5,
      },
      {
        id: 'nor3-hc27',
        question:
          'A 74HC27 3-input NOR on 5 V has all three inputs low. What voltage is at its output, with a 10 kΩ load?',
        explain: 'NOR is high only when every input is low. They are, so the output is about 5 V.',
        board: threeBoard('nor3-gate-74hc27', false, false, false, load(10000)),
        target: at('nor3-gate-74hc27', '12'),
        byHand: 5,
      },
      {
        id: 'nand4-hc20',
        question:
          'A 74HC20 4-input NAND on 5 V has three inputs high and one low. What current flows in a 1 kΩ load on its output?',
        explain:
          'A 4-input NAND is low only when all four inputs are high. One is low, so the output is high. The load carries about 5 V ÷ 1000 Ω, 5 mA, a little less because of the output’s own resistance.',
        board: fourBoard('nand4-gate-74hc20', false, [true, true, true, false], load(1000)),
        target: through('resistor', 1000),
        byHand: 5 / 1050,
      },
      {
        id: 'and4-hc21',
        question:
          'A 74HC21 4-input AND on 5 V has all four inputs high. What voltage is at its output, with a 10 kΩ load?',
        explain: 'All four inputs are high, so the AND output is high: about 5 V.',
        board: fourBoard('and4-gate-74hc21', false, [true, true, true, true], load(10000)),
        target: at('and4-gate-74hc21', '6'),
        byHand: 5,
      },
      {
        id: 'nand4-cd4012',
        question:
          'A CD4012 4-input NAND on 5 V has all four inputs low. What voltage is at its output (Pin 1), with a 10 kΩ load?',
        explain:
          'The output is low only when all four inputs are high. None is, so it is high: about 5 V. On the CD4012 the output is Pin 1.',
        board: fourBoard('nand4-gate-cd4012', true, [false, false, false, false], load(10000)),
        target: at('nand4-gate-cd4012', '1'),
        byHand: 5,
      },
      {
        id: 'and4-cd4082',
        question:
          'A CD4082 4-input AND on 5 V has all four inputs high. What voltage is at its output (Pin 1), with a 10 kΩ load?',
        explain: 'All four inputs are high, so the output is high: about 5 V.',
        board: fourBoard('and4-gate-cd4082', true, [true, true, true, true], load(10000)),
        target: at('and4-gate-cd4082', '1'),
        byHand: 5,
      },
      {
        id: 'or4-cd4072',
        question:
          'A CD4072 4-input OR on 5 V has only one input high. What voltage is at its output (Pin 1), with a 10 kΩ load?',
        explain: 'OR is high when any input is high. One is, so the output is about 5 V.',
        board: fourBoard('or4-gate-cd4072', true, [true, false, false, false], load(10000)),
        target: at('or4-gate-cd4072', '1'),
        byHand: 5,
      },
      {
        id: 'nor4-cd4002',
        question:
          'A CD4002 4-input NOR on 5 V has all four inputs low. What voltage is at its output (Pin 1), with a 10 kΩ load?',
        explain: 'NOR is high only when every input is low. They are, so the output is about 5 V.',
        board: fourBoard('nor4-gate-cd4002', true, [false, false, false, false], load(10000)),
        target: at('nor4-gate-cd4002', '1'),
        byHand: 5,
      },
    ],
  },
  {
    id: 'flip-flop-outputs',
    type: 'predict-output',
    topic,
    title: 'Flip-flops set and cleared',
    summary:
      'A flip-flop’s PRE and CLR Pins force its output without any clock. Predict the result.',
    questions: [
      {
        id: 'd-hct74-preset',
        question:
          'On a 74HCT74, the PRE input (Pin 4) is held low. This forces Q (Pin 5) high. What voltage is at Q, with a 10 kΩ load?',
        explain:
          'PRE is an active-low input: pulling it low sets Q high, whatever the clock and D are. Q sits at about 5 V.',
        board: {
          supply: battery(5),
          parts: [
            part('ff', 'd-flip-flop-74hct74', { '14': '+', '7': '-', '4': '-', '5': 'y' }),
            ...load(10000),
          ],
        },
        target: at('d-flip-flop-74hct74', '5'),
        byHand: 5,
      },
      {
        id: 'd-ls74-clear',
        question:
          'On a 74LS74, the CLR input (Pin 1) is held low. This forces Q low, so Q̄ (Pin 6) goes high. What current flows in a 1 kΩ load on Q̄?',
        explain:
          'CLR is active-low: pulling it low clears Q, so Q̄ is high. The 74LS output acts like 100 Ω in series with 5 V: 5 V ÷ 1100 Ω is about 4.5 mA.',
        board: {
          supply: battery(5),
          parts: [
            part('ff', 'd-flip-flop-74ls74', { '14': '+', '7': '-', '1': '-', '6': 'y' }),
            ...load(1000),
          ],
        },
        target: through('resistor', 1000),
        byHand: 5 / 1100,
      },
      {
        id: 'jk-hct112-clear',
        question:
          'On a 74HCT112, the CLR input (Pin 15) is held low. This forces Q low, so Q̄ (Pin 6) goes high. What voltage is at Q̄, with a 10 kΩ load?',
        explain: 'CLR is active-low. It clears Q, so Q̄ is high: about 5 V.',
        board: {
          supply: battery(5),
          parts: [
            part('ff', 'jk-flip-flop-74hct112', { '16': '+', '8': '-', '15': '-', '6': 'y' }),
            ...load(10000),
          ],
        },
        target: at('jk-flip-flop-74hct112', '6'),
        byHand: 5,
      },
      {
        id: 'jk-ls112-preset',
        question:
          'On a 74LS112, the PRE input (Pin 4) is held low. This forces Q (Pin 5) high. What current flows in a 1 kΩ load on Q?',
        explain:
          'PRE is active-low: it sets Q high. The 74LS output acts like 100 Ω in series with 5 V, so the current is about 5 V ÷ 1100 Ω, 4.5 mA.',
        board: {
          supply: battery(5),
          parts: [
            part('ff', 'jk-flip-flop-74ls112', { '16': '+', '8': '-', '4': '-', '5': 'y' }),
            ...load(1000),
          ],
        },
        target: through('resistor', 1000),
        byHand: 5 / 1100,
      },
    ],
  },
  {
    id: 'optocoupler-currents',
    type: 'predict-output',
    topic,
    title: 'Optocoupler transfer',
    summary: 'The current on an optocoupler’s output side depends on its current transfer ratio.',
    questions: [
      {
        id: 'tlp521-load',
        question:
          'A TLP521 gets 5 V through a 2.2 kΩ resistor on its input LED (about 1.8 V across the LED). Its output drives a 220 Ω load from 5 V. About what current flows in the load?',
        explain:
          'The input current is about (5 − 1.8) V ÷ 2200 Ω, 1.45 mA. A TLP521 passes on about as much as it gets, so the load carries about 1.4 mA.',
        board: optoBoard('tlp521-optocoupler', false, 2200, 220),
        target: through('resistor', 220),
        byHand: 0.0014,
      },
      {
        id: 'ltv817-load',
        question:
          'An LTV817 gets 5 V through a 2.2 kΩ resistor on its input LED (about 1.8 V across the LED). Its output drives a 220 Ω load from 5 V. About what current flows in the load?',
        explain:
          'The input current is about (5 − 1.8) V ÷ 2200 Ω, 1.45 mA. The LTV817 passes on about as much as it gets, so the load carries about 1.4 mA.',
        board: optoBoard('ltv817-optocoupler', false, 2200, 220),
        target: through('resistor', 220),
        byHand: 0.0014,
      },
      {
        id: '4n25-load',
        question:
          'A 4N25 gets 5 V through a 2.2 kΩ resistor on its input LED (about 1.8 V across the LED). Its current transfer ratio is only about 20%. Its output drives a 220 Ω load from 5 V. About what current flows in the load?',
        explain:
          'The input current is about (5 − 1.8) V ÷ 2200 Ω, 1.45 mA. A 4N25 passes on only about a fifth of it, so the load carries about 0.2 mA.',
        board: optoBoard('4n25-optocoupler', true, 2200, 220),
        target: through('resistor', 220),
        byHand: 0.0002,
      },
      {
        id: '4n35-load',
        question:
          'A 4N35 gets 5 V through a 2.2 kΩ resistor on its input LED (about 1.8 V across the LED). Its current transfer ratio is about 100%. Its output drives a 220 Ω load from 5 V. About what current flows in the load?',
        explain:
          'The input current is about (5 − 1.8) V ÷ 2200 Ω, 1.45 mA. A 4N35 passes on about all of it, so the load carries about 1.4 mA: several times as much as a 4N25.',
        board: optoBoard('4n35-optocoupler', true, 2200, 220),
        target: through('resistor', 220),
        byHand: 0.0014,
      },
    ],
  },
  {
    id: 'logic-chip-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Logic chip faults',
    summary: 'Counters, flip-flops, buffers and optocouplers each have one mistake. Find it.',
    questions: [
      {
        id: 'counter-clear-high',
        question: 'The clock flashes, but the counter’s LEDs never change. Which wire is wrong?',
        hint: 'A counter’s clear input must stay low to count.',
        explain:
          'The extra wire holds the counter’s clear input high. A counter held in clear can’t count: its outputs stay low.',
        board: counterBoard(),
        fault: {
          type: 'extraWire',
          from: '+',
          to: { part: 'counter', pin: '2' },
          colour: '#d62828',
        },
      },
      {
        id: 'counter-unpowered',
        question: 'The clock flashes, but the counter’s LEDs stay dark. Which wire is wrong?',
        hint: 'Pin 14 is the chip’s + supply.',
        explain: 'The wire to Pin 14 is one column away, so the counter has no power.',
        board: counterBoard(),
        fault: { type: 'unplug', wire: { part: 'counter', pin: '14' } },
      },
      {
        id: 'flip-flop-no-feedback',
        question:
          'The flip-flop should flash its LED at half the clock speed. The LED stays dark. Which wire is the problem?',
        hint: 'The Q̄ output feeds back to the D input.',
        explain:
          'The wire from D (Pin 2) is out of its row. With nothing on D, the flip-flop does not toggle.',
        board: toggleBoard(),
        fault: { type: 'unplug', wire: { part: 'ff', pin: '2' } },
      },
      {
        id: 'flip-flop-ground-wrong',
        question:
          'The yellow clock flashes, but the flip-flop’s LED stays dark. Which wire is wrong?',
        hint: 'Pin 7 is the chip’s − supply.',
        explain:
          'The wire from Pin 7 goes to the + rail. Both supply Pins are at +, so the flip-flop has no power.',
        board: toggleBoard(),
        fault: { type: 'otherRail', wire: { part: 'ff', pin: '7' } },
      },
      {
        id: 'schmitt-nand-disabled',
        question:
          'This Schmitt NAND flasher should flash its LED. The LED stays dark. Which part is set wrong?',
        hint: 'The switch enables the gate.',
        explain:
          'The enable switch is off. With one input low, the NAND output stays high, so the clock does not run.',
        board: gatedFlasher(true),
        fault: { type: 'setting', part: 'switch-enable', setting: 'on', value: false },
      },
      {
        id: 'buffer-unpowered',
        question: 'The sensor reads bright, but the buffer’s LED stays dark. Which wire is wrong?',
        hint: 'Pin 1 is this chip’s + supply.',
        explain: 'The wire to Pin 1 is one column away, so the buffer has no power.',
        board: bufferBoard('hex-buffer-cd4050'),
        fault: { type: 'unplug', wire: { part: 'buffer', pin: '1' } },
      },
      {
        id: 'buffer-led-backwards',
        question: 'A 74HC4050 buffer’s output is high, but its LED stays dark. What is wrong?',
        hint: 'Check which way the LED faces.',
        explain: 'The LED is the wrong way round, so no current passes.',
        board: bufferBoard('hex-buffer-74hc4050'),
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'opto-input-open',
        question:
          'The switch is on, but the optocoupler’s LED stays dark. Which wire is the problem?',
        hint: 'The chip’s inner LED needs a way back to −.',
        explain:
          'The wire from the chip’s cathode (Pin 2) to − is out of its row. The inner LED has no return path, so it never lights and nothing crosses the gap.',
        board: optoSwitch('tlp521-optocoupler', false),
        fault: { type: 'unplug', wire: { part: 'opto', pin: '2' } },
      },
      {
        id: 'opto-weak-input',
        question:
          'The switch is on, but this 4N35’s output LED is almost dark. Which part has the wrong value?',
        hint: 'Read the input resistor’s value.',
        explain:
          'The input resistor is 1 MΩ, so only a few µA flow in the chip’s inner LED. Almost no light crosses the gap.',
        board: optoSwitch('4n35-optocoupler', true),
        fault: { type: 'setting', part: 'input-resistor', setting: 'resistance', value: 1000000 },
      },
    ],
  },
];
