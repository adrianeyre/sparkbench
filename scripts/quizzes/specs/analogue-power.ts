/** Quizzes: analogue and power chips (#276) and power modules (#246). */
import { cell18650, MB102_HOLES } from '../../templates/specs/analogue-power';
import { cap, ceramic, led, ledWithResistor, part, res } from '../../templates/specs/parts';
import type { QuizSpec } from '../types';
import { across, at, battery } from './helpers';

export const ANALOGUE_POWER_QUIZZES: QuizSpec[] = [
  {
    id: 'find-regulators-and-references',
    type: 'find-the-part',
    topic: 'power-supplies-and-batteries',
    title: 'Regulators and references',
    summary:
      'Seven small chips that make steady voltages, positive and negative. Find each one by its name.',
    board: {
      supply: battery(12),
      parts: [
        part('lm317', 'regulator-lm317', { input: '+', output: 'out317', adj: 'adj317' }),
        res('r1', 'out317', 'adj317', 240),
        res('r2', 'adj317', '-', 720),
        part('lm337', 'regulator-lm337', { input: '-', output: 'out337', adj: 'adj337' }),
        res('r3', 'out337', 'adj337', 240),
        res('r4', 'adj337', '+', 720),
        part('reg-5', 'regulator-7905', { ground: '+', input: '-', output: 'minus5' }),
        part('reg-12', 'regulator-7912', { ground: '+', input: '-', output: 'minus12' }),
        part('ldo', 'regulator-mcp1700', { vin: 'out317', ground: '-', vout: 'three' }),
        res('feed', '+', 'k', 1000),
        part('reference', 'tl431-reference', { cathode: 'k', anode: '-', ref: 'k' }),
        part('inverter', 'icl7660-inverter', {
          '8': 'out317',
          '3': '-',
          '2': 'cp',
          '4': 'cm',
          '5': 'neg',
        }),
        cap('pump-cap', 'cp', 'cm', 10e-6),
        cap('out-cap', '-', 'neg', 10e-6),
      ],
    },
    ask: ['lm317', 'reg-12', 'reference', 'lm337', 'ldo', 'inverter', 'reg-5'],
  },
  {
    id: 'find-power-modules',
    type: 'find-the-part',
    topic: 'power-supplies-and-batteries',
    title: 'Power modules',
    summary:
      'A charger, two converters, an amplifier and a breadboard power module. Find each module.',
    board: {
      supply: { def: 'mb102-module', holes: MB102_HOLES },
      parts: [
        part('charger', 'tp4056-module', { inp: '+', inn: '-', bp: 'cell', bn: '-' }),
        cell18650('cell', 'cell', '-', 3.7),
        part('boost', 'mt3608-module', { vinp: 'cell', vinn: '-', voutp: 'boosted', voutn: '-' }),
        ...ledWithResistor('boost-led', 'boosted', '-', 'red', 470),
        part('buck', 'lm2596-module', { inp: 'boosted', inn: '-', outp: 'bucked', outn: '-' }),
        ...ledWithResistor('buck-led', 'bucked', '-', 'green', 220),
        part('amplifier', 'pam8403-module', { vcc: '+', gnd: '-', l: '-', r: '-' }),
      ],
    },
    ask: ['boost', 'supply', 'amplifier', 'charger', 'buck'],
  },
  {
    id: 'find-signal-chips',
    type: 'find-the-part',
    topic: 'sound-and-music',
    title: 'Signal chips',
    summary:
      'A power amplifier, a bar graph driver, a tone decoder, a PLL and a function generator. Find each chip.',
    board: {
      supply: battery(9),
      parts: [
        part('generator', 'xr2206-generator', {
          '4': '+',
          '12': '-',
          '5': 'ca',
          '6': 'cb',
          '7': 'timing',
          '2': 'sine',
        }),
        ceramic('gen-cap', 'ca', 'cb', 100e-9),
        res('gen-r', 'timing', '-', 10000),
        part('decoder', 'ne567-decoder', {
          '3': '-',
          '4': '+',
          '5': 'tim',
          '6': 'tim-c',
          '7': '-',
        }),
        res('tim-r', 'tim', 'tim-c', 10000),
        ceramic('tim-cap', 'tim-c', '-', 100e-9),
        part('pll', 'cd4046-pll', {
          '5': '-',
          '6': 'c1a',
          '7': 'c1b',
          '8': '-',
          '9': '-',
          '11': 'r1',
          '14': '-',
          '16': '+',
        }),
        ceramic('vco-cap', 'c1a', 'c1b', 100e-9),
        res('vco-r', 'r1', '-', 10000),
        part('bar', 'lm3914-driver', {
          '2': '-',
          '3': '+',
          '4': '-',
          '5': '-',
          '6': 'ref',
          '7': 'ref',
          '8': '-',
          '9': '+',
        }),
        res('bar-set', 'ref', '-', 1200),
        part('power-amp', 'tda2030-amplifier', {
          inp: '-',
          inm: 'fb',
          vneg: '-',
          out: 'amp-out',
          vpos: '+',
        }),
        res('fb-r', 'amp-out', 'fb', 22000),
        res('gain-r', 'fb', '-', 2200),
      ],
    },
    ask: ['decoder', 'power-amp', 'pll', 'bar', 'generator'],
  },
  {
    id: 'negative-and-adjustable-regulators',
    type: 'predict-output',
    topic: 'power-supplies-and-batteries',
    title: 'Which regulator is which?',
    summary:
      'Regulators that look the same can give very different voltages. Predict what each one gives.',
    questions: [
      {
        id: 'lm317-divider',
        question:
          'An LM317 has 240 Ω from OUT to ADJ and 720 Ω from ADJ to −. What voltage does it give across the 720 Ω and 240 Ω together?',
        explain:
          'An LM317 keeps 1.25 V across the 240 Ω, so about 5.2 mA flows through both resistors. Its output is 1.25 V × (1 + 720 / 240) = 5 V, a little more for its ADJ current.',
        board: {
          supply: battery(12),
          parts: [
            part('lm317', 'regulator-lm317', { input: '+', output: 'out', adj: 'adj' }),
            res('r1', 'out', 'adj', 240),
            res('r2', 'adj', '-', 720),
          ],
        },
        target: at('regulator-lm317', 'output'),
        byHand: 5,
      },
      {
        id: 'lm337-divider',
        question:
          'An LM337 is the LM317’s negative twin. Here the + rail is ground, and it has the same 240 Ω and 720 Ω. How far below the + rail is its output?',
        explain:
          'It keeps OUT 1.25 V below ADJ instead of above it. The same resistors give 1.25 V × 4 = 5 V, so its output is 5 V below the + rail: across both resistors.',
        board: {
          supply: battery(12),
          parts: [
            part('lm337', 'regulator-lm337', { input: '-', output: 'out', adj: 'adj' }),
            res('r1', 'out', 'adj', 240),
            res('r2', 'adj', '+', 720),
            res('load', '+', 'out', 1000),
          ],
        },
        target: across('resistor', 1000),
        byHand: 5,
      },
      {
        id: 'seventy-nine-oh-five',
        question:
          'A 7905 has its GND on the + rail of a 15 V supply and its IN on the − rail. What voltage is across the 1 kΩ from the + rail to its OUT?',
        explain: 'A 7905 holds its OUT 5 V below its GND, so the 1 kΩ has 5 V across it.',
        board: {
          supply: { def: 'dc-supply', settings: { voltage: 15, currentLimit: 1 } },
          parts: [
            part('reg', 'regulator-7905', { ground: '+', input: '-', output: 'out' }),
            res('load', '+', 'out', 1000),
          ],
        },
        target: across('resistor', 1000),
        byHand: 5,
      },
      {
        id: 'seventy-nine-twelve',
        question:
          'Now the same circuit with a 7912, which looks just like a 7905. What voltage is across the 1 kΩ now?',
        explain:
          'The last two digits give the voltage: a 7912 holds its OUT 12 V below its GND, so the 1 kΩ has 12 V across it.',
        board: {
          supply: { def: 'dc-supply', settings: { voltage: 15, currentLimit: 1 } },
          parts: [
            part('reg', 'regulator-7912', { ground: '+', input: '-', output: 'out' }),
            res('load', '+', 'out', 1000),
          ],
        },
        target: across('resistor', 1000),
        byHand: 12,
      },
      {
        id: 'mcp1700-from-a-cell',
        question:
          'An MCP1700 set to 3.3 V runs from a LiPo cell at 3.7 V. What voltage is across the 100 Ω on its output?',
        explain:
          'It needs only about 0.2 V more at its input than it gives out, so 3.7 V is enough to hold 3.3 V.',
        board: {
          supply: { def: 'lipo-battery' },
          parts: [
            part('ldo', 'regulator-mcp1700', { vin: '+', ground: '-', vout: 'out' }),
            res('load', 'out', '-', 100),
          ],
        },
        target: across('resistor', 100),
        byHand: 3.3,
      },
    ],
  },
  {
    id: 'predict-references-and-inverters',
    type: 'predict-output',
    topic: 'power-supplies-and-batteries',
    title: 'References and inverters',
    summary: 'Predict the voltage a TL431 holds and the negative voltage an ICL7660 makes.',
    questions: [
      {
        id: 'tl431-divider',
        question:
          'A TL431 has two 10 kΩ resistors from its cathode to REF and from REF to its anode. What voltage is across the TL431?',
        explain:
          'The TL431 holds REF at 2.5 V. The two equal resistors halve the cathode voltage to make that, so the cathode sits at 5 V.',
        board: {
          supply: battery(9),
          parts: [
            res('feed', '+', 'k', 470),
            part('reference', 'tl431-reference', { cathode: 'k', anode: '-', ref: 'r' }),
            res('upper', 'k', 'r', 10000),
            res('lower', 'r', '-', 10000),
          ],
        },
        target: at('tl431-reference', 'cathode'),
        byHand: 5,
      },
      {
        id: 'tl431-ref-to-cathode',
        question:
          'A TL431 has its REF pin joined straight to its cathode, fed from 9 V through 470 Ω. What voltage is across the TL431?',
        explain:
          'With REF on the cathode, the TL431 lets through just enough current to hold its cathode at REF’s 2.5 V.',
        board: {
          supply: battery(9),
          parts: [
            res('feed', '+', 'k', 470),
            part('reference', 'tl431-reference', { cathode: 'k', anode: '-', ref: 'k' }),
          ],
        },
        target: at('tl431-reference', 'cathode'),
        byHand: 2.5,
      },
      {
        id: 'tl431-seven-and-a-half',
        question:
          'A TL431 has 20 kΩ from its cathode to REF and 10 kΩ from REF to its anode. What voltage is across the TL431?',
        explain:
          'REF must sit at 2.5 V. The 10 kΩ has a third of the cathode voltage across it, so the cathode sits at 3 × 2.5 V = 7.5 V.',
        board: {
          supply: battery(9),
          parts: [
            res('feed', '+', 'k', 470),
            part('reference', 'tl431-reference', { cathode: 'k', anode: '-', ref: 'r' }),
            res('upper', 'k', 'r', 20000),
            res('lower', 'r', '-', 10000),
          ],
        },
        target: at('tl431-reference', 'cathode'),
        byHand: 7.5,
      },
      {
        id: 'icl7660-output',
        question:
          'An ICL7660 runs from 5 V with almost no load. How far below the − rail is its VOUT, across the 100 kΩ?',
        explain:
          'It flips a charged capacitor upside down onto its output, so VOUT sits about as far below the − rail as the supply is above it: about 5 V.',
        board: {
          supply: battery(5),
          parts: [
            part('inverter', 'icl7660-inverter', {
              '8': '+',
              '3': '-',
              '2': 'cp',
              '4': 'cm',
              '5': 'neg',
            }),
            cap('pump-cap', 'cp', 'cm', 10e-6),
            cap('out-cap', '-', 'neg', 10e-6),
            res('load', '-', 'neg', 100000),
          ],
        },
        target: across('resistor', 100000),
        byHand: 5,
      },
    ],
  },
  {
    id: 'bar-graph-and-tone-chips',
    type: 'spot-the-fault',
    topic: 'leds-and-diodes',
    title: 'Bar graph faults',
    summary: 'An LM3914 lights a bar of LEDs. Each circuit has one mistake. Find it.',
    questions: [
      {
        id: 'lm3914-no-supply',
        question: 'The LM3914 should light a bar of LEDs, but none light. What is wrong?',
        hint: 'Look at the chip’s V+ pin, pin 3.',
        explain: 'Pin 3 (V+) is not joined to the + rail, so the chip has no power.',
        board: {
          supply: battery(9),
          parts: [
            part('bar', 'lm3914-driver', {
              '1': 'l1',
              '2': '-',
              '3': '+',
              '4': '-',
              '5': 'sig',
              '6': 'ref',
              '7': 'ref',
              '8': '-',
              '9': '+',
              '18': 'l2',
            }),
            res('bar-set', 'ref', '-', 1200),
            res('sig-top', 'ref', 'sig', 1000),
            res('sig-bottom', 'sig', '-', 1000),
            led('led1', '+', 'l1', 'green'),
            led('led2', '+', 'l2', 'green'),
          ],
        },
        fault: { type: 'loosePin', part: 'bar', pin: '3' },
      },
      {
        id: 'lm3914-led-backwards',
        question: 'The first LED of the bar stays dark while the second lights. What is wrong?',
        hint: 'Look at the way round each LED is.',
        explain:
          'The first LED is turned round. The LM3914 pulls each LED’s short leg down, so the long leg must go to +.',
        board: {
          supply: battery(9),
          parts: [
            part('bar', 'lm3914-driver', {
              '1': 'l1',
              '2': '-',
              '3': '+',
              '4': '-',
              '5': 'sig',
              '6': 'ref',
              '7': 'ref',
              '8': '-',
              '9': '+',
              '18': 'l2',
            }),
            res('bar-set', 'ref', '-', 1200),
            res('sig-top', 'ref', 'sig', 1000),
            res('sig-bottom', 'sig', '-', 1000),
            led('led1', '+', 'l1', 'green'),
            led('led2', '+', 'l2', 'green'),
          ],
        },
        fault: { type: 'reverse', part: 'led1' },
      },
      {
        id: 'lm3914-signal-loose',
        question:
          'The LM3914 has power, but no LED lights. The divider gives SIG half of REF OUT. What is wrong?',
        hint: 'Follow the divider from REF OUT down to SIG.',
        explain:
          'The top resistor of the divider is not joined to REF OUT. SIG is pulled down to 0 V, so the chip lights no LEDs.',
        board: {
          supply: battery(9),
          parts: [
            part('bar', 'lm3914-driver', {
              '1': 'l1',
              '2': '-',
              '3': '+',
              '4': '-',
              '5': 'sig',
              '6': 'ref',
              '7': 'ref',
              '8': '-',
              '9': '+',
              '18': 'l2',
            }),
            res('bar-set', 'ref', '-', 1200),
            res('sig-top', 'ref', 'sig', 1000),
            res('sig-bottom', 'sig', '-', 1000),
            led('led1', '+', 'l1', 'green'),
            led('led2', '+', 'l2', 'green'),
          ],
        },
        fault: { type: 'loosePin', part: 'sig-top', pin: '1' },
      },
      {
        id: 'lm3914-led2-loose',
        question: 'The first LED of the bar lights, but the second stays dark. What is wrong?',
        hint: 'The second LED is driven by pin 18.',
        explain:
          'Pin 18 (LED2) is not joined to the second LED, so no current can flow through it.',
        board: {
          supply: battery(9),
          parts: [
            part('bar', 'lm3914-driver', {
              '1': 'l1',
              '2': '-',
              '3': '+',
              '4': '-',
              '5': 'sig',
              '6': 'ref',
              '7': 'ref',
              '8': '-',
              '9': '+',
              '18': 'l2',
            }),
            res('bar-set', 'ref', '-', 1200),
            res('sig-top', 'ref', 'sig', 1000),
            res('sig-bottom', 'sig', '-', 1000),
            led('led1', '+', 'l1', 'green'),
            led('led2', '+', 'l2', 'green'),
          ],
        },
        fault: { type: 'loosePin', part: 'bar', pin: '18' },
      },
    ],
  },
];
