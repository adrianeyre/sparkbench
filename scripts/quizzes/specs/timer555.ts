/** Quizzes: 555 timer. */
import type { BoardSpec, QuizSpec } from '../types';
import {
  astable555,
  button,
  cap,
  ceramic,
  led,
  ledWithResistor,
  npn,
  part,
  pot,
  res,
} from '../../templates/specs/parts';
import { across, at, battery, through } from './helpers';

const topic = '555-timer';

/** A 555 with its trigger held low, so its output stays high. */
const held = (supply: number, load: BoardSpec['parts']): BoardSpec => ({
  supply: battery(supply),
  parts: [
    part('timer', 'timer-555', { '1': '-', '2': '-', '3': 'out', '4': '+', '8': '+' }),
    ...load,
  ],
});

/** A 555 held in reset, so its output and discharge pins stay low. */
const reset = (load: BoardSpec['parts']): BoardSpec => ({
  parts: [
    part('timer', 'timer-555', { '1': '-', '2': '-', '3': 'out', '4': '-', '8': '+', '7': 'dis' }),
    ...load,
  ],
});

/** A 555 flasher: about 7 flashes a second. */
const flasher: BoardSpec = {
  parts: [
    ...astable555('timer', 'out', 1000, 10000, 10e-6),
    ...ledWithResistor('led', 'out', '-', 'red'),
  ],
};

/** A 555 beeper: a passive buzzer on its output, at about 690 Hz. */
const beeper: BoardSpec = {
  parts: [
    ...astable555('timer', 'out', 1000, 10000, 100e-9),
    res('buzzer-resistor', 'out', 'buzz', 100),
    part('buzzer', 'passive-buzzer', { positive: 'buzz', negative: '-' }),
  ],
};

/** One 555 output flashes two LEDs in turn. */
const alternating: BoardSpec = {
  parts: [
    ...astable555('timer', 'out', 1000, 33000, 1e-6),
    ...ledWithResistor('red', 'out', '-', 'red'),
    res('blue-resistor', '+', 'blue-a', 470),
    led('blue', 'blue-a', 'out', 'blue'),
  ],
};

/** A 556: two timers in one chip, each flashing its own LED. */
const dual: BoardSpec = {
  parts: [
    part('timers', 'dual-timer-556', {
      '14': '+',
      '7': '-',
      '4': '+',
      '10': '+',
      '1': 'dis1',
      '2': 'thr1',
      '6': 'thr1',
      '5': 'out1',
      '13': 'dis2',
      '12': 'thr2',
      '8': 'thr2',
      '9': 'out2',
    }),
    res('a-r1', '+', 'dis1', 1000),
    res('a-r2', 'dis1', 'thr1', 22000),
    cap('a-cap', 'thr1', '-', 2.2e-6),
    res('b-r1', '+', 'dis2', 1000),
    res('b-r2', 'dis2', 'thr2', 47000),
    cap('b-cap', 'thr2', '-', 2.2e-6),
    ...ledWithResistor('fast', 'out1', '-', 'green'),
    ...ledWithResistor('slow', 'out2', '-', 'red'),
  ],
};

export const TIMER_555: QuizSpec[] = [
  {
    id: 'find-555-parts',
    type: 'find-the-part',
    topic,
    title: '555 flasher parts',
    summary: 'A 555 timer and the parts that set its speed. Find each one.',
    board: {
      parts: [
        part('timer', 'timer-555', {
          '1': '-',
          '2': 'thr',
          '3': 'out',
          '4': '+',
          '5': 'ctl',
          '6': 'thr',
          '7': 'dis',
          '8': '+',
        }),
        pot('pot', '+', 'dis', 'top'),
        res('resistor', 'dis', 'thr', 10000),
        cap('capacitor', 'thr', '-', 10e-6),
        ceramic('ceramic', 'ctl', '-', 10e-9),
        led('led', 'out', 'lk', 'green'),
        res('led-resistor', 'lk', '-', 470),
        part('buzzer', 'passive-buzzer', { positive: 'out', negative: '-' }),
      ],
    },
    ask: ['timer', 'ceramic', 'pot', 'capacitor', 'buzzer', 'led'],
  },
  {
    id: 'find-timer-helpers',
    type: 'find-the-part',
    topic,
    title: 'Two timers in one',
    summary: 'A 556 holds two 555 timers. Find it and the parts around it.',
    board: {
      parts: [
        part('chip', 'dual-timer-556', {
          '14': '+',
          '7': '-',
          '4': '+',
          '10': '+',
          '5': 'out',
          '6': 'go',
          '9': 'beep',
        }),
        button('button', '+', 'go'),
        part(
          'tantalum',
          'tantalum-capacitor',
          { positive: 'go', negative: '-' },
          { capacitance: 10e-6 },
        ),
        pot('trimmer', '+', 'go', '-', 100000, 'trimmer-potentiometer'),
        part('buzzer', 'active-buzzer', { positive: 'beep', negative: '-' }),
        led('led', 'out', '-', 'blue'),
      ],
    },
    ask: ['button', 'chip', 'buzzer', 'tantalum', 'trimmer'],
  },
  {
    id: '555-output-high',
    type: 'predict-output',
    topic,
    title: '555 output high',
    summary: 'When a 555’s output is high, it sits just below the supply. Predict what it drives.',
    questions: [
      {
        id: 'control-nine',
        question:
          'Inside a 555, three equal resistors split the supply. On 9 V, what is the voltage at pin 5 (control), two thirds of the way up?',
        explain:
          'Pin 5 is two thirds of the supply: 2 ÷ 3 × 9 V = 6 V. The capacitor charges up to this level before the output goes low.',
        board: held(9, ledWithResistor('led', 'out', '-', 'red', 470)),
        target: at('timer-555', '5'),
        byHand: 6,
      },
      {
        id: 'control-five',
        question: 'The same 555 now runs on 5 V. What is the voltage at pin 5?',
        explain: 'Two thirds of 5 V is about 3.3 V.',
        board: held(5, ledWithResistor('led', 'out', '-', 'green', 220)),
        target: at('timer-555', '5'),
        byHand: 3.33,
      },
      {
        id: 'high-led',
        question:
          'A 555 on 9 V has its output held high, at about 8.8 V. It lights a red LED through 470 Ω. What current flows?',
        explain: 'The resistor gets about 8.8 − 1.8 = 7 V. So 7 V ÷ 470 Ω is about 15 mA.',
        board: held(9, ledWithResistor('led', 'out', '-', 'red', 470)),
        target: through('led'),
        byHand: 7 / 470,
      },
      {
        id: 'high-five-volts',
        question:
          'A 555 on 5 V has its output high, at about 4.8 V. It lights a green LED through 220 Ω. What current flows?',
        explain: 'The resistor gets about 4.8 − 2 = 2.8 V. So 2.8 V ÷ 220 Ω is about 13 mA.',
        board: held(5, ledWithResistor('led', 'out', '-', 'green', 220)),
        target: through('led'),
        byHand: 2.8 / 220,
      },
      {
        id: 'high-twelve-volts',
        question:
          'A 555 on 12 V has its output high. A 1 kΩ load joins the output to −. What current flows?',
        explain:
          'The high output sits just below 12 V, about 11.9 V. So 11.9 V ÷ 1000 Ω is about 12 mA.',
        board: held(12, [res('load', 'out', '-', 1000)]),
        target: through('resistor'),
        byHand: 0.0119,
      },
    ],
  },
  {
    id: '555-output-low',
    type: 'predict-output',
    topic,
    title: '555 in reset',
    summary: 'Pull pin 4 low and the 555 stops, with its output low. Predict the currents.',
    questions: [
      {
        id: 'sink-led',
        question:
          'A 555’s reset pin is held low, so its output is low. A red LED and 470 Ω hang from +9 V to the output. What current flows?',
        explain:
          'A low output acts like a switch to −. The resistor gets about 9 − 1.8 = 7.2 V, so 7.2 V ÷ 470 Ω is about 15 mA.',
        board: reset([res('led-resistor', '+', 'la', 470), led('led', 'la', 'out')]),
        target: through('led'),
        byHand: 7.2 / 470,
      },
      {
        id: 'sink-resistor-voltage',
        question: 'In that circuit, what is the voltage across the 470 Ω resistor?',
        explain:
          'The LED takes about 1.8 V and the low output almost none, so the resistor gets about 7.2 V.',
        board: reset([res('led-resistor', '+', 'la', 470), led('led', 'la', 'out')]),
        target: across('resistor', 470),
        byHand: 7.2,
      },
      {
        id: 'discharge-pin',
        question:
          'In reset, pin 7 (discharge) is also joined to −. A green LED and 1 kΩ hang from +9 V to pin 7. What current flows?',
        explain: 'The resistor gets about 9 − 2 = 7 V, so 7 V ÷ 1000 Ω is about 7 mA.',
        board: reset([res('dis-resistor', '+', 'da', 1000), led('led', 'da', 'dis', 'green')]),
        target: through('led'),
        byHand: 0.007,
      },
      {
        id: 'drive-a-transistor',
        question:
          'A 555 on 9 V has its output held high, at about 8.8 V. It feeds a transistor’s base through 10 kΩ. What current flows into the base?',
        explain:
          'The base takes about 0.7 V. The resistor gets 8.8 − 0.7 = 8.1 V, so 8.1 V ÷ 10 000 Ω is about 0.81 mA.',
        board: held(9, [
          res('base-resistor', 'out', 'base', 10000),
          npn('transistor', 'collector', 'base'),
          ...ledWithResistor('led', '+', 'collector', 'red', 470),
        ]),
        target: through('resistor', 10000),
        byHand: 0.00081,
      },
    ],
  },
  {
    id: 'flasher-faults',
    type: 'spot-the-fault',
    topic,
    title: '555 flasher faults',
    summary: 'A 555 should flash an LED. Find the mistake that keeps it dark.',
    questions: [
      {
        id: 'reset-to-minus',
        question: 'The LED never flashes. Which wire goes to the wrong rail?',
        hint: 'Pin 4 (reset) must be held high for the 555 to run.',
        explain:
          'The wire from pin 4 goes to the − rail. A low reset stops the 555, and its output stays low.',
        board: flasher,
        fault: { type: 'otherRail', wire: { part: 'timer', pin: '4' } },
      },
      {
        id: 'no-power',
        question: 'The LED never flashes. Which wire is in the wrong place?',
        hint: 'Pin 8 is the chip’s supply. Follow its wire.',
        explain: 'The wire to pin 8 is one column away, so the 555 has no power.',
        board: flasher,
        fault: { type: 'unplug', wire: { part: 'timer', pin: '8' } },
      },
      {
        id: 'flasher-led-backwards',
        question: 'The 555 runs, but the LED never lights. What is wrong?',
        hint: 'Check which way the LED faces.',
        explain: 'The LED is the wrong way round, so it blocks the current from the output.',
        board: flasher,
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'flasher-led-loose',
        question: 'The LED never lights. Which part is in the wrong place?',
        hint: 'Check that the LED’s resistor joins the output.',
        explain:
          'One leg of the LED resistor is in a row of its own, so it is not joined to the output.',
        board: flasher,
        fault: { type: 'loosePin', part: 'led-resistor', pin: '1' },
      },
      {
        id: 'ground-to-plus',
        question: 'The LED never flashes. Which wire goes to the wrong rail?',
        hint: 'Pin 1 of the 555 must go to −.',
        explain:
          'The wire from pin 1 goes to the + rail. Both supply pins are at +, so the chip has no power.',
        board: flasher,
        fault: { type: 'otherRail', wire: { part: 'timer', pin: '1' } },
      },
    ],
  },
  {
    id: 'beeper-faults',
    type: 'spot-the-fault',
    topic,
    title: '555 beeper faults',
    summary: 'A 555 should play a note on a buzzer. Find what keeps it quiet.',
    questions: [
      {
        id: 'beeper-reset',
        question: 'The buzzer stays quiet. Which wire goes to the wrong rail?',
        hint: 'Pin 4 must be high for the 555 to run.',
        explain: 'Pin 4 is wired to −, which holds the 555 in reset. Its output stays low.',
        board: beeper,
        fault: { type: 'otherRail', wire: { part: 'timer', pin: '4' } },
      },
      {
        id: 'buzzer-unplugged',
        question: 'The buzzer stays quiet. Which wire is in the wrong place?',
        hint: 'Follow the buzzer back to the − rail.',
        explain:
          'The buzzer’s wire is one column away from its leg, so no current flows through it.',
        board: beeper,
        fault: { type: 'unplug', wire: { part: 'buzzer', pin: 'negative' } },
      },
      {
        id: 'buzzer-resistor-huge',
        question: 'The buzzer is far too quiet to hear. Which part has the wrong value?',
        hint: 'Read the value of the resistor before the buzzer.',
        explain: 'The resistor is 100 kΩ, not 100 Ω. Far too little current reaches the buzzer.',
        board: beeper,
        fault: { type: 'setting', part: 'buzzer-resistor', setting: 'resistance', value: 100000 },
      },
      {
        id: 'beeper-short',
        question: 'The buzzer stays quiet and the battery gets hot. Which wire is the problem?',
        hint: 'Look for a wire from + to −.',
        explain:
          'This wire joins + straight to −. It is a short circuit, so nothing else gets power.',
        board: beeper,
        fault: { type: 'extraWire', from: '+', to: '-' },
      },
    ],
  },
  {
    id: 'alternating-flasher-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Two-LED flasher faults',
    summary: 'One 555 output lights red when high and blue when low. Find what spoils it.',
    questions: [
      {
        id: 'blue-backwards',
        question: 'Red flashes, but blue never lights. What is wrong?',
        hint: 'Blue should light when the output is low. Which way must it face?',
        explain:
          'The blue LED is the wrong way round. It should point into the output, so current flows when the output is low.',
        board: alternating,
        fault: { type: 'reverse', part: 'blue' },
      },
      {
        id: 'red-backwards',
        question: 'Blue flashes, but red never lights. What is wrong?',
        hint: 'Red should light when the output is high.',
        explain:
          'The red LED is the wrong way round, so it blocks the current from the high output.',
        board: alternating,
        fault: { type: 'reverse', part: 'red' },
      },
      {
        id: 'blue-feed-unplugged',
        question: 'Red flashes, but blue never lights. Which wire is in the wrong place?',
        hint: 'Blue gets its current from the + rail.',
        explain:
          'The wire from the + rail to the blue LED’s resistor is one column away, so blue has no supply.',
        board: alternating,
        fault: { type: 'unplug', wire: { part: 'blue-resistor', pin: '1' } },
      },
      {
        id: 'red-to-plus',
        question: 'Blue flashes, but red never lights. Which wire goes to the wrong rail?',
        hint: 'Follow the red LED to a rail.',
        explain:
          'The red LED’s wire goes to the + rail, so it can never have + on one side and − on the other.',
        board: alternating,
        fault: { type: 'otherRail', wire: { part: 'red', pin: 'cathode' } },
      },
    ],
  },
  {
    id: 'dual-timer-faults',
    type: 'spot-the-fault',
    topic,
    title: '556 faults',
    summary: 'A 556 flashes two LEDs at two speeds. Find the mistake in each circuit.',
    questions: [
      {
        id: 'dual-no-power',
        question: 'Neither LED flashes. Which wire is in the wrong place?',
        hint: 'Pin 14 is the 556’s supply.',
        explain: 'The wire to pin 14 is one column away, so neither timer has power.',
        board: dual,
        fault: { type: 'unplug', wire: { part: 'timers', pin: '14' } },
      },
      {
        id: 'second-reset',
        question:
          'The green LED flashes, but the red one never does. Which wire goes to the wrong rail?',
        hint: 'Each timer has its own reset pin: 4 and 10.',
        explain:
          'Pin 10 is wired to −, so the second timer is held in reset. The first timer still runs.',
        board: dual,
        fault: { type: 'otherRail', wire: { part: 'timers', pin: '10' } },
      },
      {
        id: 'fast-backwards',
        question: 'The red LED flashes, but the green one never lights. What is wrong?',
        hint: 'Check which way the green LED faces.',
        explain: 'The green LED is the wrong way round, so it blocks the current.',
        board: dual,
        fault: { type: 'reverse', part: 'fast' },
      },
      {
        id: 'slow-big-resistor',
        question: 'The red LED is far too dim to see. Which part has the wrong value?',
        hint: 'Read the value of the red LED’s resistor.',
        explain: 'Its resistor is 470 kΩ, not 470 Ω, so almost no current flows.',
        board: dual,
        fault: { type: 'setting', part: 'slow-resistor', setting: 'resistance', value: 470000 },
      },
    ],
  },
];
