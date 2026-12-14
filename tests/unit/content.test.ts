import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { builtInDefinitions } from '../../src/model/definitions';
import { phase1Components } from '../../src/model/definitions/components';
import { validateContent } from '../../src/learning/content/validate';
import { parseItem } from '../../src/learning/content/schema';

const ROOT = resolve(import.meta.dirname, '../..');
const items = readContent(ROOT);

describe('the content folder (#46)', () => {
  it('passes content validation', () => {
    expect(validateContent(items, { definitions: builtInDefinitions })).toEqual([]);
  });
});

describe('find-the-part Quiz set (#53)', () => {
  const folder = items.find((i) => i.kind === 'quizzes' && i.id === 'find-the-part')!;
  const parsed = parseItem('quizzes', folder.json);
  const quiz = parsed.ok && parsed.value.type === 'find-the-part' ? parsed.value : undefined;

  it('every answer id refers to a Component in its Circuit', () => {
    expect(quiz).toBeDefined();
    const ids = new Set(quiz!.circuit.components.map((c) => c.id));
    for (const q of quiz!.questions) expect(ids, q.id).toContain(q.answer);
  });

  it('asks for every Phase 1 Component, each question named after its answer kind', () => {
    const kinds = quiz!.questions.map(
      (q) => quiz!.circuit.components.find((c) => c.id === q.answer)!.definitionId,
    );
    expect(kinds.sort()).toEqual(phase1Components.map((d) => d.id).sort());
    for (const q of quiz!.questions)
      expect(quiz!.circuit.components.find((c) => c.id === q.answer)!.definitionId).toBe(q.id);
  });
});
