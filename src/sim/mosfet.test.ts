import { describe, expect, it } from 'vitest';
import { mosfetOperatingPoint } from './mna';

// #163: the Level 1 MOSFET's regions, and its derivatives (Newton needs them right).
describe('mosfetOperatingPoint', () => {
  const fet = { thresholdVoltage: 2, transconductance: 0.1, channelLengthModulation: 0.02 };

  it('conducts nothing at or below the threshold', () => {
    expect(mosfetOperatingPoint(fet, 1.9, 5).id).toBe(0);
    expect(mosfetOperatingPoint(fet, 2, 5).id).toBe(0);
  });

  it('follows the square law when saturated and the linear law in the triode region', () => {
    // Saturated: KP/2·(vgs − Vt)²·(1 + λ·vds)
    expect(mosfetOperatingPoint(fet, 4, 5).id).toBeCloseTo(0.05 * 4 * 1.1, 12);
    // Linear: KP·((vgs − Vt)·vds − vds²/2)·(1 + λ·vds)
    expect(mosfetOperatingPoint(fet, 4, 1).id).toBeCloseTo(0.1 * (2 - 0.5) * 1.02, 12);
  });

  it('is symmetric: with vds < 0, drain and source swap roles', () => {
    const forward = mosfetOperatingPoint(fet, 5, 1);
    const reverse = mosfetOperatingPoint(fet, 4, -1);
    expect(reverse.id).toBeCloseTo(-forward.id, 12);
  });

  it.each([
    [4, 5],
    [4, 1],
    [4, -1],
    [2.5, 0.3],
  ])('has derivatives that match finite differences at vgs = %f, vds = %f', (vgs, vds) => {
    const h = 1e-6;
    const op = mosfetOperatingPoint(fet, vgs, vds);
    const gm =
      (mosfetOperatingPoint(fet, vgs + h, vds).id - mosfetOperatingPoint(fet, vgs - h, vds).id) /
      (2 * h);
    const gds =
      (mosfetOperatingPoint(fet, vgs, vds + h).id - mosfetOperatingPoint(fet, vgs, vds - h).id) /
      (2 * h);
    expect(op.gm).toBeCloseTo(gm, 6);
    expect(op.gds).toBeCloseTo(gds, 6);
  });
});
