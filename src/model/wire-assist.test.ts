import { describe, expect, it } from 'vitest';
import { builtInDefinitions as definitions } from './definitions';
import { ledCircuit } from './testing/builders';
import { suggestNextWire } from './wire-assist';

describe('auto-wire assist suggestions (#115)', () => {
  const complete = ledCircuit(470);
  // The same Circuit without the Wire from the LED's cathode strip to the − rail.
  const open = { ...complete, wires: complete.wires.slice(0, -1) };

  it('suggests the LED cathode to the nearest − rail, from a free Hole in its strip', () => {
    const s = suggestNextWire(open, definitions);
    expect(s).toMatchObject({ componentId: 'led', pinId: 'cathode', boardId: 'bb', rail: '-' });
    // The cathode is in b11: start in column 11 (rows a–e), end on a − rail Hole.
    expect(s!.from).toMatch(/^[a-e]11$/);
    expect(s!.from).not.toBe('b11');
    expect(s!.to).toMatch(/^(tn|bn)\d+$/);
  });

  it('prefers the − rail joined to the battery, even when another is nearer', () => {
    // The battery's − lead goes to tn1 (the top − rail).
    expect(suggestNextWire(open, definitions)!.to).toMatch(/^tn\d+$/);
  });

  it('suggests nothing once the Pin is joined to a − rail, even an unpowered one', () => {
    const toBottom = {
      ...open,
      wires: [
        ...open.wires,
        {
          id: 'wb',
          from: { type: 'hole' as const, boardId: 'bb', holeId: 'e11' },
          to: { type: 'hole' as const, boardId: 'bb', holeId: 'bn11' },
          bendPoints: [],
          colour: '#1a1a1a',
        },
      ],
    };
    expect(suggestNextWire(toBottom, definitions)).toBeNull();
  });

  it('suggests nothing when every Pin is joined', () => {
    expect(suggestNextWire(complete, definitions)).toBeNull();
  });

  it('never suggests an LED anode straight to +', () => {
    const bare = {
      ...complete,
      components: complete.components.filter((c) => c.id !== 'r1'),
      wires: complete.wires.slice(0, 2),
    };
    const s = suggestNextWire(bare, definitions);
    expect(s?.pinId).toBe('cathode');
  });

  it('skips a dismissed suggestion', () => {
    expect(suggestNextWire(open, definitions, new Set(['led:cathode']))).toBeNull();
  });

  it('never ends on a Hole that is already used', () => {
    const s = suggestNextWire(open, definitions)!;
    const used = open.wires.flatMap((w) =>
      [w.from, w.to].flatMap((e) => (e.type === 'hole' ? [e.holeId] : [])),
    );
    expect(used).not.toContain(s.to);
    expect(used).not.toContain(s.from);
  });
});
