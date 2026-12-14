import { describe, expect, it } from 'vitest';

import type { Board, Circuit, Component } from './circuit';
import { applyCommand } from './commands/commands';
import { builtInDefinitions as defs } from './definitions';
import {
  lcdKeypadShield,
  motorShield,
  sensorShield,
  shieldBoards,
} from './definitions/starter-shields';
import { validateBoardDefinition } from './definitions/validate';
import { deriveNetlist, pinKey } from './netlist/deriveNetlist';
import { serialise, deserialise } from './persistence/serialise';
import { shieldFits } from './shields';
import { breadboardAt, circuit } from './testing/builders';

/** The starter-kit Shields (#280): their definitions and fitted parts. */

const uno: Component = {
  id: 'uno',
  definitionId: 'uno-board',
  placement: { type: 'bench', position: { x: 0, y: 0, z: -120 } },
  rotation: 0,
  settings: {},
};
const shieldOn = (kind: string): Board => ({
  id: 'sh',
  kind,
  position: { x: 0, y: 0, z: 0 },
  rotation: 0,
  stackedOn: 'uno',
});
const start = (): Circuit => circuit({ boards: [breadboardAt()], components: [uno] });

describe('the starter-kit Shields', () => {
  it.each(shieldBoards.map((d) => [d.id, d] as const))(
    '[unit] %s is a valid Board that fits Uno- and Mega-style boards',
    (_id, def) => {
      expect(validateBoardDefinition(def)).toEqual([]);
      expect(shieldFits(def, defs.requireComponent('uno-board'))).toBe(true);
      expect(shieldFits(def, defs.requireComponent('mega-board'))).toBe(true);
      expect(shieldFits(def, defs.requireComponent('pico-board'))).toBe(false);
    },
  );

  it('[unit] each fitted part names a real definition, and each of its Pins a Hole of its own', () => {
    for (const def of shieldBoards) {
      const holes = new Set(def.layout.holes.map((h) => h.id));
      const used = new Set<string>();
      for (const f of def.fitted ?? []) {
        const part = defs.requireComponent(f.definitionId);
        expect(Object.keys(f.pins).sort()).toEqual(part.pins.map((p) => p.id).sort());
        for (const hole of Object.values(f.pins)) {
          expect(holes.has(hole), `${def.id} ${hole}`).toBe(true);
          expect(used.has(hole), `${def.id} ${hole} used twice`).toBe(false);
          used.add(hole);
        }
      }
    }
  });

  it('[unit] adding a Shield fits its parts in the same step, and undo takes them away', () => {
    const before = start();
    const { circuit: after, inverse } = applyCommand(before, {
      type: 'addBoard',
      board: shieldOn('motor-shield'),
    });
    const fitted = after.components.filter(
      (c) => c.placement.type === 'board' && c.placement.boardId === 'sh',
    );
    expect(fitted.map((c) => c.id).sort()).toEqual(['sh-ic1', 'sh-ic2', 'sh-latch']);
    expect(applyCommand(after, { type: 'removeBoard', boardId: 'sh' }).circuit.components).toEqual(
      before.components,
    );
    expect(inverse.length).toBeGreaterThan(0);
  });

  it('[unit] the fitted parts join the board’s Pins through the Shield’s tracks', () => {
    const c = applyCommand(start(), { type: 'addBoard', board: shieldOn('motor-shield') }).circuit;
    const netlist = deriveNetlist(c, defs);
    const netOf = (component: string, pin: string) => netlist.pinNet.get(pinKey(component, pin));
    // The latch: SER on D8, SRCLK on D4, RCLK on D12, OE on D7.
    expect(netOf('sh-latch', '14')).toBe(netOf('uno', 'D8'));
    expect(netOf('sh-latch', '11')).toBe(netOf('uno', 'D4'));
    expect(netOf('sh-latch', '12')).toBe(netOf('uno', 'D12'));
    expect(netOf('sh-latch', '13')).toBe(netOf('uno', 'D7'));
    // M1's speed on D11, M2's on D3.
    expect(netOf('sh-ic1', '1')).toBe(netOf('uno', 'D11'));
    expect(netOf('sh-ic1', '9')).toBe(netOf('uno', 'D3'));
    expect(netOf('sh-ic2', '1')).toBe(netOf('uno', 'D6'));
    expect(netOf('sh-ic2', '9')).toBe(netOf('uno', 'D5'));
  });

  it('[unit] the LCD keypad shield’s LCD is on D4–D9 and its buttons on A0', () => {
    const c = applyCommand(start(), {
      type: 'addBoard',
      board: shieldOn('lcd-keypad-shield'),
    }).circuit;
    const netlist = deriveNetlist(c, defs);
    const netOf = (component: string, pin: string) => netlist.pinNet.get(pinKey(component, pin));
    for (const [lcd, board] of [
      ['rs', 'D8'],
      ['e', 'D9'],
      ['d4', 'D4'],
      ['d5', 'D5'],
      ['d6', 'D6'],
      ['d7', 'D7'],
    ])
      expect(netOf('sh-lcd', lcd!), lcd).toBe(netOf('uno', board!));
    expect(netOf('sh-key-right', '1')).toBe(netOf('uno', 'A0'));
    expect(lcdKeypadShield.fitted?.filter((f) => f.definitionId === 'push-button')).toHaveLength(5);
  });

  it('[unit] the sensor shield has no parts of its own', () => {
    expect(sensorShield.fitted ?? []).toEqual([]);
    expect(motorShield.fitted?.length).toBe(3);
  });

  it('[unit] a stacked motor shield and its parts survive a save', () => {
    const c = applyCommand(start(), { type: 'addBoard', board: shieldOn('motor-shield') }).circuit;
    const loaded = deserialise(serialise(c));
    expect(loaded.ok && loaded.value).toEqual(c);
  });
});
