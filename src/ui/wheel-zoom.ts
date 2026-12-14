/**
 * Mouse-wheel zoom for the Schematic and PCB views. Framework-free and pure:
 * the views turn a wheel event into a new zoom level here, and the Schematic
 * works out where to scroll so the point under the pointer stays put.
 */

export interface ZoomRange {
  readonly min: number;
  readonly max: number;
}

/** Wheel delta in pixels for one notch of a line-based wheel (Firefox reports lines). */
const LINE_PIXELS = 16;
/** How fast the zoom follows the wheel: one 100 px notch zooms by about 16%. */
const SPEED = 0.0015;

/** A wheel event's vertical movement in pixels, whatever unit the browser reports it in. */
export function wheelPixels(deltaY: number, deltaMode: number, pagePixels = 800): number {
  if (deltaMode === 1) return deltaY * LINE_PIXELS;
  if (deltaMode === 2) return deltaY * pagePixels;
  return deltaY;
}

/** The zoom after a wheel movement of `pixels`: up (negative) zooms in, down zooms out. */
export function wheelZoom(current: number, pixels: number, range: ZoomRange): number {
  const next = current * Math.exp(-pixels * SPEED);
  return Math.min(range.max, Math.max(range.min, next));
}

/**
 * Where a scrolled view should scroll to after zooming from `from` to `to`
 * so the content under the pointer stays under it. `pointer` is the pointer's
 * offset inside the scrolling box, `scroll` its scroll offset before.
 */
export function anchoredScroll(scroll: number, pointer: number, from: number, to: number): number {
  return Math.max(0, ((scroll + pointer) / from) * to - pointer);
}
