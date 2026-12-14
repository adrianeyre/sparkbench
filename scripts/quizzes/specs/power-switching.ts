/** Quizzes: discrete MOSFETs and JFETs (#271), thyristors (#272). */
import type { BoardSpec, QuizSpec } from '../types';
import { button, diode, ledWithResistor, part, res } from '../../templates/specs/parts';
import { at, through } from './helpers';

const topic = 'transistors';

/** A JFET with its gate on its source lights an LED from 9 V at its I_DSS. */
const jfetSource = (def: string): BoardSpec => ({
  parts: [
    ...ledWithResistor('led', '+', 'drain', 'green', 100),
    part('jfet', def, { drain: 'drain', gate: '-', source: '-' }),
  ],
});

/** A small MOSFET switches one or two 60 Ω solenoids with 9 V on its gate. */
const fromNineVolts = (def: string, coils: 1 | 2): BoardSpec => ({
  parts: [
    res('pull-down', 'gate', '-', 10000),
    res('feed', '+', 'gate', 100),
    part('mosfet', def, { gate: 'gate', drain: 'drain', source: '-' }),
    ...Array.from({ length: coils }, (_, i) => [
      part(`coil${i + 1}`, 'solenoid-12v', { '1': '+', '2': 'drain' }),
      diode(`coil-diode${i + 1}`, 'drain', '+', 'diode-1n4004'),
    ]).flat(),
  ],
});

/** An AO3400 switches a 60 Ω solenoid with 2.5 V on its gate. */
const fromTwoAndAHalfVolts: BoardSpec = {
  parts: [
    res('top', '+', 'gate', 26000),
    res('bottom', 'gate', '-', 10000),
    part('mosfet', 'ao3400-breakout', { gate: 'gate', drain: 'drain', source: '-' }),
    part('coil', 'solenoid-12v', { '1': '+', '2': 'drain' }),
    diode('coil-diode', 'drain', '+', 'diode-1n4004'),
  ],
};

/** A P-channel IRF9540 switches a 60 Ω solenoid on the + side, its gate pulled to −. */
const highSide: BoardSpec = {
  parts: [
    res('gate-pull', 'gate', '-', 10000),
    part('mosfet', 'irf9540-mosfet', { gate: 'gate', drain: 'drain', source: '+' }),
    part('coil', 'solenoid-12v', { '1': 'drain', '2': '-' }),
    diode('coil-diode', '-', 'drain', 'diode-1n4004'),
  ],
};

/** A MOSFET switches a 60 Ω solenoid with 4.5 V on its gate, like a 5 V board's pin. */
const fromFiveVolts = (def: string): BoardSpec => ({
  parts: [
    res('top', '+', 'gate', 10000),
    res('bottom', 'gate', '-', 10000),
    part('mosfet', def, { gate: 'gate', drain: 'drain', source: '-' }),
    part('coil', 'solenoid-12v', { '1': '+', '2': 'drain' }),
    diode('coil-diode', 'drain', '+', 'diode-1n4004'),
  ],
});

export const POWER_SWITCHING_QUIZZES: QuizSpec[] = [
  {
    id: 'find-the-mosfets',
    type: 'find-the-part',
    topic,
    title: 'MOSFETs: which is which?',
    summary:
      'The 2N7000 and BS170 look alike, but their legs are in a different order. Read each case and find each MOSFET.',
    board: {
      parts: [
        res('pull-down', 'g', '-', 100000),
        button('button', '+', 'g'),
        part('q2n7000', '2n7000-mosfet', { gate: 'g', drain: 'd1', source: '-' }),
        res('r1', '+', 'd1', 1000),
        part('bs170', 'bs170-mosfet', { gate: 'g', drain: 'd2', source: '-' }),
        res('r2', '+', 'd2', 1000),
        part('irlz44n', 'irlz44n-mosfet', { gate: 'g', drain: 'd3', source: '-' }),
        res('r3', '+', 'd3', 1000),
        part('irf540n', 'irf540n-mosfet', { gate: 'g', drain: 'd4', source: '-' }),
        res('r4', '+', 'd4', 1000),
        part('ao3400', 'ao3400-breakout', { gate: 'g', drain: 'd5', source: '-' }),
        res('r5', '+', 'd5', 1000),
        part('irf9540', 'irf9540-mosfet', { gate: 'g', drain: 'd6', source: '+' }),
        res('r6', 'd6', '-', 1000),
      ],
    },
    ask: ['bs170', 'irf540n', 'q2n7000', 'ao3400', 'irf9540', 'irlz44n'],
  },
  {
    id: 'find-the-thyristors-and-jfets',
    type: 'find-the-part',
    topic: 'thyristors-and-power-switching',
    title: 'Thyristors and JFETs',
    summary:
      'An SCR, a TRIAC, a DIAC, an opto-TRIAC, a UJT and two JFETs. The J201 and 2N5457 share a case: read the labels.',
    board: {
      parts: [
        res('r1', '+', 'a', 1000),
        part('scr', 'c106-scr', { anode: 'a', cathode: '-', gate: 'g' }),
        res('r2', 'g', '-', 1000),
        res('r3', '+', 't2', 1000),
        part('triac', 'bt136-triac', { mt2: 't2', mt1: '-', gate: 'tg' }),
        part('diac', 'db3-diac', { a1: 'tg', a2: 'dc' }),
        res('r4', 'dc', '-', 1000),
        res('r5', '+', 'oa', 1000),
        part('opto', 'moc3021-opto-triac', { '1': 'oa', '2': '-', '4': '-', '6': 'ot' }),
        res('r6', '+', 'ot', 1000),
        res('r7', '+', 'b2', 470),
        part('ujt', '2n2646-ujt', { emitter: 'e', b1: 'b1', b2: 'b2' }),
        res('r8', 'b1', '-', 47),
        res('r9', '+', 'e', 47000),
        part('j201', 'j201-jfet', { drain: 'j1', gate: '-', source: '-' }),
        res('r10', '+', 'j1', 1000),
        part('j2n5457', '2n5457-jfet', { drain: 'j2', gate: '-', source: '-' }),
        res('r11', '+', 'j2', 1000),
      ],
    },
    ask: ['triac', 'j201', 'ujt', 'scr', 'opto', 'j2n5457', 'diac'],
  },
  {
    id: 'fet-family-differences',
    type: 'predict-output',
    topic,
    title: 'FET family differences',
    summary:
      'Parts in one family do the same job in different amounts. Predict how much each one passes.',
    questions: [
      {
        id: 'j201-current',
        question:
          'A J201 JFET has its gate joined to its source. It feeds an LED from 9 V. Its I_DSS is about 0.6 mA. What current flows through the LED?',
        explain:
          'With its gate on its source, a JFET passes its I_DSS, whatever the voltage. For the J201 that is about 0.6 mA, a little more with a few volts across it.',
        board: jfetSource('j201-jfet'),
        target: through('led'),
        tolerance: 0.15,
        byHand: 0.0006,
      },
      {
        id: '2n5457-current',
        question:
          'Now a 2N5457 takes its place, again with its gate on its source. Its I_DSS is about 3 mA. What current flows through the LED?',
        explain:
          'The 2N5457 has a wider channel than the J201, so it passes about five times as much: about 3 mA.',
        board: jfetSource('2n5457-jfet'),
        target: through('led'),
        tolerance: 0.15,
        byHand: 0.003,
      },
      {
        id: 'irf540n-from-5v',
        question:
          'An IRF540N switches a 60 Ω solenoid from 9 V, about 0.15 A. Its gate gets 4.5 V, so its resistance is about 0.13 Ω. What voltage is left across it (at its drain)?',
        explain:
          'V = I × R = 0.15 A × 0.13 Ω, about 0.02 V. That is twice what it would be with 9 V on its gate.',
        board: fromFiveVolts('irf540n-mosfet'),
        target: at('irf540n-mosfet', 'drain'),
        tolerance: 0.15,
        byHand: 0.15 * 0.13,
      },
      {
        id: 'irlz44n-from-5v',
        question:
          'An IRLZ44N takes the IRF540N’s place. It is a logic-level MOSFET: from 4.5 V its resistance is about 0.027 Ω. What voltage is left across it now?',
        explain:
          'V = I × R = 0.15 A × 0.027 Ω, about 0.004 V. A logic-level MOSFET is fully on from a 5 V pin, so it wastes far less as heat.',
        board: fromFiveVolts('irlz44n-mosfet'),
        target: at('irlz44n-mosfet', 'drain'),
        tolerance: 0.15,
        byHand: 0.15 * 0.027,
      },
      {
        id: '2n7000-from-9v',
        question:
          'A 2N7000 switches the same 60 Ω solenoid from 9 V, about 0.15 A. Its gate gets 9 V, so its resistance is about 1.3 Ω. What voltage is left across it (at its drain)?',
        explain:
          'V = I × R = 0.15 A × 1.3 Ω, about 0.19 V. The 2N7000 is a small MOSFET: it has far more resistance than the big ones, and it takes at most 200 mA.',
        board: fromNineVolts('2n7000-mosfet', 1),
        target: at('2n7000-mosfet', 'drain'),
        tolerance: 0.15,
        byHand: 0.15 * 1.29,
      },
      {
        id: 'bs170-two-coils',
        question:
          'Now a BS170 switches two of these solenoids side by side, about 0.3 A. That is too much for a 2N7000, but the BS170 takes 500 mA. Its resistance is the same, about 1.3 Ω. What voltage is left across it?',
        explain:
          'V = I × R = 0.3 A × 1.3 Ω, about 0.39 V. The BS170 is the same inside as the 2N7000, but it takes more current. Its legs are the 2N7000’s the other way round, so turn it round if you swap one for the other.',
        board: fromNineVolts('bs170-mosfet', 2),
        target: at('bs170-mosfet', 'drain'),
        tolerance: 0.15,
        byHand: 0.3 * 1.29,
      },
      {
        id: 'ao3400-from-2v5',
        question:
          'An AO3400 on a breakout switches one solenoid, about 0.15 A. Its gate gets just 2.5 V. It is a logic-level MOSFET, so its resistance is about 0.05 Ω. What voltage is left across it?',
        explain:
          'V = I × R = 0.15 A × 0.05 Ω, about 0.007 V. The AO3400 is fully on from 2.5 V, so a 3.3 V board can drive it. An IRF540N would stay off.',
        board: fromTwoAndAHalfVolts,
        target: at('ao3400-breakout', 'drain'),
        tolerance: 0.15,
        byHand: 0.15 * 0.049,
      },
      {
        id: 'irf9540-high-side',
        question:
          'An IRF9540 is a P-channel MOSFET. Its source is on 9 V and the solenoid goes from its drain to −. Its gate is pulled down to 0 V, 9 V below its source, so it is on at about 0.22 Ω. What voltage is at its drain?',
        explain:
          'It drops 0.15 A × 0.22 Ω, about 0.03 V, so its drain sits at about 8.97 V. A P-channel MOSFET switches the + side of a load: pull its gate below its source to turn it on.',
        board: highSide,
        target: at('irf9540-mosfet', 'drain'),
        tolerance: 0.15,
        byHand: 9 - 0.15 * 0.22,
      },
    ],
  },
];
