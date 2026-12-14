import { describe, expect, it } from 'vitest';
import { SmokePlume, SparkBurst } from './effects';

const runUntilDone = (effect: { update(dt: number): boolean }, limit = 10) => {
  let t = 0;
  while (effect.update(1 / 60)) {
    t += 1 / 60;
    if (t > limit) break;
  }
  return t;
};

describe('fault effects (#39)', () => {
  it('sparks burst a few times and then finish', () => {
    const sparks = new SparkBurst({ x: 0, y: 8, z: 0 });
    const t = runUntilDone(sparks);
    expect(t).toBeGreaterThan(2);
    expect(t).toBeLessThan(3);
    sparks.dispose();
  });

  it('smoke rises for about a second and a half and then finishes', () => {
    const smoke = new SmokePlume({ x: 0, y: 8, z: 0 });
    const t = runUntilDone(smoke);
    expect(t).toBeGreaterThan(1.4);
    expect(t).toBeLessThan(1.8);
    smoke.dispose();
  });

  it('is deterministic for the same seed', () => {
    const a = new SparkBurst({ x: 0, y: 0, z: 0 }, 3);
    const b = new SparkBurst({ x: 0, y: 0, z: 0 }, 3);
    a.update(0.1);
    b.update(0.1);
    expect([...a.object.instanceMatrix.array]).toEqual([...b.object.instanceMatrix.array]);
  });
});
