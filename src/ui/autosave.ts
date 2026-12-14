/**
 * Auto-save (#43, PRD SAVE-1): after each command, debounced, the Circuit is
 * written in the versioned save format to IndexedDB under one fixed key. On
 * start-up it is read back through the same validation and migration path as
 * an import. Run state, Stimuli and undo history are never saved: only the
 * Circuit is.
 *
 * Framework-free. The save format is passed in, so this module doesn't pull the
 * validation library into the first-load bundle and can be tested in Node.
 */
import type { Circuit } from '../model/circuit';
import type { LoadError, Result } from '../model/persistence/result';
import { CIRCUITS_STORE, DB_NAME, objectStore, request } from '../model/database';

/** Where the auto-save lives. Every method may reject (private mode, quota, blocked storage). */
export interface AutosaveStorage {
  read(): Promise<string | undefined>;
  write(value: string): Promise<void>;
  remove(): Promise<void>;
}

export const AUTOSAVE_DB = DB_NAME;
export const AUTOSAVE_STORE = CIRCUITS_STORE;
export const AUTOSAVE_KEY = 'autosave';
export const AUTOSAVE_DELAY_MS = 500;

/** The save-format functions auto-save needs (from `model/persistence`). */
export interface SaveFormat {
  serialise(circuit: Circuit): unknown;
  parseSavedCircuit(json: string): Result<Circuit, LoadError>;
}

/** The auto-save as JSON text: the versioned wrapper around the Circuit, nothing else. */
export function autosavePayload(circuit: Circuit, format: Pick<SaveFormat, 'serialise'>): string {
  return JSON.stringify(format.serialise(circuit));
}

export type RestoreOutcome =
  | { readonly status: 'restored'; readonly circuit: Circuit }
  /** No auto-save yet. */
  | { readonly status: 'empty' }
  /** There was one, but it couldn't be loaded, so it was thrown away. */
  | { readonly status: 'discarded'; readonly error: LoadError }
  /** Storage can't be used here. */
  | { readonly status: 'unavailable' };

/** Reads the auto-save back. Never throws; a bad record is deleted rather than loaded. */
export async function restoreAutosave(
  storage: AutosaveStorage,
  format: Pick<SaveFormat, 'parseSavedCircuit'>,
): Promise<RestoreOutcome> {
  let text: string | undefined;
  try {
    text = await storage.read();
  } catch {
    return { status: 'unavailable' };
  }
  if (text === undefined) return { status: 'empty' };
  const result =
    typeof text === 'string'
      ? format.parseSavedCircuit(text)
      : ({ ok: false, error: { code: 'malformed-json' } } as const);
  if (result.ok) return { status: 'restored', circuit: result.value };
  try {
    await storage.remove();
  } catch {
    // It will be overwritten by the next save anyway.
  }
  return { status: 'discarded', error: result.error };
}

/** Writes the Circuit at most once per `delay` ms of quiet, after the last change. */
export class Autosaver {
  readonly #storage: AutosaveStorage;
  readonly #format: Pick<SaveFormat, 'serialise'>;
  readonly #delay: number;
  readonly #onError: () => void;
  #timer: ReturnType<typeof setTimeout> | undefined;
  #pending: Circuit | undefined;

  constructor(
    storage: AutosaveStorage,
    format: Pick<SaveFormat, 'serialise'>,
    {
      delay = AUTOSAVE_DELAY_MS,
      onError = () => {},
    }: { delay?: number; onError?: () => void } = {},
  ) {
    this.#storage = storage;
    this.#format = format;
    this.#delay = delay;
    this.#onError = onError;
  }

  /** Saves `circuit` once nothing else has changed for the delay. */
  schedule(circuit: Circuit): void {
    this.#pending = circuit;
    if (this.#timer !== undefined) clearTimeout(this.#timer);
    this.#timer = setTimeout(() => void this.flush(), this.#delay);
  }

  /** Writes the latest scheduled Circuit now. Storage errors are reported, never thrown. */
  async flush(): Promise<void> {
    if (this.#timer !== undefined) clearTimeout(this.#timer);
    this.#timer = undefined;
    const circuit = this.#pending;
    this.#pending = undefined;
    if (!circuit) return;
    try {
      await this.#storage.write(autosavePayload(circuit, this.#format));
    } catch {
      this.#onError();
    }
  }
}

/** The auto-save in IndexedDB, under the fixed key `autosave`. The database opens on first use. */
export function indexedDbStorage(): AutosaveStorage {
  const store = (mode: IDBTransactionMode) => objectStore(AUTOSAVE_STORE, mode);
  return {
    async read() {
      const value: unknown = await request((await store('readonly')).get(AUTOSAVE_KEY));
      return value === undefined ? undefined : (value as string);
    },
    async write(value) {
      await request((await store('readwrite')).put(value, AUTOSAVE_KEY));
    },
    async remove() {
      await request((await store('readwrite')).delete(AUTOSAVE_KEY));
    },
  };
}
