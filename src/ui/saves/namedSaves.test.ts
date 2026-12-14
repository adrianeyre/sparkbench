import { describe, expect, it } from 'vitest';

import { sequentialIds } from '../../model/ids';
import { fakeV0Migration, fixturesForVersion } from '../../model/persistence/fixtures/fixtures';
import { createMigrationRegistry, CURRENT_VERSION } from '../../model/persistence/migrations';
import { parseSavedCircuit, serialise } from '../../model/persistence/serialise';
import type { Circuit } from '../../model/circuit';
import { ledCircuit } from '../../model/testing/builders';
import {
  asNamedSave,
  cleanName,
  duplicate,
  listSaves,
  memorySaves,
  openSave,
  overwrite,
  removeSave,
  rename,
  saveAs,
  type NamedSave,
} from './namedSaves';

const format = { serialise, parseSavedCircuit };
const PNG = 'data:image/png;base64,iVBORw0KGgo=';

/** A record as an older version of Sparkbench would have written it. */
const recordOf = (id: string, data: unknown): NamedSave => ({
  id,
  name: `Old ${id}`,
  modified: 1,
  json: JSON.stringify(data),
});

describe('opening a named save (#114)', () => {
  it('migrates a save written in an older format version', async () => {
    const [v0] = fixturesForVersion(0);
    expect(v0).toBeDefined();
    const storage = memorySaves([recordOf('old', v0!.data)]);
    let calls = 0;
    const registry = createMigrationRegistry(1, [
      {
        from: 0,
        migrate: (old) => {
          calls++;
          return fakeV0Migration(old);
        },
      },
    ]);
    const outcome = await openSave(storage, format, 'old', registry);
    expect(calls).toBe(1);
    expect(outcome.status).toBe('opened');
    if (outcome.status !== 'opened') return;
    expect(outcome.circuit.components[0]?.settings).toEqual({ resistance: 470 });
  });

  it('without the migration, the older save is reported as unsupported, not opened', async () => {
    const [v0] = fixturesForVersion(0);
    const storage = memorySaves([recordOf('old', v0!.data)]);
    const outcome = await openSave(storage, format, 'old', createMigrationRegistry(1, []));
    expect(outcome.status).toBe('invalid');
    if (outcome.status === 'invalid') expect(outcome.error.code).toBe('unsupported-version');
  });

  it.each(fixturesForVersion(1).map((f) => [f.name, f.data] as const))(
    'opens the version-1 %s fixture with the default registry',
    async (_, data) => {
      const storage = memorySaves([recordOf('v1', data)]);
      const outcome = await openSave(storage, format, 'v1');
      expect(outcome.status).toBe('opened');
      if (outcome.status !== 'opened') return;
      // The real v1 → … → current migrations bring it up to today's format.
      expect(serialise(outcome.circuit).version).toBe(CURRENT_VERSION);
      expect(outcome.circuit.components.map((c) => c.definitionId)).toEqual(
        (data as { circuit: Circuit }).circuit.components.map((c) => c.definitionId),
      );
    },
  );

  it('reports a missing save and a corrupt one', async () => {
    const storage = memorySaves([{ id: 'bad', name: 'Bad', modified: 1, json: '{"format":' }]);
    expect(await openSave(storage, format, 'gone')).toEqual({ status: 'missing' });
    const bad = await openSave(storage, format, 'bad');
    expect(bad.status).toBe('invalid');
    if (bad.status === 'invalid') expect(bad.error.code).toBe('malformed-json');
  });
});

describe('managing named saves (#114)', () => {
  it('saves as, lists newest first, and opens each one exactly', async () => {
    const storage = memorySaves();
    const newId = sequentialIds('save');
    const a = ledCircuit(220);
    const b = ledCircuit(1000);
    await saveAs(storage, format, a, '  First  ', { now: 10, newId, thumbnail: PNG });
    await saveAs(storage, format, b, 'Second', { now: 20, newId });
    const list = await listSaves(storage);
    expect(list.map((s) => [s.id, s.name, s.modified, s.thumbnail])).toEqual([
      ['save-2', 'Second', 20, undefined],
      ['save-1', 'First', 10, PNG],
    ]);
    expect(await openSave(storage, format, 'save-1')).toMatchObject({ circuit: a });
    expect(await openSave(storage, format, 'save-2')).toMatchObject({ circuit: b });
  });

  it('overwrites, renames, duplicates and deletes', async () => {
    const storage = memorySaves();
    const newId = sequentialIds('save');
    await saveAs(storage, format, ledCircuit(220), 'Mine', { now: 1, newId });
    const changed = ledCircuit(470);
    await overwrite(storage, format, 'save-1', changed, { now: 2 });
    expect(await openSave(storage, format, 'save-1')).toMatchObject({
      save: { name: 'Mine', modified: 2 },
      circuit: changed,
    });

    await rename(storage, 'save-1', 'Renamed', 3);
    await rename(storage, 'save-1', '   ', 4);
    expect((await listSaves(storage))[0]).toMatchObject({ name: 'Renamed', modified: 4 });

    const copy = await duplicate(storage, 'save-1', 'Copy of Renamed', { now: 5, newId });
    expect(copy.id).toBe('save-2');
    expect(await openSave(storage, format, 'save-2')).toMatchObject({ circuit: changed });

    await removeSave(storage, 'save-1');
    expect((await listSaves(storage)).map((s) => s.name)).toEqual(['Copy of Renamed']);
    await expect(rename(storage, 'save-1', 'x')).rejects.toThrow();
  });

  it('skips records that are not named saves', async () => {
    const storage = memorySaves([
      { id: 'x', name: 3 },
      { id: 'y', name: 'Fine', modified: 1, json: '{}', thumbnail: 'javascript:alert(1)' },
    ]);
    expect(await listSaves(storage)).toEqual([{ id: 'y', name: 'Fine', modified: 1, json: '{}' }]);
    expect(asNamedSave(null)).toBeUndefined();
  });

  it('cleans names', () => {
    expect(cleanName('  a   b ')).toBe('a b');
    expect(cleanName('   ')).toBeUndefined();
    expect(cleanName('x'.repeat(500))).toHaveLength(100);
  });
});
