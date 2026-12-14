/** Quizzes: light parts (#273) and power control modules (#244). */
import type { BoardSpec, QuizSpec } from '../types';
import { part, res } from '../../templates/specs/parts';
import { battery, through } from './helpers';

/** A part with nothing wired: the Quiz is about telling them apart. */
const loose = (id: string, def: string) => part(id, def, {});

/** An IRF520 module with SIG and a 100 Ω, 5 W load both on the supply's voltage. */
const irf520 = (voltage: number): BoardSpec => ({
  supply: battery(voltage),
  parts: [
    part('mosfet', 'irf520-module', {
      sig: '+',
      gnd: '-',
      vin: '+',
      gndIn: '-',
      vplus: '+',
      vminus: 'out',
    }),
    part('load', 'power-resistor-5w', { '1': '+', '2': 'out' }, { resistance: 100 }),
  ],
});

export const LIGHT_POWER_QUIZZES: QuizSpec[] = [
  {
    id: 'find-the-light-part',
    type: 'find-the-part',
    topic: 'leds-and-diodes',
    title: 'Which light part is which?',
    summary:
      'Photodiode, laser diode, varactor, flashing LED, power LED and a tiny bulb. Find each one.',
    board: {
      supply: battery(9),
      parts: [
        loose('photodiode', 'bpw34-photodiode'),
        loose('laser', 'laser-diode'),
        loose('varactor', 'bb910-varactor'),
        loose('flasher', 'flashing-led'),
        loose('star', 'star-power-led'),
        loose('bulb', 'grain-of-wheat-bulb'),
      ],
    },
    ask: ['photodiode', 'laser', 'varactor', 'flasher', 'star', 'bulb'],
  },
  {
    id: 'find-the-beam-part',
    type: 'find-the-part',
    topic: 'sensors',
    title: 'Beams and slots',
    summary: 'A neon lamp, a slotted switch, a laser module and its receiver. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        loose('neon', 'ne2-neon-lamp'),
        loose('slot', 'slotted-optical-switch'),
        loose('laser', 'ky008-laser-module'),
        loose('receiver', 'laser-receiver-module'),
      ],
    },
    ask: ['neon', 'slot', 'laser', 'receiver'],
  },
  {
    id: 'find-the-power-module',
    type: 'find-the-part',
    topic: 'thyristors-and-power-switching',
    title: 'Which power switch is which?',
    summary:
      'A relay module, a solid-state relay, a MOSFET module and an electromagnet module all let a board switch big loads. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        loose('relays', 'relay-module-4ch'),
        loose('ssr', 'solid-state-relay'),
        loose('mosfet', 'irf520-module'),
        loose('magnet', 'electromagnet-module'),
      ],
    },
    ask: ['relays', 'ssr', 'mosfet', 'magnet'],
  },
  {
    id: 'light-and-power-sums',
    type: 'predict-output',
    topic: 'transistors',
    title: 'Lasers, bulbs and MOSFET modules',
    summary: 'Work out the currents in a laser, a bulb and an IRF520 module.',
    questions: [
      {
        id: 'laser-current',
        question:
          'A laser diode is fed from 9 V through 220 Ω. It drops about 2.3 V. What current flows through it?',
        explain:
          'The resistor gets 9 − 2.3 = 6.7 V, so 6.7 V ÷ 220 Ω is about 30 mA: past the 20 mA threshold, so it lases.',
        board: {
          supply: battery(9),
          parts: [
            res('resistor', '+', 'a', 220),
            part('laser', 'laser-diode', { common: 'a', ld: '-' }),
          ],
        },
        target: through('laser-diode'),
        byHand: 6.7 / 220,
      },
      {
        id: 'bulb-current',
        question:
          'A 12 V grain-of-wheat bulb is lit from a 12 V battery. Hot, its filament is about 200 Ω. What current flows once it glows?',
        explain:
          'Once the filament is hot, 12 V ÷ 200 Ω is about 60 mA. For a moment at switch-on, the cold filament takes several times that.',
        board: {
          supply: battery(12),
          parts: [part('bulb', 'grain-of-wheat-bulb', { '1': '+', '2': '-' })],
        },
        target: through('grain-of-wheat-bulb'),
        tolerance: 0.2,
        byHand: 0.06,
      },
      {
        id: 'irf520-five-volts',
        question:
          'An IRF520 module’s SIG is on 5 V, and it switches a 100 Ω load from the same 5 V. What current flows through the load?',
        explain:
          'At 5 V the MOSFET is on and drops only a little. The load gets nearly all 5 V: 5 V ÷ 100 Ω is about 50 mA.',
        board: irf520(5),
        target: through('power-resistor-5w'),
        byHand: 0.048,
      },
      {
        id: 'irf520-three-volts',
        question:
          'Now SIG and the load are both on 3.3 V, as from a 3.3 V board. What current flows through the 100 Ω load?',
        explain:
          'The IRF520 needs about 4 V to turn on well. At 3.3 V it barely conducts, so only a few milliamps flow. A 3.3 V board needs a logic-level MOSFET.',
        board: irf520(3.3),
        target: through('power-resistor-5w'),
        tolerance: 0.5,
        byHand: 0.005,
      },
    ],
  },
];
