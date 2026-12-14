/** Quizzes: Sound and music. */
import type { BoardSpec, QuizSpec } from '../types';
import { astable555, button, npn, part, pot, res, toggle } from '../../templates/specs/parts';
import { across, at, battery, through } from './helpers';

const topic = 'sound-and-music';

/** A sound module switched on by a toggle switch on its supply. */
const switched = (def: string, settings?: Record<string, string | number>): BoardSpec => ({
  supply: battery(9),
  parts: [
    toggle('switch', '+', 'on', true),
    part('module', def, { vcc: 'on', gnd: '-' }, settings),
  ],
});

/** A 555 makes a note; a transistor drives a speaker through 47 Ω. */
const speakerTone: BoardSpec = {
  supply: battery(5),
  parts: [
    ...astable555('timer', 'out', 1000, 10000, 100e-9),
    res('base-resistor', 'out', 'base', 1000),
    npn('transistor', 'cone', 'base'),
    res('speaker-resistor', '+', 'speaker-a', 47),
    part('speaker', 'speaker', { positive: 'speaker-a', negative: 'cone' }),
  ],
};

/** The door is open (no magnet), so the reed switch is open and the alarm sounds. */
const doorAlarm: BoardSpec = {
  supply: battery(12),
  parts: [
    res('pull-up', '+', 'base', 10000),
    part('reed', 'reed-switch', { '1': 'base', '2': '-' }),
    npn('transistor', 'sounder-low', 'base'),
    part('sounder', 'alarm-sounder', { vcc: '+', gnd: 'sounder-low' }),
  ],
};

/** A 555 with its trigger held low, so its output sits high, near the supply. */
const heldHigh = (load: BoardSpec['parts']): BoardSpec => ({
  supply: battery(9),
  parts: [
    part('timer', 'timer-555', { '1': '-', '2': '-', '3': 'out', '4': '+', '8': '+' }),
    ...load,
  ],
});

export const SOUND: QuizSpec[] = [
  {
    id: 'find-sound-makers',
    type: 'find-the-part',
    topic,
    title: 'Things that make sound',
    summary: 'Speakers, buzzers, a piezo disc and an earphone. Find each sound maker.',
    board: {
      supply: battery(9),
      parts: [
        ...astable555('timer', 'out', 1000, 10000, 100e-9),
        part('speaker', 'speaker', { positive: 'out', negative: '-' }),
        part('piezo', 'piezo-disc', { positive: 'out', negative: '-' }),
        part('earphone', 'earphone', { positive: 'out', negative: '-' }),
        part('active', 'active-buzzer', { positive: '+', negative: '-' }),
        part('passive', 'passive-buzzer', { positive: 'out', negative: '-' }),
        part('amplifier', 'audio-amplifier', { '2': '-', '3': 'out', '4': '-', '6': '+' }),
      ],
    },
    ask: ['piezo', 'amplifier', 'speaker', 'active', 'earphone', 'passive'],
  },
  {
    id: 'find-sound-modules',
    type: 'find-the-part',
    topic,
    title: 'Sound modules',
    summary: 'Ready-made boards that play tunes, ring bells and beat drums. Find each one.',
    board: {
      supply: battery(9),
      parts: [
        part('tone', 'tone-module', { vcc: '+', gnd: '-' }),
        part('music-box', 'music-box', { vcc: '+', gnd: '-' }),
        part('siren', 'siren-module', { vcc: '+', gnd: '-' }),
        part('bell', 'electric-bell', { vcc: '+', gnd: '-' }),
        button('button', '+', 'hit'),
        part('drum', 'drum-module', { vcc: '+', gnd: '-', trig: 'hit' }),
        part('keyboard', 'keyboard-module', { vcc: '+', gnd: '-' }),
      ],
    },
    ask: ['siren', 'keyboard', 'tone', 'drum', 'music-box', 'bell'],
  },
  {
    id: 'find-music-makers',
    type: 'find-the-part',
    topic,
    title: 'Music makers',
    summary: 'Chips and boards for tunes, rhythms and strange sounds. Find each one.',
    board: {
      supply: battery(9),
      parts: [
        part('melody', 'melody-ic', { out: 'tune', vdd: '+', vss: '-' }),
        part('piezo', 'piezo-disc', { positive: 'tune', negative: '-' }),
        part('sequencer', 'step-sequencer', { vcc: '+', gnd: '-' }),
        part('theremin', 'theremin-module', { vcc: '+', gnd: '-' }),
        pot('knob', '+', 'cv', '-'),
        part('vco', 'vco-module', { vcc: '+', gnd: '-', cv: 'cv' }),
        part('chime', 'doorbell-chime', { vcc: '+', gnd: '-' }),
        part('noise', 'noise-module', { vcc: '+', gnd: '-' }),
        part('metronome', 'metronome-module', { vcc: '+', gnd: '-' }),
      ],
    },
    ask: ['vco', 'melody', 'metronome', 'chime', 'theremin', 'sequencer'],
  },
  {
    id: 'speaker-and-earphone-sums',
    type: 'predict-output',
    topic,
    title: 'Speaker and earphone sums',
    summary: 'A speaker coil is about 8 Ω and an earphone about 32 Ω. Use them like resistors.',
    questions: [
      {
        id: 'speaker-current',
        question:
          'An 8 Ω speaker and a 220 Ω resistor are in series across 9 V. What current flows?',
        explain: 'The total is 228 Ω. 9 V ÷ 228 Ω is about 0.039 A: 39 mA.',
        board: {
          supply: battery(9),
          parts: [
            res('resistor', '+', 'a', 220),
            part('speaker', 'speaker', { positive: 'a', negative: '-' }),
          ],
        },
        target: through('speaker'),
        byHand: 9 / 228,
      },
      {
        id: 'speaker-voltage',
        question: 'In that circuit, what is the voltage across the 8 Ω speaker?',
        explain:
          'About 39 mA flows. 39 mA × 8 Ω is about 0.32 V. The big resistor takes most of the voltage.',
        board: {
          supply: battery(9),
          parts: [
            res('resistor', '+', 'a', 220),
            part('speaker', 'speaker', { positive: 'a', negative: '-' }),
          ],
        },
        target: across('speaker'),
        byHand: 0.32,
      },
      {
        id: 'earphone-current',
        question:
          'A 32 Ω earphone and a 1 kΩ resistor are in series across 5 V. What current flows?',
        explain: 'The total is 1032 Ω. 5 V ÷ 1032 Ω is about 4.8 mA.',
        board: {
          supply: battery(5),
          parts: [
            res('resistor', '+', 'a', 1000),
            part('earphone', 'earphone', { positive: 'a', negative: '-' }),
          ],
        },
        target: through('earphone'),
        byHand: 5 / 1032,
      },
      {
        id: 'earphone-voltage',
        question: 'In that circuit, what is the voltage across the earphone?',
        explain:
          '4.8 mA × 32 Ω is about 0.15 V. An earphone is so sensitive that this is still loud enough to hear.',
        board: {
          supply: battery(5),
          parts: [
            res('resistor', '+', 'a', 1000),
            part('earphone', 'earphone', { positive: 'a', negative: '-' }),
          ],
        },
        target: across('earphone'),
        byHand: 0.155,
      },
      {
        id: 'speaker-resistor-voltage',
        question:
          'An 8 Ω speaker and a 100 Ω resistor are in series across 5 V. What is the voltage across the resistor?',
        explain:
          'The current is 5 V ÷ 108 Ω, about 46 mA. The resistor gets 46 mA × 100 Ω, about 4.6 V.',
        board: {
          supply: battery(5),
          parts: [
            res('resistor', '+', 'a', 100),
            part('speaker', 'speaker', { positive: 'a', negative: '-' }),
          ],
        },
        target: across('resistor'),
        byHand: 5 * (100 / 108),
      },
    ],
  },
  {
    id: 'turning-signals-down',
    type: 'predict-output',
    topic,
    title: 'Turning signals down',
    summary: 'A 555 output sits at about 8.8 V when high. Work out what reaches each sound part.',
    questions: [
      {
        id: 'big-divider',
        question:
          'A 555 output is high, at about 8.8 V. It feeds 47 kΩ over 1 kΩ to make a small signal for an amplifier. What is the voltage across the 1 kΩ?',
        explain:
          'The 1 kΩ is 1 ÷ 48 of the total. 8.8 V ÷ 48 is about 0.18 V: a small signal, ready to amplify.',
        board: heldHigh([res('top', 'out', 'signal', 47000), res('bottom', 'signal', '-', 1000)]),
        target: across('resistor', 1000),
        byHand: 8.8 / 48,
      },
      {
        id: 'earphone-from-555',
        question:
          'The high 555 output (about 8.8 V) feeds a 32 Ω earphone through 1 kΩ. What current flows?',
        explain: 'The total is 1032 Ω. 8.8 V ÷ 1032 Ω is about 8.5 mA.',
        board: heldHigh([
          res('resistor', 'out', 'ear', 1000),
          part('earphone', 'earphone', { positive: 'ear', negative: '-' }),
        ]),
        target: through('earphone'),
        byHand: 8.8 / 1032,
      },
      {
        id: 'half-signal',
        question:
          'The high 555 output (about 8.8 V) feeds 10 kΩ over 20 kΩ to −. What is the voltage at their middle?',
        explain:
          'The 20 kΩ is two thirds of the total, so the middle is at two thirds of 8.8 V: about 5.9 V.',
        board: heldHigh([res('top', 'out', 'mid', 10000), res('bottom', 'mid', '-', 20000)]),
        target: at('resistor', '1', 20000),
        byHand: 5.9,
      },
      {
        id: 'speaker-from-555',
        question:
          'The high 555 output (about 8.8 V) drives an 8 Ω speaker through 220 Ω. What current flows through the speaker?',
        explain: 'The total is 228 Ω. 8.8 V ÷ 228 Ω is about 39 mA.',
        board: heldHigh([
          res('resistor', 'out', 'spk', 220),
          part('speaker', 'speaker', { positive: 'spk', negative: '-' }),
        ]),
        target: through('speaker'),
        byHand: 8.8 / 228,
      },
    ],
  },
  {
    id: 'sound-module-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Sound module faults',
    summary: 'Each module should play when its switch is on. Find what keeps it silent.',
    questions: [
      {
        id: 'siren-switch-off',
        question: 'The siren should wail, but it stays silent. Which part is set wrong?',
        hint: 'Select the switch.',
        explain: 'The switch is off, so the siren module gets no power.',
        board: switched('siren-module'),
        fault: { type: 'setting', part: 'switch', setting: 'on', value: false },
      },
      {
        id: 'music-box-ground',
        question: 'The music box stays silent. Which wire is in the wrong place?',
        hint: 'Follow the module’s GND pin to the − rail.',
        explain: 'The wire from GND is one column away, so the module’s loop is broken.',
        board: switched('music-box'),
        fault: { type: 'unplug', wire: { part: 'module', pin: 'gnd' } },
      },
      {
        id: 'ringer-gnd-to-plus',
        question: 'The phone ringer stays silent. Which wire goes to the wrong rail?',
        hint: 'GND must go to the − rail.',
        explain: 'The GND wire goes to the + rail, so both supply pins are at + and nothing flows.',
        board: switched('phone-ringer'),
        fault: { type: 'otherRail', wire: { part: 'module', pin: 'gnd' } },
      },
      {
        id: 'metronome-short',
        question: 'The metronome stays silent and the battery gets hot. Which wire is the problem?',
        hint: 'Look for a wire across the module’s supply pins.',
        explain:
          'This wire joins VCC straight to GND. It shorts the battery through the switch, so the module gets nothing.',
        board: switched('metronome-module'),
        fault: {
          type: 'extraWire',
          from: { part: 'module', pin: 'vcc' },
          to: { part: 'module', pin: 'gnd' },
        },
      },
      {
        id: 'noise-switch-loose',
        question: 'The rain-noise module stays silent. Which part is in the wrong place?',
        hint: 'Check both legs of the switch.',
        explain:
          'One leg of the switch is in a row of its own. Even when it is on, it joins nothing.',
        board: switched('noise-module'),
        fault: { type: 'loosePin', part: 'switch', pin: '2' },
      },
    ],
  },
  {
    id: 'speaker-driver-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Speaker driver faults',
    summary: 'A 555 and a transistor play a note on a speaker. Find what keeps it quiet.',
    questions: [
      {
        id: 'driver-emitter',
        question: 'The speaker stays quiet. Which wire goes to the wrong rail?',
        hint: 'The transistor’s emitter must go to −.',
        explain:
          'The emitter’s wire goes to the + rail, so the transistor can never switch the speaker on.',
        board: speakerTone,
        fault: { type: 'otherRail', wire: { part: 'transistor', pin: 'emitter' } },
      },
      {
        id: 'driver-base-loose',
        question: 'The 555 runs, but the speaker stays quiet. Which part is in the wrong place?',
        hint: 'Follow the 555 output to the transistor’s base.',
        explain:
          'One leg of the base resistor is in a row of its own, so the transistor never gets base current.',
        board: speakerTone,
        fault: { type: 'loosePin', part: 'base-resistor', pin: '2' },
      },
      {
        id: 'driver-big-resistor',
        question: 'The speaker is far too quiet to hear. Which part has the wrong value?',
        hint: 'Read the value of the resistor in series with the speaker.',
        explain: 'It is 47 kΩ, not 47 Ω. Hardly any current reaches the speaker coil.',
        board: speakerTone,
        fault: { type: 'setting', part: 'speaker-resistor', setting: 'resistance', value: 47000 },
      },
      {
        id: 'driver-reset',
        question: 'The speaker stays quiet. Which wire on the 555 goes to the wrong rail?',
        hint: 'Pin 4 (reset) must be high.',
        explain:
          'Pin 4 goes to −, which holds the 555 in reset. Its output stays low and the transistor stays off.',
        board: speakerTone,
        fault: { type: 'otherRail', wire: { part: 'timer', pin: '4' } },
      },
    ],
  },
  {
    id: 'door-alarm-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Door alarm faults',
    summary: 'The door is open, so the alarm should sound. Find what keeps it quiet.',
    questions: [
      {
        id: 'alarm-pull-up-loose',
        question: 'The door is open, but the alarm stays quiet. Which part is in the wrong place?',
        hint: 'The 10 kΩ resistor should feed the transistor’s base.',
        explain:
          'One leg of the 10 kΩ resistor is in a row of its own. No current reaches the base, so the transistor stays off.',
        board: doorAlarm,
        fault: { type: 'loosePin', part: 'pull-up', pin: '1' },
      },
      {
        id: 'alarm-sounder-unplugged',
        question: 'The alarm stays quiet. Which wire is in the wrong place?',
        hint: 'Follow the sounder’s VCC pin to the + rail.',
        explain: 'The sounder’s wire is one column away from its pin, so it has no supply.',
        board: doorAlarm,
        fault: { type: 'unplug', wire: { part: 'sounder', pin: 'vcc' } },
      },
      {
        id: 'alarm-emitter',
        question: 'The alarm stays quiet. Which wire goes to the wrong rail?',
        hint: 'Where must the transistor’s emitter go?',
        explain:
          'The emitter’s wire goes to the + rail, so the transistor cannot switch the sounder on.',
        board: doorAlarm,
        fault: { type: 'otherRail', wire: { part: 'transistor', pin: 'emitter' } },
      },
      {
        id: 'alarm-base-shorted',
        question: 'The door is open, but the alarm stays quiet. Which wire is the problem?',
        hint: 'Is there a wire that acts like a closed reed switch?',
        explain:
          'This wire joins the base to −, just like a closed reed switch. The alarm thinks the door is shut.',
        board: doorAlarm,
        fault: {
          type: 'extraWire',
          from: { part: 'reed', pin: '1' },
          to: { part: 'reed', pin: '2' },
        },
      },
    ],
  },
  {
    id: 'synth-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Synth and theremin faults',
    summary: 'A theremin, a synth and a tone module, each with one mistake. Find it.',
    questions: [
      {
        id: 'theremin-off',
        question: 'The theremin stays silent. Which part is set wrong?',
        hint: 'Select the switch.',
        explain: 'The switch is off, so the theremin has no power.',
        board: switched('theremin-module'),
        fault: { type: 'setting', part: 'switch', setting: 'on', value: false },
      },
      {
        id: 'vco-unplugged',
        question: 'The synth stays silent. Which wire is in the wrong place?',
        hint: 'Follow the switch back to the + rail.',
        explain:
          'The wire from the + rail is one column away from the switch, so the synth gets no power.',
        board: switched('vco-module'),
        fault: { type: 'unplug', wire: { part: 'switch', pin: '1' } },
      },
      {
        id: 'tone-module-loose',
        question: 'The tone module stays silent. Which part is in the wrong place?',
        hint: 'Check the module’s pins.',
        explain: 'The module’s GND pin is in a row of its own, so its loop is broken.',
        board: switched('tone-module'),
        fault: { type: 'loosePin', part: 'module', pin: 'gnd' },
      },
      {
        id: 'bell-switch-to-minus',
        question: 'The electric bell stays silent. Which wire goes to the wrong rail?',
        hint: 'The switch should get its power from the + rail.',
        explain:
          'The switch’s wire goes to the − rail, so the whole bell circuit sits at − and nothing flows.',
        board: switched('electric-bell'),
        fault: { type: 'otherRail', wire: { part: 'switch', pin: '1' } },
      },
    ],
  },
];
