import { describe, expect, it } from 'vitest';
import { LED_MIN_CURRENT, LED_RATED_CURRENT, ledBrightness } from './led-brightness';

const mA = (value: number) => value / 1000;

describe('LED brightness mapping (#40)', () => {
  it('0 mA is off and 20 mA is full brightness', () => {
    expect(ledBrightness(0)).toBe(0);
    expect(ledBrightness(mA(20))).toBe(1);
    expect(LED_RATED_CURRENT).toBe(mA(20));
  });

  it('is off at and below 0.1 mA', () => {
    expect(LED_MIN_CURRENT).toBe(mA(0.1));
    expect(ledBrightness(mA(0.1))).toBe(0);
    expect(ledBrightness(mA(0.05))).toBe(0);
  });

  it('increases monotonically through 0.1, 1, 5, 10 and 20 mA', () => {
    const points = [0, 0.1, 1, 5, 10, 20].map((value) => ledBrightness(mA(value)));
    for (let i = 1; i < points.length; i++) {
      // 0 and 0.1 mA are both off; strictly increasing from there.
      if (i === 1) expect(points[i]).toBe(points[i - 1]);
      else expect(points[i]!).toBeGreaterThan(points[i - 1]!);
    }
    for (const b of points) {
      expect(b).toBeGreaterThanOrEqual(0);
      expect(b).toBeLessThanOrEqual(1);
    }
    // A perceptual (square-root) curve: 5 mA is already about half brightness.
    expect(ledBrightness(mA(5))).toBeCloseTo(0.4962, 3);
  });

  it('is capped above the rating and ignores reverse current and NaN', () => {
    expect(ledBrightness(mA(80))).toBe(1);
    expect(ledBrightness(-mA(10))).toBe(0);
    expect(ledBrightness(Number.NaN)).toBe(0);
  });

  it('is pure: the same current always gives the same brightness', () => {
    expect(ledBrightness(mA(7))).toBe(ledBrightness(mA(7)));
  });
});
