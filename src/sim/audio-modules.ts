import {
  MAX98357_SD,
  SOUND_WAVES,
  VS1053_TRACKS,
  type DigitalBlockElement,
  type Score,
} from '../model';
import type { BusHub } from './bus';
import type { I2sChannel } from './i2s';
import type { LogicContext, LogicModel } from './logic';
import { scoreAt } from './sound';

/**
 * Audio modules (#287): the ISD1820 voice recorder, the MAX98357 I2S
 * amplifier and the VS1053 MP3 decoder. Each plays through the page's one
 * shared audio context, muted by default (ADR-0042).
 *
 * - **ISD1820** (`isd1820`): REC held HIGH records the pitch of what its
 *   microphone hears (the `sound` Stimulus) as it changes, for up to its
 *   message length; PLAYE's rising edge plays the message once, PLAYL plays
 *   it while held, FT passes the microphone straight to the speaker. REC
 *   wins over playing, as on the chip. The message is kept in the chip's
 *   memory through a power cut. It reports `tone`, `wave` and `volume` as a
 *   sound module does (ADR-0058), and `recording`, `playing` and `message`
 *   (the length recorded, s).
 * - **MAX98357** (`i2sAmplifier`): an amplifier on the I2S bus (`i2s.ts`). Its
 *   SD Pin's voltage picks left, right or (left + right) / 2, or shuts it
 *   down; GAIN's picks 3, 6, 9, 12 or 15 dB. What it plays reaches the page
 *   as the bus's `audio` messages, scaled by its gain.
 * - **VS1053** (a `spiDevice` kind): three chip selects on one SPI bus.
 *   XCS reaches its command registers (SCI): a write is `02 addr hi lo`, a
 *   read `03 addr` with the value back in the next two bytes. XDCS reaches
 *   its data port (SDI): the bytes of a file. Its microSD card answers on
 *   SDCS, in SPI mode: CMD0 gets R1 = 0x01 (idle), any other command 0x00.
 *   DREQ is HIGH while it can take data, LOW in reset (XRST LOW).
 *
 * The card's files (`VS1053_TRACKS`) are short stand-ins, not whole MP3s:
 * each is one MPEG frame header followed by `S B <track> <offset>`, which is
 * what the board's library reads from the card and sends to SDI. The
 * decoder then plays that track from that offset (in hundredths of a second)
 * to its end, reporting its tone. While it plays, HDAT1 holds the frame sync
 * word (0xFFFB) and DECODE_TIME the whole seconds played, as on the chip;
 * SCI_MODE's SM_CANCEL stops it, and with SM_TESTS set the datasheet's sine
 * test sequence (`53 EF 6E n 0 0 0 0`) plays a sine at Fs × (n & 31) / 128,
 * until `45 78 69 74 0 0 0 0`. SCI_VOL attenuates in 0.5 dB steps.
 */

type Params = Readonly<Record<string, number>>;

const WAVE = (name: (typeof SOUND_WAVES)[number]) => SOUND_WAVES.indexOf(name);
/** A powered module is never quieter than this, so a low supply is quiet but still heard. */
const MIN_VOLUME = 0.2;

// ---- ISD1820 -----------------------------------------------------------------------------

/** One point of a recording: from `at` (s after REC went HIGH) the microphone heard `hz`. */
export interface Isd1820Point {
  readonly at: number;
  readonly hz: number;
}

/** What a recording plays `offset` seconds in: the pitch the microphone heard then. */
export function isd1820PitchAt(points: readonly Isd1820Point[], offset: number): number {
  let hz = 0;
  for (const p of points) {
    if (p.at > offset) break;
    hz = p.hz;
  }
  return hz;
}

export function isd1820(params: Params): LogicModel {
  const maxSeconds = params.seconds ?? 10;
  /** When REC went HIGH, while recording. */
  let recStart: number | null = null;
  /** Which recording is current, for its end-of-memory wake. */
  let generation = 0;
  let points: Isd1820Point[] = [];
  let length = 0;
  /** Playback: when it started, and whether PLAYL holds it (level) or PLAYE started it (edge). */
  let play: { start: number; held: boolean } | null = null;
  let feedThrough = false;
  let heard = 0;
  let supply = 0;

  const stopRecording = (time: number) => {
    if (recStart === null) return;
    length = Math.min(maxSeconds, Math.max(0, time - recStart));
    recStart = null;
  };

  return {
    update(ctx, cause) {
      supply = ctx.supply;
      heard = Math.max(0, Number(ctx.stimuli.sound ?? 0));
      const rose = (input: string) => ctx.inputs[input] === true && ctx.previous[input] !== true;
      const fell = (input: string) => ctx.inputs[input] !== true && ctx.previous[input] === true;
      switch (cause.type) {
        case 'power':
          // The message is kept in the chip's memory; anything under way stops.
          stopRecording(ctx.time);
          play = null;
          feedThrough = ctx.inputs.ft === true;
          if (ctx.inputs.rec === true) {
            recStart = ctx.time;
            points = [{ at: 0, hz: heard }];
          }
          return;
        case 'inputs':
          feedThrough = ctx.inputs.ft === true;
          if (rose('rec')) {
            // A new recording replaces the old one; it stops playback.
            generation += 1;
            recStart = ctx.time;
            points = [{ at: 0, hz: heard }];
            play = null;
            ctx.wake(ctx.time + maxSeconds, `full:${generation}`);
          } else if (fell('rec')) stopRecording(ctx.time);
          if (recStart !== null) return;
          if (rose('playl')) play = { start: ctx.time, held: true };
          else if (fell('playl') && play?.held) play = null;
          if (rose('playe')) play = { start: ctx.time, held: false };
          // Look again when the message ends, so the Bench sees it stop.
          if (play !== null && play.start === ctx.time) ctx.wake(ctx.time + length, 'played');
          return;
        case 'stimulus':
          if (recStart !== null && cause.name === 'sound')
            points.push({ at: ctx.time - recStart, hz: heard });
          return;
        case 'wake':
          if (cause.tag === `full:${generation}`) stopRecording(ctx.time);
          if (cause.tag === 'played' && play !== null && ctx.time - play.start >= length - 1e-9)
            play = null;
          return;
        default:
          return;
      }
    },
    report(time) {
      const recording = recStart !== null && time - recStart < maxSeconds;
      let tone = 0;
      let playing = false;
      if (!recording && play !== null) {
        const offset = time - play.start;
        if (offset >= 0 && offset < length) {
          playing = true;
          tone = isd1820PitchAt(points, offset);
        }
      }
      // Feed-through: the microphone straight to the speaker.
      if (!recording && !playing && feedThrough) tone = heard;
      const audible = tone >= 20 && tone <= 20_000 ? tone : 0;
      const volume =
        audible > 0 ? Math.min(1, Math.max(MIN_VOLUME, supply / (params.volts ?? 5))) : 0;
      return {
        tone: audible,
        wave: WAVE('sawtooth'),
        volume,
        recording: recording ? 1 : 0,
        playing: playing ? 1 : 0,
        message: Math.round(length * 10) / 10,
      };
    },
  };
}

// ---- MAX98357 ----------------------------------------------------------------------------

/** The channel the MAX98357 plays for its SD voltage (V), or null when shut down. */
export function max98357Channel(sdVolts: number): I2sChannel | null {
  if (sdVolts < MAX98357_SD.shutdown) return null;
  if (sdVolts < MAX98357_SD.mix) return 'mix';
  if (sdVolts < MAX98357_SD.right) return 'right';
  return 'left';
}

/**
 * The MAX98357's gain (dB) for its GAIN Pin's voltage as a fraction of Vin:
 * to GND 12 dB, through 100 kΩ to GND 15 dB, open 9 dB, through 100 kΩ to
 * Vin 3 dB, to Vin 6 dB.
 */
export function max98357GainDb(fraction: number): number {
  if (fraction < 0.15) return 12;
  if (fraction < 0.42) return 15;
  if (fraction < 0.58) return 9;
  if (fraction < 0.85) return 3;
  return 6;
}

/** How loud the page plays it, 0–1: 15 dB is full scale. */
export const max98357Volume = (db: number) => 10 ** ((db - 15) / 20);

/** The MAX98357's sample rates (Hz). */
export const MAX98357_RATES = [8_000, 96_000] as const;

export function i2sAmplifier(element: DigitalBlockElement | undefined, bus: BusHub | null) {
  const net = (input: string) => element?.inputs[input]?.node;
  const gnd = element?.gnd ?? '';
  const volts = (input: string) => {
    const n = net(input);
    return n === undefined || !bus ? 0 : bus.voltage(n) - bus.voltage(gnd);
  };
  const supply = () => (bus && element ? bus.voltage(element.vcc) - bus.voltage(gnd) : 0);
  /** An unwired SD floats to its (left + right) / 2 level; GAIN to its 9 dB one. */
  const channel = () => max98357Channel(net('sd') === undefined ? 0.5 : volts('sd'));
  const gainDb = () => {
    const vin = supply();
    return max98357GainDb(net('gain') === undefined || vin <= 0 ? 0.5 : volts('gain') / vin);
  };
  /** When the samples it was last given end (s). */
  let until = -1;
  let peak = 0;

  const bclk = net('bclk');
  const ws = net('ws');
  const din = net('din');
  if (element && bus && bclk !== undefined && ws !== undefined && din !== undefined) {
    bus.i2s.add({
      block: element.id,
      component: element.component ?? element.id,
      bclk,
      ws,
      data: din,
      gnd,
      role: 'amplifier',
      rates: MAX98357_RATES,
      channel: () => channel() ?? 'mix',
      play(samples, rate, time) {
        if (channel() === null) return;
        until = time + samples.length / rate;
        peak = samples.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
      },
      volume: () => (channel() === null ? 0 : max98357Volume(gainDb())),
    });
  }

  const model: LogicModel = {
    update() {},
    report(time) {
      const c = channel();
      return {
        playing: c !== null && time <= until + 0.05 ? 1 : 0,
        shutdown: c === null ? 1 : 0,
        channel: c === null ? 0 : ['left', 'right', 'mix'].indexOf(c) + 1,
        gain: gainDb(),
        level: Math.round(peak * 100) / 100,
      };
    },
  };
  return model;
}

// ---- VS1053 ------------------------------------------------------------------------------

/** The VS1053 kind of `spiDevice` (matches `AUDIO_SPI_DEVICE` in the model). */
export const AUDIO_SPI_KINDS = { vs1053: 111 } as const;
export const isAudioSpiKind = (kind: number | undefined): boolean =>
  kind === AUDIO_SPI_KINDS.vs1053;

/** The VS1053's SCI registers and the bits of SCI_MODE this model uses. */
export const VS1053 = {
  write: 0x02,
  read: 0x03,
  regMode: 0x00,
  regStatus: 0x01,
  regClockf: 0x03,
  regDecodeTime: 0x04,
  regAudata: 0x05,
  regHdat0: 0x08,
  regHdat1: 0x09,
  regVolume: 0x0b,
  smReset: 0x0004,
  smCancel: 0x0008,
  smTests: 0x0020,
  smSdiNew: 0x0800,
  /** SCI_STATUS after reset: SS_VER = 4 (a VS1053) in bits 4–7. */
  status: 0x0040,
  /** The MPEG frame sync the card's files start with, and HDAT1 while it decodes. */
  sync: 0xfffb,
  /** The sine test's sample rates, by bits 5–7 of n. */
  sineRates: [44_100, 48_000, 32_000, 22_050, 24_000, 16_000, 11_025, 12_000],
} as const;

/** The bytes of a track's stand-in file on the card, from `offset` (s). */
export function vs1053FileHeader(track: number, offset = 0): number[] {
  const hundredths = Math.max(0, Math.min(0xffff, Math.round(offset * 100)));
  return [0xff, 0xfb, 0x90, 0x64, 0x53, 0x42, track & 0xff, hundredths >> 8, hundredths & 0xff];
}

/** A track's length (s). */
export function vs1053TrackSeconds(track: number): number {
  const t = VS1053_TRACKS[track];
  if (!t) return 0;
  return (t.notes.reduce((s, n) => s + n.beats, 0) * 60) / t.tempo;
}

/** The sine test's frequency (Hz) for its n byte. */
export const vs1053SineHz = (n: number) => (VS1053.sineRates[(n >> 5) & 7]! * (n & 0x1f)) / 128;

/** The VS1053's registers and what it is playing; one per module. */
export class Vs1053 {
  regs = new Uint16Array(16);
  /** What it is playing: a track from an offset, or a sine test, since `start` (s). */
  playing:
    | { kind: 'track'; track: number; start: number; offset: number }
    | { kind: 'sine'; hz: number; start: number }
    | null = null;
  #sci: number[] = [];
  #sdi: number[] = [];

  constructor() {
    this.reset();
  }

  reset(): void {
    this.regs = new Uint16Array(16);
    this.regs[VS1053.regMode] = VS1053.smSdiNew;
    this.regs[VS1053.regStatus] = VS1053.status;
    this.playing = null;
    this.#sci = [];
    this.#sdi = [];
  }

  /** XCS or XDCS went HIGH: a half-sent command starts afresh. */
  deselectSci(): void {
    this.#sci = [];
  }
  deselectSdi(): void {
    this.#sdi = [];
  }

  /** Whether it is decoding (or testing) at `time`. */
  busy(time: number): boolean {
    const p = this.playing;
    if (p === null) return false;
    if (p.kind === 'sine') return true;
    return time - p.start + p.offset < vs1053TrackSeconds(p.track);
  }

  /** A register's value at `time` (HDAT1 and DECODE_TIME follow the playback). */
  register(address: number, time: number): number {
    const a = address & 0x0f;
    if (a === VS1053.regHdat1)
      return this.busy(time) && this.playing?.kind === 'track' ? VS1053.sync : 0;
    if (a === VS1053.regDecodeTime) {
      const p = this.playing;
      return p?.kind === 'track' && this.busy(time) ? Math.floor(time - p.start + p.offset) : 0;
    }
    return this.regs[a] ?? 0;
  }

  /** Bytes to SCI (XCS LOW): the reply bytes. */
  sci(bytes: ArrayLike<number>, time: number): number[] {
    const reply: number[] = [];
    for (let i = 0; i < bytes.length; i++) {
      const b = bytes[i]! & 0xff;
      this.#sci.push(b);
      const [op, address] = this.#sci;
      const n = this.#sci.length;
      let out = 0;
      if (op === VS1053.read && n >= 3 && address !== undefined) {
        const v = this.register(address, time);
        out = n === 3 ? v >> 8 : v & 0xff;
        if (n === 4) this.#sci = [];
      } else if (op === VS1053.write && n === 4 && address !== undefined) {
        this.#write(address & 0x0f, ((this.#sci[2] ?? 0) << 8) | b, time);
        this.#sci = [];
      } else if (op !== VS1053.read && op !== VS1053.write) this.#sci = [];
      reply.push(out);
    }
    return reply;
  }

  #write(address: number, value: number, time: number): void {
    if (address === VS1053.regMode) {
      if (value & VS1053.smReset) {
        // A soft reset: playback stops, the mode keeps its other bits.
        this.playing = null;
        this.regs[VS1053.regMode] = value & ~VS1053.smReset;
        return;
      }
      if (value & VS1053.smCancel) {
        this.playing = null;
        this.regs[VS1053.regMode] = value & ~VS1053.smCancel;
        return;
      }
    }
    if (address === VS1053.regStatus || address === VS1053.regHdat0 || address === VS1053.regHdat1)
      return;
    this.regs[address] = value;
    void time;
  }

  /** Bytes to SDI (XDCS LOW): a file's header starts its track; the sine test's sequences. */
  sdi(bytes: ArrayLike<number>, time: number): void {
    for (let i = 0; i < bytes.length; i++) this.#sdi.push(bytes[i]! & 0xff);
    const s = this.#sdi;
    const tests = (this.regs[VS1053.regMode]! & VS1053.smTests) !== 0;
    if (tests && s.length >= 8 && s[0] === 0x53 && s[1] === 0xef && s[2] === 0x6e) {
      this.playing = { kind: 'sine', hz: vs1053SineHz(s[3]!), start: time };
      this.#sdi = [];
      return;
    }
    if (s.length >= 8 && s[0] === 0x45 && s[1] === 0x78 && s[2] === 0x69 && s[3] === 0x74) {
      if (this.playing?.kind === 'sine') this.playing = null;
      this.#sdi = [];
      return;
    }
    if (
      s.length >= 9 &&
      s[0] === 0xff &&
      (s[1]! & 0xe0) === 0xe0 &&
      s[4] === 0x53 &&
      s[5] === 0x42
    ) {
      const track = s[6]!;
      if (track < VS1053_TRACKS.length)
        this.playing = { kind: 'track', track, start: time, offset: ((s[7]! << 8) | s[8]!) / 100 };
      this.#sdi = [];
      return;
    }
    // Anything else (padding, end-fill bytes) is taken and dropped.
    if (s.length >= 9 || (s.length >= 1 && s[0] !== 0xff && s[0] !== 0x53 && s[0] !== 0x45))
      this.#sdi = [];
  }

  /** How loud, 0–1, from SCI_VOL: 0.5 dB down per step of the louder side; 0xFE each is silent. */
  volume(): number {
    const v = this.regs[VS1053.regVolume]!;
    const att = Math.min(v >> 8, v & 0xff);
    return att >= 0xfe ? 0 : 10 ** (-(att * 0.5) / 20);
  }

  /** What it sounds at `time`: the tone (Hz, 0 for silence) and its wave. */
  sounding(time: number): { hz: number; wave: number } {
    const p = this.playing;
    if (p === null || !this.busy(time)) return { hz: 0, wave: 0 };
    if (p.kind === 'sine') return { hz: p.hz, wave: WAVE('sine') };
    const t = VS1053_TRACKS[p.track]!;
    const score: Score = { id: t.file, notes: t.notes };
    const s = scoreAt(score, time - p.start + p.offset, t.tempo, WAVE(t.wave), false);
    return { hz: s.hz, wave: s.wave };
  }
}

/** The microSD card in SPI mode: CMD0 answers R1 = 0x01 (idle), any other command 0x00. */
export class SdCardSpi {
  #frame: number[] = [];
  #r1: number | null = null;

  deselect(): void {
    this.#frame = [];
    this.#r1 = null;
  }

  transfer(bytes: ArrayLike<number>): number[] {
    const reply: number[] = [];
    for (let i = 0; i < bytes.length; i++) {
      const b = bytes[i]! & 0xff;
      if (this.#r1 !== null) {
        reply.push(this.#r1);
        this.#r1 = null;
        continue;
      }
      if (this.#frame.length === 0 && (b & 0xc0) !== 0x40) {
        reply.push(0xff);
        continue;
      }
      this.#frame.push(b);
      reply.push(0xff);
      if (this.#frame.length === 6) {
        this.#r1 = (this.#frame[0]! & 0x3f) === 0 ? 0x01 : 0x00;
        this.#frame = [];
      }
    }
    return reply;
  }
}

/** The VS1053 module's block: its decoder on XCS and XDCS, its card on SDCS, and DREQ. */
export function vs1053Device(
  params: Params,
  element: DigitalBlockElement | undefined,
  bus: BusHub | null,
): LogicModel {
  const net = (input: string) => element?.inputs[input]?.node;
  const sck = net('sck');
  const mosi = net('mosi');
  const miso = net('miso');
  const xrst = net('xrst');
  const decoder = new Vs1053();
  const card = new SdCardSpi();
  let supply = 0;
  /** In reset: XRST LOW at the last message. */
  const inReset = (level: (net: string) => boolean) => xrst !== undefined && !level(xrst);

  if (element && bus && sck !== undefined && mosi !== undefined) {
    const base = {
      block: element.id,
      component: element.component ?? element.id,
      sck,
      mosi,
      ...(miso !== undefined && { miso }),
      gnd: element.gnd,
      modes: [0] as const,
    };
    const xcs = net('cs');
    const xdcs = net('xdcs');
    const sdcs = net('sdcs');
    const zeros = (n: number) => Array.from({ length: n }, () => 0);
    bus.addSpiDevice({
      ...base,
      ...(xcs !== undefined && { cs: xcs }),
      transfer: (bytes, time, level) =>
        inReset(level) ? zeros(bytes.length) : decoder.sci(bytes, time),
      deselect: () => decoder.deselectSci(),
    });
    if (xdcs !== undefined)
      bus.addSpiDevice({
        ...base,
        cs: xdcs,
        transfer(bytes, time, level) {
          if (!inReset(level)) decoder.sdi(bytes, time);
          return zeros(bytes.length);
        },
        deselect: () => decoder.deselectSdi(),
      });
    if (sdcs !== undefined)
      bus.addSpiDevice({
        ...base,
        cs: sdcs,
        transfer: (bytes) => card.transfer(bytes),
        deselect: () => card.deselect(),
      });
  }

  const dreq = (ctx: LogicContext) => {
    const reset = xrst !== undefined && ctx.inputs.xrst !== true;
    if (reset) decoder.reset();
    ctx.drive('dreq', !reset);
  };

  return {
    update(ctx, cause) {
      supply = ctx.supply;
      if (cause.type === 'power') {
        decoder.reset();
        card.deselect();
        dreq(ctx);
        return;
      }
      if (cause.type === 'inputs') dreq(ctx);
      // After a message: look again when what it started ends, so the Bench sees it stop.
      if (cause.type === 'wake' && cause.tag === 'spi') {
        const p = decoder.playing;
        if (p?.kind === 'track' && decoder.busy(ctx.time))
          ctx.wake(p.start - p.offset + vs1053TrackSeconds(p.track) + 1e-3, 'ended');
      }
    },
    report(time) {
      const { hz, wave } = decoder.sounding(time);
      const tone = hz >= 20 && hz <= 20_000 ? hz : 0;
      const volume =
        tone > 0
          ? decoder.volume() * Math.min(1, Math.max(MIN_VOLUME, supply / (params.volts ?? 5)))
          : 0;
      const p = decoder.playing;
      return {
        tone: volume > 0 ? tone : 0,
        wave,
        volume,
        track: p?.kind === 'track' && decoder.busy(time) ? p.track + 1 : 0,
      };
    },
  };
}
