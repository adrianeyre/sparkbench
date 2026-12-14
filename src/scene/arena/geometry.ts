/**
 * Numbers and small pure helpers for the Arena's 3D view (#208), kept apart
 * from the renderer so they can be tested in Node.
 */
export { handlesFor, handlePosition, type ArenaHandle } from '../../model/arena-edit';

/** How far the overhead camera is tipped from straight down (radians), so heights read. */
export const OVERHEAD_TILT = (32 * Math.PI) / 180;

/** Where the chase camera sits relative to the robot (m): behind, above, and how far ahead it looks. */
export const CHASE_CAMERA = { behind: 0.6, above: 0.38, ahead: 0.35 } as const;

/** How quickly the chase camera catches up with the robot (per second). */
export const CHASE_RATE = 4;

/**
 * The fraction of the way the chase camera moves towards where it wants to be
 * in `dt` seconds: frame-rate independent, 0 for no time, approaching 1.
 */
export function chaseEase(dt: number): number {
  return 1 - Math.exp(-CHASE_RATE * Math.max(0, dt));
}
