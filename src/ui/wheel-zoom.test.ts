import { describe, expect, it } from 'vitest';
import { anchoredScroll, wheelPixels, wheelZoom } from './wheel-zoom';

const range = { min: 0.5, max: 4 };

describe('wheel zoom (Schematic and PCB views)', () => {
  it('zooms in when the wheel turns up and out when it turns down', () => {
    expect(wheelZoom(1, -100, range)).toBeGreaterThan(1);
    expect(wheelZoom(1, 100, range)).toBeLessThan(1);
  });

  it('comes back to where it started after the same movement up and down', () => {
    expect(wheelZoom(wheelZoom(1.5, -120, range), 120, range)).toBeCloseTo(1.5);
  });

  it('stays within its range', () => {
    expect(wheelZoom(3.9, -10_000, range)).toBe(4);
    expect(wheelZoom(0.6, 10_000, range)).toBe(0.5);
  });

  it('turns line and page wheel movements into pixels', () => {
    expect(wheelPixels(3, 0)).toBe(3);
    expect(wheelPixels(3, 1)).toBe(48);
    expect(wheelPixels(1, 2, 600)).toBe(600);
  });

  it('keeps the point under the pointer still while zooming', () => {
    // 100 px into the box, scrolled by 50: content point 150 at zoom 1 → 300 at zoom 2.
    expect(anchoredScroll(50, 100, 1, 2)).toBe(200);
    // Never scrolls before the start.
    expect(anchoredScroll(0, 10, 2, 1)).toBe(0);
  });
});
