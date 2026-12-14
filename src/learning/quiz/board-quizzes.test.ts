import { describe, expect, it } from 'vitest';
import { listContent } from '../content/entries';
import { loadContent } from '../content/loader';
import { definitions } from '../../model';
import { featureQuestions, FindTheFeatureRound } from './find-the-feature';
import { rebuildParts, RebuildRound } from './rebuild-board';

const BOARDS = definitions.components().filter((d) => d.boardBody);

describe('Find the part on a board (#182)', () => {
  const quizzes = listContent('quizzes').filter((q) => q.type === 'find-the-feature');

  it('has one Quiz per board, in the Microcontroller boards topic', async () => {
    const boards: string[] = [];
    for (const entry of quizzes) {
      expect(entry.topic).toBe('microcontroller-boards');
      const { item } = await loadContent('quizzes', entry.id, 'en');
      if (item.type === 'find-the-feature') boards.push(item.board);
    }
    expect(boards.sort()).toEqual(BOARDS.map((d) => d.id).sort());
  });

  it.each(BOARDS.map((d) => [d.id, d] as const))(
    '%s: the Quiz asks about every Board feature it has',
    (_id, def) => {
      const asked = featureQuestions(def).map((f) => f.id);
      expect(asked).toEqual(def.boardBody!.features.map((f) => f.id));
      expect(new Set(asked).size).toBe(asked.length);
      const round = new FindTheFeatureRound(def);
      const seen: string[] = [];
      while (!round.finished) {
        seen.push(round.asked!.id);
        round.answerWith(round.asked!.id);
      }
      expect(seen).toEqual(asked);
    },
  );

  it('only first-try, hint-free answers score', () => {
    const round = new FindTheFeatureRound(definitions.requireComponent('uno-board'));
    const first = round.asked!.id;
    expect(round.answerWith(first)).toMatchObject({ correct: true });
    // A hint first: right, but no score.
    round.useHint();
    round.answerWith(round.asked!.id);
    // Wrong first: right second time, but no score.
    const wrong = round.answerWith(first);
    expect(wrong).toMatchObject({ correct: false, clicked: { id: first } });
    expect(round.answerWith(null)).toEqual({ correct: false, clicked: null });
    round.answerWith(round.asked!.id);
    expect(round.score).toBe(1);
    expect(round.results).toEqual([true, false, false]);
  });
});

describe('Rebuild the board (#183)', () => {
  const nano = definitions.requireComponent('microcontroller');

  it('puts every Board feature with leads in the tray', () => {
    for (const def of BOARDS) {
      const parts = rebuildParts(def);
      expect(parts.length).toBeGreaterThan(0);
      expect(parts.map((p) => p.feature.id)).toEqual(
        def.boardBody!.features.filter((f) => f.leads).map((f) => f.id),
      );
    }
    const round = new RebuildRound(nano);
    expect(round.tray.map((p) => p.feature.id)).toEqual(round.parts.map((p) => p.feature.id));
  });

  it('refuses a chip placed the wrong way round, with the reason', () => {
    const round = new RebuildRound(nano);
    const chip = round.parts.find((p) => p.feature.kind === 'chip')!;
    expect(chip.polarised).toBe(true);
    expect(round.place(chip.feature.id, chip.feature.id, true)).toEqual({
      ok: false,
      reason: 'reversed',
    });
    expect(round.footprintOf(chip.feature.id)).toBeNull();
    expect(round.place(chip.feature.id, chip.feature.id, false)).toEqual({ ok: true });
    expect(round.footprintOf(chip.feature.id)).toBe(chip.feature.id);
  });

  it("refuses another part's footprint, and a footprint already taken", () => {
    const round = new RebuildRound(nano);
    const [a, b] = round.parts;
    expect(round.place(a!.feature.id, b!.feature.id, false)).toEqual({
      ok: false,
      reason: 'wrongPlace',
      other: b!.feature.id,
    });
    round.place(b!.feature.id, b!.feature.id, false);
    expect(round.place(a!.feature.id, b!.feature.id, false)).toMatchObject({ reason: 'taken' });
  });

  it('a part that is not polarised may go either way round', () => {
    const round = new RebuildRound(nano);
    const loose = round.parts.find((p) => !p.polarised)!;
    expect(round.place(loose.feature.id, loose.feature.id, true)).toEqual({ ok: true });
  });

  it('is done when every part is placed and every joint soldered', () => {
    const round = new RebuildRound(nano);
    expect(round.solder(round.parts[0]!.feature.id)).toBe(false);
    for (const part of round.parts) {
      expect(round.place(part.feature.id, part.feature.id, false)).toEqual({ ok: true });
    }
    expect(round.finished).toBe(false);
    const first = round.parts[0]!.feature.id;
    expect(round.solder(first)).toBe(true);
    expect(round.lift(first)).toBe(false);
    for (const part of round.parts) round.solderAll(part.feature.id);
    expect(round.solderedCount).toBe(round.jointCount);
    expect(round.finished).toBe(true);
  });
});
