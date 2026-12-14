import { NEC } from '../../model';
import type { BusTrace } from '../../sim/bus';
import { canFrame, canFrameBits } from '../../model/can-frame';
import { decodeBusTrace } from './bus-decoders';

/**
 * Bus messages as the lines would carry them, and decoded back into bytes
 * (#249, ADR-0082). The Run passes UART, I2C, SPI, NEC IR, 1-Wire and LED
 * data message by message (ADR-0063), faster than the solver samples, so the
 * oscilloscope and the logic analyser draw each message's idealised waveform
 * from its bytes (`busLevels`), and the logic analyser's decoders label the
 * bytes over it (`decodeTrace`). Both are timed alike, so a label sits over
 * its own bits. Pure and framework-free, and outside `src/sim` so the page loads it without the solver.
 */

/** A line's level from `time` on: a step waveform is a list of these, in time order. */
export interface Level {
  readonly time: number;
  readonly volts: number;
}

/** What a decoded byte is in its message. */
export type DecodedRole =
  /** A data byte (UART, SPI, I2C after the address, 1-Wire after the ROM command). */
  | 'data'
  /** I2C's 7-bit address (with `read`), or NEC's address byte. */
  | 'address'
  /** NEC's command, or the first byte after a 1-Wire reset (a ROM command). */
  | 'command'
  /** NEC's check byte: the address's or the command's bits inverted. */
  | 'inverse'
  /** An NEC repeat code: a key still held. No value. */
  | 'repeat'
  /** A 1-Wire reset pulse and presence answer. No value. */
  | 'reset'
  /** A CAN frame's other fields (#270): SOF, RTR, DLC, CRC, ACK, EOF …, named by `text`. */
  | 'field';

/** One byte (or marker) a decoder found in a bus message. */
export interface DecodedByte {
  readonly protocol: BusTrace['kind'];
  readonly role: DecodedRole;
  /** The byte (an I2C address is its 7 bits), or null for a repeat or reset marker. */
  readonly value: number | null;
  /** When it starts and ends on the line (s). */
  readonly time: number;
  readonly end: number;
  /** I2C: the address byte asks to read. */
  readonly read?: boolean;
  /** I2C: the byte was acknowledged. */
  readonly ack?: boolean;
  /** The Nets that carry its data (see `DATA_ROLES`). */
  readonly nets: readonly string[];
  /** How the analyser labels it, when not a plain hex byte (#270: a CAN field, an I2S sample). */
  readonly text?: string;
}

/**
 * The roles of a message's Nets that carry its data, as against its clock or
 * chip select: decoded bytes are labelled over these lines.
 */
const DATA_ROLES: Readonly<Record<BusTrace['kind'], (role: string) => boolean>> = {
  spi: (r) => r === 'mosi',
  led: (r) => r === 'din',
  uart: (r) => r === 'tx',
  i2c: (r) => r === 'sda',
  nec: (r) => r === 'pin' || r.startsWith('out'),
  onewire: (r) => r.toLowerCase() === 'dq',
  // #270: RS-485's A line, CAN's CANH, I2S's data.
  rs485: (r) => r === 'a',
  can: (r) => r === 'canh',
  i2s: (r) => r === 'data',
};

/** The Nets carrying a message's data. */
export function dataNets(trace: BusTrace): string[] {
  const isData = DATA_ROLES[trace.kind];
  return Object.entries(trace.nets).flatMap(([role, net]) => (isData(role) ? [net] : []));
}

const bitsMsbFirst = (b: number) => [7, 6, 5, 4, 3, 2, 1, 0].map((i) => (b >> i) & 1);
const bitsLsbFirst = (b: number) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (b >> i) & 1);

// ---- timing, shared by the waveforms and the decoders -------------------------------

/** WS2812-style timing: the share of a bit the line is high for a 1 and for a 0. */
const LED_HIGH_ONE = 0.64;
const LED_HIGH_ZERO = 0.32;

/** 1-Wire: the reset pulse, the wait before the presence pulse and its length (s). */
export const ONE_WIRE_RESET = 480e-6;
const ONE_WIRE_PRESENCE_WAIT = 30e-6;
const ONE_WIRE_PRESENCE = 120e-6;
/** 1-Wire: a slot is the bit time plus a recovery gap; a 1 is a short low pulse. */
const oneWireSlot = (bt: number) => bt + bt / 6;
const oneWireOneLow = (bt: number) => bt / 10;

/** The marks (start, end) of an NEC message from its bytes (sent lowest bit first), or a repeat code. */
function necMarks(t0: number, bytes: readonly number[]): (readonly [number, number])[] {
  if (bytes.length === 0) {
    const t = t0 + NEC.leaderMark + NEC.repeatSpace;
    return [
      [t0, t0 + NEC.leaderMark],
      [t, t + NEC.bitMark],
    ];
  }
  const marks: (readonly [number, number])[] = [[t0, t0 + NEC.leaderMark]];
  let t = t0 + NEC.leaderMark + NEC.leaderSpace;
  for (const bit of bytes.flatMap(bitsLsbFirst)) {
    marks.push([t, t + NEC.bitMark]);
    t += NEC.bitMark + (bit ? NEC.oneSpace : NEC.zeroSpace);
  }
  marks.push([t, t + NEC.bitMark]);
  return marks;
}

// ---- waveforms ----------------------------------------------------------------------

/**
 * The idealised waveform a bus message makes on one of its Nets, or null if
 * the message isn't on that Net (or that line carries nothing drawn).
 */
export function busLevels(trace: BusTrace, net: string): Level[] | null {
  const role = Object.entries(trace.nets).find(([, n]) => n === net)?.[0];
  if (role === undefined) return null;
  const bt = trace.bitTime;
  const t0 = trace.time;
  const out: Level[] = [];
  const at = (time: number, high: boolean) => out.push({ time, volts: high ? trace.high : 0 });
  switch (trace.kind) {
    case 'led': {
      // Each bit is a high pulse, long for a 1 and short for a 0; then the line rests low.
      const bits = trace.bytes.flatMap(bitsMsbFirst);
      bits.forEach((bit, i) => {
        at(t0 + i * bt, true);
        at(t0 + (i + (bit ? LED_HIGH_ONE : LED_HIGH_ZERO)) * bt, false);
      });
      at(t0 + bits.length * bt, false);
      return out;
    }
    case 'spi':
      return spiLevels(trace, role, at) ? out : null;
    case 'uart':
      if (role !== 'tx') return null;
      // Idle HIGH; each byte is a LOW start bit, 8 data bits lowest first and a HIGH stop bit.
      at(t0 - bt, true);
      trace.bytes.forEach((b, i) => {
        const s = t0 + i * 10 * bt;
        at(s, false);
        bitsLsbFirst(b).forEach((bit, k) => at(s + (1 + k) * bt, bit === 1));
        at(s + 9 * bt, true);
      });
      // The last stop bit lasts a whole bit.
      at(t0 + trace.bytes.length * 10 * bt, true);
      return out;
    case 'i2c':
      return i2cLevels(trace, role, at) ? out : null;
    case 'nec': {
      // A receiver's OUT is LOW during a mark; a sender's Pin is HIGH.
      const mark = role === 'pin';
      at(t0 - NEC.bitMark, !mark);
      for (const [on, off] of necMarks(t0, trace.bytes)) {
        at(on, mark);
        at(off, !mark);
      }
      return out;
    }
    case 'onewire': {
      // Pulled up between slots; the reset pulse, the device's presence pulse, then bit slots.
      const slot = oneWireSlot(bt);
      at(t0 - slot, true);
      at(t0, false);
      at(t0 + ONE_WIRE_RESET, true);
      at(t0 + ONE_WIRE_RESET + ONE_WIRE_PRESENCE_WAIT, false);
      at(t0 + ONE_WIRE_RESET + ONE_WIRE_PRESENCE_WAIT + ONE_WIRE_PRESENCE, true);
      const d0 = t0 + 2 * ONE_WIRE_RESET;
      trace.bytes.flatMap(bitsLsbFirst).forEach((bit, i) => {
        const s = d0 + i * slot;
        at(s, false);
        at(s + (bit ? oneWireOneLow(bt) : bt), true);
      });
      return out;
    }
    // #270: RS-485, CAN and I2S.
    case 'rs485':
      return rs485Levels(trace, role);
    case 'can':
      return canLevels(trace, role);
    case 'i2s':
      return i2sLevels(trace, role);
  }
}

// ---- RS-485, CAN and I2S (#270, ADR-0100) ---------------------------------------------

/** RS-485: UART bits (start, 8 data LSB first, stop) on A, inverted on B; idle is a 1. */
function rs485Levels(trace: BusTrace, role: string): Level[] | null {
  if (role !== 'a' && role !== 'b') return null;
  const bt = trace.bitTime;
  const out: Level[] = [];
  const at = (time: number, one: boolean) =>
    out.push({ time, volts: one === (role === 'a') ? trace.high : 0 });
  at(trace.time - bt, true);
  trace.bytes.forEach((b, i) => {
    const t = trace.time + i * 10 * bt;
    at(t, false);
    for (let k = 0; k < 8; k++) at(t + (k + 1) * bt, ((b >> k) & 1) === 1);
    at(t + 9 * bt, true);
  });
  return out;
}

/** CAN levels (V): recessive 2.5 on both; dominant 3.5 on CANH and 1.5 on CANL. */
const CAN_RECESSIVE = 2.5;
const CAN_SWING = 1;

/** CAN: the frame's real bits, stuff bits included. */
function canLevels(trace: BusTrace, role: string): Level[] | null {
  if ((role !== 'canh' && role !== 'canl') || trace.can === undefined) return null;
  const frame = canFrame(trace.can.id, trace.bytes, {
    extended: trace.can.extended,
    remote: trace.can.remote,
  });
  const { bits } = canFrameBits(frame, trace.can.ack);
  const dominant = CAN_RECESSIVE + (role === 'canh' ? CAN_SWING : -CAN_SWING);
  const out: Level[] = [{ time: trace.time - trace.bitTime, volts: CAN_RECESSIVE }];
  bits.forEach((bit, i) =>
    out.push({ time: trace.time + i * trace.bitTime, volts: bit === 0 ? dominant : CAN_RECESSIVE }),
  );
  out.push({ time: trace.time + bits.length * trace.bitTime, volts: CAN_RECESSIVE });
  return out;
}

/** I2S: BCLK ticks every bit, WS is LOW for the left slot and HIGH for the right, data MSB first. */
function i2sLevels(trace: BusTrace, role: string): Level[] | null {
  const s = trace.i2s;
  if (s === undefined || (role !== 'bclk' && role !== 'ws' && role !== 'data')) return null;
  const bt = trace.bitTime;
  const frames = Math.ceil(s.samples.length / s.channels);
  const slots = frames * 2;
  const out: Level[] = [];
  const at = (time: number, high: boolean) => out.push({ time, volts: high ? trace.high : 0 });
  for (let slot = 0; slot < slots; slot++) {
    const t = trace.time + slot * s.bits * bt;
    if (role === 'ws') {
      at(t, slot % 2 === 1);
      continue;
    }
    const frame = Math.floor(slot / 2);
    const right = slot % 2 === 1;
    const index = s.channels === 2 ? frame * 2 + (right ? 1 : 0) : right ? -1 : frame;
    const value = index >= 0 ? (s.samples[index] ?? 0) : 0;
    for (let k = 0; k < s.bits; k++) {
      const tb = t + k * bt;
      if (role === 'bclk') {
        at(tb, false);
        at(tb + bt / 2, true);
      } else {
        // Two's complement, most significant bit first.
        const bit = Math.floor(value / 2 ** (s.bits - 1 - k)) & 1;
        at(tb, bit === 1);
      }
    }
  }
  at(trace.time + slots * s.bits * bt, false);
  return out;
}

/** SPI's lines; false for a line it doesn't draw. */
function spiLevels(
  trace: BusTrace,
  role: string,
  at: (time: number, high: boolean) => void,
): boolean {
  const bt = trace.bitTime;
  const t0 = trace.time;
  const bits = trace.bytes.flatMap(bitsMsbFirst);
  const end = t0 + bits.length * bt;
  const idleHigh = (trace.mode ?? 0) >= 2;
  switch (role) {
    case 'cs':
      // Low for the whole transaction, with half a bit either side.
      at(t0 - bt / 2, true);
      at(t0 - bt / 2, false);
      at(end + bt / 2, true);
      break;
    case 'sck':
      at(t0 - bt / 2, idleHigh);
      bits.forEach((_, i) => {
        at(t0 + i * bt + bt / 2, !idleHigh);
        at(t0 + (i + 1) * bt, idleHigh);
      });
      break;
    case 'mosi':
      at(t0 - bt / 2, false);
      bits.forEach((bit, i) => at(t0 + i * bt, bit === 1));
      at(end, false);
      break;
    default:
      return false;
  }
  return true;
}

/** I2C: the ACK bit after byte `i` (0 acknowledged, 1 not): each byte is 8 data bits and this. */
const i2cAckBit = (trace: BusTrace, i: number): number => {
  if (i === 0) return trace.nack ? 1 : 0;
  // A read's controller acknowledges every byte but the last.
  const read = (trace.bytes[0]! & 1) === 1;
  return read && i === trace.bytes.length - 1 ? 1 : 0;
};

/** I2C's SDA and SCL; false for any other role. */
function i2cLevels(
  trace: BusTrace,
  role: string,
  at: (time: number, high: boolean) => void,
): boolean {
  if (role !== 'sda' && role !== 'scl') return false;
  const bt = trace.bitTime;
  const half = bt / 2;
  const t0 = trace.time;
  const bits = trace.bytes.flatMap((b, i) => [...bitsMsbFirst(b), i2cAckBit(trace, i)]);
  const end = t0 + half + bits.length * bt;
  at(t0 - bt, true);
  if (role === 'sda') {
    // START: SDA falls while SCL is HIGH; each bit is set while SCL is LOW; STOP: SDA rises with SCL HIGH.
    at(t0, false);
    bits.forEach((bit, i) => at(t0 + half + i * bt, bit === 1));
    at(end, false);
    at(end + bt, true);
  } else {
    at(t0 + half, false);
    bits.forEach((_, i) => {
      at(t0 + half + i * bt + half, true);
      at(t0 + half + (i + 1) * bt, false);
    });
    at(end + half, true);
  }
  return true;
}

// ---- decoders -------------------------------------------------------------------------

/** Decoded messages, kept while their trace is (a trace never changes). */
const decodedCache = new WeakMap<BusTrace, readonly DecodedByte[]>();

/** The bytes a bus message carries, each placed in time over its bits. */
export function decodeTrace(trace: BusTrace): readonly DecodedByte[] {
  let decoded = decodedCache.get(trace);
  if (decoded === undefined) {
    decoded = decode(trace);
    decodedCache.set(trace, decoded);
  }
  return decoded;
}

function decode(trace: BusTrace): DecodedByte[] {
  const nets = dataNets(trace);
  const bt = trace.bitTime;
  const t0 = trace.time;
  const protocol = trace.kind;
  const byte = (
    role: DecodedRole,
    value: number | null,
    time: number,
    end: number,
    extra: Partial<Pick<DecodedByte, 'read' | 'ack'>> = {},
  ): DecodedByte => ({ protocol, role, value, time, end, nets, ...extra });
  switch (trace.kind) {
    case 'spi':
    case 'led':
      return trace.bytes.map((b, i) => byte('data', b, t0 + i * 8 * bt, t0 + (i + 1) * 8 * bt));
    case 'uart':
      return trace.bytes.map((b, i) => byte('data', b, t0 + i * 10 * bt, t0 + (i + 1) * 10 * bt));
    case 'i2c': {
      const start = t0 + bt / 2;
      return trace.bytes.map((b, i) => {
        const time = start + i * 9 * bt;
        const ack = i2cAckBit(trace, i) === 0;
        return i === 0
          ? byte('address', b >> 1, time, time + 9 * bt, { read: (b & 1) === 1, ack })
          : byte('data', b, time, time + 9 * bt, { ack });
      });
    }
    case 'nec': {
      const marks = necMarks(t0, trace.bytes);
      if (trace.bytes.length === 0) return [byte('repeat', null, t0, marks.at(-1)![1])];
      const [lo, hi] = trace.bytes;
      // Marks 1–32 start the bits; a byte ends where its eighth bit's space does.
      return trace.bytes.map((b, i) => {
        const role: DecodedRole =
          i === 0 || (i === 1 && hi !== (~lo! & 0xff))
            ? 'address'
            : i === 2
              ? 'command'
              : 'inverse';
        return byte(role, b, marks[1 + i * 8]![0], marks[1 + (i + 1) * 8]![0]);
      });
    }
    case 'onewire': {
      const slot = oneWireSlot(bt);
      const d0 = t0 + 2 * ONE_WIRE_RESET;
      return [
        byte('reset', null, t0, d0),
        ...trace.bytes.map((b, i) =>
          byte(i === 0 ? 'command' : 'data', b, d0 + i * 8 * slot, d0 + (i + 1) * 8 * slot),
        ),
      ];
    }
    // #270: RS-485 bytes, CAN fields (the identifier as the address), I2S samples.
    case 'rs485':
    case 'can':
    case 'i2s':
      return decodeBusTrace(trace).map((f) => {
        const role: DecodedRole =
          f.kind === 'byte' || f.kind === 'data' || f.kind === 'left' || f.kind === 'right'
            ? 'data'
            : f.kind === 'id' || f.kind === 'idExt'
              ? 'address'
              : 'field';
        return { ...byte(role, f.value, f.start, f.end), text: f.text };
      });
  }
}

/** Every byte decoded from the messages whose data is on `net`, in time order. */
export function decodedOn(traces: readonly BusTrace[], net: string): DecodedByte[] {
  return traces
    .filter((t) => dataNets(t).includes(net))
    .flatMap(decodeTrace)
    .sort((a, b) => a.time - b.time);
}

const spanCache = new WeakMap<BusTrace, { readonly start: number; readonly end: number }>();

/** When a message is on its lines, from its first edge to its last (s). */
export function traceSpan(trace: BusTrace): { readonly start: number; readonly end: number } {
  let span = spanCache.get(trace);
  if (span === undefined) {
    span = measureSpan(trace);
    spanCache.set(trace, span);
  }
  return span;
}

function measureSpan(trace: BusTrace): { readonly start: number; readonly end: number } {
  const levels = Object.values(trace.nets).flatMap((net) => busLevels(trace, net) ?? []);
  if (levels.length === 0) return { start: trace.time, end: trace.time };
  let start = Infinity;
  let end = -Infinity;
  for (const l of levels) {
    start = Math.min(start, l.time);
    end = Math.max(end, l.time);
  }
  return { start, end };
}
