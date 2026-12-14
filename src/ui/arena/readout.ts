import { goalsOf, headDirection, inGoal, type ArenaDescription } from '../../model';
import { markingsOf, type MarkingColour, type MarkingKind } from '../../model/arena-markings';
import type { CollisionEvent, RobotPart, RobotPose } from '../../sim/arena/types';
import { m } from '../../paraglide/messages.js';
import { formatFixed } from '../number-format';

/**
 * The Arena's live readout (#208), in words so motion is never the only cue:
 * where the robot is, which way it faces, how fast it goes, where its head
 * looks, what its sensor measures, which bump switches are pressed and what
 * it last bumped into.
 */

export interface ArenaReadoutInput {
  /** The robot's pose from the latest sample, or its start with no Run. */
  readonly pose: Pick<RobotPose, 'position' | 'heading' | 'speed' | 'headAngle' | 'bumps'>;
  /** The ultrasonic sensor's measured distance (m), or null with no reading (#209). */
  readonly distance: number | null;
  /** The latest contact that started, or null. */
  readonly collision: CollisionEvent | null;
  readonly arena: ArenaDescription;
}

export interface ArenaReadoutLines {
  readonly position: string;
  readonly heading: string;
  readonly speed: string;
  readonly head: string;
  readonly distance: string;
  readonly bumps: string;
  readonly collision: string;
  /** Which goal zone the robot is on (#211), or null when the arena has none. */
  readonly goal: string | null;
}

/** A heading in −180…180°, so a robot that has spun round twice still reads sensibly. */
export function normaliseHeading(degrees: number): number {
  const wrapped = ((((degrees + 180) % 360) + 360) % 360) - 180;
  return wrapped === -180 ? 180 : wrapped;
}

/** An obstacle's or goal zone's name: its kind and its number among those of that kind. */
export function obstacleName(arena: ArenaDescription, id: string): string {
  if (id === 'floor' || id === 'floorEdge') return m['arena.obstacle.floor']();
  const goals = goalsOf(arena);
  const goal = goals.findIndex((g) => g.id === id);
  if (goal >= 0) return m['arena.goal.name']({ n: String(goal + 1) });
  const obstacle = arena.obstacles.find((o) => o.id === id);
  if (!obstacle) return markingName(arena, id);
  const n = arena.obstacles.filter((o) => o.kind === obstacle.kind).indexOf(obstacle) + 1;
  const names = {
    box: m['arena.obstacle.box'],
    cylinder: m['arena.obstacle.cylinder'],
    ramp: m['arena.obstacle.ramp'],
  };
  return names[obstacle.kind]({ n: String(n) });
}

/**
 * A Floor marking's name (#236): its colour and kind in words, so colour is
 * never the only cue, and its number among the markings of that kind.
 */
const MARKING_NAMES: Readonly<
  Record<MarkingColour, Readonly<Record<MarkingKind, (p: { n: string }) => string>>>
> = {
  black: {
    straight: m['arena.marking.black.straight'],
    arc: m['arena.marking.black.arc'],
    freehand: m['arena.marking.black.freehand'],
    patch: m['arena.marking.black.patch'],
  },
  white: {
    straight: m['arena.marking.white.straight'],
    arc: m['arena.marking.white.arc'],
    freehand: m['arena.marking.white.freehand'],
    patch: m['arena.marking.white.patch'],
  },
};

export function markingName(arena: ArenaDescription, id: string): string {
  const markings = markingsOf(arena);
  const marking = markings.find((mk) => mk.id === id);
  if (!marking) return id;
  const n = markings.filter((mk) => mk.kind === marking.kind).indexOf(marking) + 1;
  return MARKING_NAMES[marking.colour][marking.kind]({ n: String(n) });
}

const PARTS: Readonly<Record<RobotPart, () => string>> = {
  body: m['arena.part.body'],
  bumpLeft: m['arena.part.bumpLeft'],
  bumpRight: m['arena.part.bumpRight'],
};

export function arenaReadout(input: ArenaReadoutInput): ArenaReadoutLines {
  const { pose, distance, collision, arena } = input;
  const turn = Math.round(headDirection(pose.headAngle ?? 90));
  const head =
    turn === 0
      ? m['robot.readout.headAhead']()
      : turn > 0
        ? m['robot.readout.headLeft']({ angle: String(turn) })
        : m['robot.readout.headRight']({ angle: String(-turn) });
  const speed = Math.abs(pose.speed) < 0.005 ? 0 : pose.speed;
  const goals = goalsOf(arena);
  const on = goals.find((g) => inGoal(g, pose.position));
  return {
    position: m['arena.readout.position']({
      x: formatFixed(pose.position.x, 2),
      z: formatFixed(pose.position.z, 2),
    }),
    heading: m['arena.readout.heading']({
      angle: String(Math.round(normaliseHeading(pose.heading))),
    }),
    speed: m['arena.readout.speed']({ speed: formatFixed(speed, 2) }),
    head,
    distance:
      distance === null
        ? m['arena.readout.noDistance']()
        : m['arena.readout.distance']({ distance: formatFixed(distance * 100, 0) }),
    bumps: pose.bumps.left
      ? pose.bumps.right
        ? m['arena.readout.bumpBoth']()
        : m['arena.readout.bumpLeft']()
      : pose.bumps.right
        ? m['arena.readout.bumpRight']()
        : m['arena.readout.noBumps'](),
    collision: collision
      ? m['arena.readout.collision']({
          part: PARTS[collision.part](),
          obstacle: obstacleName(arena, collision.obstacle),
          time: formatFixed(collision.time, 1),
        })
      : m['arena.readout.noCollision'](),
    goal:
      goals.length === 0
        ? null
        : on
          ? m['arena.readout.inGoal']({ name: obstacleName(arena, on.id) })
          : m['arena.readout.notInGoal'](),
  };
}

/** How often (ms) the robot's whereabouts are announced while it drives. */
export const ANNOUNCE_EVERY_MS = 10_000;
/** The shortest gap (ms) between two collision announcements. */
export const COLLISION_GAP_MS = 2_000;

/**
 * Decides what the polite live region says, so a screen reader hears the
 * robot now and then rather than every frame: a collision as it happens (no
 * more than one every COLLISION_GAP_MS), and where the robot is every
 * ANNOUNCE_EVERY_MS while it drives, or as soon as the Run pauses.
 */
export class ReadoutAnnouncer {
  #lastSummary = -Infinity;
  #lastCollision = -Infinity;
  #lastCollisionEvent: CollisionEvent | null = null;
  #wasRunning = false;

  /** The text to announce now, or null to keep quiet. */
  next(
    now: number,
    lines: ArenaReadoutLines,
    collision: CollisionEvent | null,
    running: boolean,
  ): string | null {
    if (collision && collision !== this.#lastCollisionEvent) {
      this.#lastCollisionEvent = collision;
      if (now - this.#lastCollision >= COLLISION_GAP_MS) {
        this.#lastCollision = now;
        return lines.collision;
      }
    }
    const stopped = this.#wasRunning && !running;
    this.#wasRunning = running;
    if (stopped || (running && now - this.#lastSummary >= ANNOUNCE_EVERY_MS)) {
      this.#lastSummary = now;
      return [lines.position, lines.heading, lines.speed].join('. ');
    }
    return null;
  }

  reset(): void {
    this.#lastSummary = -Infinity;
    this.#lastCollision = -Infinity;
    this.#lastCollisionEvent = null;
    this.#wasRunning = false;
  }
}
