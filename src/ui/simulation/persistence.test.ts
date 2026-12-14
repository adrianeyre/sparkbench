import { describe, expect, it } from 'vitest';

import type { Sample } from '../../sim/transient';
import { averageRecent } from './persistence';

const sample = (time: number, current: number, digital?: Sample['digital']): Sample => ({
  time,
  nodeVoltages: {},
  components: {},
  elements: { d1: { voltage: 2 * current, current, power: 0 } },
  ...(digital && { digital }),
});

describe('averageRecent (#63)', () => {
  it('is null with no samples', () => {
    expect(averageRecent([], 0.04)).toBeNull();
  });

  it('averages a fast square wave into a steady, dimmer level', () => {
    // 50 Hz, 50 % duty, sampled every 1 ms: 20 mA half the time.
    const samples = Array.from({ length: 200 }, (_, i) =>
      sample(i * 1e-3, Math.floor(i / 10) % 2 === 0 ? 0.02 : 0),
    );
    const averaged = averageRecent(samples, 0.04)!;
    expect(averaged.elements.d1!.current).toBeCloseTo(0.01, 3);
    expect(averaged.elements.d1!.voltage).toBeCloseTo(0.02, 3);
  });

  it('uses only the latest sample when the window is shorter than the sample spacing', () => {
    const averaged = averageRecent([sample(0, 0.02), sample(0.5, 0)], 0.04)!;
    expect(averaged.elements.d1!.current).toBe(0);
  });

  it("keeps the latest sample's digital state (e.g. a servo's arm angle, #75)", () => {
    const averaged = averageRecent(
      [sample(0, 0, { s1: { angle: 10 } }), sample(0.001, 0, { s1: { angle: 90 } })],
      0.04,
    )!;
    expect(averaged.digital).toEqual({ s1: { angle: 90 } });
    expect(averageRecent([sample(0, 0)], 0.04)!.digital).toBeUndefined();
  });
});
