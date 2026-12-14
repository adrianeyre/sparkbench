import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { arenaOf, ROBOT_CHASSIS } from '../../src/model';
import { builtInDefinitions } from '../../src/model/definitions';
import { buildElectricalNetlist } from '../../src/model/netlist/electrical';
import { deserialise } from '../../src/model/persistence/serialise';
import { loadArenaPhysics } from '../../src/sim/arena/loader';
import type { ArenaWorldFactory, CollisionEvent } from '../../src/sim/arena/types';
import { Run } from '../../src/sim/run';

/**
 * The robot Templates in long Arena Runs, pumped every 4 ms as the page's
 * frames pump the worker. Each robot's motor windings once made a step of a
 * few nanoseconds (a crossing just before a board's event) look singular, so
 * the Run failed with couldNotSolve on the board and the driver after a few
 * seconds and paused.
 */
let createWorld: ArenaWorldFactory;
beforeAll(async () => {
  createWorld = await loadArenaPhysics();
});

function template(id: string) {
  const file = resolve(import.meta.dirname, `../../content/templates/${id}/${id}.json`);
  const stored = JSON.parse(readFileSync(file, 'utf8')) as { circuit: unknown };
  const loaded = deserialise(stored.circuit);
  if (!loaded.ok) throw new Error(`${id} does not load`);
  return loaded.value;
}

describe('robot Templates in an Arena Run pumped every 4 ms', () => {
  it.each(['robot-chassis', 'obstacle-avoider'])(
    '[unit] the %s Template runs 10 s with no Fault',
    (id) => {
      const circuit = template(id);
      const robot = circuit.components.find((c) => c.definitionId === 'robot-chassis')!;
      const mass = Number(robot.settings?.mass ?? ROBOT_CHASSIS.mass.default);
      const run = new Run(buildElectricalNetlist(circuit, builtInDefinitions), {
        arena: {
          spec: { arena: arenaOf(circuit), robots: [{ componentId: robot.id, mass }] },
          createWorld,
        },
        // Simulated time only: a busy test machine pausing the process must not count
        // against the solver's wall-clock budget.
        now: () => 0,
      });
      const collisions: CollisionEvent[] = [];
      for (let frame = 1; frame <= 2500 && run.ok; frame += 1) {
        run.advance(frame * 0.004, undefined, { exact: true });
        collisions.push(...run.takeCollisions());
      }
      expect(run.faults).toEqual([]);
      expect(run.time).toBeCloseTo(10, 6);
      // The obstacle-avoider stops and turns before its Arena's wall.
      if (circuit.arena) expect(collisions).toEqual([]);
      run.dispose();
    },
    300_000,
  );
});
