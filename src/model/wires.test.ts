import { describe, expect, it } from 'vitest';

import { applyCommand, CommandError } from './commands/commands';
import { createHistory } from './commands/history';
import { builtInDefinitions } from './definitions';
import { deriveNetlist } from './netlist/deriveNetlist';
import { createCircuitStore } from './store';
import { minPairwiseDelta, type Deficiency } from './testing/colour';
import { breadboardAt, circuit, hole, onBench, onBoard, pin, wire } from './testing/builders';
import {
  MAINS_WIRE_PALETTE,
  mainsWireHex,
  suggestWireColour,
  WIRE_BLACK,
  WIRE_PALETTE,
  WIRE_RED,
  wireColour,
} from './wires';

const start = () =>
  circuit({
    boards: [breadboardAt()],
    components: [onBoard('led', 'led', { anode: 'a10', cathode: 'a11' })],
  });

const netOf = (c: ReturnType<typeof start>, key: string) =>
  deriveNetlist(c, builtInDefinitions).netOf.get(key);

describe('addWire (#28)', () => {
  it('joins the Nets of its two ends, and undo splits them again', () => {
    const store = createCircuitStore(start());
    const history = createHistory(store);
    expect(netOf(store.get(), 'hole:bb:tp1')).not.toBe(netOf(store.get(), 'pin:led:anode'));

    history.apply({ type: 'addWire', wire: wire('w1', hole('tp1'), hole('c10')) });
    const added = store.get().wires[0]!;
    expect(added.from).toEqual({ type: 'hole', boardId: 'bb', holeId: 'tp1' });
    expect(added.to).toEqual({ type: 'hole', boardId: 'bb', holeId: 'c10' });
    expect(netOf(store.get(), 'hole:bb:tp1')).toBe(netOf(store.get(), 'pin:led:anode'));

    history.undo();
    expect(netOf(store.get(), 'hole:bb:tp1')).not.toBe(netOf(store.get(), 'pin:led:anode'));
    expect(store.get()).toEqual(start());
  });

  it('can end on a Component Pin', () => {
    const after = applyCommand(start(), {
      type: 'addWire',
      wire: wire('w1', hole('tn1'), pin('led', 'cathode')),
    }).circuit;
    expect(netOf(after, 'hole:bb:tn1')).toBe(netOf(after, 'pin:led:cathode'));
  });

  it('cannot start and end on the same connection point', () => {
    for (const end of [hole('c10'), pin('led', 'anode')]) {
      expect(() =>
        applyCommand(start(), { type: 'addWire', wire: wire('w1', end, { ...end }) }),
      ).toThrow(CommandError);
    }
  });

  it('cannot reference a Component or Board that is not there', () => {
    expect(() =>
      applyCommand(start(), { type: 'addWire', wire: wire('w1', hole('c10'), pin('nope', '1')) }),
    ).toThrow(CommandError);
    expect(() =>
      applyCommand(start(), {
        type: 'addWire',
        wire: wire('w1', hole('c10'), hole('c12', 'other')),
      }),
    ).toThrow(CommandError);
  });

  it('recolouring is one command and does not change connectivity', () => {
    const wired = applyCommand(start(), {
      type: 'addWire',
      wire: wire('w1', hole('tp1'), hole('c10')),
    }).circuit;
    const recoloured = applyCommand(wired, {
      type: 'editWire',
      wireId: 'w1',
      colour: WIRE_PALETTE[3]!.hex,
    }).circuit;
    expect(deriveNetlist(recoloured, builtInDefinitions).nets).toEqual(
      deriveNetlist(wired, builtInDefinitions).nets,
    );
  });
});

describe('Wire palette (#28)', () => {
  it('has eight colours, each with a name and its own pattern', () => {
    expect(WIRE_PALETTE).toHaveLength(8);
    expect(new Set(WIRE_PALETTE.map((c) => c.hex)).size).toBe(8);
    expect(new Set(WIRE_PALETTE.map((c) => c.pattern)).size).toBe(8);
    expect(new Set(WIRE_PALETTE.map((c) => c.nameKey)).size).toBe(8);
  });

  const deficiencies: Deficiency[] = ['deuteranopia', 'protanopia', 'tritanopia'];
  for (const deficiency of deficiencies) {
    it(`minimum pairwise CIEDE2000 ΔE ≥ 20 under simulated ${deficiency}`, () => {
      expect(
        minPairwiseDelta(
          WIRE_PALETTE.map((c) => c.hex),
          deficiency,
        ),
      ).toBeGreaterThanOrEqual(20);
    });
  }

  it('is distinguishable with normal colour vision too', () => {
    expect(minPairwiseDelta(WIRE_PALETTE.map((c) => c.hex))).toBeGreaterThanOrEqual(20);
  });

  it('looks colours up by hex', () => {
    expect(wireColour('#D62828')?.id).toBe('red');
    expect(wireColour('#123456')).toBeUndefined();
  });

  it('has brown, blue and green-and-yellow mains colours, told apart from each other (#192)', () => {
    expect(MAINS_WIRE_PALETTE.map((c) => c.id)).toEqual(['brown', 'blue', 'greenYellow']);
    expect(wireColour(mainsWireHex('brown'))?.id).toBe('brown');
    expect(wireColour(mainsWireHex('greenYellow'))?.id).toBe('greenYellow');
    expect(mainsWireHex('blue')).toBe(WIRE_PALETTE[3]!.hex);
    const hexes = MAINS_WIRE_PALETTE.map((c) => c.hex);
    expect(minPairwiseDelta(hexes)).toBeGreaterThanOrEqual(20);
    for (const deficiency of deficiencies)
      expect(minPairwiseDelta(hexes, deficiency), deficiency).toBeGreaterThanOrEqual(20);
  });
});

describe('suggested Wire colour (#28)', () => {
  it('is red for a + rail, black for a − rail, otherwise cycles the palette', () => {
    const c = start();
    expect(suggestWireColour(c, hole('tp4'), hole('c10'))).toBe(WIRE_RED);
    expect(suggestWireColour(c, hole('c10'), hole('bp2'))).toBe(WIRE_RED);
    expect(suggestWireColour(c, hole('tn4'), hole('c10'))).toBe(WIRE_BLACK);
    expect(suggestWireColour(c, hole('c10'), hole('bn9'))).toBe(WIRE_BLACK);
    const first = suggestWireColour(c, hole('c10'), hole('c20'));
    const second = suggestWireColour(
      { ...c, wires: [wire('w', hole('a1'), hole('a2'))] },
      hole('c10'),
      hole('c20'),
    );
    expect([WIRE_RED, WIRE_BLACK]).not.toContain(first);
    expect(second).not.toBe(first);
  });
});

describe('mains Wire colours (#192)', () => {
  const cct = circuit({ components: [onBench('m', 'mains-supply'), onBench('l', 'lamp-holder')] });
  const p = (componentId: string, pinId: string) => ({ type: 'pin' as const, componentId, pinId });

  it('suggests brown for live, blue for neutral and green-and-yellow for earth', () => {
    expect(suggestWireColour(cct, p('m', 'L'), p('l', 'L'))).toBe(mainsWireHex('brown'));
    expect(suggestWireColour(cct, p('m', 'N'), p('l', 'N'))).toBe(mainsWireHex('blue'));
    expect(suggestWireColour(cct, p('m', 'E'), p('l', 'L'))).toBe(mainsWireHex('greenYellow'));
  });
});
