/** Backfill Quizzes: #295 Power supplies and batteries (ADR-0099). */
import type { BoardSpec, QuizSpec } from '../../types';
import { ledWithResistor, part, res } from '../../../templates/specs/parts';
import { across, at, through } from '../helpers';

const topic = 'power-supplies-and-batteries';

/** A source on the rails, loaded by a resistor. */
const powered = (def: string, load: number): BoardSpec => ({
  supply: { def },
  parts: [res('load', '+', '-', load)],
});

/** A regulator on a 20 V bench supply, loaded by 1 kΩ. */
const regulated = (def: string, supply = 20): BoardSpec => ({
  supply: { def: 'dc-supply', settings: { voltage: supply } },
  parts: [
    part('regulator', def, { input: '+', ground: '-', output: 'out' }),
    res('load', 'out', '-', 1000),
  ],
});

/** A regulator with a capacitor on each side, an LED on its output. */
const smoothed: BoardSpec = {
  supply: { def: 'dc-supply', settings: { voltage: 18 } },
  parts: [
    part(
      'in-cap',
      'electrolytic-capacitor-63v',
      { positive: '+', negative: '-' },
      { capacitance: 100e-6 },
    ),
    part('regulator', 'regulator-7805', { input: '+', ground: '-', output: 'out' }),
    part(
      'out-cap',
      'electrolytic-capacitor-63v',
      { positive: 'out', negative: '-' },
      { capacitance: 1e-6 },
    ),
    ...ledWithResistor('lamp', 'out', '-', 'red', 1000),
  ],
};

export const POWER: QuizSpec[] = [
  {
    id: 'find-the-78-regulators',
    type: 'find-the-part',
    topic,
    title: 'Regulator line-up: the 78 series',
    summary: 'Six regulators in the same black case. Read the numbers and find each one.',
    board: {
      supply: { def: 'dc-supply', settings: { voltage: 20 } },
      parts: [
        part('r5', 'regulator-7805', { input: '+', ground: '-', output: 'o5' }),
        res('l5', 'o5', '-', 1000),
        part('r6', 'regulator-7806', { input: '+', ground: '-', output: 'o6' }),
        res('l6', 'o6', '-', 1000),
        part('r8', 'regulator-7808', { input: '+', ground: '-', output: 'o8' }),
        res('l8', 'o8', '-', 1000),
        part('r9', 'regulator-7809', { input: '+', ground: '-', output: 'o9' }),
        res('l9', 'o9', '-', 1000),
        part('r12', 'regulator-7812', { input: '+', ground: '-', output: 'o12' }),
        res('l12', 'o12', '-', 1000),
        part('r15', 'regulator-7815', { input: '+', ground: '-', output: 'o15' }),
        res('l15', 'o15', '-', 1000),
      ],
    },
    ask: ['r12', 'r6', 'r15', 'r5', 'r9', 'r8'],
  },
  {
    id: 'find-the-small-regulators',
    type: 'find-the-part',
    topic,
    title: 'Regulator line-up: small and low-dropout',
    summary: 'Little regulators in small cases. Find the 78L05, the 3.3 V ones and the 5 V one.',
    board: {
      supply: { def: 'dc-supply', settings: { voltage: 12 } },
      parts: [
        part('r78l05', 'regulator-78l05', { input: '+', ground: '-', output: 'oa' }),
        res('la', 'oa', '-', 1000),
        part('ld33', 'regulator-3v3', { input: '+', ground: '-', output: 'ob' }),
        res('lb', 'ob', '-', 1000),
        part('ams', 'regulator-ams1117', { input: '+', ground: '-', output: 'oc' }),
        res('lc', 'oc', '-', 1000),
        part('lm2940', 'regulator-lm2940', { input: '+', ground: '-', output: 'od' }),
        res('ld', 'od', '-', 1000),
        part('lp2950', 'regulator-lp2950', { input: '+', ground: '-', output: 'oe' }),
        res('le', 'oe', '-', 1000),
      ],
    },
    ask: ['lp2950', 'ams', 'r78l05', 'lm2940', 'ld33'],
  },
  {
    id: 'what-do-cells-give',
    type: 'predict-output',
    topic,
    title: 'What do cells give?',
    summary: 'Each cell and pack has its own voltage. Work out what it puts across a resistor.',
    questions: [
      {
        id: 'aaa',
        question: 'An AAA cell is joined to a 1 kΩ resistor. What voltage is across the resistor?',
        explain:
          'An AAA cell gives 1.5 V, just like an AA. It is only smaller, so it holds less energy. With a small load the voltage across the resistor is about 1.5 V.',
        board: powered('aaa-battery', 1000),
        target: across('resistor', 1000),
        byHand: 1.5,
      },
      {
        id: 'd-cell',
        question: 'A D cell is joined to a 1 kΩ resistor. What voltage is across the resistor?',
        explain:
          'A D cell is also 1.5 V. A bigger case means more energy and a longer life, not a higher voltage.',
        board: powered('d-cell', 1000),
        target: across('resistor', 1000),
        byHand: 1.5,
      },
      {
        id: 'c-cell',
        question: 'A C cell is joined to a 1 kΩ resistor. What voltage is across the resistor?',
        explain:
          'A C cell is 1.5 V too. It sits between the AAA and the D in size, but not in voltage.',
        board: powered('c-cell', 1000),
        target: across('resistor', 1000),
        byHand: 1.5,
      },
      {
        id: 'nimh',
        question:
          'A rechargeable NiMH cell is joined to a 1 kΩ resistor. What voltage is across the resistor?',
        explain: 'A NiMH cell gives 1.2 V, a little less than the 1.5 V of a normal cell.',
        board: powered('nimh-cell', 1000),
        target: across('resistor', 1000),
        byHand: 1.2,
      },
      {
        id: 'pack-2aa',
        question:
          'A holder with two AA cells is joined to a 1 kΩ resistor. What voltage is across it?',
        explain: 'Cells in a row add up: 1.5 V + 1.5 V = 3 V.',
        board: powered('battery-pack-2aa', 1000),
        target: across('resistor', 1000),
        byHand: 3,
      },
      {
        id: 'pack-3aa',
        question:
          'A holder with three AA cells is joined to a 1 kΩ resistor. What voltage is across it?',
        explain: 'Three cells in a row give 3 × 1.5 V = 4.5 V.',
        board: powered('battery-pack-3aa', 1000),
        target: across('resistor', 1000),
        byHand: 4.5,
      },
      {
        id: 'pack-8aa',
        question:
          'A holder with eight AA cells is joined to a 1 kΩ resistor. What voltage is across it?',
        explain: 'Eight cells in a row give 8 × 1.5 V = 12 V.',
        board: powered('battery-pack-8aa', 1000),
        target: across('resistor', 1000),
        byHand: 12,
      },
      {
        id: 'cell-18650',
        question: 'An 18650 lithium cell is joined to a 1 kΩ resistor. What voltage is across it?',
        explain:
          'A lithium cell gives 3.7 V, more than twice an AA. That is why a single 18650 can light an LED alone.',
        board: powered('cell-18650', 1000),
        target: across('resistor', 1000),
        byHand: 3.7,
      },
      {
        id: 'lr44',
        question:
          'A tiny LR44 button cell is joined to a 100 Ω resistor. What current flows? The cell has 10 Ω of resistance inside.',
        explain:
          'The 10 Ω inside the cell is in series with the 100 Ω resistor, so 110 Ω in all. The current is 1.5 V ÷ 110 Ω, about 14 mA. A button cell sags when you ask a lot of it.',
        board: powered('button-cell-lr44', 100),
        target: through('resistor', 100),
        byHand: 1.5 / 110,
      },
    ],
  },
  {
    id: 'what-do-big-batteries-give',
    type: 'predict-output',
    topic,
    title: 'Big batteries and adapters',
    summary: 'Lithium packs, car batteries and plug-in supplies. What do they give a resistor?',
    questions: [
      {
        id: 'lipo',
        question: 'A LiPo battery is joined to a 370 Ω resistor. What current flows?',
        explain: 'A LiPo cell gives 3.7 V. 3.7 V ÷ 370 Ω is 10 mA.',
        board: powered('lipo-battery', 370),
        target: through('resistor', 370),
        byHand: 0.01,
      },
      {
        id: 'lipo-2s',
        question: 'A two-cell LiPo battery is joined to a 740 Ω resistor. What current flows?',
        explain: 'Two LiPo cells in a row give 7.4 V. 7.4 V ÷ 740 Ω is 10 mA.',
        board: powered('lipo-2s-battery', 740),
        target: through('resistor', 740),
        byHand: 0.01,
      },
      {
        id: 'lead-acid',
        question: 'A lead-acid car battery is joined to a 1.2 kΩ resistor. What current flows?',
        explain: 'A lead-acid battery gives 12 V. 12 V ÷ 1200 Ω is 10 mA.',
        board: powered('lead-acid-battery', 1200),
        target: through('resistor', 1200),
        byHand: 0.01,
      },
      {
        id: 'pack-4aa',
        question: 'A holder with four AA cells is joined to a 600 Ω resistor. What current flows?',
        explain: 'Four cells in a row give 6 V. 6 V ÷ 600 Ω is 10 mA.',
        board: powered('battery-pack-4aa', 600),
        target: through('resistor', 600),
        byHand: 0.01,
      },
      {
        id: 'usb',
        question: 'A USB supply is joined to a 500 Ω resistor. What current flows?',
        explain: 'USB gives 5 V. 5 V ÷ 500 Ω is 10 mA.',
        board: powered('usb-supply', 500),
        target: through('resistor', 500),
        byHand: 0.01,
      },
      {
        id: 'adapter-6',
        question: 'A 6 V wall adapter is joined to a 600 Ω resistor. What current flows?',
        explain: 'A 6 V adapter holds 6 V steady. 6 V ÷ 600 Ω is 10 mA.',
        board: powered('wall-adapter-6v', 600),
        target: through('resistor', 600),
        byHand: 0.01,
      },
      {
        id: 'adapter-9',
        question: 'A 9 V wall adapter is joined to a 900 Ω resistor. What current flows?',
        explain: 'A 9 V adapter gives 9 V. 9 V ÷ 900 Ω is 10 mA.',
        board: powered('wall-adapter-9v', 900),
        target: through('resistor', 900),
        byHand: 0.01,
      },
      {
        id: 'adapter-12',
        question: 'A 12 V wall adapter is joined to a 470 Ω resistor. What current flows?',
        explain: 'A 12 V adapter gives 12 V. 12 V ÷ 470 Ω is about 26 mA.',
        board: powered('wall-adapter-12v', 470),
        target: through('resistor', 470),
        byHand: 12 / 470,
      },
      {
        id: 'bench',
        question:
          'A bench supply is set to 7.5 V and joined to a 1.5 kΩ resistor. What current flows?',
        explain: 'The supply holds 7.5 V. 7.5 V ÷ 1500 Ω is 5 mA.',
        board: {
          supply: { def: 'dc-supply', settings: { voltage: 7.5 } },
          parts: [res('load', '+', '-', 1500)],
        },
        target: through('resistor', 1500),
        byHand: 0.005,
      },
    ],
  },
  {
    id: 'what-regulators-give',
    type: 'predict-output',
    topic,
    title: 'What do regulators give?',
    summary: 'A regulator’s name tells you its output. Work out what each gives on a 20 V supply.',
    questions: [
      {
        id: '7805',
        question: 'A 7805 is fed 20 V. What voltage is at its output?',
        explain:
          'The last two digits of a 78 series name are its output: 05 means 5 V. The regulator holds 5 V however high the input is.',
        board: regulated('regulator-7805'),
        target: at('regulator-7805', 'output'),
        byHand: 5,
      },
      {
        id: '7806',
        question: 'A 7806 is fed 20 V. What voltage is at its output?',
        explain: 'The 06 in 7806 means 6 V.',
        board: regulated('regulator-7806'),
        target: at('regulator-7806', 'output'),
        byHand: 6,
      },
      {
        id: '7808',
        question: 'A 7808 is fed 20 V. What voltage is at its output?',
        explain: 'The 08 in 7808 means 8 V.',
        board: regulated('regulator-7808'),
        target: at('regulator-7808', 'output'),
        byHand: 8,
      },
      {
        id: '7809',
        question: 'A 7809 is fed 20 V. What voltage is at its output?',
        explain: 'The 09 in 7809 means 9 V.',
        board: regulated('regulator-7809'),
        target: at('regulator-7809', 'output'),
        byHand: 9,
      },
      {
        id: '7812',
        question: 'A 7812 is fed 20 V. What voltage is at its output?',
        explain: 'The 12 in 7812 means 12 V. The other 8 V is lost as heat in the regulator.',
        board: regulated('regulator-7812'),
        target: at('regulator-7812', 'output'),
        byHand: 12,
      },
      {
        id: '7815',
        question: 'A 7815 is fed 20 V. What voltage is at its output?',
        explain: 'The 15 in 7815 means 15 V. It needs the input to stay above about 17 V.',
        board: regulated('regulator-7815'),
        target: at('regulator-7815', 'output'),
        byHand: 15,
      },
      {
        id: 'ld33',
        question: 'An LD33 regulator is fed 12 V. What voltage is at its output?',
        explain: 'The 33 in LD33 means 3.3 V.',
        board: regulated('regulator-3v3', 12),
        target: at('regulator-3v3', 'output'),
        byHand: 3.3,
      },
      {
        id: '7805-current',
        question:
          'A 7805 feeds a 1 kΩ resistor from a 20 V supply. What current flows through the resistor?',
        explain: 'The regulator holds its output at 5 V. 5 V ÷ 1000 Ω is 5 mA.',
        board: regulated('regulator-7805'),
        target: through('resistor', 1000),
        byHand: 0.005,
      },
    ],
  },
  {
    id: 'what-small-regulators-give',
    type: 'predict-output',
    topic,
    title: 'Small regulators',
    summary: 'Smaller regulators and low-dropout ones. What does each give on a 12 V supply?',
    questions: [
      {
        id: '78l05',
        question: 'A 78L05 is fed 12 V. What voltage is at its output?',
        explain: 'The 78L05 is a small version of the 7805. It gives 5 V, but only up to 0.1 A.',
        board: regulated('regulator-78l05', 12),
        target: at('regulator-78l05', 'output'),
        byHand: 5,
      },
      {
        id: 'ams1117',
        question: 'An AMS1117 regulator is fed 12 V. What voltage is at its output?',
        explain: 'This AMS1117 is the 3.3 V kind. Its output is 3.3 V.',
        board: regulated('regulator-ams1117', 12),
        target: at('regulator-ams1117', 'output'),
        byHand: 3.3,
      },
      {
        id: 'lm2940',
        question: 'An LM2940 regulator is fed 12 V. What voltage is at its output?',
        explain:
          'The LM2940 is a 5 V low-dropout regulator. It still gives 5 V when its input falls to about 6 V, where a 7805 would give up.',
        board: regulated('regulator-lm2940', 12),
        target: at('regulator-lm2940', 'output'),
        byHand: 5,
      },
      {
        id: 'lp2950',
        question: 'An LP2950 regulator is fed 12 V. What voltage is at its output?',
        explain: 'This LP2950 is the 3.3 V kind, in a small three-legged case. It gives 3.3 V.',
        board: regulated('regulator-lp2950', 12),
        target: at('regulator-lp2950', 'output'),
        byHand: 3.3,
      },
      {
        id: 'lm2940-current',
        question:
          'An LM2940 feeds a 1 kΩ resistor from 12 V. What current flows through the resistor?',
        explain: 'The output is 5 V. 5 V ÷ 1000 Ω is 5 mA.',
        board: regulated('regulator-lm2940', 12),
        target: through('resistor', 1000),
        byHand: 0.005,
      },
      {
        id: 'ams-current',
        question:
          'An AMS1117 feeds a 330 Ω resistor from 12 V. What current flows through the resistor?',
        explain: 'The output is 3.3 V. 3.3 V ÷ 330 Ω is 10 mA.',
        board: {
          supply: { def: 'dc-supply', settings: { voltage: 12 } },
          parts: [
            part('regulator', 'regulator-ams1117', { input: '+', ground: '-', output: 'out' }),
            res('load', 'out', '-', 330),
          ],
        },
        target: through('resistor', 330),
        byHand: 0.01,
      },
    ],
  },
  {
    id: 'power-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Power faults',
    summary:
      'Regulators and supplies that give the wrong voltage or none at all. Find the mistake.',
    questions: [
      {
        id: 'no-input',
        question: 'The regulator’s LED stays dark. Which wire is wrong?',
        hint: 'Does the regulator’s input leg join to the + rail?',
        explain:
          'The wire to the regulator’s IN leg goes nowhere. No voltage reaches the regulator, so nothing comes out of it.',
        board: smoothed,
        fault: { type: 'unplug', wire: { part: 'regulator', pin: 'input' } },
      },
      {
        id: 'no-output',
        question: 'The LED stays dark, but the supply is fine. Which part is wrong?',
        hint: 'A regulator needs all three legs wired. Which leg is on its own?',
        explain:
          'The OUT leg is in a row of its own, so nothing joins it to the LED. The regulator works, but its voltage never reaches the load.',
        board: smoothed,
        fault: { type: 'loosePin', part: 'regulator', pin: 'output' },
      },
      {
        id: 'output-short',
        question: 'The LED stays dark and the regulator gets hot. What is wrong?',
        hint: 'Is anything joining the regulator’s output straight to the − rail?',
        explain:
          'This wire joins the output straight to the − rail. The regulator is shorted, and it gets hot trying to push current through it.',
        board: smoothed,
        fault: { type: 'extraWire', from: { part: 'regulator', pin: 'output' }, to: '-' },
      },
      {
        id: 'cap-backwards',
        question: 'The big capacitor on the regulator’s input swells and fails. What is wrong?',
        hint: 'An electrolytic capacitor has a long + leg. Which way does it face?',
        explain:
          'The capacitor is the wrong way round. An electrolytic one can only take about 1 V backwards, so it is damaged.',
        board: smoothed,
        fault: { type: 'reverse', part: 'in-cap' },
      },
      {
        id: 'supply-too-low',
        question:
          'This 7805 should give 5 V, but its output is lower and the LED is dim. Which part is wrong?',
        hint: 'A 7805 needs its input at least 7 V. What is it getting?',
        explain:
          'The bench supply is set to 3 V. A 7805 needs about 2 V more than its output, so it cannot reach 5 V from that. Raise the supply to 9 V or more.',
        board: {
          supply: { def: 'dc-supply', settings: { voltage: 12 } },
          parts: [
            part('regulator', 'regulator-7805', { input: '+', ground: '-', output: 'out' }),
            ...ledWithResistor('lamp', 'out', '-', 'red', 1000),
          ],
        },
        fault: { type: 'setting', part: 'supply', setting: 'voltage', value: 3 },
      },
      {
        id: 'led-too-much',
        question: 'The LED on the battery flashes and dies. Which part is wrong?',
        hint: 'Check the value of the resistor.',
        explain:
          'The resistor is only 1 Ω. A 6 V battery pack then pushes far too much current through the LED, and it burns out. About 330 Ω is right.',
        board: {
          supply: { def: 'battery-pack-4aa' },
          parts: [...ledWithResistor('lamp', '+', '-', 'red', 330)],
        },
        fault: { type: 'setting', part: 'lamp-resistor', setting: 'resistance', value: 1 },
      },
    ],
  },
];
