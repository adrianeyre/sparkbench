import { describe, expect, it } from 'vitest';

import { arenaOf, DEFAULT_ARENA } from '../arena';
import { arenaPreset } from '../arena-presets';
import type { Circuit } from '../circuit';
import { fixturesForVersion } from './fixtures/fixtures';
import { circuitToJson, readCircuitFile } from './file';
import { CURRENT_VERSION, migrateV6ToV7, migrateV8ToV9 } from './migrations';
import { pack, unpack } from './pack';
import { deserialise, parseSavedCircuit, serialise } from './serialise';
import { decodeSharePayload, encodeSharePayload } from './share';

/**
 * The Arena saved with the Circuit (#210, save format version 7): older saves
 * open with the empty arena; an arena survives a save, a Share link, an
 * exported file and a Template unchanged.
 */
const withArena = fixturesForVersion(7).find((f) => f.name === 'robot-in-arena')!.data as {
  circuit: Circuit;
};

describe('the v6 → v7 step (#210)', () => {
  it('changes nothing: a v6 Circuit has no arena', () => {
    for (const { data } of fixturesForVersion(6)) {
      const { circuit } = data as { circuit: unknown };
      expect(migrateV6ToV7(circuit)).toEqual(circuit);
    }
  });

  it('[unit] a Circuit saved before this change opens with an empty arena', () => {
    for (const { name, data } of fixturesForVersion(6)) {
      const loaded = deserialise(data);
      expect(loaded.ok, name).toBe(true);
      if (!loaded.ok) continue;
      expect(loaded.value.arena).toBeUndefined();
      expect(arenaOf(loaded.value)).toEqual(DEFAULT_ARENA);
      expect(DEFAULT_ARENA.obstacles).toEqual([]);
      // And matches its v7 counterpart.
      const v7 = fixturesForVersion(7).find((f) => f.name === name)!.data as { circuit: Circuit };
      expect(loaded.value).toEqual(v7.circuit);
    }
  });
});

describe('a Circuit with an arena (#210)', () => {
  it('[unit] round-trips through save, Share link and export unchanged', async () => {
    const circuit = withArena.circuit;
    expect(circuit.arena?.obstacles).toHaveLength(3);

    // A save (the auto-save and the saves list both store `serialise`'s JSON).
    const saved = deserialise(JSON.parse(JSON.stringify(serialise(circuit))));
    expect(saved).toEqual({ ok: true, value: circuit });

    // A Share link: packed, compressed and base64url-encoded.
    const payload = await encodeSharePayload(circuit);
    expect(await decodeSharePayload(payload)).toEqual({ ok: true, value: circuit });
    expect(unpack(JSON.parse(JSON.stringify(pack(circuit, CURRENT_VERSION))))).toEqual(
      serialise(circuit),
    );

    // An exported file, opened again.
    const json = circuitToJson(circuit);
    expect(parseSavedCircuit(json)).toEqual({ ok: true, value: circuit });
    const file = { size: json.length, text: async () => json };
    expect(await readCircuitFile(file)).toEqual({ ok: true, value: circuit });
  });

  it('every preset round-trips too', async () => {
    for (const preset of ['empty', 'boxes', 'maze', 'ramp'] as const) {
      const circuit: Circuit = { ...withArena.circuit, arena: arenaPreset(preset) };
      expect(parseSavedCircuit(circuitToJson(circuit))).toEqual({ ok: true, value: circuit });
      const payload = await encodeSharePayload(circuit);
      expect(await decodeSharePayload(payload)).toEqual({ ok: true, value: circuit });
    }
  });

  it.each([
    ['an unknown grip', { floor: { grip: 'ice', size: { x: 3, z: 3 } } }],
    ['a tiny floor', { floor: { grip: 'wood', size: { x: 0.1, z: 3 } } }],
    ['a start off in the distance', { start: { x: 50, z: 0, heading: 0 } }],
    ['a heading past a half turn', { start: { x: 0, z: 0, heading: 270 } }],
    [
      'an obstacle with no height',
      {
        obstacles: [
          {
            id: 'a',
            kind: 'box',
            position: { x: 0, y: 0, z: 0 },
            size: { x: 0.2, y: 0, z: 0.2 },
            rotation: 0,
          },
        ],
      },
    ],
    [
      'two obstacles with one id',
      {
        obstacles: [0, 1].map(() => ({
          id: 'a',
          kind: 'box',
          position: { x: 0, y: 0, z: 0 },
          size: { x: 0.2, y: 0.2, z: 0.2 },
          rotation: 0,
        })),
      },
    ],
    ['an unknown key', { weather: 'rain' }],
  ])('refuses an arena with %s', (_, change) => {
    const saved = serialise({
      ...withArena.circuit,
      arena: { ...withArena.circuit.arena!, ...(change as object) },
    });
    const loaded = deserialise(JSON.parse(JSON.stringify(saved)));
    expect(loaded.ok).toBe(false);
  });
});

describe('goal zones saved with the arena (#211, ADR-0077)', () => {
  const withGoals = fixturesForVersion(7).find((f) => f.name === 'robot-with-goals')!.data as {
    circuit: Circuit;
  };

  it('[unit] round-trip through save, Share link and export unchanged', async () => {
    const circuit = withGoals.circuit;
    expect(circuit.arena?.goals).toHaveLength(2);
    expect(deserialise(JSON.parse(JSON.stringify(serialise(circuit))))).toEqual({
      ok: true,
      value: circuit,
    });
    const payload = await encodeSharePayload(circuit);
    expect(await decodeSharePayload(payload)).toEqual({ ok: true, value: circuit });
    const json = circuitToJson(circuit);
    expect(parseSavedCircuit(json)).toEqual({ ok: true, value: circuit });
  });

  it('pack goal zones as one more trailing entry, left out when there are none', () => {
    const packed = pack(withGoals.circuit, 7);
    const arena = packed.at(-1) as unknown[];
    expect(arena).toHaveLength(8);
    expect(arena[7]).toEqual([
      ['goal-1', -0.8, 0, -0.9, 0.4, 0.3, 15],
      ['goal-2', 1.1, 0.08, 0.9, 0.3, 0.3, 0],
    ]);
    // A link made before goal zones (seven entries) still opens, with no goal list.
    const older = pack(withArena.circuit, CURRENT_VERSION);
    expect((older.at(-1) as unknown[]).length).toBe(7);
    expect(unpack(older)).toEqual(serialise(withArena.circuit));
  });

  it('refuses a goal zone that breaks the limits on load', () => {
    const circuit = withGoals.circuit;
    const bad = {
      ...circuit,
      arena: { ...circuit.arena!, goals: [{ ...circuit.arena!.goals![0]!, id: 'box-1' }] },
    };
    expect(deserialise(serialise(bad)).ok).toBe(false);
  });
});

describe('Floor markings saved with the arena (#236, ADR-0089)', () => {
  const withMarkings = fixturesForVersion(9).find((f) => f.name === 'robot-with-markings')!
    .data as { circuit: Circuit };

  it('[unit] the v8 → v9 step changes nothing, and every v8 save opens as its v9 counterpart', () => {
    for (const { name, data } of fixturesForVersion(8)) {
      const { circuit } = data as { circuit: unknown };
      expect(migrateV8ToV9(circuit)).toEqual(circuit);
      const loaded = deserialise(data);
      expect(loaded.ok, name).toBe(true);
      const v9 = fixturesForVersion(9).find((f) => f.name === name)!.data as { circuit: Circuit };
      if (loaded.ok) expect(loaded.value).toEqual(v9.circuit);
    }
  });

  it('[unit] round-trip through save, Share link and export unchanged', async () => {
    const circuit = withMarkings.circuit;
    expect(circuit.arena?.markings?.map((m) => m.kind)).toEqual([
      'straight',
      'arc',
      'freehand',
      'patch',
    ]);
    expect(circuit.arena?.floor.colour).toBe('dark');
    expect(deserialise(JSON.parse(JSON.stringify(serialise(circuit))))).toEqual({
      ok: true,
      value: circuit,
    });
    const payload = await encodeSharePayload(circuit);
    expect(await decodeSharePayload(payload)).toEqual({ ok: true, value: circuit });
    expect(parseSavedCircuit(circuitToJson(circuit))).toEqual({ ok: true, value: circuit });
    for (const preset of ['oval', 'figureEight'] as const) {
      const track = { ...circuit, arena: arenaPreset(preset) };
      expect(await decodeSharePayload(await encodeSharePayload(track))).toEqual({
        ok: true,
        value: track,
      });
    }
  });

  it('packs markings and the floor colour as trailing entries, after an empty goal list', () => {
    const arena = pack(withMarkings.circuit, 9).at(-1) as unknown[];
    expect(arena).toHaveLength(10);
    expect(arena[7]).toEqual([]);
    expect((arena[8] as unknown[][])[0]).toEqual([
      'straight',
      'straight-1',
      'white',
      0.019,
      -0.5,
      0.5,
      0.5,
      0.5,
    ]);
    expect(arena[9]).toBe('dark');
    // An arena with neither still packs to seven entries, as before.
    expect(pack(withArena.circuit, 9).at(-1) as unknown[]).toHaveLength(7);
  });

  it('refuses markings that break the limits on load', () => {
    const circuit = withMarkings.circuit;
    const markings = circuit.arena!.markings!;
    const bad = (change: object) => ({
      ...circuit,
      arena: { ...circuit.arena!, markings: [{ ...markings[0]!, ...change }] },
    });
    expect(deserialise(serialise(bad({ width: 0.5 }))).ok).toBe(false);
    expect(deserialise(serialise(bad({ id: 'box-1' }))).ok).toBe(false);
    expect(deserialise(serialise(bad({ colour: 'red' }))).ok).toBe(false);
    expect(
      deserialise(
        serialise({
          ...circuit,
          arena: { ...circuit.arena!, floor: { ...circuit.arena!.floor, colour: 'pink' } },
        } as unknown as Circuit),
      ).ok,
    ).toBe(false);
  });
});
