import { describe, expect, it } from 'vitest';

import { builtInDefinitions as definitions } from '../../model/definitions';
import { serialise } from '../../model/persistence/serialise';
import { breadboardAt, circuit, onBench } from '../../model/testing/builders';
import { parseItem } from './schema';
import { validateContent, type RawItem } from './validate';

/** A Mission or Lesson Step may switch Pin callouts on (#252). */

const withBoard = serialise(
  circuit({ boards: [breadboardAt()], components: [onBench('uno', 'uno-board')] }),
);
const noBoard = serialise(circuit({ boards: [breadboardAt()] }));

const mission = (saved: unknown, pinCallouts?: unknown) => ({
  id: 'demo',
  order: 1,
  topic: 'microcontroller-boards',
  circuit: saved,
  steps: [
    {
      id: 'wire-it',
      check: { type: 'exists', reason: 'needs-led', part: { kind: 'led' } },
      ...(pinCallouts !== undefined && { pinCallouts }),
    },
  ],
});

const missionText = [
  '## title',
  'Demo',
  '## summary',
  'A demo.',
  '## complete',
  'Done!',
  '## step:wire-it',
  'Wire it.',
  '## tip:wire-it',
  'Use a Wire.',
  '## hint:needs-led',
  'You need an LED.',
].join('\n');

const lesson = (saved: unknown, pinCallouts?: unknown) => ({
  id: 'demo',
  order: 1,
  topic: 'microcontroller-boards',
  circuit: saved,
  ...(pinCallouts !== undefined && { pinCallouts }),
});

const lessonText = [
  '## title',
  'Demo',
  '## summary',
  'A demo.',
  '## overview',
  'An overview.',
  '## components',
  'Some parts.',
  '## circuit',
  'A circuit.',
  '## maths',
  'Some maths.',
].join('\n');

const raw = (kind: 'missions' | 'lessons', json: unknown): RawItem => ({
  kind,
  dir: `content/${kind}/demo`,
  id: 'demo',
  json,
  markdown: { en: kind === 'missions' ? missionText : lessonText },
});

const validate = (item: RawItem) => validateContent([item], { definitions });

describe('pin callouts in Mission Steps and Lessons (#252)', () => {
  it('a Mission Step may switch pin callouts on; it must be true or false', () => {
    const parsed = parseItem('missions', mission(withBoard, true));
    expect(parsed.ok && parsed.value.steps[0]!.pinCallouts).toBe(true);
    expect(parseItem('missions', mission(withBoard)).ok).toBe(true);
    expect(parseItem('missions', mission(withBoard, 'on')).ok).toBe(false);
  });

  it('a Lesson may switch pin callouts on', () => {
    const parsed = parseItem('lessons', lesson(withBoard, true));
    expect(parsed.ok && parsed.value.pinCallouts).toBe(true);
    expect(parseItem('lessons', lesson(withBoard, 1)).ok).toBe(false);
  });

  it('accepts pin callouts when there is a board to label', () => {
    expect(validate(raw('missions', mission(withBoard, true)))).toEqual([]);
    expect(validate(raw('lessons', lesson(withBoard, true)))).toEqual([]);
  });

  it('rejects pin callouts with no board in the Circuit or a Ghost hint', () => {
    expect(validate(raw('missions', mission(noBoard, true)))).toEqual([
      'content/missions/demo/demo.json: step "wire-it" switches on pin callouts, but there is no board to label',
    ]);
    expect(validate(raw('lessons', lesson(noBoard, true)))).toEqual([
      'content/lessons/demo/demo.json: switches on pin callouts, but there is no board to label',
    ]);
    // Off, or a board the learner places from a Ghost hint, is fine.
    expect(validate(raw('missions', mission(noBoard, false)))).toEqual([]);
    const ghosted = mission(noBoard, true);
    const step = {
      ...ghosted.steps[0]!,
      ghost: [{ type: 'benchComponent', definitionId: 'uno-board', x: -120, z: 0, rotation: 0 }],
    };
    // (A Step with a Ghost hint has no written tip.)
    expect(validate(raw('missions', { ...ghosted, steps: [step] }))).toEqual([
      'content/missions/demo/en.md: section "## tip:wire-it" refers to nothing in demo.json',
    ]);
  });
});
