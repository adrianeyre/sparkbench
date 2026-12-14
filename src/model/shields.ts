import type { Board, Circuit, Component, Vec3 } from './circuit';
import { SHIELD_STACK_HEIGHT } from './definitions/shields';
import {
  PITCH_MM,
  type BoardDefinition,
  type ComponentDefinition,
  type DefinitionRegistry,
  type ShieldProfile,
} from './definitions/types';

/**
 * Shields on their boards (#267, ADR-0096): which board a Shield fits, where
 * a stacked Shield sits, and which Shields a board carries.
 */

/**
 * Whether a board has every Pin a Shield's stacking headers plug into: the
 * check the save format and the commands make, from Pin ids alone.
 */
export function shieldFitsPins(shield: ShieldProfile, pins: readonly string[]): boolean {
  const have = new Set(pins);
  return Object.values(shield.joins).every((pin) => have.has(pin));
}

/**
 * Whether a Shield fits a board: the board sits on the Bench with header
 * sockets and has every joined Pin right under its Hole, so an Uno-style
 * Shield fits Uno- and Mega-style boards and a Mega-style one only a Mega.
 */
export function shieldFits(
  shield: Pick<BoardDefinition, 'shield' | 'layout'>,
  board: Pick<ComponentDefinition, 'pins' | 'mount' | 'headers'>,
): boolean {
  const profile = shield.shield;
  if (!profile || board.mount !== 'bench' || board.headers !== 'sockets') return false;
  const holes = new Map(shield.layout.holes.map((h) => [h.id, h]));
  const pins = new Map(board.pins.map((p) => [p.id, p.offset]));
  return Object.entries(profile.joins).every(([holeId, pinId]) => {
    const hole = holes.get(holeId);
    const pin = pins.get(pinId);
    return (
      hole !== undefined &&
      pin !== undefined &&
      Math.abs(hole.x - pin.x * PITCH_MM) < 0.01 &&
      Math.abs(hole.z - pin.z * PITCH_MM) < 0.01
    );
  });
}

/**
 * Where a Shield stacked on `board` sits: over the board's origin, turned as
 * the board is, on top of its header sockets. Null for a board not on the Bench.
 */
export function shieldPose(board: Component): { position: Vec3; rotation: number } | null {
  if (board.placement.type !== 'bench') return null;
  const { x, z } = board.placement.position;
  return { position: { x, y: SHIELD_STACK_HEIGHT, z }, rotation: board.rotation };
}

/** The Shield moved to sit on `board` (or unchanged if the board isn't on the Bench). */
export function stackedOnto(shield: Board, board: Component): Board {
  const pose = shieldPose(board);
  return pose ? { ...shield, stackedOn: board.id, ...pose } : shield;
}

/** The Shields stacked on a board. */
export function shieldsOn(circuit: Circuit, componentId: string): Board[] {
  return circuit.boards.filter((b) => b.stackedOn === componentId);
}

/** The board a Shield is stacked on, if it is stacked. */
export function shieldBoard(circuit: Circuit, shield: Board): Component | undefined {
  return shield.stackedOn === undefined
    ? undefined
    : circuit.components.find((c) => c.id === shield.stackedOn);
}

/** Whether a Board definition is a Shield. */
export const isShield = (definition: Pick<BoardDefinition, 'shield'> | undefined): boolean =>
  definition?.shield !== undefined;

/**
 * The boards a Shield could stack onto now: on the Bench, matching its
 * header layout and carrying no Shield yet, `preferred` first when it is one.
 */
export function shieldTargets(
  circuit: Circuit,
  registry: DefinitionRegistry,
  shieldKind: string,
  preferred?: readonly string[],
): Component[] {
  const shield = registry.board(shieldKind);
  if (!shield?.shield) return [];
  const taken = new Set(circuit.boards.map((b) => b.stackedOn).filter((id) => id !== undefined));
  const fits = circuit.components.filter((c) => {
    const def = registry.component(c.definitionId);
    return c.placement.type === 'bench' && def && !taken.has(c.id) && shieldFits(shield, def);
  });
  const first = new Set(preferred ?? []);
  return [...fits.filter((c) => first.has(c.id)), ...fits.filter((c) => !first.has(c.id))];
}

/**
 * Where a Shield taken off its board goes on the Bench: beside the board, in
 * front of it (+z), lying flat.
 */
export function liftedPosition(board: Component): Vec3 {
  const p = board.placement.type === 'bench' ? board.placement.position : { x: 0, y: 0, z: 0 };
  return { x: p.x, y: 0, z: p.z + 70 };
}

/**
 * The Components fitted to a Shield (#280): each in its own Holes on that
 * Board, with the id `<board id>-<key>`, added with the Shield.
 */
export function fittedComponents(
  definition: Pick<BoardDefinition, 'fitted'> | undefined,
  board: Pick<Board, 'id'>,
): Component[] {
  return (definition?.fitted ?? []).map((fitted) => ({
    id: `${board.id}-${fitted.key}`,
    definitionId: fitted.definitionId,
    placement: {
      type: 'board',
      boardId: board.id,
      pins: Object.fromEntries(
        Object.entries(fitted.pins).map(([pin, holeId]) => [pin, { type: 'hole', holeId }]),
      ),
    },
    rotation: fitted.rotation ?? 0,
    settings: { ...(fitted.settings ?? {}) },
  }));
}
