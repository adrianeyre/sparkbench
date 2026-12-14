/** Quizzes: Switches and buttons. */
import type { BoardSpec, QuizSpec } from '../types';
import {
  button,
  diode,
  led,
  ledWithResistor,
  npn,
  part,
  res,
  toggle,
} from '../../templates/specs/parts';
import { across, at, through } from './helpers';

const topic = 'switches-and-buttons';

/** Two changeover switches control one LED from either end, like stairs. */
const staircase: BoardSpec = {
  parts: [
    part('upstairs', 'slide-switch', { common: '+', '1': 'x', '2': 'y' }, { on: false }),
    part('downstairs', 'slide-switch', { '1': 'x', '2': 'y', common: 'lamp' }, { on: false }),
    ...ledWithResistor('lamp', 'lamp', '-', 'yellow'),
  ],
};

/** An LED that lights while the tilt switch stands upright. */
const tiltLight: BoardSpec = {
  parts: [
    part('tilt', 'tilt-switch', { '1': '+', '2': 'feed' }),
    res('resistor', 'feed', 'a', 680),
    led('led', 'a', '-', 'green'),
  ],
};

/** Two switches in series: both must be on. */
const bothOn: BoardSpec = {
  parts: [
    toggle('first', '+', 'mid', true),
    toggle('second', 'mid', 'feed', true),
    res('resistor', 'feed', 'a', 470),
    led('led', 'a', '-', 'red'),
  ],
};

export const SWITCHES: QuizSpec[] = [
  {
    id: 'find-the-switch',
    type: 'find-the-part',
    topic,
    title: 'Switch spotter',
    summary: 'Six ways to open and close a circuit. Find each kind of switch.',
    board: {
      parts: [
        toggle('toggle', '+', 'a', true),
        res('r1', 'a', 'l1', 470),
        led('led', 'l1', '-'),
        button('button', '+', 'b'),
        res('r2', 'b', '-', 1000),
        part('slide', 'slide-switch', { common: '+', '1': 'c', '2': 'd' }),
        res('r3', 'c', '-', 1000),
        part('tilt', 'tilt-switch', { '1': '+', '2': 'e' }),
        res('r4', 'e', '-', 1000),
        part('limit', 'limit-switch', { '1': '+', '2': 'f' }),
        res('r5', 'f', '-', 1000),
        part('dip', 'dip-switch', { '1': '+', '8': 'g' }, { on1: true }),
        res('r6', 'g', '-', 1000),
      ],
    },
    ask: ['slide', 'button', 'dip', 'toggle', 'limit', 'tilt'],
  },
  {
    id: 'find-hands-free-switches',
    type: 'find-the-part',
    topic,
    title: 'Hands-free switches',
    summary: 'Some switches are worked by a magnet or by a coil. Find them.',
    board: {
      parts: [
        part('reed', 'reed-switch', { '1': '+', '2': 'base-feed' }),
        res('base-resistor', 'base-feed', 'base', 4700),
        npn('transistor', 'coil-low', 'base'),
        part('relay', 'relay', { coil1: '+', coil2: 'coil-low', com: '+', no: 'no' }),
        diode('diode', 'coil-low', '+'),
        res('resistor', 'no', 'la', 470),
        led('led', 'la', '-'),
        part('big-relay', 'relay-12v', { coil1: '+', coil2: '-', com: '+' }),
      ],
    },
    ask: ['reed', 'relay', 'transistor', 'big-relay', 'diode', 'led'],
  },
  {
    id: 'switch-paths',
    type: 'predict-output',
    topic,
    title: 'Switch paths',
    summary: 'Switches choose where the current goes. Work out the current in each path.',
    questions: [
      {
        id: 'switch-on',
        question:
          'A switch is on. It feeds a red LED and a 470 Ω resistor from a 9 V battery. What current flows through the LED?',
        explain:
          'A closed switch is like a wire, so it takes almost no voltage. The resistor gets 9 − 1.8 = 7.2 V, and 7.2 V ÷ 470 Ω is about 15 mA.',
        board: {
          parts: [
            toggle('switch', '+', 'feed', true),
            res('resistor', 'feed', 'a', 470),
            led('led', 'a', '-'),
          ],
        },
        target: through('led'),
        byHand: 7.2 / 470,
      },
      {
        id: 'two-in-series',
        question:
          'Two switches in series are both on. They feed a red LED and a 1 kΩ resistor from 9 V. What current flows?',
        explain:
          'Both switches are closed, so the path is complete. (9 − 1.8) V ÷ 1000 Ω is about 7.2 mA.',
        board: {
          parts: [
            toggle('first', '+', 'mid', true),
            toggle('second', 'mid', 'feed', true),
            res('resistor', 'feed', 'a', 1000),
            led('led', 'a', '-'),
          ],
        },
        target: through('resistor'),
        byHand: 0.0072,
      },
      {
        id: 'slide-to-green',
        question:
          'A slide switch sends the current to a green LED with a 2.2 kΩ resistor. The other path, a red LED, gets none. What current flows through the green LED?',
        explain: 'Only the green path is joined. (9 − 2) V ÷ 2200 Ω is about 3.2 mA.',
        board: {
          parts: [
            part('slide', 'slide-switch', { common: '+', '1': 'r', '2': 'g' }, { on: true }),
            res('red-resistor', 'r', 'ra', 1000),
            led('red', 'ra', '-', 'red'),
            res('green-resistor', 'g', 'ga', 2200),
            led('green', 'ga', '-', 'green'),
          ],
        },
        target: through('resistor', 2200),
        byHand: 7 / 2200,
      },
      {
        id: 'switch-skips-resistor',
        question:
          'A 1 kΩ and a 2.2 kΩ resistor are in series across 9 V. A switch across the 2.2 kΩ is on. What current flows through the 1 kΩ?',
        explain:
          'The closed switch lets the current skip the 2.2 kΩ. Only the 1 kΩ is left: 9 V ÷ 1000 Ω = 9 mA.',
        board: {
          parts: [
            res('r1', '+', 'a', 1000),
            res('r2', 'a', '-', 2200),
            toggle('switch', 'a', '-', true),
          ],
        },
        target: through('resistor', 1000),
        byHand: 0.009,
      },
      {
        id: 'upright-tilt',
        question:
          'A tilt switch stands upright, so it is closed. It feeds a green LED and a 680 Ω resistor from 9 V. What current flows?',
        explain:
          'Upright, the tilt switch is closed like a wire. (9 − 2) V ÷ 680 Ω is about 10 mA.',
        board: tiltLight,
        target: through('led'),
        byHand: 7 / 680,
      },
      {
        id: 'switch-skips-led',
        question:
          'A red and a green LED are in series with 470 Ω across 9 V. A switch across the green LED is on. What current flows through the red LED?',
        explain:
          'The switch lets the current skip the green LED, so it goes dark. The resistor gets 9 − 1.8 = 7.2 V: about 15 mA.',
        board: {
          parts: [
            res('resistor', '+', 'a', 470),
            led('red', 'a', 'b', 'red'),
            led('green', 'b', '-', 'green'),
            toggle('switch', 'b', '-', true),
          ],
        },
        target: through('resistor'),
        byHand: 7.2 / 470,
      },
    ],
  },
  {
    id: 'switched-dividers',
    type: 'predict-output',
    topic,
    title: 'Switched dividers',
    summary: 'A switch adds or removes a part. Work out the voltage before and after.',
    questions: [
      {
        id: 'divider-switch-off',
        question:
          'A 1 kΩ sits above a 2 kΩ across 9 V. A switch can add a second 2 kΩ next to the bottom one, but it is off. What is the voltage at the middle?',
        explain:
          'With the switch off, the extra resistor does nothing. The 2 kΩ gets two thirds of 9 V: about 6 V.',
        board: {
          parts: [
            res('top', '+', 'mid', 1000),
            res('bottom', 'mid', '-', 2000),
            toggle('switch', 'mid', 'extra', false),
            res('extra', 'extra', '-', 2000),
          ],
        },
        target: at('resistor', '2', 1000),
        byHand: 6,
      },
      {
        id: 'divider-switch-on',
        question:
          'Now the switch is on, so two 2 kΩ resistors sit side by side under the 1 kΩ, across 9 V. What is the voltage at the middle?',
        explain:
          'Two 2 kΩ resistors in parallel make 1 kΩ. Now the top and bottom are equal, so the middle is at half of 9 V: 4.5 V.',
        board: {
          parts: [
            res('top', '+', 'mid', 1000),
            res('bottom', 'mid', '-', 2000),
            toggle('switch', 'mid', 'extra', true),
            res('extra', 'extra', '-', 2000),
          ],
        },
        target: at('resistor', '2', 1000),
        byHand: 4.5,
      },
      {
        id: 'slide-to-blue',
        question:
          'A slide switch sends the current to a blue LED with a 470 Ω resistor, from 9 V. What is the voltage across that resistor?',
        explain: 'A blue LED takes about 3 V. The resistor gets the rest: 9 − 3 = 6 V.',
        board: {
          parts: [
            part('slide', 'slide-switch', { common: '+', '1': 'r', '2': 'b' }, { on: true }),
            res('red-resistor', 'r', 'ra', 1000),
            led('red', 'ra', '-', 'red'),
            res('blue-resistor', 'b', 'ba', 470),
            led('blue', 'ba', '-', 'blue'),
          ],
        },
        target: across('resistor', 470),
        byHand: 6,
      },
      {
        id: 'tilt-divider',
        question:
          'A closed tilt switch joins a 1 kΩ and a 2 kΩ resistor in series across 9 V. What is the voltage across the 1 kΩ?',
        explain:
          'The switch is closed, so the resistors share 9 V. The 1 kΩ is one third of the total 3 kΩ, so it gets 3 V.',
        board: {
          parts: [
            part('tilt', 'tilt-switch', { '1': '+', '2': 'a' }),
            res('r1', 'a', 'b', 1000),
            res('r2', 'b', '-', 2000),
          ],
        },
        target: across('resistor', 1000),
        byHand: 3,
      },
      {
        id: 'skip-the-bottom',
        question:
          'A 2.2 kΩ sits above a 4.7 kΩ across 9 V. A switch across the 4.7 kΩ is on. What is the voltage across the 2.2 kΩ?',
        explain:
          'The switch joins the middle straight to −, so the 4.7 kΩ gets nothing. The 2.2 kΩ gets all 9 V.',
        board: {
          parts: [
            res('top', '+', 'mid', 2200),
            res('bottom', 'mid', '-', 4700),
            toggle('switch', 'mid', '-', true),
          ],
        },
        target: across('resistor', 2200),
        byHand: 9,
      },
    ],
  },
  {
    id: 'switch-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Switch faults',
    summary: 'Each switch should turn its light on. Find what stops it.',
    questions: [
      {
        id: 'second-switch-off',
        question:
          'Two switches in series should light the LED. It stays dark. Which part is wrong?',
        hint: 'In series, every switch must be on. Select each one.',
        explain:
          'The second switch is off. In series there is only one path, so one open switch stops all the current.',
        board: bothOn,
        fault: { type: 'setting', part: 'second', setting: 'on', value: false },
      },
      {
        id: 'switch-unplugged',
        question: 'Both switches are on, but the LED stays dark. Which wire is in the wrong place?',
        hint: 'Follow the red wire from the + rail to the first switch.',
        explain:
          'The red wire is one column away from the switch leg, so the switch is not joined to the + rail.',
        board: bothOn,
        fault: { type: 'unplug', wire: { part: 'first', pin: '1' } },
      },
      {
        id: 'slide-wrong-way',
        question: 'The slide switch should light the LED, but it stays dark. Which part is wrong?',
        hint: 'A slide switch joins its middle leg to one end or the other. Which end has the LED?',
        explain:
          'The switch is slid the wrong way. Its middle leg is joined to the end with nothing on it, so the LED gets no current.',
        board: {
          parts: [
            part('slide', 'slide-switch', { common: '+', '2': 'feed' }, { on: true }),
            res('resistor', 'feed', 'a', 470),
            led('led', 'a', '-', 'blue'),
          ],
        },
        fault: { type: 'setting', part: 'slide', setting: 'on', value: false },
      },
      {
        id: 'switch-leg-loose',
        question: 'The switch is on, but the LED stays dark. Which part is in the wrong place?',
        hint: 'Check that both legs of the switch share a row with something.',
        explain:
          'One leg of the switch is in a row of its own. The switch cannot join anything, so the loop is open.',
        board: {
          parts: [
            toggle('switch', '+', 'feed', true),
            res('resistor', 'feed', 'a', 470),
            led('led', 'a', '-'),
          ],
        },
        fault: { type: 'loosePin', part: 'switch', pin: '2' },
      },
      {
        id: 'switch-led-backwards',
        question: 'The switch is on and joined up, but the LED stays dark. What is wrong?',
        hint: 'A switch can be either way round. Can an LED?',
        explain:
          'The LED is the wrong way round. A switch works either way, but an LED only lets current through one way.',
        board: {
          parts: [
            toggle('switch', '+', 'feed', true),
            res('resistor', 'feed', 'a', 470),
            led('led', 'a', '-', 'green'),
          ],
        },
        fault: { type: 'reverse', part: 'led' },
      },
    ],
  },
  {
    id: 'staircase-switch-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Staircase switch faults',
    summary: 'Two slide switches work one light from either end. Find what stops it working.',
    questions: [
      {
        id: 'one-switch-flipped',
        question: 'The stair light should be on, but it is dark. Which switch is set wrong?',
        hint: 'Both switches must pick the same wire between them. Select each one.',
        explain:
          'The downstairs switch picks the other wire. Now the two switches choose different wires, so there is no path.',
        board: staircase,
        fault: { type: 'setting', part: 'downstairs', setting: 'on', value: true },
      },
      {
        id: 'upstairs-flipped',
        question: 'The stair light is dark. Which part is set wrong?',
        hint: 'Select each switch and compare them.',
        explain:
          'The upstairs switch picks the other wire. The two switches no longer agree, so the loop is open.',
        board: staircase,
        fault: { type: 'setting', part: 'upstairs', setting: 'on', value: true },
      },
      {
        id: 'lamp-backwards',
        question: 'Both switches agree, but the light stays dark. What is wrong?',
        hint: 'Look at the LED legs.',
        explain: 'The LED is the wrong way round, so it blocks the current.',
        board: staircase,
        fault: { type: 'reverse', part: 'lamp' },
      },
      {
        id: 'feed-unplugged',
        question: 'The light stays dark. Which wire is in the wrong place?',
        hint: 'Follow the wire from the + rail to the upstairs switch.',
        explain:
          'The wire from the + rail is one column away from the switch’s middle leg. No current reaches the switches.',
        board: staircase,
        fault: { type: 'unplug', wire: { part: 'upstairs', pin: 'common' } },
      },
      {
        id: 'lamp-to-plus',
        question: 'The light stays dark. Which wire goes to the wrong rail?',
        hint: 'Follow the LED’s short leg back to a rail.',
        explain:
          'The LED’s wire goes to the + rail, not the − rail. Both ends are at +, so no current flows.',
        board: staircase,
        fault: { type: 'otherRail', wire: { part: 'lamp', pin: 'cathode' } },
      },
    ],
  },
  {
    id: 'tilt-switch-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Tilt switch faults',
    summary: 'A tilt switch lights an LED while it stands upright. Find each mistake.',
    questions: [
      {
        id: 'tilt-loose',
        question: 'The tilt switch is upright, but the LED stays dark. Which part is wrong?',
        hint: 'Check the legs of the tilt switch.',
        explain:
          'One leg of the tilt switch is in a row of its own. Even when it is closed, it joins nothing.',
        board: tiltLight,
        fault: { type: 'loosePin', part: 'tilt', pin: '2' },
      },
      {
        id: 'tilt-tiny-resistor',
        question: 'The LED flashes and burns out. Which part is wrong?',
        hint: 'Read the value of the resistor.',
        explain: 'The resistor is only 10 Ω, far too small. About 680 Ω keeps the LED safe on 9 V.',
        board: tiltLight,
        fault: { type: 'setting', part: 'resistor', setting: 'resistance', value: 10 },
      },
      {
        id: 'tilt-led-unplugged',
        question: 'The LED stays dark. Which wire is in the wrong place?',
        hint: 'Follow the LED back to the − rail.',
        explain: 'The black wire is one column away from the LED leg, so the loop is broken.',
        board: tiltLight,
        fault: { type: 'unplug', wire: { part: 'led', pin: 'cathode' } },
      },
      {
        id: 'tilt-short',
        question: 'The LED stays dark and the battery gets hot. Which wire is the problem?',
        hint: 'Look for a wire from the + rail to the − rail.',
        explain:
          'This wire joins + straight to −. It is a short circuit, so the LED gets no current.',
        board: tiltLight,
        fault: { type: 'extraWire', from: '+', to: '-' },
      },
    ],
  },
  {
    id: 'switch-and-led-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Switch and LED mix-ups',
    summary: 'Switches that light LEDs, with one mistake each. Can you spot it?',
    questions: [
      {
        id: 'skip-switch-on',
        question:
          'Two LEDs are in series. A switch across the green LED should be off, but only red lights. Which part is wrong?',
        hint: 'A closed switch is like a wire. What does it join?',
        explain:
          'The switch is on, so it joins both legs of the green LED. The current skips the green LED and it stays dark.',
        board: {
          parts: [
            res('resistor', '+', 'a', 470),
            led('red', 'a', 'b', 'red'),
            led('green', 'b', '-', 'green'),
            toggle('switch', 'b', '-', false),
          ],
        },
        fault: { type: 'setting', part: 'switch', setting: 'on', value: true },
      },
      {
        id: 'own-switch-off',
        question: 'Two LEDs each have their own switch. One stays dark. Which part is wrong?',
        hint: 'Select each switch.',
        explain:
          'The switch for the dark LED is off. The other LED has its own path, so it still lights.',
        board: {
          parts: [
            toggle('red-switch', '+', 'r', true),
            ...ledWithResistor('red', 'r', '-', 'red'),
            toggle('blue-switch', '+', 'b', true),
            ...ledWithResistor('blue', 'b', '-', 'blue'),
          ],
        },
        fault: { type: 'setting', part: 'blue-switch', setting: 'on', value: false },
      },
      {
        id: 'switch-to-minus',
        question: 'The switch is on, but the LED stays dark. Which wire goes to the wrong rail?',
        hint: 'The switch should get its current from the + rail.',
        explain:
          'The switch’s wire goes to the − rail. The whole loop then sits at −, so no current flows.',
        board: {
          parts: [
            toggle('switch', '+', 'feed', true),
            res('resistor', 'feed', 'a', 470),
            led('led', 'a', '-', 'yellow'),
          ],
        },
        fault: { type: 'otherRail', wire: { part: 'switch', pin: '1' } },
      },
      {
        id: 'switch-big-resistor',
        question: 'The switch is on, but the LED is far too dim to see. Which part is wrong?',
        hint: 'Read the value of each resistor.',
        explain: 'The resistor is 470 kΩ, so almost no current flows. About 470 Ω is right.',
        board: {
          parts: [
            toggle('switch', '+', 'feed', true),
            res('resistor', 'feed', 'a', 470),
            led('led', 'a', '-'),
          ],
        },
        fault: { type: 'setting', part: 'resistor', setting: 'resistance', value: 470000 },
      },
    ],
  },
];
