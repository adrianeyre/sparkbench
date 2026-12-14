import { afterEach, describe, expect, it, vi } from 'vitest';

import { builtInDefinitions as definitions } from '../model/definitions';
import { createCircuitStore } from '../model/store';
import { createHistory } from '../model/commands/history';
import type { MeasurementSample } from '../model/checks/types';
import { onBoard } from '../model/testing/builders';
import { loadContent, listContent } from './content/loader';
import type { FindThePartQuiz, Mission } from './content/types';
import { renderMarkdown, renderMaths } from './markdown/render';
import { MissionSession, type MissionEvent } from './mission/session';
import {
  awardBadges,
  emptyProgress,
  migrateProgress,
  recordCompletion,
  topicCounts,
  unlockState,
} from './progress/record';
import {
  answerMatches,
  decodeBands,
  encodeBands,
  explainBands,
  generateQuestions,
  parseResistance,
  QUIZ_VALUES,
} from './quiz/colour-bands';
import { FindThePartRound, scoreAttempts } from './quiz/find-the-part';

const { item: lightAnLed } = await loadContent('missions', 'light-an-led');
const mission = lightAnLed as Mission;

function session(samples: MeasurementSample[] = []) {
  const store = createCircuitStore(mission.circuit);
  const history = createHistory(store);
  const s = new MissionSession({ mission, store, definitions, samples: () => samples });
  const events: MissionEvent[] = [];
  s.subscribe((e) => events.push(e));
  return { store, history, s, events, samples };
}

const resistor = (holes: Record<string, string>, resistance = 220) =>
  onBoard('r', 'resistor', holes, { resistance });

const ledSample = (current: number): MeasurementSample => ({
  time: 0.05,
  nodeVoltages: {},
  elements: { 'led/d': { voltage: 1.9, current } },
});

describe('Mission state machine (#48)', () => {
  afterEach(() => vi.useRealTimers());

  it('advances when a model change makes the Step pass, then completes after a good Run', () => {
    const { history, s, events, samples } = session();
    expect(s.snapshot.index).toBe(0);
    history.apply({ type: 'addComponent', component: resistor({ '1': 'i10', '2': 'i14' }) });
    expect(events).toContainEqual({ type: 'step-changed', index: 1 });
    expect(s.snapshot.step?.id).toBe('run-it');
    // The measurement Step needs a Run: model changes alone don't pass it.
    expect(s.currentNeedsRun).toBe(true);
    samples.push(ledSample(0.015));
    s.evaluate('run');
    expect(s.snapshot.completed).toBe(true);
    expect(events.at(-1)).toEqual({ type: 'mission-completed', missionId: 'light-an-led' });
  });

  it('accepts the Step in different Holes than the Ghost hint', () => {
    const { history, s } = session();
    history.apply({ type: 'addComponent', component: resistor({ '1': 'g10', '2': 'g14' }) });
    expect(s.snapshot.index).toBe(1);
  });

  it('shows the mapped hint after a Run that fails the check, and clears it when it passes', () => {
    const { history, s, events, samples } = session();
    history.apply({ type: 'addComponent', component: resistor({ '1': 'i10', '2': 'i14' }) });
    samples.push(ledSample(0.031));
    s.evaluate('run');
    expect(s.snapshot.feedback).toBe('too-bright');
    expect(events).toContainEqual({ type: 'feedback', reason: 'too-bright' });
    samples.push(ledSample(0.012));
    s.evaluate('run');
    expect(s.snapshot.completed).toBe(true);
  });

  it('back goes to the previous Step; the next change advances again', () => {
    const { history, s } = session();
    history.apply({ type: 'addComponent', component: resistor({ '1': 'i10', '2': 'i14' }) });
    s.back();
    expect(s.snapshot.index).toBe(0);
    history.apply({ type: 'changeSetting', componentId: 'r', settingId: 'resistance', value: 470 });
    expect(s.snapshot.index).toBe(1);
    s.back();
    s.back();
    expect(s.snapshot.index).toBe(0);
  });

  it('re-evaluates on model change events, not by polling', () => {
    vi.useFakeTimers();
    const setInterval = vi.spyOn(globalThis, 'setInterval');
    const setTimeout = vi.spyOn(globalThis, 'setTimeout');
    const { history, s } = session();
    const evaluate = vi.spyOn(s, 'evaluate');
    vi.advanceTimersByTime(10_000);
    expect(evaluate).not.toHaveBeenCalled();
    history.apply({ type: 'addComponent', component: resistor({ '1': 'a1', '2': 'a5' }) });
    expect(evaluate).toHaveBeenCalledTimes(1);
    expect(evaluate).toHaveBeenCalledWith('model');
    expect(setInterval).not.toHaveBeenCalled();
    expect(setTimeout).not.toHaveBeenCalled();
  });

  it('stops listening when disposed', () => {
    const { history, s } = session();
    s.dispose();
    history.apply({ type: 'addComponent', component: resistor({ '1': 'i10', '2': 'i14' }) });
    expect(s.snapshot.index).toBe(0);
  });
});

describe('progress (#51, #52)', () => {
  const missions = listContent('missions');
  const date = '2026-12-08T10:00:00.000Z';

  it('completing Mission 1 unlocks Mission 2 according to the content rules', () => {
    const second = missions.find((m) => m.id === 'add-a-switch')!;
    expect(second.requires).toEqual(['missions/light-an-led']);
    expect(unlockState(second, emptyProgress())).toEqual({
      unlocked: false,
      missing: ['missions/light-an-led'],
    });
    const after = recordCompletion(emptyProgress(), 'missions', 'light-an-led', {
      score: 1,
      exam: false,
      date,
    });
    expect(unlockState(second, after)).toEqual({ unlocked: true, missing: [] });
  });

  it('migrates a version 1 record on load', () => {
    const v1 = { version: 1, missions: ['light-an-led'], lessons: ['ohms-law'] };
    const record = migrateProgress(v1);
    expect(record.version).toBe(2);
    expect(record.completed.missions['light-an-led']).toEqual({
      bestScore: 1,
      date: '',
      exam: false,
    });
    expect(record.completed.lessons['ohms-law']).toBeDefined();
    expect(record.completed.quizzes).toEqual({});
  });

  it('starts fresh from unreadable or future records', () => {
    expect(migrateProgress(null)).toEqual(emptyProgress());
    expect(migrateProgress({ version: 99 })).toEqual(emptyProgress());
    expect(migrateProgress({ version: 0 })).toEqual(emptyProgress());
  });

  it('a Mission completed in exam mode is stored with exam: true', () => {
    const record = recordCompletion(emptyProgress(), 'missions', 'light-an-led', {
      score: 1,
      exam: true,
      date,
    });
    expect(record.completed.missions['light-an-led']).toEqual({ bestScore: 1, date, exam: true });
    // A later practice run keeps the exam flag and the first date; the best score wins.
    const again = recordCompletion(record, 'missions', 'light-an-led', {
      score: 0,
      exam: false,
      date: 'x',
    });
    expect(again.completed.missions['light-an-led']).toEqual({ bestScore: 1, date, exam: true });
  });

  it('awards each badge once, honouring exam-only conditions', () => {
    const badges = listContent('badges').map((b) => ({ id: b.id, condition: b.condition! }));
    let record = recordCompletion(emptyProgress(), 'missions', 'light-an-led', {
      score: 1,
      exam: false,
      date,
    });
    const first = awardBadges(record, badges, date);
    expect(first.awarded).toEqual(['first-mission']);
    expect(awardBadges(first.record, badges, date).awarded).toEqual([]);
    record = recordCompletion(first.record, 'missions', 'add-a-switch', {
      score: 1,
      exam: true,
      date,
    });
    expect(awardBadges(record, badges, date).awarded).toEqual(['exam-ace']);
  });

  it('counts completions per topic', () => {
    const lessons = listContent('lessons');
    const record = recordCompletion(emptyProgress(), 'lessons', 'ohms-law', {
      score: 1,
      exam: false,
      date,
    });
    const basics = lessons.filter((l) => l.topic === 'basics').length;
    expect(basics).toBeGreaterThanOrEqual(3);
    expect(topicCounts(lessons, record, 'lessons').get('basics')).toEqual({
      done: 1,
      total: basics,
    });
    expect(topicCounts(lessons, emptyProgress(), 'lessons').get('basics')).toEqual({
      done: 0,
      total: basics,
    });
  });
});

describe('find-the-part Quiz scoring (#53)', () => {
  it('counts only first-try answers without hints', () => {
    expect(scoreAttempts([{ wrong: 0, hinted: false }])).toBe(1);
    expect(scoreAttempts([{ wrong: 1, hinted: false }])).toBe(0);
    expect(scoreAttempts([{ wrong: 0, hinted: true }])).toBe(0);
    expect(
      scoreAttempts([
        { wrong: 0, hinted: false },
        { wrong: 2, hinted: false },
        { wrong: 0, hinted: true },
        { wrong: 0, hinted: false },
      ]),
    ).toBe(2);
  });

  it('a round: right first time scores; wrong-then-right and hinted answers do not', async () => {
    const { item } = await loadContent('quizzes', 'find-the-part');
    const round = new FindThePartRound(item as FindThePartQuiz);
    expect(round.askedKind).toBe('capacitor');
    expect(round.answerWith(round.answer!)).toEqual({ correct: true, finished: false });
    expect(round.score).toBe(1);
    expect(round.askedKind).toBe('led');
    expect(round.answerWith('p4')).toEqual({ correct: false, clickedKind: 'resistor' });
    expect(round.answerWith(null)).toEqual({ correct: false, clickedKind: null });
    round.answerWith(round.answer!);
    expect(round.score).toBe(1);
    round.useHint();
    round.answerWith(round.answer!);
    expect(round.score).toBe(1);
    while (!round.finished) round.answerWith(round.answer!);
    expect(round.score).toBe(1 + (round.total - 3));
  });
});

describe('resistor colour-band Quiz (#54)', () => {
  it('parses every accepted format', () => {
    for (const text of ['4.7k', '4k7', '4700', '4.7 kΩ', '4.7kΩ', '4700 Ω', '4.7 K', '4700 ohms'])
      expect(parseResistance(text), text).toBe(4700);
    expect(parseResistance('1M')).toBe(1_000_000);
    expect(parseResistance('1M5')).toBe(1_500_000);
    expect(parseResistance('470R')).toBe(470);
    expect(parseResistance('4R7')).toBe(4.7);
    expect(parseResistance('10')).toBe(10);
    expect(parseResistance('.47k')).toBe(470);
  });

  it('rejects ambiguous input', () => {
    for (const text of [
      '',
      'k',
      '4.7m',
      '4m7',
      '4,7k',
      '4,700',
      '4k7k',
      '4.7.1k',
      '4.7k7',
      'abc',
      '4.7 kk',
      '-470',
      '0',
    ])
      expect(parseResistance(text), text).toBeNull();
  });

  it('every E12 value from 10 Ω to 1 MΩ encodes to bands that decode back to it', () => {
    expect(QUIZ_VALUES[0]).toBe(10);
    expect(QUIZ_VALUES.at(-1)).toBe(1_000_000);
    expect(QUIZ_VALUES).toHaveLength(12 * 5 + 1);
    for (const ohms of QUIZ_VALUES) expect(decodeBands(encodeBands(ohms)), String(ohms)).toBe(ohms);
  });

  it('explains each band', () => {
    expect(explainBands(encodeBands(4700))).toEqual([
      { role: 'digit', colour: 'yellow', digit: 4 },
      { role: 'digit', colour: 'violet', digit: 7 },
      { role: 'multiplier', colour: 'red', multiplier: 100 },
      { role: 'tolerance', colour: 'gold', percent: 5 },
    ]);
    expect(answerMatches('4k7', 4700)).toBe(true);
    expect(answerMatches('47k', 4700)).toBe(false);
  });

  it('the same seed produces the same question sequence', () => {
    expect(generateQuestions(1234, 10)).toEqual(generateQuestions(1234, 10));
    expect(generateQuestions(1234, 10)).not.toEqual(generateQuestions(1235, 10));
    for (const v of generateQuestions(7, 50)) expect(QUIZ_VALUES).toContain(v);
  });
});

describe('Markdown and maths rendering (#57)', () => {
  it('escapes HTML and renders the supported Markdown', () => {
    const html = renderMarkdown(
      'Hello <script>alert(1)</script> **bold** and *em* and `x<y`\n\n- one\n- two\n\n### More\n1. first',
    );
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<em>em</em>');
    expect(html).toContain('<code>x&lt;y</code>');
    expect(html).toContain('<ul><li>one</li><li>two</li></ul>');
    expect(html).toContain('<h3>More</h3>');
    expect(html).toContain('<ol><li>first</li></ol>');
  });

  it('renders display maths as MathML', () => {
    expect(renderMaths('I = V / R')).toBe(
      '<math display="block"><mrow><mi>I</mi><mo>=</mo><mfrac><mi>V</mi><mi>R</mi></mfrac></mrow></math>',
    );
    expect(renderMaths('P = I^2 × R')).toContain('<msup><mi>I</mi><mn>2</mn></msup><mo>×</mo>');
    expect(renderMaths('V_R = 9 - 1.8')).toContain('<msub><mi>V</mi><mi>R</mi></msub>');
    expect(renderMaths('= = <b>')).toBe('<p><code>= = &lt;b&gt;</code></p>');
  });
});
