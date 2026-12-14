import { describe, expect, it } from 'vitest';

import type { Circuit } from '../circuit';
import { fakeV0Migration, fixturesForVersion } from './fixtures/fixtures';
import { LIMITS } from './limits';
import { createMigrationRegistry, CURRENT_VERSION, migrateV1ToV2 } from './migrations';
import { deserialise, parseSavedCircuit, serialise } from './serialise';

const v1 = fixturesForVersion(1);
const current = fixturesForVersion(CURRENT_VERSION);
const v2 = fixturesForVersion(2);
const ledFixture = current.find((f) => f.name === 'led-with-resistor')!.data as {
  circuit: Circuit;
};

/** A deep copy of the LED fixture wrapper, for tampering with. */
const wrapper = (): { format: string; version: number; circuit: Record<string, unknown> } =>
  JSON.parse(JSON.stringify(ledFixture));

const errorCode = (data: unknown) => {
  const result = deserialise(data);
  return result.ok ? 'ok' : result.error.code;
};

describe('serialise / deserialise', () => {
  it('has at least one fixture for the current version', () => {
    expect(current.length).toBeGreaterThan(0);
  });

  it.each(current.map((f) => [f.name, f.data] as const))(
    'round-trips the %s fixture',
    (_, data) => {
      const loaded = deserialise(data);
      expect(loaded.ok).toBe(true);
      if (!loaded.ok) return;
      const circuit = loaded.value;
      const again = deserialise(JSON.parse(JSON.stringify(serialise(circuit))));
      expect(again).toEqual({ ok: true, value: circuit });
      expect(circuit).toEqual((data as { circuit: Circuit }).circuit);
    },
  );

  it('has at least one current fixture with oscilloscope probes (#62)', () => {
    expect(current.some((f) => (f.data as { circuit: Circuit }).circuit.probes?.length)).toBe(true);
  });

  it('writes the format name and current version', () => {
    const saved = serialise(ledFixture.circuit);
    expect(saved.format).toBe('sparkbench-circuit');
    expect(saved.version).toBe(13);
  });

  it('rejects a probe on a missing Component, and two probes on one channel (#62)', () => {
    const w = wrapper();
    const at = { type: 'pin', componentId: 'gone', pinId: '1' };
    expect(errorCode({ ...w, circuit: { ...w.circuit, probes: [{ channel: 'ch1', at }] } })).toBe(
      'broken-reference',
    );
    const hole = { type: 'hole', boardId: 'board-1', holeId: 'a1' };
    expect(
      errorCode({
        ...w,
        circuit: {
          ...w.circuit,
          probes: [
            { channel: 'ch1', at: hole },
            { channel: 'ch1', at: hole },
          ],
        },
      }),
    ).toBe('invalid-data');
    expect(
      errorCode({ ...w, circuit: { ...w.circuit, probes: [{ channel: 'ch9', at: hole }] } }),
    ).toBe('invalid-data');
  });
});

describe('version 1 → 2 (#104)', () => {
  it.each(v1.map((f) => [f.name, f.data] as const))(
    'migrates the v1 %s fixture to its v2 counterpart',
    (name, data) => {
      const loaded = deserialise(data);
      const after = v2.find((f) => f.name === name)!.data as { circuit: Circuit };
      expect(loaded).toEqual({ ok: true, value: after.circuit });
    },
  );

  it('solders every Pin a v1 Circuit had on a Pad, so its Nets stay the same', () => {
    const old = {
      boards: [{ id: 'pb', kind: 'perfboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
      components: [
        {
          id: 'r',
          definitionId: 'resistor',
          placement: {
            type: 'board',
            boardId: 'pb',
            pins: { '1': { type: 'pad', padId: 'a1' }, '2': { type: 'pad', padId: 'a5' } },
          },
          rotation: 0,
          settings: { resistance: 220 },
        },
      ],
      wires: [],
    };
    expect(migrateV1ToV2(old)).toEqual({
      ...old,
      joints: [
        { id: 'joint-1', componentId: 'r', pinId: '1' },
        { id: 'joint-2', componentId: 'r', pinId: '2' },
      ],
    });
    const loaded = deserialise({ format: 'sparkbench-circuit', version: 1, circuit: old });
    expect(loaded.ok).toBe(true);
  });

  it('passes a payload that is not an object through for validation to reject', () => {
    expect(migrateV1ToV2(null)).toBeNull();
    expect(errorCode({ format: 'sparkbench-circuit', version: 1, circuit: 7 })).toBe(
      'invalid-data',
    );
  });
});

describe('version 2 → 3 (#62) → 4 (#99)', () => {
  it.each(v2.map((f) => [f.name, f.data] as const))(
    'loads the v2 %s fixture unchanged as its current counterpart',
    (name, data) => {
      const after = current.find((f) => f.name === name)!.data as { circuit: Circuit };
      expect(deserialise(data)).toEqual({ ok: true, value: after.circuit });
    },
  );
});

describe('migrations', () => {
  it('applies a registered fake v0 → v1 migration when loading a v0 fixture', () => {
    const [v0] = fixturesForVersion(0);
    expect(v0).toBeDefined();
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
    const result = deserialise(v0!.data, registry);
    expect(calls).toBe(1);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.components[0]?.settings).toEqual({ resistance: 470 });
  });

  it('rejects an older version with no migration path', () => {
    expect(errorCode({ ...wrapper(), version: 0 })).toBe('unsupported-version');
  });

  it('returns the newer-version error for version 999', () => {
    expect(errorCode({ ...wrapper(), version: 999 })).toBe('newer-version');
  });

  it('refuses a registry with a gap in the chain', () => {
    const step = { from: 0, migrate: (x: unknown) => x };
    expect(() => createMigrationRegistry(3, [step, { from: 2, migrate: step.migrate }])).toThrow();
  });
});

describe('validation rejects bad payloads with a typed error, never an exception', () => {
  it('rejects __proto__ keys', () => {
    const json =
      '{"format":"sparkbench-circuit","version":1,"circuit":{"boards":[],"components":[],"wires":[],"__proto__":{"polluted":true}}}';
    const result = parseSavedCircuit(json);
    expect(result).toEqual({ ok: false, error: { code: 'unsafe-key', detail: '__proto__' } });
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('rejects constructor/prototype keys nested in Settings', () => {
    const data = wrapper();
    const components = data.circuit.components as { settings: Record<string, unknown> }[];
    components[0]!.settings = JSON.parse('{"constructor":{"prototype":{}}}');
    expect(errorCode(data)).toBe('unsafe-key');
  });

  it.each([
    [
      'a string where a number belongs',
      (d: ReturnType<typeof wrapper>) => {
        (d.circuit.boards as { rotation: unknown }[])[0]!.rotation = '90';
      },
    ],
    [
      'a missing field',
      (d: ReturnType<typeof wrapper>) => {
        delete (d.circuit.components as { rotation?: unknown }[])[0]!.rotation;
      },
    ],
    [
      'an unknown extra field',
      (d: ReturnType<typeof wrapper>) => {
        (d.circuit.wires as Record<string, unknown>[])[0]!.extra = 1;
      },
    ],
    [
      'an out-of-range coordinate',
      (d: ReturnType<typeof wrapper>) => {
        (d.circuit.boards as { position: { x: number } }[])[0]!.position.x = 1e12;
      },
    ],
    [
      'an out-of-range Setting',
      (d: ReturnType<typeof wrapper>) => {
        (d.circuit.components as { settings: Record<string, unknown> }[])[0]!.settings = {
          voltage: 400,
        };
      },
    ],
    [
      'an unknown Setting',
      (d: ReturnType<typeof wrapper>) => {
        (d.circuit.components as { settings: Record<string, unknown> }[])[0]!.settings = {
          power: 1,
        };
      },
    ],
    [
      'a string over 200 characters',
      (d: ReturnType<typeof wrapper>) => {
        (d.circuit.components as { label?: string }[])[0]!.label = 'x'.repeat(201);
      },
    ],
    [
      'a non-finite number',
      (d: ReturnType<typeof wrapper>) => {
        (d.circuit.boards as { rotation: number }[])[0]!.rotation = Number.NaN;
      },
    ],
    [
      'a bad colour',
      (d: ReturnType<typeof wrapper>) => {
        (d.circuit.wires as { colour: string }[])[0]!.colour = 'red;background:url(x)';
      },
    ],
    [
      'a duplicate id',
      (d: ReturnType<typeof wrapper>) => {
        (d.circuit.components as { id: string }[])[1]!.id = 'battery-1';
      },
    ],
  ])('rejects %s as invalid-data', (_, tamper) => {
    const data = wrapper();
    tamper(data);
    expect(errorCode(data)).toBe('invalid-data');
  });

  it('rejects an unknown Component definition id', () => {
    const data = wrapper();
    (data.circuit.components as { definitionId: string }[])[0]!.definitionId = 'flux-capacitor';
    expect(deserialise(data)).toEqual({
      ok: false,
      error: { code: 'unknown-component', detail: 'flux-capacitor' },
    });
  });

  it('rejects an unknown Board kind', () => {
    const data = wrapper();
    (data.circuit.boards as { kind: string }[])[0]!.kind = 'veroboard-3000';
    expect(errorCode(data)).toBe('unknown-board');
  });

  it('rejects a Wire that points at a missing Component', () => {
    const data = wrapper();
    (data.circuit.wires as { from: { componentId: string } }[])[0]!.from.componentId = 'ghost';
    expect(errorCode(data)).toBe('broken-reference');
  });

  it(`rejects more than ${LIMITS.maxComponents} Components`, () => {
    const data = wrapper();
    const one = (data.circuit.components as unknown[])[1];
    data.circuit.components = Array.from({ length: LIMITS.maxComponents + 1 }, (_, i) => ({
      ...(one as object),
      id: `r-${i}`,
    }));
    expect(errorCode(data)).toBe('too-many-items');
  });

  it(`rejects more than ${LIMITS.maxWires} Wires`, () => {
    const data = wrapper();
    data.circuit.wires = Array.from({ length: LIMITS.maxWires + 1 }, () => ({}));
    expect(errorCode(data)).toBe('too-many-items');
  });

  it('accepts exactly the maximum number of Components', () => {
    const data = wrapper();
    const one = (data.circuit.components as unknown[])[1];
    data.circuit.wires = [];
    data.circuit.components = Array.from({ length: LIMITS.maxComponents }, (_, i) => ({
      ...(one as object),
      id: `r-${i}`,
    }));
    expect(errorCode(data)).toBe('ok');
  });

  it.each([
    ['null', null],
    ['a number', 42],
    ['an array', []],
    ['a different format', { format: 'other', version: 1, circuit: {} }],
    ['a missing version', { format: 'sparkbench-circuit', circuit: {} }],
    ['a fractional version', { format: 'sparkbench-circuit', version: 1.5, circuit: {} }],
  ])('rejects %s as not-a-circuit', (_, data) => {
    expect(errorCode(data)).toBe('not-a-circuit');
  });

  it('rejects a missing circuit body as invalid-data', () => {
    expect(errorCode({ format: 'sparkbench-circuit', version: 1 })).toBe('invalid-data');
  });

  it('survives deeply nested input without throwing', () => {
    let deep: unknown = {};
    for (let i = 0; i < 100_000; i++) deep = { a: deep };
    expect(() =>
      deserialise({ format: 'sparkbench-circuit', version: 1, circuit: deep }),
    ).not.toThrow();
  });

  it('reports malformed JSON', () => {
    expect(parseSavedCircuit('{"format": ')).toEqual({
      ok: false,
      error: { code: 'malformed-json' },
    });
  });
});
