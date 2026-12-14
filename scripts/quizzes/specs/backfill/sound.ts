/** Backfill Quizzes: #294 Sound and music (ADR-0099). */
import type { BoardSpec, QuizSpec } from '../../types';
import { astable555, button, part, res, toggle } from '../../../templates/specs/parts';
import { battery, through } from '../helpers';

const topic = 'sound-and-music';

/** A sound module switched on by a toggle switch on its supply. */
const switched = (def: string): BoardSpec => ({
  supply: battery(9),
  parts: [toggle('switch', '+', 'on', true), part('module', def, { vcc: 'on', gnd: '-' })],
});

/** One sound part in series with a resistor across a battery. */
const loop = (volts: number, ohms: number, def: string): BoardSpec => ({
  supply: battery(volts),
  parts: [res('resistor', '+', 'a', ohms), part('sounder', def, { positive: 'a', negative: '-' })],
});

export const SOUND: QuizSpec[] = [
  {
    id: 'find-buzzers',
    type: 'find-the-part',
    topic,
    title: 'Find the buzzers',
    summary:
      'Active buzzers make their own note. Passive buzzers need a signal. Find each buzzer by its name.',
    board: {
      supply: battery(5),
      parts: [
        ...astable555('timer', 'out', 1000, 10000, 100e-9),
        part('active', 'active-buzzer', { positive: '+', negative: '-' }),
        part('active-12v', 'active-buzzer-12v', { positive: '+', negative: '-' }),
        part('active-3v', 'active-buzzer-3v', { positive: '+', negative: '-' }),
        part('passive', 'passive-buzzer', { positive: 'out', negative: '-' }),
        part('magnetic', 'magnetic-buzzer', { positive: 'out', negative: '-' }),
        part('mini-piezo', 'mini-piezo-buzzer', { positive: 'out', negative: '-' }),
      ],
    },
    ask: ['magnetic', 'active-3v', 'mini-piezo', 'active-12v', 'passive'],
  },
  {
    id: 'find-speakers-and-discs',
    type: 'find-the-part',
    topic,
    title: 'Speakers, discs and headphones',
    summary:
      'Coils and crystals that turn a signal into sound. Find each speaker, disc and headphone.',
    board: {
      supply: battery(5),
      parts: [
        ...astable555('timer', 'out', 1000, 10000, 100e-9),
        part('speaker', 'speaker', { positive: 'out', negative: '-' }),
        part('speaker-4', 'speaker-4ohm', { positive: 'out', negative: '-' }),
        part('speaker-16', 'speaker-16ohm', { positive: 'out', negative: '-' }),
        part('mini-speaker', 'mini-speaker', { positive: 'out', negative: '-' }),
        part('piezo', 'piezo-disc', { positive: 'out', negative: '-' }),
        part('tweeter', 'piezo-tweeter', { positive: 'out', negative: '-' }),
        part('large-disc', 'large-piezo-disc', { positive: 'out', negative: '-' }),
        part('earphone', 'earphone', { positive: 'out', negative: '-' }),
        part('headphones', 'headphones', { positive: 'out', negative: '-' }),
      ],
    },
    ask: ['tweeter', 'speaker-16', 'headphones', 'large-disc', 'mini-speaker', 'speaker-4'],
  },
  {
    id: 'find-effects-and-chimes',
    type: 'find-the-part',
    topic,
    title: 'Effects, chimes and tunes',
    summary:
      'Modules that play a sound effect, a chime or a tune. Find each one among the look-alikes.',
    board: {
      supply: battery(5),
      parts: [
        button('button', '+', 'hit'),
        part('effects', 'sound-effects-module', { vcc: '+', gnd: '-', trig: 'hit' }),
        part('kick', 'kick-drum-pad', { vcc: '+', gnd: '-', trig: 'hit' }),
        part('laser', 'laser-sound-module', { vcc: '+', gnd: '-', trig: 'hit' }),
        part('drum', 'drum-module', { vcc: '+', gnd: '-', trig: 'hit' }),
        part('xmas', 'christmas-music-module', { vcc: '+', gnd: '-' }),
        part('clock', 'clock-chime-module', { vcc: '+', gnd: '-' }),
        part('music-box', 'music-box', { vcc: '+', gnd: '-' }),
        part('melody', 'melody-ic-ode', { out: 'tune', vdd: '+', vss: '-' }),
        part('piezo', 'piezo-disc', { positive: 'tune', negative: '-' }),
      ],
    },
    ask: ['laser', 'xmas', 'kick', 'melody', 'clock', 'effects'],
  },
  {
    id: 'speaker-size-sums',
    type: 'predict-output',
    topic,
    title: 'Speaker size sums',
    summary:
      'Speakers come as 4 Ω, 16 Ω and mini. Use each coil like a resistor to find the current.',
    questions: [
      {
        id: 'speaker-4-current',
        question: 'A 4 Ω speaker and a 47 Ω resistor are in series across 5 V. What current flows?',
        explain: 'The total is 51 Ω. 5 V ÷ 51 Ω is about 0.098 A: 98 mA.',
        board: loop(5, 47, 'speaker-4ohm'),
        target: through('speaker-4ohm'),
        byHand: 5 / 51,
      },
      {
        id: 'speaker-16-current',
        question:
          'A 16 Ω speaker and a 47 Ω resistor are in series across 5 V. What current flows?',
        explain:
          'The total is 63 Ω. 5 V ÷ 63 Ω is about 0.079 A: 79 mA. The bigger coil takes less current than the 4 Ω one.',
        board: loop(5, 47, 'speaker-16ohm'),
        target: through('speaker-16ohm'),
        byHand: 5 / 63,
      },
      {
        id: 'mini-speaker-current',
        question:
          'A mini speaker (8 Ω, 3 V at most) and a 100 Ω resistor are in series across 3 V. What current flows?',
        explain: 'The total is 108 Ω. 3 V ÷ 108 Ω is about 0.028 A: 28 mA.',
        board: loop(3, 100, 'mini-speaker'),
        target: through('mini-speaker'),
        byHand: 3 / 108,
      },
      {
        id: 'headphones-current',
        question:
          '16 Ω headphones and a 1 kΩ resistor are in series across 5 V. What current flows?',
        explain: 'The total is 1016 Ω. 5 V ÷ 1016 Ω is about 4.9 mA.',
        board: loop(5, 1000, 'headphones'),
        target: through('headphones'),
        byHand: 5 / 1016,
      },
    ],
  },
  {
    id: 'buzzer-sums',
    type: 'predict-output',
    topic,
    title: 'Buzzer sums',
    summary: 'Each buzzer draws a different current. Work out what flows through each.',
    questions: [
      {
        id: 'magnetic-current',
        question:
          'A magnetic buzzer (16 Ω) and a 100 Ω resistor are in series across 5 V. What current flows?',
        explain: 'The total is 116 Ω. 5 V ÷ 116 Ω is about 0.043 A: 43 mA.',
        board: loop(5, 100, 'magnetic-buzzer'),
        target: through('magnetic-buzzer'),
        byHand: 5 / 116,
      },
      {
        id: 'mini-piezo-current',
        question:
          'A mini piezo buzzer (1 kΩ) and a 1 kΩ resistor are in series across 5 V. What current flows?',
        explain: 'The total is 2 kΩ. 5 V ÷ 2 kΩ is 2.5 mA.',
        board: loop(5, 1000, 'mini-piezo-buzzer'),
        target: through('mini-piezo-buzzer'),
        byHand: 5 / 2000,
      },
      {
        id: 'active-3v-current',
        question:
          'A 3 V active buzzer is about 80 Ω inside. It is wired straight across 3 V. What current flows?',
        explain: '3 V ÷ 80 Ω is about 0.0375 A: 38 mA.',
        board: {
          supply: battery(3),
          parts: [part('buzzer', 'active-buzzer-3v', { positive: '+', negative: '-' })],
        },
        target: through('active-buzzer-3v'),
        byHand: 3 / 80,
      },
      {
        id: 'active-12v-current',
        question:
          'A 12 V active buzzer is about 600 Ω inside. It is wired straight across 12 V. What current flows?',
        explain: '12 V ÷ 600 Ω is 0.02 A: 20 mA.',
        board: {
          supply: battery(12),
          parts: [part('buzzer', 'active-buzzer-12v', { positive: '+', negative: '-' })],
        },
        target: through('active-buzzer-12v'),
        byHand: 12 / 600,
      },
    ],
  },
  {
    id: 'tone-and-bell-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Tone, bell and theremin faults',
    summary: 'Each module should sound when its switch is on. Find what keeps it silent.',
    questions: [
      {
        id: 'tone-switch-off',
        question: 'The tone module stays silent. Which part is set wrong?',
        hint: 'Select the switch.',
        explain: 'The switch is off, so the tone module gets no power.',
        board: switched('tone-module'),
        fault: { type: 'setting', part: 'switch', setting: 'on', value: false },
      },
      {
        id: 'bell-ground',
        question: 'The electric bell stays silent. Which wire goes to the wrong rail?',
        hint: 'GND must go to the − rail.',
        explain: 'The GND wire goes to the + rail, so both supply legs are at + and nothing flows.',
        board: switched('electric-bell'),
        fault: { type: 'otherRail', wire: { part: 'module', pin: 'gnd' } },
      },
      {
        id: 'tone-gnd-unplugged',
        question: 'The tone module stays silent. Which wire is in the wrong place?',
        hint: 'Follow the module’s GND pin to the − rail.',
        explain: 'The GND wire is one column away from its pin, so the loop is broken.',
        board: switched('tone-module'),
        fault: { type: 'unplug', wire: { part: 'module', pin: 'gnd' } },
      },
      {
        id: 'bell-short',
        question: 'The bell stays silent and the battery gets hot. Which wire is the problem?',
        hint: 'Look for a wire across the module’s supply pins.',
        explain:
          'This wire joins VCC straight to GND. It shorts the battery through the switch, so the bell gets nothing.',
        board: switched('electric-bell'),
        fault: {
          type: 'extraWire',
          from: { part: 'module', pin: 'vcc' },
          to: { part: 'module', pin: 'gnd' },
        },
      },
      {
        id: 'theremin-switch-loose',
        question: 'The theremin stays silent. Which part is in the wrong place?',
        hint: 'Check both legs of the switch.',
        explain:
          'One leg of the switch is in a row of its own. Even when it is on, it joins nothing.',
        board: switched('theremin-module'),
        fault: { type: 'loosePin', part: 'switch', pin: '2' },
      },
    ],
  },
];
