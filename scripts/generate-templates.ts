/**
 * `node scripts/generate-templates.ts [id]`: lays out every Template from its
 * spec in `scripts/templates/specs/` and writes `content/templates/<id>/`
 * (ADR-0052). Refuses to write when any Template fails to lay out or Faults.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { runnerImport } from 'vite';
import type * as BuildModule from './templates/build.ts';
import type * as SerialiseModule from '../src/model/persistence/serialise.ts';

const root = process.cwd();
const config = { configFile: false as const, root, logLevel: 'error' as const };
const { module: build } = await runnerImport<typeof BuildModule>(
  '/scripts/templates/build.ts',
  config,
);
const { module: persistence } = await runnerImport<typeof SerialiseModule>(
  '/src/model/persistence/serialise.ts',
  config,
);

const only = process.argv[2];
const built = build.buildAll(only);
const failed = built.filter((b) => b.problems.length > 0);
for (const b of failed) console.error(`✗ ${b.spec.id}\n    ${b.problems.join('\n    ')}`);

const TOPICS = [
  'basics',
  'resistors',
  'leds-and-diodes',
  'capacitors',
  'switches-and-buttons',
  'transistors',
  'sensors',
  'op-amps-and-comparators',
  '555-timer',
  'logic-and-digital',
  'circuit-laws',
  // #279: the later Microcontroller boards Templates, after the generate-board-content ones.
  // #280 Shields: the Shield Templates follow the board Templates.
  'microcontroller-boards',
  'screens-and-displays',
  'robots',
  'power-supplies-and-batteries',
  'motors-and-movement',
  'communication-and-wireless',
  'thyristors-and-power-switching',
  'household-wiring',
  'sound-and-music',
];
/**
 * The Microcontroller boards Templates (one per board Mission) are written by
 * `scripts/generate-board-content.ts` and sit between Circuit laws and Screens
 * and displays, so later topics move up by this many.
 */
const BOARD_TEMPLATES = 22; // #279: seven more board Missions
// #279: the later Microcontroller boards Templates come after the generated ones too.
const AFTER_BOARDS = TOPICS.indexOf('microcontroller-boards');
const ordered = [...build.TEMPLATE_SPECS].sort(
  (a, b) => TOPICS.indexOf(a.topic) - TOPICS.indexOf(b.topic),
);
for (const b of built) {
  if (b.problems.length > 0) continue;
  const dir = join(root, 'content/templates', b.spec.id);
  mkdirSync(dir, { recursive: true });
  const order =
    ordered.indexOf(b.spec) +
    1 +
    (TOPICS.indexOf(b.spec.topic) >= AFTER_BOARDS ? BOARD_TEMPLATES : 0);
  const json = {
    id: b.spec.id,
    order,
    topic: b.spec.topic,
    circuit: persistence.serialise(b.circuit),
  };
  writeFileSync(join(dir, `${b.spec.id}.json`), `${JSON.stringify(json, null, 2)}\n`);
  writeFileSync(
    join(dir, 'en.md'),
    `<!-- Template. Words only: the Circuit is in ${b.spec.id}.json. -->\n\n## title\n\n${b.spec.title}\n\n## summary\n\n${b.spec.summary}\n\n## run\n\n${b.spec.run}\n`,
  );
}
console.log(`${built.length - failed.length} written, ${failed.length} failed.`);
if (failed.length > 0) process.exit(1);
