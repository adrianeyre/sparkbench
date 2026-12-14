/** Backfill Quizzes: #296 LEDs and diodes (ADR-0099). */
import type { BoardSpec, QuizSpec } from '../../types';
import { diode, led, part, res } from '../../../templates/specs/parts';
import { across, battery, through } from '../helpers';

const topic = 'leds-and-diodes';

const DC_18 = { def: 'dc-supply', settings: { voltage: 18 } } as const;

/** A diode of any kind, then a 1 kΩ resistor, across 9 V. */
const diodeLoop = (def: string): BoardSpec => ({
  supply: battery(9),
  parts: [diode('diode', '+', 'a', def), res('resistor', 'a', '-', 1000)],
});

/** A 1 kΩ resistor feeds a fixed Zener (cathode up) from 18 V. */
const zenerFixed = (def: string): BoardSpec => ({
  supply: DC_18,
  parts: [res('resistor', '+', 'z', 1000), diode('zener', '-', 'z', def)],
});

/** A resistor and any LED in series across 5 V. */
const lampLoop = (def: string, settings?: Record<string, string>): BoardSpec => ({
  supply: battery(5),
  parts: [
    res('resistor', '+', 'a', 330),
    part('lamp', def, { anode: 'a', cathode: '-' }, settings),
  ],
});

/** A guard diode, a resistor and an LED. */
const guard = (def: string): BoardSpec => ({
  supply: battery(9),
  parts: [
    diode('diode', '+', 'safe', def),
    res('resistor', 'safe', 'a', 470),
    led('led', 'a', '-'),
  ],
});

export const LEDS: QuizSpec[] = [
  {
    id: 'find-look-alike-leds',
    type: 'find-the-part',
    topic,
    title: 'Look-alike LEDs',
    summary: 'LEDs come in many sizes and kinds. Find each one on the board.',
    board: {
      supply: battery(5),
      parts: [
        res('r1', '+', 'a1', 330),
        part('small', 'led-3mm', { anode: 'a1', cathode: '-' }, { colour: 'red' }),
        res('r2', '+', 'a2', 330),
        part('big', 'led-10mm', { anode: 'a2', cathode: '-' }, { colour: 'green' }),
        res('r3', '+', 'a3', 330),
        part('bright', 'led-superbright', { anode: 'a3', cathode: '-' }, { colour: 'white' }),
        res('r4', '+', 'a4', 330),
        part('infrared', 'infrared-led', { anode: 'a4', cathode: '-' }),
        res('r5', '+', 'a5', 330),
        part('ultraviolet', 'uv-led', { anode: 'a5', cathode: '-' }),
        res('r6', '+', 'a6', 330),
        part('twin', 'bicolour-led', { anode: 'a6', cathode: '-' }),
      ],
    },
    ask: ['infrared', 'twin', 'big', 'ultraviolet', 'bright', 'small'],
  },
  {
    id: 'find-look-alike-diodes',
    type: 'find-the-part',
    topic,
    title: 'Look-alike diodes',
    summary: 'Silicon, fast, Schottky and germanium diodes look much the same. Find each one.',
    board: {
      parts: [
        diode('d4004', '+', 'a', 'diode-1n4004'),
        diode('d4007', 'a', 'b', 'diode-1n4007'),
        diode('d914', 'b', 'c', 'diode-1n914'),
        diode('fast', 'c', 'd', 'fast-diode-uf4007'),
        diode('d5822', 'd', 'e', 'schottky-diode-1n5822'),
        diode('bat85', 'e', 'f', 'schottky-diode-bat85'),
        diode('germanium', 'f', 'g', 'germanium-diode'),
        res('resistor', 'g', 'h', 470),
        led('led', 'h', '-'),
      ],
    },
    ask: ['d4004', 'd4007', 'd914', 'fast', 'd5822', 'bat85', 'germanium'],
  },
  {
    id: 'find-zeners-and-bridges',
    type: 'find-the-part',
    topic,
    title: 'Zeners and bridges',
    summary: 'Find each Zener diode, the TVS diode and the big bridge rectifier.',
    board: {
      supply: DC_18,
      parts: [
        res('r1', '+', 'z1', 1000),
        diode('z3v3', '-', 'z1', 'zener-3v3'),
        res('r2', '+', 'z2', 1000),
        diode('z4v7', '-', 'z2', 'zener-4v7'),
        res('r3', '+', 'z3', 1000),
        diode('z5v1', '-', 'z3', 'zener-5v1'),
        res('r4', '+', 'z4', 1000),
        diode('z6v2', '-', 'z4', 'zener-6v2'),
        res('r5', '+', 'z5', 1000),
        diode('z9v1', '-', 'z5', 'zener-9v1'),
        res('r6', '+', 'z6', 1000),
        diode('z12', '-', 'z6', 'zener-12v'),
        res('r7', '+', 'z7', 1000),
        diode('tvs', '-', 'z7', 'tvs-diode'),
      ],
    },
    ask: ['z3v3', 'z4v7', 'z5v1', 'z6v2', 'z9v1', 'z12', 'tvs'],
  },
  {
    id: 'find-displays-and-bars',
    type: 'find-the-part',
    topic,
    title: 'Displays and bars',
    summary: 'Find the number displays, the colour-mixing LED, the bar graph and the big bridge.',
    board: {
      supply: battery(5),
      parts: [
        part('red-anode', 'seven-segment-ca', { com1: '+', a: 'ra' }),
        res('r1', 'ra', '-', 330),
        part('green-cathode', 'seven-segment-green-cc', { com1: '-', a: 'gc' }),
        res('r2', '+', 'gc', 330),
        part('green-anode', 'seven-segment-green-ca', { com1: '+', a: 'ga' }),
        res('r3', 'ga', '-', 330),
        part('rgb', 'rgb-led-ca', { common: '+', red: 'rr' }),
        res('r4', 'rr', '-', 330),
        part('bar', 'led-bar-graph', { '1': 'b1', '20': '-', '19': '-' }),
        res('r5', '+', 'b1', 330),
        part('bridge', 'bridge-rectifier-4a', { ac1: '+', ac2: '-', positive: 'p', negative: 'n' }),
        res('r6', 'p', 'la', 220),
        led('led', 'la', 'n', 'yellow'),
      ],
    },
    ask: ['red-anode', 'green-cathode', 'green-anode', 'rgb', 'bar', 'bridge'],
  },
  {
    id: 'diode-family-drops',
    type: 'predict-output',
    topic,
    title: 'Which diode drops what?',
    summary: 'Each kind of diode takes a different voltage. Work out what each one uses.',
    questions: [
      {
        id: 'd1n4004-voltage',
        question:
          'A 1N4004 diode and a 1 kΩ resistor are in series across a 9 V battery. What is the voltage across the diode?',
        explain:
          'A silicon rectifier diode takes about 0.7 V when it conducts. The resistor takes the rest.',
        board: diodeLoop('diode-1n4004'),
        target: across('diode-1n4004'),
        byHand: 0.7,
      },
      {
        id: 'd1n4007-current',
        question:
          'A 1N4007 diode and a 1 kΩ resistor are in series across a 9 V battery. What current flows?',
        explain:
          'The 1N4007 takes about 0.7 V, so the resistor gets about 8.3 V. Then 8.3 V ÷ 1000 Ω is about 8.3 mA.',
        board: diodeLoop('diode-1n4007'),
        target: through('resistor', 1000),
        byHand: 0.0083,
      },
      {
        id: 'd1n914-voltage',
        question:
          'A 1N914 signal diode and a 1 kΩ resistor are in series across a 9 V battery. What is the voltage across the diode?',
        explain:
          'A small signal diode is a silicon diode too. At this small current it takes about 0.65 V.',
        board: diodeLoop('diode-1n914'),
        target: across('diode-1n914'),
        tolerance: 0.15,
        byHand: 0.65,
      },
      {
        id: 'uf4007-voltage',
        question:
          'A UF4007 fast diode and a 1 kΩ resistor are in series across a 9 V battery. What is the voltage across the diode?',
        explain:
          'A fast diode is made of silicon, so it still takes about 0.7 V. What makes it special is how quickly it can switch off.',
        board: diodeLoop('fast-diode-uf4007'),
        target: across('fast-diode-uf4007'),
        tolerance: 0.15,
        byHand: 0.7,
      },
      {
        id: 'd1n5822-voltage',
        question:
          'A 1N5822 Schottky diode and a 1 kΩ resistor are in series across a 9 V battery. What is the voltage across the diode?',
        explain:
          'A Schottky diode is made to waste less voltage. At this small current it takes only about 0.15 V.',
        board: diodeLoop('schottky-diode-1n5822'),
        target: across('schottky-diode-1n5822'),
        tolerance: 0.15,
        byHand: 0.15,
      },
      {
        id: 'bat85-current',
        question:
          'A BAT85 Schottky diode and a 1 kΩ resistor are in series across a 9 V battery. What current flows?',
        explain:
          'The BAT85 takes about 0.3 V, so the resistor gets about 8.7 V. Then 8.7 V ÷ 1000 Ω is about 8.7 mA.',
        board: diodeLoop('schottky-diode-bat85'),
        target: through('resistor', 1000),
        tolerance: 0.05,
        byHand: 0.0087,
      },
      {
        id: 'germanium-current',
        question:
          'A germanium diode and a 1 kΩ resistor are in series across a 9 V battery. What current flows?',
        explain:
          'A germanium diode takes about 0.4 V here, so the resistor gets about 8.6 V. Then 8.6 V ÷ 1000 Ω is about 8.6 mA.',
        board: diodeLoop('germanium-diode'),
        target: through('resistor', 1000),
        tolerance: 0.05,
        byHand: 0.0086,
      },
    ],
  },
  {
    id: 'zener-holds',
    type: 'predict-output',
    topic,
    title: 'What does each Zener hold?',
    summary: 'Each Zener diode holds its own voltage. Say what each one holds on an 18 V supply.',
    questions: [
      {
        id: 'z3v3',
        question:
          'A 1 kΩ resistor feeds a 3.3 V Zener diode from an 18 V supply. What is the voltage across the Zener?',
        explain:
          'The supply is far above 3.3 V, so the Zener conducts backwards and holds about 3.3 V.',
        board: zenerFixed('zener-3v3'),
        target: across('zener-3v3'),
        byHand: 3.3,
      },
      {
        id: 'z4v7',
        question:
          'A 1 kΩ resistor feeds a 4.7 V Zener diode from an 18 V supply. What current flows through the Zener?',
        explain:
          'The Zener holds 4.7 V, so the resistor has 18 − 4.7 = 13.3 V across it. Then 13.3 V ÷ 1000 Ω is 13.3 mA, and it all goes through the Zener.',
        board: zenerFixed('zener-4v7'),
        target: through('zener-4v7'),
        byHand: 0.0133,
      },
      {
        id: 'z5v1',
        question:
          'A 1 kΩ resistor feeds a 5.1 V Zener diode from an 18 V supply. What is the voltage across the Zener?',
        explain: 'The Zener holds its own voltage: about 5.1 V.',
        board: zenerFixed('zener-5v1'),
        target: across('zener-5v1'),
        byHand: 5.1,
      },
      {
        id: 'z6v2',
        question:
          'A 1 kΩ resistor feeds a 6.2 V Zener diode from an 18 V supply. What is the voltage across the resistor?',
        explain: 'The Zener holds 6.2 V. The resistor takes what is left: 18 − 6.2 = 11.8 V.',
        board: zenerFixed('zener-6v2'),
        target: across('resistor', 1000),
        byHand: 11.8,
      },
      {
        id: 'z9v1',
        question:
          'A 1 kΩ resistor feeds a 9.1 V Zener diode from an 18 V supply. What current flows through the Zener?',
        explain: 'The resistor has 18 − 9.1 = 8.9 V across it. Then 8.9 V ÷ 1000 Ω is 8.9 mA.',
        board: zenerFixed('zener-9v1'),
        target: through('zener-9v1'),
        byHand: 0.0089,
      },
      {
        id: 'z12',
        question:
          'A 1 kΩ resistor feeds a 12 V Zener diode from an 18 V supply. What is the voltage across the Zener?',
        explain: 'The Zener holds its own voltage: about 12 V.',
        board: zenerFixed('zener-12v'),
        target: across('zener-12v'),
        tolerance: 0.12,
        byHand: 12,
      },
      {
        id: 'tvs',
        question:
          'A 1 kΩ resistor feeds a TVS diode from an 18 V supply. What is the voltage across the TVS diode?',
        explain:
          'A TVS diode is a tough Zener that clamps at about 15 V. The supply is above that, so it holds about 15 V.',
        board: zenerFixed('tvs-diode'),
        target: across('tvs-diode'),
        tolerance: 0.12,
        byHand: 15,
      },
    ],
  },
  {
    id: 'led-kinds-currents',
    type: 'predict-output',
    topic,
    title: 'LED kinds and their currents',
    summary: 'Every kind of LED uses a different voltage. Work out the current in each.',
    questions: [
      {
        id: 'small-red',
        question:
          'A 330 Ω resistor and a 3 mm red LED are in series across a 5 V battery. What current flows? (A red LED uses about 1.9 V.)',
        explain: 'The resistor gets 5 − 1.9 = 3.1 V. Then 3.1 V ÷ 330 Ω is about 9.4 mA.',
        board: lampLoop('led-3mm', { colour: 'red' }),
        target: through('resistor', 330),
        tolerance: 0.15,
        byHand: 0.0094,
      },
      {
        id: 'infrared',
        question:
          'A 330 Ω resistor and an infrared LED are in series across a 5 V battery. What current flows? (An infrared LED uses only about 1.2 V.)',
        explain:
          'The resistor gets 5 − 1.2 = 3.8 V. Then 3.8 V ÷ 330 Ω is about 11.5 mA. You cannot see infrared light, but the current is real.',
        board: lampLoop('infrared-led'),
        target: through('resistor', 330),
        tolerance: 0.12,
        byHand: 0.0115,
      },
      {
        id: 'uv',
        question:
          'A 330 Ω resistor and an ultraviolet LED are in series across a 5 V battery. What current flows? (A UV LED uses about 3.3 V.)',
        explain: 'The resistor gets 5 − 3.3 = 1.7 V. Then 1.7 V ÷ 330 Ω is about 5.2 mA.',
        board: lampLoop('uv-led'),
        target: through('resistor', 330),
        tolerance: 0.15,
        byHand: 0.0052,
      },
      {
        id: 'superbright-white',
        question:
          'A 330 Ω resistor and a white super-bright LED are in series across a 5 V battery. What current flows? (A white LED uses about 3 V.)',
        explain: 'The resistor gets 5 − 3 = 2 V. Then 2 V ÷ 330 Ω is about 6 mA.',
        board: lampLoop('led-superbright', { colour: 'white' }),
        target: through('resistor', 330),
        tolerance: 0.2,
        byHand: 0.006,
      },
      {
        id: 'big-green',
        question:
          'A 330 Ω resistor and a 10 mm green LED are in series across a 5 V battery. What current flows? (A green LED uses about 2.1 V.)',
        explain: 'The resistor gets 5 − 2.1 = 2.9 V. Then 2.9 V ÷ 330 Ω is about 8.8 mA.',
        board: lampLoop('led-10mm', { colour: 'green' }),
        target: through('resistor', 330),
        tolerance: 0.15,
        byHand: 0.0088,
      },
      {
        id: 'bicolour',
        question:
          'A 330 Ω resistor and a bicolour LED are in series across a 5 V battery, so it glows red. What current flows? (The red side uses about 1.8 V.)',
        explain: 'The resistor gets 5 − 1.8 = 3.2 V. Then 3.2 V ÷ 330 Ω is about 9.7 mA.',
        board: lampLoop('bicolour-led'),
        target: through('resistor', 330),
        tolerance: 0.15,
        byHand: 0.0097,
      },
    ],
  },
  {
    id: 'display-and-bridge-readings',
    type: 'predict-output',
    topic,
    title: 'Displays and the bridge',
    summary: 'Work out the current in a lit segment and the voltage a big bridge passes on.',
    questions: [
      {
        id: 'common-anode-segment',
        question:
          'On a common-anode display, the shared leg is on + of a 5 V battery. Segment a goes to − through a 330 Ω resistor. What current flows? (A red segment uses about 1.9 V.)',
        explain:
          'The resistor gets 5 − 1.9 = 3.1 V. Then 3.1 V ÷ 330 Ω is about 9.4 mA. The common anode is on +, so current leaves the segment towards −.',
        board: {
          supply: battery(5),
          parts: [
            part('display', 'seven-segment-ca', { com1: '+', a: 'sa' }),
            res('resistor', 'sa', '-', 330),
          ],
        },
        target: through('resistor', 330),
        tolerance: 0.15,
        byHand: 0.0094,
      },
      {
        id: 'green-anode-segment',
        question:
          'A green common-anode display has its shared leg on + of a 5 V battery. Segment a goes to − through a 330 Ω resistor. What current flows? (A green segment uses about 2.1 V.)',
        explain: 'The resistor gets 5 − 2.1 = 2.9 V. Then 2.9 V ÷ 330 Ω is about 8.8 mA.',
        board: {
          supply: battery(5),
          parts: [
            part('display', 'seven-segment-green-ca', { com1: '+', a: 'sa' }),
            res('resistor', 'sa', '-', 330),
          ],
        },
        target: through('resistor', 330),
        tolerance: 0.15,
        byHand: 0.0088,
      },
      {
        id: 'green-cathode-segment',
        question:
          'A green common-cathode display has its shared leg on − of a 5 V battery. Segment a is fed from + through a 330 Ω resistor. What current flows? (A green segment uses about 2.1 V.)',
        explain: 'The resistor gets 5 − 2.1 = 2.9 V. Then 2.9 V ÷ 330 Ω is about 8.8 mA.',
        board: {
          supply: battery(5),
          parts: [
            part('display', 'seven-segment-green-cc', { com1: '-', a: 'sa' }),
            res('resistor', '+', 'sa', 330),
          ],
        },
        target: through('resistor', 330),
        tolerance: 0.15,
        byHand: 0.0088,
      },
      {
        id: 'rgb-anode-red',
        question:
          'A common-anode RGB LED has its shared leg on + of a 5 V battery. Its red leg goes to − through a 330 Ω resistor. What current flows? (Red uses about 1.9 V.)',
        explain: 'The resistor gets 5 − 1.9 = 3.1 V. Then 3.1 V ÷ 330 Ω is about 9.4 mA.',
        board: {
          supply: battery(5),
          parts: [
            part('rgb', 'rgb-led-ca', { common: '+', red: 'r' }),
            res('resistor', 'r', '-', 330),
          ],
        },
        target: through('resistor', 330),
        tolerance: 0.15,
        byHand: 0.0094,
      },
      {
        id: 'bridge-4a-load',
        question:
          'A 4 A bridge rectifier has 9 V on its ~ legs from a battery. A 1 kΩ resistor joins its + and − legs. What is the voltage across the resistor?',
        explain:
          'Two diodes of the bridge conduct, and each takes about 0.7 V. So the resistor gets 9 − 1.4 = 7.6 V.',
        board: {
          supply: battery(9),
          parts: [
            part('bridge', 'bridge-rectifier-4a', {
              ac1: '+',
              ac2: '-',
              positive: 'p',
              negative: 'n',
            }),
            res('resistor', 'p', 'n', 1000),
          ],
        },
        target: across('resistor', 1000),
        byHand: 7.6,
      },
    ],
  },
  {
    id: 'diode-and-display-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Diodes and displays gone wrong',
    summary: 'Each Circuit should work, but one thing is wrong. Find it.',
    questions: [
      {
        id: 'guard-1n4007',
        question: 'A 1N4007 diode guards this LED, but the LED stays dark. What is wrong?',
        hint: 'Look at the stripe on the diode. Which way should it face?',
        explain:
          'The 1N4007 is the wrong way round, so it blocks the current. The stripe (the cathode) must face the LED, away from the battery.',
        board: guard('diode-1n4007'),
        fault: { type: 'reverse', part: 'diode' },
      },
      {
        id: 'guard-bat85',
        question: 'A BAT85 Schottky diode feeds this LED, but the LED stays dark. What is wrong?',
        hint: 'A Schottky diode is still a diode. Which way does its stripe face?',
        explain:
          'The BAT85 is turned round, so it blocks the current. Turn it back and the LED lights.',
        board: guard('schottky-diode-bat85'),
        fault: { type: 'reverse', part: 'diode' },
      },
      {
        id: 'zener-backwards',
        question:
          'A 5.1 V Zener diode should hold 5.1 V for the LED, but the LED stays dark. What is wrong?',
        hint: 'A Zener holds its voltage only when it is reversed: stripe towards +.',
        explain:
          'The Zener is the wrong way round. Facing forward, it acts like an ordinary diode and holds only 0.7 V, which is too little for the LED. Reversed, it holds 5.1 V.',
        board: {
          supply: battery(9),
          parts: [
            res('feed', '+', 'z', 470),
            diode('zener', '-', 'z', 'zener-5v1'),
            res('led-resistor', 'z', 'a', 220),
            led('led', 'a', '-'),
          ],
        },
        fault: { type: 'reverse', part: 'zener' },
      },
      {
        id: 'anode-common-to-minus',
        question:
          'A common-anode display’s segment a and an LED are in series, and both should glow, but they stay dark. What is wrong?',
        hint: 'Where should the shared leg of a common-anode display go?',
        explain:
          'The shared leg is on −, but a common-anode display needs it on +. Then each segment lights when it is pulled down to − through its resistor.',
        board: {
          supply: battery(5),
          parts: [
            part('display', 'seven-segment-ca', { com1: '+', a: 'sa' }),
            res('resistor', 'sa', 'sb', 100),
            led('led', 'sb', '-'),
          ],
        },
        fault: { type: 'otherRail', wire: { part: 'display', pin: 'com1' } },
      },
      {
        id: 'rgb-common-to-minus',
        question:
          'A common-anode RGB LED’s red leg and an LED are in series, and both should glow, but they stay dark. What is wrong?',
        hint: 'Where should the shared leg of a common-anode RGB LED go?',
        explain:
          'The shared leg is on −, but a common-anode LED needs it on +. With both ends on −, no current can flow.',
        board: {
          supply: battery(5),
          parts: [
            part('rgb', 'rgb-led-ca', { common: '+', red: 'r' }),
            res('resistor', 'r', 'rb', 100),
            led('led', 'rb', '-'),
          ],
        },
        fault: { type: 'otherRail', wire: { part: 'rgb', pin: 'common' } },
      },
      {
        id: 'bar-loose',
        question:
          'A bar graph segment and an LED are in series, and both should glow, but they stay dark. What is wrong?',
        hint: 'Check each leg of the lit segment shares a column with a Wire.',
        explain:
          'The segment’s cathode leg is in a column of its own. Nothing joins it to the LED, so no current can flow through the segment.',
        board: {
          supply: battery(5),
          parts: [
            part('bar', 'led-bar-graph', {
              '1': 'b1',
              '20': 'bk',
              ...Object.fromEntries(
                [19, 18, 17, 16, 15, 14, 13, 12, 11].map((n) => [String(n), '-']),
              ),
            }),
            res('resistor', '+', 'b1', 100),
            led('led', 'bk', '-'),
          ],
        },
        fault: { type: 'loosePin', part: 'bar', pin: '20' },
      },
      {
        id: 'bridge-ac-open',
        question: 'A bridge rectifier should light the LED, but the LED stays dark. What is wrong?',
        hint: 'Look at the two ~ legs of the bridge.',
        explain:
          'One ~ leg of the bridge is not joined to the supply. The bridge needs both ~ legs connected, or no current can flow through it.',
        board: {
          supply: battery(9),
          parts: [
            part('bridge', 'bridge-rectifier-4a', {
              ac1: '+',
              ac2: '-',
              positive: 'p',
              negative: 'n',
            }),
            res('resistor', 'p', 'la', 470),
            led('led', 'la', 'n'),
          ],
        },
        fault: { type: 'unplug', wire: { part: 'bridge', pin: 'ac1' } },
      },
    ],
  },
];
