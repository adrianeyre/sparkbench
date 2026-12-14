/** Backfill Quizzes: #297 Transistors (ADR-0099). */
import type { BoardSpec, QuizSpec } from '../../types';
import { led, part, res, toggle } from '../../../templates/specs/parts';
import { battery, through } from '../helpers';

const topic = 'transistors';

/** A switch drives an NPN-type transistor through a base resistor; the LED is on its collector. */
const npnSwitch = (def: string, base = 10000, supply = 9, load = 470): BoardSpec => ({
  supply: battery(supply),
  parts: [
    toggle('switch', '+', 'in', true),
    res('base-resistor', 'in', 'base', base),
    part('transistor', def, { collector: 'collector', base: 'base', emitter: '-' }),
    res('led-resistor', '+', 'la', load),
    led('led', 'la', 'collector'),
  ],
});

/** A switch pulls a PNP-type transistor's base low; the LED hangs from its collector. */
const pnpSwitch = (def: string, base = 10000, load = 470): BoardSpec => ({
  parts: [
    toggle('switch', 'in', '-', true),
    res('base-resistor', 'base', 'in', base),
    part('transistor', def, { collector: 'collector', base: 'base', emitter: '+' }),
    res('led-resistor', 'collector', 'la', load),
    led('led', 'la', '-', 'green'),
  ],
});

/** An NPN-type stage in a line-up: each shares the base net `b` and has its own collector load. */
const npnRow = (id: string, def: string): BoardSpec['parts'] => [
  part(id, def, { collector: `${id}-c`, base: 'b', emitter: '-' }),
  res(`${id}-load`, '+', `${id}-c`, 1000),
];

const pnpRow = (id: string, def: string): BoardSpec['parts'] => [
  part(id, def, { collector: `${id}-c`, base: 'b', emitter: '+' }),
  res(`${id}-load`, `${id}-c`, '-', 1000),
];

export const TRANSISTORS: QuizSpec[] = [
  {
    id: 'find-small-npn-transistors',
    type: 'find-the-part',
    topic,
    title: 'Small NPN line-up',
    summary:
      'Small NPN transistors look almost the same. Read the labels on their cases and find each one.',
    board: {
      parts: [
        ...npnRow('bc337', 'bc337-transistor'),
        ...npnRow('bc548', 'bc548-transistor'),
        ...npnRow('bc549', 'bc549-transistor'),
        ...npnRow('bc550', 'bc550-transistor'),
        ...npnRow('t2n4401', '2n4401-transistor'),
        ...npnRow('s8050', 's8050-transistor'),
        ...npnRow('t2n5551', '2n5551-transistor'),
        ...npnRow('mpsa42', 'mpsa42-transistor'),
      ],
    },
    ask: ['mpsa42', 'bc548', 's8050', 'bc337', 't2n5551', 'bc550', 't2n4401', 'bc549'],
  },
  {
    id: 'find-small-pnp-transistors',
    type: 'find-the-part',
    topic,
    title: 'Small PNP line-up',
    summary:
      'Small PNP transistors look almost the same. Read the labels on their cases and find each one.',
    board: {
      parts: [
        ...pnpRow('bc557', 'bc557-transistor'),
        ...pnpRow('bc558', 'bc558-transistor'),
        ...pnpRow('bc327', 'bc327-transistor'),
        ...pnpRow('t2n2907', '2n2907-transistor'),
        ...pnpRow('t2n4403', '2n4403-transistor'),
        ...pnpRow('s8550', 's8550-transistor'),
        ...pnpRow('t2n5401', '2n5401-transistor'),
      ],
    },
    ask: ['t2n5401', 'bc327', 's8550', 'bc557', 't2n4403', 'bc558', 't2n2907'],
  },
  {
    id: 'find-power-and-darlington-transistors',
    type: 'find-the-part',
    topic,
    title: 'Power transistor line-up',
    summary:
      'Power transistors and Darlingtons have a metal tab and a big case. Read their labels and find each one.',
    board: {
      parts: [
        ...npnRow('tip31c', 'tip31c-transistor'),
        ...npnRow('tip41c', 'tip41c-transistor'),
        ...npnRow('mje3055', 'mje3055-transistor'),
        ...pnpRow('bd140', 'bd140-transistor'),
        ...pnpRow('tip32c', 'tip32c-transistor'),
        ...pnpRow('tip42c', 'tip42c-transistor'),
        ...npnRow('tip122', 'tip122-transistor'),
        ...pnpRow('tip127', 'tip127-transistor'),
        ...npnRow('mpsa13', 'mpsa13-transistor'),
      ],
    },
    ask: ['tip42c', 'mje3055', 'tip127', 'tip31c', 'bd140', 'mpsa13', 'tip122', 'tip32c', 'tip41c'],
  },
  {
    id: 'swap-the-transistor-sums',
    type: 'predict-output',
    topic,
    title: 'Swap the transistor sums',
    summary: 'Different transistors, the same kind of switch. Predict the current in each one.',
    questions: [
      {
        id: 's8050-led',
        question:
          'An S8050 switches a red LED and 470 Ω from 9 V. It is fully on. What current flows through the LED?',
        explain:
          'A fully-on transistor takes about 0.1 V. The resistor gets about 9 − 1.8 − 0.1 = 7.1 V, so 7.1 V ÷ 470 Ω is about 15 mA.',
        board: npnSwitch('s8050-transistor'),
        target: through('led'),
        byHand: 7.1 / 470,
      },
      {
        id: 'bc337-base',
        question:
          'A BC337 is turned on through a 10 kΩ base resistor from 9 V. What current flows into its base?',
        explain:
          'The base sits about 0.7 V above the emitter. The resistor gets 9 − 0.7 = 8.3 V, so 8.3 V ÷ 10 000 Ω is about 0.83 mA.',
        board: npnSwitch('bc337-transistor'),
        target: through('resistor', 10000),
        byHand: 8.3 / 10000,
      },
      {
        id: 'mpsa42-led',
        question:
          'An MPSA42 switches a red LED and 220 Ω from a 5 V battery. It is fully on. What current flows through the LED?',
        explain:
          'The transistor takes about 0.1 V. The resistor gets 5 − 1.8 − 0.1 = 3.1 V, so 3.1 V ÷ 220 Ω is about 14 mA.',
        board: npnSwitch('mpsa42-transistor', 10000, 5, 220),
        target: through('led'),
        byHand: 3.1 / 220,
      },
      {
        id: 'bc327-led',
        question:
          'A switch pulls the base of a BC327 PNP transistor down through 10 kΩ. A green LED and 470 Ω hang from its collector, from 9 V. What current flows through the LED?',
        explain:
          'The PNP transistor is fully on and takes about 0.1 V. The resistor gets about 9 − 0.1 − 2 = 6.9 V, so 6.9 V ÷ 470 Ω is about 15 mA.',
        board: pnpSwitch('bc327-transistor'),
        target: through('led'),
        byHand: 6.9 / 470,
      },
      {
        id: 'bc558-base',
        question:
          'A BC558 PNP transistor is turned on through a 10 kΩ base resistor to the − rail, from 9 V. What current flows out of its base?',
        explain:
          'The base sits about 0.7 V below the emitter, at 8.3 V. The resistor has 8.3 V across it, so 8.3 V ÷ 10 000 Ω is about 0.83 mA.',
        board: pnpSwitch('bc558-transistor'),
        target: through('resistor', 10000),
        byHand: 8.3 / 10000,
      },
      {
        id: 'tip31c-led',
        question:
          'A TIP31C power transistor is turned on through 1 kΩ from 9 V. It switches a red LED and 470 Ω. What current flows through the LED?',
        explain:
          'The TIP31C is fully on and takes about 0.1 V, like a small transistor. The resistor gets about 9 − 1.8 − 0.1 = 7.1 V, so about 15 mA flows.',
        board: npnSwitch('tip31c-transistor', 1000),
        target: through('led'),
        byHand: 7.1 / 470,
      },
      {
        id: 'tip122-led',
        question:
          'A TIP122 Darlington is turned on through 10 kΩ from 9 V. It switches a red LED and 470 Ω. What current flows through the LED?',
        explain:
          'A Darlington does not turn fully on. It still takes about 0.7 V. The resistor gets 9 − 1.8 − 0.7 = 6.5 V, so 6.5 V ÷ 470 Ω is about 14 mA.',
        board: npnSwitch('tip122-transistor'),
        target: through('led'),
        byHand: 6.5 / 470,
      },
      {
        id: 'tip127-base',
        question:
          'A TIP127 PNP Darlington is turned on through a 10 kΩ base resistor to the − rail, from 9 V. What current flows out of its base and through the resistor?',
        explain:
          'A Darlington base sits 1.4 V below the emitter, at 7.6 V. The resistor has 7.6 V across it, so 7.6 V ÷ 10 000 Ω is about 0.76 mA.',
        board: pnpSwitch('tip127-transistor'),
        target: through('resistor', 10000),
        byHand: 7.6 / 10000,
      },
    ],
  },
  {
    id: 'swap-the-transistor-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Swap the transistor faults',
    summary: 'A switch should turn on a transistor and its LED. Find what stops it.',
    questions: [
      {
        id: 'bc337-emitter-to-plus',
        question:
          'The BC337 switch is on, but the LED stays dark. Which wire is on the wrong rail?',
        hint: 'An NPN transistor’s emitter must go to the − rail.',
        explain:
          'The emitter’s wire goes to the + rail. An NPN transistor needs its emitter on −, so it can never turn on.',
        board: npnSwitch('bc337-transistor'),
        fault: { type: 'otherRail', wire: { part: 'transistor', pin: 'emitter' } },
      },
      {
        id: 'bc548-base-loose',
        question:
          'The BC548 switch is on, but the LED stays dark. Which part is in the wrong place?',
        hint: 'Follow the path from the switch to the transistor’s middle leg.',
        explain:
          'One leg of the base resistor is in a row of its own. No current reaches the base, so the transistor stays off.',
        board: npnSwitch('bc548-transistor'),
        fault: { type: 'loosePin', part: 'base-resistor', pin: '2' },
      },
      {
        id: 'tip31c-too-big',
        question: 'The TIP31C switch is on, but the LED is far too dim. Which part is wrong?',
        hint: 'Read the value of the base resistor.',
        explain:
          'The base resistor is 10 MΩ. The base current is tiny, so even a power transistor passes far too little. About 1 kΩ turns it fully on.',
        board: npnSwitch('tip31c-transistor', 1000),
        fault: { type: 'setting', part: 'base-resistor', setting: 'resistance', value: 10000000 },
      },
      {
        id: 'bc557-emitter-to-minus',
        question:
          'The BC557 PNP switch is on, but the LED stays dark. Which wire is on the wrong rail?',
        hint: 'A PNP transistor’s emitter goes to the + rail.',
        explain:
          'The emitter’s wire goes to the − rail. A PNP transistor needs its emitter on +, so no current can flow.',
        board: pnpSwitch('bc557-transistor'),
        fault: { type: 'otherRail', wire: { part: 'transistor', pin: 'emitter' } },
      },
      {
        id: 'tip32c-switch-unplugged',
        question: 'The TIP32C PNP switch is on, but the LED stays dark. Which wire is wrong?',
        hint: 'The switch must pull the base down to the − rail.',
        explain:
          'The switch’s wire to the − rail is one column away. Nothing pulls the base down, so the PNP transistor stays off.',
        board: pnpSwitch('tip32c-transistor', 4700),
        fault: { type: 'unplug', wire: { part: 'switch', pin: '2' } },
      },
      {
        id: 'tip127-led-backwards',
        question: 'The TIP127 turns on, but the LED stays dark. What is wrong?',
        hint: 'Check which way the LED faces.',
        explain: 'The LED is the wrong way round. Its short leg must go to the − rail.',
        board: pnpSwitch('tip127-transistor'),
        fault: { type: 'reverse', part: 'led' },
      },
    ],
  },
];
