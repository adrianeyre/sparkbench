/**
 * The editor state behind value chips (#251, ADR-0086): which chips are in the
 * document and where. Only `@codemirror/state`, so it runs (and is tested) in
 * Node; the decorations and the popover are in `value-chips.ts`.
 *
 * Each typed change maps every chip's start through the edit and reads the
 * chip again there. One whose context or value no longer fits becomes plain
 * text for the rest of the session. A change from outside the editor (Undo,
 * Redo, a new Program) is marked with `resyncChips`, and the chips are found
 * again from scratch, so an Undo brings a chip back with its value.
 */
import { Annotation, StateEffect, StateField, type EditorState } from '@codemirror/state';
import { readChipAt, resolveChips, type PlacedChip, type ValueChip } from '../../model/value-chips';

/** Marks a transaction that replaced the document from outside: chips are found again. */
export const resyncChips = Annotation.define<boolean>();

/** New chip specs for the Program (another Template opened on the same Board). */
export const setChipSpecs = StateEffect.define<readonly ValueChip[]>();

interface ChipsValue {
  readonly specs: readonly ValueChip[];
  readonly placed: readonly PlacedChip[];
}

/** The chip state, starting from the specs saved with the Program. */
export function chipsField(initial: readonly ValueChip[]): StateField<ChipsValue> {
  return StateField.define<ChipsValue>({
    create: (state) => ({ specs: initial, placed: resolveChips(state.doc, initial) }),
    update(value, tr) {
      let specs = value.specs;
      for (const effect of tr.effects) if (effect.is(setChipSpecs)) specs = effect.value;
      if (specs !== value.specs || tr.annotation(resyncChips))
        return { specs, placed: resolveChips(tr.state.doc, specs) };
      if (!tr.docChanged) return value;
      const placed: PlacedChip[] = [];
      for (const p of value.placed) {
        // A start that stays before text typed at it, so typing over a value keeps the chip.
        const from = tr.changes.mapPos(p.from, -1);
        const next = readChipAt(tr.state.doc, from, p.chip);
        const last = placed[placed.length - 1];
        if (next && (!last || next.from >= last.to)) placed.push(next);
      }
      return { specs, placed };
    },
  });
}

/** The chips in the document now (empty when the field isn't installed). */
export function placedChips(
  state: EditorState,
  field: StateField<ChipsValue>,
): readonly PlacedChip[] {
  return state.field(field, false)?.placed ?? [];
}
