import { describe, expect, it } from 'vitest';
import {
  CIRCUITS_STORE,
  DB_VERSION,
  PROGRESS_STORE,
  SAVES_STORE,
  upgradeDatabase,
} from './database';

/** A stand-in for IDBDatabase that records the stores it has. */
function fakeDatabase(stores: string[]) {
  const names = new Set(stores);
  const created: { name: string; options?: IDBObjectStoreParameters }[] = [];
  const db = {
    objectStoreNames: { contains: (name: string) => names.has(name) },
    createObjectStore: (name: string, options?: IDBObjectStoreParameters) => {
      names.add(name);
      created.push({ name, ...(options && { options }) });
    },
  } as unknown as IDBDatabase;
  return { db, created, names };
}

describe('the shared IndexedDB database', () => {
  it('is version 3, so it upgrades databases either version-1 opener made', () => {
    expect(DB_VERSION).toBe(3);
  });

  it.each([
    ['a new database', []],
    ['an auto-save-only version 1', [CIRCUITS_STORE]],
    ['a progress-only version 1', [PROGRESS_STORE]],
    ['version 2 without progress', [CIRCUITS_STORE, SAVES_STORE]],
  ])('upgrading %s ends with every store, keeping the ones there', (_, existing) => {
    const { db, created, names } = fakeDatabase(existing);
    upgradeDatabase(db);
    expect([...names].sort()).toEqual([CIRCUITS_STORE, PROGRESS_STORE, SAVES_STORE].sort());
    for (const store of existing) expect(created.map((c) => c.name)).not.toContain(store);
    const saves = created.find((c) => c.name === SAVES_STORE);
    if (saves) expect(saves.options).toEqual({ keyPath: 'id' });
  });
});
