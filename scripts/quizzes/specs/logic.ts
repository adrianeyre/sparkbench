/** Quizzes: Logic and digital. */
import type { BoardSpec, QuizSpec } from '../types';
import {
  button,
  CD40_GATE_PINS,
  hex,
  ledWithResistor,
  NOR_GATE_PINS,
  part,
  quadGate,
  res,
  toggle,
} from '../../templates/specs/parts';
import { at, battery, through } from './helpers';

const topic = 'logic-and-digital';

/** A switch from + and a 10 kΩ pull-down for each input (off reads low). */
const inputs = (...on: boolean[]) =>
  on.flatMap((value, i) => {
    const name = 'ab'[i]!;
    return [toggle(`switch-${name}`, '+', name, value), res(`pull-down-${name}`, name, '-', 10000)];
  });

/** A two-input gate with its output on `y`. */
const gate = (def: string, layout?: readonly (readonly [string, string, string])[]) =>
  layout
    ? quadGate('chip', def, [['a', 'b', 'y']], layout)
    : quadGate('chip', def, [['a', 'b', 'y']]);

/** A two-input gate, its switches, and an output load. */
const gateBoard = (
  def: string,
  on: [boolean, boolean],
  load: BoardSpec['parts'],
  supply = 5,
  layout?: readonly (readonly [string, string, string])[],
): BoardSpec => ({
  supply: battery(supply),
  parts: [gate(def, layout), ...inputs(...on), ...load],
});

/** An inverter with its switch and an output load. */
const inverterBoard = (
  def: string,
  on: boolean,
  load: BoardSpec['parts'],
  supply = 5,
): BoardSpec => ({
  supply: battery(supply),
  parts: [hex('chip', def, [['a', 'y']]), ...inputs(on), ...load],
});

const lightLoad = [res('load', 'y', '-', 10000)];
const ledLoad = (colour = 'red', resistance = 330) =>
  ledWithResistor('led', 'y', '-', colour, resistance);

/** Gate output pin for each layout: pin 3 on most chips, pin 1 on the 74HC02, pin 2 on inverters. */
const PIN = { quad: '3', nor: '1', hex: '2' } as const;

export const LOGIC: QuizSpec[] = [
  {
    id: 'find-gate-chips',
    type: 'find-the-part',
    topic,
    title: 'Gate chips',
    summary: 'AND, OR and NOT gates live in small chips. Find each one by its label.',
    board: {
      supply: battery(5),
      parts: [
        quadGate('and', 'and-gate', [['a', 'b', 'x']]),
        quadGate('or', 'or-gate', [['x', 'b', 'y']]),
        hex('not', 'not-gate', [['y', 'z']]),
        toggle('switch', '+', 'a'),
        button('button', '+', 'b'),
        ...ledWithResistor('led', 'z', '-', 'green', 330),
      ],
    },
    ask: ['or', 'switch', 'not', 'led', 'and', 'button'],
  },
  {
    id: 'find-counting-and-memory',
    type: 'find-the-part',
    topic,
    title: 'Counting and memory chips',
    summary: 'Flip-flops remember and counters count. Find each chip and its helpers.',
    board: {
      supply: battery(5),
      parts: [
        part('d-flip-flop', 'd-flip-flop', { '14': '+', '7': '-', '3': 'clk', '5': 'q' }),
        part('jk', 'jk-flip-flop', { '16': '+', '8': '-', '1': 'clk' }),
        part('counter', 'counter-74hc393', { '14': '+', '7': '-', '1': 'clk' }),
        part('schmitt', 'schmitt-inverter', { '14': '+', '7': '-', '1': 'press', '2': 'clk' }),
        button('button', '+', 'press'),
        ...ledWithResistor('led', 'q', '-', 'red', 330),
      ],
    },
    ask: ['counter', 'button', 'jk', 'schmitt', 'd-flip-flop'],
  },
  {
    id: 'gate-outputs-high',
    type: 'predict-output',
    topic,
    title: 'Truth tables on 5 V',
    summary: 'Work out whether each gate’s output is high. A high output sits at about 5 V.',
    questions: [
      {
        id: 'nand-both-low',
        question: 'A NAND gate on 5 V has both inputs low (0). What is the voltage at its output?',
        explain:
          'NAND is “not AND”. The output is only low when both inputs are high. Here both are low, so the output is high: about 5 V.',
        board: gateBoard('nand-gate', [false, false], lightLoad),
        target: at('nand-gate', PIN.quad),
        byHand: 5,
      },
      {
        id: 'nor-both-low',
        question: 'A NOR gate on 5 V has both inputs low. What is the voltage at its output?',
        explain:
          'NOR is “not OR”. Its output is high only when no input is high. Both are low, so the output is about 5 V.',
        board: gateBoard('nor-gate', [false, false], lightLoad, 5, NOR_GATE_PINS),
        target: at('nor-gate', PIN.nor),
        byHand: 5,
      },
      {
        id: 'not-low',
        question: 'A NOT gate on 5 V has its input low. What is the voltage at its output?',
        explain: 'A NOT gate flips its input. Low in gives high out: about 5 V.',
        board: inverterBoard('not-gate', false, lightLoad),
        target: at('not-gate', PIN.hex),
        byHand: 5,
      },
      {
        id: 'and-both-high',
        question:
          'An AND gate on 5 V has both switches on, so both inputs are high. What is its output voltage?',
        explain:
          'AND gives high only when both inputs are high. They are, so the output is about 5 V.',
        board: gateBoard('and-gate', [true, true], lightLoad),
        target: at('and-gate', PIN.quad),
        byHand: 5,
      },
      {
        id: 'or-one-high',
        question: 'An OR gate on 5 V has one input high and one low. What is its output voltage?',
        explain: 'OR gives high when either input is high. One is, so the output is about 5 V.',
        board: gateBoard('or-gate', [true, false], lightLoad),
        target: at('or-gate', PIN.quad),
        byHand: 5,
      },
      {
        id: 'xor-one-high',
        question: 'An XOR gate on 5 V has one input high and one low. What is its output voltage?',
        explain:
          'XOR (“exclusive OR”) is high when the inputs are different. They are, so the output is about 5 V.',
        board: gateBoard('xor-gate', [false, true], lightLoad),
        target: at('xor-gate', PIN.quad),
        byHand: 5,
      },
    ],
  },
  {
    id: 'gates-light-leds',
    type: 'predict-output',
    topic,
    title: 'Gates light LEDs',
    summary: 'A high gate output can light an LED. Its voltage sags a little, to about 4.6 V.',
    questions: [
      {
        id: 'nand-red',
        question:
          'A NAND gate has both inputs low. Its output lights a red LED through 330 Ω. Under this load the output is about 4.6 V. What current flows?',
        explain:
          'Both inputs are low, so the output is high. The resistor gets about 4.6 − 1.8 = 2.8 V, so 2.8 V ÷ 330 Ω is about 8.5 mA.',
        board: gateBoard('nand-gate', [false, false], ledLoad()),
        target: through('led'),
        byHand: 2.8 / 330,
      },
      {
        id: 'and-green',
        question:
          'An AND gate has both inputs high. Its output lights a green LED through 330 Ω. What current flows?',
        explain:
          'Both inputs are high, so the output is high, about 4.6 V. The resistor gets about 4.6 − 2 = 2.6 V: about 7.9 mA.',
        board: gateBoard('and-gate', [true, true], ledLoad('green')),
        target: through('led'),
        byHand: 2.6 / 330,
      },
      {
        id: 'not-yellow',
        question:
          'A NOT gate has its input low. Its output lights a yellow LED through 470 Ω. What current flows?',
        explain:
          'Low in gives high out, about 4.7 V with this smaller current. The resistor gets about 4.7 − 2 = 2.7 V: about 5.7 mA.',
        board: inverterBoard('not-gate', false, ledLoad('yellow', 470)),
        target: through('led'),
        byHand: 2.7 / 470,
      },
      {
        id: 'or-red',
        question:
          'An OR gate has one input high. Its output lights a red LED through 330 Ω. What current flows?',
        explain:
          'One input is high, so the output is high, about 4.6 V. (4.6 − 1.8) V ÷ 330 Ω is about 8.5 mA.',
        board: gateBoard('or-gate', [false, true], ledLoad()),
        target: through('led'),
        byHand: 2.8 / 330,
      },
      {
        id: 'xor-red',
        question:
          'An XOR gate has its two inputs different. Its output lights a red LED through 1 kΩ. What current flows?',
        explain:
          'The inputs differ, so the output is high. With only a few mA it stays near 4.8 V. (4.8 − 1.8) V ÷ 1000 Ω is about 3 mA.',
        board: gateBoard('xor-gate', [true, false], ledLoad('red', 1000)),
        target: through('led'),
        byHand: 0.003,
      },
    ],
  },
  {
    id: 'cmos-gates-on-nine-volts',
    type: 'predict-output',
    topic,
    title: '4000-series gates on 9 V',
    summary: 'CD4000 chips run from 9 V, so a high output sits at about 9 V.',
    questions: [
      {
        id: 'cd4011-nand',
        question: 'A CD4011 NAND gate on 9 V has both inputs low. What is its output voltage?',
        explain: 'Not both inputs are high, so the NAND output is high: about 9 V.',
        board: gateBoard('cd4011-nand', [false, false], lightLoad, 9, CD40_GATE_PINS),
        target: at('cd4011-nand', PIN.quad),
        byHand: 9,
      },
      {
        id: 'cd4001-nor',
        question: 'A CD4001 NOR gate on 9 V has both inputs low. What is its output voltage?',
        explain: 'No input is high, so the NOR output is high: about 9 V.',
        board: gateBoard('cd4001-nor', [false, false], lightLoad, 9, CD40_GATE_PINS),
        target: at('cd4001-nor', PIN.quad),
        byHand: 9,
      },
      {
        id: 'cd4081-and',
        question: 'A CD4081 AND gate on 9 V has both inputs high. What is its output voltage?',
        explain: 'Both inputs are high, so the AND output is high: about 9 V.',
        board: gateBoard('cd4081-and', [true, true], lightLoad, 9, CD40_GATE_PINS),
        target: at('cd4081-and', PIN.quad),
        byHand: 9,
      },
      {
        id: 'cd4071-or',
        question: 'A CD4071 OR gate on 9 V has input A high and B low. What is its output voltage?',
        explain: 'One input is high, so the OR output is high: about 9 V.',
        board: gateBoard('cd4071-or', [true, false], lightLoad, 9, CD40_GATE_PINS),
        target: at('cd4071-or', PIN.quad),
        byHand: 9,
      },
      {
        id: 'cd4069-not',
        question:
          'A CD4069 NOT gate on 9 V has its input low. What current flows through a 4.7 kΩ load on its output?',
        explain:
          'Low in gives high out, about 9 V. So the load carries 9 V ÷ 4700 Ω, about 1.9 mA.',
        board: inverterBoard('cd4069-not', false, [res('load', 'y', '-', 4700)], 9),
        target: through('resistor', 4700),
        byHand: 9 / 4700,
      },
    ],
  },
  {
    id: 'and-gate-faults',
    type: 'spot-the-fault',
    topic,
    title: 'AND gate faults',
    summary: 'Both switches are on, so the AND gate should light its LED. Find what stops it.',
    questions: [
      {
        id: 'switch-b-off',
        question: 'The LED should light, but it stays dark. Which part is set wrong?',
        hint: 'An AND gate needs both inputs high. Select each switch.',
        explain: 'Switch B is off, so input B is low. An AND gate needs both inputs high.',
        board: gateBoard('and-gate', [true, true], ledLoad('green')),
        fault: { type: 'setting', part: 'switch-b', setting: 'on', value: false },
      },
      {
        id: 'and-unpowered',
        question: 'Both switches are on, but the LED stays dark. Which wire is in the wrong place?',
        hint: 'Pin 14 is the chip’s + supply.',
        explain:
          'The wire to pin 14 is one column away. With no power, the gate cannot make a high output.',
        board: gateBoard('and-gate', [true, true], ledLoad('green')),
        fault: { type: 'unplug', wire: { part: 'chip', pin: '14' } },
      },
      {
        id: 'and-input-loose',
        question: 'Both switches are on, but the LED stays dark. Which part is in the wrong place?',
        hint: 'Follow each switch to the chip’s input.',
        explain:
          'One leg of switch A is in a row of its own. It never reaches the input, so input A stays low.',
        board: gateBoard('and-gate', [true, true], ledLoad('green')),
        fault: { type: 'loosePin', part: 'switch-a', pin: '2' },
      },
      {
        id: 'and-led-backwards',
        question: 'The output is high, but the LED stays dark. What is wrong?',
        hint: 'Check which way the LED faces.',
        explain: 'The LED is the wrong way round, so it blocks the current from the output.',
        board: gateBoard('and-gate', [true, true], ledLoad('green')),
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'and-ground-to-plus',
        question: 'The LED stays dark. Which wire goes to the wrong rail?',
        hint: 'Pin 7 is the chip’s − supply.',
        explain:
          'The wire from pin 7 goes to the + rail. Both supply pins are at +, so the chip has no power.',
        board: gateBoard('and-gate', [true, true], ledLoad('green')),
        fault: { type: 'otherRail', wire: { part: 'chip', pin: '7' } },
      },
    ],
  },
  {
    id: 'nor-gate-faults',
    type: 'spot-the-fault',
    topic,
    title: 'NOR gate faults',
    summary: 'Both inputs are low, so the NOR gate should light its LED. Find the mistake.',
    questions: [
      {
        id: 'nor-switch-on',
        question: 'The LED should light, but it stays dark. Which part is set wrong?',
        hint: 'A NOR gate goes low if any input is high.',
        explain: 'Switch A is on, so input A is high. Any high input makes a NOR output low.',
        board: gateBoard('nor-gate', [false, false], ledLoad(), 5, NOR_GATE_PINS),
        fault: { type: 'setting', part: 'switch-a', setting: 'on', value: true },
      },
      {
        id: 'nor-input-to-plus',
        question: 'The LED stays dark. Which wire is the problem?',
        hint: 'Is there a wire that holds an input high?',
        explain: 'This wire joins input B to the + rail. A high input makes the NOR output low.',
        board: gateBoard('nor-gate', [false, false], ledLoad(), 5, NOR_GATE_PINS),
        fault: {
          type: 'extraWire',
          from: '+',
          to: { part: 'pull-down-b', pin: '1' },
          colour: '#d62828',
        },
      },
      {
        id: 'nor-led-loose',
        question: 'The LED stays dark. Which part is in the wrong place?',
        hint: 'Check the legs of the LED’s resistor.',
        explain:
          'One leg of the LED’s resistor is in a row of its own, so it is not joined to the output.',
        board: gateBoard('nor-gate', [false, false], ledLoad(), 5, NOR_GATE_PINS),
        fault: { type: 'loosePin', part: 'led-resistor', pin: '1' },
      },
      {
        id: 'nor-led-to-plus',
        question: 'The LED stays dark. Which wire goes to the wrong rail?',
        hint: 'Follow the LED’s short leg to a rail.',
        explain:
          'The LED’s wire goes to the + rail. A high output and + on the other side means no current.',
        board: gateBoard('nor-gate', [false, false], ledLoad(), 5, NOR_GATE_PINS),
        fault: { type: 'otherRail', wire: { part: 'led', pin: 'cathode' } },
      },
    ],
  },
  {
    id: 'inverter-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Inverter faults',
    summary: 'A NOT gate flips low to high and lights an LED. Find what spoils each one.',
    questions: [
      {
        id: 'not-switch-on',
        question: 'The LED should light, but it stays dark. Which part is set wrong?',
        hint: 'A NOT gate flips its input.',
        explain:
          'The switch is on, so the input is high. A NOT gate turns high into low, and the LED goes dark.',
        board: inverterBoard('not-gate', false, ledLoad('blue', 100)),
        fault: { type: 'setting', part: 'switch-a', setting: 'on', value: true },
      },
      {
        id: 'not-unpowered',
        question: 'The LED stays dark. Which wire is in the wrong place?',
        hint: 'Follow pin 14 to the + rail.',
        explain: 'The wire to pin 14 is one column away, so the chip has no power.',
        board: inverterBoard('not-gate', false, ledLoad('blue', 100)),
        fault: { type: 'unplug', wire: { part: 'chip', pin: '14' } },
      },
      {
        id: 'schmitt-led-backwards',
        question: 'A Schmitt inverter’s output is high, but the LED stays dark. What is wrong?',
        hint: 'Which way does the LED face?',
        explain: 'The LED is the wrong way round, so it blocks the current.',
        board: inverterBoard('schmitt-inverter', false, ledLoad('green', 220)),
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'cmos-not-big-resistor',
        question:
          'A CD4069 on 9 V should light its LED, but it is far too dim. Which part has the wrong value?',
        hint: 'Read the LED resistor’s value.',
        explain:
          'The resistor is 1 MΩ, so almost no current flows. About 1 kΩ suits a 9 V CMOS output.',
        board: inverterBoard('cd4069-not', false, ledLoad('red', 1000), 9),
        fault: { type: 'setting', part: 'led-resistor', setting: 'resistance', value: 1000000 },
      },
      {
        id: 'cmos-not-input-high',
        question:
          'A CD4069 on 9 V should light its LED, but it stays dark. Which wire is the problem?',
        hint: 'Is there a wire that holds the input high?',
        explain:
          'This wire joins the input to the + rail. High in gives low out, so the LED stays dark.',
        board: inverterBoard('cd4069-not', false, ledLoad('red', 1000), 9),
        fault: {
          type: 'extraWire',
          from: '+',
          to: { part: 'pull-down-a', pin: '1' },
          colour: '#d62828',
        },
      },
    ],
  },
  {
    id: 'cmos-gate-faults',
    type: 'spot-the-fault',
    topic,
    title: '4000-series faults',
    summary: 'CD4000 chips on 9 V, each with one mistake. Find it.',
    questions: [
      {
        id: 'cd4071-both-off',
        question:
          'A CD4071 OR gate should light its LED, but it stays dark. Which part is set wrong?',
        hint: 'An OR gate needs at least one input high.',
        explain:
          'Switch A is off, and switch B was already off. With no high input, the OR output is low.',
        board: gateBoard('cd4071-or', [true, false], ledLoad('yellow', 1000), 9, CD40_GATE_PINS),
        fault: { type: 'setting', part: 'switch-a', setting: 'on', value: false },
      },
      {
        id: 'cd4070-same',
        question:
          'A CD4070 XOR gate should light its LED, but it stays dark. Which part is set wrong?',
        hint: 'XOR is high only when the inputs are different.',
        explain:
          'Switch B is on as well as A. Both inputs are high, the same, so the XOR output is low.',
        board: gateBoard('cd4070-xor', [true, false], ledLoad('green', 1000), 9, CD40_GATE_PINS),
        fault: { type: 'setting', part: 'switch-b', setting: 'on', value: true },
      },
      {
        id: 'cd4011-both-high',
        question:
          'A CD4011 NAND gate should light its LED, but it stays dark. Which wire is the problem?',
        hint: 'A NAND output goes low only when both inputs are high.',
        explain:
          'Switch A is on, and this extra wire holds input B high too. Both inputs are high, so the NAND output is low.',
        board: gateBoard('cd4011-nand', [true, false], ledLoad('red', 1000), 9, CD40_GATE_PINS),
        fault: {
          type: 'extraWire',
          from: '+',
          to: { part: 'pull-down-b', pin: '1' },
          colour: '#d62828',
        },
      },
      {
        id: 'cd4081-unpowered',
        question:
          'A CD4081 AND gate has both inputs high, but the LED stays dark. Which wire is wrong?',
        hint: 'Pin 14 is the chip’s supply.',
        explain: 'The wire to pin 14 is one column away, so the chip has no power.',
        board: gateBoard('cd4081-and', [true, true], ledLoad('blue', 1000), 9, CD40_GATE_PINS),
        fault: { type: 'unplug', wire: { part: 'chip', pin: '14' } },
      },
    ],
  },
];
