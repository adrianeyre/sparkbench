import type { ArenaDescription } from '../arena';
import {
  collectionOf,
  type Circuit,
  type CollectionItem,
  type CollectionName,
  type Probe,
} from '../circuit';
import { diffIds, type ChangedIds } from '../store';

/**
 * A patch is one change to one collection of the Circuit. Applying a command
 * produces forward patches and the inverse patches that undo them (ADR-0007).
 * Patches are plain data, so they can be logged or serialised.
 */
export type Patch =
  /** Replace the whole Circuit (importing a file). */
  | { readonly op: 'circuit'; readonly value: Circuit }
  | {
      readonly op: 'add';
      readonly collection: CollectionName;
      readonly index: number;
      readonly value: CollectionItem<CollectionName>;
    }
  | { readonly op: 'remove'; readonly collection: CollectionName; readonly id: string }
  /** Replace the oscilloscope probes (#62). */
  | { readonly op: 'probes'; readonly value: readonly Probe[] }
  /** Replace the Arena (#210); undefined is the empty arena. */
  | { readonly op: 'arena'; readonly value: ArenaDescription | undefined }
  | {
      readonly op: 'replace';
      readonly collection: CollectionName;
      readonly id: string;
      readonly value: CollectionItem<CollectionName>;
    };

export class PatchError extends Error {
  override readonly name = 'PatchError';
}

/** Applies patches in order and returns a new Circuit; the input is left untouched. */
export function applyPatches(circuit: Circuit, patches: readonly Patch[]): Circuit {
  if (patches.length === 0) return circuit;
  const whole = patches.findLastIndex((p) => p.op === 'circuit');
  if (whole >= 0) {
    const base = (patches[whole] as Extract<Patch, { op: 'circuit' }>).value;
    return applyPatches(base, patches.slice(whole + 1));
  }
  const draft: { -readonly [C in CollectionName]?: CollectionItem<C>[] } = {};
  let probes = circuit.probes;
  let arena = circuit.arena;
  const collection = <C extends CollectionName>(name: C): CollectionItem<C>[] => {
    const existing = draft[name] as CollectionItem<C>[] | undefined;
    if (existing) return existing;
    const copy = [...collectionOf(circuit, name)] as CollectionItem<C>[];
    (draft as Record<C, CollectionItem<C>[]>)[name] = copy;
    return copy;
  };

  for (const patch of patches) {
    if (patch.op === 'circuit') continue; // Handled above.
    if (patch.op === 'probes') {
      probes = patch.value;
      continue;
    }
    if (patch.op === 'arena') {
      arena = patch.value;
      continue;
    }
    const items = collection(patch.collection) as { readonly id: string }[];
    switch (patch.op) {
      case 'add': {
        if (items.some((item) => item.id === patch.value.id)) {
          throw new PatchError(`${patch.collection}: '${patch.value.id}' already exists`);
        }
        const index = Math.min(Math.max(patch.index, 0), items.length);
        items.splice(index, 0, patch.value);
        break;
      }
      case 'remove': {
        const index = items.findIndex((item) => item.id === patch.id);
        if (index < 0) throw new PatchError(`${patch.collection}: '${patch.id}' not found`);
        items.splice(index, 1);
        break;
      }
      case 'replace': {
        const index = items.findIndex((item) => item.id === patch.id);
        if (index < 0) throw new PatchError(`${patch.collection}: '${patch.id}' not found`);
        items[index] = patch.value;
        break;
      }
    }
  }

  // Solder collections are left out when empty, so a Circuit without solder keeps its v1 shape.
  const joints = draft.joints ?? circuit.joints;
  const bridges = draft.bridges ?? circuit.bridges;
  const cuts = draft.cuts ?? circuit.cuts;
  return withProbes(
    {
      boards: draft.boards ?? circuit.boards,
      components: draft.components ?? circuit.components,
      wires: draft.wires ?? circuit.wires,
      ...(joints !== undefined && joints.length > 0 && { joints }),
      ...(bridges !== undefined && bridges.length > 0 && { bridges }),
      ...(cuts !== undefined && cuts.length > 0 && { cuts }),
      ...(circuit.seed !== undefined && { seed: circuit.seed }),
      ...(arena !== undefined && { arena }),
    },
    probes,
  );
}

/** A Circuit with `probes` set, leaving the key out when there are none. */
export function withProbes(circuit: Circuit, probes: readonly Probe[] | undefined): Circuit {
  const { probes: _old, ...rest } = circuit;
  return probes && probes.length > 0 ? { ...rest, probes } : rest;
}

/** The ids that applying `patches` to `before` changes, for change notifications. */
export function changedIdsOf(patches: readonly Patch[], before: Circuit): ChangedIds {
  if (patches.some((p) => p.op === 'circuit'))
    return diffIds(before, applyPatches(before, patches));
  const changed: Record<CollectionName, Set<string>> = {
    boards: new Set(),
    components: new Set(),
    wires: new Set(),
    joints: new Set(),
    bridges: new Set(),
    cuts: new Set(),
  };
  for (const patch of patches) {
    if (patch.op !== 'circuit' && patch.op !== 'probes' && patch.op !== 'arena')
      changed[patch.collection].add(patch.op === 'add' ? patch.value.id : patch.id);
  }
  return {
    boards: [...changed.boards],
    components: [...changed.components],
    wires: [...changed.wires],
    joints: [...changed.joints],
    bridges: [...changed.bridges],
    cuts: [...changed.cuts],
  };
}
