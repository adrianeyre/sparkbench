import { melody, type ScoreNote } from './audio';
import type { ComponentDefinition, PinDefinition, PrimitiveDefinition } from './types';

/**
 * Audio modules (#287): recording and playing sound.
 *
 * - **ISD1820 voice recorder**: the common red board with its electret
 *   microphone, three buttons and a speaker lead. REC held HIGH records what
 *   its microphone hears (its `sound` Stimulus, a pitch) for up to 10 s;
 *   PLAYE plays the whole message once on a rising edge, PLAYL plays while it
 *   is held, and FT passes the microphone straight through to the speaker.
 * - **MAX98357 I2S amplifier**: a class-D amplifier on the I2S bus (ADR-0100,
 *   `src/sim/i2s.ts`). Its SD Pin picks the channel (or shuts it down) and its
 *   GAIN Pin the loudness, by voltage, as on the real chip.
 * - **VS1053 MP3 decoder**: an MP3 decoder on SPI with a microSD card slot.
 *   Its XCS selects the command (SCI) registers and XDCS the data (SDI) port;
 *   the card has its own chip select. The card holds four tracks
 *   (`VS1053_TRACKS`), which a Program plays by name.
 *
 * Each plays through the page's one shared audio context, muted by default
 * (ADR-0042): the ISD1820 and VS1053 report the tone they are playing as the
 * sound modules do (ADR-0058), and the MAX98357's samples arrive as `audio`
 * messages from the I2S bus. Behaviour lives in `src/sim/audio-modules.ts`.
 */

const pin = (
  id: string,
  name: string,
  nameKey: string,
  x: number,
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z: 0 }, ...(optional && { optional }) });

const resistor = (id: string, a: string, b: string, resistance: number): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

/** Must match the VS1053 kind in `src/sim/audio-modules.ts` (a `spiDevice` block's `device` param). */
export const AUDIO_SPI_DEVICE = { vs1053: 111 } as const;

// ---- ISD1820 -----------------------------------------------------------------------------

/** The ISD1820's longest message with the module's 100 kΩ oscillator resistor (s). */
export const ISD1820_SECONDS = 10;

/** ISD1820 voice recorder module: records from its microphone, plays it back on its speaker. */
export const isd1820: ComponentDefinition = {
  id: 'isd1820',
  ...names('isd1820'),
  category: 'actuator',
  group: 'audio',
  geometry: { kind: 'audioModule', params: { style: 'isd1820' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('rec', 'REC', 'pin.mcu.labelled', 2, true),
    pin('playe', 'PLAYE', 'pin.mcu.labelled', 3, true),
    pin('playl', 'PLAYL', 'pin.mcu.labelled', 4, true),
    pin('ft', 'FT', 'pin.mcu.labelled', 5, true),
  ],
  settings: {},
  stimuli: {
    // What the microphone hears: the pitch of the sound in front of it, 0 for quiet.
    // 300 Hz by default: someone talking near it, so a first recording isn't silent.
    sound: { type: 'number', unit: 'Hz', default: 300, min: 0, max: 2000, step: 10 },
  },
  electrical: [
    // A few mA while it records or plays, through the chip and its speaker driver.
    resistor('draw', 'vcc', 'gnd', 2_000),
    // The chip pulls each control input down: a button to VCC (or a board Pin) works it.
    resistor('pull-rec', 'rec', 'gnd', 100e3),
    resistor('pull-playe', 'playe', 'gnd', 100e3),
    resistor('pull-playl', 'playl', 'gnd', 100e3),
    resistor('pull-ft', 'ft', 'gnd', 100e3),
    {
      id: 'chip',
      kind: 'digitalBlock',
      logic: 'isd1820',
      inputs: {
        rec: { terminal: 'rec' },
        playe: { terminal: 'playe' },
        playl: { terminal: 'playl' },
        ft: { terminal: 'ft' },
      },
      outputs: {},
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 100,
      params: { seconds: ISD1820_SECONDS, volts: 5 },
    },
  ],
  // 3–5.5 V; absolute maximum 7 V. Reversed, the chip is damaged.
  ratings: { maxVoltage: 7, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---- MAX98357 ----------------------------------------------------------------------------

/**
 * The MAX98357's SD Pin, as a voltage: below 0.16 V it is shut down; up to
 * 0.77 V it plays (left + right) / 2; up to 1.4 V the right channel; above,
 * the left. The breakout's 1 MΩ to Vin and the chip's 100 kΩ to GND leave it
 * at the (left + right) / 2 level when SD is open.
 */
export const MAX98357_SD = { shutdown: 0.16, mix: 0.77, right: 1.4 } as const;

/** MAX98357 I2S class-D amplifier breakout: plays a board's I2S samples on its speaker. */
export const max98357: ComponentDefinition = {
  id: 'max98357',
  ...names('max98357'),
  category: 'actuator',
  group: 'audio',
  geometry: { kind: 'audioModule', params: { style: 'max98357' } },
  // The breakout's header, in its order.
  pins: [
    pin('lrc', 'LRC', 'pin.mcu.labelled', 0),
    pin('bclk', 'BCLK', 'pin.clock', 1),
    pin('din', 'DIN', 'pin.data', 2),
    pin('gain', 'GAIN', 'pin.mcu.labelled', 3, true),
    pin('sd', 'SD', 'pin.mcu.labelled', 4, true),
    pin('gnd', 'GND', 'pin.ground', 5),
    pin('vin', 'Vin', 'pin.supply', 6),
  ],
  settings: {},
  electrical: [
    // About 2.4 mA quiet current.
    resistor('draw', 'vin', 'gnd', 2_000),
    // SD: the breakout's 1 MΩ to Vin and the chip's 100 kΩ to GND.
    resistor('sd-up', 'vin', 'sd', 1e6),
    resistor('sd-down', 'sd', 'gnd', 100e3),
    // GAIN: held at half the supply inside, so open is 9 dB.
    resistor('gain-up', 'vin', 'gain', 100e3),
    resistor('gain-down', 'gain', 'gnd', 100e3),
    {
      id: 'amp',
      kind: 'digitalBlock',
      logic: 'i2sAmplifier',
      inputs: {
        bclk: { terminal: 'bclk' },
        ws: { terminal: 'lrc' },
        din: { terminal: 'din' },
        sd: { terminal: 'sd' },
        gain: { terminal: 'gain' },
      },
      outputs: {},
      power: { vcc: 'vin', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 100,
    },
  ],
  // 2.5–5.5 V; damaged a little past 6 V (6.5 V, as the other 5 V modules, so 5 V runs
  // without a warning). Reversed, the chip is damaged.
  ratings: { maxVoltage: 6.5, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---- VS1053 ------------------------------------------------------------------------------

/** A track on the VS1053 module's microSD card: what it sounds like when decoded. */
export interface Vs1053Track {
  /** Its file name on the card. */
  readonly file: string;
  readonly notes: readonly ScoreNote[];
  /** Beats a minute. */
  readonly tempo: number;
  /** A `SOUND_WAVES` name. */
  readonly wave: 'square' | 'sine' | 'triangle' | 'sawtooth';
}

/**
 * The microSD card's tracks, as the module comes in Templates: a doorbell's
 * ding-dong, a spoken-style "someone is at the door" (a voice's rising and
 * falling pitch), the Westminster chimes and a tune.
 */
export const VS1053_TRACKS: readonly Vs1053Track[] = [
  { file: 'track001.mp3', notes: melody('E5/1.5 C5/2.5'), tempo: 120, wave: 'sine' },
  {
    file: 'track002.mp3',
    notes: [
      { hz: 180, to: 240, beats: 0.25 },
      { hz: 240, to: 200, beats: 0.2 },
      { hz: 0, beats: 0.08 },
      { hz: 210, to: 260, beats: 0.25 },
      { hz: 260, to: 190, beats: 0.3 },
      { hz: 0, beats: 0.1 },
      { hz: 200, to: 280, beats: 0.2 },
      { hz: 280, to: 170, beats: 0.45 },
      { hz: 0, beats: 0.3 },
    ],
    tempo: 60,
    wave: 'sawtooth',
  },
  {
    file: 'track003.mp3',
    notes: melody('E5 C5 D5 G4/2 G4 D5 E5 C5/3'),
    tempo: 120,
    wave: 'triangle',
  },
  {
    file: 'track004.mp3',
    notes: melody('C4 C4 G4 G4 A4 A4 G4/2 F4 F4 E4 E4 D4 D4 C4/2'),
    tempo: 160,
    wave: 'square',
  },
];

/** A track's index by its file name (`/track001.mp3`, `TRACK001.MP3`), or −1. */
export function vs1053TrackIndex(name: string): number {
  const file = name.split('/').at(-1)?.toLowerCase() ?? '';
  return VS1053_TRACKS.findIndex((t) => t.file === file);
}

/** VS1053 MP3 decoder module with a microSD card slot and a headphone socket, on SPI. */
export const vs1053: ComponentDefinition = {
  id: 'vs1053',
  ...names('vs1053'),
  category: 'actuator',
  group: 'audio',
  geometry: { kind: 'audioModule', params: { style: 'vs1053' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('sck', 'SCK', 'pin.clock', 2),
    pin('miso', 'MISO', 'pin.spiDataOut', 3),
    pin('mosi', 'MOSI', 'pin.data', 4),
    pin('xcs', 'XCS', 'pin.chipSelect', 5),
    pin('xdcs', 'XDCS', 'pin.mcu.labelled', 6),
    pin('sdcs', 'SDCS', 'pin.mcu.labelled', 7, true),
    pin('dreq', 'DREQ', 'pin.interrupt', 8),
    pin('xrst', 'XRST', 'pin.mcu.reset', 9, true),
  ],
  settings: {},
  electrical: [
    // About 15 mA: the decoder, its regulator and the card.
    resistor('draw', 'vcc', 'gnd', 330),
    // The module pulls its chip selects and reset up, so each is idle until a board drives it.
    resistor('pull-xcs', 'vcc', 'xcs', 10e3),
    resistor('pull-xdcs', 'vcc', 'xdcs', 10e3),
    resistor('pull-sdcs', 'vcc', 'sdcs', 10e3),
    resistor('pull-xrst', 'vcc', 'xrst', 10e3),
    {
      id: 'decoder',
      kind: 'digitalBlock',
      logic: 'spiDevice',
      inputs: {
        sck: { terminal: 'sck' },
        mosi: { terminal: 'mosi' },
        miso: { terminal: 'miso' },
        cs: { terminal: 'xcs' },
        xdcs: { terminal: 'xdcs' },
        sdcs: { terminal: 'sdcs' },
        xrst: { terminal: 'xrst' },
      },
      outputs: { dreq: { terminal: 'dreq' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 100,
      params: { device: AUDIO_SPI_DEVICE.vs1053, volts: 5 },
    },
  ],
  // 3.3–5 V through its regulator; damaged past about 6.5 V. Reversed, it is damaged.
  ratings: { maxVoltage: 6.5, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

/** The audio modules (#287), in parts-drawer order. */
export const audioModuleComponents: readonly ComponentDefinition[] = [isd1820, max98357, vs1053];
