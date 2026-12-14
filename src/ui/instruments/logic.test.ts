import { describe, expect, it } from 'vitest';
import { LOGIC_CHANNELS, type LogicChannel } from '../../model/circuit';
import type { BusTrace } from '../../sim/bus';
import {
  captureRange,
  channelSteps,
  csvField,
  decodedBytes,
  decodedCsv,
  followView,
  hex,
  levelsCsv,
  LogicCapture,
  panView,
  printable,
  stepSpan,
  viewAll,
  zoomView,
  type LogicStep,
} from './logic';

const volts = (d0: number, d1 = NaN) =>
  Object.fromEntries(
    LOGIC_CHANNELS.map((c) => [c, c === 'd0' ? d0 : c === 'd1' ? d1 : NaN]),
  ) as Record<LogicChannel, number>;

/** A 1 kHz square wave between 0 and 5 V on D0, sampled every 50 µs for 3 ms. */
function squareCapture(): LogicCapture {
  const capture = new LogicCapture();
  for (let i = 0; i <= 60; i += 1) {
    const t = i * 50e-6;
    capture.push(t, volts(t % 1e-3 < 0.5e-3 ? 5 : 0, 1.2));
  }
  return capture;
}

const uart: BusTrace = {
  kind: 'uart',
  time: 1e-3,
  bitTime: 10e-6,
  bytes: [0x41],
  nets: { tx: 'n-tx' },
  high: 5,
};

describe('logic levels (#249)', () => {
  it('reads samples against the threshold and keeps only the changes', () => {
    const steps = channelSteps(squareCapture(), 'd0', 'n0', [], 1.4, 0, 2.9e-3);
    expect(steps.map((s) => s.level)).toEqual([1, 0, 1, 0, 1, 0]);
    expect(steps[1]!.time).toBeCloseTo(0.5e-3, 9);
    // 1.2 V reads LOW at a 1.4 V threshold and HIGH at 0.9 V; no probe is unknown.
    expect(channelSteps(squareCapture(), 'd1', 'n1', [], 1.4, 0, 3e-3)).toEqual([
      { time: 0, level: 0 },
    ]);
    expect(channelSteps(squareCapture(), 'd1', 'n1', [], 0.9, 0, 3e-3)[0]!.level).toBe(1);
    expect(channelSteps(squareCapture(), 'd2', null, [], 1.4, 0, 3e-3)[0]!.level).toBeNull();
  });

  it('starts the view with the level at its left edge', () => {
    const steps = channelSteps(squareCapture(), 'd0', 'n0', [], 1.4, 0.7e-3, 1.2e-3);
    expect(steps[0]).toEqual({ time: 0.7e-3, level: 0 });
    expect(steps.map((s) => s.level)).toEqual([0, 1]);
  });

  it('draws a bus message’s own bits over the samples while it is on the line', () => {
    const capture = new LogicCapture();
    for (let i = 0; i <= 40; i += 1) capture.push(i * 50e-6, volts(5));
    const steps = channelSteps(capture, 'd0', 'n-tx', [uart], 1.4, 0, 2e-3);
    // Idle HIGH, the start bit LOW, then 0x41 = 0b0100_0001 lowest bit first: 1, 0×5, 1, 0, stop.
    const changes = steps.map((s) => s.level);
    expect(changes).toEqual([1, 0, 1, 0, 1, 0, 1]);
    expect(steps[1]!.time).toBeCloseTo(1e-3, 9);
    // After the message, the samples carry on (HIGH).
    expect(steps.at(-1)!.level).toBe(1);
  });

  it('the capture covers its samples and its bus messages', () => {
    const capture = new LogicCapture();
    expect(captureRange(capture, [])).toBeNull();
    capture.push(0.5e-3, volts(0));
    const range = captureRange(capture, [uart])!;
    expect(range.start).toBeCloseTo(0.5e-3, 9);
    expect(range.end).toBeCloseTo(1e-3 + 100e-6, 9);
  });

  it('keeps at most its capacity of samples', () => {
    const capture = new LogicCapture(100);
    for (let i = 0; i < 200; i += 1) capture.push(i, volts(0));
    expect(capture.length).toBeLessThanOrEqual(125);
    expect(capture.times.at(-1)).toBe(199);
    expect(capture.values.d0).toHaveLength(capture.length);
  });
});

describe('zoom, pan and follow (#249)', () => {
  it('steps the screen width through 1-2-5', () => {
    expect(stepSpan(10e-3, -1)).toBe(5e-3);
    expect(stepSpan(10e-3, 1)).toBe(20e-3);
    expect(stepSpan(3e-3, 1)).toBe(5e-3);
    expect(stepSpan(10, 1)).toBe(10);
    expect(stepSpan(10e-6, -1)).toBe(10e-6);
  });

  it('zooming in keeps the centre (or a chosen time) where it is', () => {
    const view = { start: 0, span: 10e-3 };
    const zoomed = zoomView(view, 1);
    expect(zoomed.span).toBe(5e-3);
    expect(zoomed.start + zoomed.span / 2).toBeCloseTo(5e-3, 12);
    const about = zoomView(view, 1, 2e-3);
    expect((2e-3 - about.start) / about.span).toBeCloseTo(0.2, 9);
    expect(zoomView(zoomed, -1).span).toBe(10e-3);
  });

  it('pans by a share of the view, shows all and follows the latest', () => {
    expect(panView({ start: 1, span: 2 }, -0.5)).toEqual({ start: 0, span: 2 });
    expect(viewAll({ start: 0.25, end: 1.1 })).toEqual({ start: 0.25, span: 1 });
    expect(followView({ end: 3 }, 1)).toEqual({ start: 2, span: 1 });
  });
});

describe('decoded bytes and CSV export (#249)', () => {
  it('lists the bytes decoded on each probed channel', () => {
    const nets = Object.fromEntries(LOGIC_CHANNELS.map((c) => [c, null])) as Record<
      LogicChannel,
      string | null
    >;
    expect(decodedBytes({ ...nets, d3: 'n-tx' }, [uart])).toMatchObject([
      { channel: 'd3', protocol: 'uart', value: 0x41 },
    ]);
    expect(decodedBytes({ ...nets, d3: 'elsewhere' }, [uart])).toEqual([]);
  });

  it('formats bytes as hex and printable characters', () => {
    expect(hex(0x0a)).toBe('0x0A');
    expect(printable(0x41)).toBe('A');
    expect(printable(0x0a)).toBeNull();
    expect(csvField('a,b')).toBe('"a,b"');
    expect(csvField('say "hi"')).toBe('"say ""hi"""');
  });

  it('exports a row at every change with each channel’s level', () => {
    const steps = Object.fromEntries(LOGIC_CHANNELS.map((c) => [c, null])) as Record<
      LogicChannel,
      LogicStep[] | null
    >;
    steps.d0 = [
      { time: 0, level: 1 },
      { time: 0.002, level: 0 },
    ];
    steps.d1 = [
      { time: 0, level: null },
      { time: 0.001, level: 1 },
    ];
    const csv = levelsCsv(steps, { time: 'Time (s)', channel: (c) => c.toUpperCase() });
    expect(csv.split('\r\n')).toEqual([
      'Time (s),D0,D1,D2,D3,D4,D5,D6,D7',
      '0.00000000,1,,,,,,,',
      '0.00100000000,1,1,,,,,,',
      '0.00200000000,0,1,,,,,,',
      '',
    ]);
  });

  it('exports decoded bytes with their channel, bus, kind and value', () => {
    const nets = Object.fromEntries(LOGIC_CHANNELS.map((c) => [c, null])) as Record<
      LogicChannel,
      string | null
    >;
    const csv = decodedCsv(decodedBytes({ ...nets, d0: 'n-tx' }, [uart]), {
      columns: ['Time', 'End', 'Channel', 'Bus', 'Kind', 'Value', 'Decimal', 'Character'],
      channel: (c) => c.toUpperCase(),
      protocol: (d) => d.protocol.toUpperCase(),
      role: (d) => d.role,
    });
    expect(csv.split('\r\n')[1]).toBe('0.00100000000,0.00110000000,D0,UART,data,0x41,65,A');
  });
});
