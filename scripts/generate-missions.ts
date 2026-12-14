/**
 * `node scripts/generate-missions.ts [--notes] [id-or-topic ...]`: builds every
 * Mission from its spec in `scripts/missions/` (Missions 11 onwards; 1–10 are
 * written by hand) and writes `content/missions/<id>/` plus
 * `scripts/missions/plays.json`, which `tests/unit/missions-content.test.ts`
 * uses to play each one end to end. Refuses to write when any Mission fails to
 * lay out, reads above grade 7, or doesn't play through. `--notes` prints the
 * readings at the end of each Step, for choosing bands.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { runnerImport } from 'vite';
import type * as BuildModule from './missions/build.ts';
import type * as SpecsModule from './missions/index.ts';
import type * as SerialiseModule from '../src/model/persistence/serialise.ts';
import type * as PhysicsModule from '../src/sim/arena/physics-world.ts';

const root = process.cwd();
const config = { configFile: false as const, root, logLevel: 'error' as const };
const [{ module: build }, { module: specs }, { module: persistence }, { module: physics }] =
  await Promise.all([
    runnerImport<typeof BuildModule>('/scripts/missions/build.ts', config),
    runnerImport<typeof SpecsModule>('/scripts/missions/index.ts', config),
    runnerImport<typeof SerialiseModule>('/src/model/persistence/serialise.ts', config),
    runnerImport<typeof PhysicsModule>('/src/sim/arena/physics-world.ts', config),
  ]);

const args = process.argv.slice(2);
const notes = args.includes('--notes');
const only = new Set(args.filter((a) => !a.startsWith('--')));
const FIRST_ORDER = 11;
/** The board Missions (105–126, generate-board-content.ts) come before the Robots ones. */
const BOARD_MISSIONS = 22; // #279: seven more board Missions
/** Topics whose first Mission, in `MISSION_SPECS` order, starts the run after the board Missions. */
const AFTER_BOARDS = new Set(['robots', 'screens-and-displays']);

const all = specs.MISSION_SPECS;
const firstAfterBoards = all.findIndex((s) => AFTER_BOARDS.has(s.topic));
const ids = new Set<string>();
for (const spec of all) {
  if (ids.has(spec.id)) throw new Error(`Mission id ${spec.id} is used twice`);
  ids.add(spec.id);
}
/**
 * Each Mission's order: from FIRST_ORDER in `MISSION_SPECS` order, past the
 * board Missions, and past any order a Mission not built here already holds
 * (the hand-made perfboard Mission, #304).
 */
const missionsDir = join(root, 'content/missions');
const taken = new Set(
  readdirSync(missionsDir)
    .filter((id) => !ids.has(id) && existsSync(join(missionsDir, id, `${id}.json`)))
    .map(
      (id) =>
        (JSON.parse(readFileSync(join(missionsDir, id, `${id}.json`), 'utf8')) as { order: number })
          .order,
    ),
);
const orders = new Map<string, number>();
let previous = 0;
all.forEach((spec, index) => {
  // Everything from the first Robots or Screens Mission on comes after the board Missions;
  // #245 ICs and expanders: a Mission appended after the Robots ones comes after them too.
  const afterBoards =
    AFTER_BOARDS.has(spec.topic) || (firstAfterBoards >= 0 && index >= firstAfterBoards);
  let order = Math.max(previous + 1, FIRST_ORDER + index + (afterBoards ? BOARD_MISSIONS : 0));
  while (taken.has(order)) order += 1;
  orders.set(spec.id, order);
  previous = order;
});
const chosen = all.filter((s) => only.size === 0 || only.has(s.id) || only.has(s.topic));
/**
 * Robot Missions play their Runs in the Arena (#211): load the physics engine
 * only for them. (The module runner is closed by now, so Rapier is imported
 * here rather than through `loadArenaPhysics`.)
 */
async function physicsEngine() {
  const { default: R } = await import('@dimforge/rapier3d-compat');
  await R.init();
  return (spec: Parameters<typeof physics.createRapierWorld>[1]) =>
    physics.createRapierWorld(R, spec);
}
const createWorld = chosen.some((s) => s.arena) ? await physicsEngine() : undefined;
const built = chosen.map((spec) => build.buildMission(spec, createWorld));

const playsFile = join(root, 'scripts/missions/plays.json');
let plays: Record<string, unknown> = {};
try {
  plays = JSON.parse(readFileSync(playsFile, 'utf8')) as Record<string, unknown>;
} catch {
  plays = {};
}
if (only.size === 0) plays = {};

let failed = 0;
for (const b of built) {
  if (notes) for (const n of b.notes) console.log(`  ${b.spec.id} ${n}`);
  if (b.problems.length > 0) {
    failed += 1;
    console.error(`✗ ${b.spec.id}\n    ${b.problems.join('\n    ')}`);
    continue;
  }
  const order = orders.get(b.spec.id)!;
  // Short unlock chains: within a topic, every third Mission starts afresh.
  const sameTopic = all.filter((s) => s.topic === b.spec.topic);
  const position = sameTopic.indexOf(b.spec);
  const requires = position % 3 === 0 ? [] : [`missions/${sameTopic[position - 1]!.id}`];
  const { mission } = b;
  const json = {
    id: mission!.id,
    order,
    topic: mission!.topic,
    requires,
    circuit: persistence.serialise(mission!.circuit),
    steps: mission!.steps,
    deeper: mission!.deeper,
    ...(mission!.programs && { programs: mission!.programs }),
  };
  const dir = join(root, 'content/missions', b.spec.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${b.spec.id}.json`), `${JSON.stringify(json, null, 2)}\n`);
  writeFileSync(join(dir, 'en.md'), b.markdown!(order));
  plays[b.spec.id] = b.play;
}
const sorted = Object.fromEntries(all.filter((s) => s.id in plays).map((s) => [s.id, plays[s.id]]));
writeFileSync(playsFile, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`${built.length - failed} written, ${failed} failed.`);
if (failed > 0) process.exit(1);
