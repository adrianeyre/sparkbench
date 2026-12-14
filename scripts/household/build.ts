/**
 * Builds the Household wiring Topic (#197, #198, #202) from its specs and
 * checks every item against the real solver before anything is written:
 * Templates and Lessons Run without a Fault and do what their words say,
 * each Mission Step's check fails on the Circuit before it and passes on its
 * reference Circuit, and each Spot-the-fault question misbehaves as given and
 * works once its one fault is fixed. Words read at Flesch-Kincaid grade 7 or
 * below. Nothing here runs in the app.
 */
import { checkReasons } from '../../src/model/checks/evaluate';
import type { Circuit, Wire } from '../../src/model/circuit';
import { builtInDefinitions } from '../../src/model/definitions';
import { defaultSettings } from '../../src/model/definitions/params';
import { serialise } from '../../src/model/persistence/serialise';
import { parseSections } from '../../src/learning/content/markdown';
import { parseItem } from '../../src/learning/content/schema';
import type { Mission } from '../../src/learning/content/types';
import { requiredSections } from '../../src/learning/content/validate';
import { renderMarkdown } from '../../src/learning/markdown/render';
import { applyFix, type FaultFix, type FaultTarget } from '../../src/learning/quiz/spot-the-fault';
import { runCircuit } from '../../src/sim/testing/run-circuit';
import { misbehaves, simulate, works } from '../quizzes/verify';
import { fleschKincaid, mainText, plainText } from '../readability';
import { measures, missionCircuits, playStep } from './bench';
import { endRef, layoutAny, layoutBench, wireColourFor, wireId } from './layout';
import { BACKFILL_MISSIONS, BACKFILL_QUIZZES } from './specs/backfill';
import { LESSONS as WIRING_LESSONS } from './specs/lessons';
import { MISSIONS as WIRING_MISSIONS } from './specs/missions';
import { SAFETY_NOTE } from './specs/parts';
import { QUIZZES as WIRING_QUIZZES } from './specs/quizzes';
import { TEMPLATES as WIRING_TEMPLATES } from './specs/templates';
import { HEAT_SOLAR_LESSONS } from './specs/heat-solar/lessons';
import { HEAT_SOLAR_MISSIONS } from './specs/heat-solar/missions';
import { HEAT_SOLAR_QUIZZES } from './specs/heat-solar/quizzes';
import { HEAT_SOLAR_TEMPLATES } from './specs/heat-solar/templates';
import { FITTING_MISSIONS } from './specs/fittings/missions';
import { FITTING_QUIZZES } from './specs/fittings/quizzes';
import { FITTING_TEMPLATES } from './specs/fittings/templates';
import type {
  BenchSpec,
  Expect,
  LessonSpec,
  MissionSpec,
  Probe,
  QuizSpec,
  SpotQuestionSpec,
  TemplateSpec,
} from './types';

export const TOPIC = 'household-wiring';

/**
 * The wiring items (#197, #198, #202), then heat, solar and backup power
 * (#200, #201), then more fittings (#291).
 */
export const TEMPLATES: readonly TemplateSpec[] = [
  ...WIRING_TEMPLATES,
  ...HEAT_SOLAR_TEMPLATES,
  ...FITTING_TEMPLATES,
];
export const LESSONS: readonly LessonSpec[] = [...WIRING_LESSONS, ...HEAT_SOLAR_LESSONS];
export const MISSIONS: readonly MissionSpec[] = [
  ...WIRING_MISSIONS,
  ...HEAT_SOLAR_MISSIONS,
  ...FITTING_MISSIONS,
  ...BACKFILL_MISSIONS,
];
export const QUIZZES: readonly QuizSpec[] = [
  ...WIRING_QUIZZES,
  ...HEAT_SOLAR_QUIZZES,
  ...FITTING_QUIZZES,
  ...BACKFILL_QUIZZES,
];
export { SAFETY_NOTE };

/** Every Run of a household item lasts this long (s): long enough for a shock Fault (0.4 s). */
const RUN_TIME = 1;
const MAX_GRADE = 7;

export interface Built {
  readonly id: string;
  /** The item's JSON, less its `order` (the generator numbers items). */
  readonly json: Record<string, unknown>;
  /** English Markdown, less the generated-by marker. */
  readonly markdown: string;
  readonly grade?: number;
  readonly problems: readonly string[];
}

const section = (key: string, text: string) => `## ${key}\n\n${text.trim()}\n`;

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** Runs `expect` on a fresh Run of the Circuit. */
function checkExpect(circuit: Circuit, expect: readonly Expect[], problems: string[]): void {
  for (const [i, e] of expect.entries()) {
    const run = runCircuit(circuit);
    let time = 0;
    for (const action of e.play) {
      if ('run' in action) run.until((time += action.run));
      else if ('set' in action) run.setSetting(...action.set);
      else run.stimulus(...action.stimulus);
    }
    const [element, min, max] = e.current;
    const cycle = run.run.lastCycle?.[element];
    const value =
      cycle?.current ?? Math.abs(run.samples.at(-1)?.elements[element]?.current ?? Number.NaN);
    if (!(value >= min && value <= max))
      problems.push(
        `expect ${i + 1}: ${element} carries ${value.toPrecision(3)} A, not ${min}–${max} A`,
      );
  }
}

/** Runs the Circuit for a second and reports any Fault. */
function checkRuns(circuit: Circuit, problems: string[]): void {
  try {
    const run = runCircuit(circuit);
    run.until(RUN_TIME);
    for (const f of run.faults())
      problems.push(`fault: ${f.severity} ${f.kind} on ${f.components.join(', ')}`);
  } catch (error) {
    problems.push(`run: ${message(error)}`);
  }
}

/** Plays a spec's probe on a fresh Run of the Circuit (#200, #201). */
function checkProbe(circuit: Circuit, probe: (p: Probe) => void, problems: string[]): void {
  const run = runCircuit(circuit);
  let time = 0;
  const digital = (part: string, key: string) => run.samples.at(-1)?.digital?.[part]?.[key];
  const p: Probe = {
    at(t) {
      if (t > time) run.until((time = t));
    },
    wait(seconds) {
      run.until((time += seconds));
    },
    stim: (part, name, value) => run.stimulus(part, name, value),
    set: (part, setting, value) => run.setSetting(part, setting, value),
    expect(ok, what) {
      if (!ok) problems.push(`probe: ${what}`);
    },
    temperature: (part) => Number(digital(part, 'temperature')),
    brightness(part) {
      // A lamp's level is its light over a 100 W lamp's: scale it to its own wattage.
      const component = circuit.components.find((c) => c.id === part);
      const level = digital(part, 'level');
      if (component?.definitionId === 'lamp-holder' && typeof level === 'number') {
        const wattage = Number(component.settings.wattage ?? 60);
        return (level * 100) / wattage;
      }
      const glow = digital(part, 'glow');
      if (typeof glow === 'number') return glow;
      return Number(level ?? 0);
    },
  };
  try {
    probe(p);
  } catch (error) {
    problems.push(`probe: ${message(error)}`);
  }
}

function checkMaths(words: string, problems: string[]): void {
  // A live value stands in for a number in the maths.
  words = words.replace(/\{\{[^}]*\}\}/g, '1');
  for (const line of words.split('\n')) {
    const display = /^\s*\$\$.*\$\$\s*$/.test(line);
    if (!display && line.includes('$')) problems.push(`words: inline $ in "${line}"`);
    if (display && !renderMarkdown(line).includes('<math'))
      problems.push(`words: maths does not render: ${line}`);
  }
}

// ---- Templates ---------------------------------------------------------------

export function buildTemplate(spec: TemplateSpec): Built {
  const problems: string[] = [];
  let circuit: Circuit | null = null;
  try {
    circuit = layoutAny(spec.id, spec.circuit);
    checkRuns(circuit, problems);
    checkExpect(circuit, spec.expect ?? [], problems);
    if (spec.probe) checkProbe(circuit, spec.probe, problems);
  } catch (error) {
    problems.push(`layout: ${message(error)}`);
  }
  const markdown = [
    section('title', spec.title),
    section('summary', spec.summary),
    section('run', spec.run),
  ].join('\n');
  const grade = fleschKincaid(mainText('templates', markdown)).grade;
  if (grade > MAX_GRADE) problems.push(`reads at grade ${grade.toFixed(1)}, above ${MAX_GRADE}`);
  return {
    id: spec.id,
    json: { id: spec.id, topic: TOPIC, circuit: circuit ? serialise(circuit) : null },
    markdown,
    grade,
    problems,
  };
}

// ---- Lessons -----------------------------------------------------------------

const LESSON_FIXED = ['title', 'summary', 'overview', 'components', 'circuit', 'maths'];

/** The Lesson's words with the safety note at the start of its overview. */
export function lessonWords(spec: LessonSpec): string {
  const words = spec.words.trim();
  if (!words.includes('\n## overview\n')) return words;
  return words.replace('\n## overview\n', `\n## overview\n\n${SAFETY_NOTE}\n`);
}

export function buildLesson(spec: LessonSpec): Built {
  const problems: string[] = [];
  const words = lessonWords(spec);
  let circuit: Circuit | null = null;
  try {
    circuit = layoutAny(spec.id, spec.circuit);
    checkRuns(circuit, problems);
    checkExpect(circuit, spec.expect ?? [], problems);
    if (spec.probe) checkProbe(circuit, spec.probe, problems);
  } catch (error) {
    problems.push(`layout: ${message(error)}`);
  }
  const { sections, problems: parse } = parseSections(words);
  problems.push(...parse.map((p) => `words: ${p}`));
  for (const key of LESSON_FIXED)
    if (!sections[key]?.trim()) problems.push(`words: no "## ${key}"`);
  const deeper: string[] = [];
  for (const key of Object.keys(sections)) {
    if (key.startsWith('deeper:')) deeper.push(key.slice('deeper:'.length));
    else if (!LESSON_FIXED.includes(key)) problems.push(`words: unexpected "## ${key}"`);
  }
  if (!spec.liveValues && /\{\{/.test(words))
    problems.push('words: household Lessons use no live values');
  if (!sections.overview?.startsWith(SAFETY_NOTE)) problems.push('words: no safety note');
  checkMaths(words, problems);
  const grade = fleschKincaid(mainText('lessons', words)).grade;
  if (grade > MAX_GRADE) problems.push(`reads at grade ${grade.toFixed(1)}, above ${MAX_GRADE}`);
  return {
    id: spec.id,
    json: {
      id: spec.id,
      topic: TOPIC,
      requires: spec.requires ?? [],
      deeper,
      related: spec.related ?? [],
      circuit: circuit ? serialise(circuit) : null,
    },
    markdown: `${words}\n`,
    grade,
    problems,
  };
}

// ---- Missions ----------------------------------------------------------------

export function buildMission(spec: MissionSpec): Built & { readonly steps?: Mission['steps'] } {
  const problems: string[] = [];
  let circuits;
  try {
    circuits = missionCircuits(spec);
  } catch (error) {
    return { id: spec.id, json: {}, markdown: '', problems: [`layout: ${message(error)}`] };
  }
  const steps = spec.steps.map((s, i) => ({ id: s.id, check: circuits.checks[i]!, ghost: [] }));
  const mission: Mission = {
    id: spec.id,
    order: 0,
    topic: TOPIC,
    requires: [],
    circuit: circuits.stages[0]!,
    steps,
    deeper: Object.keys(spec.deeper),
  };
  if (spec.steps.length < 2 || spec.steps.length > 4) problems.push('needs 2–4 Steps');
  if (Object.keys(spec.deeper).length === 0) problems.push('needs a deeper section');
  const reasons = new Set(circuits.checks.flatMap(checkReasons));
  for (const r of reasons) if (!spec.hints[r]) problems.push(`no hint for reason "${r}"`);
  for (const r of Object.keys(spec.hints)) if (!reasons.has(r)) problems.push(`unused hint "${r}"`);
  for (const step of spec.steps) {
    const changes = (step.add?.length ?? 0) + (step.wires?.length ?? 0) > 0;
    const runs = (step.play ?? []).some((a) => 'run' in a);
    if (!changes && !runs) problems.push(`step ${step.id} changes nothing`);
    if (step.check.some(measures) && !runs) problems.push(`step ${step.id} measures with no Run`);
  }

  // Each Step's check fails on the Bench as the earlier Steps left it, and passes on its own.
  for (const [i, step] of spec.steps.entries()) {
    try {
      const outcome = playStep(spec, circuits, circuits.checks, i);
      if (outcome.before.pass) problems.push(`step ${step.id} passes on the Circuit before it`);
      if (!outcome.passed)
        problems.push(
          `step ${step.id} doesn't pass on its reference Circuit: ${outcome.after.pass ? '' : outcome.after.reason}${
            !outcome.after.pass && outcome.after.measured !== undefined
              ? ` (measured ${outcome.after.measured.toPrecision(4)})`
              : ''
          }`,
        );
      if (outcome.damaged.length > 0)
        problems.push(`step ${step.id} damages ${outcome.damaged.join(', ')}`);
      if (outcome.faults.length > 0)
        problems.push(`step ${step.id} Faults: ${outcome.faults.join('; ')}`);
    } catch (error) {
      problems.push(`step ${step.id}: ${message(error)}`);
    }
  }

  const sections: Record<string, string> = {
    title: spec.title,
    summary: spec.summary,
    complete: spec.complete,
    ...Object.fromEntries(spec.steps.map((s) => [`step:${s.id}`, s.text])),
    ...Object.fromEntries(spec.steps.map((s) => [`tip:${s.id}`, s.tip])),
    ...Object.fromEntries(Object.entries(spec.hints).map(([r, t]) => [`hint:${r}`, t])),
    ...Object.fromEntries(Object.entries(spec.deeper).map(([d, t]) => [`deeper:${d}`, t])),
  };
  const keys = requiredSections('missions', mission);
  const markdown = keys.map((k) => section(k, sections[k] ?? '')).join('\n');
  for (const k of keys) if (!sections[k]) problems.push(`no words for "## ${k}"`);
  const main = [spec.summary, spec.complete, ...spec.steps.flatMap((s) => [s.text, s.tip])]
    .map(plainText)
    .join('\n');
  const grade = fleschKincaid(main).grade;
  if (grade > MAX_GRADE) problems.push(`reads at grade ${grade.toFixed(1)}, above ${MAX_GRADE}`);
  return {
    id: spec.id,
    json: {
      id: spec.id,
      topic: TOPIC,
      circuit: serialise(mission.circuit),
      steps,
      deeper: mission.deeper,
    },
    markdown,
    grade,
    problems,
    steps,
  };
}

// ---- Spot-the-fault Quizzes ------------------------------------------------------

export interface BrokenQuestion {
  readonly working: Circuit;
  readonly circuit: Circuit;
  readonly answer: FaultTarget;
  readonly fix: FaultFix;
}

/** Puts a question's one fault into its working Circuit. */
export function breakQuestion(q: SpotQuestionSpec): BrokenQuestion {
  const spec: BenchSpec = q.circuit;
  const working = layoutBench(spec);
  const fault = q.fault;
  if (fault.type === 'setting') {
    const component = working.components.find((c) => c.id === fault.part);
    if (!component) throw new Error(`no part ${fault.part}`);
    const definition = builtInDefinitions.component(component.definitionId)!;
    if (!(fault.setting in definition.settings))
      throw new Error(`${fault.part} has no Setting ${fault.setting}`);
    const good = component.settings[fault.setting] ?? defaultSettings(definition)[fault.setting]!;
    if (good === fault.value)
      throw new Error(`${fault.part}.${fault.setting} is already ${String(good)}`);
    return {
      working,
      circuit: {
        ...working,
        components: working.components.map((c) =>
          c === component ? { ...c, settings: { ...c.settings, [fault.setting]: fault.value } } : c,
        ),
      },
      answer: { type: 'component', id: fault.part },
      fix: { type: 'setting', setting: fault.setting, value: good },
    };
  }
  if (fault.type === 'extraWire') {
    const index = working.wires.length;
    const wire: Wire = {
      id: wireId(index),
      from: endRef(fault.link[0]),
      to: endRef(fault.link[1]),
      bendPoints: [],
      colour: wireColourFor(spec, fault.link, index),
    };
    return {
      working,
      circuit: { ...working, wires: [...working.wires, wire] },
      answer: { type: 'wire', id: wire.id },
      fix: { type: 'removeWire' },
    };
  }
  const index = spec.wires.findIndex((w) => w[0] === fault.link[0] && w[1] === fault.link[1]);
  if (index < 0) throw new Error(`no Wire ${fault.link.join('–')}`);
  const wire = working.wires[index]!;
  const good = endRef(fault.link[fault.end === 'from' ? 0 : 1]);
  if (good.type !== 'pin') throw new Error('only a Wire end on a Pin can move');
  const moved = { ...wire, [fault.end]: endRef(fault.wrong) };
  const pinRef = { componentId: good.componentId, pinId: good.pinId };
  return {
    working,
    circuit: { ...working, wires: working.wires.map((w) => (w === wire ? moved : w)) },
    answer: { type: 'wire', id: wire.id },
    fix:
      fault.end === 'from'
        ? { type: 'moveWire', fromPin: pinRef }
        : { type: 'moveWire', toPin: pinRef },
  };
}

export function buildQuiz(spec: QuizSpec): Built {
  const problems: string[] = [];
  const words = [section('title', spec.title), section('summary', spec.summary)];
  const questions = [];
  if (spec.questions.length < 4 || spec.questions.length > 9) problems.push('needs 4–9 questions');
  for (const q of spec.questions) {
    const where = `question "${q.id}"`;
    try {
      const broken = breakQuestion(q);
      const before = simulate(broken.working);
      if (!works(broken.working, before))
        problems.push(
          `${where}: the working Circuit doesn't work ${JSON.stringify(before.outputs)} ${before.faults.join(',')}`,
        );
      const faulty = simulate(broken.circuit);
      if (!misbehaves(broken.circuit, faulty) || works(broken.circuit, faulty))
        problems.push(`${where}: the fault doesn't break it ${JSON.stringify(faulty.outputs)}`);
      const mended = applyFix(broken);
      const fixed = simulate(mended);
      if (!works(mended, fixed))
        problems.push(
          `${where}: the fix doesn't mend it ${JSON.stringify(fixed.outputs)} ${fixed.faults.join(',')}`,
        );
      questions.push({
        id: q.id,
        circuit: serialise(broken.circuit),
        answer: broken.answer,
        fix: broken.fix,
      });
    } catch (error) {
      problems.push(`${where}: ${message(error)}`);
    }
    words.push(section(`question:${q.id}`, q.question));
    words.push(section(`hint:${q.id}`, q.hint));
    words.push(section(`explain:${q.id}`, q.explain));
  }
  const json = { id: spec.id, type: 'spot-the-fault', topic: TOPIC, requires: [], questions };
  const parsed = parseItem('quizzes', { ...json, order: 0 });
  if (!parsed.ok) problems.push(...parsed.errors);
  return { id: spec.id, json, markdown: words.join('\n'), problems };
}

/** Every item, by kind, in order. */
export function buildAll(only: readonly string[] = []) {
  const want = (id: string) => only.length === 0 || only.includes(id);
  return {
    templates: TEMPLATES.filter((s) => want(s.id)).map(buildTemplate),
    lessons: LESSONS.filter((s) => want(s.id)).map(buildLesson),
    missions: MISSIONS.filter((s) => want(s.id)).map(buildMission),
    quizzes: QUIZZES.filter((s) => want(s.id)).map(buildQuiz),
  };
}
