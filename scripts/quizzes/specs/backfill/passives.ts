/** Backfill Quizzes: #302 Resistors and capacitors (ADR-0099). */
import type { BoardSpec, QuizSpec } from '../../types';
import { led, ledWithResistor, npn, part, pot, res, toggle } from '../../../templates/specs/parts';
import { across, at, through } from '../helpers';

const dc = (voltage: number): BoardSpec['supply'] => ({ def: 'dc-supply', settings: { voltage } });

/** A knob wired as a divider between the rails, with its wiper set. */
const divider = (def: string, wiper: number): BoardSpec => ({
  supply: dc(9),
  parts: [{ ...pot('knob', '-', 'tap', '+', 10000, def), settings: { resistance: 10000, wiper } }],
});

/** Two resistors split the supply, and a capacitor sits across the lower one. */
const charged = (
  supply: number,
  top: number,
  bottom: number,
  def: string,
  polarised: boolean,
  capacitance: number,
): BoardSpec => ({
  supply: dc(supply),
  parts: [
    res('top', '+', 'mid', top),
    res('bottom', 'mid', '-', bottom),
    part(
      'capacitor',
      def,
      polarised ? { positive: 'mid', negative: '-' } : { '1': 'mid', '2': '-' },
      { capacitance },
    ),
  ],
});

/** A capacitor across the rails, with an LED and its resistor. */
const steadied = (def: string, capacitance: number): BoardSpec => ({
  parts: [
    part('capacitor', def, { positive: '+', negative: '-' }, { capacitance }),
    ...ledWithResistor('led', '+', '-', 'green', 470),
  ],
});

/** A potentiometer wired as a variable resistor, with a row of its own. */
const knobRow = (id: string, def: string, colour: string): BoardSpec['parts'] => [
  pot(id, '+', `${id}-n`, `${id}-n`, 10000, def),
  res(`${id}-resistor`, `${id}-n`, `${id}-a`, 470),
  led(`${id}-led`, `${id}-a`, '-', colour),
];

/** A capacitor across the rails: `1` and `2`, or `positive` and `negative`. */
const rail = (id: string, def: string, polarised: boolean): BoardSpec['parts'][number] =>
  part(id, def, polarised ? { positive: '+', negative: '-' } : { '1': '+', '2': '-' });

export const PASSIVES: QuizSpec[] = [
  {
    id: 'find-heavy-duty-resistors',
    type: 'find-the-part',
    topic: 'resistors',
    title: 'Heavy-duty resistors',
    summary:
      'Some resistors are big, some are exact, and one is just a wire. Read the labels and find each one.',
    board: {
      parts: [
        part('link', 'zero-ohm-link', { '1': '+', '2': 'feed' }),
        toggle('switch', 'feed', 'on', true),
        part('wirewound', 'wirewound-resistor', { '1': 'on', '2': 'gear' }, { resistance: 22 }),
        part('gear-motor', 'gear-motor', { positive: 'gear', negative: 'return' }),
        part('power', 'power-resistor-5w', { '1': 'on', '2': 'fan' }, { resistance: 47 }),
        part('fan', 'mini-fan', { positive: 'fan', negative: 'return' }),
        part('sense', 'current-sense-resistor', { '1': 'return', '2': '-' }, { resistance: 1 }),
        res('resistor', '+', 'la', 470),
        part('precision', 'precision-resistor', { '1': 'la', '2': 'lb' }, { resistance: 470 }),
        led('led', 'lb', '-'),
      ],
    },
    ask: ['sense', 'link', 'power', 'precision', 'wirewound', 'resistor'],
  },
  {
    id: 'find-the-knobs',
    type: 'find-the-part',
    topic: 'resistors',
    title: 'Knobs and trimmers',
    summary:
      'Potentiometers come in many shapes. Read the labels and find the one that is asked for.',
    board: {
      parts: [
        ...knobRow('knob', 'potentiometer', 'red'),
        ...knobRow('trimmer', 'trimmer-potentiometer', 'green'),
        ...knobRow('slide', 'slide-potentiometer', 'yellow'),
        ...knobRow('panel', 'panel-potentiometer', 'blue'),
        ...knobRow('multiturn', 'multiturn-trimmer', 'red'),
        ...knobRow('thumbwheel', 'thumbwheel-potentiometer', 'green'),
      ],
    },
    ask: ['thumbwheel', 'trimmer', 'panel', 'multiturn', 'slide', 'knob'],
  },
  {
    id: 'find-more-capacitors',
    type: 'find-the-part',
    topic: 'capacitors',
    title: 'Capacitor line-up',
    summary:
      'Film, ceramic and big electrolytic capacitors all look different. Read the labels and find each one.',
    board: {
      supply: { def: 'usb-supply' },
      parts: [
        rail('electrolytic-63v', 'electrolytic-capacitor-63v', true),
        rail('electrolytic-6v3', 'electrolytic-capacitor-6v3', true),
        rail('low-esr', 'low-esr-capacitor', true),
        rail('bipolar', 'bipolar-capacitor', false),
        rail('polyester', 'polyester-capacitor', false),
        rail('polypropylene', 'polypropylene-capacitor', false),
        rail('mica', 'mica-capacitor', false),
        rail('mlcc', 'mlcc-capacitor', false),
      ],
    },
    ask: [
      'mica',
      'low-esr',
      'polyester',
      'electrolytic-6v3',
      'mlcc',
      'bipolar',
      'electrolytic-63v',
      'polypropylene',
    ],
  },
  {
    id: 'find-more-coils',
    type: 'find-the-part',
    topic: 'capacitors',
    title: 'Coil line-up',
    summary:
      'Coils run from a tiny bead to a big ring. Read the labels and find each one in the chain.',
    board: {
      parts: [
        part('bead', 'ferrite-bead', { '1': '+', '2': 'a' }),
        part('axial', 'axial-inductor', { '1': 'a', '2': 'b' }, { inductance: 1e-3 }),
        part('power', 'power-inductor', { '1': 'b', '2': 'c' }, { inductance: 470e-6 }),
        part('toroid', 'toroidal-inductor', { '1': 'c', '2': 'd' }, { inductance: 10e-3 }),
        part('coil', 'inductor', { '1': 'd', '2': 'e' }, { inductance: 100e-3 }),
        ...ledWithResistor('led', 'e', '-', 'red', 470),
      ],
    },
    ask: ['toroid', 'bead', 'power', 'coil', 'axial'],
  },
  {
    id: 'resistor-and-knob-sums',
    type: 'predict-output',
    topic: 'resistors',
    title: 'Resistor and knob sums',
    summary: 'Big resistors, exact resistors, a link and knobs. Work out each reading.',
    questions: [
      {
        id: 'wirewound-current',
        question:
          'A 22 Ω wirewound resistor is across a 5 V supply. What current flows through it?',
        explain:
          'Ohm’s law: I = V ÷ R = 5 V ÷ 22 Ω, about 0.23 A. That is a lot of heat, so a wirewound resistor is built for it.',
        board: {
          supply: dc(5),
          parts: [
            part('wirewound', 'wirewound-resistor', { '1': '+', '2': '-' }, { resistance: 22 }),
          ],
        },
        target: through('wirewound-resistor'),
        byHand: 5 / 22,
      },
      {
        id: 'sense-voltage',
        question:
          'A 10 Ω power resistor and a 1 Ω current-sense resistor are in series across 5 V. What voltage is across the sense resistor?',
        explain:
          'The total is 10 + 1 = 11 Ω, so the current is 5 ÷ 11, about 0.45 A. The sense resistor is 1 Ω, so its voltage in volts matches the current in amps: about 0.45 V.',
        board: {
          supply: dc(5),
          parts: [
            part('power', 'power-resistor-5w', { '1': '+', '2': 'mid' }, { resistance: 10 }),
            part('sense', 'current-sense-resistor', { '1': 'mid', '2': '-' }, { resistance: 1 }),
          ],
        },
        target: across('current-sense-resistor'),
        byHand: 5 / 11,
      },
      {
        id: 'precision-divider',
        question:
          'A 2.2 kΩ precision resistor sits above a 1 kΩ resistor across 9 V. What voltage is across the 1 kΩ resistor?',
        explain:
          'The lower resistor gets its share of the total: 1 ÷ (2.2 + 1) of 9 V. That is about 2.8 V.',
        board: {
          supply: dc(9),
          parts: [
            part('top', 'precision-resistor', { '1': '+', '2': 'mid' }, { resistance: 2200 }),
            res('bottom', 'mid', '-', 1000),
          ],
        },
        target: across('resistor', 1000),
        byHand: (9 * 1000) / 3200,
      },
      {
        id: 'zero-ohm-current',
        question:
          'A zero-ohm link is in series with a 1 kΩ resistor across 9 V. What current flows through the resistor?',
        explain:
          'The link has almost no resistance, so it takes almost no voltage. The resistor gets all 9 V: 9 V ÷ 1000 Ω is 9 mA.',
        board: {
          supply: dc(9),
          parts: [
            part('link', 'zero-ohm-link', { '1': '+', '2': 'a' }),
            res('resistor', 'a', '-', 1000),
          ],
        },
        target: through('resistor', 1000),
        byHand: 9 / 1000,
      },
      {
        id: 'panel-wiper',
        question:
          'A panel potentiometer is across 9 V, with its Knob position at 0.25. What voltage is on its middle leg?',
        explain:
          'With both ends on the rails, the middle leg gives its fraction of the supply: 0.25 × 9 V is about 2.25 V.',
        board: divider('panel-potentiometer', 0.25),
        target: at('panel-potentiometer', 'wiper'),
        byHand: 2.25,
      },
      {
        id: 'thumbwheel-wiper',
        question:
          'A thumbwheel potentiometer is across 9 V, with its Knob position at 0.8. What voltage is on its middle leg?',
        explain: 'The middle leg gives 0.8 of the supply: 0.8 × 9 V is 7.2 V.',
        board: divider('thumbwheel-potentiometer', 0.8),
        target: at('thumbwheel-potentiometer', 'wiper'),
        byHand: 7.2,
      },
      {
        id: 'multiturn-wiper',
        question:
          'A multiturn trimmer is across 9 V, with its Knob position at 0.1. What voltage is on its middle leg?',
        explain: 'The middle leg gives 0.1 of the supply: 0.1 × 9 V is 0.9 V.',
        board: divider('multiturn-trimmer', 0.1),
        target: at('multiturn-trimmer', 'wiper'),
        byHand: 0.9,
      },
      {
        id: 'trimmer-wiper',
        question:
          'A trimmer potentiometer is across 9 V, with its Knob position at 0.6. What voltage is on its middle leg?',
        explain: 'The middle leg gives 0.6 of the supply: 0.6 × 9 V is 5.4 V.',
        board: divider('trimmer-potentiometer', 0.6),
        target: at('trimmer-potentiometer', 'wiper'),
        byHand: 5.4,
      },
    ],
  },
  {
    id: 'charged-capacitor-kinds',
    type: 'predict-output',
    topic: 'capacitors',
    title: 'Charged capacitor kinds',
    summary:
      'Once any capacitor has charged, no current flows into it. Use that to find its voltage.',
    questions: [
      {
        id: 'electrolytic-63v',
        question:
          'A 63 V electrolytic capacitor is across the lower of two resistors, 1 kΩ above 2 kΩ, from 5 V. What is its voltage once charged?',
        explain:
          'Once charged, the capacitor takes no current, so the divider works as normal. The 2 kΩ gets two thirds of 5 V: about 3.3 V.',
        board: charged(5, 1000, 2000, 'electrolytic-capacitor-63v', true, 10e-6),
        target: across('electrolytic-capacitor-63v'),
        byHand: (5 * 2) / 3,
      },
      {
        id: 'electrolytic-6v3',
        question:
          'A 6.3 V electrolytic capacitor is across the lower of two equal 470 Ω resistors, from 5 V. What is its voltage once charged?',
        explain: 'Two equal resistors split the supply in half: 2.5 V. That is well inside 6.3 V.',
        board: charged(5, 470, 470, 'electrolytic-capacitor-6v3', true, 10e-6),
        target: across('electrolytic-capacitor-6v3'),
        byHand: 2.5,
      },
      {
        id: 'low-esr',
        question:
          'A low-ESR capacitor is across the lower of two resistors, 1 kΩ above 3 kΩ, from 5 V. What is its voltage once charged?',
        explain: 'The 3 kΩ gets three quarters of 5 V: 3.75 V.',
        board: charged(5, 1000, 3000, 'low-esr-capacitor', true, 10e-6),
        target: across('low-esr-capacitor'),
        byHand: 3.75,
      },
      {
        id: 'bipolar',
        question:
          'A bipolar capacitor is across the lower of two resistors, 2.2 kΩ above 1 kΩ, from 5 V. What is its voltage once charged?',
        explain: 'The 1 kΩ gets 1 ÷ 3.2 of 5 V: about 1.56 V.',
        board: charged(5, 2200, 1000, 'bipolar-capacitor', false, 1e-6),
        target: across('bipolar-capacitor'),
        byHand: (5 * 1) / 3.2,
      },
      {
        id: 'polyester',
        question:
          'A polyester capacitor is across the lower of two resistors, 3.3 kΩ above 6.8 kΩ, from 5 V. What is its voltage once charged?',
        explain: 'The 6.8 kΩ gets 6.8 ÷ 10.1 of 5 V: about 3.4 V.',
        board: charged(5, 3300, 6800, 'polyester-capacitor', false, 1e-9),
        target: across('polyester-capacitor'),
        byHand: (5 * 6.8) / 10.1,
      },
      {
        id: 'polypropylene',
        question:
          'A polypropylene capacitor is across the lower of two resistors, 2 kΩ above 1 kΩ, from 5 V. What is its voltage once charged?',
        explain: 'The 1 kΩ gets one third of 5 V: about 1.67 V.',
        board: charged(5, 2000, 1000, 'polypropylene-capacitor', false, 1e-9),
        target: across('polypropylene-capacitor'),
        byHand: 5 / 3,
      },
      {
        id: 'mica',
        question:
          'A mica capacitor is across the lower of two equal 10 kΩ resistors, from 5 V. What is its voltage once charged?',
        explain: 'Two equal resistors split the supply in half: 2.5 V.',
        board: charged(5, 10000, 10000, 'mica-capacitor', false, 1e-9),
        target: across('mica-capacitor'),
        byHand: 2.5,
      },
      {
        id: 'mlcc',
        question:
          'An MLCC capacitor is across the lower of two resistors, 1 kΩ above 4 kΩ, from 5 V. What is its voltage once charged?',
        explain: 'The 4 kΩ gets four fifths of 5 V: 4 V.',
        board: charged(5, 1000, 4000, 'mlcc-capacitor', false, 1e-9),
        target: across('mlcc-capacitor'),
        byHand: 4,
      },
    ],
  },
  {
    id: 'heavy-resistor-faults',
    type: 'spot-the-fault',
    topic: 'resistors',
    title: 'Heavy resistor faults',
    summary: 'Big resistors, exact resistors and links can all be wrong. Find the fault in each.',
    questions: [
      {
        id: 'power-too-small',
        question: 'The 5 W power resistor is damaged when you run it. Which part is wrong?',
        hint: 'A resistor can only turn so much power into heat. Check its Resistance.',
        explain:
          'The power resistor was set to 1 Ω. Across 9 V that is 9 A, or 81 W of heat, far more than 5 W. It should be a much bigger value.',
        board: {
          parts: [
            part('power', 'power-resistor-5w', { '1': '+', '2': 'mid' }, { resistance: 47 }),
            part('sense', 'current-sense-resistor', { '1': 'mid', '2': '-' }, { resistance: 1 }),
            ...ledWithResistor('led', '+', '-', 'green', 470),
          ],
        },
        fault: { type: 'setting', part: 'power', setting: 'resistance', value: 1 },
      },
      {
        id: 'wirewound-too-small',
        question: 'The wirewound resistor is damaged when you run it. Which part is wrong?',
        hint: 'Look at the Resistance of the big resistor.',
        explain:
          'The wirewound resistor was set to 1 Ω. Across 9 V that is 81 W of heat, far more than its 10 W rating.',
        board: {
          parts: [
            part('wirewound', 'wirewound-resistor', { '1': '+', '2': 'mid' }, { resistance: 22 }),
            part('sense', 'current-sense-resistor', { '1': 'mid', '2': '-' }, { resistance: 1 }),
            ...ledWithResistor('led', '+', '-', 'green', 470),
          ],
        },
        fault: { type: 'setting', part: 'wirewound', setting: 'resistance', value: 1 },
      },
      {
        id: 'link-loose',
        question: 'The LED stays dark. Which part is not connected?',
        hint: 'A zero-ohm link looks like a resistor. Check both its legs.',
        explain:
          'One leg of the zero-ohm link is in a row of its own, so the loop is broken. A link only works when both legs are in the Circuit.',
        board: {
          parts: [
            res('resistor', '+', 'a', 470),
            part('link', 'zero-ohm-link', { '1': 'a', '2': 'b' }),
            led('led', 'b', '-'),
          ],
        },
        fault: { type: 'loosePin', part: 'link', pin: '2' },
      },
      {
        id: 'precision-too-small',
        question: 'The red LED is damaged when you run it. Which part is wrong?',
        hint: 'Check the Resistance of the precision resistor.',
        explain:
          'The precision resistor was set to 10 Ω. Far too much current flows through the LED. It should be about 470 Ω.',
        board: {
          parts: [
            part('resistor', 'precision-resistor', { '1': '+', '2': 'a' }, { resistance: 470 }),
            led('led', 'a', '-'),
          ],
        },
        fault: { type: 'setting', part: 'resistor', setting: 'resistance', value: 10 },
      },
    ],
  },
  {
    id: 'big-capacitor-faults',
    type: 'spot-the-fault',
    topic: 'capacitors',
    title: 'Big capacitor faults',
    summary: 'Capacitors have a direction, a voltage rating and a size. Find what is wrong.',
    questions: [
      {
        id: 'electrolytic-backwards',
        question:
          'The 63 V electrolytic capacitor is damaged when you run it. Which part is wrong?',
        hint: 'A big capacitor has a stripe on its − side. Which rail does each leg go to?',
        explain:
          'The capacitor is the wrong way round. An electrolytic capacitor must have its + leg on the + side, or it is damaged.',
        board: steadied('electrolytic-capacitor-63v', 100e-6),
        fault: { type: 'reverse', part: 'capacitor' },
      },
      {
        id: 'low-esr-backwards',
        question: 'The low-ESR capacitor is damaged when you run it. Which part is wrong?',
        hint: 'Check which rail the stripe leg goes to.',
        explain:
          'The low-ESR capacitor is the wrong way round. Like any polarised capacitor, its + leg must go to the + side.',
        board: steadied('low-esr-capacitor', 220e-6),
        fault: { type: 'reverse', part: 'capacitor' },
      },
      {
        id: 'too-much-voltage',
        question: 'The 6.3 V capacitor is damaged when you run it. Which wire is the problem?',
        hint: 'The capacitor should sit at only 4.5 V. Look for a wire that gives it more.',
        explain:
          'This wire joins the capacitor’s + leg to the 9 V rail. The capacitor is only rated for 6.3 V, so it fails.',
        board: {
          parts: [
            res('top', '+', 'mid', 1000),
            res('bottom', 'mid', '-', 1000),
            part(
              'capacitor',
              'electrolytic-capacitor-6v3',
              { positive: 'mid', negative: '-' },
              { capacitance: 100e-6 },
            ),
            ...ledWithResistor('led', '+', '-', 'green', 470),
          ],
        },
        fault: {
          type: 'extraWire',
          from: { part: 'capacitor', pin: 'positive' },
          to: '+',
        },
      },
      {
        id: 'timing-too-small',
        question: 'The LED should come on after a short wait. It never does. Which part is wrong?',
        hint: 'Check the size of the capacitor that sets the wait.',
        explain:
          'The MLCC capacitor was set to 10 µF, a hundred times too big. It fills so slowly that the transistor never turns on. It should be 100 nF.',
        board: {
          parts: [
            res('timing', '+', 'slow', 47000),
            part('capacitor', 'mlcc-capacitor', { '1': 'slow', '2': '-' }, { capacitance: 100e-9 }),
            res('base-resistor', 'slow', 'base', 10000),
            npn('transistor', 'collector', 'base'),
            res('led-resistor', '+', 'la', 470),
            led('led', 'la', 'collector', 'yellow'),
          ],
        },
        fault: { type: 'setting', part: 'capacitor', setting: 'capacitance', value: 10e-6 },
      },
    ],
  },
];
