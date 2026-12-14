import { m } from '../../paraglide/messages.js';

/**
 * Words for the Cut track tool (#268): what the status bar announces after a
 * Track cut is made or mended, naming the Hole so a screen-reader user knows
 * where it went.
 */
export function cutAnnouncement(cut: { readonly hole: string; readonly made: boolean }): string {
  return cut.made
    ? m['bench.cut.made']({ hole: cut.hole })
    : m['bench.cut.mended']({ hole: cut.hole });
}
