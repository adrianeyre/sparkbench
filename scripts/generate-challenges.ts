/**
 * `node scripts/generate-challenges.ts`: writes the robot Challenges (#211)
 * from their specs in `scripts/challenges/robots.ts` to
 * `content/challenges/<id>/`: the starting Circuit, laid out like a Template,
 * its goal check and its English words. The other Challenges are written by
 * hand. `tests/unit/robot-challenges.test.ts` Runs each reference solution.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { runnerImport } from 'vite';
import type * as SpecsModule from './challenges/robots.ts';
import type * as SerialiseModule from '../src/model/persistence/serialise.ts';
import type * as EvaluateModule from '../src/model/checks/evaluate.ts';

const root = process.cwd();
const config = { configFile: false as const, root, logLevel: 'error' as const };
const [{ module: specs }, { module: persistence }, { module: evaluate }] = await Promise.all([
  runnerImport<typeof SpecsModule>('/scripts/challenges/robots.ts', config),
  runnerImport<typeof SerialiseModule>('/src/model/persistence/serialise.ts', config),
  runnerImport<typeof EvaluateModule>('/src/model/checks/evaluate.ts', config),
]);

let failed = 0;
for (const spec of specs.ROBOT_CHALLENGES) {
  const reasons = new Set(evaluate.checkReasons(spec.check));
  const problems = [
    ...[...reasons].filter((r) => !spec.hints[r]).map((r) => `no hint for reason "${r}"`),
    ...Object.keys(spec.hints)
      .filter((r) => !reasons.has(r))
      .map((r) => `unused hint "${r}"`),
  ];
  if (problems.length > 0) {
    failed += 1;
    console.error(`✗ ${spec.id}\n    ${problems.join('\n    ')}`);
    continue;
  }
  const json = {
    id: spec.id,
    order: spec.order,
    topic: 'robots',
    type: 'target',
    requires: spec.requires,
    allowedComponents: ['resistor', 'motor-driver'],
    circuit: persistence.serialise(specs.challengeCircuit(spec)),
    check: spec.check,
  };
  const sections: [string, string][] = [
    ['title', spec.title],
    ['summary', spec.summary],
    ['goal', spec.goal],
    ...Object.entries(spec.hints).map(([r, t]): [string, string] => [`hint:${r}`, t]),
  ];
  const markdown = [
    `<!-- Challenge ${spec.order}. Words only: the circuit and check are in ${spec.id}.json. -->`,
    ...sections.flatMap(([k, t]) => [`## ${k}`, t.trim()]),
  ].join('\n\n');
  const dir = join(root, 'content/challenges', spec.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${spec.id}.json`), `${JSON.stringify(json, null, 2)}\n`);
  writeFileSync(join(dir, 'en.md'), `${markdown}\n`);
}
console.log(`${specs.ROBOT_CHALLENGES.length - failed} written, ${failed} failed.`);
if (failed > 0) process.exit(1);
