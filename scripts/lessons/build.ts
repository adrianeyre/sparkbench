/**
 * Builds each Lesson Circuit from its spec and checks it: it Runs without a
 * Fault (or with one, when that is the point), it does what its check says,
 * and its words have every section, render, resolve their live values and
 * read at Flesch-Kincaid grade 7 or below.
 */
import type { Circuit } from '../../src/model/circuit';
import { builtInDefinitions } from '../../src/model/definitions';
import { parseSections } from '../../src/learning/content/markdown';
import { checkTemplates } from '../../src/learning/content/validate';
import { renderMarkdown } from '../../src/learning/markdown/render';
import { runCircuit } from '../../src/sim/testing/run-circuit';
import { fleschKincaid, mainText } from '../readability';
import { layoutTemplate } from '../templates/layout';
import { LESSON_SPECS } from './index';
import { probe } from './probe';
import type { LessonSpec } from './types';

export interface BuiltLesson {
  readonly spec: LessonSpec;
  readonly circuit: Circuit | undefined;
  readonly deeper: readonly string[];
  readonly grade: number;
  readonly problems: readonly string[];
}

export { LESSON_SPECS };

const FIXED = ['title', 'summary', 'overview', 'components', 'circuit', 'maths'];
/** Phase 2 topics may use only the Phase 1 Components (see the Lesson tests). */
const PHASE_2_TOPICS = new Set(['basics', 'resistors', 'leds-and-diodes', 'switches-and-buttons']);
const PHASE_1 = new Set([
  'battery',
  'dc-supply',
  'ground',
  'resistor',
  'capacitor',
  'potentiometer',
  'led',
  'toggle-switch',
  'push-button',
]);

function lay(spec: LessonSpec): Circuit {
  if (spec.supply === null)
    return layoutTemplate({
      id: spec.id,
      topic: spec.topic,
      title: '',
      summary: '',
      run: '',
      supply: null,
      parts: spec.parts,
    });
  const supply = spec.supply ?? { def: 'battery', settings: { voltage: 9 } };
  const circuit = layoutTemplate({
    id: spec.id,
    topic: spec.topic,
    title: '',
    summary: '',
    run: '',
    supply: { def: supply.def, ...(supply.settings && { settings: supply.settings }) },
    parts: spec.parts,
  });
  const supplyId = supply.id ?? (supply.def === 'dc-supply' ? 'supply' : 'battery');
  if (spec.parts.some((p) => p.id === supplyId))
    throw new Error(`a part is called "${supplyId}", the supply's id`);
  return {
    ...circuit,
    components: circuit.components.map((c) => (c.id === 'supply' ? { ...c, id: supplyId } : c)),
  };
}

function checkWords(spec: LessonSpec, circuit: Circuit, problems: string[]): string[] {
  const { sections, problems: parse } = parseSections(spec.words);
  problems.push(...parse);
  for (const key of FIXED) if (!sections[key]?.trim()) problems.push(`words: no "## ${key}"`);
  const deeper: string[] = [];
  for (const key of Object.keys(sections)) {
    if (key.startsWith('deeper:')) deeper.push(key.slice('deeper:'.length));
    else if (!FIXED.includes(key)) problems.push(`words: unexpected "## ${key}"`);
  }
  for (const line of spec.words.split('\n')) {
    const display = /^\s*\$\$.*\$\$\s*$/.test(line);
    if (!display && line.includes('$')) problems.push(`words: inline $ in "${line}"`);
    if (display && !renderMarkdown(line.replace(/\{\{[^{}]*\}\}/g, '⟦1.00 V⟧')).includes('<math'))
      problems.push(`words: maths does not render: ${line}`);
  }
  const maths = sections.maths ?? '';
  problems.push(...checkTemplates(maths, circuit, builtInDefinitions));
  // Every live value has a number once the Circuit has Run.
  const p = probe(circuit);
  p.at(0.5);
  for (const match of maths.matchAll(/\{\{([^{}]+)\}\}/g)) {
    try {
      p.live(match[1]!);
    } catch (error) {
      problems.push(`words: ${(error as Error).message}`);
    }
  }
  return deeper;
}

export function buildLessons(only: readonly string[] = []): BuiltLesson[] {
  const out: BuiltLesson[] = [];
  const ids = new Set<string>();
  for (const spec of LESSON_SPECS) {
    if (ids.has(spec.id)) throw new Error(`Two Lesson specs are called "${spec.id}"`);
    ids.add(spec.id);
    if (only.length > 0 && !only.includes(spec.id) && !only.includes(spec.topic)) continue;
    const problems: string[] = [];
    let circuit: Circuit;
    try {
      circuit = lay(spec);
    } catch (error) {
      out.push({
        spec,
        circuit: undefined,
        deeper: [],
        grade: 0,
        problems: [`layout: ${(error as Error).message}`],
      });
      continue;
    }
    if (PHASE_2_TOPICS.has(spec.topic))
      for (const c of circuit.components)
        if (!PHASE_1.has(c.definitionId))
          problems.push(`${spec.topic} may only use Phase 1 Components, not "${c.definitionId}"`);
    try {
      const run = runCircuit(circuit);
      run.until(2);
      const faults = run.faults();
      if (spec.expectFault && faults.length === 0) problems.push('expected a Fault, but none');
      if (!spec.expectFault)
        for (const f of faults)
          problems.push(`fault: ${f.severity} ${f.kind} on ${f.components.join(', ')}`);
    } catch (error) {
      problems.push(`run: ${(error as Error).message}`);
    }
    if (spec.check) {
      try {
        const p = probe(circuit);
        spec.check(p);
        if (!spec.expectFault)
          for (const f of p.run.faults())
            problems.push(`check fault: ${f.severity} ${f.kind} on ${f.components.join(', ')}`);
      } catch (error) {
        problems.push(`check: ${(error as Error).message}`);
      }
    }
    let deeper: string[] = [];
    try {
      deeper = checkWords(spec, circuit, problems);
    } catch (error) {
      problems.push(`words: ${(error as Error).message}`);
    }
    const grade = fleschKincaid(mainText('lessons', spec.words)).grade;
    if (grade > 7) problems.push(`reads at grade ${grade.toFixed(1)}, above 7`);
    out.push({ spec, circuit, deeper, grade, problems });
  }
  return out;
}
