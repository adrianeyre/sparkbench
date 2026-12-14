import { describe, expect, it } from 'vitest';

import type { Circuit, Component } from '../circuit';
import { builtInDefinitions as defs } from '../definitions';
import { holeMapsFor, rotationInPlace, shiftComponents } from '../editing';
import { componentAnchor, movedPins, pinMovedPlacement } from '../placement';
import { breadboardAt, circuit, hole, onBoard, wire } from '../testing/builders';
import { applyCommand, CommandError, type Command } from './commands';
import { applyPatches } from './patches';

/**
 * Moving one Pin's lead to another Hole (#152): the end of a battery's lead, or
 * a resistor's leg, goes in a different Hole while the body stays where it is.
 */
function bench(): Circuit {
  return circuit({
    boards: [breadboardAt()],
    components: [
      onBoard('bat', 'battery', { positive: 'b10', negative: 'a10' }, { voltage: 9 }),
      onBoard('r1', 'resistor', { '1': 'e20', '2': 'e24' }),
    ],
    wires: [wire('w', hole('c30'), hole('tp3'))],
  });
}

const maps = (c: Circuit) => holeMapsFor(c, defs);
const holesOf = (c: Circuit) => maps(c).get('bb')!;
const component = (c: Circuit, id: string) => c.components.find((x) => x.id === id)!;

function movePin(c: Circuit, componentId: string, pinId: string, to: string): Command {
  const target = component(c, componentId);
  const placement = pinMovedPlacement(
    target,
    defs.component(target.definitionId)!,
    holesOf(c),
    pinId,
    to,
  );
  if (!placement) throw new Error('no placement');
  return { type: 'movePin', componentId, pinId, placement };
}

describe('moving a Pin to another Hole', () => {
  it('moves just that Pin, keeps the body where it was, and undoes exactly', () => {
    const before = bench();
    const command = movePin(before, 'bat', 'positive', 'a20');
    const applied = applyCommand(before, command);
    const bat = component(applied.circuit, 'bat');
    expect(bat.placement).toEqual({
      type: 'board',
      boardId: 'bb',
      pins: {
        positive: { type: 'hole', holeId: 'a20' },
        negative: { type: 'hole', holeId: 'a10' },
      },
      anchor: 'b10',
    });
    const def = defs.component('battery')!;
    expect(componentAnchor(bat, def, maps(applied.circuit))).toEqual(
      componentAnchor(component(before, 'bat'), def, maps(before)),
    );
    expect(movedPins(bat, def, holesOf(applied.circuit))).toEqual(['positive']);
    expect(applyPatches(applied.circuit, applied.inverse)).toEqual(before);
  });

  it('a lead put back in its own Hole leaves no anchor behind', () => {
    const moved = applyCommand(bench(), movePin(bench(), 'r1', '2', 'a28')).circuit;
    const back = applyCommand(moved, movePin(moved, 'r1', '2', 'e24')).circuit;
    expect(component(back, 'r1')).toEqual(component(bench(), 'r1'));
  });

  it('the first Pin can move too: the body stays put', () => {
    const before = bench();
    const after = applyCommand(before, movePin(before, 'r1', '1', 'a15')).circuit;
    const def = defs.component('resistor')!;
    expect(componentAnchor(component(after, 'r1'), def, maps(after))).toEqual(
      componentAnchor(component(before, 'r1'), def, maps(before)),
    );
    expect(movedPins(component(after, 'r1'), def, holesOf(after))).toEqual(['1']);
  });

  it('refuses a Hole holding another Pin or a Wire end', () => {
    const c = bench();
    expect(() => applyCommand(c, movePin(c, 'bat', 'positive', 'e20'))).toThrow(CommandError);
    expect(() => applyCommand(c, movePin(c, 'bat', 'positive', 'c30'))).toThrow(CommandError);
    expect(() => applyCommand(c, movePin(c, 'bat', 'positive', 'a10'))).toThrow(CommandError);
  });

  it('refuses a placement that moves another Pin as well', () => {
    const c = bench();
    const command = {
      type: 'movePin',
      componentId: 'r1',
      pinId: '1',
      placement: onBoard('r1', 'resistor', { '1': 'a1', '2': 'a5' }).placement,
    } as const;
    expect(() => applyCommand(c, command)).toThrow(/Only Pin/);
  });

  it('refuses a Hole that is not on the Board', () => {
    const c = bench();
    const r1 = component(c, 'r1');
    if (r1.placement.type !== 'board') throw new Error('on a Board');
    const placement = {
      ...r1.placement,
      pins: { ...r1.placement.pins, '2': { type: 'hole' as const, holeId: 'zz99' } },
    };
    expect(() =>
      applyCommand(c, { type: 'movePin', componentId: 'r1', pinId: '2', placement }),
    ).toThrow(CommandError);
  });

  it('moving the Component takes its moved lead and its body along', () => {
    const moved = applyCommand(bench(), movePin(bench(), 'r1', '2', 'a28')).circuit;
    const shift = shiftComponents(moved, ['r1'], { dx: 2.54, dz: 0 }, maps(moved))!;
    expect(shift.valid).toBe(true);
    expect(shift.moves[0]!.placement).toEqual({
      type: 'board',
      boardId: 'bb',
      pins: { '1': { type: 'hole', holeId: 'e21' }, '2': { type: 'hole', holeId: 'a29' } },
      anchor: 'e21',
    });
  });

  it('rotating turns the body about its anchor and puts the leads back on the footprint', () => {
    const moved = applyCommand(bench(), movePin(bench(), 'r1', '1', 'a15')).circuit;
    const turn = rotationInPlace(moved, 'r1', defs)!;
    expect('anchor' in turn.placement).toBe(false);
    const turned: Component = { ...component(moved, 'r1'), ...turn };
    expect(movedPins(turned, defs.component('resistor')!, holesOf(moved))).toEqual([]);
    expect(turned.placement.type === 'board' && turned.placement.pins['1']).toEqual({
      type: 'hole',
      holeId: 'e20',
    });
  });
});
