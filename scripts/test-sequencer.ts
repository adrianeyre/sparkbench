/**
 * Vitest sequencer: `vitest run --shard=<k>/<n>` splits the test files by how long they
 * take, not by how many there are. Vitest's own sharding hashes each path and gives every
 * shard the same number of files, so one shard could get all the slow content tests and
 * set how long CI takes.
 *
 * The time each file takes is read from `tests/unit-timings.json` (`pnpm test:timings`
 * writes it). Files are placed longest first, each on the shard with the least work so
 * far: every shard computes the same placement and keeps its own files. A file with no
 * recorded time counts as the median, so a new test file never needs the list updated.
 */
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { BaseSequencer, type TestSpecification } from 'vitest/node';

const TIMINGS = resolve(import.meta.dirname, '../tests/unit-timings.json');

/** Seconds per test file, by its path from the repository root. */
export function readTimings(file = TIMINGS): Readonly<Record<string, number>> {
  if (!existsSync(file)) return {};
  return JSON.parse(readFileSync(file, 'utf8')) as Record<string, number>;
}

/**
 * Places `paths` on `count` shards, longest first, each on the least-loaded shard, and
 * returns the ones on shard `index` (1-based). Ties go by path, so it is the same on
 * every machine.
 */
export function placeOnShard(
  paths: readonly string[],
  timings: Readonly<Record<string, number>>,
  index: number,
  count: number,
): Set<string> {
  const known = paths.map((p) => timings[p]).filter((t): t is number => t !== undefined);
  const sorted = [...known].sort((a, b) => a - b);
  const fallback = sorted.length > 0 ? sorted[Math.floor(sorted.length / 2)]! : 1;
  const weight = (p: string) => timings[p] ?? fallback;
  const order = [...new Set(paths)].sort((a, b) => weight(b) - weight(a) || (a < b ? -1 : 1));
  const loads = Array.from({ length: count }, () => 0);
  const mine = new Set<string>();
  for (const path of order) {
    let shard = 0;
    for (let i = 1; i < count; i += 1) if (loads[i]! < loads[shard]!) shard = i;
    loads[shard]! += weight(path);
    if (shard === index - 1) mine.add(path);
  }
  return mine;
}

export default class DurationSequencer extends BaseSequencer {
  override shard(files: TestSpecification[]): Promise<TestSpecification[]> {
    const { root, shard } = this.ctx.config;
    if (!shard) return Promise.resolve(files);
    const path = (spec: TestSpecification) => relative(root, spec.moduleId).split('\\').join('/');
    const mine = placeOnShard(files.map(path), readTimings(), shard.index, shard.count);
    return Promise.resolve(files.filter((spec) => mine.has(path(spec))));
  }
}
