import { describe, expect, it } from 'vitest';

import { HoleMap } from '../../src/model/boards/holes';
import { builtInDefinitions as definitions } from '../../src/model/definitions';
import { DEFAULT_PROGRAM } from '../../src/model/definitions/microcontroller';
import { deserialise } from '../../src/model/persistence/serialise';
import { candidateFromAnchorHole } from '../../src/model/placement';
import type { Circuit } from '../../src/model/circuit';
import { runCircuit } from '../../src/sim/testing/run-circuit';

/**
 * The Nano-style board keeps the old microcontroller Board's definition id
 * (#165, ADR-0065), so a save from before the board family opens unchanged
 * and still runs its Program.
 */
describe('a version 4 save with a `microcontroller` Component (#165)', () => {
  const board = { id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 };
  const empty: Circuit = { boards: [board], components: [], wires: [] };
  const holes = new HoleMap(board, definitions.requireBoard('breadboard'));
  const at = candidateFromAnchorHole(
    empty,
    holes,
    definitions.requireComponent('microcontroller'),
    0,
    'e30',
  )!;
  const component = {
    id: 'mcu',
    definitionId: 'microcontroller',
    placement: {
      type: 'board',
      boardId: 'bb',
      pins: Object.fromEntries(
        Object.entries(at.pins).map(([pin, holeId]) => [pin, { type: 'hole', holeId }]),
      ),
    },
    rotation: 0,
    settings: {},
    program: DEFAULT_PROGRAM,
  };
  const saved = {
    format: 'sparkbench-circuit',
    version: 4,
    circuit: { boards: [board], components: [component], wires: [] },
  };

  it('opens unchanged', () => {
    expect(at.valid).toBe(true);
    const result = deserialise(JSON.parse(JSON.stringify(saved)));
    expect(result).toEqual({ ok: true, value: expect.anything() });
    if (!result.ok) return;
    expect(result.value.components).toEqual([component]);
  });

  it('runs Blink: its on-board LED turns on, then off, once a second', () => {
    const result = deserialise(JSON.parse(JSON.stringify(saved)));
    if (!result.ok) throw new Error('did not open');
    const run = runCircuit(result.value);
    const led = (t: number) => Math.abs(run.until(t).at(-1)!.elements['mcu/ledL']!.current);
    expect(led(0.5)).toBeGreaterThan(1e-3);
    expect(led(1.5)).toBeLessThan(1e-4);
    expect(led(2.5)).toBeGreaterThan(1e-3);
  });
});
