/**
 * CAN frames as bits (#270, ADR-0100): a frame's fields, CRC-15 and stuff
 * bits. Pure, and outside `src/sim`, so the logic analyser's decoders (which
 * the page loads without the solver) share it with the CAN bus in
 * `src/sim/can.ts`.
 */

/** A CAN frame. */
export interface CanFrame {
  /** 11 bits, or 29 when extended. */
  readonly id: number;
  readonly extended: boolean;
  /** A remote request: no data, but a length code. */
  readonly remote: boolean;
  /** Up to 8 bytes. */
  readonly data: readonly number[];
  /** A remote request's length code (a data frame's is its data's length). */
  readonly dlc?: number;
}

/** A frame from its parts, the data cut to 8 bytes and the ID to its width. */
export function canFrame(
  id: number,
  data: readonly number[] = [],
  options: { extended?: boolean; remote?: boolean; dlc?: number } = {},
): CanFrame {
  const extended = options.extended ?? id > 0x7ff;
  const remote = options.remote ?? false;
  return {
    id: (id >>> 0) & (extended ? 0x1fffffff : 0x7ff),
    extended,
    remote,
    data: remote ? [] : data.slice(0, 8).map((b) => b & 0xff),
    ...(remote && { dlc: Math.min(8, Math.max(0, options.dlc ?? 0)) }),
  };
}

/** A field of a frame's bits, for the logic analyser's decoder. */
export interface CanField {
  readonly kind:
    | 'sof'
    | 'id'
    | 'srr'
    | 'ide'
    | 'idExt'
    | 'rtr'
    | 'reserved'
    | 'dlc'
    | 'data'
    | 'crc'
    | 'crcDelimiter'
    | 'ack'
    | 'ackDelimiter'
    | 'eof';
  /** The first bit and the bit after the last, in the stuffed bit stream. */
  readonly start: number;
  readonly end: number;
  readonly value: number;
}

/** CRC-15 of CAN (polynomial 0x4599) over unstuffed bits. */
export function canCrc15(bits: readonly number[]): number {
  let crc = 0;
  for (const bit of bits) {
    const next = (bit ^ (crc >> 14)) & 1;
    crc = (crc << 1) & 0x7fff;
    if (next) crc ^= 0x4599;
  }
  return crc;
}

const bitsOf = (value: number, width: number): number[] =>
  Array.from({ length: width }, (_, i) => Math.floor(value / 2 ** (width - 1 - i)) & 1);

/**
 * A frame's bits on the bus, 0 dominant and 1 recessive, from start of frame
 * to the end of frame, with stuff bits (after five equal bits, one of the
 * other) from SOF to the CRC, and the fields' places in that stream.
 */
export function canFrameBits(
  frame: CanFrame,
  ack = true,
): { readonly bits: number[]; readonly fields: CanField[]; readonly crc: number } {
  const dlc = frame.remote ? (frame.dlc ?? 0) : frame.data.length;
  const raw: { kind: CanField['kind']; bits: number[]; value: number }[] = [
    { kind: 'sof', bits: [0], value: 0 },
  ];
  if (frame.extended) {
    const base = Math.floor(frame.id / 2 ** 18) & 0x7ff;
    const ext = frame.id & 0x3ffff;
    raw.push(
      { kind: 'id', bits: bitsOf(base, 11), value: base },
      { kind: 'srr', bits: [1], value: 1 },
      { kind: 'ide', bits: [1], value: 1 },
      { kind: 'idExt', bits: bitsOf(ext, 18), value: ext },
      { kind: 'rtr', bits: [frame.remote ? 1 : 0], value: frame.remote ? 1 : 0 },
      { kind: 'reserved', bits: [0, 0], value: 0 },
    );
  } else {
    raw.push(
      { kind: 'id', bits: bitsOf(frame.id, 11), value: frame.id },
      { kind: 'rtr', bits: [frame.remote ? 1 : 0], value: frame.remote ? 1 : 0 },
      { kind: 'ide', bits: [0], value: 0 },
      { kind: 'reserved', bits: [0], value: 0 },
    );
  }
  raw.push({ kind: 'dlc', bits: bitsOf(dlc, 4), value: dlc });
  for (const b of frame.data) raw.push({ kind: 'data', bits: bitsOf(b, 8), value: b });
  const crc = canCrc15(raw.flatMap((r) => r.bits));
  raw.push({ kind: 'crc', bits: bitsOf(crc, 15), value: crc });

  const bits: number[] = [];
  const fields: CanField[] = [];
  let run = 0;
  let last = -1;
  for (const r of raw) {
    const start = bits.length;
    for (const bit of r.bits) {
      bits.push(bit);
      run = bit === last ? run + 1 : 1;
      last = bit;
      if (run === 5) {
        const stuff = 1 - bit;
        bits.push(stuff);
        last = stuff;
        run = 1;
      }
    }
    fields.push({ kind: r.kind, start, end: bits.length, value: r.value });
  }
  const tail: [CanField['kind'], number[]][] = [
    ['crcDelimiter', [1]],
    ['ack', [ack ? 0 : 1]],
    ['ackDelimiter', [1]],
    ['eof', [1, 1, 1, 1, 1, 1, 1]],
  ];
  for (const [kind, b] of tail) {
    const start = bits.length;
    bits.push(...b);
    fields.push({ kind, start, end: bits.length, value: b[0]! });
  }
  return { bits, fields, crc };
}

/** Bits between frames: the interframe space. */
export const CAN_IFS_BITS = 3;

/** How long a frame holds the bus (s), interframe space included. */
export function canFrameTime(frame: CanFrame, bitrate: number): number {
  return (canFrameBits(frame).bits.length + CAN_IFS_BITS) / bitrate;
}
