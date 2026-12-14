import { describe, expect, it } from 'vitest';
import { componentsIn, localeTexts } from './content-plugin.ts';

const file = (components: object[], boards: object[] = []) => ({
  format: 'sparkbench-circuit',
  version: 1,
  circuit: { boards, components },
});

describe('content index: the parts an item uses (#79)', () => {
  it('lists each definition in the Circuit once, sorted', () => {
    const json = {
      circuit: file([
        { definitionId: 'resistor' },
        { definitionId: 'battery' },
        { definitionId: 'resistor' },
      ]),
    };
    expect(componentsIn(json)).toEqual(['battery', 'resistor']);
  });

  it('includes the Boards the Circuit sits on', () => {
    const json = { circuit: file([{ definitionId: 'led' }], [{ kind: 'breadboard' }]) };
    expect(componentsIn(json)).toEqual(['breadboard', 'led']);
  });

  it("looks in every question's Circuit in a Quiz", () => {
    const json = {
      type: 'predict-output',
      questions: [
        { circuit: file([{ definitionId: 'timer-555' }]) },
        { circuit: file([{ definitionId: 'ldr' }]) },
      ],
    };
    expect(componentsIn(json)).toEqual(['ldr', 'timer-555']);
  });

  it('includes the board a board Quiz is about', () => {
    expect(componentsIn({ type: 'rebuild-board', board: 'uno-board' })).toEqual(['uno-board']);
  });

  it('counts a colour-band Quiz as about the resistor', () => {
    expect(componentsIn({ type: 'colour-bands', questionCount: 10 })).toEqual(['resistor']);
  });

  it('is empty without a Circuit', () => {
    expect(componentsIn({})).toEqual([]);
  });
});

describe('content index texts per language (#214)', () => {
  it('collects one language’s titles and summaries by kind and id', () => {
    const texts = localeTexts(
      [
        {
          kind: 'missions',
          id: 'a',
          dir: 'content/missions/a',
          json: {},
          markdown: {
            en: '## title\n\nA\n\n## summary\n\nAs',
            de: '## title\n\nÄ\n\n## summary\n\nÄs',
          },
        },
        {
          kind: 'badges',
          id: 'b',
          dir: 'content/badges/b',
          json: {},
          markdown: { en: '## title\n\nB' },
        },
      ],
      'de',
    );
    expect(texts).toEqual({ 'missions/a': ['Ä', 'Äs'] });
  });
});
