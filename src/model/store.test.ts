import { describe, expect, it, vi } from 'vitest';
import { emptyCircuit, type Circuit } from './circuit';
import { createCircuitStore, noChangedIds } from './store';
import { breadboardAt, circuit } from './testing/builders';

describe('CircuitStore', () => {
  it('calls the listener on change and stops after unsubscribe', () => {
    const store = createCircuitStore(emptyCircuit);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    const next: Circuit = circuit({ boards: [breadboardAt()] });
    store.commit(next, { ...noChangedIds, boards: ['bb'] }, { type: 'replace' });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0]![2]).toMatchObject({
      circuit: next,
      previous: emptyCircuit,
      changed: { boards: ['bb'], components: [], wires: [] },
      cause: { type: 'replace' },
    });
    expect(store.get()).toBe(next);

    unsubscribe();
    store.commit(emptyCircuit, { ...noChangedIds, boards: ['bb'] }, { type: 'replace' });
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('does not notify when the Circuit is unchanged', () => {
    const store = createCircuitStore(emptyCircuit);
    const listener = vi.fn();
    store.subscribe(listener);
    store.commit(emptyCircuit, noChangedIds, { type: 'replace' });
    expect(listener).not.toHaveBeenCalled();
  });

  it('exposes a read-only view without commit', () => {
    const store = createCircuitStore(emptyCircuit);
    expect(Object.keys(store.readonly).sort()).toEqual(['get', 'subscribe']);
  });

  it('set() replaces the Circuit and works out which ids changed', () => {
    const store = createCircuitStore(emptyCircuit);
    const listener = vi.fn();
    store.subscribe(listener);
    store.set(circuit({ boards: [breadboardAt()] }));
    expect(listener.mock.calls[0]![2]).toMatchObject({
      changed: { boards: ['bb'], components: [], wires: [] },
      cause: { type: 'replace' },
    });
  });
});

describe('model test environment', () => {
  it('runs in Node with no DOM globals', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');
    expect(typeof HTMLElement).toBe('undefined');
  });
});
