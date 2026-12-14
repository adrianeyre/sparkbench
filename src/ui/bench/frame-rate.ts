import type { QualityLevel } from '../settings/preferences.svelte';

/** Below this many frames a second the Bench feels sluggish (#113). */
export const LOW_FPS = 30;
/** How long (seconds) it has to stay that low before quality is suggested. */
export const LOW_FPS_SECONDS = 5;

/** The next quality level down, or null at the lowest. */
export function lowerQuality(level: QualityLevel): QualityLevel | null {
  if (level === 'high') return 'medium';
  if (level === 'medium') return 'low';
  return null;
}

/**
 * Watches frame-rate readings (one every half second or so) and says when the
 * frame rate has stayed low long enough to suggest a lower quality level (#113).
 * A single slow moment (loading, a big paste) never triggers it.
 */
export class LowFrameRateWatch {
  #lowSince: number | null = null;

  /** Feeds a reading taken at `time` (seconds); true once it has been low for long enough. */
  update(fps: number, time: number): boolean {
    if (fps <= 0 || fps >= LOW_FPS) {
      this.#lowSince = null;
      return false;
    }
    this.#lowSince ??= time;
    return time - this.#lowSince >= LOW_FPS_SECONDS;
  }

  reset(): void {
    this.#lowSince = null;
  }
}
