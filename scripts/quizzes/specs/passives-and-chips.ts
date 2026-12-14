/**
 * Quizzes: more passives (#274) and the Microcontroller chips (#269). Each
 * Family of look-alikes gets a find-the-part Quiz that asks what tells its
 * members apart.
 */
import type { QuizSpec } from '../types';
import { ceramic, diode, led, ledWithResistor, part, res } from '../../templates/specs/parts';
import {
  attiny,
  atmega,
  CHIP_BLINK_C,
  loadedCrystal,
  TINY_BLINK_C,
} from '../../templates/specs/passives-and-chips';
import { battery } from './helpers';

export const PASSIVES_AND_CHIPS: QuizSpec[] = [
  {
    id: 'find-clock-parts',
    type: 'find-the-part',
    topic: 'logic-and-digital',
    title: 'Crystal, resonator or oscillator: what’s the difference?',
    summary:
      'Two crystals, a 3-pin resonator and an oscillator can all set a beat. Find each one, and spot what makes it different: its size, its legs, or the power it needs.',
    board: {
      supply: battery(5),
      parts: [
        part('inverter', 'not-gate', { '14': '+', '7': '-', '1': 'w-in', '2': 'w-out' }),
        part('watch', 'watch-crystal', { '1': 'w-in', '2': 'w-out' }),
        res('feedback', 'w-in', 'w-out', 10e6),
        ceramic('w-c1', 'w-in', '-', 22e-12),
        ceramic('w-c2', 'w-out', '-', 22e-12),
        part('quartz', 'quartz-crystal', { '1': 'q1', '2': 'q2' }),
        ceramic('q-c1', 'q1', '-', 22e-12),
        ceramic('q-c2', 'q2', '-', 22e-12),
        part('resonator', 'ceramic-resonator', { '1': 'r1', gnd: '-', '2': 'r2' }),
        part('oscillator', 'crystal-oscillator', { '14': '+', '7': '-', '8': 'clock' }),
        res('clock-load', 'clock', '-', 10e3),
      ],
    },
    ask: ['watch', 'quartz', 'resonator', 'oscillator'],
  },
  {
    id: 'find-surge-guards',
    type: 'find-the-part',
    topic: 'power-supplies-and-batteries',
    title: 'Varistor, gas tube or thermistor: what’s the difference?',
    summary:
      'Three parts guard this big capacitor’s supply in different ways: one against a rush of current at switch-on, two against voltage spikes. Find each one, and the capacitor.',
    board: {
      supply: battery(9),
      parts: [
        part('ntc', 'inrush-ntc', { '1': '+', '2': 'line' }),
        part(
          'reservoir',
          'capacitor',
          { positive: 'line', negative: '-' },
          { capacitance: 470e-6 },
        ),
        part('mov', 'varistor', { '1': 'line', '2': '-' }),
        part('gdt', 'gas-discharge-tube', { '1': 'line', '2': '-' }),
        ...ledWithResistor('led', 'line', '-', 'green', 1000),
      ],
    },
    ask: ['ntc', 'reservoir', 'mov', 'gdt'],
  },
  {
    id: 'find-networks-and-trimmers',
    type: 'find-the-part',
    topic: 'resistors',
    title: 'Resistor networks and adjustable capacitors: what’s the difference?',
    summary:
      'A strip of resistors with one shared end, a chip of separate resistors, and two capacitors you can turn. Find each, and how they differ.',
    board: {
      supply: battery(5),
      parts: [
        part(
          'array',
          'sip-resistor-array',
          {
            '1': '+',
            '2': 'a',
            '3': '+',
            '4': '+',
            '5': '+',
            '6': '+',
            '7': '+',
            '8': '+',
            '9': '+',
          },
          { resistance: 1000 },
        ),
        led('led-a', 'a', '-', 'red'),
        part('network', 'dip-resistor-network', {
          '1': 'b',
          '2': '+',
          '3': '+',
          '4': '+',
          '5': '+',
          '6': '+',
          '7': '+',
          '8': '+',
          '9': '+',
          '10': '+',
          '11': '+',
          '12': '+',
          '13': '+',
          '14': '+',
          '15': '+',
          '16': '+',
        }),
        led('led-b', 'b', '-', 'green'),
        part('trimmer', 'trimmer-capacitor', { '1': '+', '2': '-' }),
        {
          ...part('tuner', 'tuning-capacitor', { '1': '+', '2': '-' }),
          rotations: [0, 90, 180, 270],
        },
      ],
    },
    ask: ['array', 'network', 'trimmer', 'tuner'],
  },
  {
    id: 'find-windings-and-relay',
    type: 'find-the-part',
    topic: 'leds-and-diodes',
    title: 'Transformer, choke or relay: what’s the difference?',
    summary:
      'Each has coils of wire inside. One makes low-voltage AC, one matches a speaker, one blocks noise and one is a switch. Find each.',
    board: {
      supply: {
        def: 'function-generator',
        settings: { waveform: 'sine', frequency: 50, amplitude: 8.5, offset: 0 },
      },
      parts: [
        part(
          'mains-transformer',
          'centre-tap-transformer',
          { P1: '+', P2: '-', S1: 'a', CT: '-', S2: 'b' },
          { primaryVoltage: 6, secondaryVoltage: 6 },
        ),
        diode('diode-a', 'a', 'dc'),
        diode('diode-b', 'b', 'dc'),
        part('choke', 'common-mode-choke', { '1': 'dc', '2': 'dc-out', '4': 'back', '3': '-' }),
        ...ledWithResistor('led', 'dc-out', 'back', 'green', 1000),
        part('audio-transformer', 'audio-output-transformer', {
          P1: '+',
          CT: 'tap',
          P2: '-',
          S1: 'spk',
          S2: 'spk-back',
        }),
        res('tap-load', 'tap', '-', 100e3),
        part('speaker', 'speaker', { positive: 'spk', negative: 'spk-back' }),
        part('relay', 'reed-relay', { '1': 'dc', '8': '-', '4': 'dc', '5': 'k' }),
        res('relay-load', 'k', '-', 10e3),
      ],
    },
    ask: ['mains-transformer', 'audio-transformer', 'choke', 'relay'],
  },
  {
    id: 'find-the-chips',
    type: 'find-the-part',
    topic: 'logic-and-digital',
    title: 'Microcontroller chip or logic chip: what’s the difference?',
    summary:
      'All three are black chips with two rows of legs. Two run a Program you write; one just inverts signals. Find the ATmega328P, the ATtiny85, the 74HC04 and the crystal that clocks the ATmega.',
    board: {
      supply: battery(5),
      parts: [
        ...atmega(
          'mega',
          { '9': 'x1', '10': 'x2', '19': 'd13' },
          { clock: 'crystal', program: CHIP_BLINK_C },
        ),
        ...loadedCrystal('crystal', 'quartz-crystal', 'x1', 'x2'),
        ...ledWithResistor('mega-led', 'd13', '-', 'green', 330),
        ...attiny('tiny', { '5': 'pb0' }, { program: TINY_BLINK_C }),
        ...ledWithResistor('tiny-led', 'pb0', '-', 'red', 330),
        part('logic', 'not-gate', { '14': '+', '7': '-', '1': '-', '2': 'not' }),
        ...ledWithResistor('logic-led', 'not', '-', 'yellow', 330),
      ],
    },
    ask: ['mega', 'tiny', 'logic', 'crystal'],
  },
];
