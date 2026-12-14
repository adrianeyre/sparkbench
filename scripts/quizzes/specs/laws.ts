/** Quizzes: Circuit laws. */
import type { BoardSpec, QuizSpec } from '../types';
import { cap, led, ledWithResistor, part, res } from '../../templates/specs/parts';
import { across, at, battery, ledLoop, through } from './helpers';

const topic = 'circuit-laws';

/** Two dividers side by side: the LED between their middles lights when they disagree. */
const bridge: BoardSpec = {
  parts: [
    res('left-top', '+', 'left', 10000),
    res('left-bottom', 'left', '-', 1000),
    res('right-top', '+', 'right', 1000),
    res('right-bottom', 'right', '-', 10000),
    res('led-resistor', 'right', 'la', 470),
    led('led', 'la', 'left', 'yellow'),
  ],
};

/** A main resistor feeding two LED branches. */
const branches: BoardSpec = {
  parts: [
    res('main', '+', 'feed', 100),
    ...ledWithResistor('red', 'feed', '-', 'red', 470),
    ...ledWithResistor('green', 'feed', '-', 'green', 680),
  ],
};

export const LAWS: QuizSpec[] = [
  {
    id: 'find-power-supply-parts',
    type: 'find-the-part',
    topic: 'power-supplies-and-batteries',
    title: 'Power supply parts',
    summary: 'A bench supply, a ground point and three regulators. Find each one.',
    board: {
      supply: { def: 'dc-supply', settings: { voltage: 12, currentLimit: 1 } },
      parts: [
        part('ground', 'ground', { gnd: '-' }),
        part('reg-5', 'regulator-7805', { input: '+', ground: '-', output: 'five' }),
        part('reg-9', 'regulator-7809', { input: '+', ground: '-', output: 'nine' }),
        part('reg-3', 'regulator-3v3', { input: 'five', ground: '-', output: 'three' }),
        cap('capacitor', 'nine', '-', 10e-6),
        ...ledWithResistor('led', 'three', '-', 'green', 100),
      ],
    },
    ask: ['reg-9', 'ground', 'supply', 'reg-3', 'capacitor', 'reg-5'],
  },
  {
    id: 'voltage-law-loops',
    type: 'predict-output',
    topic,
    title: 'Voltage law loops',
    summary: 'Around any loop, the voltages add up to the battery voltage. Use it to predict.',
    questions: [
      {
        id: 'three-resistors',
        question:
          'A 1 kΩ, a 2.2 kΩ and a 4.7 kΩ resistor are in series across 9 V. What is the voltage across the 4.7 kΩ?',
        explain:
          'The total is 7.9 kΩ, so about 1.14 mA flows. The 4.7 kΩ gets 1.14 mA × 4700 Ω, about 5.4 V.',
        board: {
          supply: battery(9),
          parts: [res('r1', '+', 'a', 1000), res('r2', 'a', 'b', 2200), res('r3', 'b', '-', 4700)],
        },
        target: across('resistor', 4700),
        byHand: 9 * (4.7 / 7.9),
      },
      {
        id: 'led-and-two',
        question:
          'A 1 kΩ, a 1.2 kΩ and a red LED are in series across 9 V. What is the voltage across the 1 kΩ?',
        explain:
          'The LED takes about 1.8 V, so the two resistors share 7.2 V. The current is 7.2 V ÷ 2200 Ω, about 3.3 mA, so the 1 kΩ gets about 3.3 V.',
        board: {
          supply: battery(9),
          parts: [res('r1', '+', 'a', 1000), res('r2', 'a', 'b', 1200), led('led', 'b', '-')],
        },
        target: across('resistor', 1000),
        byHand: 3.27,
      },
      {
        id: 'two-leds-twelve',
        question:
          'A red LED, a blue LED and a 1 kΩ resistor are in series across 12 V. What is the voltage across the resistor?',
        explain: 'The LEDs take about 1.8 V and 3 V. The resistor gets the rest: 12 − 4.8 = 7.2 V.',
        board: {
          supply: battery(12),
          parts: [
            res('resistor', '+', 'a', 1000),
            led('red', 'a', 'b', 'red'),
            led('blue', 'b', '-', 'blue'),
          ],
        },
        target: across('resistor'),
        byHand: 7.2,
      },
      {
        id: 'six-volt-pair',
        question:
          'A 1 kΩ and a 2 kΩ resistor are in series across 6 V. What is the voltage across the 2 kΩ?',
        explain: 'The 2 kΩ is two thirds of the 3 kΩ total, so it gets two thirds of 6 V: 4 V.',
        board: {
          supply: battery(6),
          parts: [res('r1', '+', 'a', 1000), res('r2', 'a', '-', 2000)],
        },
        target: across('resistor', 2000),
        byHand: 4,
      },
      {
        id: 'usb-green',
        question:
          'A green LED and a 100 Ω resistor are powered from a 5 V USB supply. What is the voltage across the resistor?',
        explain:
          'The green LED takes about 2 V. The loop must add up to 5 V, so the resistor gets about 3 V.',
        board: ledLoop(5, 100, 'green', 'usb-supply'),
        target: across('resistor'),
        byHand: 3,
      },
    ],
  },
  {
    id: 'current-law-junctions',
    type: 'predict-output',
    topic,
    title: 'Current law junctions',
    summary: 'Current that flows into a junction must flow out. Split it between the paths.',
    questions: [
      {
        id: 'two-paths',
        question:
          'A 1 kΩ and a 2 kΩ resistor are in parallel across 6 V. What current flows through the 2 kΩ?',
        explain:
          'Each path gets the full 6 V. 6 V ÷ 2000 Ω = 3 mA. The 1 kΩ takes 6 mA, so 9 mA leaves the battery.',
        board: {
          supply: battery(6),
          parts: [res('r1', '+', '-', 1000), res('r2', '+', '-', 2000)],
        },
        target: through('resistor', 2000),
        byHand: 0.003,
      },
      {
        id: 'main-line',
        question:
          'A 1 kΩ resistor feeds a 2 kΩ and a 3 kΩ in parallel, from 9 V. What current flows through the 1 kΩ?',
        explain:
          'The pair makes 2 × 3 ÷ (2 + 3) = 1.2 kΩ. The total is 2.2 kΩ, so 9 V ÷ 2200 Ω is about 4.1 mA, all through the 1 kΩ.',
        board: {
          supply: battery(9),
          parts: [res('r1', '+', 'a', 1000), res('r2', 'a', '-', 2000), res('r3', 'a', '-', 3000)],
        },
        target: through('resistor', 1000),
        byHand: 9 / 2200,
      },
      {
        id: 'split-three',
        question: 'In that circuit, what current flows through the 3 kΩ?',
        explain:
          'The pair has 4.1 mA × 1.2 kΩ, about 4.9 V, across it. So the 3 kΩ carries 4.9 V ÷ 3000 Ω, about 1.6 mA.',
        board: {
          supply: battery(9),
          parts: [res('r1', '+', 'a', 1000), res('r2', 'a', '-', 2000), res('r3', 'a', '-', 3000)],
        },
        target: through('resistor', 3000),
        byHand: 0.00164,
      },
      {
        id: 'split-two',
        question: 'And what current flows through the 2 kΩ?',
        explain:
          'It also has about 4.9 V across it: 4.9 V ÷ 2000 Ω is about 2.45 mA. Check: 2.45 + 1.64 = 4.1 mA, the current in the main line.',
        board: {
          supply: battery(9),
          parts: [res('r1', '+', 'a', 1000), res('r2', 'a', '-', 2000), res('r3', 'a', '-', 3000)],
        },
        target: through('resistor', 2000),
        byHand: 0.00245,
      },
      {
        id: 'three-equal-ways',
        question:
          'A 1 kΩ, a 1.5 kΩ and a 3 kΩ resistor are in parallel across 3 V. What current flows through the 1.5 kΩ?',
        explain: 'Every path gets the full 3 V. 3 V ÷ 1500 Ω is 2 mA.',
        board: {
          supply: battery(3),
          parts: [res('r1', '+', '-', 1000), res('r2', '+', '-', 1500), res('r3', '+', '-', 3000)],
        },
        target: through('resistor', 1500),
        byHand: 0.002,
      },
    ],
  },
  {
    id: 'internal-resistance',
    type: 'predict-output',
    topic,
    title: 'Hidden battery resistance',
    summary: 'Every battery has a little resistance inside. Small cells feel it most.',
    questions: [
      {
        id: 'coin-cell-load',
        question:
          'A 3 V coin cell has about 15 Ω of resistance inside it. A 100 Ω resistor is joined across it. What current flows?',
        explain:
          'The hidden 15 Ω is in series with the 100 Ω: 115 Ω in all. 3 V ÷ 115 Ω is about 26 mA.',
        board: { supply: { def: 'coin-cell' }, parts: [res('load', '+', '-', 100)] },
        target: through('resistor'),
        byHand: 3 / 115,
      },
      {
        id: 'coin-cell-voltage',
        question: 'In that circuit, what is the voltage across the 100 Ω resistor?',
        explain:
          'About 26 mA flows, so the 100 Ω gets 26 mA × 100 Ω = 2.6 V. The other 0.4 V is lost inside the cell.',
        board: { supply: { def: 'coin-cell' }, parts: [res('load', '+', '-', 100)] },
        target: across('resistor'),
        byHand: 2.6,
      },
      {
        id: 'aa-cell',
        question:
          'A 1.5 V AA cell has only about 0.2 Ω inside. A 10 Ω resistor is joined across it. What current flows?',
        explain: 'The total is 10.2 Ω. 1.5 V ÷ 10.2 Ω is about 0.15 A, or 147 mA.',
        board: {
          supply: { def: 'aa-battery', settings: { voltage: 1.5 } },
          parts: [res('load', '+', '-', 10)],
        },
        target: through('resistor'),
        byHand: 1.5 / 10.2,
      },
      {
        id: 'coin-cell-led',
        question:
          'A red LED and a 47 Ω resistor run from a 3 V coin cell with 15 Ω inside. What current flows?',
        explain:
          'The LED takes about 1.8 V, leaving 1.2 V for 47 + 15 = 62 Ω. 1.2 V ÷ 62 Ω is about 19 mA.',
        board: ledLoop(3, 47, 'red', 'coin-cell'),
        target: through('led'),
        byHand: 1.2 / 62,
      },
      {
        id: 'lipo-load',
        question:
          'A 3.7 V LiPo cell feeds a 100 Ω resistor. Its own resistance is tiny. What current flows?',
        explain: 'With almost nothing inside, it is just 3.7 V ÷ 100 Ω: 37 mA.',
        board: { supply: { def: 'lipo-battery' }, parts: [res('load', '+', '-', 100)] },
        target: through('resistor'),
        byHand: 0.037,
      },
    ],
  },
  {
    id: 'loaded-dividers',
    type: 'predict-output',
    topic,
    title: 'Loaded dividers',
    summary: 'Hang a load on a divider and its middle voltage drops. Work out by how much.',
    questions: [
      {
        id: 'equal-load',
        question:
          'A 10 kΩ resistor sits over a 20 kΩ on 9 V. A 20 kΩ load is joined across the bottom one. What is the voltage at the middle?',
        explain:
          'The bottom resistor and the load in parallel make 10 kΩ. Now top and bottom are equal, so the middle is at 4.5 V, not 6 V.',
        board: {
          parts: [
            res('top', '+', 'mid', 10000),
            res('bottom', 'mid', '-', 20000),
            res('load', 'mid', '-', 20000),
          ],
        },
        target: at('resistor', '2', 10000),
        byHand: 4.5,
      },
      {
        id: 'light-load',
        question:
          'A 2.2 kΩ sits over a 2.2 kΩ on 9 V. A big 100 kΩ load hangs on the middle. What current flows through the load?',
        explain:
          'A big load hardly changes the divider: the middle stays near 4.5 V. 4.5 V ÷ 100 000 Ω is about 0.045 mA (45 µA).',
        board: {
          parts: [
            res('top', '+', 'mid', 2200),
            res('bottom', 'mid', '-', 2200),
            res('load', 'mid', '-', 100000),
          ],
        },
        target: through('resistor', 100000),
        byHand: 0.000045,
      },
      {
        id: 'load-current',
        question:
          'Two 10 kΩ resistors make a divider on 9 V, with a 4.7 kΩ load on the bottom. What current flows through the load?',
        explain:
          'Bottom and load in parallel: 10 × 4.7 ÷ 14.7, about 3.2 kΩ. The middle is at 9 × 3.2 ÷ 13.2, about 2.2 V. 2.2 V ÷ 4700 Ω is about 0.46 mA.',
        board: {
          parts: [
            res('top', '+', 'mid', 10000),
            res('bottom', 'mid', '-', 10000),
            res('load', 'mid', '-', 4700),
          ],
        },
        target: through('resistor', 4700),
        byHand: 0.00046,
      },
      {
        id: 'stiff-divider',
        question:
          'A stiff divider of 1 kΩ over 2 kΩ on 9 V has a 100 kΩ load on its middle. What is the voltage across the load?',
        explain:
          'The divider resistors are much smaller than the load, so it barely changes. The middle stays at about 6 V.',
        board: {
          parts: [
            res('top', '+', 'mid', 1000),
            res('bottom', 'mid', '-', 2000),
            res('load', 'mid', '-', 100000),
          ],
        },
        target: across('resistor', 100000),
        byHand: 6,
      },
    ],
  },
  {
    id: 'bridge-sums',
    type: 'predict-output',
    topic,
    title: 'Bridge sums',
    summary: 'Two dividers side by side make a bridge. Work out the voltage in each middle.',
    questions: [
      {
        id: 'left-middle',
        question:
          'A bridge on 9 V: the left side is 1 kΩ over 2 kΩ. What is the voltage at the left middle?',
        explain: 'The 2 kΩ is two thirds of the total, so the middle is at two thirds of 9 V: 6 V.',
        board: {
          parts: [
            res('left-top', '+', 'left', 1000),
            res('left-bottom', 'left', '-', 2000),
            res('right-top', '+', 'right', 4700),
            res('right-bottom', 'right', '-', 2200),
          ],
        },
        target: at('resistor', '2', 1000),
        byHand: 6,
      },
      {
        id: 'right-middle',
        question: 'The right side is 4.7 kΩ over 2.2 kΩ. What is the voltage at the right middle?',
        explain:
          'The 2.2 kΩ is 2.2 ÷ 6.9 of the total, so the middle is at about 0.32 × 9 V: about 2.9 V.',
        board: {
          parts: [
            res('left-top', '+', 'left', 1000),
            res('left-bottom', 'left', '-', 2000),
            res('right-top', '+', 'right', 4700),
            res('right-bottom', 'right', '-', 2200),
          ],
        },
        target: at('resistor', '2', 4700),
        byHand: 9 * (2.2 / 6.9),
      },
      {
        id: 'balanced',
        question:
          'Now the right side is 2.2 kΩ over 4.4 kΩ, the same ratio as 1 kΩ over 2 kΩ. What is the voltage at the right middle?',
        explain:
          'Same ratio, same voltage: two thirds of 9 V, which is 6 V. Both middles match, so the bridge is balanced.',
        board: {
          parts: [
            res('left-top', '+', 'left', 1000),
            res('left-bottom', 'left', '-', 2000),
            res('right-top', '+', 'right', 2200),
            res('right-bottom', 'right', '-', 4400),
          ],
        },
        target: at('resistor', '2', 2200),
        byHand: 6,
      },
      {
        id: 'bridge-led',
        question:
          'A bridge on 9 V: left is 10 kΩ over 1 kΩ, right is 1 kΩ over 10 kΩ. A yellow LED and 470 Ω join the right middle to the left middle. What current flows through the LED?',
        explain:
          'The right middle is high and the left is low, so the LED lights. Working it out exactly is hard, but the 1 kΩ resistors limit the current to about 2.4 mA.',
        board: bridge,
        target: through('led'),
        tolerance: 0.15,
        byHand: 0.0024,
      },
    ],
  },
  {
    id: 'choosing-led-resistors',
    type: 'predict-output',
    topic,
    title: 'Choosing LED resistors',
    summary: 'Each resistor was chosen for about 20 mA. Check the sums by predicting the current.',
    questions: [
      {
        id: 'red-nine',
        question: 'A red LED runs from 9 V through 360 Ω. What current flows?',
        explain: '(9 − 1.8) V ÷ 360 Ω = 7.2 ÷ 360 = 0.02 A, which is 20 mA.',
        board: ledLoop(9, 360),
        target: through('led'),
        byHand: 0.02,
      },
      {
        id: 'green-five',
        question: 'A green LED runs from 5 V through 150 Ω. What current flows?',
        explain: '(5 − 2) V ÷ 150 Ω = 3 ÷ 150 = 0.02 A: 20 mA.',
        board: ledLoop(5, 150, 'green'),
        target: through('led'),
        byHand: 0.02,
      },
      {
        id: 'blue-nine',
        question: 'A blue LED runs from 9 V through 300 Ω. What current flows?',
        explain: '(9 − 3) V ÷ 300 Ω = 6 ÷ 300 = 0.02 A: 20 mA.',
        board: ledLoop(9, 300, 'blue'),
        target: through('led'),
        byHand: 0.02,
      },
      {
        id: 'yellow-twelve',
        question: 'A yellow LED runs from 12 V through 500 Ω. What current flows?',
        explain: '(12 − 2) V ÷ 500 Ω = 10 ÷ 500 = 0.02 A: 20 mA.',
        board: ledLoop(12, 500, 'yellow'),
        target: through('led'),
        byHand: 0.02,
      },
      {
        id: 'white-usb',
        question: 'A white LED runs from a 5 V USB supply through 100 Ω. What current flows?',
        explain: '(5 − 3) V ÷ 100 Ω = 2 ÷ 100 = 0.02 A: 20 mA.',
        board: ledLoop(5, 100, 'white', 'usb-supply'),
        target: through('led'),
        byHand: 0.02,
      },
    ],
  },
  {
    id: 'bridge-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Bridge faults',
    summary: 'The bridge is out of balance, so its LED should light. Find what stops it.',
    questions: [
      {
        id: 'bridge-balanced',
        question: 'The LED should light, but it stays dark. Which resistor has the wrong value?',
        hint: 'The LED only lights when the two middles are at different voltages.',
        explain:
          'The left top resistor is 1 kΩ, not 10 kΩ. Now both sides match, so the middles sit at the same voltage and the LED gets nothing.',
        board: bridge,
        fault: { type: 'setting', part: 'left-top', setting: 'resistance', value: 1000 },
      },
      {
        id: 'bridge-led-backwards',
        question: 'The bridge is out of balance, but the LED stays dark. What is wrong?',
        hint: 'Which middle is higher? The LED must point from it to the other.',
        explain:
          'The LED is the wrong way round. The right middle is higher, so the LED must point to the left middle.',
        board: bridge,
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'bridge-led-loose',
        question: 'The LED stays dark. Which part is in the wrong place?',
        hint: 'Check that both LED legs share a row with something.',
        explain:
          'One leg of the LED is in a row of its own, so nothing joins it to the left middle.',
        board: bridge,
        fault: { type: 'loosePin', part: 'led', pin: 'cathode' },
      },
      {
        id: 'bridge-right-shorted',
        question: 'The LED stays dark. Which wire is the problem?',
        hint: 'Is there a wire that holds the right middle at 0 V?',
        explain:
          'This wire joins the right middle to the − rail. It is now lower than the left middle, so the LED cannot light.',
        board: bridge,
        fault: {
          type: 'extraWire',
          from: { part: 'right-bottom', pin: '1' },
          to: { part: 'right-bottom', pin: '2' },
        },
      },
    ],
  },
  {
    id: 'junction-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Junction faults',
    summary: 'One resistor feeds two LED paths. Find the mistake that spoils one or both.',
    questions: [
      {
        id: 'main-too-big',
        question: 'Both LEDs are far too dim to see. Which part has the wrong value?',
        hint: 'All the current passes through one resistor first.',
        explain:
          'The main resistor is 100 kΩ, not 100 Ω. All the current must pass through it, so both paths get almost nothing.',
        board: branches,
        fault: { type: 'setting', part: 'main', setting: 'resistance', value: 100000 },
      },
      {
        id: 'green-path-unplugged',
        question: 'The red LED lights, but the green one stays dark. Which wire is wrong?',
        hint: 'Follow the green path back to the − rail.',
        explain:
          'The green LED’s wire is one column away from its leg, so only its path is broken.',
        board: branches,
        fault: { type: 'unplug', wire: { part: 'green', pin: 'cathode' } },
      },
      {
        id: 'main-loose',
        question: 'Neither LED lights. Which part is in the wrong place?',
        hint: 'Where does all the current enter?',
        explain:
          'One leg of the main resistor is in a row of its own. No current reaches the junction, so both paths are dark.',
        board: branches,
        fault: { type: 'loosePin', part: 'main', pin: '2' },
      },
      {
        id: 'red-path-backwards',
        question: 'The green LED lights, but the red one stays dark. What is wrong?',
        hint: 'Check which way the red LED faces.',
        explain:
          'The red LED is the wrong way round. Its path is blocked, but the green path still works.',
        board: branches,
        fault: { type: 'reverse', part: 'red' },
      },
    ],
  },
];
