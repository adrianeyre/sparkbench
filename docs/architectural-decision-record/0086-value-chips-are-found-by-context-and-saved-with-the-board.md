---
status: proposed
---

# Value chips are found by their context and saved with the board

Value chips (#251) let a beginner change a value in a sample Program (a delay, an angle, a threshold, a colour or an on/off level) with a slider, swatch, choice or switch, and see which Component on the Bench it affects. We had to decide where chips live, how a chip finds its value, and what happens when the learner types over it.

**A chip is data on the board, the value is only text.** A chip is an optional `valueChips` list on a microcontroller Board's Component (`src/model/value-chips.ts`): an id, a kind (`number`, `colour`, `choice`, `boolean`), a label and unit from closed lists (each has a translated message, so content carries no user-facing words), a range and step or options, and optionally the id of the Component it affects. The value is never stored in the chip: changing it edits the Program's text as an ordinary editor change, so Undo, the Program check and saving all work as they do for typing.

**Found by context, not position.** A chip says where its value is as `match: { before, occurrence }`: the value starts just after the n-th `before` (such as the second `delay(`). It is found again when the editor opens, after Undo or Redo and after a reload, and it survives the value changing. While the learner types, each chip's start is mapped through the edit and the chip is read again there; one whose context is gone, whose text no longer parses as its kind, or whose number leaves its range quietly becomes plain text. The text is never touched. A change from outside the editor (Undo, Redo, another Template) finds every chip again from scratch, so an Undo brings a chip back.

**Saved without a version change.** `valueChips` is optional, so the save format's `CURRENT_VERSION` doesn't change and no migration is needed, as for the Arena's goal zones ([ADR-0077](0077-goal-zones-in-the-arena-without-a-save-format-step.md)). Local saves and JSON exports keep chips. Share links leave them out to stay short ([ADR-0023](0023-compact-share-links-and-short-ids.md)): the Program is kept, only its chips are lost. Templates and Missions carry chips in their Circuit JSON, written from `valueChips` on a part in `scripts/templates/specs/` (or `chips` on a part in `scripts/boards/content.ts`). `pnpm content:check` checks that every chip finds a value in range in its Program and, in a Template, that its Component exists (a Mission's may name one the learner hasn't placed yet).

**Linked to the Bench as view state.** Hovering a chip (or putting the cursor in it, or opening it) rings its Component on the Bench with the scene's existing highlight rings; hovering that Component on the Bench draws its chips with a solid outline. This is view state (`src/ui/code/value-chip-link.svelte.ts`), never part of the Circuit or its history, like the other Bench aids (ADR-0037).

## Considered options

- **Chips as comments in the Program** (`delay(500); // chip: 50..2000`). Rejected: learners see and copy the markers, and editing the comment breaks the chip.
- **Chips only in Template and Mission content, looked up on load.** Rejected: a saved Circuit doesn't remember which Template it came from, so chips would vanish after a reload.
- **Chips by line and column.** Rejected: any edit above them moves them, and they can't be found again after Undo.

## Consequences

- When Programs hold several files (ADR-0083), chips apply to the entry file; a chip can gain an optional file name later without a version change.
- A chip's label is one of a fixed list; a new kind of value needs a message in every language first.
