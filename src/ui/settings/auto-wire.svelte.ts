import { readStored, writeStored } from '../storage';
import { learningMode } from '../learning/mode.svelte';

const KEY = 'sparkbench.autoWire';

/** How far (mm) a Wire end snaps to the nearest Hole or Pin with the assist on: two Holes. */
export const ASSIST_SNAP_MM = 2.54 * 2;

/**
 * Auto-wire assist (#115, PRD WB-9): a Setting, off by default. Wire ends
 * snap to the nearest Hole or Pin within a radius, and the next likely Wire is
 * suggested as a Ghost. Never in exam mode (#120). A small preference, so
 * localStorage.
 */
class AutoWire {
  enabled = $state(readStored(KEY) === 'on');

  /** On, and not in exam mode. */
  get active(): boolean {
    return this.enabled && !learningMode.exam;
  }

  set(on: boolean): void {
    this.enabled = on;
    writeStored(KEY, on ? 'on' : 'off');
  }
}

export const autoWire = new AutoWire();
