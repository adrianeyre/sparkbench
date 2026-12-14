/**
 * `node scripts/generate-quizzes.ts [id …]`: builds every Quiz from its spec in
 * `scripts/quizzes/specs/` and writes `content/quizzes/<id>/`. Circuits are
 * laid out on a breadboard by the Template layout (ADR-0052). Each
 * spot-the-fault question is checked in the solver (the fault breaks the
 * Circuit, the fix mends it) and each predict-the-output question's worked
 * answer must land in its band; a Quiz that fails is not written.
 *
 * It writes only the Quizzes in the specs: the hand-made ones are left alone,
 * and the late Quizzes number on past the orders those already hold (the
 * later boards' Quizzes, 131–135).
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { format, resolveConfig } from 'prettier';
import { runnerImport } from 'vite';
import type * as BuildModule from './quizzes/build.ts';
import type * as SpecsModule from './quizzes/specs/index.ts';

const root = process.cwd();
const config = { configFile: false as const, root, logLevel: 'error' as const };
const [{ module: build }, { module: specs }] = await Promise.all([
  runnerImport<typeof BuildModule>('/scripts/quizzes/build.ts', config),
  runnerImport<typeof SpecsModule>('/scripts/quizzes/specs/index.ts', config),
]);

/** The late Quizzes number on from `FIRST_LATE_ORDER`, stepping over the board Quizzes' numbers. */
function lateOrders<T>(list: readonly T[]): [T, number][] {
  let order = specs.FIRST_LATE_ORDER;
  return list.map((spec) => {
    while (specs.BOARD_QUIZ_ORDERS.has(order)) order += 1;
    return [spec, order++];
  });
}

const only = new Set(process.argv.slice(2));
let written = 0;
let failed = 0;
/** Orders held by Quizzes not built here (hand-made or by another generator). */
const specIds = new Set(
  [...specs.QUIZ_SPECS, ...specs.LATE_QUIZ_SPECS, ...specs.BACKFILL_QUIZ_SPECS].map((s) => s.id),
);
const quizzesDir = join(root, 'content/quizzes');
const taken = new Set(
  readdirSync(quizzesDir)
    .filter((id) => !specIds.has(id) && existsSync(join(quizzesDir, id, `${id}.json`)))
    .map(
      (id) =>
        (JSON.parse(readFileSync(join(quizzesDir, id, `${id}.json`), 'utf8')) as { order: number })
          .order,
    ),
);
let next = specs.FIRST_LATE_ORDER;
const lateOrder = () => {
  while (taken.has(next)) next += 1;
  return next++;
};
const ordered = [
  ...specs.QUIZ_SPECS.map((spec, i) => ({ spec, order: specs.FIRST_ORDER + i })),
  ...lateOrders(specs.LATE_QUIZ_SPECS).map(([spec, order]) => ({ spec, order })),
  ...specs.BACKFILL_QUIZ_SPECS.map((spec, i) => ({ spec, order: specs.FIRST_BACKFILL_ORDER + i })),
  ...specs.LATE_QUIZ_SPECS.map((spec) => ({ spec, order: lateOrder() })),
  ...specs.BACKFILL_QUIZ_SPECS.map((spec) => ({ spec, order: lateOrder() })),
];
for (const { spec, order } of ordered) {
  if (only.size > 0 && !only.has(spec.id)) continue;
  const built = build.buildQuiz(spec, order);
  if (built.problems.length > 0) {
    failed += 1;
    console.error(`✗ ${spec.id}\n    ${built.problems.join('\n    ')}`);
    continue;
  }
  const dir = join(root, 'content/quizzes', spec.id);
  mkdirSync(dir, { recursive: true });
  // Written as Prettier would format it, so `pnpm format` changes nothing.
  const json = join(dir, `${spec.id}.json`);
  const md = join(dir, 'en.md');
  const pretty = async (file: string, text: string) =>
    format(text, { ...(await resolveConfig(file)), filepath: file });
  writeFileSync(json, await pretty(json, JSON.stringify(built.json, null, 2)));
  writeFileSync(md, await pretty(md, built.markdown));
  written += 1;
}
console.log(`${written} written, ${failed} failed.`);
if (failed > 0) process.exit(1);
