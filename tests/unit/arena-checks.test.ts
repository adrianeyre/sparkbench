import { beforeAll, describe, expect, it } from 'vitest';

import { FORWARD, ROBOT_MISSIONS, SPIN } from '../../scripts/missions/robots.ts';
import {
  AVOIDER_PROGRAM,
  robotParts,
  robotProgram,
  ROBOT_SUPPLY,
  STOP,
} from '../../scripts/robots/programs.ts';
import { layoutTemplate } from '../../scripts/templates/layout.ts';
import type { ArenaDescription } from '../../src/model/arena';
import { evaluateCheck } from '../../src/model/checks';
import type { Check } from '../../src/model/checks/types';
import type { Circuit } from '../../src/model';
import { builtInDefinitions as definitions } from '../../src/model/definitions';
import { loadArenaPhysics } from '../../src/sim/arena/loader';
import type { ArenaWorldFactory } from '../../src/sim/arena/types';
import { runCircuit } from '../../src/sim/testing/run-circuit';

/**
 * #211 (ADR-0078): each new Arena Step check, as the robot Missions use it,
 * passes on its reference Circuit and fails on the Circuit before it, Run in
 * the Mission's Arena with the real physics.
 */
let createWorld: ArenaWorldFactory;
beforeAll(async () => {
  createWorld = await loadArenaPhysics();
});

/** Forwards for 2 s with the head still: the drive-forward Program before the head sweep. */
const FORWARD_HEAD_STILL = robotProgram(`  drive(1, 1);
  delay(2000);
${STOP}`);

/** Standing still. */
const STILL = robotProgram(STOP);

/** Forwards for 4 s, never looking: drives into whatever is ahead. */
const FORWARD_BLIND = robotProgram(`  drive(1, 1);
  delay(4000);
${STOP}`);

function mission(id: string) {
  const spec = ROBOT_MISSIONS.find((m) => m.id === id);
  if (!spec?.arena) throw new Error(`no robot Mission ${id}`);
  return spec;
}

/** The Mission's check with this reason code. */
function check(missionId: string, reason: string): Check {
  for (const step of mission(missionId).steps)
    for (const c of step.check) if ('reason' in c && c.reason === reason) return c;
  throw new Error(`${missionId} has no check ${reason}`);
}

function robot(arena: ArenaDescription, program: string): Circuit {
  return layoutTemplate({
    id: 'arena-check',
    topic: 'robots',
    title: '',
    summary: '',
    run: '',
    supply: ROBOT_SUPPLY,
    arena,
    parts: robotParts(program),
  });
}

/**
 * Runs for `seconds`, checking every 50 ms over the last 5000 samples. Whether
 * it ever passed, or with `atEnd` whether it passes at the end (a max-only
 * band, such as drift, passes before the robot has moved at all).
 */
function passes(c: Check, circuit: Circuit, seconds: number, atEnd = false): boolean {
  const r = runCircuit(circuit, definitions, { createWorld });
  try {
    for (let t = 0.05; t <= seconds + 1e-9; t += 0.05) {
      const result = evaluateCheck(c, {
        circuit,
        definitions,
        samples: r.until(t).slice(-5000),
        damaged: r.damaged(),
        collisions: r.collisions,
      });
      if (atEnd ? t + 0.05 > seconds + 1e-9 : result.pass) return result.pass;
    }
    return false;
  } finally {
    r.run.dispose();
  }
}

interface Case {
  readonly name: string;
  readonly mission: string;
  readonly reason: string;
  readonly reference: string;
  readonly before: string;
  readonly seconds: number;
  /** Judge at the end of the Run, not whenever it first passes. */
  readonly atEnd?: boolean;
}

const CASES: Case[] = [
  {
    name: 'reachGoal: drives onto the goal zone, not standing still',
    mission: 'drive-forward',
    reason: 'missed-goal',
    reference: FORWARD,
    before: STILL,
    seconds: 4,
  },
  {
    name: 'robotMotion headSweep: the head looks left and right, not held still',
    mission: 'drive-forward',
    reason: 'head-still',
    reference: FORWARD,
    before: FORWARD_HEAD_STILL,
    seconds: 3,
  },
  {
    name: 'robotMotion turn: spins a full turn, not driving straight',
    mission: 'spin-on-the-spot',
    reason: 'not-spinning',
    reference: SPIN,
    before: FORWARD_HEAD_STILL,
    seconds: 3,
  },
  {
    name: 'robotMotion drift: spins on the spot, not wandering off',
    mission: 'spin-on-the-spot',
    reason: 'wandered-off',
    reference: SPIN,
    before: FORWARD_HEAD_STILL,
    seconds: 3,
    atEnd: true,
  },
  {
    name: 'noCollision: the obstacle avoider stops before the wall, not driving blind into it',
    mission: 'avoid-the-wall',
    reason: 'hit-the-wall',
    reference: AVOIDER_PROGRAM,
    before: FORWARD_BLIND,
    seconds: 4.5,
  },
];

describe('Arena Step checks on their reference Circuits (#211)', () => {
  for (const c of CASES) {
    it(`[unit] ${c.name}`, () => {
      const arena = mission(c.mission).arena!;
      const step = check(c.mission, c.reason);
      expect(passes(step, robot(arena, c.reference), c.seconds, c.atEnd), 'reference').toBe(true);
      expect(passes(step, robot(arena, c.before), c.seconds, c.atEnd), 'before').toBe(false);
    }, 300_000);
  }
});
