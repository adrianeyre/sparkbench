import { describe, expectTypeOf, it } from 'vitest';
import type { Circuit, Component } from './circuit';
import type { CircuitStore } from './store';

declare const circuit: Circuit;
declare const store: CircuitStore;

describe('Circuit types are deeply read-only', () => {
  it('forbids direct mutation', () => {
    // @ts-expect-error The Circuit is changed only through commands (ADR-0007).
    circuit.components = [];
    // @ts-expect-error Collections are readonly arrays.
    circuit.components.push({} as Component);
    // @ts-expect-error Nested fields are readonly too.
    circuit.components[0]!.settings = {};
    // @ts-expect-error Settings values are readonly.
    circuit.components[0]!.settings['resistance'] = 1;
    // @ts-expect-error Wire bend points are readonly.
    circuit.wires[0]!.bendPoints.push({ x: 0, y: 0, z: 0 });
    // @ts-expect-error Board positions are readonly.
    circuit.boards[0]!.position.x = 1;
    expectTypeOf(circuit.components).toEqualTypeOf<readonly Component[]>();
  });

  it('gives consumers no way to write to the store', () => {
    // @ts-expect-error Only the command system holds the writable store.
    store.commit(circuit, { boards: [], components: [], wires: [] }, { type: 'replace' });
  });
});
