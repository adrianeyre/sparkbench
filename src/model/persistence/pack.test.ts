import { describe, expect, it } from 'vitest';

import type { Circuit } from '../circuit';
import { fixturesForVersion } from './fixtures/fixtures';
import { pack, unpack } from './pack';

const circuitWithPads: Circuit = {
  boards: [{ id: 'b', kind: 'breadboard', position: { x: 1, y: 2, z: 3 }, rotation: 90 }],
  components: [
    {
      id: 'r',
      definitionId: 'resistor',
      placement: {
        type: 'board',
        boardId: 'b',
        pins: { '1': { type: 'pad', padId: 'D13' }, '2': { type: 'hole', holeId: 'hello' } },
      },
      rotation: 270,
      settings: { resistance: 1000 },
    },
  ],
  wires: [
    {
      id: 'w',
      from: { type: 'pad', boardId: 'b', padId: 'GND' },
      to: { type: 'pin', componentId: 'r', pinId: '2' },
      bendPoints: [
        { x: 0, y: 1, z: 2 },
        { x: 3, y: 4, z: 5 },
      ],
      colour: '#000000',
    },
  ],
};

describe('pack / unpack', () => {
  it.each([
    ...[...fixturesForVersion(1), ...fixturesForVersion(2)].map(
      (f) => [f.name, (f.data as { circuit: Circuit }).circuit] as const,
    ),
    ['pads, holes and bend points', circuitWithPads] as const,
  ])('round-trips %s', (_, circuit) => {
    expect(unpack(JSON.parse(JSON.stringify(pack(circuit, 1))))).toEqual({
      format: 'sparkbench-circuit',
      version: 1,
      circuit,
    });
  });

  it.each(
    fixturesForVersion(3).map((f) => [f.name, (f.data as { circuit: Circuit }).circuit] as const),
  )('round-trips the v3 %s fixture', (_, circuit) => {
    expect(unpack(JSON.parse(JSON.stringify(pack(circuit, 3))))).toEqual({
      format: 'sparkbench-circuit',
      version: 3,
      circuit,
    });
  });

  it.each(
    fixturesForVersion(4).map((f) => [f.name, (f.data as { circuit: Circuit }).circuit] as const),
  )('round-trips the v4 %s fixture', (_, circuit) => {
    expect(unpack(JSON.parse(JSON.stringify(pack(circuit, 4))))).toEqual({
      format: 'sparkbench-circuit',
      version: 4,
      circuit,
    });
  });

  it.each(
    fixturesForVersion(5).map((f) => [f.name, (f.data as { circuit: Circuit }).circuit] as const),
  )("round-trips the v5 %s fixture, a moved Pin's anchor included", (_, circuit) => {
    expect(unpack(JSON.parse(JSON.stringify(pack(circuit, 5))))).toEqual({
      format: 'sparkbench-circuit',
      version: 5,
      circuit,
    });
  });

  it.each(
    fixturesForVersion(6).map((f) => [f.name, (f.data as { circuit: Circuit }).circuit] as const),
  )("round-trips the v6 %s fixture, a Program's language included", (_, circuit) => {
    expect(unpack(JSON.parse(JSON.stringify(pack(circuit, 6))))).toEqual({
      format: 'sparkbench-circuit',
      version: 6,
      circuit,
    });
  });

  it.each(
    fixturesForVersion(7).map((f) => [f.name, (f.data as { circuit: Circuit }).circuit] as const),
  )(
    "round-trips the v7 %s fixture, its arena and a Program's language included (#210)",
    (_, circuit) => {
      expect(unpack(JSON.parse(JSON.stringify(pack(circuit, 7))))).toEqual({
        format: 'sparkbench-circuit',
        version: 7,
        circuit,
      });
    },
  );

  it.each(
    fixturesForVersion(8).map((f) => [f.name, (f.data as { circuit: Circuit }).circuit] as const),
  )('round-trips the v8 %s fixture, a Program of several files included (#224)', (_, circuit) => {
    expect(unpack(JSON.parse(JSON.stringify(pack(circuit, 8))))).toEqual({
      format: 'sparkbench-circuit',
      version: 8,
      circuit,
    });
  });

  it.each(
    fixturesForVersion(9).map((f) => [f.name, (f.data as { circuit: Circuit }).circuit] as const),
  )('round-trips the v9 %s fixture, its Floor markings included (#236)', (_, circuit) => {
    expect(unpack(JSON.parse(JSON.stringify(pack(circuit, 9))))).toEqual({
      format: 'sparkbench-circuit',
      version: 9,
      circuit,
    });
  });

  it.each(
    fixturesForVersion(10).map((f) => [f.name, (f.data as { circuit: Circuit }).circuit] as const),
  )('round-trips the v10 %s fixture, its Track cuts included (#268)', (_, circuit) => {
    expect(unpack(JSON.parse(JSON.stringify(pack(circuit, 10))))).toEqual({
      format: 'sparkbench-circuit',
      version: 10,
      circuit,
    });
  });

  it.each(
    fixturesForVersion(11).map((f) => [f.name, (f.data as { circuit: Circuit }).circuit] as const),
  )('round-trips the v11 %s fixture, its logic probes included (#249)', (_, circuit) => {
    expect(unpack(JSON.parse(JSON.stringify(pack(circuit, 11))))).toEqual({
      format: 'sparkbench-circuit',
      version: 11,
      circuit,
    });
  });

  it.each(
    fixturesForVersion(12).map((f) => [f.name, (f.data as { circuit: Circuit }).circuit] as const),
  )('round-trips the v12 %s fixture, a stacked Shield included (#267)', (_, circuit) => {
    expect(unpack(JSON.parse(JSON.stringify(pack(circuit, 12))))).toEqual({
      format: 'sparkbench-circuit',
      version: 12,
      circuit,
    });
  });

  it.each(
    fixturesForVersion(13).map((f) => [f.name, (f.data as { circuit: Circuit }).circuit] as const),
  )('round-trips the v13 %s fixture, a migrated RCWL-0516 included (#317)', (_, circuit) => {
    expect(unpack(JSON.parse(JSON.stringify(pack(circuit, 13))))).toEqual({
      format: 'sparkbench-circuit',
      version: 13,
      circuit,
    });
  });

  it('keeps an id when a reference points at nothing in the Circuit', () => {
    const dangling: Circuit = {
      ...circuitWithPads,
      wires: [
        { ...circuitWithPads.wires[0]!, to: { type: 'pin', componentId: 'missing', pinId: '1' } },
      ],
    };
    const unpacked = unpack(pack(dangling, 1)) as { circuit: Circuit };
    expect(unpacked.circuit.wires[0]!.to).toEqual({
      type: 'pin',
      componentId: 'missing',
      pinId: '1',
    });
  });

  it.each([
    ['not an array', { a: 1 }],
    ['the wrong marker', ['xx', 1, [], [], []]],
    [
      'an out-of-range reference',
      ['sb', 1, [], [], [['w', [0, 5, '1'], [0, 5, '2'], [], '#000000']]],
    ],
    [
      'a bad seat',
      [
        'sb',
        1,
        [['b', 'breadboard', 0, 0, 0, 0]],
        [['r', 'resistor', 0, {}, [0, ['1', 'x9']]]],
        [],
      ],
    ],
  ])('returns undefined for %s', (_, data) => {
    expect(unpack(data)).toBeUndefined();
  });
});
