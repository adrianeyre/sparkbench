import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

import { ROBOT_CHALLENGES, type RobotSolution } from '../../scripts/challenges/robots.ts';
import { readContent } from '../../scripts/content-files.ts';
import { parseItem } from '../../src/learning/content/schema';
import type { Challenge } from '../../src/learning/content/types';
import type { Circuit } from '../../src/model';
import { evaluateCheck } from '../../src/model/checks';
import { builtInDefinitions as definitions } from '../../src/model/definitions';
import { loadArenaPhysics } from '../../src/sim/arena/loader';
import type { ArenaWorldFactory } from '../../src/sim/arena/types';
import { runCircuit } from '../../src/sim/testing/run-circuit';

/**
 * #211: the Robots Challenges, judged in the Arena. Each reference solution,
 * applied to the stored starting Circuit as a learner would (a new Program, or
 * a lighter robot), passes on every Run, and lands in the same place each
 * time (the Arena is deterministic). The starting Circuit doesn't pass.
 */
const ROOT = resolve(import.meta.dirname, '../..');
const folders = readContent(ROOT).filter((f) => f.kind === 'challenges');

let createWorld: ArenaWorldFactory;
beforeAll(async () => {
  createWorld = await loadArenaPhysics();
});

function load(id: string): Challenge {
  const parsed = parseItem('challenges', folders.find((f) => f.id === id)?.json);
  if (!parsed.ok) throw new Error(`${id}: ${parsed.errors.join('; ')}`);
  return parsed.value;
}

/** The learner's edit: the board's Program, and the robot's mass Setting. */
function solve(circuit: Circuit, solution: RobotSolution): Circuit {
  return {
    ...circuit,
    components: circuit.components.map((c) => {
      if (solution.program !== undefined && c.definitionId === 'microcontroller')
        return { ...c, program: solution.program };
      if (solution.mass !== undefined && c.definitionId === 'robot-chassis')
        return { ...c, settings: { ...c.settings, mass: solution.mass } };
      return c;
    }),
  };
}

/** Runs in the Arena, checking every 50 ms as the Challenge does. Passed at some point, and the final pose. */
function play(item: Challenge, circuit: Circuit, seconds: number) {
  const r = runCircuit(circuit, definitions, { createWorld });
  let passed = false;
  try {
    for (let t = 0.05; t <= seconds + 1e-9 && !passed; t += 0.05) {
      const samples = r.until(t).slice(-5000);
      const result = evaluateCheck(item.check, {
        circuit,
        definitions,
        samples,
        damaged: r.damaged(),
        collisions: r.collisions,
      });
      passed = result.pass;
    }
    const pose = r.samples.at(-1)?.robots?.[0];
    return { passed, pose, time: r.samples.at(-1)?.time ?? 0 };
  } finally {
    r.run.dispose();
  }
}

describe('Robots Challenges (#211)', () => {
  it('has the three Challenges, each judged in the Arena', () => {
    expect(ROBOT_CHALLENGES.map((c) => c.id)).toEqual([
      'reach-the-goal',
      'maze-escape',
      'climb-the-ramp',
    ]);
    for (const spec of ROBOT_CHALLENGES) expect(load(spec.id).circuit.arena, spec.id).toBeDefined();
  });

  for (const spec of ROBOT_CHALLENGES) {
    it(`[unit] ${spec.id}: the reference solution passes on every Run of its seed`, () => {
      const item = load(spec.id);
      const solved = solve(item.circuit, spec.solution);
      const runs = [0, 1, 2].map(() => play(item, solved, spec.seconds));
      for (const run of runs) expect(run.passed).toBe(true);
      // The same Arena, the same Run: it ends in the same place each time.
      expect(runs[1]!.pose).toEqual(runs[0]!.pose);
      expect(runs[2]!.pose).toEqual(runs[0]!.pose);
      expect(runs[1]!.time).toBe(runs[0]!.time);
    }, 600_000);

    it(`${spec.id}: the starting Circuit does not pass`, () => {
      const item = load(spec.id);
      expect(play(item, item.circuit, spec.seconds).passed).toBe(false);
    }, 300_000);
  }
});
