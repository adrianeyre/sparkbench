/**
 * The app's one IndexedDB database (ADR-0009, ADR-0030), shared by auto-save,
 * named saves and learning progress. Everything that uses the `sparkbench`
 * database must open it through here, so there is one version and one
 * upgrade: two openers with different versions fail each other with a
 * VersionError, and each would create only its own stores.
 * Framework-free; lives in `model` so both `ui` and `learning` can use it.
 *
 * Versions:
 * - 1: store `circuits` (auto-save, #43) or store `progress` (#51), depending
 *   on which opened the database first.
 * - 2: adds store `saves` (key path `id`), one record per named save (#114).
 * - 3: makes sure all three stores exist, whichever version 1 created.
 *
 * The upgrade only ever adds what is missing, so existing data survives.
 */
export const DB_NAME = 'sparkbench';
export const DB_VERSION = 3;
export const CIRCUITS_STORE = 'circuits';
export const SAVES_STORE = 'saves';
export const PROGRESS_STORE = 'progress';

/** Creates whichever stores are missing. Used by `onupgradeneeded`. */
export function upgradeDatabase(db: IDBDatabase): void {
  if (!db.objectStoreNames.contains(CIRCUITS_STORE)) db.createObjectStore(CIRCUITS_STORE);
  if (!db.objectStoreNames.contains(SAVES_STORE))
    db.createObjectStore(SAVES_STORE, { keyPath: 'id' });
  if (!db.objectStoreNames.contains(PROGRESS_STORE)) db.createObjectStore(PROGRESS_STORE);
}

let shared: Promise<IDBDatabase> | undefined;

/** Opens (and upgrades) the database once; later calls share the connection. Rejects if unavailable. */
export function openDatabase(): Promise<IDBDatabase> {
  shared ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => upgradeDatabase(req.result);
    req.onsuccess = () => {
      const db = req.result;
      // Another tab wants a newer version: step aside, and reopen on next use.
      db.onversionchange = () => {
        db.close();
        shared = undefined;
      };
      resolve(db);
    };
    req.onerror = () => reject(req.error ?? new Error('IndexedDB unavailable'));
    req.onblocked = () => reject(new Error('IndexedDB blocked'));
  }).catch((error: unknown) => {
    shared = undefined;
    throw error;
  });
  return shared;
}

/** Resolves a single request. */
export function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB request failed'));
  });
}

/** A store from the shared database, in a new transaction. */
export async function objectStore(name: string, mode: IDBTransactionMode): Promise<IDBObjectStore> {
  return (await openDatabase()).transaction(name, mode).objectStore(name);
}
