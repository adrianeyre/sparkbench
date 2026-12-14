/** Quizzes: the #284 displays and meters. */
import type { QuizSpec } from '../types';
import { part, res } from '../../templates/specs/parts';
import { battery } from './helpers';

const topic = 'screens-and-displays';

/** A bare 4-digit display lighting segment a of digit 1 through 330 Ω. */
const firstSegment = (def: 'seven-segment-4digit-cc' | 'seven-segment-4digit-ca') => ({
  supply: battery(5),
  parts:
    def === 'seven-segment-4digit-cc'
      ? [res('resistor', '+', 'seg', 330), part('digits', def, { a: 'seg', d1: '-' })]
      : [part('digits', def, { d1: '+', a: 'seg' }), res('resistor', 'seg', '-', 330)],
});

/** The nixie on its supply, the 0 cathode grounded, through a 10 kΩ anode resistor. */
const nixie = {
  supply: battery(12),
  parts: [
    part('hv', 'nixie-hv-supply', { vin: '+', gnd: '-', hv: 'hv' }),
    res('resistor', 'hv', 'anode', 10_000),
    part('tube', 'nixie-in14', { a: 'anode', k0: '-' }),
  ],
};

export const DISPLAY_METER_QUIZZES: QuizSpec[] = [
  {
    id: 'find-the-glowing-digit',
    type: 'find-the-part',
    topic,
    title: 'Glowing digits',
    summary:
      'LED digits, a 16-segment display, a nixie tube, a VFD tube and an APA102 LED strip. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        part('digits', 'seven-segment-4digit-cc', {}),
        part('letter', 'sixteen-segment', {}),
        part('nixie', 'nixie-in14', {}),
        part('vfd', 'vfd-tube', {}),
        part('strip', 'apa102-strip', {}),
      ],
    },
    ask: ['digits', 'letter', 'nixie', 'vfd', 'strip'],
  },
  {
    id: 'find-the-screen',
    type: 'find-the-part',
    topic,
    title: 'Which screen?',
    summary:
      'A square colour TFT, a round one, a 128×64 graphic LCD and the battery that runs them. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        part('square', 'tft-st7789', { vcc: '+', gnd: '-' }),
        part('round', 'tft-gc9a01', { vcc: '+', gnd: '-' }),
        part('graphic', 'lcd-st7920', { vdd: '+', vss: '-' }),
      ],
    },
    ask: ['square', 'round', 'graphic', 'supply'],
  },
  {
    id: 'find-the-meter',
    type: 'find-the-part',
    topic,
    title: 'Meters and supplies',
    summary:
      'A moving-coil voltmeter, a moving-coil ammeter, a digital panel meter and a nixie’s high-voltage supply. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        part('volts', 'panel-voltmeter', { pos: '+', neg: '-' }),
        part('amps', 'panel-ammeter', { pos: '+' }),
        part('digital', 'panel-meter-digital', { vcc: '+', gnd: '-' }),
        part('hv', 'nixie-hv-supply', { vin: '+', gnd: '-' }),
      ],
    },
    ask: ['volts', 'amps', 'digital', 'hv'],
  },
  {
    id: 'display-and-meter-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Display and meter faults',
    summary:
      'Digits that stay dark, a nixie that burns out and an ammeter in the wrong place. Find the one mistake in each.',
    questions: [
      {
        id: 'anode-as-cathode',
        question:
          'This is a common-anode display. Segment a of its first digit should light. Which wire is wrong?',
        hint: 'Common anode: which way do all the LEDs inside face?',
        explain:
          'The digit’s common Pin goes to −, as it would on a common-cathode display. On a common-anode one every LED faces the other way: the common Pin must go to +, and the segment to − through its resistor.',
        board: firstSegment('seven-segment-4digit-ca'),
        fault: { type: 'otherRail', wire: { part: 'digits', pin: 'd1' } },
      },
      {
        id: 'cathode-as-anode',
        question:
          'This is a common-cathode display. Segment a of its first digit should light. Which wire is wrong?',
        hint: 'Common cathode: where must the digit’s common Pin go?',
        explain:
          'The digit’s common Pin goes to +, as on a common-anode display. A common-cathode display shares its cathodes: the common Pin must go to −.',
        board: firstSegment('seven-segment-4digit-cc'),
        fault: { type: 'otherRail', wire: { part: 'digits', pin: 'd1' } },
      },
      {
        id: 'sixteen-com-loose',
        question:
          'The 16-segment display should light its top-left bar. Which wire is the problem?',
        hint: 'Every segment’s current leaves through one Pin.',
        explain:
          'The COM wire joins nothing, so the current has no way back to −. Every segment shares that one common cathode.',
        board: {
          supply: battery(5),
          parts: [
            res('resistor', '+', 'seg', 330),
            part('letter', 'sixteen-segment', { a1: 'seg', com: '-' }),
          ],
        },
        fault: { type: 'unplug', wire: { part: 'letter', pin: 'com' } },
      },
      {
        id: 'nixie-no-resistor',
        question: 'The nixie glows brightly, then fails. Which wire caused it?',
        hint: 'What limits the current once the neon has struck?',
        explain:
          'This wire joins the 170 V straight to the anode, skipping the 10 kΩ resistor. Once a neon glow strikes, it takes all the current it can get: nothing limits it, and the cathode burns out.',
        board: nixie,
        fault: {
          type: 'extraWire',
          from: { part: 'hv', pin: 'hv' },
          to: { part: 'tube', pin: 'a' },
        },
      },
      {
        id: 'ammeter-across',
        question:
          'The ammeter should read the current through the resistor. Which wire burns it out?',
        hint: 'An ammeter goes in series. What happens if it is across the supply?',
        explain:
          'This wire puts the ammeter straight across the battery. Its shunt has almost no resistance, so a huge current flows through it and burns it out.',
        board: {
          supply: battery(9),
          parts: [
            part('amps', 'panel-ammeter', { pos: '+', neg: 'load' }),
            part('load', 'power-resistor-5w', { '1': 'load', '2': '-' }, { resistance: 27 }),
          ],
        },
        fault: { type: 'extraWire', from: { part: 'amps', pin: 'neg' }, to: '-' },
      },
    ],
  },
];
