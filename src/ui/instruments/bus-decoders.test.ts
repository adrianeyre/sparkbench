import { describe, expect, it } from 'vitest';
import type { BusTrace } from '../../sim/bus';
import { decodeBusTrace, decodeCan, decodeI2s, decodeRs485 } from './bus-decoders';
import { canFrame, canFrameBits } from '../../model/can-frame';

/** The logic analyser's RS-485, CAN and I2S decoders (#270, #249). */
describe('bus decoders (#270)', () => {
  it('RS-485: one field a byte, ten bit-times each, with its character', () => {
    const trace: BusTrace = {
      kind: 'rs485',
      time: 1,
      bitTime: 1e-4,
      bytes: [0x48, 0x0a],
      nets: { a: 'A', b: 'B' },
      high: 3.5,
    };
    const fields = decodeRs485(trace);
    expect(fields.map((f) => [f.kind, f.value, f.text])).toEqual([
      ['byte', 0x48, "0x48 'H'"],
      ['byte', 0x0a, '0x0A'],
    ]);
    expect(fields[1]!.start).toBeCloseTo(1.001);
    expect(fields[1]!.end).toBeCloseTo(1.002);
  });

  it('CAN: a standard frame field by field, with the ACK', () => {
    const trace: BusTrace = {
      kind: 'can',
      time: 0,
      bitTime: 2e-6,
      bytes: [0xde, 0xad],
      nets: { canh: 'H', canl: 'L' },
      high: 1,
      can: { id: 0x123, extended: false, remote: false, ack: true },
    };
    const fields = decodeCan(trace);
    expect(fields.map((f) => f.kind)).toEqual([
      'sof',
      'id',
      'rtr',
      'ide',
      'reserved',
      'dlc',
      'data',
      'data',
      'crc',
      'ack',
      'eof',
    ]);
    expect(fields.find((f) => f.kind === 'id')!.text).toBe('0x123');
    expect(fields.find((f) => f.kind === 'dlc')!.text).toBe('DLC 2');
    expect(fields.filter((f) => f.kind === 'data').map((f) => f.text)).toEqual(['0xDE', '0xAD']);
    expect(fields.find((f) => f.kind === 'ack')!.text).toBe('ACK');
    // The CRC is the frame's own.
    const { crc } = canFrameBits(canFrame(0x123, [0xde, 0xad]));
    expect(fields.find((f) => f.kind === 'crc')!.value).toBe(crc);
    // Fields follow one another without gaps (stuff bits sit inside them).
    for (let i = 1; i < fields.length; i++)
      expect(fields[i]!.start).toBeGreaterThanOrEqual(fields[i - 1]!.end - 1e-12);
  });

  it('CAN: an extended frame shows its 29-bit ID, and a missing ACK reads NAK', () => {
    const trace: BusTrace = {
      kind: 'can',
      time: 0,
      bitTime: 1e-6,
      bytes: [],
      nets: {},
      high: 1,
      can: { id: 0x18daf110, extended: true, remote: true, ack: false },
    };
    const fields = decodeCan(trace);
    expect(fields.find((f) => f.kind === 'idExt')!.text).toBe('0x18DAF110');
    expect(fields.find((f) => f.kind === 'rtr')!.text).toBe('RTR');
    expect(fields.find((f) => f.kind === 'ack')!.text).toBe('NAK');
  });

  it('I2S: one field a sample, left and right slots in turn', () => {
    const trace: BusTrace = {
      kind: 'i2s',
      time: 0,
      bitTime: 1 / (8000 * 32),
      bytes: [],
      nets: {},
      high: 3.3,
      i2s: { bits: 16, channels: 2, samples: [100, -100, 200, -200] },
    };
    const fields = decodeI2s(trace);
    expect(fields.map((f) => [f.kind, f.value])).toEqual([
      ['left', 100],
      ['right', -100],
      ['left', 200],
      ['right', -200],
    ]);
    expect(fields[1]!.start).toBeCloseTo(16 / (8000 * 32));
    expect(fields[2]!.start).toBeCloseTo(1 / 8000);
  });

  it('decodes by bus, and nothing for a bus it has no decoder for', () => {
    const spi: BusTrace = { kind: 'spi', time: 0, bitTime: 1, bytes: [1], nets: {}, high: 5 };
    expect(decodeBusTrace(spi)).toEqual([]);
    expect(decodeCan(spi)).toEqual([]);
    expect(decodeI2s(spi)).toEqual([]);
    expect(decodeRs485(spi)).toEqual([]);
  });
});
