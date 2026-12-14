/**
 * Writes `tests/unit-timings.json`, how long each unit test file takes, which the
 * test sequencer (`scripts/test-sequencer.ts`) uses to give each CI shard an even
 * share of the work. Run `pnpm test:timings` after adding or splitting a slow file.
 *
 * Reads a Vitest JSON report: `node scripts/unit-timings.ts [report.json]`. With no
 * argument it runs the whole suite to make one first.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');

interface Report {
  testResults: { name: string; startTime: number; endTime: number }[];
}

let report = process.argv[2];
if (!report) {
  report = join(mkdtempSync(join(tmpdir(), 'unit-timings-')), 'report.json');
  try {
    execFileSync('pnpm', ['exec', 'vitest', 'run', '--reporter=json', `--outputFile=${report}`], {
      cwd: ROOT,
      stdio: 'inherit',
    });
  } catch {
    // A failing test still has a time; the report is written either way.
  }
}

const { testResults } = JSON.parse(readFileSync(report, 'utf8')) as Report;
const timings = Object.fromEntries(
  testResults
    .map(
      (r) =>
        [
          relative(ROOT, r.name).split('\\').join('/'),
          Math.max(0.1, Math.round((r.endTime - r.startTime) / 100) / 10),
        ] as const,
    )
    .sort(([a], [b]) => (a < b ? -1 : 1)),
);
writeFileSync(join(ROOT, 'tests/unit-timings.json'), `${JSON.stringify(timings, null, 2)}\n`);
console.log(`Wrote the times of ${Object.keys(timings).length} test files.`);
