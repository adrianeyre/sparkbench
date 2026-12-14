import { resolve } from 'node:path';
import { selectsKind } from '../../src/model/checks/selectors';
import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import {
  LATE_QUIZ_SPECS,
  BACKFILL_QUIZ_SPECS,
  QUIZ_SPECS,
} from '../../scripts/quizzes/specs/index.ts';
import { misbehaves, simulate, works } from '../../scripts/quizzes/verify.ts';
import { parseItem } from '../../src/learning/content/schema';
import type {
  FindThePartQuiz,
  PredictOutputQuiz,
  Quiz,
  SpotTheFaultQuiz,
} from '../../src/learning/content/types';
import {
  measurementCheck,
  parseQuantity,
  predictionCorrect,
  PredictRound,
} from '../../src/learning/quiz/predict-output';
import { applyFix, SpotRound } from '../../src/learning/quiz/spot-the-fault';
import type { Component } from '../../src/model';
import type { PartSelector } from '../../src/model/checks/types';
import { liveMeasurement } from '../../src/model/checks';
import { builtInDefinitions as definitions } from '../../src/model/definitions';

/** #53 find-the-part, #84 spot-the-fault and #85 predict-the-output Quizzes: every one of each type. */
const ROOT = resolve(import.meta.dirname, '../..');
const folders = readContent(ROOT).filter((i) => i.kind === 'quizzes');

const loaded = folders.map((folder) => {
  const parsed = parseItem('quizzes', folder.json);
  if (!parsed.ok) throw new Error(`${folder.id}: ${parsed.errors.join('; ')}`);
  return { quiz: parsed.value as Quiz, raw: folder.json as Record<string, unknown> };
});
const ofType = <T extends Quiz>(type: Quiz['type']) =>
  loaded.filter((l) => l.quiz.type === type) as { quiz: T; raw: Record<string, unknown> }[];

/** Whether a Component matches a check's part selector (kind, and Settings in band). */
function matches(c: Component, part: PartSelector): boolean {
  if (!selectsKind(part, c.definitionId)) return false;
  return Object.entries(part.settings ?? {}).every(([key, constraint]) => {
    const value = c.settings[key];
    if ('oneOf' in constraint) return constraint.oneOf.includes(value as string | boolean);
    return (
      typeof value === 'number' &&
      (constraint.min === undefined || value >= constraint.min) &&
      (constraint.max === undefined || value <= constraint.max)
    );
  });
}

describe('every Quiz', () => {
  it('has a distinct order', () => {
    const orders = loaded.map((l) => l.quiz.order);
    expect(new Set(orders).size).toBe(orders.length);
  });

  it('asks a sensible number of questions', () => {
    for (const { quiz } of loaded) {
      // Board Quizzes ask about every Board feature (#182) or have no questions (#183).
      if (quiz.type === 'find-the-feature' || quiz.type === 'rebuild-board') continue;
      const count = quiz.type === 'colour-bands' ? quiz.questionCount : quiz.questions.length;
      expect(count, quiz.id).toBeGreaterThanOrEqual(quiz.type === 'colour-bands' ? 3 : 4);
      if (quiz.type !== 'colour-bands') expect(count, quiz.id).toBeLessThanOrEqual(9);
    }
  });

  it('the generator wrote every spec, and nothing else is generated', () => {
    const ids = new Set(loaded.map((l) => l.quiz.id));
    for (const spec of [...QUIZ_SPECS, ...LATE_QUIZ_SPECS, ...BACKFILL_QUIZ_SPECS])
      expect(ids, spec.id).toContain(spec.id);
  });
});

describe('find-the-part Quizzes (#53)', () => {
  for (const { quiz } of ofType<FindThePartQuiz>('find-the-part')) {
    it(`"${quiz.id}": each question names its answer’s kind, and only one part is that kind`, () => {
      for (const q of quiz.questions) {
        const answer = quiz.circuit.components.find((c) => c.id === q.answer);
        expect(answer, q.id).toBeDefined();
        expect(answer!.definitionId).toBe(q.id);
        expect(quiz.circuit.components.filter((c) => c.definitionId === q.id)).toHaveLength(1);
      }
    });
  }
});

describe('spot-the-fault Quizzes (#84)', () => {
  const quizzes = ofType<SpotTheFaultQuiz>('spot-the-fault');

  it('there are many, and between them they use every kind of answer and fix', () => {
    expect(quizzes.length).toBeGreaterThan(20);
    const questions = quizzes.flatMap((q) => q.quiz.questions);
    expect(new Set(questions.map((q) => q.answer.type))).toEqual(new Set(['wire', 'component']));
    expect(new Set(questions.map((q) => q.fix.type))).toEqual(
      new Set(['removeWire', 'moveWire', 'reverse', 'setting', 'movePins']),
    );
    // Household wiring (#197): a Wire between Components on the Bench moves to another Pin.
    expect(questions.some((q) => q.fix.type === 'moveWire' && (q.fix.fromPin ?? q.fix.toPin))).toBe(
      true,
    );
  });

  for (const { quiz } of quizzes)
    describe(quiz.id, () => {
      for (const question of quiz.questions) {
        it(`"${question.id}": the marked fault really breaks the Circuit in the solver, and fixing it works`, () => {
          const faulty = simulate(question.circuit);
          expect(
            misbehaves(question.circuit, faulty),
            'the Circuit as shown should misbehave',
          ).toBe(true);
          expect(works(question.circuit, faulty)).toBe(false);
          const repaired = applyFix(question);
          const fixed = simulate(repaired);
          expect(
            works(repaired, fixed),
            `fixing ${question.answer.type} "${question.answer.id}" should make it work: ${JSON.stringify(
              { outputs: fixed.outputs, faults: fixed.faults },
            )}`,
          ).toBe(true);
        });
      }
    });

  it('scores only first-try answers; a wrong click shows the hint', () => {
    const quiz = quizzes.find((q) => q.quiz.id === 'spot-the-fault')!.quiz;
    const round = new SpotRound(quiz.questions);
    const [first, second] = quiz.questions;
    expect(round.answerWith(first!.answer)).toEqual({ correct: true, finished: false });
    expect(round.answerWith({ type: 'component', id: 'battery' })).toEqual({ correct: false });
    expect(round.hinted).toBe(true);
    round.answerWith(second!.answer);
    expect(round.results).toEqual([true, false]);
    expect(round.score).toBe(1);
  });
});

describe('predict-the-output Quizzes (#85)', () => {
  /**
   * A hand calculation for each question (Ohm's law, a divider, ~1.8 V across
   * a red LED). Not the answer the Quiz uses (that comes from the Run): this
   * checks each question is fair, i.e. the worked explanation lands in the band.
   * Generated Quizzes carry theirs in their spec (`scripts/quizzes/specs/`).
   */
  const byHand: Record<string, Record<string, number>> = {
    'predict-the-output': {
      'divider-third': 3,
      'led-current': (9 - 1.8) / 470,
      'ohms-law': 0.006,
      'series-current': 9 / 3200,
      'led-voltage': 1.75,
      'resistor-voltage': 3,
      'divider-point': 8,
    },
  };
  for (const spec of [...QUIZ_SPECS, ...LATE_QUIZ_SPECS, ...BACKFILL_QUIZ_SPECS])
    if (spec.type === 'predict-output')
      byHand[spec.id] = Object.fromEntries(spec.questions.map((q) => [q.id, q.byHand]));

  for (const { quiz, raw } of ofType<PredictOutputQuiz>('predict-output'))
    describe(quiz.id, () => {
      it('stores no answers (the solver works them out)', () => {
        for (const q of raw.questions as Record<string, unknown>[])
          expect(Object.keys(q).sort()).toEqual(['circuit', 'id', 'target', 'tolerance']);
      });

      for (const question of quiz.questions) {
        it(`"${question.id}": the solver computes the answer, and the worked answer is within the band`, () => {
          const target = question.target;
          const part = 'part' in target ? target.part : 'part' in target.at ? target.at.part : null;
          if (part)
            expect(
              question.circuit.components.filter((c) => matches(c, part)),
              'the target should pick out exactly one part',
            ).toHaveLength(1);
          const run = simulate(question.circuit, 0.02);
          expect(run.broken, `the Circuit should not Fault: ${run.faults.join(', ')}`).toBe(false);
          const live = liveMeasurement(measurementCheck(target), {
            circuit: question.circuit,
            definitions,
            samples: run.samples,
          });
          const actual = live?.value;
          expect(actual, 'the solver should measure a value').toBeTypeOf('number');
          expect(Math.abs(actual!)).toBeGreaterThan(0);
          const hand = byHand[quiz.id]?.[question.id];
          expect(hand, 'every question needs a hand calculation').toBeDefined();
          expect(predictionCorrect(hand!, actual!, question.tolerance)).toBe(true);
          // Far outside the band is wrong.
          expect(predictionCorrect(actual! * 2, actual!, question.tolerance)).toBe(false);
        });
      }
    });

  it('numeric input accepts units', () => {
    expect(parseQuantity('4.5 V', 'V')).toEqual({ ok: true, value: 4.5 });
    expect(parseQuantity('4.5V', 'V')).toEqual({ ok: true, value: 4.5 });
    expect(parseQuantity('4,5 v', 'V')).toEqual({ ok: true, value: 4.5 });
    expect(parseQuantity('20mA', 'A')).toEqual({ ok: true, value: 0.02 });
    expect(parseQuantity('20 mA', 'A')).toEqual({ ok: true, value: 0.02 });
    expect(parseQuantity('0.02 A', 'A')).toEqual({ ok: true, value: 0.02 });
    expect(parseQuantity('15 milliamps', 'A')).toEqual({ ok: true, value: 0.015 });
    expect(parseQuantity('250 µA', 'A')).toEqual({ ok: true, value: 0.00025 });
    expect(parseQuantity('250uA', 'A')).toEqual({ ok: true, value: 0.00025 });
    expect(parseQuantity('3', 'V')).toEqual({ ok: true, value: 3 });
    expect(parseQuantity('800 mV', 'V')).toEqual({ ok: true, value: 0.8 });
    expect(parseQuantity('20m', 'A')).toEqual({ ok: true, value: 0.02 });
  });

  it('refuses text that is not a value, and the wrong kind of unit', () => {
    expect(parseQuantity('', 'V')).toEqual({ ok: false, reason: 'empty' });
    expect(parseQuantity('about three', 'V')).toEqual({ ok: false, reason: 'notANumber' });
    expect(parseQuantity('20 mV', 'A')).toEqual({ ok: false, reason: 'wrongUnit' });
    expect(parseQuantity('4 A', 'V')).toEqual({ ok: false, reason: 'wrongUnit' });
    expect(parseQuantity('3 ohms', 'V')).toEqual({ ok: false, reason: 'notANumber' });
  });

  it('a prediction is right within the tolerance band', () => {
    expect(predictionCorrect(0.0145, 0.0153, 0.1)).toBe(true);
    expect(predictionCorrect(0.02, 0.0153, 0.1)).toBe(false);
    expect(predictionCorrect(0, 0, 0.1)).toBe(true);
  });

  it('counts first-try answers', () => {
    const round = new PredictRound(2);
    round.answer(true);
    round.answer(false); // ignored: already answered
    round.next();
    round.answer(false);
    round.next();
    expect(round.finished).toBe(true);
    expect(round.results).toEqual([true, false]);
    expect(round.score).toBe(1);
  });
});
