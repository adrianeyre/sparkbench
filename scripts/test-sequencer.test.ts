import { describe, expect, it } from 'vitest';
import { placeOnShard } from './test-sequencer.ts';

describe('placeOnShard', () => {
  const timings = { a: 100, b: 60, c: 50, d: 10, e: 5 };
  const paths = Object.keys(timings);
  const shards = (count: number) =>
    Array.from({ length: count }, (_, i) => [...placeOnShard(paths, timings, i + 1, count)]);

  it('puts every file on exactly one shard', () => {
    const placed = shards(3).flat();
    expect(placed.sort()).toEqual([...paths].sort());
  });

  it('places the longest first, each on the least-loaded shard', () => {
    // a → 1; b, c → 2 (60 < 100); d → 1 (100 < 110); e ties at 110 and takes the first.
    expect(shards(2)).toEqual([
      ['a', 'd', 'e'],
      ['b', 'c'],
    ]);
  });

  it('counts a file with no recorded time as the median', () => {
    const withNew = [...paths, 'new'];
    const all = [1, 2].flatMap((i) => [...placeOnShard(withNew, timings, i, 2)]);
    expect(all.sort()).toEqual([...withNew].sort());
  });

  it('is one shard of everything when there is one shard', () => {
    expect([...placeOnShard(paths, timings, 1, 1)].sort()).toEqual([...paths].sort());
  });
});
