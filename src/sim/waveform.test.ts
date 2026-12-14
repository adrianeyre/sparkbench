import { describe, expect, it } from 'vitest';
import type { Waveform } from '../model';
import { nextWaveformBreak, waveformMaxStep, waveformValue } from './waveform';

/** The function generator's waveforms (#63): values, edges and step limits. */
const square: Waveform = {
  shape: 'square',
  frequency: 50,
  amplitude: 2.5,
  offset: 2.5,
  duty: 0.075,
};

describe('waveforms', () => {
  it('a square wave starts high, falls after duty × period and rises at each period', () => {
    expect(waveformValue(square, 0)).toBe(5);
    expect(waveformValue(square, 0.001)).toBe(5);
    expect(waveformValue(square, 0.0016)).toBe(0);
    expect(waveformValue(square, 0.0199)).toBe(0);
    expect(waveformValue(square, 0.0201)).toBe(5);
  });

  it('at an edge, `left` is the value just before it and `right` just after', () => {
    const fall = 0.075 / 50;
    expect(waveformValue(square, fall, 'left')).toBe(5);
    expect(waveformValue(square, fall, 'right')).toBe(0);
    expect(waveformValue(square, 0.02, 'left')).toBe(0);
    expect(waveformValue(square, 0.02, 'right')).toBe(5);
  });

  it("a square wave's edges are the transient's landing points", () => {
    expect(nextWaveformBreak(square, 0)).toBeCloseTo(0.0015, 12);
    expect(nextWaveformBreak(square, 0.0015)).toBeCloseTo(0.02, 12);
    expect(nextWaveformBreak(square, 0.02)).toBeCloseTo(0.0215, 12);
    expect(waveformMaxStep(square)).toBe(Infinity);
  });

  it('sine and triangle swing between offset ± amplitude and limit the step to 1/50 period', () => {
    const sine: Waveform = { shape: 'sine', frequency: 10, amplitude: 1, offset: 2 };
    expect(waveformValue(sine, 0)).toBeCloseTo(2, 12);
    expect(waveformValue(sine, 0.025)).toBeCloseTo(3, 12);
    expect(waveformValue(sine, 0.075)).toBeCloseTo(1, 12);
    expect(nextWaveformBreak(sine, 0)).toBe(Infinity);
    expect(waveformMaxStep(sine)).toBeCloseTo(0.002, 12);

    const triangle: Waveform = { shape: 'triangle', frequency: 10, amplitude: 1, offset: 0 };
    expect(waveformValue(triangle, 0)).toBeCloseTo(-1, 12);
    expect(waveformValue(triangle, 0.025)).toBeCloseTo(0, 12);
    expect(waveformValue(triangle, 0.05)).toBeCloseTo(1, 12);
    expect(nextWaveformBreak(triangle, 0)).toBeCloseTo(0.05, 12);
  });
});
