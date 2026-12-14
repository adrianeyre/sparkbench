import {
  DEFAULT_LINE_WIDTH,
  type ArenaPoint,
  type MarkingColour,
} from '../../model/arena-markings';

/**
 * The arena editor's Floor marking tool (#236), shared by the editor's
 * controls and the Arena's pointer handling: the colour and width new
 * markings get, and the freehand line being painted. While `painting` is on,
 * dragging on the floor paints a line (one command when the pointer lets go),
 * and each click adds a point to `points`, which Finish turns into a line:
 * the single-pointer way to draw one.
 */
export const markingTool = $state<{
  colour: MarkingColour;
  /** Line width (m). */
  width: number;
  painting: boolean;
  /** Points clicked so far for the line being drawn. */
  points: ArenaPoint[];
}>({
  colour: 'black',
  width: DEFAULT_LINE_WIDTH,
  painting: false,
  points: [],
});

/** Stops painting and forgets the line being drawn. */
export function stopPainting(): void {
  markingTool.painting = false;
  markingTool.points = [];
}
