import { describe, expect, it } from 'vitest';
import type { BusTrace } from '../../sim/bus';
import {
  busLevels,
  busTracePoints,
  chooseSweep,
  defaultScopeSettings,
  DIVISIONS_X,
  findTrigger,
  SampleBuffer,
  stepSetting,
  timeToX,
  TIME_PER_DIV,
  tracePoints,
  voltsToY,
  type ScopeSettings,
} from './scope';

/** #62: the oscilloscope's sample buffer, trigger and screen scaling. */

const size = { width: 500, height: 400 };

/** A 0–5 V, 1 kHz square wave sampled every 10 µs from t0, as the solver reports it. */
function squareWave(buffer: SampleBuffer, from: number, to: number, phase = 0) {
  const dt = 1e-5;
  for (let k = Math.round(from / dt); k * dt <= to + 1e-12; k += 1) {
    const t = k * dt;
    const p = ((t + phase) * 1000) % 1;
    buffer.push(t, p < 0.5 ? 5 : 0, NaN);
  }
}

const settings: ScopeSettings = {
  ...defaultScopeSettings,
  timePerDiv: 0.2e-3,
  trigger: { source: 'ch1', edge: 'rising', level: 2.5, mode: 'auto' },
};

describe('oscilloscope trigger (#62)', () => {
  it('a 1 kHz square wave triggered on its rising edge starts at the same phase every refresh', () => {
    const buffer = new SampleBuffer();
    const starts: number[] = [];
    const firstValues: number[][] = [];
    // Twenty screen refreshes, each adding about 1.7 ms of samples (an arbitrary, unaligned amount).
    let until = 0.004;
    squareWave(buffer, 0, until, 0.3e-3);
    let sweep = null;
    for (let refresh = 0; refresh < 20; refresh += 1) {
      squareWave(buffer, until + 1e-5, until + 1.7e-3, 0.3e-3);
      until += 1.7e-3;
      sweep = chooseSweep(buffer, settings, sweep);
      expect(sweep?.triggered).toBe(true);
      starts.push(sweep!.start);
      firstValues.push(
        tracePoints(buffer, 'ch1', sweep!, settings, size)
          .slice(0, 30)
          .map((p) => Math.round(p.y)),
      );
    }
    // Every sweep starts on a rising edge: the same point in the cycle.
    for (const start of starts) {
      const phase = ((((start + 0.3e-3) * 1000) % 1) + 1) % 1;
      expect(Math.min(phase, 1 - phase)).toBeLessThan(0.011);
    }
    // So the start of the trace looks identical on every refresh: a stable picture.
    for (const values of firstValues.slice(1)) expect(values).toEqual(firstValues[0]);
    // It starts low, then is high from the trigger on.
    expect(firstValues[0]!.slice(2, 10).every((y) => y === firstValues[0]![5])).toBe(true);
  });

  it('a falling edge triggers on the high-to-low crossing', () => {
    const buffer = new SampleBuffer();
    squareWave(buffer, 0, 0.01);
    const at = findTrigger(buffer.times, buffer.values.ch1, { edge: 'falling', level: 2.5 }, 0.002);
    expect(at).not.toBeNull();
    // Falling edges are at 0.5 ms + k ms; this one leaves 2 ms of samples after it.
    expect(((at! * 1000) % 1) - 0.5).toBeCloseTo(0, 2);
    expect(at! + 0.002).toBeLessThanOrEqual(0.01 + 1e-9);
  });

  it('normal mode holds the last sweep when nothing triggers; auto mode free-runs', () => {
    const buffer = new SampleBuffer();
    for (let k = 0; k <= 1000; k += 1) buffer.push(k * 1e-5, 1, NaN); // flat 1 V: never crosses 2.5 V
    const previous = { start: 0.001, triggered: true };
    expect(
      chooseSweep(
        buffer,
        { ...settings, trigger: { ...settings.trigger, mode: 'normal' } },
        previous,
      ),
    ).toBe(previous);
    const auto = chooseSweep(buffer, settings, previous);
    expect(auto).toEqual({ start: 0.01 - settings.timePerDiv * DIVISIONS_X, triggered: false });
  });

  it('the buffer keeps the newest samples within its capacity', () => {
    const buffer = new SampleBuffer(100);
    for (let k = 0; k < 1000; k += 1) buffer.push(k, k, -k);
    expect(buffer.length).toBeLessThanOrEqual(125);
    expect(buffer.times.at(-1)).toBe(999);
    expect(buffer.values.ch2.at(-1)).toBe(-999);
  });
});

describe('oscilloscope scaling (#62)', () => {
  it('time/div maps the sweep onto 10 divisions across the screen', () => {
    for (const timePerDiv of [1e-3, 5e-3, 0.1]) {
      expect(timeToX(2, 2, timePerDiv, size)).toBe(0);
      expect(timeToX(2 + timePerDiv, 2, timePerDiv, size)).toBeCloseTo(size.width / 10, 9);
      expect(timeToX(2 + 10 * timePerDiv, 2, timePerDiv, size)).toBeCloseTo(size.width, 9);
    }
  });

  it('volts/div maps 0 V to the centre and one division to an eighth of the height', () => {
    const ch = { enabled: true, voltsPerDiv: 2, offset: 0 };
    expect(voltsToY(0, ch, size)).toBe(200);
    expect(voltsToY(2, ch, size)).toBe(150);
    expect(voltsToY(-4, ch, size)).toBe(300);
    expect(voltsToY(8, ch, size)).toBe(0);
    // An offset moves the trace: +1 V of offset raises it by half a division at 2 V/div.
    expect(voltsToY(0, { ...ch, offset: 1 }, size)).toBe(175);
    expect(voltsToY(1, { ...ch, voltsPerDiv: 0.5 }, size)).toBe(100);
  });

  it('a trace has its samples at the scaled positions', () => {
    const buffer = new SampleBuffer();
    for (let k = 0; k <= 100; k += 1) buffer.push(k * 1e-4, k * 0.01, NaN); // a 0 → 1 V ramp over 10 ms
    const s: ScopeSettings = {
      ...defaultScopeSettings,
      timePerDiv: 1e-3,
      channels: {
        ...defaultScopeSettings.channels,
        ch1: { enabled: true, voltsPerDiv: 0.5, offset: 0 },
      },
    };
    const points = tracePoints(buffer, 'ch1', { start: 0, triggered: false }, s, size);
    expect(points).toHaveLength(101);
    expect(points[50]).toEqual({ x: 250, y: voltsToY(0.5, s.channels.ch1, size) });
    expect(points[100]!.x).toBeCloseTo(500, 9);
  });

  it('steps time/div through its 1-2-5 list', () => {
    expect(stepSetting(TIME_PER_DIV, 1e-3, 1)).toBe(2e-3);
    expect(stepSetting(TIME_PER_DIV, 1e-3, -1)).toBe(500e-6);
    expect(stepSetting(TIME_PER_DIV, 1, 1)).toBe(1);
  });
});

describe('bus messages as waveforms (#221)', () => {
  const spi: BusTrace = {
    kind: 'spi',
    time: 1e-3,
    bitTime: 1e-6,
    bytes: [0xa5],
    nets: { sck: 'n_sck', mosi: 'n_mosi', cs: 'n_cs' },
    high: 5,
    mode: 0,
  };

  it('MOSI shows the byte MSB first, one bit per clock', () => {
    const levels = busLevels(spi, 'n_mosi')!;
    // 0xA5 = 1010 0101: the level at each bit's start.
    const bits = levels.slice(1, 9).map((l) => (l.volts > 0 ? 1 : 0));
    expect(bits).toEqual([1, 0, 1, 0, 0, 1, 0, 1]);
    expect(levels[1]!.time).toBeCloseTo(1e-3, 12);
    expect(levels[2]!.time - levels[1]!.time).toBeCloseTo(1e-6, 12);
  });

  it('SCK idles low in mode 0 and gives eight rising edges; mode 3 idles high', () => {
    const rising = (levels: { volts: number }[]) =>
      levels.filter((l, i) => i > 0 && l.volts > 0 && levels[i - 1]!.volts === 0).length;
    const mode0 = busLevels(spi, 'n_sck')!;
    expect(mode0[0]!.volts).toBe(0);
    expect(rising(mode0)).toBe(8);
    expect(busLevels({ ...spi, mode: 3 }, 'n_sck')![0]!.volts).toBe(5);
  });

  it('CS is low for the whole transaction', () => {
    const cs = busLevels(spi, 'n_cs')!;
    expect(cs.map((l) => l.volts)).toEqual([5, 0, 5]);
    expect(cs[2]!.time).toBeGreaterThan(1e-3 + 8e-6);
  });

  it('an LED line sends long pulses for ones and short for zeros', () => {
    const led: BusTrace = {
      kind: 'led',
      time: 0,
      bitTime: 1.25e-6,
      bytes: [0x80],
      nets: { din: 'd' },
      high: 3.3,
    };
    const levels = busLevels(led, 'd')!;
    const width = (bit: number) => levels[2 * bit + 1]!.time - levels[2 * bit]!.time;
    expect(width(0)).toBeCloseTo(0.8e-6, 9);
    expect(width(1)).toBeCloseTo(0.4e-6, 9);
  });

  it('a Net the message is not on has no waveform; outside the sweep the samples are drawn', () => {
    expect(busLevels(spi, 'elsewhere')).toBeNull();
    const settings: ScopeSettings = { ...defaultScopeSettings, timePerDiv: 1e-6 };
    expect(
      busTracePoints([spi], 'n_mosi', 'ch1', { start: 0.5, triggered: false }, settings, size),
    ).toBeNull();
    const points = busTracePoints(
      [spi],
      'n_mosi',
      'ch1',
      { start: 1e-3 - 1e-6, triggered: false },
      settings,
      size,
    )!;
    expect(points.length).toBeGreaterThan(10);
    expect(Math.min(...points.map((p) => p.y))).toBeLessThan(
      voltsToY(0, settings.channels.ch1, size),
    );
  });
});

describe('RS-485, CAN and I2S idealised waveforms (#270)', () => {
  it('RS-485: A carries the UART bits (idle high) and B their opposite', () => {
    const trace: BusTrace = {
      kind: 'rs485',
      time: 0,
      bitTime: 1,
      bytes: [0x01],
      nets: { a: 'nA', b: 'nB' },
      high: 3.5,
    };
    const a = busLevels(trace, 'nA')!;
    const b = busLevels(trace, 'nB')!;
    // Idle, start bit (0), then bit 0 of 0x01 is a 1.
    expect(a.slice(0, 3).map((l) => l.volts)).toEqual([3.5, 0, 3.5]);
    expect(b.slice(0, 3).map((l) => l.volts)).toEqual([0, 3.5, 0]);
    expect(a.at(-1)).toEqual({ time: 9, volts: 3.5 });
  });

  it('CAN: CANH goes up and CANL down on dominant bits, from 2.5 V recessive', () => {
    const trace: BusTrace = {
      kind: 'can',
      time: 0,
      bitTime: 1,
      bytes: [],
      nets: { canh: 'H', canl: 'L' },
      high: 1,
      can: { id: 0x7ff, extended: false, remote: false, ack: true },
    };
    const h = busLevels(trace, 'H')!;
    const l = busLevels(trace, 'L')!;
    // SOF is dominant.
    expect(h[1]).toEqual({ time: 0, volts: 3.5 });
    expect(l[1]).toEqual({ time: 0, volts: 1.5 });
    expect(new Set(h.map((x) => x.volts))).toEqual(new Set([2.5, 3.5]));
  });

  it('I2S: WS is low for the left slot and high for the right, data MSB first', () => {
    const trace: BusTrace = {
      kind: 'i2s',
      time: 0,
      bitTime: 1,
      bytes: [],
      nets: { bclk: 'C', ws: 'W', data: 'D' },
      high: 3.3,
      i2s: { bits: 8, channels: 2, samples: [-128, 1] },
    };
    expect(busLevels(trace, 'W')!.map((x) => [x.time, x.volts])).toEqual([
      [0, 0],
      [8, 3.3],
      [16, 0],
    ]);
    const data = busLevels(trace, 'D')!;
    // -128 is 0b10000000; 1 is 0b00000001.
    expect(data.slice(0, 8).map((x) => x.volts > 0)).toEqual([
      true,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
    ]);
    expect(data.slice(8, 16).map((x) => x.volts > 0)).toEqual([
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      true,
    ]);
    expect(busLevels(trace, 'C')!.length).toBe(2 * 16 + 1);
  });
});
