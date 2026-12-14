/** Quizzes: Capacitors. */
import type { BoardSpec, QuizSpec } from '../types';
import {
  button,
  cap,
  ceramic,
  diode,
  led,
  ledWithResistor,
  npn,
  part,
  res,
} from '../../templates/specs/parts';
import { across, battery, through } from './helpers';

const topic = 'capacitors';

/** A capacitor charging through 10 kΩ turns a transistor and its LED on after a pause. */
const delayOn: BoardSpec = {
  parts: [
    res('timing', '+', 'slow', 10000),
    cap('capacitor', 'slow', '-', 10e-6),
    res('base-resistor', 'slow', 'base', 10000),
    npn('transistor', 'collector', 'base'),
    res('led-resistor', '+', 'la', 470),
    led('led', 'la', 'collector', 'yellow'),
  ],
};

/** An LED with a big capacitor across the battery to steady it. */
const steadied = (def = 'capacitor', capacitance = 100e-6): BoardSpec => ({
  parts: [
    part('capacitor', def, { positive: '+', negative: '-' }, { capacitance }),
    ...ledWithResistor('led', '+', '-', 'green', 470),
  ],
});

/** A wave through a diode, smoothed by a capacitor, lights an LED. */
const smoothing: BoardSpec = {
  supply: {
    def: 'function-generator',
    settings: { waveform: 'sine', frequency: 50, amplitude: 8, offset: 0 },
  },
  parts: [
    diode('diode', '+', 'dc', 'rectifier-diode-3a'),
    cap('capacitor', 'dc', '-', 470e-6),
    ...ledWithResistor('led', 'dc', '-', 'green', 1000),
  ],
};

/** A regulator with a capacitor on each side, then a load. */
const regulated = (def: string, supply: number, load: BoardSpec['parts']): BoardSpec => ({
  supply: battery(supply),
  parts: [
    part('regulator', def, { input: '+', ground: '-', output: 'out' }),
    ceramic('input-cap', '+', '-', 330e-9),
    ceramic('output-cap', 'out', '-', 100e-9),
    ...load,
  ],
});

export const CAPACITORS: QuizSpec[] = [
  {
    id: 'find-capacitor-kinds',
    type: 'find-the-part',
    topic,
    title: 'Capacitor kinds',
    summary: 'Big, small, blobby and huge. Find each kind of capacitor.',
    board: {
      supply: { def: 'usb-supply' },
      parts: [
        button('button', '+', 'store'),
        part(
          'supercap',
          'supercapacitor',
          { positive: 'store', negative: '-' },
          { capacitance: 1 },
        ),
        res('resistor', 'store', 'la', 220),
        led('led', 'la', '-'),
        cap('electrolytic', '+', '-', 100e-6),
        ceramic('ceramic', '+', '-', 100e-9),
        part(
          'tantalum',
          'tantalum-capacitor',
          { positive: '+', negative: '-' },
          { capacitance: 10e-6 },
        ),
      ],
    },
    ask: ['electrolytic', 'ceramic', 'supercap', 'tantalum', 'button'],
  },
  {
    id: 'find-coils-and-filters',
    type: 'find-the-part',
    topic,
    title: 'Coils and filters',
    summary: 'Parts that steady a supply: find the coil, the regulator and their helpers.',
    board: {
      parts: [
        diode('diode', '+', 'raw', 'rectifier-diode-3a'),
        part('coil', 'inductor', { '1': 'raw', '2': 'in' }, { inductance: 0.01 }),
        cap('big-cap', 'in', '-', 220e-6),
        part('regulator', 'regulator-7805', { input: 'in', ground: '-', output: 'out' }),
        ceramic('small-cap', 'out', '-', 100e-9),
        res('resistor', 'out', 'la', 220),
        led('led', 'la', '-', 'blue'),
      ],
    },
    ask: ['coil', 'regulator', 'small-cap', 'diode', 'big-cap', 'led'],
  },
  {
    id: 'charged-capacitor-voltages',
    type: 'predict-output',
    topic,
    title: 'Charged capacitor voltages',
    summary:
      'Once a capacitor has charged, no current flows into it. Use that to find its voltage.',
    questions: [
      {
        id: 'across-a-divider',
        question:
          'A 1 kΩ resistor sits above a 2 kΩ resistor across 9 V. A 1 µF capacitor is across the 2 kΩ. What is the capacitor voltage once it has charged?',
        explain:
          'Once charged, the capacitor takes no current, so the divider works as normal. The 2 kΩ gets two thirds of 9 V: about 6 V.',
        board: {
          parts: [
            res('top', '+', 'mid', 1000),
            res('bottom', 'mid', '-', 2000),
            cap('capacitor', 'mid', '-', 1e-6),
          ],
        },
        target: across('capacitor'),
        byHand: 6,
      },
      {
        id: 'blocked',
        question:
          'A 1 kΩ resistor, a 1 µF capacitor and another 1 kΩ resistor are in series across 9 V. What is the capacitor voltage once it has charged?',
        explain:
          'When the capacitor is full, no current flows. With no current, the resistors drop no voltage, so the capacitor has all 9 V.',
        board: {
          parts: [
            res('r1', '+', 'a', 1000),
            cap('capacitor', 'a', 'b', 1e-6),
            res('r2', 'b', '-', 1000),
          ],
        },
        target: across('capacitor'),
        byHand: 9,
      },
      {
        id: 'ceramic-divider',
        question:
          'A 2.2 kΩ resistor sits above a 3.3 kΩ resistor across a 5 V battery. A 100 nF ceramic capacitor is across the 3.3 kΩ. What is its voltage?',
        explain:
          'The capacitor takes no steady current. The 3.3 kΩ is 3.3 ÷ 5.5 = 0.6 of the total, so it gets 0.6 × 5 V = 3 V.',
        board: {
          supply: battery(5),
          parts: [
            res('top', '+', 'mid', 2200),
            res('bottom', 'mid', '-', 3300),
            ceramic('capacitor', 'mid', '-', 100e-9),
          ],
        },
        target: across('ceramic-capacitor'),
        byHand: 3,
      },
      {
        id: 'across-a-zener',
        question:
          'A 1 µF tantalum capacitor is across a 5.1 V zener diode. A 1 kΩ resistor feeds them from 9 V. What is the capacitor voltage?',
        explain:
          'The capacitor is across the zener, so it has the same voltage. The zener holds about 5.1 V.',
        board: {
          parts: [
            res('resistor', '+', 'z', 1000),
            part('zener', 'zener-diode', { anode: '-', cathode: 'z' }, { voltage: 5.1 }),
            part(
              'capacitor',
              'tantalum-capacitor',
              { positive: 'z', negative: '-' },
              { capacitance: 1e-6 },
            ),
          ],
        },
        target: across('tantalum-capacitor'),
        byHand: 5.1,
      },
      {
        id: 'across-an-led',
        question:
          'A red LED is lit through a 470 Ω resistor from 9 V. A 1 µF capacitor is across the LED. What is the capacitor voltage?',
        explain:
          'The capacitor sits across the LED, so it has the LED’s voltage. A lit red LED takes about 1.8 V.',
        board: {
          parts: [
            res('resistor', '+', 'a', 470),
            led('led', 'a', '-'),
            cap('capacitor', 'a', '-', 1e-6),
          ],
        },
        target: across('capacitor'),
        byHand: 1.8,
      },
    ],
  },
  {
    id: 'capacitors-and-current',
    type: 'predict-output',
    topic,
    title: 'Capacitors and current',
    summary: 'A charged capacitor blocks steady current. Work out where the current still goes.',
    questions: [
      {
        id: 'led-with-capacitor',
        question:
          'A red LED and a 470 Ω resistor are in series across 9 V, with a 1 µF capacitor across the LED. What current flows through the LED?',
        explain:
          'Once the capacitor is charged it takes no current. So the LED gets the usual current: (9 − 1.8) V ÷ 470 Ω, about 15 mA.',
        board: {
          parts: [
            res('resistor', '+', 'a', 470),
            led('led', 'a', '-'),
            cap('capacitor', 'a', '-', 1e-6),
          ],
        },
        target: through('led'),
        byHand: 7.2 / 470,
      },
      {
        id: 'divider-current',
        question:
          'A 1 kΩ resistor sits above a 2 kΩ resistor across 9 V, with a 1 µF capacitor across the 2 kΩ. What current flows through the 1 kΩ?',
        explain:
          'The charged capacitor takes no current, so it is just 1 kΩ + 2 kΩ = 3 kΩ. 9 V ÷ 3000 Ω is 3 mA.',
        board: {
          parts: [
            res('top', '+', 'mid', 1000),
            res('bottom', 'mid', '-', 2000),
            cap('capacitor', 'mid', '-', 1e-6),
          ],
        },
        target: through('resistor', 1000),
        byHand: 0.003,
      },
      {
        id: 'blocked-branch',
        question:
          'One path has a 1 kΩ resistor and a 1 µF capacitor in series. Next to it is a 2.2 kΩ resistor on its own. Both are across 9 V. What current flows through the 2.2 kΩ?',
        explain:
          'The capacitor path takes no steady current, but that does not change the other path. It gets the full 9 V: 9 V ÷ 2200 Ω is about 4.1 mA.',
        board: {
          parts: [
            res('series', '+', 'a', 1000),
            cap('capacitor', 'a', '-', 1e-6),
            res('other', '+', '-', 2200),
          ],
        },
        target: through('resistor', 2200),
        byHand: 9 / 2200,
      },
      {
        id: 'green-led-path',
        question:
          'A green LED and a 1 kΩ resistor are across 9 V. Next to them, a 1 µF capacitor and a 470 Ω resistor are in series. What current flows through the LED?',
        explain:
          'The capacitor path blocks steady current, so only the LED path counts. (9 − 2) V ÷ 1000 Ω is about 7 mA.',
        board: {
          parts: [
            ...ledWithResistor('led', '+', '-', 'green', 1000),
            res('series', '+', 'c', 470),
            cap('capacitor', 'c', '-', 1e-6),
          ],
        },
        target: through('led'),
        byHand: 0.007,
      },
    ],
  },
  {
    id: 'supply-capacitors',
    type: 'predict-output',
    topic,
    title: 'Supply capacitors',
    summary:
      'Capacitors steady a regulator but do not change its output. Predict the steady values.',
    questions: [
      {
        id: 'five-volt-load',
        question:
          'A 7805 regulator runs from 9 V, with a small capacitor on each side. A 1 kΩ load is on its output. What current flows through the load?',
        explain:
          'The 7805 gives 5 V. The capacitors take no steady current. So the load carries 5 V ÷ 1000 Ω = 5 mA.',
        board: regulated('regulator-7805', 9, [res('load', 'out', '-', 1000)]),
        target: through('resistor'),
        byHand: 0.005,
      },
      {
        id: 'five-volt-out',
        question:
          'A 7805 regulator runs from 12 V and feeds a 2.2 kΩ load. What is the voltage across the load?',
        explain: 'The 7805 holds its output at about 5 V, even from 12 V. The load gets 5 V.',
        board: regulated('regulator-7805', 12, [res('load', 'out', '-', 2200)]),
        target: across('resistor'),
        byHand: 5,
      },
      {
        id: 'three-volt-load',
        question:
          'A 3.3 V regulator runs from 9 V and feeds a 330 Ω load. What current flows through the load?',
        explain: 'The regulator gives about 3.3 V. So the load carries 3.3 V ÷ 330 Ω, about 10 mA.',
        board: regulated('regulator-3v3', 9, [res('load', 'out', '-', 330)]),
        target: through('resistor'),
        byHand: 0.01,
      },
      {
        id: 'nine-volt-out',
        question:
          'A 7809 regulator runs from a 12 V battery and feeds a 1 kΩ load. What current flows through the load?',
        explain: 'The 7809 gives 9 V. So the load carries 9 V ÷ 1000 Ω = 9 mA.',
        board: regulated('regulator-7809', 12, [res('load', 'out', '-', 1000)]),
        target: through('resistor'),
        byHand: 0.009,
      },
      {
        id: 'led-on-five',
        question:
          'A 7805 regulator runs from 9 V. Its output feeds a red LED through a 220 Ω resistor. What current flows through the LED?',
        explain:
          'The output is 5 V. The resistor gets 5 − 1.8 = 3.2 V, so 3.2 V ÷ 220 Ω is about 15 mA.',
        board: regulated('regulator-7805', 9, [
          res('resistor', 'out', 'la', 220),
          led('led', 'la', '-'),
        ]),
        target: through('led'),
        byHand: 3.2 / 220,
      },
    ],
  },
  {
    id: 'capacitor-mistakes',
    type: 'spot-the-fault',
    topic,
    title: 'Capacitor mistakes',
    summary: 'Capacitors can be put in backwards or bypassed. Find the mistake in each circuit.',
    questions: [
      {
        id: 'backwards-across-supply',
        question: 'The big capacitor gets hot and is damaged when you run it. Which part is wrong?',
        hint: 'A big capacitor has a stripe on its − side. Which rail does each leg go to?',
        explain:
          'The capacitor is the wrong way round. A big (electrolytic) capacitor must have its − leg on the − side, or it is damaged.',
        board: steadied(),
        fault: { type: 'reverse', part: 'capacitor' },
      },
      {
        id: 'tantalum-backwards',
        question: 'The small blobby capacitor is damaged when you run it. Which part is wrong?',
        hint: 'A tantalum capacitor has a + side too. Check which way it faces.',
        explain:
          'The tantalum capacitor is the wrong way round. Like an electrolytic, its + leg must go to the + side.',
        board: steadied('tantalum-capacitor', 10e-6),
        fault: { type: 'reverse', part: 'capacitor' },
      },
      {
        id: 'led-cap-backwards',
        question: 'The LED lights, but the capacitor next to it is damaged. What is wrong?',
        hint: 'Look at the stripe on the capacitor across the LED.',
        explain:
          'The capacitor across the LED is the wrong way round. Even 2 V the wrong way can damage a big capacitor.',
        board: {
          parts: [
            res('resistor', '+', 'a', 470),
            led('led', 'a', '-'),
            cap('capacitor', 'a', '-', 100e-6),
          ],
        },
        fault: { type: 'reverse', part: 'capacitor' },
      },
      {
        id: 'smoothing-diode',
        question: 'The smoothed LED stays dark. Which part is wrong?',
        hint: 'The diode should let the top of each wave through to the capacitor.',
        explain:
          'The diode is the wrong way round. It only passes the bottom of each wave, below 0 V, so the LED never gets a forward voltage.',
        board: smoothing,
        fault: { type: 'reverse', part: 'diode' },
      },
      {
        id: 'smoothing-short',
        question: 'The LED stays dark and the supply strains. Which wire is the problem?',
        hint: 'Look for a wire across the capacitor.',
        explain:
          'This wire joins the two legs of the capacitor, which shorts the supply through the diode. The LED gets nothing.',
        board: smoothing,
        fault: {
          type: 'extraWire',
          from: { part: 'capacitor', pin: 'positive' },
          to: { part: 'capacitor', pin: 'negative' },
        },
      },
    ],
  },
  {
    id: 'delay-circuit-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Delay circuit faults',
    summary:
      'A capacitor charges, then a transistor turns an LED on. Find what stops the LED coming on.',
    questions: [
      {
        id: 'timing-too-big',
        question: 'The LED should come on after a short wait. It never does. Which part is wrong?',
        hint: 'Check the resistor that charges the capacitor.',
        explain:
          'The charging resistor is 10 MΩ. With the 10 kΩ base resistor taking most of the voltage, the capacitor never charges enough to turn the transistor on.',
        board: delayOn,
        fault: { type: 'setting', part: 'timing', setting: 'resistance', value: 10000000 },
      },
      {
        id: 'cap-shorted',
        question: 'The LED never comes on. Which wire is the problem?',
        hint: 'Is there a wire across the capacitor?',
        explain:
          'This wire joins both legs of the capacitor, so it can never charge. Its voltage stays at 0 V and the transistor stays off.',
        board: delayOn,
        fault: {
          type: 'extraWire',
          from: { part: 'capacitor', pin: 'positive' },
          to: { part: 'capacitor', pin: 'negative' },
        },
      },
      {
        id: 'base-loose',
        question:
          'The capacitor charges, but the LED stays dark. Which part is in the wrong place?',
        hint: 'Follow the path from the capacitor to the transistor.',
        explain:
          'One leg of the base resistor is in a row on its own. No current reaches the transistor’s base, so it stays off.',
        board: delayOn,
        fault: { type: 'loosePin', part: 'base-resistor', pin: '2' },
      },
      {
        id: 'delay-led-backwards',
        question: 'The transistor turns on, but the LED stays dark. What is wrong?',
        hint: 'Which way round is the LED?',
        explain:
          'The LED is the wrong way round, so it blocks the current that the transistor would let through.',
        board: delayOn,
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'timing-cap-backwards',
        question: 'The timing capacitor is damaged when you run it. Which part is wrong?',
        hint: 'Check the stripe on the timing capacitor.',
        explain:
          'The timing capacitor is the wrong way round. Its − leg must go to the − rail, or it is damaged as it charges.',
        board: delayOn,
        fault: { type: 'reverse', part: 'capacitor' },
      },
    ],
  },
  {
    id: 'store-and-steady-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Store and steady faults',
    summary: 'Capacitors that store charge and steady a supply. Find what spoils each one.',
    questions: [
      {
        id: 'smoothing-led-backwards',
        question: 'The capacitor is charged, but the LED stays dark. What is wrong?',
        hint: 'Look at which way the LED faces.',
        explain: 'The LED is the wrong way round, so it blocks the current from the capacitor.',
        board: smoothing,
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'steady-led-unplugged',
        question:
          'The capacitor steadies the battery, but the LED stays dark. Which wire is wrong?',
        hint: 'Follow the LED back to the − rail.',
        explain:
          'The wire from the LED is one column away from its leg, so the LED’s path is broken.',
        board: steadied(),
        fault: { type: 'unplug', wire: { part: 'led', pin: 'cathode' } },
      },
      {
        id: 'regulator-short',
        question: 'The LED stays dark and the regulator works too hard. Which wire is the problem?',
        hint: 'Is there a wire across the small capacitor on the output?',
        explain:
          'This wire joins the regulator output straight to the − rail. That shorts the output, so the LED gets nothing.',
        board: regulated('regulator-7805', 9, [
          res('resistor', 'out', 'la', 220),
          led('led', 'la', '-'),
        ]),
        fault: {
          type: 'extraWire',
          from: { part: 'output-cap', pin: '1' },
          to: { part: 'output-cap', pin: '2' },
        },
      },
      {
        id: 'steady-big-resistor',
        question: 'The LED is far too dim to see. Which part is wrong?',
        hint: 'Read the value of the resistor in the LED’s path.',
        explain:
          'The resistor is 220 kΩ, so the LED gets almost no current. A capacitor does not help: it only steadies the voltage.',
        board: steadied(),
        fault: { type: 'setting', part: 'led-resistor', setting: 'resistance', value: 220000 },
      },
    ],
  },
];
