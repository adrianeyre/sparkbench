import type { BusTrace } from '../../sim/bus';
import { canFrame, canFrameBits } from '../../model/can-frame';

/**
 * Logic analyser decoders for RS-485, CAN and I2S (#270, #249): pure
 * functions from one bus message (a `BusTrace`) to labelled fields, each with
 * the simulated times it spans, as the analyser draws them over the lines.
 *
 * `kind` says what a field is (the analyser may name it in the reader's
 * language); `text` is its value as an analyser shows it, the same in every
 * language: hex bytes, an identifier, a sample. Each decoder returns an empty
 * list for a trace of another bus.
 */

export interface DecodedField {
  /** Simulated time (s) the field starts and ends. */
  readonly start: number;
  readonly end: number;
  readonly kind: string;
  readonly value: number;
  readonly text: string;
}

const hex = (v: number, digits = 2) => `0x${v.toString(16).toUpperCase().padStart(digits, '0')}`;
/** A byte as hex, with its character when printable. */
const byteText = (b: number) =>
  b >= 0x20 && b < 0x7f ? `${hex(b)} '${String.fromCharCode(b)}'` : hex(b);

/**
 * RS-485: UART bytes on the A/B pair, 8N1: a start bit, 8 data bits, a stop
 * bit. One `byte` field a byte, from its start bit to its stop bit.
 */
export function decodeRs485(trace: BusTrace): DecodedField[] {
  if (trace.kind !== 'rs485') return [];
  const bt = trace.bitTime;
  return trace.bytes.map((b, i) => ({
    start: trace.time + i * 10 * bt,
    end: trace.time + (i + 1) * 10 * bt,
    kind: 'byte',
    value: b,
    text: byteText(b),
  }));
}

/**
 * CAN: one frame's fields in bus order (SOF, ID, RTR or SRR/IDE and the
 * extended ID, DLC, each data byte, CRC, ACK, EOF), with stuff bits counted
 * in their times. The ACK field reads `ACK` or `NAK`.
 */
export function decodeCan(trace: BusTrace): DecodedField[] {
  if (trace.kind !== 'can' || trace.can === undefined) return [];
  const header = trace.can;
  const frame = canFrame(header.id, trace.bytes, {
    extended: header.extended,
    remote: header.remote,
  });
  const { fields } = canFrameBits(frame, header.ack);
  const bt = trace.bitTime;
  const fullId = header.extended ? hex(header.id, 8) : hex(header.id, 3);
  const text = (kind: string, value: number): string => {
    switch (kind) {
      case 'sof':
        return 'SOF';
      case 'id':
        return header.extended ? hex(value, 3) : fullId;
      case 'idExt':
        return fullId;
      case 'rtr':
        return value === 1 ? 'RTR' : 'data';
      case 'srr':
        return 'SRR';
      case 'ide':
        return value === 1 ? 'IDE ext' : 'IDE std';
      case 'reserved':
        return 'r';
      case 'dlc':
        return `DLC ${value}`;
      case 'data':
        return hex(value);
      case 'crc':
        return hex(value, 4);
      case 'ack':
        return value === 0 ? 'ACK' : 'NAK';
      case 'eof':
        return 'EOF';
      default:
        return '';
    }
  };
  return fields
    .filter((f) => f.kind !== 'crcDelimiter' && f.kind !== 'ackDelimiter')
    .map((f) => ({
      start: trace.time + f.start * bt,
      end: trace.time + f.end * bt,
      kind: f.kind,
      value: f.value,
      text: text(f.kind, f.value),
    }));
}

/**
 * I2S: one field a sample, `left` or `right` by its slot (a mono message's
 * samples are in the left slot), each one slot (`bits` bit clocks) long.
 */
export function decodeI2s(trace: BusTrace): DecodedField[] {
  if (trace.kind !== 'i2s' || trace.i2s === undefined) return [];
  const { bits, channels, samples } = trace.i2s;
  const slot = bits * trace.bitTime;
  const out: DecodedField[] = [];
  samples.forEach((value, i) => {
    const frame = Math.floor(i / channels);
    const right = channels === 2 && i % 2 === 1;
    const start = trace.time + (frame * 2 + (right ? 1 : 0)) * slot;
    out.push({
      start,
      end: start + slot,
      kind: right ? 'right' : 'left',
      value,
      text: String(value),
    });
  });
  return out;
}

/** The decoder for a trace's bus, or an empty list for a bus without one here. */
export function decodeBusTrace(trace: BusTrace): DecodedField[] {
  switch (trace.kind) {
    case 'rs485':
      return decodeRs485(trace);
    case 'can':
      return decodeCan(trace);
    case 'i2s':
      return decodeI2s(trace);
    default:
      return [];
  }
}
