/**
 * Where the floating view-controls dock sits over the Bench: an offset from
 * the Bench's bottom-right corner in CSS pixels, so the default (a small gap
 * from that corner) stays put however the Bench is resized. Framework-free
 * and pure; the dock component remembers it in the saved layout (ADR-0060).
 */

export interface DockOffset {
  readonly right: number;
  readonly bottom: number;
}

export interface Size {
  readonly width: number;
  readonly height: number;
}

/** True for a stored offset that is two finite numbers. */
export function isDockOffset(value: unknown): value is DockOffset {
  if (typeof value !== 'object' || value === null) return false;
  const { right, bottom } = value as Record<string, unknown>;
  return (
    typeof right === 'number' &&
    Number.isFinite(right) &&
    typeof bottom === 'number' &&
    Number.isFinite(bottom)
  );
}

/**
 * Keeps the whole dock inside the Bench, at least `margin` pixels from each
 * edge. On a Bench too small for it, it keeps to the bottom-right corner.
 */
export function clampDock(offset: DockOffset, bench: Size, dock: Size, margin: number): DockOffset {
  const fit = (value: number, room: number) =>
    Math.round(Math.max(margin, Math.min(value, room - margin)));
  return {
    right: fit(offset.right, bench.width - dock.width),
    bottom: fit(offset.bottom, bench.height - dock.height),
  };
}

/**
 * The four corners in turn: bottom right (the default), bottom left, top
 * left, top right. Clicking the move handle without dragging goes to the next
 * one, so the dock can be moved with a single click as well as a drag.
 */
export function dockCorners(bench: Size, dock: Size, margin: number): DockOffset[] {
  const far = (room: number) => Math.max(margin, room - margin);
  const left = far(bench.width - dock.width);
  const top = far(bench.height - dock.height);
  return [
    { right: margin, bottom: margin },
    { right: left, bottom: margin },
    { right: left, bottom: top },
    { right: margin, bottom: top },
  ];
}

/**
 * The corner after the one the dock is nearest to. Corners in the same place
 * (a dock as wide or tall as the Bench) count once, so a click always moves it.
 */
export function nextCorner(
  offset: DockOffset,
  bench: Size,
  dock: Size,
  margin: number,
): DockOffset {
  const corners = dockCorners(bench, dock, margin).filter(
    (c, i, all) => all.findIndex((d) => d.right === c.right && d.bottom === c.bottom) === i,
  );
  const distance = (c: DockOffset) => Math.hypot(c.right - offset.right, c.bottom - offset.bottom);
  let nearest = 0;
  corners.forEach((c, i) => {
    if (distance(c) < distance(corners[nearest] as DockOffset)) nearest = i;
  });
  return corners[(nearest + 1) % corners.length] as DockOffset;
}
