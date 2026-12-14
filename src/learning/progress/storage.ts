import { openDatabase, PROGRESS_STORE } from '../../model/database';
import { emptyProgress, migrateProgress, type ProgressRecord } from './record';

/**
 * The progress record in IndexedDB (ADR-0009): one database, one object store,
 * one record. Every failure (private mode, blocked storage) falls back to an
 * empty record in memory, so learning still works, it just isn't remembered.
 */
const STORE = PROGRESS_STORE;
const KEY = 'record';

async function transact<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  // The shared connection (src/model/database.ts): one version and one upgrade for every store.
  const db = await openDatabase();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = run(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(request.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function loadProgress(): Promise<ProgressRecord> {
  try {
    return migrateProgress(await transact('readonly', (s) => s.get(KEY)));
  } catch {
    return emptyProgress();
  }
}

export async function saveProgress(record: ProgressRecord): Promise<void> {
  try {
    await transact('readwrite', (s) => s.put(record, KEY));
  } catch {
    // Storage unavailable: progress lasts until the page is closed.
  }
}
