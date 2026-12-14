import type { RadioKindRules } from './radio-stations';

/**
 * The radio kinds of the #285 wireless modules, and RadioHead's ASK packet
 * format, shared by the modules' logic (`wireless-modules.ts`) and the boards'
 * libraries (`wireless-libraries.ts`):
 *
 * - `ask433`: 433 MHz (or 315 MHz) on-off keying. A receiver hears a
 *   transmitter on its frequency Setting; the bytes carry a whole RadioHead
 *   packet, sent at the bit rate the transmitting board's library used.
 * - `lora`: an SX127x LoRa radio: the same frequency (to the kHz), spreading
 *   factor, bandwidth and sync word.
 */

/** RadioHead RH_ASK's 4-bit to 6-bit symbols: each has no long run of 0s or 1s. */
export const ASK_SYMBOLS = [
  0x0d, 0x0e, 0x13, 0x15, 0x16, 0x19, 0x1a, 0x1c, 0x23, 0x25, 0x26, 0x29, 0x2a, 0x2c, 0x32, 0x34,
] as const;
/** The training preamble, ending in the 12-bit start symbol 0xB38. */
export const ASK_PREAMBLE = [0x2a, 0x2a, 0x2a, 0x2a, 0x2a, 0x2a, 0x38, 0x2c] as const;
export const ASK_START_SYMBOL = 0xb38;
/** RH_ASK's header: to, from, id and flags. */
export const ASK_HEADER_LEN = 4;
/** RH_ASK_MAX_MESSAGE_LEN: the count byte, header, payload and the two FCS bytes. */
export const ASK_MAX_MESSAGE_LEN = 67;
/** The largest payload `send` takes (RH_ASK_MAX_PAYLOAD_LEN − header − count − FCS). */
export const ASK_MAX_PAYLOAD = ASK_MAX_MESSAGE_LEN - ASK_HEADER_LEN - 3;
/** The broadcast address: RH_ASK sends to it unless told otherwise. */
export const ASK_BROADCAST = 0xff;

/** RadioHead's `RHcrc_ccitt_update`. */
export function crcCcitt(crc: number, byte: number): number {
  let data = (byte ^ (crc & 0xff)) & 0xff;
  data = (data ^ (data << 4)) & 0xff;
  return (((data << 8) | (crc >> 8)) ^ (data >> 4) ^ (data << 3)) & 0xffff;
}

/** The message bytes RH_ASK sends for a payload: count, header, payload, then the FCS (low byte first). */
export function askMessage(
  payload: readonly number[],
  header: { to?: number; from?: number; id?: number; flags?: number } = {},
): number[] {
  const body = payload.slice(0, ASK_MAX_PAYLOAD).map((b) => b & 0xff);
  const count = body.length + ASK_HEADER_LEN + 3;
  const bytes = [
    count,
    header.to ?? ASK_BROADCAST,
    header.from ?? ASK_BROADCAST,
    header.id ?? 0,
    header.flags ?? 0,
    ...body,
  ];
  let crc = 0xffff;
  for (const b of bytes) crc = crcCcitt(crc, b);
  crc = ~crc & 0xffff;
  return [...bytes, crc & 0xff, crc >> 8];
}

/** The 6-bit symbols on the air for a message: preamble, then two symbols a byte (high nibble first). */
export function askSymbols(message: readonly number[]): number[] {
  return [
    ...ASK_PREAMBLE,
    ...message.flatMap((b) => [ASK_SYMBOLS[(b >> 4) & 0xf]!, ASK_SYMBOLS[b & 0xf]!]),
  ];
}

/**
 * The edges of a message keyed at `speed` bit/s from `start` (s): each the
 * time and the level after it, ending LOW. Each symbol goes LSB first.
 */
export function askEdges(
  message: readonly number[],
  speed: number,
  start: number,
): (readonly [number, boolean])[] {
  const bit = 1 / speed;
  const out: (readonly [number, boolean])[] = [];
  let level = false;
  let i = 0;
  for (const symbol of askSymbols(message)) {
    for (let k = 0; k < 6; k++, i++) {
      const high = ((symbol >> k) & 1) === 1;
      if (high !== level) {
        out.push([start + i * bit, high]);
        level = high;
      }
    }
  }
  if (level) out.push([start + i * bit, false]);
  return out;
}

/** How long a message takes on the air at `speed` (s). */
export const askDuration = (messageBytes: number, speed: number): number =>
  ((ASK_PREAMBLE.length + 2 * messageBytes) * 6) / speed;

const SYMBOL_TO_NIBBLE = new Map<number, number>(ASK_SYMBOLS.map((s, i) => [s, i]));

/** A message heard: its bytes (count to FCS), whether the FCS is right, and the payload. */
export interface AskPacket {
  readonly message: readonly number[];
  readonly good: boolean;
  readonly to: number;
  readonly from: number;
  readonly id: number;
  readonly flags: number;
  readonly payload: readonly number[];
}

/** Whether a message's FCS checks out (RadioHead: the CRC over it all is 0xF0B8). */
export function askCheck(message: readonly number[]): AskPacket {
  let crc = 0xffff;
  for (const b of message) crc = crcCcitt(crc, b);
  return {
    message,
    good: crc === 0xf0b8 && message.length >= ASK_HEADER_LEN + 3,
    to: message[1] ?? 0,
    from: message[2] ?? 0,
    id: message[3] ?? 0,
    flags: message[4] ?? 0,
    payload: message.slice(1 + ASK_HEADER_LEN, Math.max(1 + ASK_HEADER_LEN, message.length - 2)),
  };
}

/**
 * RH_ASK's receiver, edge by edge: each level's run since the last edge is
 * that many bits at `speed`. It shifts bits into a 12-bit window until it
 * sees the start symbol, then reads two symbols a byte: the first byte is the
 * count. A run far longer than any symbol has (noise, an idle line) drops a
 * message half-read. `flush` ends the last run when the line goes quiet.
 */
export class AskDecoder {
  readonly #bit: number;
  readonly #onPacket: (packet: AskPacket, time: number) => void;
  #level = false;
  #last = 0;
  #window = 0;
  #synced = false;
  #bits = 0;
  #bytes: number[] = [];
  #count = 0;

  constructor(speed: number, onPacket: (packet: AskPacket, time: number) => void) {
    this.#bit = 1 / speed;
    this.#onPacket = onPacket;
  }

  get speed(): number {
    return 1 / this.#bit;
  }

  /** The line changed to `high` at `time`. */
  edge(high: boolean, time: number): void {
    if (high === this.#level) return;
    this.#run(time);
    this.#level = high;
    this.#last = time;
  }

  /** The line has been still until `time`: take its run so far (capped) as bits. */
  flush(time: number): void {
    this.#run(time, true);
    this.#last = time;
  }

  #run(time: number, flushing = false): void {
    const exact = (time - this.#last) / this.#bit;
    // Within a packet no symbol (or pair) holds a level for more than 6 bits, and every
    // run is a whole number of bits. A longer or ragged run (noise, an idle line) ends it.
    const regular = Math.abs(exact - Math.round(exact)) <= 0.3 && Math.round(exact) <= 8;
    const n = regular ? Math.round(exact) : Math.min(Math.floor(exact + 0.25), 12);
    for (let i = 0; i < n; i++) this.#push(this.#level, time);
    if (!regular && !flushing) this.#reset();
  }

  #reset(): void {
    this.#synced = false;
    this.#window = 0;
    this.#bits = 0;
    this.#bytes = [];
    this.#count = 0;
  }

  #push(bit: boolean, time: number): void {
    this.#window = (this.#window >> 1) | (bit ? 0x800 : 0);
    if (!this.#synced) {
      if (this.#window === ASK_START_SYMBOL) {
        this.#synced = true;
        this.#bits = 0;
        this.#bytes = [];
        this.#count = 0;
      }
      return;
    }
    this.#bits += 1;
    if (this.#bits < 12) return;
    this.#bits = 0;
    const hi = SYMBOL_TO_NIBBLE.get(this.#window & 0x3f);
    const lo = SYMBOL_TO_NIBBLE.get((this.#window >> 6) & 0x3f);
    if (hi === undefined || lo === undefined) {
      this.#reset();
      return;
    }
    const byte = (hi << 4) | lo;
    if (this.#bytes.length === 0) {
      if (byte < ASK_HEADER_LEN + 3 || byte > ASK_MAX_MESSAGE_LEN) {
        this.#reset();
        return;
      }
      this.#count = byte;
    }
    this.#bytes.push(byte);
    if (this.#bytes.length === this.#count) {
      const packet = askCheck(this.#bytes);
      this.#reset();
      this.#onPacket(packet, time);
    }
  }
}

/** LoRa bandwidths by RegModemConfig1's BW field (Hz). */
export const LORA_BANDWIDTHS = [
  7.8e3, 10.4e3, 15.6e3, 20.8e3, 31.25e3, 41.7e3, 62.5e3, 125e3, 250e3, 500e3,
] as const;

/** LoRa time on air (SX127x datasheet §4.1.1.7): explicit header, CRC on, 8-symbol preamble. */
export function loraAirTime(bytes: number, sf: number, bandwidth: number, codingRate = 1): number {
  const symbol = 2 ** sf / bandwidth;
  const lowRate = symbol > 0.016 ? 1 : 0;
  const payloadSymbols =
    8 +
    Math.max(
      Math.ceil((8 * bytes - 4 * sf + 28 + 16) / (4 * (sf - 2 * lowRate))) * (codingRate + 4),
      0,
    );
  return (8 + 4.25 + payloadSymbols) * symbol;
}

export const WIRELESS_RADIO_KINDS = {
  ask433: {
    match(tx, rx) {
      if (tx.frequency !== rx.frequency)
        return { loss: 'frequency', sent: tx.frequency ?? '', heard: rx.frequency ?? '' };
      return null;
    },
    airTime: (bytes, tx) => askDuration(bytes, Number(tx.speed) || 2000),
  },
  lora: {
    match(tx, rx) {
      const khz = (v: number | string | undefined) => Math.round(Number(v ?? 0) / 1000);
      if (khz(tx.frequency) !== khz(rx.frequency))
        return {
          loss: 'frequency',
          sent: khz(tx.frequency) / 1000,
          heard: khz(rx.frequency) / 1000,
        };
      if (tx.sf !== rx.sf)
        return { loss: 'spreadingFactor', sent: tx.sf ?? '', heard: rx.sf ?? '' };
      if (tx.bandwidth !== rx.bandwidth)
        return {
          loss: 'bandwidth',
          sent: Number(tx.bandwidth ?? 0) / 1000,
          heard: Number(rx.bandwidth ?? 0) / 1000,
        };
      if (tx.syncWord !== rx.syncWord)
        return {
          loss: 'syncWord',
          sent: `0x${Number(tx.syncWord ?? 0)
            .toString(16)
            .toUpperCase()
            .padStart(2, '0')}`,
          heard: `0x${Number(rx.syncWord ?? 0)
            .toString(16)
            .toUpperCase()
            .padStart(2, '0')}`,
        };
      return null;
    },
    airTime: (bytes, tx) =>
      loraAirTime(bytes, Number(tx.sf) || 7, Number(tx.bandwidth) || 125e3, Number(tx.cr) || 1),
  },
} as const satisfies Readonly<Record<string, RadioKindRules>>;
