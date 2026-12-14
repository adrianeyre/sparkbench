/**
 * Challenges: Robots (#211). Each starts with the obstacle avoider's robot in
 * an Arena it can't yet finish, and a goal judged in the Arena: reach a goal
 * zone without bumping into anything, get out of the maze, climb the ramp.
 * Each has a reference solution, which `tests/unit/robot-challenges.test.ts`
 * Runs to show it passes every time. Nothing here runs in the app.
 */
import type { Check } from '../../src/model/checks/types';
import type { Circuit } from '../../src/model/circuit';
import { arenaPreset } from '../../src/model/arena-presets';
import { noCollision, reachGoal } from '../missions/types';
import { arena, box, goal, robotParts, robotProgram, ROBOT_SUPPLY, STOP } from '../robots/programs';
import { layoutTemplate } from '../templates/layout';
import type { ArenaDescription } from '../../src/model/arena';

/** What the learner changes to finish a Challenge: the board's Program, or the robot's mass. */
export interface RobotSolution {
  readonly program?: string;
  readonly mass?: number;
}

export interface RobotChallengeSpec {
  readonly id: string;
  readonly order: number;
  readonly requires: readonly string[];
  readonly title: string;
  readonly summary: string;
  readonly goal: string;
  readonly arena: ArenaDescription;
  readonly program: string;
  /** The robot's mass Setting (g) at the start, if not its default. */
  readonly mass?: number;
  readonly check: Check;
  /** Reason code → `## hint:<reason>`. */
  readonly hints: Readonly<Record<string, string>>;
  /** One working answer, for the tests. */
  readonly solution: RobotSolution;
  /** Simulated seconds the solution needs to pass. */
  readonly seconds: number;
}

/** A quarter turn to the right on the spot, from standing still. */
const RIGHT_TURN = `    drive(0, 0);
    delay(200);
    drive(1, -1);
    delay(290);
    drive(0, 0);
    delay(200);`;

export const ROBOT_CHALLENGES: RobotChallengeSpec[] = [
  {
    id: 'reach-the-goal',
    order: 5,
    requires: ['missions/drive-a-square'],
    title: 'Reach the goal',
    summary:
      'The robot drives straight into a box. Change its Program so it goes round the box to the goal zone.',
    goal: 'Get the robot onto the green goal zone without touching the box.',
    arena: arena(
      3,
      { x: 0, z: 0.8 },
      [box('box-1', 0, -0.3, 0.4, 0.2, 0.3)],
      [goal('goal-1', 0.6, 0.3, 0.4, 0.4)],
    ),
    program: robotProgram(`  // Straight ahead, for ever.
  drive(1, 1);`),
    check: {
      type: 'all',
      checks: [reachGoal('missed-goal', { within: 10 }), noCollision('bumped')],
    },
    hints: {
      'missed-goal':
        'The goal zone is ahead and to the right. Drive forwards a little, turn right on the spot, then drive forwards again. Use `delay` to set how long each move lasts.',
      bumped:
        'The robot touched the box. Turn before you reach it: about one second of driving takes the robot half a metre.',
    },
    solution: {
      program: robotProgram(`  drive(1, 1);
  delay(1100);
${RIGHT_TURN.replace(/^ {2}/gm, '')}
  drive(1, 1);
  delay(1300);
${STOP}`),
    },
    seconds: 5,
  },
  {
    id: 'maze-escape',
    order: 6,
    requires: ['missions/avoid-the-wall'],
    title: 'Get out of the maze',
    summary:
      'The robot stops at the first wall of a maze. Change its Program so it finds its way to the way out.',
    goal: 'Get the robot to the goal zone at the end of the middle path, without touching a wall.',
    arena: { ...arenaPreset('maze'), goals: [goal('exit', -0.33, 1.05, 0.6, 0.5)] },
    program: robotProgram(
      `  // Drive until a wall is close, then stop.
  if (distanceCm() < 25) {
    drive(0, 0);
  } else {
    drive(1, 1);
  }
  delay(20);`,
      { sensor: true },
    ),
    check: {
      type: 'all',
      checks: [reachGoal('still-in-maze', { within: 25 }), noCollision('bumped')],
    },
    hints: {
      'still-in-maze':
        'Each time a wall is close, the robot must turn right on the spot by a quarter turn, then drive on. A quarter turn takes about 0.3 s.',
      bumped:
        'The robot touched a wall. Stop before you turn, and make each turn as close to a quarter turn as you can.',
    },
    solution: {
      program: robotProgram(
        `  if (distanceCm() < 25) {
${RIGHT_TURN}
  }
  drive(1, 1);
  delay(20);`,
        { sensor: true },
      ),
    },
    seconds: 14,
  },
  {
    id: 'climb-the-ramp',
    order: 7,
    requires: ['missions/drive-forward'],
    title: 'Climb the ramp',
    summary:
      'The robot is carrying a 3 kg load, and its motors can’t push it up the ramp. Make it light enough to climb onto the platform.',
    goal: 'Get the robot up the ramp and onto the goal zone on top of the platform.',
    arena: { ...arenaPreset('ramp'), goals: [goal('top', 0, -0.85, 0.5, 0.5, 0.08)] },
    program: robotProgram(`  // Forwards for 4.5 seconds, then stop.
  drive(1, 1);
  delay(4500);
${STOP}`),
    mass: 3000,
    check: reachGoal('not-on-top', { within: 8 }),
    hints: {
      'not-on-top':
        'Select the robot and lower its **mass** Setting. A lighter robot needs less force to roll up a slope, so the same motors can push it up.',
    },
    solution: { mass: 900 },
    seconds: 5,
  },
];

/** The Challenge's starting Circuit, laid out like a Template (ADR-0052). */
export function challengeCircuit(spec: RobotChallengeSpec, solution: RobotSolution = {}): Circuit {
  const program = solution.program ?? spec.program;
  const mass = solution.mass ?? spec.mass;
  const parts = robotParts(program).map((p) =>
    p.id === 'robot' && mass !== undefined ? { ...p, settings: { mass } } : p,
  );
  return layoutTemplate({
    id: spec.id,
    topic: 'robots',
    title: spec.title,
    summary: spec.summary,
    run: '',
    supply: ROBOT_SUPPLY,
    arena: spec.arena,
    parts,
  });
}
