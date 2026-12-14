/**
 * The wiring and Hole cursors name a spot by Board and Hole. A terminal of a
 * Component standing on the Bench (a household wiring Component's screw
 * terminal, #192; a Robot chassis's, #206) has no Hole, so it goes by this
 * pretend Board, with `componentId:pinId` as its "Hole". (A header Pin of a
 * board on the Bench goes by `@<componentId>` and the Pin id, #166.) Kept
 * apart from the controller so the UI can read it without loading the 3D scene.
 */
export const BENCH_PINS = '@bench';
