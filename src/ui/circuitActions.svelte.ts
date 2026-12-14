/**
 * Save, import, export, share and auto-save actions (#19, #43, #44, #45),
 * shared by the Circuit toolbar and the Bench's file drop. The save format and
 * its validation library load only when first needed.
 */
import type { Circuit } from '../model/circuit';
import type { LoadError, Result } from '../model/persistence/result';
import { m } from '../paraglide/messages.js';
import { Autosaver, indexedDbStorage, restoreAutosave, type AutosaveStorage } from './autosave';
import type { CircuitState } from './circuit-state.svelte';
import { loadErrorMessages } from './labels';
import { currentSave } from './saves/saves.svelte';

const persistence = () => import('../model/persistence/persistence');

/** Messages shown under the Circuit toolbar. */
class Feedback {
  status = $state('');
  error = $state('');
  shareUrl = $state('');
  /** A one-off, non-blocking notice, e.g. that auto-save isn't available. */
  notice = $state('');

  report(message: string, isError = false) {
    this.status = isError ? '' : message;
    this.error = isError ? message : '';
  }
}

export const feedback = new Feedback();

/**
 * Opens the Circuit in a `#c=` fragment, if there is one. History stays empty.
 * Returns true when a shared Circuit was opened.
 */
export async function openShareLink(editor: CircuitState): Promise<boolean> {
  const { decodeSharePayload, sharePayloadFromHash } = await persistence();
  const payload = sharePayloadFromHash(location.hash);
  if (payload === undefined) return false;
  const result = await decodeSharePayload(payload);
  if (!result.ok) {
    // Fall back to the user's own (auto-saved) Circuit.
    feedback.report(m.share_open_failed({ reason: loadErrorMessages[result.error.code]() }), true);
    return false;
  }
  editor.store.set(result.value);
  // A shared Circuit isn't any of the user's named saves.
  currentSave.clear();
  // Keep the link in the address bar until the first edit, then drop it so a
  // reload opens the user's own (auto-saved) Circuit rather than the link again.
  const stop = editor.history.subscribe(({ cause }) => {
    if (cause !== 'apply') return;
    stop();
    if (sharePayloadFromHash(location.hash) !== undefined) {
      window.history.replaceState(window.history.state, '', location.pathname + location.search);
    }
  });
  return true;
}

/**
 * Start-up (#43): open a share link if there is one, otherwise restore the
 * auto-save; then save the Circuit after every command, debounced. Storage
 * problems never stop the app: they show one non-blocking notice.
 */
export async function startUp(
  editor: CircuitState,
  storage: AutosaveStorage = indexedDbStorage(),
): Promise<void> {
  let edited = false;
  let noticeShown = false;
  const notice = (message: string) => {
    if (noticeShown) return;
    noticeShown = true;
    feedback.notice = message;
  };
  // Listen first, so nothing done while the save format loads is lost.
  const stopEarly = editor.history.subscribe(() => {
    edited = true;
  });

  const format = await persistence();
  const shared = await openShareLink(editor);
  if (!shared) {
    const outcome = await restoreAutosave(storage, format);
    if (outcome.status === 'restored' && !edited) editor.store.set(outcome.circuit);
    else if (outcome.status === 'discarded') notice(m['autosave.discarded']());
    else if (outcome.status === 'unavailable') notice(m['autosave.unavailable']());
  }
  const saver = new Autosaver(storage, format, {
    onError: () => notice(m['autosave.unavailable']()),
  });
  stopEarly();
  editor.history.subscribe(() => saver.schedule(editor.circuit));
  if (edited) saver.schedule(editor.circuit);
}

export async function exportJson(editor: CircuitState): Promise<void> {
  const { circuitToJson, exportFileName } = await persistence();
  const blob = new Blob([circuitToJson(editor.circuit)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- a one-off timestamp, not state
  link.download = exportFileName(new Date());
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export async function importFile(editor: CircuitState, file: File): Promise<void> {
  const { readCircuitFile } = await persistence();
  const result: Result<Circuit, LoadError> = await readCircuitFile(file);
  if (!result.ok) {
    feedback.report(m.import_failed({ reason: loadErrorMessages[result.error.code]() }), true);
    return;
  }
  editor.apply({ type: 'replaceCircuit', circuit: result.value });
  // An imported Circuit isn't the open named save: Save mustn't overwrite that save with it.
  currentSave.clear();
  feedback.report(m.import_done());
}

/** Copies a share link and opens the share dialog; if the clipboard fails, returns the link so the dialog focuses it. */
export async function share(editor: CircuitState): Promise<string | null> {
  feedback.shareUrl = '';
  const { buildShareLink } = await persistence();
  const link = await buildShareLink(editor.circuit);
  if (!link.ok) {
    feedback.report(m.share_too_long(), true);
    return null;
  }
  // The share dialog shows the link and its embed code either way (#119).
  feedback.shareUrl = link.url;
  try {
    await navigator.clipboard.writeText(link.url);
    feedback.report(m.share_copied());
    return null;
  } catch {
    feedback.report(m.share_copy_failed());
    return link.url;
  }
}

/**
 * Start-up for the Embed view (#119): open the `#c=` Circuit and nothing else.
 * No auto-save is read or written, so an embed never touches the visitor's
 * own saved Circuit. Returns false if there was no Circuit to show.
 */
export async function startEmbed(editor: CircuitState): Promise<boolean> {
  return openShareLink(editor);
}
