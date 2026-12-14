/** Quizzes: Logic chips — counters, decoders, bus chips and chip maths (#275). */
import type { QuizSpec } from '../types';
import { part, res } from '../../templates/specs/parts';
import { clock555, decoder4511 } from '../../templates/specs/logic-chips';
import { across, at, battery } from './helpers';

const topic = 'logic-and-digital';

/** A 16-pin chip with only its power wired. */
const powered16 = (id: string, def: string) => part(id, def, { '16': '+', '8': '-' });

/** BCD 6 (0110) on a 4511's A, B, C and D inputs. */
const SIX = ['-', '+', '+', '-'] as const;

export const LOGIC_CHIPS: QuizSpec[] = [
  {
    id: 'find-cmos-counter-chips',
    type: 'find-the-part',
    topic,
    title: 'Which counter is which?',
    summary:
      'The CD4017 lights one output of ten. The CD4040 counts in binary. The CD4060 has its own clock. The 74HC161 can load a number. Find each one by its label.',
    board: {
      supply: battery(5),
      parts: [
        powered16('cd4017', 'cd4017-counter'),
        powered16('cd4040', 'cd4040-counter'),
        powered16('cd4060', 'cd4060-counter'),
        powered16('hc161', 'counter-74hc161'),
        powered16('cd4026', 'cd4026-counter'),
      ],
    },
    ask: ['cd4040', 'hc161', 'cd4017', 'cd4060', 'cd4026'],
  },
  {
    id: 'find-decoder-and-bus-chips',
    type: 'find-the-part',
    topic,
    title: 'Display decoders and bus chips',
    summary:
      'Some chips turn a number into a digit, and some pass eight wires along at once. Find each one by its label.',
    board: {
      supply: battery(5),
      parts: [
        powered16('cd4511', 'cd4511-decoder'),
        powered16('hc4511', 'decoder-74hc4511'),
        part('hc245', 'transceiver-74hc245', { '20': '+', '10': '-' }),
        part('hc573', 'latch-74hc573', { '20': '+', '10': '-' }),
      ],
    },
    ask: ['hc245', 'cd4511', 'hc573', 'hc4511'],
  },
  {
    id: 'find-maths-chips',
    type: 'find-the-part',
    topic,
    title: 'Chips that choose and do maths',
    summary:
      'An adder adds two numbers and a comparator says which is bigger. A flip-flop remembers one bit. A decoder and a multiplexer pick one line. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        powered16('hc283', 'adder-74hc283'),
        powered16('hc85', 'comparator-74hc85'),
        part('cd4013', 'cd4013-flip-flop', { '14': '+', '7': '-' }),
        powered16('hc138', 'decoder-74hc138'),
        powered16('hc157', 'mux-74hc157'),
      ],
    },
    ask: ['hc85', 'hc157', 'cd4013', 'hc138', 'hc283'],
  },
  {
    id: 'what-makes-each-chip-different',
    type: 'predict-output',
    topic,
    title: 'What makes each chip different?',
    summary:
      'Counters and decoders that look alike can act in different ways. Work out each output on 5 V.',
    questions: [
      {
        id: 'cd4017-reset',
        question:
          'A CD4017 on 5 V has its Reset pin (15) held high. What is the voltage at Q0, pin 3?',
        explain:
          'A CD4017 has ten outputs, and only one is high at a time. Reset sends it back to 0, so Q0 is the high one: about 5 V.',
        board: {
          supply: battery(5),
          parts: [
            part('counter', 'cd4017-counter', {
              '16': '+',
              '8': '-',
              '14': '-',
              '13': '-',
              '15': '+',
              '3': 'q0',
            }),
            res('load', 'q0', '-', 10000),
          ],
        },
        target: at('cd4017-counter', '3'),
        byHand: 5,
      },
      {
        id: 'cd4040-reset',
        question:
          'A CD4040 on 5 V has its Reset pin (11) held high. A 10 kΩ resistor joins + to Q1, pin 9. What is the voltage across the resistor?',
        explain:
          'A CD4040 counts in binary, not one output at a time. Reset makes the count 0, and 0 in binary has every bit low. So Q1 is at 0 V, and the resistor has the whole 5 V across it.',
        board: {
          supply: battery(5),
          parts: [
            part('counter', 'cd4040-counter', {
              '16': '+',
              '8': '-',
              '10': '-',
              '11': '+',
              '9': 'q1',
            }),
            res('pull-up', '+', 'q1', 10000),
          ],
        },
        target: across('resistor', 10000),
        byHand: 5,
      },
      {
        id: 'cd4060-oscillator',
        question:
          'A CD4060 on 5 V has its own clock. Its φI pin (11) and its Reset pin (12) are both low. What is the voltage at φO̅, pin 10?',
        explain:
          'The CD4060’s clock starts with a gate that flips φI. φI is low, so φO̅ is high: about 5 V. A resistor and a capacitor from here back to φI make it swing on its own.',
        board: {
          supply: battery(5),
          parts: [
            part('counter', 'cd4060-counter', {
              '16': '+',
              '8': '-',
              '11': '-',
              '12': '-',
              '10': 'out',
            }),
            res('load', 'out', '-', 10000),
          ],
        },
        target: at('cd4060-counter', '10'),
        byHand: 5,
      },
      {
        id: 'hc161-load',
        question:
          'A 74HC161 on 5 V has a clock on pin 2. Its load pin (9) is held low and its D inputs are all high. What is the voltage at Q3, pin 11?',
        explain:
          'The 74HC161 can load a number. With load low, each clock tick copies the D inputs to the outputs instead of counting. They are all high, so Q3 is about 5 V.',
        board: {
          supply: battery(5),
          parts: [
            ...clock555('clk', 1000, 10e-9),
            part('counter', 'counter-74hc161', {
              '16': '+',
              '8': '-',
              '1': '+',
              '2': 'clk',
              '3': '+',
              '4': '+',
              '5': '+',
              '6': '+',
              '7': '+',
              '9': '-',
              '10': '+',
              '11': 'q3',
            }),
            res('load', 'q3', '-', 10000),
          ],
        },
        target: at('counter-74hc161', '11'),
        byHand: 5,
      },
      {
        id: 'cd4511-six',
        question:
          'A CD4511 on 5 V shows the number 6 on a display. A 10 kΩ resistor joins + to its segment a output, pin 13. What is the voltage across the resistor?',
        explain:
          'The CD4511 draws 6 without the top bar, segment a. That bar is its “tail”. So pin 13 is low, at 0 V, and the resistor has the whole 5 V across it.',
        board: {
          supply: battery(5),
          parts: [...decoder4511('cd4511-decoder', SIX), res('pull-up', '+', 'sa', 10000)],
        },
        target: across('resistor', 10000),
        byHand: 5,
      },
      {
        id: 'hc4511-six',
        question:
          'A 74HC4511 on 5 V shows the number 6. Its segment a output, pin 13, lights an LED through 470 Ω. What is the voltage at pin 13?',
        explain:
          'The 74HC4511 draws 6 with the top bar, so segment a is on. Pin 13 is high. The LED current pulls it down only a little: about 4.7 V.',
        board: { supply: battery(5), parts: decoder4511('decoder-74hc4511', SIX) },
        target: at('decoder-74hc4511', '13'),
        byHand: 4.7,
      },
    ],
  },
];
