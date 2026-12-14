/**
 * The link between value chips and the Bench (#251): the Component a chip
 * under the pointer (or the cursor, or an open chip) affects is ringed on the
 * Bench, and the chips of a Component hovered on the Bench are drawn linked in
 * the code editor. View state only, like the other Bench aids (ADR-0037).
 */
class ValueChipLink {
  /** The Component of the chip being pointed at, edited or opened in the code. */
  fromCode = $state<string | null>(null);
  /** The Component under the pointer on the Bench. */
  fromBench = $state<string | null>(null);
}

export const valueChipLink = new ValueChipLink();
