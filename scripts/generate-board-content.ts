/**
 * `node scripts/generate-board-content.ts`: writes the Microcontroller boards
 * topic (#185) from `scripts/boards/content.ts`: its Missions (with
 * `scripts/boards/plays.json`, which `tests/unit/missions-content.test.ts`
 * plays), its "Meet the board" Lessons and a Template of each finished
 * Mission. Refuses to write anything that reads above grade 7.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { runnerImport } from 'vite';
import type * as ContentModule from './boards/content.ts';
import type * as ReadabilityModule from './readability.ts';
import type * as SerialiseModule from '../src/model/persistence/serialise.ts';
import type * as TemplateSpecsModule from './templates/specs/index.ts';
import type * as ContentTypesModule from '../src/learning/content/types.ts';

const root = process.cwd();
const config = { configFile: false as const, root, logLevel: 'error' as const };
const [
  { module: content },
  { module: readability },
  { module: persistence },
  { module: templateSpecs },
  { module: contentTypes },
] = await Promise.all([
  runnerImport<typeof ContentModule>('/scripts/boards/content.ts', config),
  runnerImport<typeof ReadabilityModule>('/scripts/readability.ts', config),
  runnerImport<typeof SerialiseModule>('/src/model/persistence/serialise.ts', config),
  runnerImport<typeof TemplateSpecsModule>('/scripts/templates/specs/index.ts', config),
  runnerImport<typeof ContentTypesModule>('/src/learning/content/types.ts', config),
]);

const TOPIC = 'microcontroller-boards';
/** Missions 1–104 come first. */
const FIRST_MISSION = 105;
/**
 * Board Templates follow every Template in a topic before theirs (the Circuit
 * laws ones last); Screens and displays and the topics after it move up, as
 * `scripts/generate-templates.ts` says.
 */
const TOPIC_ORDER: readonly string[] = contentTypes.TOPICS;
const AFTER_BOARDS = TOPIC_ORDER.indexOf(TOPIC);
export const FIRST_TEMPLATE =
  templateSpecs.TEMPLATE_SPECS.filter((s) => TOPIC_ORDER.indexOf(s.topic) < AFTER_BOARDS).length +
  1;

const problems: string[] = [];
function readable(item: string, kind: string, markdown: string): void {
  const grade = readability.fleschKincaid(readability.mainText(kind, markdown)).grade;
  if (grade > 7) problems.push(`${item} reads at grade ${grade.toFixed(1)} (max 7)`);
}

const writes: (() => void)[] = [];
function folder(kind: string, id: string, json: unknown, markdown: string): void {
  readable(`${kind}/${id}`, kind, markdown);
  const existing = join(root, 'content', kind, id, `${id}.json`);
  if (existsSync(existing) && JSON.parse(readFileSync(existing, 'utf8')).topic !== TOPIC)
    problems.push(`${kind}/${id} already belongs to another topic`);
  writes.push(() => {
    const dir = join(root, 'content', kind, id);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${id}.json`), `${JSON.stringify(json, null, 2)}\n`);
    writeFileSync(join(dir, 'en.md'), markdown);
  });
}

const plays: Record<string, unknown> = {};
content.MISSIONS.forEach((mission, i) => {
  const order = FIRST_MISSION + i;
  let built;
  try {
    built = content.buildMission(mission);
  } catch (error) {
    problems.push(`missions/${mission.id}: ${(error as Error).message}`);
    return;
  }
  folder(
    'missions',
    mission.id,
    {
      id: mission.id,
      order,
      topic: TOPIC,
      requires: [],
      circuit: persistence.serialise(built.start),
      steps: built.steps,
      deeper: Object.keys(mission.deeper),
    },
    content.missionMarkdown(mission, order),
  );
  plays[mission.id] = built.play;
  const t = mission.template;
  folder(
    'templates',
    t.id,
    {
      id: t.id,
      order: FIRST_TEMPLATE + i,
      topic: TOPIC,
      circuit: persistence.serialise(built.finished),
    },
    `<!-- Template. Words only: the Circuit is in ${t.id}.json. -->\n\n## title\n\n${t.title}\n\n## summary\n\n${t.summary}\n\n## run\n\n${t.run}\n`,
  );
});

content.LESSONS.forEach((lesson, i) => {
  let circuit;
  try {
    circuit = content.lessonCircuit(lesson);
  } catch (error) {
    problems.push(`lessons/${lesson.id}: ${(error as Error).message}`);
    return;
  }
  folder(
    'lessons',
    lesson.id,
    {
      id: lesson.id,
      order: i + 1,
      topic: TOPIC,
      requires: [],
      deeper: Object.keys(lesson.deeper),
      related: [],
      circuit: persistence.serialise(circuit),
    },
    content.lessonMarkdown(lesson),
  );
});

if (problems.length > 0) {
  console.error(problems.map((p) => `✗ ${p}`).join('\n'));
  process.exit(1);
}
for (const write of writes) write();
writeFileSync(join(root, 'scripts/boards/plays.json'), `${JSON.stringify(plays, null, 2)}\n`);
console.log(`${writes.length} folders written.`);
