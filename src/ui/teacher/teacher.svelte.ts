import { learningMode } from '../learning/mode.svelte';
import { missionState } from '../learning/mission.svelte';
import { feedback } from '../circuitActions.svelte';
import { m } from '../../paraglide/messages.js';
import { parseMissionLink } from './mission-link';

/**
 * Opens the Mission in a `#mission=` link (#118) at Step 1, in exam mode if
 * the link asks for it; then drops the fragment so a reload doesn't restart it.
 * Runs after start-up, so the auto-save never replaces the Mission's Circuit.
 */
export async function openMissionLink(): Promise<boolean> {
  const link = parseMissionLink(location.hash);
  if (!link) return false;
  window.history.replaceState(window.history.state, '', location.pathname + location.search);
  if (link.exam) learningMode.setExam(true);
  try {
    await missionState.start(link.id);
    return true;
  } catch {
    feedback.report(m['teacher.link.failed'](), true);
    return false;
  }
}

/** The Mission whose printable sheet is open (#118). */
class MissionSheetState {
  id = $state<string | null>(null);

  open(id: string): void {
    this.id = id;
  }

  close(): void {
    this.id = null;
  }
}

export const missionSheet = new MissionSheetState();
