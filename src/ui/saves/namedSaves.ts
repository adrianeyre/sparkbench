/**
 * Named saves (#114, PRD SAVE-5, ADR-0030): several Circuits kept in
 * IndexedDB, each with a name, a last-modified time and a small thumbnail.
 * Each record holds the Circuit as save-format JSON text, so opening one goes
 * through the same validation and migration as an import.
 *
 * Framework-free. The save format is passed in, so this module doesn't pull
 * the validation library into the first-load bundle and can be tested in Node.
 */
import type { Circuit } from '../../model/circuit';
import { randomId, type IdGenerator } from '../../model/ids';
import type { MigrationRegistry } from '../../model/persistence/migrations';
import type { LoadError, Result } from '../../model/persistence/result';
import { objectStore, request, SAVES_STORE } from '../../model/database';

export interface NamedSave {
  readonly id: string;
  readonly name: string;
  /** Last modified, in ms since the epoch. */
  readonly modified: number;
  /** A small PNG data URL of the Bench, when one could be taken. */
  readonly thumbnail?: string;
  /** The Circuit in the versioned save format (`serialise`), as JSON text. */
  readonly json: string;
}

/** Where named saves live. Every method may reject (private mode, quota, blocked storage). */
export interface SavesStorage {
  all(): Promise<readonly unknown[]>;
  get(id: string): Promise<unknown>;
  put(save: NamedSave): Promise<void>;
  remove(id: string): Promise<void>;
}

/** The save-format functions named saves need (from `model/persistence`). */
export interface SaveFormat {
  serialise(circuit: Circuit): unknown;
  parseSavedCircuit(json: string, registry?: MigrationRegistry): Result<Circuit, LoadError>;
}

export const MAX_NAME_LENGTH = 100;

/** Trims and shortens a name; undefined when nothing is left. */
export function cleanName(name: string): string | undefined {
  const trimmed = name.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH);
  return trimmed === '' ? undefined : trimmed;
}

/** Checks a record read back from storage. Storage is outside our control, so trust nothing. */
export function asNamedSave(value: unknown): NamedSave | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const r = value as Record<string, unknown>;
  if (typeof r.id !== 'string' || typeof r.name !== 'string' || typeof r.json !== 'string')
    return undefined;
  if (typeof r.modified !== 'number' || !Number.isFinite(r.modified)) return undefined;
  const thumbnail =
    typeof r.thumbnail === 'string' && r.thumbnail.startsWith('data:image/png;base64,')
      ? r.thumbnail
      : undefined;
  return {
    id: r.id,
    name: r.name,
    modified: r.modified,
    json: r.json,
    ...(thumbnail ? { thumbnail } : {}),
  };
}

/** Every valid save, most recently modified first. */
export async function listSaves(storage: SavesStorage): Promise<NamedSave[]> {
  const records = await storage.all();
  return records
    .map(asNamedSave)
    .filter((s): s is NamedSave => s !== undefined)
    .sort((a, b) => b.modified - a.modified || a.name.localeCompare(b.name));
}

export interface WriteOptions {
  readonly thumbnail?: string;
  readonly now?: number;
  readonly newId?: IdGenerator;
}

/** Saves the Circuit as a new named save. */
export async function saveAs(
  storage: SavesStorage,
  format: Pick<SaveFormat, 'serialise'>,
  circuit: Circuit,
  name: string,
  { thumbnail, now = Date.now(), newId = randomId }: WriteOptions = {},
): Promise<NamedSave> {
  const save: NamedSave = {
    id: newId(),
    name: cleanName(name) ?? '',
    modified: now,
    json: JSON.stringify(format.serialise(circuit)),
    ...(thumbnail ? { thumbnail } : {}),
  };
  await storage.put(save);
  return save;
}

async function existing(storage: SavesStorage, id: string): Promise<NamedSave> {
  const save = asNamedSave(await storage.get(id));
  if (!save) throw new Error(`No save ${id}`);
  return save;
}

/** Writes the Circuit over an existing save, keeping its name. */
export async function overwrite(
  storage: SavesStorage,
  format: Pick<SaveFormat, 'serialise'>,
  id: string,
  circuit: Circuit,
  { thumbnail, now = Date.now() }: Omit<WriteOptions, 'newId'> = {},
): Promise<NamedSave> {
  const old = await existing(storage, id);
  const save: NamedSave = {
    id,
    name: old.name,
    modified: now,
    json: JSON.stringify(format.serialise(circuit)),
    ...(thumbnail ? { thumbnail } : {}),
  };
  await storage.put(save);
  return save;
}

export async function rename(
  storage: SavesStorage,
  id: string,
  name: string,
  now = Date.now(),
): Promise<NamedSave> {
  const old = await existing(storage, id);
  const save: NamedSave = { ...old, name: cleanName(name) ?? old.name, modified: now };
  await storage.put(save);
  return save;
}

/** A copy under a new id and the given name (e.g. "Copy of …"). */
export async function duplicate(
  storage: SavesStorage,
  id: string,
  name: string,
  { now = Date.now(), newId = randomId }: Omit<WriteOptions, 'thumbnail'> = {},
): Promise<NamedSave> {
  const old = await existing(storage, id);
  const save: NamedSave = { ...old, id: newId(), name: cleanName(name) ?? old.name, modified: now };
  await storage.put(save);
  return save;
}

export function removeSave(storage: SavesStorage, id: string): Promise<void> {
  return storage.remove(id);
}

export type OpenOutcome =
  | { readonly status: 'opened'; readonly save: NamedSave; readonly circuit: Circuit }
  /** The save is gone (deleted in another tab, or never existed). */
  | { readonly status: 'missing' }
  /** It couldn't be loaded: corrupt, or from a newer version of Sparkbench. */
  | { readonly status: 'invalid'; readonly save: NamedSave; readonly error: LoadError };

/**
 * Reads a save back through validation and migration (`parseSavedCircuit`),
 * so a save written in an older format version opens as the current one.
 * Storage errors reject.
 */
export async function openSave(
  storage: SavesStorage,
  format: Pick<SaveFormat, 'parseSavedCircuit'>,
  id: string,
  registry?: MigrationRegistry,
): Promise<OpenOutcome> {
  const save = asNamedSave(await storage.get(id));
  if (!save) return { status: 'missing' };
  const result =
    registry === undefined
      ? format.parseSavedCircuit(save.json)
      : format.parseSavedCircuit(save.json, registry);
  return result.ok
    ? { status: 'opened', save, circuit: result.value }
    : { status: 'invalid', save, error: result.error };
}

/** Named saves in the IndexedDB store `saves`. The database opens on first use. */
export function indexedDbSaves(): SavesStorage {
  const store = (mode: IDBTransactionMode) => objectStore(SAVES_STORE, mode);
  return {
    async all() {
      return request((await store('readonly')).getAll());
    },
    async get(id) {
      return request((await store('readonly')).get(id));
    },
    async put(save) {
      await request((await store('readwrite')).put(save));
    },
    async remove(id) {
      await request((await store('readwrite')).delete(id));
    },
  };
}

/** An in-memory store, for tests. */
export function memorySaves(initial: readonly unknown[] = []): SavesStorage & {
  readonly records: Map<string, unknown>;
} {
  const records = new Map<string, unknown>();
  for (const r of initial) records.set((r as { id: string }).id, structuredClone(r));
  return {
    records,
    async all() {
      return [...records.values()].map((r) => structuredClone(r));
    },
    async get(id) {
      const r = records.get(id);
      return r === undefined ? undefined : structuredClone(r);
    },
    async put(save) {
      records.set(save.id, structuredClone(save));
    },
    async remove(id) {
      records.delete(id);
    },
  };
}
