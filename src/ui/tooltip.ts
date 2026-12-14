/**
 * Tooltips for icon-only buttons. A button names itself with `aria-label` and
 * shows the same (or a longer) text in `data-tooltip`; one shared tooltip
 * (`Tooltip.svelte`) shows it on hover, on keyboard focus and on a long press.
 * Unlike the `title` attribute it appears quickly, on disabled buttons too, and
 * above an open dialog.
 */

/** The attribute that holds a control's tooltip text. */
export const TOOLTIP_ATTRIBUTE = 'data-tooltip';

/** Hover this long (ms) before the tooltip shows. */
export const TOOLTIP_DELAY_MS = 350;

/** Hold a finger on a button this long (ms) to see its tooltip. */
export const TOOLTIP_LONG_PRESS_MS = 500;

/** Gap (px) between the control and its tooltip, and the least margin to the viewport edge. */
export const TOOLTIP_GAP = 6;

export interface Rect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface TooltipPosition {
  readonly left: number;
  readonly top: number;
  /** Below the control unless there is no room, then above it. */
  readonly side: 'below' | 'above';
}

/**
 * Where a tooltip of `size` goes for a control at `anchor`: centred below it, or
 * above it when it would run off the bottom, and kept inside the viewport.
 */
export function placeTooltip(
  anchor: Rect,
  size: { readonly width: number; readonly height: number },
  viewport: { readonly width: number; readonly height: number },
): TooltipPosition {
  const below = anchor.top + anchor.height + TOOLTIP_GAP;
  const above = anchor.top - TOOLTIP_GAP - size.height;
  const fitsBelow = below + size.height <= viewport.height - TOOLTIP_GAP;
  const side = fitsBelow || above < TOOLTIP_GAP ? 'below' : 'above';
  const centred = anchor.left + anchor.width / 2 - size.width / 2;
  const maxLeft = Math.max(TOOLTIP_GAP, viewport.width - TOOLTIP_GAP - size.width);
  return {
    left: Math.round(Math.min(maxLeft, Math.max(TOOLTIP_GAP, centred))),
    top: Math.round(side === 'below' ? below : above),
    side,
  };
}

/** The nearest element (from `start` up) that has a tooltip, if any. */
export function tooltipTarget(start: EventTarget | null): HTMLElement | null {
  const el = start as Element | null;
  if (!el || typeof el.closest !== 'function') return null;
  const found = el.closest(`[${TOOLTIP_ATTRIBUTE}]`);
  return found && found.getAttribute(TOOLTIP_ATTRIBUTE) ? (found as HTMLElement) : null;
}
