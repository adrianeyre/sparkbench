import { describe, expect, it } from 'vitest';
import {
  AssemblyTarget,
  assemblyProgress,
  disassemble,
  solderKey,
  TRAY_Z,
  trayComponents,
} from './assembly';
import type { Circuit, Placement } from './circuit';
import { builtInDefinitions as definitions } from './definitions';
import { ledCircuit } from './testing/builders';

const seats = (pins: Record<string, string>): Placement => ({
  type: 'board',
  boardId: 'bb',
  pins: Object.fromEntries(Object.entries(pins).map(([p, h]) => [p, { type: 'hole', holeId: h }])),
});

const put = (circuit: Circuit, id: string, placement: Placement): Circuit => ({
  ...circuit,
  components: circuit.components.map((c) => (c.id === id ? { ...c, placement } : c)),
});

describe('Assembly (#83)', () => {
  const original = ledCircuit(470);
  const target = new AssemblyTarget(original, definitions);

  it('takes every Board-mounted Component to the tray and leaves the battery and Wires', () => {
    const apart = disassemble(original);
    expect(trayComponents(original).map((c) => c.id)).toEqual(['r1', 'led']);
    for (const id of ['r1', 'led']) {
      const c = apart.components.find((x) => x.id === id)!;
      expect(c.placement.type).toBe('bench');
      expect(c.placement.type === 'bench' && c.placement.position.z).toBe(TRAY_Z);
    }
    expect(apart.components.find((c) => c.id === 'bat')).toEqual(
      original.components.find((c) => c.id === 'bat'),
    );
    expect(apart.wires).toEqual(original.wires);
  });

  it('leaves the solder behind: joints of tray Components are dropped, others kept (#104)', () => {
    const soldered: Circuit = {
      ...original,
      joints: [
        { id: 'j1', componentId: 'led', pinId: 'anode' },
        { id: 'j2', componentId: 'bat', pinId: 'positive' },
      ],
    };
    expect(disassemble(soldered).joints).toEqual([
      { id: 'j2', componentId: 'bat', pinId: 'positive' },
    ]);
    expect(disassemble(original)).not.toHaveProperty('joints');
  });

  it('accepts the original Holes', () => {
    expect(target.check('led', seats({ anode: 'b10', cathode: 'b11' }))).toEqual({ ok: true });
  });

  it('accepts other Holes in the same strips (topology, not position)', () => {
    expect(target.check('led', seats({ anode: 'e10', cathode: 'd11' }))).toEqual({ ok: true });
  });

  it('rejects a reversed LED, naming the swapped Pins', () => {
    expect(target.check('led', seats({ anode: 'b11', cathode: 'b10' }))).toEqual({
      ok: false,
      reason: 'reversed',
      pins: ['anode', 'cathode'],
    });
  });

  it('accepts a resistor either way round', () => {
    expect(target.check('r1', seats({ '1': 'a10', '2': 'a5' }))).toEqual({ ok: true });
  });

  it('rejects a Component in the wrong strips', () => {
    expect(target.check('led', seats({ anode: 'b20', cathode: 'b21' }))).toMatchObject({
      ok: false,
      reason: 'wrongPlace',
    });
  });

  it('counts progress and completes when every Component is back and every Pin soldered', () => {
    let now = disassemble(original);
    const soldered = new Set<string>();
    expect(assemblyProgress(target, now, definitions, soldered)).toMatchObject({
      placed: 0,
      components: 2,
      pins: 4,
      complete: false,
    });
    now = put(now, 'r1', seats({ '1': 'a5', '2': 'a10' }));
    now = put(now, 'led', seats({ anode: 'b10', cathode: 'b11' }));
    expect(assemblyProgress(target, now, definitions, soldered)).toMatchObject({
      placed: 2,
      soldered: 0,
      complete: false,
    });
    for (const [c, p] of [
      ['r1', '1'],
      ['r1', '2'],
      ['led', 'anode'],
      ['led', 'cathode'],
    ] as const)
      soldered.add(solderKey(c, p));
    expect(assemblyProgress(target, now, definitions, soldered)).toMatchObject({
      soldered: 4,
      complete: true,
    });
  });
});
