import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { missionCircuits, playStep } from '../../scripts/household/bench.ts';
import { layoutBench } from '../../scripts/household/layout.ts';
import {
  breakQuestion,
  LESSONS,
  MISSIONS,
  QUIZZES,
  TEMPLATES,
} from '../../scripts/household/build.ts';
import { SAFETY_NOTE } from '../../scripts/household/specs/parts.ts';
import { misbehaves, simulate, works } from '../../scripts/quizzes/verify.ts';
import { parseSections } from '../../src/learning/content/markdown';
import { parseItem } from '../../src/learning/content/schema';
import type {
  ContentKind,
  Lesson,
  Mission,
  SpotTheFaultQuiz,
  Template,
} from '../../src/learning/content/types';
import { applyFix } from '../../src/learning/quiz/spot-the-fault';
import { householdComponents } from '../../src/model/definitions/household';
import { householdFittingComponents } from '../../src/model/definitions/household-fittings';
import { runCircuit } from '../../src/sim/testing/run-circuit';

/**
 * The Household wiring Topic (#197, #198, #200-#202), written by
 * `scripts/generate-household.ts` from `scripts/household/specs/`: each
 * Mission Step and each Spot-the-fault question is played against the real
 * solver from what is in `content/`, and every Lesson carries the safety note.
 */
const ROOT = resolve(import.meta.dirname, '../..');
const TOPIC = 'household-wiring';
const folders = readContent(ROOT);

function load<T>(kind: ContentKind, id: string): T {
  const folder = folders.find((f) => f.kind === kind && f.id === id);
  if (!folder) throw new Error(`no ${kind}/${id}`);
  const parsed = parseItem(kind, folder.json);
  if (!parsed.ok) throw new Error(`${kind}/${id}: ${parsed.errors.join('; ')}`);
  return parsed.value as T;
}

const inTopic = (kind: ContentKind) =>
  folders.filter((f) => f.kind === kind && (f.json as { topic?: string }).topic === TOPIC);

describe('the Household wiring Topic (#197)', () => {
  it('has the Lessons, Missions and Spot-the-fault Quizzes the issues ask for', () => {
    // About 12 Lessons, 6 Missions and 6 Quizzes (#197), more for #198 and #202.
    expect(LESSONS.filter((l) => l.issue === 197)).toHaveLength(12);
    expect(MISSIONS.filter((m) => m.issue === 197)).toHaveLength(6);
    expect(QUIZZES.filter((q) => q.issue === 197)).toHaveLength(6);
    expect(LESSONS.filter((l) => l.issue === 198).length).toBeGreaterThanOrEqual(7);
    expect(MISSIONS.filter((m) => m.issue === 198).length).toBeGreaterThanOrEqual(2);
    expect(QUIZZES.filter((q) => q.issue === 198).length).toBeGreaterThanOrEqual(1);
    expect(LESSONS.filter((l) => l.issue === 202).length).toBeGreaterThanOrEqual(2);
    expect(MISSIONS.filter((m) => m.issue === 202).length).toBeGreaterThanOrEqual(1);
    expect(QUIZZES.filter((q) => q.issue === 202).length).toBeGreaterThanOrEqual(1);
    // Heat and thermostats (#200), solar and backup power (#201).
    expect(LESSONS.filter((l) => l.issue === 200)).toHaveLength(5);
    expect(MISSIONS.filter((m) => m.issue === 200)).toHaveLength(5);
    expect(QUIZZES.filter((q) => q.issue === 200)).toHaveLength(1);
    expect(LESSONS.filter((l) => l.issue === 201)).toHaveLength(4);
    expect(MISSIONS.filter((m) => m.issue === 201)).toHaveLength(4);
    expect(QUIZZES.filter((q) => q.issue === 201)).toHaveLength(1);
    // More household fittings (#291).
    expect(MISSIONS.filter((m) => m.issue === 291)).toHaveLength(7);
    expect(QUIZZES.filter((q) => q.issue === 291)).toHaveLength(1);
    expect(MISSIONS.map((m) => m.title)).toEqual(
      expect.arrayContaining(['Interlinked smoke alarms', 'Wire a ceiling rose']),
    );
  });

  it('gives every household fitting (#291) a Template and a Mission Step that checks for it by name', () => {
    const used = new Set(
      TEMPLATES.flatMap((t) =>
        load<Template>('templates', t.id).circuit.components.map((c) => c.definitionId),
      ),
    );
    const checked = JSON.stringify(MISSIONS.flatMap((m) => m.steps.map((s) => s.check)));
    for (const d of householdFittingComponents) {
      expect(used, d.id).toContain(d.id);
      expect(checked, d.id).toContain(`"kind":"${d.id}"`);
    }
  });

  it('ends every #291 Mission with the safety note', () => {
    for (const m of MISSIONS.filter((s) => s.issue === 291))
      expect(m.complete, m.id).toMatch(/Never work on real mains wiring/);
  });

  it('the generator wrote every spec, and nothing else is in the Topic', () => {
    expect(
      inTopic('lessons')
        .map((f) => f.id)
        .sort(),
    ).toEqual(LESSONS.map((s) => s.id).sort());
    expect(
      inTopic('missions')
        .map((f) => f.id)
        .sort(),
    ).toEqual(MISSIONS.map((s) => s.id).sort());
    expect(
      // Predict-output Quizzes for the breadboard parts come from the generic generator (#300).
      inTopic('quizzes')
        .filter((f) => (f.json as { type: string }).type === 'spot-the-fault')
        .map((f) => f.id)
        .sort(),
    ).toEqual(QUIZZES.map((s) => s.id).sort());
    expect(
      inTopic('templates')
        .map((f) => f.id)
        .sort(),
    ).toEqual(TEMPLATES.map((s) => s.id).sort());
    for (const f of inTopic('quizzes')) {
      const type = (f.json as { type: string }).type;
      expect(['spot-the-fault', 'predict-output']).toContain(type);
    }
  });

  it('its Templates use every household Component, with the stairs, corridor, consumer unit and dimmer among them', () => {
    const used = new Set(
      TEMPLATES.flatMap((t) =>
        load<Template>('templates', t.id).circuit.components.map((c) => c.definitionId),
      ),
    );
    for (const d of householdComponents) expect(used, d.id).toContain(d.id);
    for (const id of [
      'stairs-lighting',
      'corridor-lighting',
      'consumer-unit-three-circuits',
      'dimmer-lamp',
      'timed-stair-light',
      'motion-porch-light',
      'electricity-meter',
      'mains-doorbell',
      'fan-speeds',
      'tank-filler',
    ])
      expect(TEMPLATES.map((t) => t.id)).toContain(id);
  });

  it('lays household Components out on the Bench in front of the breadboard, Wires coloured by role', () => {
    const { circuit } = load<Template>('templates', 'consumer-unit-three-circuits');
    expect(circuit.boards).toEqual([
      { id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 },
    ]);
    for (const c of circuit.components) {
      expect(c.placement.type).toBe('bench');
      if (c.placement.type === 'bench') expect(c.placement.position.z).toBeGreaterThanOrEqual(60);
    }
    const colourOf = (a: string, b: string) =>
      circuit.wires.find(
        (w) =>
          w.from.type === 'pin' &&
          w.to.type === 'pin' &&
          `${w.from.componentId}.${w.from.pinId}` === a &&
          `${w.to.componentId}.${w.to.pinId}` === b,
      )?.colour;
    expect(colourOf('mains.L', 'consumer-unit.L')).toBe('#6b3a14');
    expect(colourOf('mains.N', 'consumer-unit.N')).toBe('#4433ee');
    expect(colourOf('mains.E', 'consumer-unit.E')).toBe('#9acd32');
  });

  it('the consumer unit Template trips only circuit 3’s MCB for a fault on circuit 3', () => {
    const run = runCircuit(load<Template>('templates', 'consumer-unit-three-circuits').circuit);
    run.until(0.2);
    expect(run.faults()).toEqual([]);
    run.setSetting('cooker', 'fault', 'liveToNeutral');
    run.until(0.4);
    expect(run.faults().map((f) => [f.kind, f.values.device])).toEqual([
      ['tripped', 'protection.mcb3'],
    ]);
    expect(run.run.lastCycle?.['lamp/filament']?.current).toBeGreaterThan(0.2);
    expect(run.run.lastCycle?.['kettle/element']?.current).toBeGreaterThan(8);
  });

  it('the stairs Template’s lamp changes whichever switch is flipped', () => {
    const run = runCircuit(load<Template>('templates', 'stairs-lighting').circuit);
    const lit = (t: number) => {
      run.until(t);
      return (run.run.lastCycle?.['lamp/filament']?.current ?? 0) > 0.2;
    };
    const start = lit(0.2);
    run.stimulus('top', 'on', true);
    expect(lit(0.4)).toBe(!start);
    run.stimulus('bottom', 'on', true);
    expect(lit(0.6)).toBe(start);
    run.stimulus('top', 'on', false);
    expect(lit(0.8)).toBe(!start);
  });
});

describe('Household wiring Lessons (#197, #198, #202)', () => {
  it('every Lesson in household-wiring shows the never-work-on-real-mains note in its overview', () => {
    const lessons = inTopic('lessons');
    expect(lessons.length).toBeGreaterThanOrEqual(20);
    for (const folder of lessons) {
      const { sections } = parseSections(folder.markdown.en ?? '');
      expect(sections.overview, folder.id).toContain(SAFETY_NOTE);
      expect(sections.overview!.startsWith(SAFETY_NOTE), folder.id).toBe(true);
    }
    expect(SAFETY_NOTE).toBe('Never work on real mains: this is a simulation.');
  });

  it('every Lesson links only to Missions and Quizzes that exist', () => {
    for (const spec of LESSONS) {
      const lesson = load<Lesson>('lessons', spec.id);
      for (const ref of lesson.related) {
        const [kind, id] = ref.split('/') as [ContentKind, string];
        expect(
          folders.some((f) => f.kind === kind && f.id === id),
          `${spec.id} → ${ref}`,
        ).toBe(true);
      }
    }
  });
});

describe('Household wiring Missions (#197, #198, #202)', () => {
  for (const spec of MISSIONS) {
    describe(spec.id, () => {
      const mission = load<Mission>('missions', spec.id);
      const circuits = missionCircuits(spec);
      const checks = mission.steps.map((s) => s.check);

      it('starts from the generated start Circuit, with no Ghost hints', () => {
        expect(mission.circuit).toEqual(circuits.stages[0]);
        expect(mission.steps.map((s) => s.id)).toEqual(spec.steps.map((s) => s.id));
        for (const step of mission.steps) expect(step.ghost).toEqual([]);
      });

      for (const [i, step] of spec.steps.entries()) {
        it(`${step.id}: Every Mission Step's check passes on its reference Circuit and fails on the Circuit before it`, () => {
          const outcome = playStep(spec, circuits, checks, i);
          expect(outcome.before.pass, 'the check on the Circuit before the Step').toBe(false);
          expect(outcome.passed, 'the check on the Step’s reference Circuit').toBe(true);
          expect(outcome.damaged).toEqual([]);
          expect(outcome.faults).toEqual([]);
        });
      }
    });
  }
});

describe('Household wiring Spot-the-fault Quizzes (#197, #198, #202)', () => {
  for (const spec of QUIZZES) {
    describe(spec.id, () => {
      const quiz = load<SpotTheFaultQuiz>('quizzes', spec.id);

      it('asks 4–9 questions', () => {
        expect(quiz.questions.length).toBeGreaterThanOrEqual(4);
        expect(quiz.questions.length).toBeLessThanOrEqual(9);
        expect(quiz.questions.map((q) => q.id)).toEqual(spec.questions.map((q) => q.id));
      });

      for (const [i, question] of quiz.questions.entries()) {
        it(`${question.id}: Every Spot-the-fault Quiz has exactly one fault that the solver reproduces`, () => {
          // The question is its working Circuit with one thing changed: its fix gives it back.
          const working = layoutBench(spec.questions[i]!.circuit);
          const repaired = applyFix(question);
          expect(repaired).toEqual(working);
          expect(question).toMatchObject({
            answer: breakQuestion(spec.questions[i]!).answer,
            fix: breakQuestion(spec.questions[i]!).fix,
          });
          // As given it misbehaves (trips, blows, shocks, burns out or stays off) …
          const faulty = simulate(question.circuit);
          expect(misbehaves(question.circuit, faulty)).toBe(true);
          expect(works(question.circuit, faulty)).toBe(false);
          // … and once fixed it works.
          const fixed = simulate(repaired);
          expect(works(repaired, fixed), fixed.faults.join(', ')).toBe(true);
        });
      }
    });
  }
});
