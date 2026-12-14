import { describe, expect, it } from 'vitest';

import type { Circuit } from '../circuit';
import { builtInDefinitions as defs } from '../definitions';
import { HoleMap } from '../boards/holes';
import { deriveNetlist, pinKey } from '../netlist/deriveNetlist';
import { footprintSeats, movedPins } from '../placement';
import { fixturesForVersion } from './fixtures/fixtures';
import { CURRENT_VERSION, RETIRED_RADAR, migrateV12ToV13 } from './migrations';
import { pack, unpack } from './pack';
import { deserialise, serialise } from './serialise';

/**
 * The three-pin `microwave-radar-sensor` is retired in favour of `rcwl0516`
 * (#317, ADR-0117, save format version 13): an old save opens with an
 * RCWL-0516 in its place, joined to everything the old radar was.
 */
const v12 = fixturesForVersion(12).find((f) => f.name === 'radar-retired')!.data;
const v13 = fixturesForVersion(13).find((f) => f.name === 'radar-retired')!.data as {
  circuit: Circuit;
};

function loaded(): Circuit {
  const result = deserialise(v12);
  if (!result.ok) throw new Error(JSON.stringify(result));
  return result.value;
}

describe('the retired microwave radar sensor (#317)', () => {
  it('[unit] is no longer a Catalogue entry', () => {
    expect(CURRENT_VERSION).toBe(13);
    expect(defs.component(RETIRED_RADAR)).toBeUndefined();
    expect(defs.component('rcwl0516')).toBeDefined();
  });

  it('[unit] a v12 save opens with an RCWL-0516 in its place, Wires and all', () => {
    expect(loaded()).toEqual(v13.circuit);
  });

  it('[unit] keeps every connection: VCC becomes VIN; GND and OUT stay; 3V3 and CDS join nothing', () => {
    const circuit = loaded();
    const netlist = deriveNetlist(circuit, defs);
    const net = (component: string, pin: string) => netlist.pinNet.get(pinKey(component, pin));
    // On the breadboard: VIN in the old VCC Hole, on the battery's + column.
    expect(net('radar-1', 'vin')).toBe(net('battery-1', 'positive'));
    expect(net('radar-1', 'vin')).not.toBe(net('radar-1', 'gnd'));
    expect(net('radar-1', 'gnd')).not.toBe(net('radar-1', 'out'));
    // On the Bench: the Wires that went to VCC and GND go to VIN and GND.
    expect(net('radar-2', 'gnd')).toBe(net('battery-1', 'negative'));
    expect(net('radar-2', 'vin')).toBe(netlist.netOf.get('hole:board-1:j10'));
    // Nothing new is joined.
    for (const pin of ['v3', 'cds'])
      for (const other of ['vin', 'gnd', 'out'])
        expect(net('radar-1', pin) ?? null).not.toBe(net('radar-1', other));
  });

  it('[unit] the body stays where it was: only VIN’s lead is moved, to the old VCC Hole', () => {
    const circuit = loaded();
    const radar = circuit.components.find((c) => c.id === 'radar-1')!;
    const board = circuit.boards[0]!;
    const holes = new HoleMap(board, defs.board(board.kind)!);
    const definition = defs.component('rcwl0516')!;
    expect(movedPins(radar, definition, holes)).toEqual(['vin']);
    const natural = footprintSeats(radar, definition, holes)!;
    expect([natural.v3, natural.gnd, natural.out]).toEqual(['a10', 'a11', 'a12']);
  });

  it('[unit] every other v12 save opens as its v13 counterpart, unchanged', () => {
    for (const { name, data } of fixturesForVersion(12)) {
      if (name === 'radar-retired') continue;
      const { circuit: old } = data as { circuit: unknown };
      expect(migrateV12ToV13(old)).toBe(old);
      const result = deserialise(data);
      expect(result.ok, name).toBe(true);
      const want = fixturesForVersion(13).find((f) => f.name === name)!.data as {
        circuit: Circuit;
      };
      if (result.ok) expect(result.value).toEqual(want.circuit);
    }
  });

  it('[unit] the migrated Circuit round-trips through a save and a Share link', () => {
    const circuit = loaded();
    expect(deserialise(JSON.parse(JSON.stringify(serialise(circuit))))).toEqual({
      ok: true,
      value: circuit,
    });
    expect(unpack(JSON.parse(JSON.stringify(pack(circuit, CURRENT_VERSION))))).toEqual({
      format: 'sparkbench-circuit',
      version: CURRENT_VERSION,
      circuit,
    });
  });

  it('[unit] passes through anything that isn’t the expected shape, for validation to reject', () => {
    expect(migrateV12ToV13(null)).toBeNull();
    expect(migrateV12ToV13({ components: 'x' })).toEqual({ components: 'x' });
  });
});
