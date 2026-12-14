/** Quizzes: Op-amps and comparators. */
import type { BoardSpec, QuizSpec } from '../types';
import { led, ledWithResistor, part, pot, res } from '../../templates/specs/parts';
import { across, at, through } from './helpers';

const topic = 'op-amps-and-comparators';

/** An LM358 follower or amplifier: `input` is set by a divider, gain by two resistors. */
const lm358 = (
  top: number,
  bottom: number,
  gain: 1 | 2 | 3,
  load: BoardSpec['parts'],
): BoardSpec => ({
  parts: [
    res('input-top', '+', 'in', top),
    res('input-bottom', 'in', '-', bottom),
    ...(gain === 1
      ? [part('chip', 'dual-op-amp', { '8': '+', '4': '-', '3': 'in', '2': 'out', '1': 'out' })]
      : [
          part('chip', 'dual-op-amp', { '8': '+', '4': '-', '3': 'in', '2': 'fb', '1': 'out' }),
          res('feedback', 'out', 'fb', gain === 2 ? 10000 : 22000),
          res('ground-leg', 'fb', '-', gain === 2 ? 10000 : 11000),
        ]),
    ...load,
  ],
});

/** An LM393: the LED lights when + is below −. Both inputs come from dividers. */
const comparator = (plusBottom = 4700, def = 'comparator', ledResistor = 1000): BoardSpec => ({
  parts: [
    res('minus-top', '+', 'minus', 10000),
    res('minus-bottom', 'minus', '-', 10000),
    res('plus-top', '+', 'plus', 10000),
    res('plus-bottom', 'plus', '-', plusBottom),
    def === 'comparator'
      ? part('chip', 'comparator', { vcc: '+', gnd: '-', in1p: 'plus', in1m: 'minus', out1: 'out' })
      : part('chip', 'quad-comparator', {
          '3': '+',
          '12': '-',
          '5': 'plus',
          '4': 'minus',
          '2': 'out',
        }),
    res('led-resistor', '+', 'la', ledResistor),
    led('led', 'la', 'out', 'yellow'),
  ],
});

/** An LM339 bar graph with the knob turned high, so all four LEDs light. */
const barGraph: BoardSpec = {
  parts: [
    part('chip', 'quad-comparator', {
      '3': '+',
      '12': '-',
      '4': 'level',
      '6': 'level',
      '8': 'level',
      '10': 'level',
      '5': 'ref1',
      '7': 'ref2',
      '9': 'ref3',
      '11': 'ref4',
      '2': 'o1',
      '1': 'o2',
      '14': 'o3',
      '13': 'o4',
    }),
    part(
      'knob',
      'potentiometer',
      { '1': '-', wiper: 'level', '2': '+' },
      { resistance: 10000, wiper: 0.9 },
    ),
    res('ladder5', '+', 'ref4', 10000),
    res('ladder4', 'ref4', 'ref3', 10000),
    res('ladder3', 'ref3', 'ref2', 10000),
    res('ladder2', 'ref2', 'ref1', 10000),
    res('ladder1', 'ref1', '-', 10000),
    res('r1', '+', 'a1', 1000),
    led('led1', 'a1', 'o1', 'green'),
    res('r2', '+', 'a2', 1000),
    led('led2', 'a2', 'o2', 'green'),
    res('r3', '+', 'a3', 1000),
    led('led3', 'a3', 'o3', 'yellow'),
    res('r4', '+', 'a4', 1000),
    led('led4', 'a4', 'o4', 'red'),
  ],
};

/** An LM358 doubling 2 V to light a green LED. */
const doubler = lm358(7000, 2000, 2, ledWithResistor('led', 'out', '-', 'green', 470));

export const OP_AMPS: QuizSpec[] = [
  {
    id: 'find-op-amp-chips',
    type: 'find-the-part',
    topic,
    title: 'Op-amp chips',
    summary: 'Op-amps and comparators come in small black chips. Find each one.',
    board: {
      parts: [
        part('741', 'op-amp', { vpos: '+', vneg: '-', inp: 'light', inm: 'a', out: 'a' }),
        part('lm358', 'dual-op-amp', { '8': '+', '4': '-', '3': 'knob', '2': 'b', '1': 'b' }),
        part('lm393', 'comparator', {
          vcc: '+',
          gnd: '-',
          in1p: 'knob',
          in1m: 'light',
          out1: 'out',
        }),
        res('top', '+', 'light', 10000),
        part('ldr', 'ldr', { '1': 'light', '2': '-' }),
        pot('pot', '+', 'knob', '-'),
      ],
    },
    ask: ['lm393', 'pot', '741', 'ldr', 'lm358'],
  },
  {
    id: 'find-quad-chips',
    type: 'find-the-part',
    topic,
    title: 'Four in one',
    summary: 'Some chips hold four op-amps or four comparators. Find them and their helpers.',
    board: {
      parts: [
        part('lm324', 'quad-op-amp', { '4': '+', '11': '-', '3': 'sense', '2': 'buf', '1': 'buf' }),
        part('lm339', 'quad-comparator', {
          '3': '+',
          '12': '-',
          '5': 'buf',
          '4': 'ref',
          '2': 'out',
        }),
        part('thermistor', 'thermistor', { '1': '+', '2': 'sense' }),
        res('bottom', 'sense', '-', 10000),
        pot('trimmer', '+', 'ref', '-', 10000, 'trimmer-potentiometer'),
        res('led-resistor', '+', 'la', 1000),
        led('led', 'la', 'out', 'red'),
      ],
    },
    ask: ['lm339', 'thermistor', 'lm324', 'trimmer', 'led'],
  },
  {
    id: 'followers-and-gain',
    type: 'predict-output',
    topic,
    title: 'Followers and gain',
    summary: 'An op-amp copies or multiplies its input voltage. Predict its output.',
    questions: [
      {
        id: 'follower',
        question:
          'Two 10 kΩ resistors set 4.5 V on an LM358 wired as a follower, on a 9 V supply. What is the voltage at its output (pin 1)?',
        explain:
          'A follower copies its + input to its output. The + input is at 4.5 V, so the output is about 4.5 V.',
        board: lm358(10000, 10000, 1, [res('load', 'out', '-', 22000)]),
        target: at('dual-op-amp', '1'),
        byHand: 4.5,
      },
      {
        id: 'follower-led',
        question:
          'The follower’s 4.5 V output drives a red LED through 470 Ω. What current flows through the LED?',
        explain:
          'The output holds 4.5 V. The resistor gets 4.5 − 1.8 = 2.7 V, so 2.7 V ÷ 470 Ω is about 5.7 mA.',
        board: lm358(10000, 10000, 1, ledWithResistor('led', 'out', '-', 'red', 470)),
        target: through('led'),
        byHand: 2.7 / 470,
      },
      {
        id: 'gain-of-two',
        question:
          'An LM358 has a gain of 2: two 10 kΩ resistors set it. Its input is 2 V. What is its output voltage?',
        explain: 'The output is gain × input: 2 × 2 V = 4 V.',
        board: lm358(7000, 2000, 2, [res('load', 'out', '-', 22000)]),
        target: at('dual-op-amp', '1'),
        byHand: 4,
      },
      {
        id: 'gain-of-three',
        question:
          'An LM358 has a gain of 3. Its input comes from 4.7 kΩ over 1 kΩ on 9 V, about 1.58 V. What is its output voltage?',
        explain: 'The output is 3 × 1.58 V, about 4.7 V.',
        board: lm358(4700, 1000, 3, [res('load', 'out', '-', 22000)]),
        target: at('dual-op-amp', '1'),
        byHand: 4.74,
      },
      {
        id: 'too-much-gain',
        question:
          'The same gain-of-3 LM358 now gets 4.5 V at its input, on a 9 V supply. What is its output voltage?',
        explain:
          '3 × 4.5 V would be 13.5 V, but an output cannot go above its supply. An LM358 output tops out about 1.5 V below the supply: about 7.5 V.',
        board: lm358(10000, 10000, 3, [res('load', 'out', '-', 22000)]),
        target: at('dual-op-amp', '1'),
        byHand: 7.5,
      },
    ],
  },
  {
    id: 'comparator-outputs',
    type: 'predict-output',
    topic,
    title: 'Comparator outputs',
    summary: 'A comparator checks which input is higher. Predict its inputs and its LED.',
    questions: [
      {
        id: 'plus-input',
        question:
          'The comparator’s + input comes from 10 kΩ above 4.7 kΩ, on 9 V. What is the voltage at the + input?',
        explain: 'The 4.7 kΩ gets 4.7 ÷ 14.7 of 9 V, which is about 2.9 V.',
        board: comparator(),
        target: at('comparator', 'in1p'),
        byHand: 2.9,
      },
      {
        id: 'minus-input',
        question:
          'Its − input comes from two 10 kΩ resistors on 9 V. What is the voltage at the − input?',
        explain: 'Two equal resistors split 9 V in half: 4.5 V.',
        board: comparator(),
        target: at('comparator', 'in1m'),
        byHand: 4.5,
      },
      {
        id: 'led-on',
        question:
          'The + input (2.9 V) is below the − input (4.5 V), so the output pulls low. A yellow LED and 1 kΩ hang from +9 V to the output. What current flows through the LED?',
        explain:
          'A low output acts like a switch to −. The resistor gets about 9 − 1.8 = 7.2 V, so 7.2 V ÷ 1000 Ω is about 7.2 mA.',
        board: comparator(),
        target: through('led'),
        byHand: 0.0072,
      },
      {
        id: 'lm339-led',
        question:
          'An LM339 is set up the same way, with its LED on 470 Ω. Its output pulls low. What current flows through the LED?',
        explain: 'The resistor gets about 7.2 V. 7.2 V ÷ 470 Ω is about 15 mA.',
        board: comparator(4700, 'quad-comparator', 470),
        target: through('led'),
        byHand: 7.2 / 470,
      },
      {
        id: 'lm339-resistor',
        question:
          'With the LM339’s output low, what is the voltage across the LED’s 470 Ω resistor?',
        explain:
          'The LED takes about 1.8 V of the 9 V, and the low output takes almost none. The resistor gets about 7.2 V.',
        board: comparator(4700, 'quad-comparator', 470),
        target: across('resistor', 470),
        byHand: 7.2,
      },
    ],
  },
  {
    id: 'more-op-amp-sums',
    type: 'predict-output',
    topic,
    title: 'More op-amp sums',
    summary: 'The 741 and the LM324 follow the same rules. Predict their outputs.',
    questions: [
      {
        id: 'follower-741',
        question:
          'A 741 op-amp is wired as a follower. Two 10 kΩ resistors set its + input on a 9 V supply. What current flows through a 1 kΩ load on its output?',
        explain: 'The output copies the 4.5 V input. The load carries 4.5 V ÷ 1000 Ω = 4.5 mA.',
        board: {
          parts: [
            res('top', '+', 'in', 10000),
            res('bottom', 'in', '-', 10000),
            part('chip', 'op-amp', { vpos: '+', vneg: '-', inp: 'in', inm: 'out', out: 'out' }),
            res('load', 'out', '-', 1000),
          ],
        },
        target: through('resistor', 1000),
        byHand: 0.0045,
      },
      {
        id: 'follower-lm324',
        question:
          'One op-amp in an LM324 is a follower. Its input comes from 10 kΩ above 20 kΩ on 9 V. What is the voltage across its 10 kΩ load?',
        explain:
          'The input is two thirds of 9 V: 6 V. The follower copies it, so the load gets 6 V.',
        board: {
          parts: [
            res('top', '+', 'in', 10000),
            res('bottom', 'in', '-', 20000),
            part('chip', 'quad-op-amp', { '4': '+', '11': '-', '3': 'in', '2': 'out', '1': 'out' }),
            res('load', 'out', '-', 4700),
          ],
        },
        target: across('resistor', 4700),
        byHand: 6,
      },
      {
        id: 'lm324-gain',
        question:
          'An LM324 op-amp has a gain of 2 and an input of 1.5 V. What current flows through a 2.2 kΩ load on its output?',
        explain: 'The output is 2 × 1.5 V = 3 V. The load carries 3 V ÷ 2200 Ω, about 1.4 mA.',
        board: {
          parts: [
            res('top', '+', 'in', 5000),
            res('bottom', 'in', '-', 1000),
            part('chip', 'quad-op-amp', { '4': '+', '11': '-', '3': 'in', '2': 'fb', '1': 'out' }),
            res('feedback', 'out', 'fb', 10000),
            res('ground-leg', 'fb', '-', 10000),
            res('load', 'out', '-', 2200),
          ],
        },
        target: through('resistor', 2200),
        byHand: 3 / 2200,
      },
      {
        id: 'doubler-led',
        question:
          'An LM358 doubles a 2 V input. Its output lights a green LED through 470 Ω. What current flows through the LED?',
        explain:
          'The output is 4 V. The LED takes about 2 V, leaving 2 V for the resistor: 2 V ÷ 470 Ω is about 4.3 mA.',
        board: doubler,
        target: through('led'),
        byHand: 2 / 470,
      },
    ],
  },
  {
    id: 'comparator-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Comparator faults',
    summary: 'The comparator should pull its output low and light the LED. Find what stops it.',
    questions: [
      {
        id: 'reference-too-high',
        question: 'The LED stays dark. Which resistor has the wrong value?',
        hint: 'The + input must be below the − input. Which resistor sets the + input?',
        explain:
          'The bottom resistor on the + input is 47 kΩ, not 4.7 kΩ. That lifts the + input above the − input, so the output stays off.',
        board: comparator(),
        fault: { type: 'setting', part: 'plus-bottom', setting: 'resistance', value: 47000 },
      },
      {
        id: 'comparator-unpowered',
        question: 'The LED stays dark. Which wire is in the wrong place?',
        hint: 'A chip needs power on its supply pin. Follow it to the + rail.',
        explain:
          'The wire to the chip’s supply pin is one column away. With no power, the comparator cannot pull its output low.',
        board: comparator(),
        fault: { type: 'unplug', wire: { part: 'chip', pin: 'vcc' } },
      },
      {
        id: 'comparator-led-backwards',
        question: 'The output pulls low, but the LED stays dark. What is wrong?',
        hint: 'Which way should the LED face, between + and the output?',
        explain: 'The LED is the wrong way round, so it blocks the current into the output.',
        board: comparator(),
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'comparator-led-loose',
        question: 'The LED stays dark. Which part is in the wrong place?',
        hint: 'Check that the LED resistor’s legs each share a row with something.',
        explain: 'One leg of the LED’s resistor is in a row of its own, so the LED has no supply.',
        board: comparator(),
        fault: { type: 'loosePin', part: 'led-resistor', pin: '1' },
      },
      {
        id: 'minus-input-shorted',
        question: 'The LED stays dark. Which wire is the problem?',
        hint: 'Is there a wire that holds one input at 0 V?',
        explain:
          'This wire joins the − input straight to the − rail. Now the + input is higher, so the output stays off.',
        board: comparator(),
        fault: {
          type: 'extraWire',
          from: { part: 'minus-bottom', pin: '1' },
          to: { part: 'minus-bottom', pin: '2' },
        },
      },
    ],
  },
  {
    id: 'amplifier-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Amplifier faults',
    summary: 'An LM358 doubles 2 V to light an LED. Each circuit has one mistake.',
    questions: [
      {
        id: 'amp-unpowered',
        question: 'The LED stays dark. Which wire is in the wrong place?',
        hint: 'Pin 8 of the chip is its supply. Follow its wire.',
        explain:
          'The wire to pin 8 is one column away, so the chip has no power and its output stays at 0 V.',
        board: doubler,
        fault: { type: 'unplug', wire: { part: 'chip', pin: '8' } },
      },
      {
        id: 'amp-input-shorted',
        question: 'The LED stays dark. Which wire is the problem?',
        hint: 'Is there a wire that holds the input at 0 V?',
        explain:
          'This wire joins the input to the − rail. The input is 0 V, so 2 × 0 V is still 0 V at the output.',
        board: doubler,
        fault: {
          type: 'extraWire',
          from: { part: 'input-bottom', pin: '1' },
          to: { part: 'input-bottom', pin: '2' },
        },
      },
      {
        id: 'amp-led-backwards',
        question: 'The output is 4 V, but the LED stays dark. What is wrong?',
        hint: 'Check which way the LED faces.',
        explain: 'The LED is the wrong way round, so it blocks the current from the output.',
        board: doubler,
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'amp-big-resistor',
        question: 'The LED is far too dim to see. Which part has the wrong value?',
        hint: 'Read the value of the resistor in the LED’s path.',
        explain: 'The LED resistor is 470 kΩ, not 470 Ω. Almost no current can flow.',
        board: doubler,
        fault: { type: 'setting', part: 'led-resistor', setting: 'resistance', value: 470000 },
      },
      {
        id: 'amp-ground-wrong-rail',
        question: 'The LED stays dark. Which wire goes to the wrong rail?',
        hint: 'Pin 4 of the chip must go to −.',
        explain:
          'The wire from pin 4 goes to the + rail. Both supply pins are at +, so the chip has no power.',
        board: doubler,
        fault: { type: 'otherRail', wire: { part: 'chip', pin: '4' } },
      },
    ],
  },
  {
    id: 'bar-graph-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Bar graph faults',
    summary: 'The knob is turned high, so all four LEDs should light. Find what spoils it.',
    questions: [
      {
        id: 'knob-down',
        question: 'All four LEDs should light, but they all stay dark. Which part is set wrong?',
        hint: 'Select the knob and look at how far it is turned.',
        explain:
          'The knob is turned almost to the bottom. Its voltage is below every step of the ladder, so no comparator turns on.',
        board: barGraph,
        fault: { type: 'setting', part: 'knob', setting: 'wiper', value: 0.1 },
      },
      {
        id: 'ladder-wrong',
        question: 'Only the top LED stays dark. Which resistor has the wrong value?',
        hint: 'The ladder of 10 kΩ resistors sets four steps. Is one of them different?',
        explain:
          'The top resistor of the ladder is 1 kΩ, not 10 kΩ. That lifts the top step above the knob, so the red LED stays off.',
        board: barGraph,
        fault: { type: 'setting', part: 'ladder5', setting: 'resistance', value: 1000 },
      },
      {
        id: 'bar-led-backwards',
        question: 'Three LEDs light, but the yellow one stays dark. What is wrong?',
        hint: 'Check which way the yellow LED faces.',
        explain: 'The yellow LED is the wrong way round, so it blocks its current.',
        board: barGraph,
        fault: { type: 'reverse', part: 'led3' },
      },
      {
        id: 'bar-chip-ground',
        question: 'All four LEDs stay dark. Which wire is in the wrong place?',
        hint: 'Pin 12 of the chip must go to −.',
        explain:
          'The wire from pin 12 is one column away from it. The chip has no − supply, so no output can pull low.',
        board: barGraph,
        fault: { type: 'unplug', wire: { part: 'chip', pin: '12' } },
      },
      {
        id: 'bar-resistor-loose',
        question: 'Only the first green LED stays dark. Which part is in the wrong place?',
        hint: 'Each LED has its own resistor from the + rail.',
        explain: 'One leg of that LED’s resistor is in a row of its own, so the LED has no supply.',
        board: barGraph,
        fault: { type: 'loosePin', part: 'r1', pin: '1' },
      },
    ],
  },
];
