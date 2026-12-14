/**
 * The Parts drawer and Properties panel beside the Bench: whether each is
 * collapsed and how wide the learner has dragged it. Remembered between visits.
 * Neither gets narrower than its default width (the `--size-drawer` and
 * `--size-panel` tokens).
 */
import { readStored, writeStored } from '../storage';

export type SidePanel = 'drawer' | 'panel';

/** Default (and smallest) widths, in rem: the same as the theme tokens. */
export const MIN_WIDTH_REM: Record<SidePanel, number> = { drawer: 17, panel: 16 };
/** No side menu takes more than this share of the window. */
export const MAX_SHARE = 0.45;

const collapsedKey = (side: SidePanel) => `sparkbench.${side}.collapsed`;
const widthKey = (side: SidePanel) => `sparkbench.${side}.width`;

/** A stored width in rem, or null for the default. */
export function parseWidth(value: string | null, side: SidePanel): number | null {
  if (value === null) return null;
  const rem = Number(value);
  return Number.isFinite(rem) && rem > MIN_WIDTH_REM[side] ? rem : null;
}

/** Keeps a width (rem) between the default and the largest the window allows. */
export function clampWidth(rem: number, side: SidePanel, maxRem: number): number {
  const min = MIN_WIDTH_REM[side];
  return Math.min(Math.max(rem, min), Math.max(min, maxRem));
}

class SidePanels {
  drawerCollapsed = $state(readStored(collapsedKey('drawer')) === 'true');
  panelCollapsed = $state(readStored(collapsedKey('panel')) === 'true');
  /** Width in rem; null is the default width. */
  drawerWidth = $state<number | null>(parseWidth(readStored(widthKey('drawer')), 'drawer'));
  panelWidth = $state<number | null>(parseWidth(readStored(widthKey('panel')), 'panel'));

  collapsed(side: SidePanel): boolean {
    return side === 'drawer' ? this.drawerCollapsed : this.panelCollapsed;
  }

  toggle(side: SidePanel): void {
    const next = !this.collapsed(side);
    if (side === 'drawer') this.drawerCollapsed = next;
    else this.panelCollapsed = next;
    writeStored(collapsedKey(side), String(next));
  }

  width(side: SidePanel): number {
    return (side === 'drawer' ? this.drawerWidth : this.panelWidth) ?? MIN_WIDTH_REM[side];
  }

  setWidth(side: SidePanel, rem: number, maxRem: number): void {
    const width = Math.round(clampWidth(rem, side, maxRem) * 100) / 100;
    const value = width <= MIN_WIDTH_REM[side] ? null : width;
    if (side === 'drawer') this.drawerWidth = value;
    else this.panelWidth = value;
    writeStored(widthKey(side), value === null ? '' : String(value));
  }
}

export const sidePanels = new SidePanels();
