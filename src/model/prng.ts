/**
 * Seeded pseudo-random numbers for the simulator and model (ADR-0003).
 * `Math.random` is banned in `src/sim` and `src/model` by a lint rule; use this.
 * `src/sim/prng.ts` re-exports it for the solver.
 *
 * Algorithm: mulberry32 (public domain). A 32-bit seed gives a sequence of
 * 2^32 values; the same seed always gives the same sequence in every engine,
 * because it uses only 32-bit integer arithmetic.
 *
 * ```ts
 * const random = createPrng(42);
 * random.next();       // 0.6011037519201636, a float in [0, 1)
 * random.nextUint32(); // an integer in [0, 2^32)
 * ```
 *
 * Test vector: seed 42 → 0.6011037519201636, 0.44829055899754167,
 * 0.8524657934904099, 0.6697340414393693, 0.17481389874592423.
 */
export interface Prng {
  /** A float in [0, 1). */
  next(): number;
  /** An unsigned 32-bit integer. */
  nextUint32(): number;
  /** A float in [min, max). */
  range(min: number, max: number): number;
  /** The internal state, to save and later resume the sequence with `createPrng(state)`. */
  readonly state: number;
}

export function createPrng(seed: number): Prng {
  let state = seed >>> 0;
  const nextUint32 = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  };
  const next = (): number => nextUint32() / 4294967296;
  return {
    next,
    nextUint32,
    range: (min, max) => min + (max - min) * next(),
    get state() {
      return state;
    },
  };
}
