import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createDefaultCircuit, type Circuit } from '../model/circuit';
import { sequentialIds } from '../model/ids';
import { fakeV0Migration, fixturesForVersion } from '../model/persistence/fixtures/fixtures';
import { createMigrationRegistry } from '../model/persistence/migrations';
import { parseSavedCircuit, serialise } from '../model/persistence/serialise';
import { ledCircuit } from '../model/testing/builders';
import { autosavePayload, Autosaver, restoreAutosave, type AutosaveStorage } from './autosave';

const format = { serialise, parseSavedCircuit: (json: string) => parseSavedCircuit(json) };

/** An in-memory stand-in for IndexedDB. */
function memoryStorage(initial?: string): AutosaveStorage & { value: string | undefined } {
  return {
    value: initial,
    async read() {
      return this.value;
    },
    async write(value) {
      this.value = value;
    },
    async remove() {
      this.value = undefined;
    },
  };
}

const failing: AutosaveStorage = {
  read: () => Promise.reject(new DOMException('no', 'SecurityError')),
  write: () => Promise.reject(new DOMException('full', 'QuotaExceededError')),
  remove: () => Promise.reject(new DOMException('no', 'SecurityError')),
};

describe('restoring the auto-save (#43)', () => {
  it('restores a saved Circuit through validation', async () => {
    const circuit = ledCircuit(220);
    const storage = memoryStorage(autosavePayload(circuit, format));
    expect(await restoreAutosave(storage, format)).toEqual({ status: 'restored', circuit });
  });

  it('is empty when nothing has been saved', async () => {
    expect(await restoreAutosave(memoryStorage(), format)).toEqual({ status: 'empty' });
  });

  it.each([
    ['not JSON', '{"format": "sparkbench-circuit", "vers'],
    ['not a Circuit', '{"hello": "world"}'],
    [
      'invalid data',
      JSON.stringify({ format: 'sparkbench-circuit', version: 1, circuit: { boards: 7 } }),
    ],
  ])('discards a corrupted record (%s) instead of crashing, and deletes it', async (_, text) => {
    const storage = memoryStorage(text);
    const outcome = await restoreAutosave(storage, format);
    expect(outcome.status).toBe('discarded');
    expect(storage.value).toBeUndefined();
  });

  it('migrates and loads an auto-save written in the previous format version (N−1)', async () => {
    const [v0] = fixturesForVersion(0);
    const registry = createMigrationRegistry(1, [{ from: 0, migrate: fakeV0Migration }]);
    const storage = memoryStorage(JSON.stringify(v0!.data));
    const outcome = await restoreAutosave(storage, {
      parseSavedCircuit: (json) => parseSavedCircuit(json, registry),
    });
    expect(outcome.status).toBe('restored');
    if (outcome.status === 'restored')
      expect(outcome.circuit.components[0]?.settings).toEqual({ resistance: 470 });
  });

  it('reports unavailable storage rather than throwing', async () => {
    expect(await restoreAutosave(failing, format)).toEqual({ status: 'unavailable' });
  });
});

describe('writing the auto-save (#43)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('writes once, 500 ms after the last change', async () => {
    const storage = memoryStorage();
    const write = vi.spyOn(storage, 'write');
    const saver = new Autosaver(storage, format);
    const a = createDefaultCircuit(sequentialIds('a'));
    const b = ledCircuit(220);
    saver.schedule(a);
    await vi.advanceTimersByTimeAsync(400);
    saver.schedule(b);
    await vi.advanceTimersByTimeAsync(400);
    expect(write).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(100);
    expect(write).toHaveBeenCalledTimes(1);
    expect(JSON.parse(storage.value!)).toEqual(serialise(b));
  });

  it('reports a failed write instead of throwing', async () => {
    const onError = vi.fn();
    const saver = new Autosaver(failing, format, { onError });
    saver.schedule(ledCircuit(220));
    await vi.advanceTimersByTimeAsync(500);
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('the saved payload holds the Circuit only: no Run state, Stimuli or damage', () => {
    const circuit: Circuit = ledCircuit(220);
    const payload = JSON.parse(autosavePayload(circuit, format)) as Record<string, unknown>;
    expect(Object.keys(payload).sort()).toEqual(['circuit', 'format', 'version']);
    expect(payload.circuit).toEqual(circuit);
    const keys = new Set<string>();
    const walk = (value: unknown): void => {
      if (typeof value !== 'object' || value === null) return;
      for (const [k, v] of Object.entries(value)) {
        keys.add(k.toLowerCase());
        walk(v);
      }
    };
    walk(payload);
    for (const banned of [
      'run',
      'running',
      'time',
      'stimuli',
      'stimulus',
      'pressed',
      'damage',
      'damaged',
      'faults',
      'history',
    ])
      expect(keys.has(banned)).toBe(false);
  });
});
