import { describe, expect, it } from 'vitest';

import { ciede2000, hexToRgb, simulate } from './colour';

describe('colour science helpers', () => {
  // Reference pairs from Sharma, Wu & Dalal (2005), "The CIEDE2000 colour-difference formula".
  it.each([
    [[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425],
    [[50, -1.3802, -84.2814], [50, 0, -82.7485], 1.0],
    [[50, 2.5, 0], [56, -27, -3], 31.903],
    [[60.2574, -34.0099, 36.2677], [60.4626, -34.1751, 39.4387], 1.2644],
    [[2.0776, 0.0795, -1.135], [0.9033, -0.0636, -0.5514], 0.9082],
  ] as const)('CIEDE2000 %j vs %j ≈ %d', (a, b, expected) => {
    expect(ciede2000(a, b)).toBeCloseTo(expected, 3);
  });

  it('leaves greys unchanged under every deficiency', () => {
    for (const d of ['deuteranopia', 'protanopia', 'tritanopia'] as const) {
      const [r, g, b] = simulate(hexToRgb('#808080'), d);
      expect(r).toBeCloseTo(g, 1);
      expect(g).toBeCloseTo(b, 1);
    }
  });

  it('makes red and green much harder to tell apart with deuteranopia', () => {
    const red = simulate(hexToRgb('#ff0000'), 'deuteranopia');
    const green = simulate(hexToRgb('#00ff00'), 'deuteranopia');
    expect(Math.abs(red[0] - green[0])).toBeLessThan(0.5);
  });
});
