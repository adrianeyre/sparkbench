/**
 * Named saves in the app (#114, ADR-0030): which one is open, and the actions
 * the Saves dialog runs. The save format loads only when first needed.
 *
 * Opening a save is an undoable `replaceCircuit`, like an import, so nothing
 * on the Bench is ever lost. Auto-save carries on as before: it keeps the
 * working Circuit (whatever is open) safe across reloads, while a named save
 * changes only when the user chooses Save.
 */
import type { CircuitState } from '../circuit-state.svelte';
import { readStored, writeStored } from '../storage';
import {
  duplicate,
  indexedDbSaves,
  listSaves,
  openSave,
  overwrite,
  removeSave,
  rename,
  saveAs,
  type NamedSave,
  type OpenOutcome,
  type SavesStorage,
} from './namedSaves';
import { benchThumbnail } from './thumbnail';

const persistence = () => import('../../model/persistence/persistence');

export const CURRENT_SAVE_KEY = 'sparkbench.saves.current';

interface OpenSaveRef {
  readonly id: string;
  readonly name: string;
}

function readCurrent(): OpenSaveRef | null {
  try {
    const data: unknown = JSON.parse(readStored(CURRENT_SAVE_KEY) ?? 'null');
    if (typeof data !== 'object' || data === null) return null;
    const { id, name } = data as Record<string, unknown>;
    return typeof id === 'string' && typeof name === 'string' ? { id, name } : null;
  } catch {
    return null;
  }
}

/** The named save the Bench's Circuit came from, remembered across reloads. */
class CurrentSave {
  value = $state.raw<OpenSaveRef | null>(readCurrent());

  set(save: OpenSaveRef | null): void {
    this.value = save ? { id: save.id, name: save.name } : null;
    writeStored(CURRENT_SAVE_KEY, JSON.stringify(this.value));
  }

  clear(): void {
    if (this.value) this.set(null);
  }
}

export const currentSave = new CurrentSave();

let storage: SavesStorage | undefined;
const saves = (): SavesStorage => (storage ??= indexedDbSaves());

/** Every named save, newest first. Rejects when storage can't be used. */
export function loadSaves(): Promise<NamedSave[]> {
  return listSaves(saves());
}

export async function saveCircuitAs(editor: CircuitState, name: string): Promise<NamedSave> {
  const [format, thumbnail] = await Promise.all([persistence(), benchThumbnail()]);
  const save = await saveAs(saves(), format, editor.circuit, name, { thumbnail });
  currentSave.set(save);
  return save;
}

/** Writes the Bench over the open named save. */
export async function saveOverCurrent(editor: CircuitState): Promise<NamedSave> {
  const open = currentSave.value;
  if (!open) throw new Error('No named save is open');
  const [format, thumbnail] = await Promise.all([persistence(), benchThumbnail()]);
  const save = await overwrite(saves(), format, open.id, editor.circuit, { thumbnail });
  currentSave.set(save);
  return save;
}

/** Opens a named save onto the Bench as one undoable step. */
export async function openNamedSave(editor: CircuitState, id: string): Promise<OpenOutcome> {
  const outcome = await openSave(saves(), await persistence(), id);
  if (outcome.status === 'opened') {
    editor.apply({ type: 'replaceCircuit', circuit: outcome.circuit });
    currentSave.set(outcome.save);
  } else if (outcome.status === 'missing' && currentSave.value?.id === id) {
    currentSave.clear();
  }
  return outcome;
}

export async function renameNamedSave(id: string, name: string): Promise<NamedSave> {
  const save = await rename(saves(), id, name);
  if (currentSave.value?.id === id) currentSave.set(save);
  return save;
}

export function duplicateNamedSave(id: string, name: string): Promise<NamedSave> {
  return duplicate(saves(), id, name);
}

export async function deleteNamedSave(id: string): Promise<void> {
  await removeSave(saves(), id);
  if (currentSave.value?.id === id) currentSave.clear();
}
