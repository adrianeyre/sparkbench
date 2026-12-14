/** Quizzes: LEDs and diodes. */
import type { BoardSpec, QuizSpec } from '../types';
import { diode, led, ledWithResistor, part, res } from '../../templates/specs/parts';
import { across, battery, ledLoop, through } from './helpers';

const topic = 'leds-and-diodes';

/** A diode then a 1 kΩ resistor across 9 V. */
const diodeLoop = (def: string): BoardSpec => ({
  supply: battery(9),
  parts: [diode('diode', '+', 'a', def), res('resistor', 'a', '-', 1000)],
});

/** A resistor then a zener (pointing up) across the supply. */
const zenerLoop = (voltage: number, zener: number, load?: number): BoardSpec => ({
  supply: battery(voltage),
  parts: [
    res('resistor', '+', 'z', 1000),
    part('zener', 'zener-diode', { anode: '-', cathode: 'z' }, { voltage: zener }),
    ...(load ? [res('load', 'z', '-', load)] : []),
  ],
});

/** A protecting diode, then a resistor and an LED. */
const guarded = (def: string, supply = 9): BoardSpec => ({
  supply: battery(supply),
  parts: [
    diode('diode', '+', 'safe', def),
    res('resistor', 'safe', 'a', 470),
    led('led', 'a', '-'),
  ],
});

export const LEDS: QuizSpec[] = [
  {
    id: 'find-the-diodes',
    type: 'find-the-part',
    topic,
    title: 'Diodes of every kind',
    summary: 'Diodes let current flow one way. Find each kind on the board.',
    board: {
      parts: [
        diode('silicon', '+', 'a'),
        diode('schottky', 'a', 'b', 'schottky-diode'),
        diode('germanium', 'b', 'c', 'germanium-diode'),
        res('resistor', 'c', 'd', 470),
        led('led', 'd', '-'),
        diode('power', '+', 'e', 'rectifier-diode-3a'),
        res('feed', 'e', 'z', 1000),
        part('zener', 'zener-diode', { anode: '-', cathode: 'z' }, { voltage: 5.1 }),
      ],
    },
    ask: ['schottky', 'led', 'zener', 'silicon', 'power', 'germanium'],
  },
  {
    id: 'find-lights-and-displays',
    type: 'find-the-part',
    topic,
    title: 'Lights and displays',
    summary: 'Find the LED, the colour-mixing LED, the number display and the bridge.',
    board: {
      supply: battery(5),
      parts: [
        res('ra', '+', 'sa', 330),
        res('rb', '+', 'sb', 330),
        part('display', 'seven-segment-cc', { a: 'sa', b: 'sb', com1: '-' }),
        res('rr', '+', 'red', 330),
        part('rgb', 'rgb-led-cc', { red: 'red', common: '-' }),
        part('bridge', 'bridge-rectifier', { ac1: '+', ac2: '-', positive: 'p', negative: 'n' }),
        res('rl', 'p', 'la', 220),
        led('led', 'la', 'n', 'yellow'),
      ],
    },
    ask: ['rgb', 'bridge', 'display', 'led', 'supply'],
  },
  {
    id: 'diode-drops',
    type: 'predict-output',
    topic,
    title: 'Diode drops',
    summary: 'A diode takes a small, nearly fixed voltage. Work out what is left for the rest.',
    questions: [
      {
        id: 'silicon-voltage',
        question:
          'A silicon diode (1N4148) and a 1 kΩ resistor are in series across a 9 V battery. What is the voltage across the diode?',
        explain:
          'A silicon diode that conducts takes about 0.7 V, whatever the battery. The resistor takes the rest.',
        board: diodeLoop('diode'),
        target: across('diode'),
        byHand: 0.7,
      },
      {
        id: 'silicon-current',
        question:
          'A silicon diode and a 1 kΩ resistor are in series across a 9 V battery. What current flows?',
        explain:
          'The diode takes about 0.7 V, so the resistor gets about 8.3 V. Then 8.3 V ÷ 1000 Ω is about 8.3 mA.',
        board: diodeLoop('diode'),
        target: through('resistor'),
        byHand: 0.0083,
      },
      {
        id: 'schottky-voltage',
        question:
          'A Schottky diode and a 1 kΩ resistor are in series across a 9 V battery. What is the voltage across the diode?',
        explain:
          'A Schottky diode is made to waste less voltage. At this small current it takes only about 0.2 V.',
        board: diodeLoop('schottky-diode'),
        target: across('schottky-diode'),
        tolerance: 0.15,
        byHand: 0.2,
      },
      {
        id: 'germanium-voltage',
        question:
          'A germanium diode and a 1 kΩ resistor are in series across a 9 V battery. What is the voltage across the diode?',
        explain:
          'A germanium diode takes less than a silicon one. In this circuit it takes about 0.4 V.',
        board: diodeLoop('germanium-diode'),
        target: across('germanium-diode'),
        tolerance: 0.15,
        byHand: 0.4,
      },
      {
        id: 'two-diodes',
        question:
          'Two silicon diodes and a 1 kΩ resistor are in series across a 9 V battery. What current flows?',
        explain:
          'Each diode takes about 0.7 V, so together they take 1.4 V. The resistor gets about 7.6 V, so 7.6 V ÷ 1000 Ω is about 7.6 mA.',
        board: {
          supply: battery(9),
          parts: [diode('d1', '+', 'a'), diode('d2', 'a', 'b'), res('resistor', 'b', '-', 1000)],
        },
        target: through('resistor'),
        byHand: 0.0076,
      },
      {
        id: 'resistor-share',
        question:
          'A big rectifier diode and a 1 kΩ resistor are in series across a 9 V battery. What is the voltage across the resistor?',
        explain:
          'The rectifier diode is silicon too, so it takes roughly 0.7 V. The resistor gets the rest: about 8.3 V.',
        board: diodeLoop('rectifier-diode-3a'),
        target: across('resistor'),
        byHand: 8.3,
      },
    ],
  },
  {
    id: 'zener-voltages',
    type: 'predict-output',
    topic,
    title: 'Zener voltages',
    summary: 'A zener diode holds its voltage steady. Use that to work out the rest.',
    questions: [
      {
        id: 'zener-holds',
        question:
          'A 1 kΩ resistor feeds a 5.1 V zener diode from a 9 V battery. What is the voltage across the zener?',
        explain:
          'The battery is above 5.1 V, so the zener conducts backwards and holds its own voltage: about 5.1 V.',
        board: zenerLoop(9, 5.1),
        target: across('zener-diode'),
        byHand: 5.1,
      },
      {
        id: 'zener-current',
        question:
          'A 1 kΩ resistor feeds a 5.1 V zener diode from a 9 V battery. What current flows through the resistor?',
        explain: 'The resistor gets 9 − 5.1 = 3.9 V. So 3.9 V ÷ 1000 Ω is 3.9 mA.',
        board: zenerLoop(9, 5.1),
        target: through('resistor', 1000),
        byHand: 0.0039,
      },
      {
        id: 'low-zener',
        question:
          'A 1 kΩ resistor feeds a 3.3 V zener diode from a 9 V battery. What current flows through the resistor?',
        explain: 'The resistor gets 9 − 3.3 = 5.7 V. So 5.7 V ÷ 1000 Ω is 5.7 mA.',
        board: zenerLoop(9, 3.3),
        target: through('resistor', 1000),
        byHand: 0.0057,
      },
      {
        id: 'twelve-volt-feed',
        question:
          'A 1 kΩ resistor feeds a 5.1 V zener diode from a 12 V battery. What is the voltage across the resistor?',
        explain: 'The zener holds 5.1 V. The resistor takes what is left: 12 − 5.1 = 6.9 V.',
        board: zenerLoop(12, 5.1),
        target: across('resistor', 1000),
        byHand: 6.9,
      },
      {
        id: 'zener-load',
        question:
          'A 5.1 V zener diode has a 10 kΩ load resistor across it, fed through 1 kΩ from 9 V. What current flows through the load?',
        explain:
          'The zener holds the load at about 5.1 V. So the load carries 5.1 V ÷ 10 000 Ω, about 0.5 mA.',
        board: zenerLoop(9, 5.1, 10000),
        target: through('resistor', 10000),
        byHand: 0.00051,
      },
    ],
  },
  {
    id: 'leds-in-a-row',
    type: 'predict-output',
    topic,
    title: 'LEDs in a row',
    summary: 'LEDs in series add up their voltages. Work out what is left for the resistor.',
    questions: [
      {
        id: 'two-reds',
        question:
          'Two red LEDs and a 330 Ω resistor are in series across a 9 V battery. What current flows?',
        explain:
          'Each red LED takes about 1.8 V, so both take 3.6 V. The resistor gets 5.4 V, and 5.4 V ÷ 330 Ω is about 16 mA.',
        board: {
          supply: battery(9),
          parts: [res('resistor', '+', 'a', 330), led('led1', 'a', 'b'), led('led2', 'b', '-')],
        },
        target: through('resistor'),
        byHand: 5.4 / 330,
      },
      {
        id: 'red-and-green',
        question:
          'A red LED, a green LED and a 470 Ω resistor are in series across a 9 V battery. What current flows?',
        explain:
          'Red takes about 1.8 V and green about 2 V: 3.8 V in all. The resistor gets 5.2 V, and 5.2 V ÷ 470 Ω is about 11 mA.',
        board: {
          supply: battery(9),
          parts: [
            res('resistor', '+', 'a', 470),
            led('red', 'a', 'b', 'red'),
            led('green', 'b', '-', 'green'),
          ],
        },
        target: through('resistor'),
        byHand: 5.2 / 470,
      },
      {
        id: 'three-reds',
        question:
          'Three red LEDs and a 220 Ω resistor are in series across a 9 V battery. What current flows?',
        explain:
          'Three red LEDs take about 3 × 1.8 = 5.4 V. The resistor gets 3.6 V, and 3.6 V ÷ 220 Ω is about 16 mA.',
        board: {
          supply: battery(9),
          parts: [
            res('resistor', '+', 'a', 220),
            led('led1', 'a', 'b'),
            led('led2', 'b', 'c'),
            led('led3', 'c', '-'),
          ],
        },
        target: through('resistor'),
        byHand: 3.6 / 220,
      },
      {
        id: 'blue-and-red',
        question:
          'A blue LED, a red LED and a 330 Ω resistor are in series across a 9 V battery. What is the voltage across the resistor?',
        explain: 'Blue takes about 3 V and red about 1.8 V. The resistor gets 9 − 4.8 = 4.2 V.',
        board: {
          supply: battery(9),
          parts: [
            res('resistor', '+', 'a', 330),
            led('blue', 'a', 'b', 'blue'),
            led('red', 'b', '-', 'red'),
          ],
        },
        target: across('resistor'),
        byHand: 4.2,
      },
      {
        id: 'own-paths',
        question:
          'Two red LEDs are side by side, each with its own resistor: 1 kΩ and 470 Ω. What current flows through the 1 kΩ resistor?',
        explain:
          'Each LED has its own path from + to −. The 1 kΩ path gets 9 − 1.8 = 7.2 V, so 7.2 V ÷ 1000 Ω is about 7.2 mA.',
        board: {
          supply: battery(9),
          parts: [
            ...ledWithResistor('first', '+', '-', 'red', 1000),
            ...ledWithResistor('second', '+', '-', 'red', 470),
          ],
        },
        target: through('resistor', 1000),
        byHand: 0.0072,
      },
    ],
  },
  {
    id: 'led-colour-voltages',
    type: 'predict-output',
    topic,
    title: 'LED colour voltages',
    summary: 'Each LED colour takes its own voltage. Predict it, then measure.',
    questions: [
      {
        id: 'red',
        question:
          'A red LED is lit through a 470 Ω resistor from 9 V. What is the voltage across the LED?',
        explain: 'A lit red LED takes about 1.8 V. This hardly changes with the current.',
        board: ledLoop(9, 470, 'red'),
        target: across('led'),
        byHand: 1.8,
      },
      {
        id: 'yellow',
        question:
          'A yellow LED is lit through a 470 Ω resistor from 9 V. What is the voltage across the LED?',
        explain: 'A lit yellow LED takes about 2 V, a little more than red.',
        board: ledLoop(9, 470, 'yellow'),
        target: across('led'),
        byHand: 2,
      },
      {
        id: 'green',
        question:
          'A green LED is lit through a 470 Ω resistor from 9 V. What is the voltage across the LED?',
        explain: 'A lit green LED takes about 2 V.',
        board: ledLoop(9, 470, 'green'),
        target: across('led'),
        byHand: 2,
      },
      {
        id: 'blue',
        question:
          'A blue LED is lit through a 470 Ω resistor from 9 V. What is the voltage across the LED?',
        explain: 'Blue light needs more energy, so a blue LED takes about 3 V.',
        board: ledLoop(9, 470, 'blue'),
        target: across('led'),
        byHand: 3,
      },
      {
        id: 'white-resistor',
        question:
          'A white LED and a 150 Ω resistor are in series across a 5 V battery. What is the voltage across the resistor?',
        explain: 'A white LED takes about 3 V, like blue. The resistor gets the rest: 5 − 3 = 2 V.',
        board: ledLoop(5, 150, 'white'),
        target: across('resistor'),
        byHand: 2,
      },
    ],
  },
  {
    id: 'led-faults',
    type: 'spot-the-fault',
    topic,
    title: 'LED faults',
    summary: 'LEDs that stay dark or burn out. Find the one mistake in each circuit.',
    questions: [
      {
        id: 'one-dark',
        question: 'Two LEDs should light, but the green one stays dark. What is wrong?',
        hint: 'An LED only works one way round. Which leg is the longer one?',
        explain:
          'The green LED is the wrong way round, so it blocks the current. The red LED has its own path, so it still lights.',
        board: {
          parts: [
            ...ledWithResistor('red', '+', '-', 'red'),
            ...ledWithResistor('green', '+', '-', 'green'),
          ],
        },
        fault: { type: 'reverse', part: 'green' },
      },
      {
        id: 'legs-together',
        question: 'The blue LED stays dark, though the resistor is fine. Which part is wrong?',
        hint: 'Where are the two legs of the LED? Holes in one row of five are joined.',
        explain:
          'Both LED legs are in the same row, so the board joins them. The current goes round the LED instead of through it.',
        board: ledLoop(9, 330, 'blue'),
        fault: { type: 'sameStrip', part: 'led', pin: 'anode', to: 'cathode' },
      },
      {
        id: 'cathode-to-plus',
        question: 'The LED stays dark. Which wire goes to the wrong rail?',
        hint: 'The LED’s short leg must lead back to the − rail.',
        explain:
          'The wire from the LED’s short leg goes to the + rail. Both ends of the loop are at +, so no current flows.',
        board: ledLoop(9, 470, 'yellow'),
        fault: { type: 'otherRail', wire: { part: 'led', pin: 'cathode' } },
      },
      {
        id: 'blue-no-resistor',
        question: 'The blue LED flashes and dies. Which wire caused it?',
        hint: 'Is anything letting the current skip past the resistor?',
        explain:
          'This wire joins the + rail straight to the LED. The current skips the resistor, so nothing limits it and the LED burns out.',
        board: ledLoop(9, 470, 'blue'),
        fault: { type: 'extraWire', from: '+', to: { part: 'led', pin: 'anode' } },
      },
      {
        id: 'tiny-for-blue',
        question: 'The white LED glows brightly for a moment, then dies. Which part is wrong?',
        hint: 'Check the value of the resistor.',
        explain:
          'The resistor is only 10 Ω. That lets far too much current through the LED. About 330 Ω suits a white LED on 9 V.',
        board: ledLoop(9, 330, 'white'),
        fault: { type: 'setting', part: 'resistor', setting: 'resistance', value: 10 },
      },
    ],
  },
  {
    id: 'diode-direction',
    type: 'spot-the-fault',
    topic,
    title: 'Which way round?',
    summary: 'Every diode here should let current through. Find the one that blocks it.',
    questions: [
      {
        id: 'guard-silicon',
        question: 'A diode protects this LED, but the LED stays dark. What is wrong?',
        hint: 'The diode’s stripe (its cathode) should face away from the + rail.',
        explain:
          'The diode is the wrong way round, so it blocks the current. That is what it is for: it only lets current flow one way.',
        board: guarded('diode'),
        fault: { type: 'reverse', part: 'diode' },
      },
      {
        id: 'guard-schottky',
        question: 'A Schottky diode guards this LED, but the LED stays dark. What is wrong?',
        hint: 'A Schottky diode is still a diode. Which way does its stripe face?',
        explain:
          'The Schottky diode is turned round. It blocks the current, just as it would if the battery were put in backwards.',
        board: guarded('schottky-diode'),
        fault: { type: 'reverse', part: 'diode' },
      },
      {
        id: 'guard-power',
        question: 'A big rectifier diode feeds this LED, but the LED stays dark. What is wrong?',
        hint: 'Look at the stripe on the big black diode.',
        explain:
          'The rectifier diode faces the wrong way and blocks the current. Turn it round and the LED lights.',
        board: guarded('rectifier-diode-3a'),
        fault: { type: 'reverse', part: 'diode' },
      },
      {
        id: 'two-in-a-row',
        question:
          'Two diodes are in series before the LED. The LED stays dark. Which part is wrong?',
        hint: 'Both stripes should point the same way, towards the LED.',
        explain:
          'The germanium diode is the wrong way round. One blocked diode is enough to stop all the current in a series loop.',
        board: {
          parts: [
            diode('silicon', '+', 'a'),
            diode('germanium', 'a', 'b', 'germanium-diode'),
            res('resistor', 'b', 'c', 470),
            led('led', 'c', '-'),
          ],
        },
        fault: { type: 'reverse', part: 'germanium' },
      },
      {
        id: 'diode-loose',
        question: 'The LED stays dark, and every part faces the right way. Which part is wrong?',
        hint: 'Check that each leg shares a row with the next part.',
        explain:
          'One leg of the diode is in a row of its own. Nothing joins it to the resistor, so the loop is broken.',
        board: guarded('diode'),
        fault: { type: 'loosePin', part: 'diode', pin: 'cathode' },
      },
    ],
  },
  {
    id: 'light-string-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Light string faults',
    summary: 'Strings of LEDs in series and side by side. Find the mistake that spoils them.',
    questions: [
      {
        id: 'middle-backwards',
        question: 'Three LEDs are in series, and all of them stay dark. Which part is wrong?',
        hint: 'In series, one blocked LED stops the current for all of them.',
        explain:
          'The middle LED is the wrong way round. It blocks the only path, so no LED in the string can light.',
        board: {
          parts: [
            res('resistor', '+', 'a', 220),
            led('first', 'a', 'b', 'red'),
            led('middle', 'b', 'c', 'yellow'),
            led('last', 'c', '-', 'red'),
          ],
        },
        fault: { type: 'reverse', part: 'middle' },
      },
      {
        id: 'side-unplugged',
        question: 'Three LEDs sit side by side. One stays dark. Which wire is wrong?',
        hint: 'Each LED has its own path. Follow the dark one back to the − rail.',
        explain:
          'The wire from the dark LED is one column away from its leg. Its own path is broken, but the others still work.',
        board: {
          parts: [
            ...ledWithResistor('red', '+', '-', 'red'),
            ...ledWithResistor('yellow', '+', '-', 'yellow'),
            ...ledWithResistor('green', '+', '-', 'green'),
          ],
        },
        fault: { type: 'unplug', wire: { part: 'yellow', pin: 'cathode' } },
      },
      {
        id: 'string-shorted',
        question: 'Two LEDs in series stay dark. Which wire is the problem?',
        hint: 'Look for a wire that joins the + rail straight to the − rail.',
        explain:
          'This wire joins + to − with nothing in between. It is a short circuit, so the LEDs get no current.',
        board: {
          parts: [res('resistor', '+', 'a', 330), led('led1', 'a', 'b'), led('led2', 'b', '-')],
        },
        fault: { type: 'extraWire', from: '+', to: '-' },
      },
      {
        id: 'too-many',
        question:
          'Two blue LEDs are in series on a 9 V battery. They stay dark. Which part is wrong?',
        hint: 'Each blue LED takes about 3 V. How much is left for the resistor?',
        explain:
          'The resistor is 100 kΩ, so almost no current flows. Two blue LEDs take about 6 V, leaving only 3 V for the resistor. About 220 Ω lets a good current through.',
        board: {
          parts: [
            res('resistor', '+', 'a', 220),
            led('led1', 'a', 'b', 'blue'),
            led('led2', 'b', '-', 'blue'),
          ],
        },
        fault: { type: 'setting', part: 'resistor', setting: 'resistance', value: 100000 },
      },
      {
        id: 'skipped-led',
        question: 'Two LEDs are in series, but only one lights. Which wire is the problem?',
        hint: 'Is there a wire across the legs of the dark LED?',
        explain:
          'This wire joins both legs of the dark LED, so the current goes round it. The other LED still lights.',
        board: {
          parts: [
            res('resistor', '+', 'a', 470),
            led('red', 'a', 'b'),
            led('green', 'b', '-', 'green'),
          ],
        },
        fault: {
          type: 'extraWire',
          from: { part: 'green', pin: 'anode' },
          to: { part: 'green', pin: 'cathode' },
        },
      },
    ],
  },
];
