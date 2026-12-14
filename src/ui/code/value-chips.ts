/**
 * Value chips in the code editor (#251, ADR-0086): a CodeMirror extension that
 * draws each chip as a token with a dashed outline and an underline (so
 * colour is never the only cue), opens it on a click or Alt+Enter, links it to
 * its Component on the Bench while hovered or while the cursor is in it, and
 * changes the value as a normal editor transaction (so Undo works and the
 * Program is checked again).
 */
import { RangeSetBuilder, StateEffect, StateField, type Extension } from '@codemirror/state';
import { Decoration, EditorView, keymap, type DecorationSet } from '@codemirror/view';
import {
  chipAtPosition,
  formatChipValue,
  type PlacedChip,
  type ValueChip,
  type ValueChipValue,
} from '../../model/value-chips';
import { chipsField, placedChips } from './value-chips-state';

/** The Component hovered on the Bench: its chips are drawn linked. */
export const setLinkedComponent = StateEffect.define<string | null>();

const linkedField = StateField.define<string | null>({
  create: () => null,
  update(value, tr) {
    for (const effect of tr.effects) if (effect.is(setLinkedComponent)) value = effect.value;
    return value;
  },
});

export interface ValueChipOptions {
  /** The chips saved with the Program. */
  readonly chips: readonly ValueChip[];
  /** A chip's accessible name, e.g. "Delay, 500 milliseconds, value chip". */
  describe(placed: PlacedChip): string;
  /** Open a chip's control: by the keyboard (focus moves into it) or the mouse. */
  open(placed: PlacedChip, byKeyboard: boolean): void;
  /** The pointer moved onto a chip (its Component), or off one. */
  hover(componentId: string | null): void;
  /** The cursor moved into a chip, or out of every chip (null). */
  cursor(placed: PlacedChip | null): void;
}

export interface ValueChipsExtension {
  readonly extension: Extension;
  /** The chips in the editor now. */
  placed(view: EditorView): readonly PlacedChip[];
  /** Changes a chip's value in the text, as an ordinary edit. */
  change(view: EditorView, chipId: string, value: ValueChipValue): void;
}

export function valueChips(options: ValueChipOptions): ValueChipsExtension {
  const field = chipsField(options.chips);
  let lastCursor: string | null = null;

  const decorations = EditorView.decorations.compute(
    [field, linkedField, 'selection'],
    (state): DecorationSet => {
      const builder = new RangeSetBuilder<Decoration>();
      const linked = state.field(linkedField);
      const head = state.selection.main.head;
      for (const p of placedChips(state, field)) {
        const classes = ['cm-value-chip'];
        if (linked !== null && p.chip.componentId === linked) classes.push('cm-value-chip-linked');
        if (head >= p.from && head <= p.to) classes.push('cm-value-chip-active');
        builder.add(
          p.from,
          p.to,
          Decoration.mark({
            class: classes.join(' '),
            attributes: {
              'data-chip-id': p.chip.id,
              'data-testid': `value-chip-${p.chip.id}`,
              title: options.describe(p),
              ...(p.chip.kind === 'colour' && { style: `--chip-swatch: ${String(p.value)}` }),
            },
          }),
        );
      }
      return builder.finish();
    },
  );

  const chipOf = (view: EditorView, target: EventTarget | null): PlacedChip | undefined => {
    const element = target instanceof Element ? target.closest('[data-chip-id]') : null;
    if (!element) return undefined;
    const id = element.getAttribute('data-chip-id');
    return placedChips(view.state, field).find((p) => p.chip.id === id);
  };

  const extension: Extension = [
    field,
    linkedField,
    decorations,
    keymap.of([
      {
        key: 'Alt-Enter',
        run: (view) => {
          const placed = chipAtPosition(
            placedChips(view.state, field),
            view.state.selection.main.head,
          );
          if (!placed) return false;
          options.open(placed, true);
          return true;
        },
      },
    ]),
    EditorView.domEventHandlers({
      mousedown(event, view) {
        if (event.button !== 0) return false;
        const placed = chipOf(view, event.target);
        if (!placed) return false;
        event.preventDefault();
        view.dispatch({ selection: { anchor: placed.to } });
        options.open(placed, false);
        return true;
      },
      mouseover(event, view) {
        const placed = chipOf(view, event.target);
        options.hover(placed?.chip.componentId ?? null);
        return false;
      },
      mouseleave() {
        options.hover(null);
        return false;
      },
    }),
    EditorView.updateListener.of((update) => {
      if (!update.selectionSet && !update.docChanged && !update.focusChanged) return;
      const placed = update.view.hasFocus
        ? chipAtPosition(placedChips(update.state, field), update.state.selection.main.head)
        : undefined;
      const key = placed ? `${placed.chip.id}:${placed.text}` : null;
      if (key === lastCursor) return;
      lastCursor = key;
      options.cursor(placed ?? null);
    }),
  ];

  return {
    extension,
    placed: (view) => placedChips(view.state, field),
    change(view, chipId, value) {
      const placed = placedChips(view.state, field).find((p) => p.chip.id === chipId);
      if (!placed) return;
      const insert = formatChipValue(placed, value);
      if (insert === placed.text) return;
      view.dispatch({
        changes: { from: placed.from, to: placed.to, insert },
        selection: { anchor: placed.from + insert.length },
        userEvent: 'input.chip',
      });
    },
  };
}
