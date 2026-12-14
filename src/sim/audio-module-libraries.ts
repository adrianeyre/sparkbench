import { vs1053TrackIndex } from '../model';
import type { SpiSettings } from './bus';
import type { BoardHost, SpiPins } from './board-libraries';
import type { I2sHost, I2sPins } from './i2s';
import type { HostArg } from './mcu';
import { VS1053, vs1053FileHeader, vs1053TrackSeconds } from './audio-modules';

/**
 * The board's side of the audio modules' libraries (#287), whose calls mirror
 * the real Arduino libraries:
 *
 * - **`ESP_I2S.h`** (the ESP32 Arduino core's I2S library): `I2SClass i2s;`,
 *   `i2s.setPins(bclk, ws, dout, din)`, `i2s.begin(I2S_MODE_STD, rate,
 *   I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO)`, `i2s.write(byte)` and
 *   `i2s.write(buffer, size)` (bytes, little-endian samples, as the core
 *   sends them), `i2s.read()` and `i2s.readBytes(buffer, size)`, `i2s.end()`.
 *   Bytes gather into blocks and go out through the board's I2S host
 *   (`libraries.i2s`, ADR-0100); a write waits while more than a DMA buffer's
 *   worth is still to play, as the real driver blocks.
 * - **`SD.h`**: `SD.begin(cs)` sends the card CMD0 over SPI and is true when
 *   a card answers idle; `SD.exists(name)` looks for a track on it.
 * - **`Adafruit_VS1053.h`**: `Adafruit_VS1053_FilePlayer player(rst, cs, dcs,
 *   dreq, cardcs)` (or without `rst`), `begin()` (true when SCI_STATUS says
 *   VS1053), `setVolume(l, r)`, `playFullFile(name)` (waits until the track
 *   ends), `startPlayingFile(name)`, `stopPlaying()`, `pausePlaying(pause)`,
 *   `paused()`, `stopped()`, `playingMusic`, `sineTest(n, ms)`,
 *   `sciRead(addr)`, `sciWrite(addr, data)`, `softReset()`, `reset()`,
 *   `decodeTime()`, `readyForData()` and `useInterrupt(type)`. Every call
 *   is real SPI through the bus hub (ADR-0082), so swapped lines, a chip
 *   select on the wrong Pin or no common ground lose it (begin() is false,
 *   nothing plays) and a Diagnosis says why.
 *
 * A file's bytes are the card's short stand-in (see `audio-modules.ts`):
 * the library reads them from the card and sends them to the decoder's SDI
 * port, as the real one streams the MP3.
 */

export interface AudioModuleHost {
  readonly host: BoardHost;
  readonly i2s: I2sHost;
  spiTransfer(
    bytes: ArrayLike<number>,
    time: number,
    settings: SpiSettings,
    pins?: SpiPins,
  ): number[];
}

/** Frames gathered before a block goes out on I2S. */
const I2S_BLOCK_FRAMES = 128;
/** How far ahead of the sound a write may run before it waits: the DMA buffers (s). */
export const I2S_AHEAD = 0.032;

/**
 * Whether `time` is still before `at`, by more than a rounding error: a call that
 * waits until `at` is woken at `at` give or take a few ulps, and must not wait again
 * for nothing (which would stop the Program's clock).
 */
const before = (time: number, at: number) => at - time > 1e-9;
/** Frames a read takes from the microphones at a time. */
const I2S_READ_FRAMES = 64;

/** The VS1053's SCI clock (slow before CLOCKF is set) and its SDI and the card's clock. */
const SCI_SPI: SpiSettings = { mode: 0, msbFirst: true, clock: 250_000 };
const SDI_SPI: SpiSettings = { mode: 0, msbFirst: true, clock: 8_000_000 };
const CARD_SPI: SpiSettings = { mode: 0, msbFirst: true, clock: 250_000 };

const num = (a: HostArg | undefined): number => (typeof a === 'number' ? a : 0);
const str = (a: HostArg | undefined): string => (typeof a === 'string' ? a : '');

interface I2sPort {
  port: number;
  pins: { bclk: number; ws: number; dout: number; din: number };
  bits: number;
  channels: number;
  begun: boolean;
  /** Bytes written, not yet a whole block. */
  tx: number[];
  /** When the samples sent so far have all played (s). */
  busyUntil: number;
  /** Bytes read from the microphones, and when they arrive. */
  rx: number[];
  rxAt: number;
}

interface Player {
  rst: string | undefined;
  cs: string | undefined;
  dcs: string | undefined;
  dreq: string | undefined;
  cardcs: string | undefined;
  /** SPI Pins of its own (a MicroPython driver's `machine.SPI`), or undefined for the board's port. */
  pins: SpiPins | undefined;
  /** The track it started and when (s), for pause and `stopped()`. */
  track: number;
  startedAt: number;
  pausedAt: number | null;
  /** A `playFullFile` or `sineTest` under way: when it ends (s). */
  waitUntil: number | null;
}

/** Little-endian signed samples of `bits` from bytes. */
export function samplesFromBytes(bytes: readonly number[], bits: number): number[] {
  const width = bits <= 8 ? 1 : bits <= 16 ? 2 : 4;
  const out: number[] = [];
  for (let i = 0; i + width <= bytes.length; i += width) {
    let v = 0;
    for (let k = width - 1; k >= 0; k--) v = (v << 8) | (bytes[i + k]! & 0xff);
    const top = 2 ** (width * 8 - 1);
    if (v >= top) v -= 2 * top;
    // 24 bits sit in the top of a 32-bit slot, as the ESP32 sends them.
    out.push(bits === 24 ? Math.trunc(v / 256) : v);
  }
  return out;
}

/** Signed samples of `bits` as little-endian bytes. */
export function bytesFromSamples(samples: readonly number[], bits: number): number[] {
  const width = bits <= 8 ? 1 : bits <= 16 ? 2 : 4;
  const out: number[] = [];
  for (const s of samples) {
    let v = bits === 24 ? s * 256 : s;
    for (let k = 0; k < width; k++) {
      out.push(v & 0xff);
      v = Math.floor(v / 256);
    }
  }
  return out;
}

export function audioModuleLibraries(ah: AudioModuleHost) {
  const { host, i2s } = ah;
  const pin = (n: number): string | undefined => (n < 0 ? undefined : host.pinOf(n));
  const drive = (p: string | undefined, high: boolean, time: number) => {
    if (p !== undefined) host.drivePin?.(p, high, time);
  };
  const ports = new Map<number, I2sPort>();
  const players = new Map<number, Player>();
  /** Which card chip selects answered `SD.begin`. */
  let card: string | undefined;

  // ---- ESP_I2S ---------------------------------------------------------------------------

  const portOf = (object: number): I2sPort => {
    let p = ports.get(object);
    if (p === undefined) {
      p = {
        port: ports.size,
        pins: { bclk: -1, ws: -1, dout: -1, din: -1 },
        bits: 16,
        channels: 1,
        begun: false,
        tx: [],
        busyUntil: 0,
        rx: [],
        rxAt: 0,
      };
      ports.set(object, p);
    }
    return p;
  };

  const flush = (p: I2sPort, time: number) => {
    const width = p.bits <= 8 ? 1 : p.bits <= 16 ? 2 : 4;
    const whole = Math.floor(p.tx.length / (width * p.channels)) * width * p.channels;
    if (whole === 0) return;
    const samples = samplesFromBytes(p.tx.splice(0, whole), p.bits);
    const done = i2s.write(p.port, samples, time);
    if (done !== null) p.busyUntil = done;
  };

  const blockBytes = (p: I2sPort) =>
    I2S_BLOCK_FRAMES * p.channels * (p.bits <= 8 ? 1 : p.bits <= 16 ? 2 : 4);

  const i2sCall = (m: string, object: number, args: readonly HostArg[], time: number) => {
    const p = portOf(object);
    const n = (i: number) => num(args[i]);
    switch (m) {
      case 'new':
        return 0;
      case 'setPins':
        p.pins = {
          bclk: n(0),
          ws: n(1),
          dout: args.length > 2 ? n(2) : -1,
          din: args.length > 3 ? n(3) : -1,
        };
        return 0;
      case 'begin': {
        const mode = n(0);
        const rate = n(1);
        const bits = n(2);
        const channels = args.length > 3 && n(3) === 2 ? 2 : 1;
        const bclk = pin(p.pins.bclk);
        const ws = pin(p.pins.ws);
        if (mode !== 0 || rate <= 0 || ![8, 16, 24, 32].includes(bits)) return 0;
        if (bclk === undefined || ws === undefined) return 0;
        const dout = pin(p.pins.dout);
        const din = pin(p.pins.din);
        const pins: I2sPins = {
          bclk,
          ws,
          ...(dout !== undefined && { dout }),
          ...(din !== undefined && { din }),
        };
        const ok = i2s.begin(
          p.port,
          pins,
          { rate, bits: bits as 8 | 16 | 24 | 32, channels: channels as 1 | 2 },
          time,
        );
        if (!ok) return 0;
        p.bits = bits;
        p.channels = channels;
        p.begun = true;
        p.tx = [];
        p.rx = [];
        p.busyUntil = time;
        return 1;
      }
      case 'end':
        flush(p, time);
        i2s.end(p.port);
        p.begun = false;
        return 0;
      case 'write': {
        if (!p.begun) return 0;
        // The DMA buffers are full: wait until they have room, as the driver does.
        if (before(time, p.busyUntil - I2S_AHEAD)) return { wait: p.busyUntil - I2S_AHEAD };
        const a = args[0];
        if (typeof a === 'object') {
          const count = Math.min(a.length, Math.max(0, n(1)));
          for (let i = 0; i < count; i++) p.tx.push(a.get(i) & 0xff);
          flush(p, time);
          return count;
        }
        p.tx.push(n(0) & 0xff);
        if (p.tx.length >= blockBytes(p)) flush(p, time);
        return 1;
      }
      case 'availableForWrite':
        return p.begun ? Math.max(0, blockBytes(p) - p.tx.length) : 0;
      case 'available':
        return p.begun && time >= p.rxAt ? p.rx.length : 0;
      case 'read':
      case 'readBytes': {
        if (!p.begun) return m === 'read' ? -1 : 0;
        const want = m === 'read' ? 1 : Math.max(0, n(1));
        if (p.rx.length < want) {
          const got = i2s.read(p.port, Math.max(I2S_READ_FRAMES, want), Math.max(time, p.rxAt));
          if (got === null) return m === 'read' ? -1 : 0;
          p.rx.push(...bytesFromSamples(got.samples, p.bits));
          p.rxAt = got.readyAt;
        }
        if (before(time, p.rxAt)) return { wait: p.rxAt };
        if (m === 'read') return p.rx.shift() ?? -1;
        const a = args[0];
        const count = Math.min(want, p.rx.length, typeof a === 'object' ? a.length : 0);
        if (typeof a === 'object') for (let i = 0; i < count; i++) a.set(i, p.rx.shift()!);
        return count;
      }
    }
    return undefined;
  };

  // ---- SD --------------------------------------------------------------------------------

  /** CMD0 to the card on `cs`: true when it answers idle (R1 = 0x01). */
  const cardIdle = (cs: string | undefined, time: number, pins?: SpiPins): boolean => {
    if (cs === undefined) return false;
    drive(cs, true, time);
    // At least 74 clocks with CS HIGH wake the card into SPI mode.
    ah.spiTransfer(
      Array.from({ length: 10 }, () => 0xff),
      time,
      CARD_SPI,
      pins,
    );
    drive(cs, false, time);
    const back = ah.spiTransfer([0x40, 0, 0, 0, 0, 0x95, 0xff, 0xff], time, CARD_SPI, pins);
    drive(cs, true, time);
    return back.slice(6).includes(0x01);
  };

  const sdCall = (m: string, args: readonly HostArg[], time: number) => {
    switch (m) {
      case 'begin': {
        const cs = args.length >= 1 ? pin(num(args[0])) : host.profile.spi?.[0]?.cs;
        const ok = cardIdle(cs, time);
        card = ok ? cs : undefined;
        // Not a VS1053's own card slot: the microSD module's `SD` (#248) answers instead.
        return ok ? 1 : undefined;
      }
      case 'exists':
        if (card === undefined) return undefined;
        return vs1053TrackIndex(str(args[0])) >= 0 ? 1 : 0;
    }
    return undefined;
  };

  // ---- Adafruit_VS1053 -------------------------------------------------------------------

  const sciWrite = (pl: Player, address: number, value: number, time: number) => {
    drive(pl.cs, false, time);
    ah.spiTransfer(
      [VS1053.write, address & 0x0f, (value >> 8) & 0xff, value & 0xff],
      time,
      SCI_SPI,
      pl.pins,
    );
    drive(pl.cs, true, time);
  };
  const sciRead = (pl: Player, address: number, time: number): number => {
    drive(pl.cs, false, time);
    const back = ah.spiTransfer([VS1053.read, address & 0x0f, 0, 0], time, SCI_SPI, pl.pins);
    drive(pl.cs, true, time);
    return ((back[2] ?? 0) << 8) | (back[3] ?? 0);
  };
  const sdiSend = (pl: Player, bytes: readonly number[], time: number) => {
    drive(pl.dcs, false, time);
    ah.spiTransfer(bytes, time, SDI_SPI, pl.pins);
    drive(pl.dcs, true, time);
  };
  const decoding = (pl: Player, time: number) => sciRead(pl, VS1053.regHdat1, time) !== 0;

  /** Reads the file from the card (its stand-in bytes) and sends it to SDI. */
  const startTrack = (pl: Player, name: string, time: number, offset = 0): boolean => {
    const track = vs1053TrackIndex(name);
    if (track < 0 || pl.cardcs === undefined || !cardIdle(pl.cardcs, time, pl.pins)) return false;
    // Each file starts afresh: SM_SDINEW, and DECODE_TIME back to 0.
    sciWrite(pl, VS1053.regMode, VS1053.smSdiNew, time);
    sciWrite(pl, VS1053.regDecodeTime, 0, time);
    sdiSend(pl, vs1053FileHeader(track, offset), time);
    pl.track = track;
    pl.startedAt = time - offset;
    pl.pausedAt = null;
    return decoding(pl, time);
  };

  const playerCall = (m: string, object: number, args: readonly HostArg[], time: number) => {
    const n = (i: number) => num(args[i]);
    if (m === 'new') {
      // (rst, cs, dcs, dreq, cardcs), or (cs, dcs, dreq, cardcs) with no reset Pin.
      const at = args.length >= 5 ? 1 : 0;
      players.set(object, {
        rst: at === 1 ? pin(n(0)) : undefined,
        cs: pin(n(at)),
        dcs: pin(n(at + 1)),
        dreq: pin(n(at + 2)),
        cardcs: pin(n(at + 3)),
        pins: undefined,
        track: -1,
        startedAt: 0,
        pausedAt: null,
        waitUntil: null,
      });
      return 0;
    }
    const pl = players.get(object);
    if (pl === undefined) return undefined;
    switch (m) {
      case 'spiPins': {
        // A MicroPython driver's own bus: sck, mosi, miso as Pin numbers.
        const sck = pin(n(0));
        const mosi = pin(n(1));
        const miso = pin(n(2));
        pl.pins =
          sck !== undefined && mosi !== undefined
            ? { sck, mosi, ...(miso !== undefined && { miso }) }
            : undefined;
        return 0;
      }
      case 'begin': {
        // Chip selects idle HIGH; a pulse on reset; then the version from SCI_STATUS.
        drive(pl.cs, true, time);
        drive(pl.dcs, true, time);
        drive(pl.cardcs, true, time);
        // XRST HIGH brings it out of reset; then a soft reset, as the library's reset() does.
        drive(pl.rst, true, time);
        sciWrite(pl, VS1053.regMode, VS1053.smSdiNew | VS1053.smReset, time);
        sciWrite(pl, VS1053.regClockf, 0x6000, time);
        sciWrite(pl, VS1053.regVolume, 0x2828, time);
        return ((sciRead(pl, VS1053.regStatus, time) >> 4) & 0x0f) === 4 ? 1 : 0;
      }
      case 'reset':
        drive(pl.rst, true, time);
        sciWrite(pl, VS1053.regMode, VS1053.smSdiNew | VS1053.smReset, time);
        return 0;
      case 'softReset':
        sciWrite(pl, VS1053.regMode, VS1053.smSdiNew | VS1053.smReset, time);
        return 0;
      case 'setVolume':
        sciWrite(pl, VS1053.regVolume, ((n(0) & 0xff) << 8) | (n(1) & 0xff), time);
        return 0;
      case 'sciRead':
        return sciRead(pl, n(0), time);
      case 'sciWrite':
        sciWrite(pl, n(0), n(1), time);
        return 0;
      case 'decodeTime':
        return sciRead(pl, VS1053.regDecodeTime, time);
      case 'readyForData':
        return pl.dreq !== undefined && host.read?.(pl.dreq) === true ? 1 : 0;
      case 'useInterrupt':
        return 1;
      case 'startPlayingFile':
        return startTrack(pl, str(args[0]), time) ? 1 : 0;
      case 'playFullFile': {
        if (pl.waitUntil !== null) {
          if (before(time, pl.waitUntil)) return { wait: pl.waitUntil };
          pl.waitUntil = null;
          return 1;
        }
        if (!startTrack(pl, str(args[0]), time)) return 0;
        pl.waitUntil = time + vs1053TrackSeconds(pl.track);
        return { wait: pl.waitUntil };
      }
      case 'stopPlaying':
        sciWrite(pl, VS1053.regMode, VS1053.smSdiNew | VS1053.smCancel, time);
        pl.track = -1;
        pl.pausedAt = null;
        return 0;
      case 'pausePlaying':
        if (n(0) !== 0 && pl.pausedAt === null && pl.track >= 0 && decoding(pl, time)) {
          // Stop feeding it: the decoder stops, and the place is kept.
          pl.pausedAt = time;
          sciWrite(pl, VS1053.regMode, VS1053.smSdiNew | VS1053.smCancel, time);
        } else if (n(0) === 0 && pl.pausedAt !== null && pl.track >= 0) {
          const offset = pl.pausedAt - pl.startedAt;
          const name = `track${String(pl.track + 1).padStart(3, '0')}.mp3`;
          startTrack(pl, name, time, offset);
        }
        return 0;
      case 'paused':
        return pl.pausedAt !== null ? 1 : 0;
      case 'stopped':
        return pl.pausedAt === null && !decoding(pl, time) ? 1 : 0;
      case 'playingMusic':
        return pl.pausedAt === null && decoding(pl, time) ? 1 : 0;
      case 'sineTest': {
        if (pl.waitUntil !== null) {
          if (before(time, pl.waitUntil)) return { wait: pl.waitUntil };
          pl.waitUntil = null;
          sdiSend(pl, [0x45, 0x78, 0x69, 0x74, 0, 0, 0, 0], time);
          sciWrite(pl, VS1053.regMode, VS1053.smSdiNew, time);
          return 0;
        }
        sciWrite(pl, VS1053.regMode, VS1053.smSdiNew | VS1053.smTests, time);
        sdiSend(pl, [0x53, 0xef, 0x6e, n(0) & 0xff, 0, 0, 0, 0], time);
        pl.waitUntil = time + Math.max(0, n(1)) / 1000;
        return { wait: pl.waitUntil };
      }
    }
    return undefined;
  };

  return {
    /** A call on one of these libraries' classes, or undefined if it isn't one. */
    call(cls: string, m: string, object: number, args: readonly HostArg[], time: number) {
      if (cls === 'I2SClass') return i2sCall(m, object, args, time);
      if (cls === 'SDClass') return sdCall(m, args, time);
      if (cls === 'Adafruit_VS1053_FilePlayer') {
        // `player.playingMusic` is a field the host reads.
        return playerCall(m, object, args, time);
      }
      return undefined;
    },
    reset() {
      ports.clear();
      players.clear();
      card = undefined;
    },
  };
}
