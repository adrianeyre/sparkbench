import { describe, expect, it } from 'vitest';
import { createPrng } from './prng';

describe('createPrng', () => {
  it('matches the documented first-five-values test vector for seed 42', () => {
    const random = createPrng(42);
    expect([random.next(), random.next(), random.next(), random.next(), random.next()]).toEqual([
      0.6011037519201636, 0.44829055899754167, 0.8524657934904099, 0.6697340414393693,
      0.17481389874592423,
    ]);
  });

  it('gives the same sequence for the same seed and a different one for another seed', () => {
    const a = createPrng(1234);
    const b = createPrng(1234);
    const c = createPrng(1235);
    const take = (r: ReturnType<typeof createPrng>) =>
      Array.from({ length: 1000 }, () => r.nextUint32());
    const first = take(a);
    expect(take(b)).toEqual(first);
    expect(take(c)).not.toEqual(first);
  });

  it('resumes from a saved state', () => {
    const a = createPrng(7);
    a.next();
    a.next();
    const resumed = createPrng(a.state);
    expect(resumed.next()).toBe(a.next());
  });

  it('stays within [0, 1) and within a requested range', () => {
    const random = createPrng(99);
    for (let i = 0; i < 10_000; i += 1) {
      const v = random.next();
      expect(v >= 0 && v < 1).toBe(true);
      const r = random.range(-2, 3);
      expect(r >= -2 && r < 3).toBe(true);
    }
  });
});
