/** Quizzes: Resistors. */
import type { QuizSpec } from '../types';
import { led, ledWithResistor, part, pot, res } from '../../templates/specs/parts';
import { across, at, battery, ledLoop, through } from './helpers';

const topic = 'resistors';

export const RESISTORS: QuizSpec[] = [
  {
    id: 'colour-bands-quick-three',
    type: 'colour-bands',
    topic,
    title: 'Colour bands: quick three',
    summary: 'Just three resistors to read. A fast warm-up for the colour code.',
    questionCount: 3,
  },
  {
    id: 'colour-bands-five',
    type: 'colour-bands',
    topic,
    title: 'Colour bands: five to read',
    summary: 'Read the value of five resistors from their coloured bands.',
    questionCount: 5,
  },
  {
    id: 'colour-bands-fifteen',
    type: 'colour-bands',
    topic,
    title: 'Colour bands: fifteen',
    summary: 'Fifteen resistors, from tiny to huge. Watch the third band closely.',
    questionCount: 15,
  },
  {
    id: 'colour-bands-exam',
    type: 'colour-bands',
    topic,
    title: 'Colour bands exam',
    summary: 'Twenty resistors, like a real test. Try it in exam mode with the timer on.',
    questionCount: 20,
  },
  {
    id: 'colour-bands-marathon',
    type: 'colour-bands',
    topic,
    title: 'Colour bands marathon',
    summary: 'Thirty resistors in a row. Can you keep going without a slip?',
    questionCount: 30,
  },
  {
    id: 'find-the-resistor-family',
    type: 'find-the-part',
    topic,
    title: 'The resistor family',
    summary: 'Fixed, turnable and sliding resistors, and a fuse. Find each one.',
    board: {
      parts: [
        part('fuse', 'fuse', { '1': '+', '2': 'safe' }, { rating: 0.5 }),
        pot('knob', 'safe', 'k', '-', 10000),
        res('resistor', 'k', 'a', 220),
        led('led', 'a', '-'),
        pot('slider', 'safe', 's', '-', 10000, 'slide-potentiometer'),
        pot('trimmer', 'safe', 't', '-', 10000, 'trimmer-potentiometer'),
      ],
    },
    ask: ['resistor', 'trimmer', 'knob', 'fuse', 'slider', 'led'],
  },
  {
    id: 'voltage-divider-drill',
    type: 'predict-output',
    topic,
    title: 'Voltage divider drill',
    summary: 'Two or three resistors share the battery voltage. Work out each share.',
    questions: [
      {
        id: 'ten-over-twenty',
        question:
          'A 10 kΩ resistor sits above a 20 kΩ resistor across a 9 V battery. What is the voltage at the point between them?',
        explain:
          'The 20 kΩ is two thirds of the 30 kΩ total, so it gets two thirds of 9 V. The middle point is at about 6 V.',
        board: {
          supply: battery(9),
          parts: [res('top', '+', 'middle', 10000), res('bottom', 'middle', '-', 20000)],
        },
        target: at('resistor', '1', 20000),
        byHand: 6,
      },
      {
        id: 'small-at-the-bottom',
        question:
          'A 3.3 kΩ resistor sits above a 1 kΩ resistor across a 12 V battery. What is the voltage at the point between them?',
        explain: 'The total is 4.3 kΩ. The bottom 1 kΩ gets 1 ÷ 4.3 of 12 V, which is about 2.8 V.',
        board: {
          supply: battery(12),
          parts: [res('top', '+', 'middle', 3300), res('bottom', 'middle', '-', 1000)],
        },
        target: at('resistor', '1', 1000),
        byHand: 2.8,
      },
      {
        id: 'five-volt-split',
        question:
          'A 1 kΩ resistor sits above a 1.5 kΩ resistor across a 5 V battery. What is the voltage across the 1.5 kΩ resistor?',
        explain: 'The total is 2.5 kΩ. The 1.5 kΩ is 1.5 ÷ 2.5 of it, so it gets 0.6 × 5 V = 3 V.',
        board: {
          supply: battery(5),
          parts: [res('top', '+', 'middle', 1000), res('bottom', 'middle', '-', 1500)],
        },
        target: across('resistor', 1500),
        byHand: 3,
      },
      {
        id: 'six-volt-split',
        question:
          'A 2.2 kΩ resistor sits above a 3.3 kΩ resistor across a 6 V battery. What is the voltage across the 2.2 kΩ resistor?',
        explain:
          'The total is 5.5 kΩ. The 2.2 kΩ is 2.2 ÷ 5.5 = 0.4 of it, so it gets 0.4 × 6 V = 2.4 V.',
        board: {
          supply: battery(6),
          parts: [res('top', '+', 'middle', 2200), res('bottom', 'middle', '-', 3300)],
        },
        target: across('resistor', 2200),
        byHand: 2.4,
      },
      {
        id: 'three-in-a-row',
        question:
          'A 1 kΩ, a 2 kΩ and a 6 kΩ resistor are in series across a 9 V battery. What is the voltage across the 2 kΩ resistor?',
        explain: 'The total is 9 kΩ, so 1 mA flows. The 2 kΩ resistor gets 1 mA × 2000 Ω = 2 V.',
        board: {
          supply: battery(9),
          parts: [res('r1', '+', 'a', 1000), res('r2', 'a', 'b', 2000), res('r3', 'b', '-', 6000)],
        },
        target: across('resistor', 2000),
        byHand: 2,
      },
    ],
  },
  {
    id: 'series-and-parallel-resistors',
    type: 'predict-output',
    topic,
    title: 'Series and parallel',
    summary: 'Resistors in a row add up. Side by side, each one gets the full voltage.',
    questions: [
      {
        id: 'side-by-side',
        question:
          'A 1 kΩ and a 2.2 kΩ resistor are side by side (in parallel) across a 9 V battery. What current flows through the 2.2 kΩ resistor?',
        explain:
          'In parallel, each resistor gets the full 9 V. So the 2.2 kΩ carries 9 V ÷ 2200 Ω, about 4.1 mA.',
        board: {
          supply: battery(9),
          parts: [res('r1', '+', '-', 1000), res('r2', '+', '-', 2200)],
        },
        target: through('resistor', 2200),
        byHand: 9 / 2200,
      },
      {
        id: 'three-in-series',
        question:
          'A 470 Ω, a 1 kΩ and a 330 Ω resistor are in series across a 9 V battery. What current flows through the 470 Ω resistor?',
        explain:
          'In series the resistances add: 470 + 1000 + 330 = 1800 Ω. The same current flows through all three: 9 V ÷ 1800 Ω = 5 mA.',
        board: {
          supply: battery(9),
          parts: [res('r1', '+', 'a', 470), res('r2', 'a', 'b', 1000), res('r3', 'b', '-', 330)],
        },
        target: through('resistor', 470),
        byHand: 0.005,
      },
      {
        id: 'pair-then-one',
        question:
          'Two 2 kΩ resistors in parallel are in series with a 1 kΩ resistor, across a 9 V battery. What is the voltage across the 1 kΩ resistor?',
        explain:
          'Two equal resistors in parallel make half the value: 1 kΩ. So the 1 kΩ resistor and the pair share the 9 V equally: 4.5 V each.',
        board: {
          supply: battery(9),
          parts: [res('r1', '+', 'a', 1000), res('r2', 'a', '-', 2000), res('r3', 'a', '-', 2000)],
        },
        target: across('resistor', 1000),
        byHand: 4.5,
      },
      {
        id: 'pair-current',
        question:
          'A 1 kΩ resistor is in series with two 2.2 kΩ resistors in parallel, across a 9 V battery. What current flows through the 1 kΩ resistor?',
        explain:
          'The parallel pair is half of 2.2 kΩ: 1.1 kΩ. The total is 1 + 1.1 = 2.1 kΩ, so 9 V ÷ 2100 Ω is about 4.3 mA.',
        board: {
          supply: battery(9),
          parts: [res('r1', '+', 'a', 1000), res('r2', 'a', '-', 2200), res('r3', 'a', '-', 2200)],
        },
        target: through('resistor', 1000),
        byHand: 9 / 2100,
      },
      {
        id: 'parallel-big-one',
        question:
          'A 1 kΩ and a 4.7 kΩ resistor are in parallel across a 9 V battery. What current flows through the 4.7 kΩ resistor?',
        explain:
          'It gets the full 9 V, whatever the other resistor does. 9 V ÷ 4700 Ω is about 1.9 mA.',
        board: {
          supply: battery(9),
          parts: [res('r1', '+', '-', 1000), res('r2', '+', '-', 4700)],
        },
        target: through('resistor', 4700),
        byHand: 9 / 4700,
      },
    ],
  },
  {
    id: 'resistor-mix-ups',
    type: 'spot-the-fault',
    topic,
    title: 'Resistor mix-ups',
    summary: 'A wrong value, a leg in the wrong place, a wire that skips past. Find each mistake.',
    questions: [
      {
        id: 'hundred-k',
        question: 'The LED stays dark. Which part has the wrong value?',
        hint: 'Select the resistor and read its value. Is it far too big?',
        explain:
          'The resistor is 100 kΩ. Only about 0.07 mA can flow, too little to see. A 470 Ω resistor lets about 15 mA through.',
        board: ledLoop(9, 470),
        fault: { type: 'setting', part: 'resistor', setting: 'resistance', value: 100000 },
      },
      {
        id: 'resistor-same-row',
        question: 'The LED flashes brightly and burns out. Which part is in the wrong place?',
        hint: 'Holes in one row of five are joined. Where are the resistor legs?',
        explain:
          'Both resistor legs are in the same row, so the board joins its two ends. Current skips the resistor and nothing limits it.',
        board: ledLoop(9, 470),
        fault: { type: 'sameStrip', part: 'resistor', pin: '2', to: '1' },
      },
      {
        id: 'one-of-two',
        question: 'Two LEDs should light, but one stays dark. Which part is wrong?',
        hint: 'Each LED has its own resistor. Compare their values.',
        explain:
          'One resistor is 220 kΩ, which lets almost no current through its LED. The other LED has its own path, so it still lights.',
        board: {
          parts: [
            ...ledWithResistor('red', '+', '-', 'red', 470),
            ...ledWithResistor('green', '+', '-', 'green', 470),
          ],
        },
        fault: {
          type: 'setting',
          part: 'green-resistor',
          setting: 'resistance',
          value: 220000,
        },
      },
      {
        id: 'skip-the-chain',
        question: 'Three resistors protect the LED, but it burns out. Which wire is wrong?',
        hint: 'Is there a wire that lets the current skip past the resistors?',
        explain:
          'This wire joins the + rail straight to the LED. The current skips all three resistors, so it is far too big.',
        board: {
          parts: [
            res('r1', '+', 'a', 470),
            res('r2', 'a', 'b', 470),
            res('r3', 'b', 'c', 470),
            led('led', 'c', '-'),
          ],
        },
        fault: { type: 'extraWire', from: '+', to: { part: 'led', pin: 'anode' } },
      },
      {
        id: 'chain-unplugged',
        question: 'The LED stays dark. Which wire is in the wrong place?',
        hint: 'Follow the path from the + rail. Is every wire in the same row as the leg it joins?',
        explain:
          'The red wire is one column away from the resistor leg. The holes are not joined, so the loop is broken.',
        board: {
          parts: [res('r1', '+', 'a', 220), res('r2', 'a', 'b', 220), led('led', 'b', '-')],
        },
        fault: { type: 'unplug', wire: { part: 'r1', pin: '1' } },
      },
      {
        id: 'big-knob',
        question: 'The knob should dim the LED, but the LED stays dark. Which part is wrong?',
        hint: 'Select the knob and read its value.',
        explain:
          'The knob is a 100 kΩ potentiometer. Even half way round it is far too big for any light. A 1 kΩ knob suits this LED.',
        board: {
          parts: [
            pot('knob', '+', 'w', 'end', 1000),
            res('resistor', 'w', 'a', 470),
            led('led', 'a', '-'),
          ],
        },
        fault: { type: 'setting', part: 'knob', setting: 'resistance', value: 100000 },
      },
    ],
  },
];
