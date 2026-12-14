import { opAmpChannel } from './ics';
import { dipPins } from './logic-sensors';
import type {
  ComponentDefinition,
  DigitalBlockPrimitive,
  Param,
  PinDefinition,
  PrimitiveDefinition,
  SettingSchema,
} from './types';

/**
 * Sound and music Components (ADR-0058): twenty parts in their own drawer
 * group that make sounds during a Run, built from the closed primitive set
 * (ADR-0005) like every other part.
 *
 * - Transducers (speaker, piezo disc, earphone) are passive: like the passive
 *   buzzer they sound at whatever frequency drives them, and they respond to
 *   much smaller signals than a buzzer does.
 * - Sound modules have their own sound chip, modelled as a `soundModule`
 *   digital block that reports the tone it is playing. Most play a score
 *   (a list of notes, glides and trills, below) while powered or once per
 *   trigger; others take their pitch from a hand's distance, a control
 *   voltage, key inputs or a clock.
 * - The UM66-style melody IC drives its OUT Pin with the tune's notes as a
 *   square wave, so a piezo or speaker wired to it plays the tune, and the
 *   LM386-style amplifier is an op-amp with a push-pull output stage.
 *
 * Settings that pick a tune, note, tempo or sound feed the block's params, so
 * changing one during a Run is heard at once.
 */

// ---------------------------------------------------------------------------
// Scores: the notes the sound modules play (data the solver reads by index)
// ---------------------------------------------------------------------------

/** Waveform codes the solver reports and the audio system plays. */
export const SOUND_WAVES = ['square', 'sine', 'triangle', 'sawtooth', 'noise'] as const;
export type SoundWave = (typeof SOUND_WAVES)[number];
const wave = (name: SoundWave) => SOUND_WAVES.indexOf(name);

/** One event of a score. Durations are in beats; 0 Hz is a rest. */
export interface ScoreNote {
  /** Frequency (Hz) at the start. 0 is a rest. */
  readonly hz: number;
  readonly beats: number;
  /** Glides (exponentially) to this frequency by the end of the note. */
  readonly to?: number;
  /** Trills: alternates with this frequency, as a bell's hammer or a phone ringer does. */
  readonly alt?: number;
  /** Overrides the module's waveform for this note (a snare is noise). */
  readonly wave?: SoundWave;
  /** A melody note: it stops just before its end, so repeated notes are heard apart. */
  readonly detached?: boolean;
}

export interface Score {
  readonly id: string;
  readonly notes: readonly ScoreNote[];
}

/** Frequency of a MIDI note number (A4 = 69 = 440 Hz). */
export const midiHz = (note: number) => 440 * 2 ** ((note - 69) / 12);

const NOTE_NUMBERS: Readonly<Record<string, number>> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

/**
 * A melody written compactly: `"E4 E4 F4 G4/2 r"`, each note a pitch (or `r`
 * for a rest) with an optional `/beats` (default 1). `#` and `b` are allowed.
 */
export function melody(text: string): ScoreNote[] {
  return text
    .trim()
    .split(/\s+/)
    .map((token) => {
      const [pitch, length] = token.split('/');
      const beats = length === undefined ? 1 : Number(length);
      if (pitch === 'r') return { hz: 0, beats };
      const match = /^([A-G])([#b]?)(\d)$/.exec(pitch ?? '');
      if (!match) throw new Error(`Bad note "${token}"`);
      const accidental = match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0;
      const number = (Number(match[3]) + 1) * 12 + NOTE_NUMBERS[match[1]!]! + accidental;
      return { hz: Math.round(midiHz(number) * 100) / 100, beats, detached: true };
    });
}

/** Every score, in a fixed order: a definition picks one by its index. */
export const SCORES: readonly Score[] = [
  // Tunes (traditional, out of copyright).
  {
    id: 'twinkle',
    notes: melody(
      'C4 C4 G4 G4 A4 A4 G4/2 F4 F4 E4 E4 D4 D4 C4/2 G4 G4 F4 F4 E4 E4 D4/2 G4 G4 F4 F4 E4 E4 D4/2 C4 C4 G4 G4 A4 A4 G4/2 F4 F4 E4 E4 D4 D4 C4/2 r/2',
    ),
  },
  {
    id: 'ode',
    notes: melody(
      'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4/1.5 D4/0.5 D4/2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4/1.5 C4/0.5 C4/2 r/2',
    ),
  },
  {
    id: 'frere',
    notes: melody(
      'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4/2 E4 F4 G4/2 G4/0.5 A4/0.5 G4/0.5 F4/0.5 E4 C4 G4/0.5 A4/0.5 G4/0.5 F4/0.5 E4 C4 C4 G3 C4/2 C4 G3 C4/2 r/2',
    ),
  },
  { id: 'scale', notes: melody('C4 D4 E4 F4 G4 A4 B4 C5/2 B4 A4 G4 F4 E4 D4 C4/2 r/2') },
  {
    id: 'jingle',
    notes: melody(
      'E5 E5 E5/2 E5 E5 E5/2 E5 G5 C5/1.5 D5/0.5 E5/4 F5 F5 F5/1.5 F5/0.5 F5 E5 E5 E5/0.5 E5/0.5 E5 D5 D5 E5 D5/2 G5/2 r/2',
    ),
  },
  // Chimes: played once per press.
  { id: 'dingDong', notes: melody('E5/1.5 C5/2.5') },
  { id: 'westminster', notes: melody('E5 C5 D5 G4/2 G4 D5 E5 C5/3') },
  // Sounders and sirens (tempo 60: a beat is a second).
  {
    id: 'siren',
    notes: [
      { hz: 600, to: 1400, beats: 1.2 },
      { hz: 1400, to: 600, beats: 1.2 },
    ],
  },
  {
    id: 'sounder',
    notes: [
      { hz: 3000, beats: 0.25 },
      { hz: 0, beats: 0.25 },
    ],
  },
  { id: 'bell', notes: [{ hz: 1050, alt: 940, beats: 1 }] },
  {
    id: 'ringer',
    notes: [
      { hz: 400, alt: 450, beats: 0.4 },
      { hz: 0, beats: 0.2 },
      { hz: 400, alt: 450, beats: 0.4 },
      { hz: 0, beats: 2 },
    ],
  },
  // A metronome bar: an accented click, then three plain ones.
  {
    id: 'metronome',
    notes: [
      { hz: 1760, beats: 0.15 },
      { hz: 0, beats: 0.85 },
      ...[1, 2, 3].flatMap(() => [
        { hz: 880, beats: 0.15 },
        { hz: 0, beats: 0.85 },
      ]),
    ],
  },
  // Drums (tempo 60), played once per hit.
  { id: 'kick', notes: [{ hz: 150, to: 45, beats: 0.18, wave: 'sine' }] },
  { id: 'snare', notes: [{ hz: 1800, beats: 0.14, wave: 'noise' }] },
  { id: 'hiHat', notes: [{ hz: 8000, beats: 0.06, wave: 'noise' }] },
  { id: 'tom', notes: [{ hz: 220, to: 110, beats: 0.25, wave: 'sine' }] },
  // Sound effects (tempo 60), played once per trigger.
  { id: 'laser', notes: [{ hz: 1800, to: 200, beats: 0.3 }] },
  {
    id: 'coin',
    notes: [
      { hz: 988, beats: 0.08 },
      { hz: 1319, beats: 0.4 },
    ],
  },
  {
    id: 'powerUp',
    notes: [523, 659, 784, 1047, 1319]
      .map((hz) => ({ hz, beats: 0.07 }))
      .concat([{ hz: 1568, beats: 0.25 }]),
  },
  { id: 'explosion', notes: [{ hz: 900, to: 80, beats: 0.7, wave: 'noise' }] },
  // Step sequencer patterns: eight steps each.
  { id: 'arpeggio', notes: melody('C4 E4 G4 C5 G4 E4 C4 G3') },
  { id: 'bassline', notes: melody('C3 C3 G3 C3 Bb2 C3 G3 F3') },
  { id: 'steps', notes: melody('C4 D4 E4 F4 G4 A4 B4 C5') },
];

/** A score's index, as definitions pass it to the solver. */
export function scoreIndex(id: string): number {
  const index = SCORES.findIndex((s) => s.id === id);
  if (index < 0) throw new Error(`No score "${id}"`);
  return index;
}

/** How the sound module block makes its sound (the solver's `soundModule` logic). */
export const SOUND_MODES = {
  /** Plays its score: on a loop while powered, or once per rising edge of TRIG. */
  score: 0,
  /** One steady note while powered. */
  tone: 1,
  /** Pitch from the distance to a hand (a Stimulus). */
  theremin: 2,
  /** Pitch from the voltage on CV: one volt per octave. */
  vco: 3,
  /** Plays the note of the highest key input held high. */
  keys: 4,
  /** Steps through its score, one note per rising edge of CLK. */
  sequencer: 5,
  /** Drives OUT with the score's notes as a square wave; makes no sound itself. */
  drive: 6,
} as const;

/** How long each trill note lasts (s): a bell's hammer or a ringer's warble. */
export const TRILL_SECONDS = 1 / 18;
/** The silence at the end of a detached (melody) note: this fraction of it, at most this long (s). */
export const DETACH_FRACTION = 0.15;
export const DETACH_MAX_SECONDS = 0.06;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const pin = (
  id: string,
  name: string,
  nameKey: string,
  x: number,
  z = 0,
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z }, ...(optional && { optional }) });

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

export const soundLookup = (setting: string, ids: readonly string[]): Param => ({
  lookup: setting,
  table: Object.fromEntries(ids.map((id) => [id, scoreIndex(id)])),
});

const WAVE_OPTIONS = ['square', 'sine', 'triangle', 'sawtooth'] as const;
const waveSetting = (initial: (typeof WAVE_OPTIONS)[number]): SettingSchema => ({
  type: 'enum',
  options: WAVE_OPTIONS,
  default: initial,
});
const waveParam: Param = {
  lookup: 'waveform',
  table: Object.fromEntries(WAVE_OPTIONS.map((w) => [w, wave(w)])),
};

/** Note names a tone module or keyboard can be set to, with their MIDI numbers. */
export const NOTE_OPTIONS: Readonly<Record<string, number>> = {
  C4: 60,
  D4: 62,
  E4: 64,
  F4: 65,
  G4: 67,
  A4: 69,
  B4: 71,
  C5: 72,
};

export interface SoundBlock {
  readonly mode: number;
  readonly vcc?: string;
  readonly gnd?: string;
  readonly inputs?: DigitalBlockPrimitive['inputs'];
  readonly outputs?: DigitalBlockPrimitive['outputs'];
  readonly params: Readonly<Record<string, Param>>;
}

export function soundBlock(block: SoundBlock): DigitalBlockPrimitive {
  return {
    id: 'sound',
    kind: 'digitalBlock',
    logic: 'soundModule',
    inputs: block.inputs ?? {},
    outputs: block.outputs ?? {},
    power: { vcc: block.vcc ?? 'vcc', gnd: block.gnd ?? 'gnd' },
    propagationDelay: 1e-6,
    outputResistance: 100,
    params: { mode: block.mode, ...block.params },
  };
}

/**
 * A sound module on a small board with a row of header Pins: VCC, GND and
 * any signal Pins. `draw` is the current it takes from the supply (Ω across it).
 */
export function soundModule(options: {
  readonly id: string;
  readonly key: string;
  readonly style: string;
  readonly signals?: readonly PinDefinition[];
  readonly settings?: ComponentDefinition['settings'];
  readonly stimuli?: ComponentDefinition['stimuli'];
  readonly draw: number;
  readonly maxVoltage: number;
  readonly block: SoundBlock;
  readonly extra?: readonly PrimitiveDefinition[];
}): ComponentDefinition {
  return {
    id: options.id,
    ...names(options.key),
    category: 'actuator',
    group: 'audio',
    geometry: { kind: 'soundModule', params: { style: options.style } },
    pins: [
      pin('vcc', 'VCC', 'pin.supply', 0),
      pin('gnd', 'GND', 'pin.ground', 1),
      ...(options.signals ?? []),
    ],
    settings: options.settings ?? {},
    ...(options.stimuli && { stimuli: options.stimuli }),
    electrical: [
      { id: 'draw', kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: options.draw },
      ...(options.extra ?? []),
      soundBlock(options.block),
    ],
    ratings: { maxVoltage: options.maxVoltage, ratedPrimitive: 'draw', whenDamaged: 'open' },
  };
}

/** A signal input with a weak pull-down inside the module, so a button to VCC works it. */
export function pulledDown(id: string): PrimitiveDefinition {
  return { id: `pull-${id}`, kind: 'resistor', terminals: [id, 'gnd'], resistance: 100e3 };
}

// ---------------------------------------------------------------------------
// Transducers: sound at the frequency they are driven with
// ---------------------------------------------------------------------------

export function transducer(options: {
  readonly id: string;
  readonly key: string;
  readonly geometry: string;
  readonly load: readonly PrimitiveDefinition[];
  /** Smallest drive (V) heard, and the level it falls silent below. */
  readonly hears: readonly [on: number, off: number];
  readonly wave: SoundWave;
  readonly maxVoltage: number;
  readonly spacing: number;
}): ComponentDefinition {
  return {
    id: options.id,
    ...names(options.key),
    category: 'actuator',
    group: 'audio',
    geometry: { kind: options.geometry },
    pins: [
      pin('positive', '+', 'pin.positive', 0),
      pin('negative', '−', 'pin.negative', options.spacing),
    ],
    settings: {},
    electrical: [
      ...options.load,
      {
        id: 'sound',
        kind: 'digitalBlock',
        logic: 'buzzer',
        inputs: {},
        outputs: {},
        power: { vcc: 'positive', gnd: 'negative' },
        propagationDelay: 1e-6,
        outputResistance: 100,
        params: {
          tone: 0,
          wave: wave(options.wave),
          powerOn: options.hears[0],
          powerOff: options.hears[1],
        },
      },
    ],
    ratings: {
      maxVoltage: options.maxVoltage,
      ratedPrimitive: options.load[0]!.id,
      whenDamaged: 'open',
    },
  };
}

/** An 8 Ω, 0.5 W speaker: a paper cone and magnet; it hears signals from about 0.3 V. */
export const speaker = transducer({
  id: 'speaker',
  key: 'speaker',
  geometry: 'speaker',
  // The voice coil's 8 Ω. Its tiny inductance is left out: it would add a kick
  // at every edge that a real speaker's cone soaks up.
  load: [{ id: 'coil', kind: 'resistor', terminals: ['positive', 'negative'], resistance: 8 }],
  hears: [0.3, 0.15],
  wave: 'square',
  // 0.5 W is 2 V on average; short peaks such as a switch-on thump go higher.
  maxVoltage: 6,
  spacing: 4,
});

/** A bare piezo disc: a brass plate with a ceramic layer, high impedance, a thin sound. */
export const piezoDisc = transducer({
  id: 'piezo-disc',
  key: 'piezoDisc',
  geometry: 'piezoDisc',
  load: [
    { id: 'leak', kind: 'resistor', terminals: ['positive', 'negative'], resistance: 1e6 },
    { id: 'plate', kind: 'capacitor', terminals: ['positive', 'negative'], capacitance: 20e-9 },
  ],
  hears: [1, 0.5],
  wave: 'triangle',
  maxVoltage: 30,
  spacing: 3,
});

/** A 32 Ω earphone: quiet, so it hears signals from about 0.1 V. */
export const earphone = transducer({
  id: 'earphone',
  key: 'earphone',
  geometry: 'earphone',
  load: [{ id: 'coil', kind: 'resistor', terminals: ['positive', 'negative'], resistance: 32 }],
  hears: [0.1, 0.05],
  wave: 'triangle',
  maxVoltage: 1.5,
  spacing: 2,
});

// ---------------------------------------------------------------------------
// Sound modules that play by themselves
// ---------------------------------------------------------------------------

export const fixedScore = (id: string, tempo: number, waveName: SoundWave, trigger = false) => ({
  score: scoreIndex(id),
  tempo,
  wave: wave(waveName),
  trigger: trigger ? 1 : 0,
});

/** A siren module: wails up and down between 600 and 1400 Hz. */
export const sirenModule = soundModule({
  id: 'siren-module',
  key: 'sirenModule',
  style: 'siren',
  draw: 120,
  maxVoltage: 12,
  block: { mode: SOUND_MODES.score, params: { ...fixedScore('siren', 60, 'sawtooth'), volts: 9 } },
});

/** A 12 V piezo alarm sounder: loud 3 kHz beeps, twice a second. */
export const alarmSounder = soundModule({
  id: 'alarm-sounder',
  key: 'alarmSounder',
  style: 'sounder',
  draw: 600,
  maxVoltage: 15,
  block: { mode: SOUND_MODES.score, params: { ...fixedScore('sounder', 60, 'square'), volts: 12 } },
});

/** An electric bell: a hammer rattling on a gong while powered. */
export const electricBell = soundModule({
  id: 'electric-bell',
  key: 'electricBell',
  style: 'bell',
  draw: 40,
  maxVoltage: 12,
  block: { mode: SOUND_MODES.score, params: { ...fixedScore('bell', 60, 'triangle'), volts: 9 } },
});

/** A telephone ringer: the double ring of a phone, over and over. */
export const phoneRinger = soundModule({
  id: 'phone-ringer',
  key: 'phoneRinger',
  style: 'ringer',
  draw: 150,
  maxVoltage: 12,
  block: { mode: SOUND_MODES.score, params: { ...fixedScore('ringer', 60, 'sine'), volts: 9 } },
});

/** A doorbell chime: ding-dong (or the Westminster chimes) each time TRIG goes high. */
export const doorbellChime = soundModule({
  id: 'doorbell-chime',
  key: 'doorbellChime',
  style: 'chime',
  signals: [pin('trig', 'TRIG', 'pin.trigger', 2)],
  settings: { chime: { type: 'enum', options: ['dingDong', 'westminster'], default: 'dingDong' } },
  draw: 250,
  maxVoltage: 12,
  extra: [pulledDown('trig')],
  block: {
    mode: SOUND_MODES.score,
    inputs: { trig: { terminal: 'trig' } },
    params: {
      score: soundLookup('chime', ['dingDong', 'westminster']),
      tempo: 120,
      wave: wave('sine'),
      trigger: 1,
      volts: 5,
    },
  },
});

/** A music box module: plays the chosen tune over and over while powered. */
export const musicBox = soundModule({
  id: 'music-box',
  key: 'musicBox',
  style: 'musicBox',
  settings: {
    tune: { type: 'enum', options: ['twinkle', 'ode', 'frere', 'scale'], default: 'twinkle' },
    tempo: { type: 'number', unit: 'bpm', default: 120, min: 40, max: 240 },
  },
  draw: 250,
  maxVoltage: 12,
  block: {
    mode: SOUND_MODES.score,
    params: {
      score: soundLookup('tune', ['twinkle', 'ode', 'frere', 'scale']),
      tempo: { setting: 'tempo' },
      wave: wave('triangle'),
      trigger: 0,
      volts: 5,
    },
  },
});

/** A tone module: one steady note, chosen with Settings, while powered. */
export const toneModule = soundModule({
  id: 'tone-module',
  key: 'toneModule',
  style: 'note',
  settings: {
    note: { type: 'enum', options: Object.keys(NOTE_OPTIONS), default: 'A4' },
    waveform: waveSetting('sine'),
  },
  draw: 250,
  maxVoltage: 12,
  block: {
    mode: SOUND_MODES.tone,
    params: {
      frequency: {
        lookup: 'note',
        table: Object.fromEntries(
          Object.entries(NOTE_OPTIONS).map(([name, n]) => [name, midiHz(n)]),
        ),
      },
      wave: waveParam,
      volts: 5,
    },
  },
});

/** A white-noise module: a steady hiss, like wind or rain. */
export const noiseModule = soundModule({
  id: 'noise-module',
  key: 'noiseModule',
  style: 'noise',
  draw: 250,
  maxVoltage: 12,
  block: { mode: SOUND_MODES.tone, params: { frequency: 1500, wave: wave('noise'), volts: 5 } },
});

/** A metronome module: clicks on every beat, with an accent on the first of each four. */
export const metronomeModule = soundModule({
  id: 'metronome-module',
  key: 'metronomeModule',
  style: 'metronome',
  settings: { tempo: { type: 'number', unit: 'bpm', default: 100, min: 40, max: 208 } },
  draw: 250,
  maxVoltage: 12,
  block: {
    mode: SOUND_MODES.score,
    params: {
      score: scoreIndex('metronome'),
      tempo: { setting: 'tempo' },
      wave: wave('square'),
      trigger: 0,
      volts: 5,
    },
  },
});

/** A drum module: one drum hit each time TRIG goes high. */
export const drumModule = soundModule({
  id: 'drum-module',
  key: 'drumModule',
  style: 'drum',
  signals: [pin('trig', 'TRIG', 'pin.trigger', 2)],
  settings: {
    drum: { type: 'enum', options: ['kick', 'snare', 'hiHat', 'tom'], default: 'kick' },
  },
  draw: 250,
  maxVoltage: 12,
  extra: [pulledDown('trig')],
  block: {
    mode: SOUND_MODES.score,
    inputs: { trig: { terminal: 'trig' } },
    params: {
      score: soundLookup('drum', ['kick', 'snare', 'hiHat', 'tom']),
      tempo: 60,
      wave: wave('sine'),
      trigger: 1,
      volts: 5,
    },
  },
});

/** A sound effects module: a laser, coin, power-up or explosion each time TRIG goes high. */
export const soundEffectsModule = soundModule({
  id: 'sound-effects-module',
  key: 'soundEffectsModule',
  style: 'effects',
  signals: [pin('trig', 'TRIG', 'pin.trigger', 2)],
  settings: {
    effect: {
      type: 'enum',
      options: ['laser', 'coin', 'powerUp', 'explosion'],
      default: 'laser',
    },
  },
  draw: 250,
  maxVoltage: 12,
  extra: [pulledDown('trig')],
  block: {
    mode: SOUND_MODES.score,
    inputs: { trig: { terminal: 'trig' } },
    params: {
      score: soundLookup('effect', ['laser', 'coin', 'powerUp', 'explosion']),
      tempo: 60,
      wave: wave('square'),
      trigger: 1,
      volts: 5,
    },
  },
});

// ---------------------------------------------------------------------------
// Instruments: you play them
// ---------------------------------------------------------------------------

/** Theremin: the closer your hand to the antenna (0–50 cm), the higher the note. */
export const THEREMIN = { lowHz: 200, octaves: 3, rangeCm: 50 } as const;

export const thereminModule = soundModule({
  id: 'theremin-module',
  key: 'thereminModule',
  style: 'theremin',
  stimuli: { hand: { type: 'number', unit: 'cm', default: 25, min: 0, max: 60, step: 1 } },
  draw: 250,
  maxVoltage: 12,
  block: { mode: SOUND_MODES.theremin, params: { wave: wave('sine'), volts: 5 } },
});

/** VCO: one octave up for every volt on CV, from C2 (65.4 Hz) at 0 V. */
export const VCO_BASE_HZ = 65.41;

export const vcoModule = soundModule({
  id: 'vco-module',
  key: 'vcoModule',
  style: 'vco',
  signals: [pin('cv', 'CV', 'pin.controlVoltage', 2)],
  settings: { waveform: waveSetting('sawtooth') },
  draw: 250,
  maxVoltage: 12,
  extra: [pulledDown('cv')],
  block: {
    mode: SOUND_MODES.vco,
    inputs: { cv: { terminal: 'cv' } },
    params: { base: VCO_BASE_HZ, wave: waveParam, volts: 5 },
  },
});

const KEY_NAMES = Object.keys(NOTE_OPTIONS);

/** An eight-key keyboard module: K1–K8 play C to C; wire a button from VCC to each key you use. */
export const keyboardModule = soundModule({
  id: 'keyboard-module',
  key: 'keyboardModule',
  style: 'keys',
  signals: KEY_NAMES.map((note, i) =>
    pin(`k${i + 1}`, note.slice(0, 1) + (i === 7 ? "'" : ''), 'pin.key', i + 2, 0, true),
  ),
  settings: {
    octave: { type: 'number', unit: '', default: 4, min: 2, max: 6, allowed: [2, 3, 4, 5, 6] },
    waveform: waveSetting('triangle'),
  },
  draw: 250,
  maxVoltage: 12,
  extra: KEY_NAMES.map((_, i) => pulledDown(`k${i + 1}`)),
  block: {
    mode: SOUND_MODES.keys,
    inputs: Object.fromEntries(KEY_NAMES.map((_, i) => [`k${i + 1}`, { terminal: `k${i + 1}` }])),
    params: { octave: { setting: 'octave' }, wave: waveParam, volts: 5 },
  },
});

/** A step sequencer: each rising edge on CLK plays the next of its eight notes. */
export const stepSequencer = soundModule({
  id: 'step-sequencer',
  key: 'stepSequencer',
  style: 'sequencer',
  signals: [pin('clk', 'CLK', 'pin.clock', 2)],
  settings: {
    pattern: { type: 'enum', options: ['arpeggio', 'bassline', 'steps'], default: 'arpeggio' },
    waveform: waveSetting('square'),
  },
  draw: 250,
  maxVoltage: 12,
  extra: [pulledDown('clk')],
  block: {
    mode: SOUND_MODES.sequencer,
    inputs: { clk: { terminal: 'clk' } },
    params: {
      score: soundLookup('pattern', ['arpeggio', 'bassline', 'steps']),
      wave: waveParam,
      volts: 5,
    },
  },
});

// ---------------------------------------------------------------------------
// Chips
// ---------------------------------------------------------------------------

/**
 * UM66-style melody IC in a TO-92 package: from 1.5–4.5 V it plays Jingle
 * Bells on its OUT Pin as a square wave. It makes no sound itself: wire a
 * piezo or (through a transistor) a speaker to OUT.
 */
export const melodyIc: ComponentDefinition = {
  id: 'melody-ic',
  ...names('melodyIc'),
  category: 'ic',
  group: 'audio',
  geometry: { kind: 'to92', params: { label: 'UM66' } },
  pins: [
    pin('out', 'OUT', 'pin.output', 0),
    pin('vdd', 'VDD', 'pin.supply', 1),
    pin('vss', 'VSS', 'pin.ground', 2),
  ],
  settings: {},
  electrical: [
    { id: 'draw', kind: 'resistor', terminals: ['vdd', 'vss'], resistance: 30e3 },
    soundBlock({
      mode: SOUND_MODES.drive,
      vcc: 'vdd',
      gnd: 'vss',
      outputs: { out: { terminal: 'out' } },
      params: { score: scoreIndex('jingle'), tempo: 200, wave: wave('square') },
    }),
  ],
  ratings: { maxVoltage: 4.5, ratedPrimitive: 'draw', whenDamaged: 'open' },
};

/**
 * LM386-style audio amplifier: about 20 times voltage gain from +IN to a
 * speaker. The output rests at half the supply (set by BYPASS), so the speaker
 * goes through a large capacitor. Inside: the op-amp macro-model with an
 * input coupling capacitor and a push-pull transistor output stage that can
 * drive an 8 Ω speaker.
 */
export const LM386 = { gain: 20, inputResistance: 50e3 } as const;

export const audioAmplifier: ComponentDefinition = {
  id: 'audio-amplifier',
  ...names('audioAmplifier'),
  category: 'ic',
  group: 'audio',
  geometry: { kind: 'dip', params: { pins: 8, label: 'LM386' } },
  pins: dipPins(['GAIN', '−IN', '+IN', 'GND', 'VOUT', 'VS', 'BYPASS', 'GAIN'], new Set([1, 7, 8])),
  settings: {},
  electrical: [
    // Quiescent supply current, about 4 mA at 6 V.
    { id: 'quiescent', kind: 'resistor', terminals: ['6', '4'], resistance: 1500 },
    // Inputs: 50 kΩ to ground each.
    { id: 'rin3', kind: 'resistor', terminals: ['3', '4'], resistance: LM386.inputResistance },
    { id: 'rin2', kind: 'resistor', terminals: ['2', '4'], resistance: LM386.inputResistance },
    // BYPASS: half the supply, the level the output rests at.
    { id: 'biasHigh', kind: 'resistor', terminals: ['6', '7'], resistance: 50e3 },
    { id: 'biasLow', kind: 'resistor', terminals: ['7', '4'], resistance: 50e3 },
    // The two gain Pins, joined inside by 1.35 kΩ as on the real chip, and to the bias.
    { id: 'gainSet', kind: 'resistor', terminals: ['1', '8'], resistance: 1350 },
    { id: 'gainBias', kind: 'resistor', terminals: ['8', '7'], resistance: 15e3 },
    // Inverting stage around the bias: gain Rf / Rin from +IN, the input AC-coupled.
    {
      id: 'cin',
      kind: 'capacitor',
      terminals: ['3', '#c'],
      capacitance: 10e-6,
      startsAtOperatingPoint: true,
    },
    { id: 'rin', kind: 'resistor', terminals: ['#c', '#fb'], resistance: 1e3 },
    { id: 'rf', kind: 'resistor', terminals: ['5', '#fb'], resistance: 1e3 * LM386.gain },
    ...opAmpChannel('', { inp: '7', inm: '#fb', out: '#o', vpos: '6', vneg: '4' }),
    // Push-pull output stage inside the loop: strong enough for a speaker.
    {
      id: 'qh',
      kind: 'bjt',
      terminals: ['6', '#o', '5'],
      polarity: 'npn',
      saturationCurrent: 1e-14,
      forwardBeta: 100,
      reverseBeta: 1,
    },
    {
      id: 'ql',
      kind: 'bjt',
      terminals: ['4', '#o', '5'],
      polarity: 'pnp',
      saturationCurrent: 1e-14,
      forwardBeta: 100,
      reverseBeta: 1,
    },
  ],
  ratings: { maxVoltage: 15, ratedPrimitive: 'quiescent', whenDamaged: 'open' },
};

/** The twenty sound and music Components, in parts-drawer order. */
export const audioComponents: readonly ComponentDefinition[] = [
  speaker,
  piezoDisc,
  earphone,
  audioAmplifier,
  melodyIc,
  toneModule,
  musicBox,
  doorbellChime,
  sirenModule,
  alarmSounder,
  electricBell,
  phoneRinger,
  metronomeModule,
  noiseModule,
  drumModule,
  soundEffectsModule,
  keyboardModule,
  thereminModule,
  vcoModule,
  stepSequencer,
];
