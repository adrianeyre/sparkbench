import { collectionOf, type Circuit, type CollectionName } from './circuit';

/** Ids added, removed or replaced in each collection by one change. */
export type ChangedIds = Readonly<Record<CollectionName, readonly string[]>>;

/** Why the Circuit changed. Commands carry their kind so the Run can react (WB-16). */
export type ChangeCause =
  | {
      readonly type: 'command';
      readonly name: string;
      readonly kind: 'structural' | 'setting' | 'instrument';
    }
  | { readonly type: 'undo' }
  | { readonly type: 'redo' }
  | { readonly type: 'replace' };

export interface CircuitChange {
  readonly circuit: Circuit;
  readonly previous: Circuit;
  readonly changed: ChangedIds;
  readonly cause: ChangeCause;
}

export type CircuitListener = (circuit: Circuit, previous: Circuit, change: CircuitChange) => void;

/**
 * Read-only access to the current Circuit. Framework-free: the Svelte UI and
 * the scene controller both subscribe to the same store (ADR-0006).
 */
export interface CircuitStore {
  get(): Circuit;
  /** Registers a listener for future changes and returns an unsubscribe function. */
  subscribe(listener: CircuitListener): () => void;
}

/**
 * The store plus the ways to change it. Only the command history (and start-up
 * loading) holds this; everything else gets the read-only `CircuitStore`.
 */
export interface WritableCircuitStore extends CircuitStore {
  /** Replaces the Circuit, recording what changed and why. */
  commit(circuit: Circuit, changed: ChangedIds, cause: ChangeCause): void;
  /** Replaces the whole Circuit (cause `replace`), working out which ids changed. */
  set(circuit: Circuit): void;
  /** A view of this store without the write methods. */
  readonly readonly: CircuitStore;
}

export const noChangedIds: ChangedIds = Object.freeze({
  boards: [],
  components: [],
  wires: [],
  joints: [],
  bridges: [],
  cuts: [],
});

/** Ids that were added, removed or replaced (by identity) between two Circuits. */
export function diffIds(previous: Circuit, next: Circuit): ChangedIds {
  const diff = (a: readonly { readonly id: string }[], b: readonly { readonly id: string }[]) => {
    const before = new Map(a.map((item) => [item.id, item]));
    const after = new Map(b.map((item) => [item.id, item]));
    const ids = new Set<string>();
    for (const [id, item] of before) if (after.get(id) !== item) ids.add(id);
    for (const id of after.keys()) if (!before.has(id)) ids.add(id);
    return [...ids];
  };
  return {
    boards: diff(previous.boards, next.boards),
    components: diff(previous.components, next.components),
    wires: diff(previous.wires, next.wires),
    joints: diff(collectionOf(previous, 'joints'), collectionOf(next, 'joints')),
    bridges: diff(collectionOf(previous, 'bridges'), collectionOf(next, 'bridges')),
    cuts: diff(collectionOf(previous, 'cuts'), collectionOf(next, 'cuts')),
  };
}

export function createCircuitStore(initial: Circuit): WritableCircuitStore {
  let current = initial;
  const listeners = new Set<{ listener: CircuitListener }>();

  const get = (): Circuit => current;
  const subscribe = (listener: CircuitListener): (() => void) => {
    // Wrapped, so the same function can subscribe twice and unsubscribe independently.
    const entry = { listener };
    listeners.add(entry);
    return () => {
      listeners.delete(entry);
    };
  };
  const commit = (circuit: Circuit, changed: ChangedIds, cause: ChangeCause): void => {
    if (circuit === current) return;
    const previous = current;
    current = circuit;
    const change: CircuitChange = { circuit, previous, changed, cause };
    for (const { listener } of [...listeners]) listener(circuit, previous, change);
  };

  return {
    get,
    subscribe,
    commit,
    set: (circuit) => commit(circuit, diffIds(current, circuit), { type: 'replace' }),
    readonly: { get, subscribe },
  };
}
