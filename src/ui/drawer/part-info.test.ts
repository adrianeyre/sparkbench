import { describe, expect, it } from 'vitest';
import type { IndexEntry } from '../../learning/content/types';
import { partUsage, usageTabs } from './part-info';

const entry = (
  kind: IndexEntry['kind'],
  id: string,
  components: string[],
  extra: Partial<IndexEntry> = {},
): IndexEntry => ({
  kind,
  id,
  order: 0,
  requires: [],
  components,
  titles: { en: `${id} (en)`, fr: `${id} (fr)` },
  summaries: {},
  ...extra,
});

const entries = {
  templates: [
    entry('templates', 'blinker', ['led', 'timer-555']),
    entry('templates', 'dimmer', ['led']),
  ],
  lessons: [entry('lessons', 'astable', ['timer-555']), entry('lessons', 'ohm', ['resistor'])],
  quizzes: [entry('quizzes', 'bands', ['resistor'], { type: 'colour-bands' })],
};

describe('part info: where a part is used', () => {
  it('lists the Templates, Lessons and Quizzes that use the exact part, in order', () => {
    const usage = partUsage('timer-555', entries, 'en');
    expect(usage.templates.map((t) => t.id)).toEqual(['blinker']);
    expect(usage.lessons.map((l) => l.id)).toEqual(['astable']);
    expect(usage.quizzes).toEqual([]);
  });

  it("gives titles in the reader's language and a Quiz's type", () => {
    expect(partUsage('resistor', entries, 'fr').quizzes).toEqual([
      { id: 'bands', title: 'bands (fr)', type: 'colour-bands' },
    ]);
  });

  it('shows only the tabs with something in them', () => {
    expect(usageTabs(partUsage('led', entries, 'en'))).toEqual(['templates']);
    expect(usageTabs(partUsage('resistor', entries, 'en'))).toEqual(['lessons', 'quizzes']);
    expect(usageTabs(partUsage('fuse', entries, 'en'))).toEqual([]);
  });
});
