/** Quizzes: Transistors. */
import type { BoardSpec, QuizSpec } from '../types';
import { diode, led, npn, part, pnp, res, toggle } from '../../templates/specs/parts';
import { across, at, battery, through } from './helpers';

const topic = 'transistors';

/** A switch drives an NPN transistor through a base resistor; the LED is on its collector. */
const npnSwitch = (def = 'npn-transistor', base = 10000, supply = 9, load = 470): BoardSpec => ({
  supply: battery(supply),
  parts: [
    toggle('switch', '+', 'in', true),
    res('base-resistor', 'in', 'base', base),
    part('transistor', def, { collector: 'collector', base: 'base', emitter: '-' }),
    res('led-resistor', '+', 'la', load),
    led('led', 'la', 'collector'),
  ],
});

/** A switch pulls a PNP transistor's base low; the LED hangs from its collector. */
const pnpSwitch: BoardSpec = {
  parts: [
    toggle('switch', 'in', '-', true),
    res('base-resistor', 'base', 'in', 10000),
    pnp('transistor', 'collector', 'base'),
    res('led-resistor', 'collector', 'la', 470),
    led('led', 'la', '-', 'green'),
  ],
};

/** A transistor with a big base resistor: it amplifies a tiny base current. */
const gain = (def: string, base = 1000000): BoardSpec =>
  def === 'pnp-transistor' || def === 'bc557-transistor'
    ? {
        parts: [
          res('base-resistor', 'base', '-', base),
          part('transistor', def, { collector: 'collector', base: 'base', emitter: '+' }),
          res('led-resistor', 'collector', 'la', 470),
          led('led', 'la', '-'),
        ],
      }
    : {
        parts: [
          res('base-resistor', '+', 'base', base),
          part('transistor', def, { collector: 'collector', base: 'base', emitter: '-' }),
          res('led-resistor', '+', 'la', 470),
          led('led', 'la', 'collector'),
        ],
      };

/** A Darlington switches a motor; a diode catches the motor’s kick. */
const motorDriver: BoardSpec = {
  supply: { def: 'battery-pack-4aa' },
  parts: [
    toggle('switch', '+', 'in', true),
    res('base-resistor', 'in', 'base', 4700),
    part('transistor', 'darlington-npn', { collector: 'motor-low', base: 'base', emitter: '-' }),
    part('motor', 'dc-motor', { positive: '+', negative: 'motor-low' }),
    diode('diode', 'motor-low', '+', 'rectifier-diode-3a'),
  ],
};

/** A switch lights the LED inside an optocoupler, which turns on the LED on the other side. */
const opto: BoardSpec = {
  parts: [
    toggle('switch', '+', 'in', true),
    res('input-resistor', 'in', 'opto-a', 1000),
    part('opto', 'optocoupler', { '1': 'opto-a', '2': '-', '4': 'out', '3': '-' }),
    res('led-resistor', '+', 'la', 1500),
    led('led', 'la', 'out', 'green'),
  ],
};

export const TRANSISTORS: QuizSpec[] = [
  {
    id: 'find-the-transistors',
    type: 'find-the-part',
    topic,
    title: 'Transistor line-up',
    summary: 'Six transistors that look alike. Read their shapes and find each one.',
    board: {
      parts: [
        npn('npn', 'c1', 'b1'),
        res('r1', '+', 'c1', 1000),
        pnp('pnp', 'c2', 'b2'),
        res('r2', 'c2', '-', 1000),
        part('bc547', 'bc547-transistor', { collector: 'c3', base: 'b1', emitter: '-' }),
        res('r3', '+', 'c3', 1000),
        part('bc557', 'bc557-transistor', { collector: 'c4', base: 'b2', emitter: '+' }),
        res('r4', 'c4', '-', 1000),
        part('2n2222', '2n2222-transistor', { collector: 'c5', base: 'b1', emitter: '-' }),
        res('r5', '+', 'c5', 1000),
        part('bd139', 'bd139-transistor', { collector: 'c6', base: 'b1', emitter: '-' }),
        res('r6', '+', 'c6', 1000),
      ],
    },
    ask: ['bc547', 'pnp', 'bd139', 'npn', '2n2222', 'bc557'],
  },
  {
    id: 'find-power-switching-parts',
    type: 'find-the-part',
    topic: 'thyristors-and-power-switching',
    title: 'Power switching parts',
    summary: 'Parts that let a small current switch a big one. Find each of them.',
    board: {
      supply: { def: 'battery-pack-4aa' },
      parts: [
        part('darlington', 'darlington-npn', { collector: 'm', base: 'b', emitter: '-' }),
        part('motor', 'dc-motor', { positive: '+', negative: 'm' }),
        part('pnp-darlington', 'darlington-pnp', { collector: 'p', base: 'pb', emitter: '+' }),
        res('r1', 'p', '-', 1000),
        part('array', 'darlington-array', { '1': 'b', '8': '-', '16': 'x' }),
        res('r2', '+', 'x', 1000),
        part('opto', 'optocoupler', { '1': 'oa', '2': '-', '4': 'b', '3': '-' }),
        res('r3', '+', 'oa', 1000),
        part('driver', 'motor-driver', { '16': '+', '8': '+', '4': '-', '5': '-' }),
      ],
    },
    ask: ['opto', 'darlington', 'driver', 'motor', 'array', 'pnp-darlington'],
  },
  {
    id: 'transistor-switch-sums',
    type: 'predict-output',
    topic,
    title: 'Transistor switch sums',
    summary: 'A small base current turns a transistor fully on. Work out the currents.',
    questions: [
      {
        id: 'led-current',
        question:
          'A switch turns on an NPN transistor through a 10 kΩ base resistor. A red LED and 470 Ω are on the collector, from 9 V. What current flows through the LED?',
        explain:
          'A fully-on transistor takes only about 0.1 V. The resistor gets about 9 − 1.8 − 0.1 = 7.1 V, so 7.1 V ÷ 470 Ω is about 15 mA.',
        board: npnSwitch(),
        target: through('led'),
        byHand: 7.1 / 470,
      },
      {
        id: 'base-current',
        question:
          'In the same circuit, the switch feeds the base through 10 kΩ from 9 V. What current flows into the base?',
        explain:
          'The base sits about 0.7 V above the emitter. The base resistor gets 9 − 0.7 = 8.3 V, so 8.3 V ÷ 10 000 Ω is about 0.83 mA.',
        board: npnSwitch(),
        target: through('resistor', 10000),
        byHand: 0.00083,
      },
      {
        id: 'base-resistor-voltage',
        question: 'What is the voltage across the 10 kΩ base resistor when the transistor is on?',
        explain: 'The base takes about 0.7 V, so the resistor gets 9 − 0.7 = 8.3 V.',
        board: npnSwitch(),
        target: across('resistor', 10000),
        byHand: 8.3,
      },
      {
        id: 'pnp-led',
        question:
          'A switch pulls a PNP transistor’s base down through 10 kΩ. A green LED and 470 Ω hang from its collector, from 9 V. What current flows through the LED?',
        explain:
          'The PNP transistor is fully on and takes about 0.1 V. The resistor gets about 9 − 0.1 − 2 = 6.9 V, so 6.9 V ÷ 470 Ω is about 15 mA.',
        board: pnpSwitch,
        target: through('led'),
        byHand: 6.9 / 470,
      },
      {
        id: 'smaller-base-resistor',
        question:
          'A 2N2222 transistor is turned on through a 4.7 kΩ base resistor from 9 V. What current flows into the base?',
        explain: 'The resistor gets 9 − 0.7 = 8.3 V. So 8.3 V ÷ 4700 Ω is about 1.8 mA.',
        board: npnSwitch('2n2222-transistor', 4700),
        target: through('resistor', 4700),
        byHand: 8.3 / 4700,
      },
      {
        id: 'five-volt-switch',
        question:
          'A BC547 switches a red LED and 220 Ω from a 5 V battery. It is fully on. What current flows through the LED?',
        explain:
          'The transistor takes about 0.1 V. The resistor gets 5 − 1.8 − 0.1 = 3.1 V, so 3.1 V ÷ 220 Ω is about 14 mA.',
        board: npnSwitch('bc547-transistor', 10000, 5, 220),
        target: through('led'),
        byHand: 3.1 / 220,
      },
    ],
  },
  {
    id: 'current-gain',
    type: 'predict-output',
    topic,
    title: 'Current gain',
    summary: 'A transistor multiplies its base current by its gain. Use the gain to predict.',
    questions: [
      {
        id: 'tiny-base-current',
        question:
          'A 1 MΩ resistor feeds an NPN transistor’s base from 9 V. What current flows through the 1 MΩ resistor?',
        explain:
          'The base takes about 0.7 V, so the resistor gets 8.3 V. 8.3 V ÷ 1 000 000 Ω is about 0.0000083 A: 8.3 µA.',
        board: gain('npn-transistor'),
        target: through('resistor', 1000000),
        byHand: 8.3e-6,
      },
      {
        id: 'gain-200',
        question:
          'That NPN transistor has a gain of about 200. With 8.3 µA into its base, what current flows through the LED on its collector?',
        explain:
          'Collector current is gain × base current: 200 × 8.3 µA is about 1.7 mA. That is too little for the transistor to be fully on.',
        board: gain('npn-transistor'),
        target: through('led'),
        tolerance: 0.15,
        byHand: 0.00166,
      },
      {
        id: 'gain-300',
        question:
          'A BC547 has a gain of about 300. A 1 MΩ base resistor from 9 V gives it 8.3 µA. What current flows through its LED?',
        explain: '300 × 8.3 µA is about 2.5 mA.',
        board: gain('bc547-transistor'),
        target: through('led'),
        tolerance: 0.15,
        byHand: 0.0025,
      },
      {
        id: 'half-the-resistor',
        question:
          'The NPN transistor (gain about 200) now has a 470 kΩ base resistor from 9 V. What current flows through its LED?',
        explain:
          'The base current is 8.3 V ÷ 470 000 Ω, about 17.7 µA. Then 200 × 17.7 µA is about 3.5 mA.',
        board: gain('npn-transistor', 470000),
        target: through('led'),
        tolerance: 0.15,
        byHand: 0.0035,
      },
      {
        id: 'pnp-gain',
        question:
          'A PNP transistor has a gain of about 180. A 1 MΩ resistor pulls its base down, giving 8.3 µA. What current flows through its LED?',
        explain: '180 × 8.3 µA is about 1.5 mA. A PNP transistor amplifies just like an NPN one.',
        board: gain('pnp-transistor'),
        target: through('led'),
        tolerance: 0.15,
        byHand: 0.0015,
      },
      {
        id: 'gain-150',
        question:
          'A 2N2222 has a gain of about 150. With a 1 MΩ base resistor from 9 V, what current flows through its LED?',
        explain: 'The base gets about 8.3 µA. Then 150 × 8.3 µA is about 1.25 mA.',
        board: gain('2n2222-transistor'),
        target: through('led'),
        tolerance: 0.15,
        byHand: 0.00125,
      },
    ],
  },
  {
    id: 'transistor-voltages',
    type: 'predict-output',
    topic,
    title: 'Transistor voltages',
    summary: 'The base sits about 0.7 V above the emitter. Use that to find the voltages.',
    questions: [
      {
        id: 'base-voltage',
        question:
          'An NPN transistor is switched on through a 10 kΩ base resistor from 9 V. What is the voltage at its base?',
        explain:
          'The emitter is at 0 V. The base of a silicon transistor that is on sits about 0.7 V above it.',
        board: npnSwitch(),
        target: at('npn-transistor', 'base'),
        byHand: 0.7,
      },
      {
        id: 'follower-emitter',
        question:
          'Two 10 kΩ resistors hold an NPN transistor’s base at about 4.5 V. Its collector is on +9 V and a 1 kΩ resistor is on its emitter. What is the voltage across the 1 kΩ?',
        explain: 'The emitter follows the base, about 0.7 V lower: about 4.5 − 0.7 = 3.8 V.',
        board: {
          parts: [
            res('top', '+', 'base', 10000),
            res('bottom', 'base', '-', 10000),
            npn('transistor', '+', 'base', 'emitter'),
            res('emitter-resistor', 'emitter', '-', 1000),
          ],
        },
        target: across('resistor', 1000),
        byHand: 3.8,
      },
      {
        id: 'follower-current',
        question: 'In that emitter follower, what current flows through the 1 kΩ emitter resistor?',
        explain: 'It has about 3.8 V across it, so 3.8 V ÷ 1000 Ω is about 3.8 mA.',
        board: {
          parts: [
            res('top', '+', 'base', 10000),
            res('bottom', 'base', '-', 10000),
            npn('transistor', '+', 'base', 'emitter'),
            res('emitter-resistor', 'emitter', '-', 1000),
          ],
        },
        target: through('resistor', 1000),
        byHand: 0.0038,
      },
      {
        id: 'collector-voltage',
        question:
          'An NPN transistor (gain about 200) gets 8.3 µA from a 1 MΩ base resistor. 470 Ω and a red LED feed its collector from 9 V. What is the voltage at its collector?',
        explain:
          'The collector current is about 1.7 mA. The 470 Ω drops about 0.8 V and the dim LED about 1.7 V. So the collector is at about 9 − 0.8 − 1.7 = 6.5 V.',
        board: gain('npn-transistor'),
        target: at('npn-transistor', 'collector'),
        byHand: 6.5,
      },
      {
        id: 'pnp-base',
        question:
          'A PNP transistor is switched on, with its emitter on +9 V. What is the voltage at its base?',
        explain:
          'For a PNP transistor, the base sits about 0.7 V below the emitter: 9 − 0.7 = 8.3 V.',
        board: pnpSwitch,
        target: at('pnp-transistor', 'base'),
        byHand: 8.3,
      },
    ],
  },
  {
    id: 'power-transistor-sums',
    type: 'predict-output',
    topic: 'thyristors-and-power-switching',
    title: 'Power transistor sums',
    summary: 'Darlingtons, power transistors and optocouplers. Predict their currents.',
    questions: [
      {
        id: 'bd139-base',
        question:
          'A BD139 power transistor is turned on through a 1 kΩ base resistor from 5 V. What current flows into its base?',
        explain:
          'The base takes about 0.7 V. The resistor gets 4.3 V, so 4.3 V ÷ 1000 Ω is 4.3 mA.',
        board: npnSwitch('bd139-transistor', 1000, 5, 220),
        target: through('resistor', 1000),
        byHand: 0.0043,
      },
      {
        id: 'bd139-led',
        question:
          'The BD139 is fully on. It switches a red LED and 220 Ω from 5 V. What current flows through the LED?',
        explain:
          'The transistor takes about 0.1 V. The resistor gets 5 − 1.8 − 0.1 = 3.1 V, so 3.1 V ÷ 220 Ω is about 14 mA.',
        board: npnSwitch('bd139-transistor', 1000, 5, 220),
        target: through('led'),
        byHand: 3.1 / 220,
      },
      {
        id: 'darlington-base',
        question:
          'A Darlington pair is turned on through a 10 kΩ base resistor from 9 V. What current flows into its base?',
        explain:
          'A Darlington is two transistors in one, so its base takes two lots of 0.7 V: 1.4 V. The resistor gets 7.6 V, so 7.6 V ÷ 10 000 Ω is about 0.76 mA.',
        board: npnSwitch('darlington-npn'),
        target: through('resistor', 10000),
        byHand: 0.00076,
      },
      {
        id: 'darlington-led',
        question:
          'The Darlington is fully on. It switches a red LED and 470 Ω from 9 V. What current flows through the LED?',
        explain:
          'A Darlington cannot turn fully on like a single transistor: it still takes about 0.7 V. The resistor gets 9 − 1.8 − 0.7 = 6.5 V, so about 14 mA flows.',
        board: npnSwitch('darlington-npn'),
        target: through('led'),
        byHand: 6.5 / 470,
      },
      {
        id: 'opto-input',
        question:
          'A switch lights the LED inside an optocoupler through 1 kΩ from 9 V. That LED takes about 1.6 V. What current flows through the 1 kΩ input resistor?',
        explain: 'The resistor gets 9 − 1.6 = 7.4 V, so 7.4 V ÷ 1000 Ω is about 7.4 mA.',
        board: opto,
        target: through('resistor', 1000),
        byHand: 0.0074,
      },
    ],
  },
  {
    id: 'transistor-switch-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Transistor switch faults',
    summary: 'A switch should turn on a transistor and its LED. Find what stops it.',
    questions: [
      {
        id: 'base-resistor-loose',
        question: 'The switch is on, but the LED stays dark. Which part is in the wrong place?',
        hint: 'Follow the path from the switch to the transistor’s middle leg.',
        explain:
          'One leg of the base resistor is in a row of its own. No current reaches the base, so the transistor stays off.',
        board: npnSwitch(),
        fault: { type: 'loosePin', part: 'base-resistor', pin: '2' },
      },
      {
        id: 'huge-base-resistor',
        question: 'The switch is on, but the LED is far too dim to see. Which part is wrong?',
        hint: 'Read the value of the base resistor.',
        explain:
          'The base resistor is 10 MΩ. The base current is tiny, so even with a gain of 200 the LED gets far too little. About 10 kΩ turns it fully on.',
        board: npnSwitch(),
        fault: { type: 'setting', part: 'base-resistor', setting: 'resistance', value: 10000000 },
      },
      {
        id: 'emitter-to-plus',
        question: 'The LED stays dark. Which wire goes to the wrong rail?',
        hint: 'An NPN transistor’s emitter must go to the − rail.',
        explain:
          'The emitter’s wire goes to the + rail. The transistor can never turn on, and the LED has no path to −.',
        board: npnSwitch(),
        fault: { type: 'otherRail', wire: { part: 'transistor', pin: 'emitter' } },
      },
      {
        id: 'collector-led-backwards',
        question: 'The transistor turns on, but the LED stays dark. What is wrong?',
        hint: 'Which way should the LED face, between + and the collector?',
        explain: 'The LED is the wrong way round, so it blocks the collector current.',
        board: npnSwitch(),
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'control-switch-off',
        question: 'Everything is joined up, but the LED stays dark. Which part is wrong?',
        hint: 'What turns the transistor on? Select it.',
        explain:
          'The switch is off, so no current reaches the base. With no base current, the transistor stays off.',
        board: npnSwitch(),
        fault: { type: 'setting', part: 'switch', setting: 'on', value: false },
      },
    ],
  },
  {
    id: 'pnp-and-motor-faults',
    type: 'spot-the-fault',
    topic,
    title: 'PNP and motor faults',
    summary: 'A PNP switch and a Darlington motor driver, each with one mistake.',
    questions: [
      {
        id: 'pnp-emitter-to-minus',
        question:
          'The PNP switch is on, but the LED stays dark. Which wire goes to the wrong rail?',
        hint: 'A PNP transistor’s emitter goes to the + rail.',
        explain:
          'The emitter’s wire goes to the − rail. A PNP transistor needs its emitter on +, so no current can flow.',
        board: pnpSwitch,
        fault: { type: 'otherRail', wire: { part: 'transistor', pin: 'emitter' } },
      },
      {
        id: 'pnp-switch-unplugged',
        question: 'The LED stays dark. Which wire is in the wrong place?',
        hint: 'The switch must pull the base down to the − rail.',
        explain:
          'The switch’s wire to the − rail is one column away. Nothing pulls the base down, so the PNP transistor stays off.',
        board: pnpSwitch,
        fault: { type: 'unplug', wire: { part: 'switch', pin: '2' } },
      },
      {
        id: 'pnp-led-backwards',
        question: 'The PNP transistor turns on, but the LED stays dark. What is wrong?',
        hint: 'Check which way the LED faces.',
        explain: 'The LED is the wrong way round. Its short leg must go to the − rail.',
        board: pnpSwitch,
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'motor-unplugged',
        question:
          'The motor driver’s switch is on, but the motor does not spin. Which wire is wrong?',
        hint: 'Follow the motor back to the + rail.',
        explain:
          'The wire from the motor to the + rail is one column away. The motor has no supply, so it cannot spin.',
        board: motorDriver,
        fault: { type: 'unplug', wire: { part: 'motor', pin: 'positive' } },
      },
      {
        id: 'motor-base-loose',
        question:
          'The switch is on, but the motor does not spin. Which part is in the wrong place?',
        hint: 'Follow the base current from the switch to the Darlington.',
        explain:
          'One leg of the base resistor is in a row of its own. The Darlington gets no base current, so it stays off.',
        board: motorDriver,
        fault: { type: 'loosePin', part: 'base-resistor', pin: '2' },
      },
    ],
  },
  {
    id: 'optocoupler-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Optocoupler faults',
    summary: 'Light carries the signal across an optocoupler. Find what blocks it.',
    questions: [
      {
        id: 'input-loose',
        question:
          'The switch is on, but the green LED stays dark. Which part is in the wrong place?',
        hint: 'The LED inside the chip needs current. Follow its input resistor.',
        explain:
          'One leg of the input resistor is in a row of its own. The LED inside the chip stays dark, so the other side never turns on.',
        board: opto,
        fault: { type: 'loosePin', part: 'input-resistor', pin: '2' },
      },
      {
        id: 'input-too-big',
        question: 'The switch is on, but the green LED stays dark. Which part has the wrong value?',
        hint: 'Read the value of the input resistor.',
        explain:
          'The input resistor is 1 MΩ. The LED inside the chip gets far too little current to turn the other side on.',
        board: opto,
        fault: { type: 'setting', part: 'input-resistor', setting: 'resistance', value: 1000000 },
      },
      {
        id: 'output-led-backwards',
        question: 'The chip turns on, but the green LED stays dark. What is wrong?',
        hint: 'Check the green LED’s legs.',
        explain: 'The green LED is the wrong way round, so it blocks the current.',
        board: opto,
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'opto-switch-off',
        question: 'Everything is joined up, but the green LED stays dark. Which part is wrong?',
        hint: 'What lights the LED inside the chip?',
        explain: 'The switch is off, so the LED inside the chip gets no current.',
        board: opto,
        fault: { type: 'setting', part: 'switch', setting: 'on', value: false },
      },
      {
        id: 'output-unplugged',
        question: 'The green LED stays dark. Which wire is in the wrong place?',
        hint: 'Follow the green LED’s path to the + rail.',
        explain:
          'The wire from the + rail is one column away from the resistor leg. The green LED’s side has no supply.',
        board: opto,
        fault: { type: 'unplug', wire: { part: 'led-resistor', pin: '1' } },
      },
    ],
  },
];
