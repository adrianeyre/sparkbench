/** Quizzes: Basics. */
import type { QuizSpec } from '../types';
import { button, led, part, res, toggle } from '../../templates/specs/parts';
import { across, battery, ledLoop, through } from './helpers';

const topic = 'basics';

export const BASICS: QuizSpec[] = [
  {
    id: 'find-first-circuit-parts',
    type: 'find-the-part',
    topic,
    title: 'First circuit parts',
    summary: 'Find the parts you meet first: a battery, a switch, a button and more.',
    board: {
      parts: [
        toggle('switch', '+', 'feed', true),
        res('resistor', 'feed', 'a', 470),
        led('led', 'a', '-'),
        button('button', '+', 'bell'),
        part('buzzer', 'active-buzzer', { positive: 'bell', negative: '-' }),
      ],
    },
    ask: ['led', 'supply', 'switch', 'resistor', 'buzzer', 'button'],
  },
  {
    id: 'find-power-and-motion',
    type: 'find-the-part',
    topic: 'motors-and-movement',
    title: 'Power and motion',
    summary: 'Find the parts that power a circuit, keep it safe and make things move.',
    board: {
      supply: { def: 'battery-pack-4aa' },
      parts: [
        part('fuse', 'fuse', { '1': '+', '2': 'safe' }, { rating: 0.5 }),
        toggle('switch', 'safe', 'feed', true),
        part('motor', 'dc-motor', { positive: 'feed', negative: '-' }),
        part('shaker', 'vibration-motor', { positive: 'feed', negative: '-' }),
        res('resistor', 'safe', 'a', 220),
        led('led', 'a', '-', 'green'),
      ],
    },
    ask: ['motor', 'fuse', 'supply', 'shaker', 'switch', 'led'],
  },
  {
    id: 'ohms-law-warm-up',
    type: 'predict-output',
    topic,
    title: "Ohm's law warm-up",
    summary: 'One resistor and one battery. Work out the current before you run it.',
    questions: [
      {
        id: 'nine-volts-1k',
        question: 'A 1 kΩ resistor is joined across a 9 V battery. What current flows?',
        explain:
          'Current is voltage divided by resistance. 9 V ÷ 1000 Ω is 0.009 A, which is 9 mA.',
        board: { supply: battery(9), parts: [res('resistor', '+', '-', 1000)] },
        target: through('resistor'),
        byHand: 0.009,
      },
      {
        id: 'six-volts-2k',
        question: 'A 2 kΩ resistor is joined across a 6 V battery. What current flows?',
        explain: '6 V ÷ 2000 Ω is 0.003 A, which is 3 mA.',
        board: { supply: battery(6), parts: [res('resistor', '+', '-', 2000)] },
        target: through('resistor'),
        byHand: 0.003,
      },
      {
        id: 'twelve-volts-4k7',
        question: 'A 4.7 kΩ resistor is joined across a 12 V battery. What current flows?',
        explain: '12 V ÷ 4700 Ω is about 0.0026 A, which is about 2.6 mA.',
        board: { supply: battery(12), parts: [res('resistor', '+', '-', 4700)] },
        target: through('resistor'),
        byHand: 0.0026,
      },
      {
        id: 'five-volts-220',
        question: 'A 220 Ω resistor is joined across a 5 V battery. What current flows?',
        explain: '5 V ÷ 220 Ω is about 0.023 A, which is about 23 mA.',
        board: { supply: battery(5), parts: [res('resistor', '+', '-', 220)] },
        target: through('resistor'),
        byHand: 0.023,
      },
      {
        id: 'nine-volts-10k',
        question: 'A 10 kΩ resistor is joined across a 9 V battery. What current flows?',
        explain:
          '9 V ÷ 10 000 Ω is 0.0009 A, which is 0.9 mA. A bigger resistor lets less current through.',
        board: { supply: battery(9), parts: [res('resistor', '+', '-', 10000)] },
        target: through('resistor'),
        byHand: 0.0009,
      },
      {
        id: 'voltage-across',
        question:
          'A 3.3 kΩ resistor is the only part across a 9 V battery. What is the voltage across it?',
        explain:
          'The resistor is the only part, so it gets all of the battery voltage: 9 V. Its size changes the current, not the voltage.',
        board: { supply: battery(9), parts: [res('resistor', '+', '-', 3300)] },
        target: across('resistor'),
        byHand: 9,
      },
    ],
  },
  {
    id: 'led-current-check',
    type: 'predict-output',
    topic,
    title: 'LED current check',
    summary: 'Each LED has a resistor. Work out how much current it gets.',
    questions: [
      {
        id: 'red-nine-volts',
        question:
          'A red LED and a 470 Ω resistor are in series across a 9 V battery. What current flows?',
        explain:
          'A red LED takes about 1.8 V, so the resistor gets about 9 − 1.8 = 7.2 V. Then 7.2 V ÷ 470 Ω is about 15 mA.',
        board: ledLoop(9, 470),
        target: through('led'),
        byHand: 7.2 / 470,
      },
      {
        id: 'red-five-volts',
        question:
          'A red LED and a 220 Ω resistor are in series across a 5 V battery. What current flows?',
        explain: 'The resistor gets about 5 − 1.8 = 3.2 V. Then 3.2 V ÷ 220 Ω is about 15 mA.',
        board: ledLoop(5, 220),
        target: through('led'),
        byHand: 3.2 / 220,
      },
      {
        id: 'green-nine-volts',
        question:
          'A green LED and a 1 kΩ resistor are in series across a 9 V battery. What current flows?',
        explain:
          'A green LED takes about 2 V, so the resistor gets about 7 V. Then 7 V ÷ 1000 Ω is about 7 mA.',
        board: ledLoop(9, 1000, 'green'),
        target: through('led'),
        byHand: 0.007,
      },
      {
        id: 'yellow-five-volts',
        question:
          'A yellow LED and a 330 Ω resistor are in series across a 5 V battery. What current flows?',
        explain:
          'A yellow LED takes about 2 V, so the resistor gets about 3 V. Then 3 V ÷ 330 Ω is about 9 mA.',
        board: ledLoop(5, 330, 'yellow'),
        target: through('led'),
        byHand: 3 / 330,
      },
      {
        id: 'blue-nine-volts',
        question:
          'A blue LED and a 680 Ω resistor are in series across a 9 V battery. What current flows?',
        explain:
          'A blue LED takes about 3 V, so the resistor gets about 6 V. Then 6 V ÷ 680 Ω is about 9 mA.',
        board: ledLoop(9, 680, 'blue'),
        target: through('led'),
        byHand: 6 / 680,
      },
      {
        id: 'white-usb',
        question:
          'A white LED and a 220 Ω resistor are powered from a 5 V USB supply. What current flows?',
        explain:
          'A white LED takes about 3 V, so the resistor gets about 2 V. Then 2 V ÷ 220 Ω is about 9 mA.',
        board: ledLoop(5, 220, 'white', 'usb-supply'),
        target: through('led'),
        byHand: 2 / 220,
      },
    ],
  },
  {
    id: 'broken-torch',
    type: 'spot-the-fault',
    topic,
    title: 'Broken torch',
    summary: 'Each little light has one mistake. Find the part or wire that is wrong.',
    questions: [
      {
        id: 'loose-leg',
        question: 'The LED stays dark. Which part is not pushed in the right place?',
        hint: 'Look at both legs of each part. Does every leg share a row with something?',
        explain:
          'One leg of the LED sits in a row on its own. Nothing else is in that row, so the loop is broken and no current flows.',
        board: ledLoop(9, 470),
        fault: { type: 'loosePin', part: 'led', pin: 'cathode' },
      },
      {
        id: 'switch-off',
        question: 'Everything is joined up, but the LED stays dark. Which part is wrong?',
        hint: 'Select each part and look at its settings.',
        explain:
          'The switch is off, so the loop is open. Turn the switch on and current can flow through the LED.',
        board: {
          parts: [
            toggle('switch', '+', 'feed', true),
            res('resistor', 'feed', 'a', 470),
            led('led', 'a', '-'),
          ],
        },
        fault: { type: 'setting', part: 'switch', setting: 'on', value: false },
      },
      {
        id: 'one-led-backwards',
        question: 'Two LEDs are in series, but neither one lights. Which part is wrong?',
        hint: 'In series, one blocked part stops the current for all of them.',
        explain:
          'The green LED is the wrong way round, so it blocks the current. In series there is only one path, so the red LED goes dark too.',
        board: {
          parts: [
            res('resistor', '+', 'a', 330),
            led('red', 'a', 'b', 'red'),
            led('green', 'b', '-', 'green'),
          ],
        },
        fault: { type: 'reverse', part: 'green' },
      },
      {
        id: 'unplugged-minus',
        question: 'The LED stays dark. Which wire is in the wrong place?',
        hint: 'Follow the path back to the − rail. Is every wire in the right row?',
        explain:
          'The black wire sits one row away from the LED leg. Holes in different rows are not joined, so the loop is open.',
        board: ledLoop(9, 470),
        fault: { type: 'unplug', wire: { part: 'led', pin: 'cathode' } },
      },
      {
        id: 'huge-resistor',
        question:
          'The LED seems dark, even though it is joined up the right way. Which part is wrong?',
        hint: 'Check the value of each part. Is one far too big?',
        explain:
          'The resistor is 1 MΩ. It lets only a tiny current through, far too little to light the LED. About 470 Ω is right for 9 V.',
        board: ledLoop(9, 470),
        fault: { type: 'setting', part: 'resistor', setting: 'resistance', value: 1000000 },
      },
      {
        id: 'wire-across-led',
        question: 'The LED stays dark. Which wire is the problem?',
        hint: 'Look for a wire that joins both legs of the LED.',
        explain:
          'This wire joins the two legs of the LED. The current takes the easy path through the wire and skips the LED.',
        board: ledLoop(9, 470),
        fault: {
          type: 'extraWire',
          from: { part: 'led', pin: 'anode' },
          to: { part: 'led', pin: 'cathode' },
        },
      },
    ],
  },
  {
    id: 'motor-and-buzzer-faults',
    type: 'spot-the-fault',
    topic: 'motors-and-movement',
    title: 'Motor and buzzer faults',
    summary: 'Motors and buzzers that stay still and quiet. Find the one mistake in each.',
    questions: [
      {
        id: 'motor-unplugged',
        question: 'The switch is on, but the motor does not spin. Which wire is wrong?',
        hint: 'Follow the path from the motor back to the − rail.',
        explain:
          'The wire from the motor sits in a row on its own, one column away. The loop is open, so no current reaches the motor.',
        board: {
          supply: { def: 'battery-pack-4aa' },
          parts: [
            toggle('switch', '+', 'feed', true),
            part('motor', 'dc-motor', { positive: 'feed', negative: '-' }),
          ],
        },
        fault: { type: 'unplug', wire: { part: 'motor', pin: 'negative' } },
      },
      {
        id: 'motor-switch-off',
        question: 'All the wires are right, but the motor does not spin. Which part is wrong?',
        hint: 'Select each part and look at its settings.',
        explain: 'The switch is off, so the loop is open. Turn it on and the motor spins.',
        board: {
          supply: { def: 'battery-pack-4aa' },
          parts: [
            toggle('switch', '+', 'feed', true),
            part('motor', 'dc-motor', { positive: 'feed', negative: '-' }),
          ],
        },
        fault: { type: 'setting', part: 'switch', setting: 'on', value: false },
      },
      {
        id: 'buzzer-both-plus',
        question: 'The buzzer stays quiet. Which wire goes to the wrong rail?',
        hint: 'Follow the black wire. Which rail does it go to?',
        explain:
          'The wire from the buzzer goes to the + rail, not the − rail. Both legs are at the same voltage, so no current flows.',
        board: {
          parts: [
            toggle('switch', '+', 'feed', true),
            part('buzzer', 'active-buzzer', { positive: 'feed', negative: '-' }),
          ],
        },
        fault: { type: 'otherRail', wire: { part: 'buzzer', pin: 'negative' } },
      },
      {
        id: 'battery-short',
        question: 'The motor does not spin and the battery gets hot. Which wire is the problem?',
        hint: 'Look for a wire that joins the + rail straight to the − rail.',
        explain:
          'This wire joins + to − with nothing in between. It is a short circuit: the current takes the easy path and the motor gets none.',
        board: {
          supply: { def: 'battery-pack-4aa' },
          parts: [
            toggle('switch', '+', 'feed', true),
            part('motor', 'dc-motor', { positive: 'feed', negative: '-' }),
          ],
        },
        fault: { type: 'extraWire', from: '+', to: '-' },
      },
      {
        id: 'shaker-loose',
        question: 'The little vibration motor does not shake. Which part is in the wrong place?',
        hint: 'Check that every leg shares a row with a wire.',
        explain:
          'One leg of the vibration motor is in a row of its own. Nothing joins it to the battery, so no current flows.',
        board: {
          supply: { def: 'aa-battery', settings: { voltage: 1.5 } },
          parts: [
            toggle('switch', '+', 'feed', true),
            part('shaker', 'vibration-motor', { positive: 'feed', negative: '-' }),
          ],
        },
        fault: { type: 'loosePin', part: 'shaker', pin: 'positive' },
      },
    ],
  },
];
