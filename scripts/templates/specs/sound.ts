/** Templates: Sound and music (ADR-0058), one for each sound and music Component. */
import type { TemplateSpec } from '../layout';
import { astable555, button, cap, npn, part, pot, res, toggle } from './parts';

const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;
const NINE_VOLTS = { def: 'battery', settings: { voltage: 9 } } as const;
const topic = 'sound-and-music';

/** A sound module switched on and off by a toggle switch on its supply. */
const switched = (id: string, def: string, settings?: Record<string, string | number>) => [
  toggle('switch', '+', 'on', true),
  part(id, def, { vcc: 'on', gnd: '-' }, settings),
];

/** A sound module whose TRIG is pressed high by a push button (it has its own pull-down). */
const triggered = (
  id: string,
  def: string,
  buttonId = 'button',
  settings?: Record<string, string>,
) => [
  button(buttonId, '+', `${id}-trig`),
  part(id, def, { vcc: '+', gnd: '-', trig: `${id}-trig` }, settings),
];

export const SOUND: TemplateSpec[] = [
  {
    id: 'speaker-tone',
    topic,
    title: 'Speaker tone',
    summary:
      'A 555 timer switches a transistor on and off 690 times a second, and a speaker plays the note.',
    run: 'Press **Run**, then select the speaker to see the note it plays. Turn on sound to hear it. The 47 Ω resistor keeps the current safe for the speaker and the transistor.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('timer', 'out', 1000, 10000, 100e-9),
      res('base-resistor', 'out', 'base', 1000),
      npn('transistor', 'cone', 'base'),
      res('speaker-resistor', '+', 'speaker-a', 47),
      part('speaker', 'speaker', { positive: 'speaker-a', negative: 'cone' }),
    ],
  },
  {
    id: 'piezo-beeper',
    topic,
    title: 'Piezo beeper',
    summary: 'A 555 timer drives a bare piezo disc straight from its output at about 1.9 kHz.',
    run: 'Press **Run** and select the piezo disc: it sounds at about 1900 Hz. A piezo needs almost no current, so no transistor is needed. Change the 3.3 kΩ resistor to change the note.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('timer', 'out', 1000, 3300, 100e-9),
      part('piezo', 'piezo-disc', { positive: 'out', negative: '-' }),
    ],
  },
  {
    id: 'earphone-listener',
    topic,
    title: 'Earphone listener',
    summary: 'A weak signal through a 1 kΩ resistor is still enough to hear in an earphone.',
    run: 'Press **Run** and select the earphone: only about 0.15 V reaches it, but an earphone is sensitive enough to play the note. A buzzer would stay silent with so little.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('timer', 'out', 1000, 15000, 100e-9),
      res('series', 'out', 'ear', 1000),
      part('earphone', 'earphone', { positive: 'ear', negative: '-' }),
    ],
  },
  {
    id: 'speaker-amplifier',
    topic,
    title: 'Speaker amplifier',
    summary: 'An LM386 amplifier makes a tiny signal about 20 times bigger to drive a speaker.',
    run: 'Press **Run** and select the speaker: the 555’s signal is divided down to about 0.1 V, and the amplifier makes it big enough to play. The 220 µF capacitor passes the sound but blocks the amplifier’s steady 4.5 V.',
    supply: NINE_VOLTS,
    parts: [
      ...astable555('timer', 'out', 1000, 15000, 100e-9),
      res('divider-top', 'out', 'signal', 47000),
      res('divider-bottom', 'signal', '-', 1000),
      part('amplifier', 'audio-amplifier', {
        '2': '-',
        '3': 'signal',
        '4': '-',
        '5': 'amp-out',
        '6': '+',
      }),
      cap('coupling', 'amp-out', 'speaker-a', 220e-6),
      part('speaker', 'speaker', { positive: 'speaker-a', negative: '-' }),
    ],
  },
  {
    id: 'musical-greeting-card',
    topic,
    title: 'Musical greeting card',
    summary:
      'A three-legged melody chip plays Jingle Bells through a piezo disc, like a musical card.',
    run: 'Press **Run** and select the piezo disc: its note changes as the chip plays the tune. The chip runs from 3 V; more than 4.5 V would damage it.',
    supply: { def: 'battery', settings: { voltage: 3 } },
    parts: [
      part('melody', 'melody-ic', { out: 'tune', vdd: '+', vss: '-' }),
      part('piezo', 'piezo-disc', { positive: 'tune', negative: '-' }),
    ],
  },
  {
    id: 'one-note-instrument',
    topic,
    title: 'One-note instrument',
    summary:
      'A push button powers a tone module, so it plays its note only while you hold the button.',
    run: 'Press **Run**, then hold the button: the module plays A4 (440 Hz). Select the tone module and change **Note** or **Waveform** to hear a different note or sound.',
    supply: FIVE_VOLTS,
    parts: [button('button', '+', 'held'), part('tone', 'tone-module', { vcc: 'held', gnd: '-' })],
  },
  {
    id: 'music-box',
    topic,
    title: 'Music box',
    summary: 'A music box module plays a tune over and over while its switch is on.',
    run: 'Press **Run** to hear Twinkle, Twinkle, Little Star. Select the music box and change **Tune** or **Tempo (BPM)** while it plays. Click the switch to stop it.',
    supply: FIVE_VOLTS,
    parts: switched('music-box', 'music-box'),
  },
  {
    id: 'ding-dong-doorbell',
    topic,
    title: 'Ding-dong doorbell',
    summary: 'A push button triggers a doorbell chime that plays ding-dong once per press.',
    run: 'Press **Run**, then press the button: the chime plays ding-dong, even if you let go at once. Select the chime and set **Chime** to the Westminster chimes for a longer tune.',
    supply: FIVE_VOLTS,
    parts: triggered('chime', 'doorbell-chime'),
  },
  {
    id: 'siren',
    topic,
    title: 'Siren',
    summary: 'A siren module wails up and down between 600 and 1400 Hz.',
    run: 'Press **Run** and select the siren: watch its note rise and fall. Click the switch to turn it off.',
    supply: NINE_VOLTS,
    parts: switched('siren', 'siren-module'),
  },
  {
    id: 'door-alarm',
    topic,
    title: 'Door alarm',
    summary:
      'A reed switch and a transistor sound a 12 V alarm when a door opens and its magnet moves away.',
    run: 'Press **Run**: the magnet is far away, as if the door were open, so the alarm beeps. Select the reed switch and lower **Magnet distance** to close the door: the alarm stops.',
    supply: { def: 'battery', settings: { voltage: 12 } },
    parts: [
      res('pull-up', '+', 'base', 10000),
      part('reed', 'reed-switch', { '1': 'base', '2': '-' }),
      npn('transistor', 'sounder-low', 'base'),
      part('sounder', 'alarm-sounder', { vcc: '+', gnd: 'sounder-low' }),
    ],
  },
  {
    id: 'school-bell',
    topic,
    title: 'School bell',
    summary: 'An electric bell rings for as long as you hold its button.',
    run: 'Press **Run**, then hold the button: the bell’s hammer rattles on the gong. Let go and it stops.',
    supply: NINE_VOLTS,
    parts: [
      button('button', '+', 'ring'),
      part('bell', 'electric-bell', { vcc: 'ring', gnd: '-' }),
    ],
  },
  {
    id: 'telephone-ring',
    topic,
    title: 'Telephone ring',
    summary: 'A phone ringer plays the double ring of an old telephone while its switch is on.',
    run: 'Press **Run** and listen to the double ring: two short rings, then a pause. Click the switch to answer the phone.',
    supply: NINE_VOLTS,
    parts: switched('ringer', 'phone-ringer'),
  },
  {
    id: 'metronome',
    topic,
    title: 'Metronome',
    summary:
      'A metronome module clicks on every beat, with a higher click on the first of every four.',
    run: 'Press **Run** to hear 100 beats a minute. Select the metronome and change **Tempo (BPM)** to speed it up or slow it down.',
    supply: FIVE_VOLTS,
    parts: switched('metronome', 'metronome-module'),
  },
  {
    id: 'rain-maker',
    topic,
    title: 'Rain maker',
    summary: 'A white-noise module hisses like steady rain while its switch is on.',
    run: 'Press **Run** to hear the hiss of white noise, every frequency mixed together. Click the switch to stop the rain.',
    supply: FIVE_VOLTS,
    parts: switched('noise', 'noise-module'),
  },
  {
    id: 'drum-pads',
    topic,
    title: 'Drum pads',
    summary: 'Two buttons trigger two drum modules: a kick drum and a snare.',
    run: 'Press **Run**, then press the left button for the kick drum and the right one for the snare. Select a drum module and change **Drum** to swap in a hi-hat or a tom.',
    supply: FIVE_VOLTS,
    parts: [
      ...triggered('kick', 'drum-module', 'kick-button', { drum: 'kick' }),
      ...triggered('snare', 'drum-module', 'snare-button', { drum: 'snare' }),
    ],
  },
  {
    id: 'laser-blaster',
    topic,
    title: 'Laser blaster',
    summary: 'Each press of a button fires a laser sound from a sound effects module.',
    run: 'Press **Run**, then press the button for a laser sound that sweeps down from 1800 Hz. Select the module and change **Sound effect** for a coin, a power-up or an explosion.',
    supply: FIVE_VOLTS,
    parts: triggered('effects', 'sound-effects-module'),
  },
  {
    id: 'mini-piano',
    topic,
    title: 'Mini piano',
    summary: 'Four buttons play C, E, G and high C on a keyboard module: enough for a tune.',
    run: 'Press **Run**, then press the buttons from left to right to play C, E, G and high C. Select the keyboard and change **Octave** to play higher or lower.',
    supply: FIVE_VOLTS,
    parts: [
      part('keyboard', 'keyboard-module', {
        vcc: '+',
        gnd: '-',
        k1: 'key-c',
        k3: 'key-e',
        k5: 'key-g',
        k8: 'key-high-c',
      }),
      button('c-button', '+', 'key-c'),
      button('e-button', '+', 'key-e'),
      button('g-button', '+', 'key-g'),
      button('high-c-button', '+', 'key-high-c'),
    ],
  },
  {
    id: 'theremin',
    topic,
    title: 'Theremin',
    summary: 'A theremin plays a higher note the closer your hand is to its antenna.',
    run: 'Press **Run**, then select the theremin and slide **Hand distance**: closer makes the note higher, further away makes it lower.',
    supply: FIVE_VOLTS,
    parts: switched('theremin', 'theremin-module'),
  },
  {
    id: 'pitch-knob-synth',
    topic,
    title: 'Pitch knob synth',
    summary: 'A potentiometer sets the control voltage of a VCO: each volt plays an octave higher.',
    run: 'Press **Run** and select the potentiometer. Slide **Knob position**: at the bottom the VCO plays a low C, and each volt you add raises it by an octave. Select the VCO and change **Waveform** to change its sound.',
    supply: FIVE_VOLTS,
    parts: [
      pot('knob', '+', 'cv', '-', 10000),
      part('vco', 'vco-module', { vcc: '+', gnd: '-', cv: 'cv' }),
    ],
  },
  {
    id: 'step-sequencer',
    topic,
    title: 'Step sequencer',
    summary: 'A slow 555 clock steps a sequencer through eight notes, over and over.',
    run: 'Press **Run**: the 555 ticks about four times a second, and each tick plays the next note of an arpeggio. Select the sequencer to see which step it is on, and change **Pattern** for a bassline.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('clock', 'tick', 10000, 68000, 2.2e-6),
      part('sequencer', 'step-sequencer', { vcc: '+', gnd: '-', clk: 'tick' }),
    ],
  },
];
