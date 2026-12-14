import {
  HEIGHT_STEP,
  KEY_STEP,
  TURN_STEP,
  moveObstacle,
  removeObstacle,
  resizeObstacle,
  rotateObstacle,
  setStart,
  arenaItem,
  goalsOf,
  isObstacle,
  markingById,
  markingCentre,
  markingsOf,
  moveMarking,
  removeMarking,
  updateMarking,
  type ArenaDescription,
} from '../../model';
import { m } from '../../paraglide/messages.js';
import { formatNumber } from '../number-format';
import { obstacleName } from './readout';

/**
 * What the arena editor has selected (#210): an obstacle, a goal zone (#211),
 * the robot's start, or nothing.
 */
export type ArenaSelection =
  | { readonly kind: 'obstacle'; readonly id: string }
  | { readonly kind: 'goal'; readonly id: string }
  | { readonly kind: 'marking'; readonly id: string }
  | { readonly kind: 'start' }
  | null;

/** The id of a selected obstacle, goal zone or Floor marking, or null. */
export const selectedId = (selection: ArenaSelection): string | null =>
  selection?.kind === 'obstacle' || selection?.kind === 'goal' || selection?.kind === 'marking'
    ? selection.id
    : null;

/** The selection, if it still exists in this arena. */
export function stillThere(arena: ArenaDescription, selection: ArenaSelection): ArenaSelection {
  const id = selectedId(selection);
  if (selection?.kind === 'marking') return markingById(arena, selection.id) ? selection : null;
  if (id !== null && !arenaItem(arena, id)) return null;
  return selection;
}

/** The item after this one: each obstacle in turn, each goal zone, then the start, then round again. */
export function nextSelection(arena: ArenaDescription, selection: ArenaSelection): ArenaSelection {
  const items: ArenaSelection[] = [
    ...arena.obstacles.map((o) => ({ kind: 'obstacle' as const, id: o.id })),
    ...goalsOf(arena).map((g) => ({ kind: 'goal' as const, id: g.id })),
    ...markingsOf(arena).map((mk) => ({ kind: 'marking' as const, id: mk.id })),
    { kind: 'start' },
  ];
  const id = selectedId(selection);
  const index = items.findIndex(
    (item) => item?.kind === selection?.kind && selectedId(item) === id,
  );
  return items[(index + 1) % items.length] ?? null;
}

export interface KeyEdit {
  readonly arena: ArenaDescription;
  readonly selection: ArenaSelection;
}

/**
 * The arena editor's keys on the Arena (#210): arrows move the selection 5 cm
 * (Shift: 25 cm) up, down and across the arena as seen from above; R turns it
 * 15° to the left (Shift: to the right); Page Up and Page Down change an
 * obstacle's height, or raise a goal zone, by 5 cm; Delete or Backspace
 * removes it; N picks the next item. Returns null for any other key.
 */
export function keyEdit(
  arena: ArenaDescription,
  selection: ArenaSelection,
  key: string,
  shift: boolean,
): KeyEdit | null {
  if (key === 'n' || key === 'N') return { arena, selection: nextSelection(arena, selection) };
  if (!selection) return null;
  const step = shift ? KEY_STEP.moveLarge : KEY_STEP.move;
  const moves: Record<string, [number, number]> = {
    ArrowUp: [0, -step],
    ArrowDown: [0, step],
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
  };
  const move = moves[key];
  const turn = key === 'r' || key === 'R' ? (shift ? -TURN_STEP.small : TURN_STEP.small) : null;
  if (selection.kind === 'start') {
    const { start } = arena;
    if (move)
      return { arena: setStart(arena, { x: start.x + move[0], z: start.z + move[1] }), selection };
    if (turn !== null)
      return { arena: setStart(arena, { heading: start.heading + turn }), selection };
    return null;
  }
  if (selection.kind === 'marking') {
    // A Floor marking (#236): the arrows move it whole, R turns a tape patch, Delete removes it.
    const mk = markingById(arena, selection.id);
    if (!mk) return null;
    const centre = markingCentre(mk);
    if (move)
      return {
        arena: moveMarking(arena, mk.id, centre.x + move[0], centre.z + move[1]),
        selection,
      };
    if (turn !== null && mk.kind === 'patch')
      return { arena: updateMarking(arena, mk.id, { rotation: mk.rotation + turn }), selection };
    if (key === 'Delete' || key === 'Backspace')
      return { arena: removeMarking(arena, mk.id), selection: null };
    return null;
  }
  const o = arenaItem(arena, selection.id);
  if (!o) return null;
  if (move)
    return {
      arena: moveObstacle(arena, o.id, o.position.x + move[0], o.position.z + move[1]),
      selection,
    };
  if (turn !== null) return { arena: rotateObstacle(arena, o.id, o.rotation + turn), selection };
  if (key === 'PageUp' || key === 'PageDown') {
    // An obstacle's height, or how high a goal zone lies (on a platform).
    const now = isObstacle(o) ? o.size.y : o.position.y;
    const height = now + (key === 'PageUp' ? HEIGHT_STEP : -HEIGHT_STEP);
    return { arena: resizeObstacle(arena, o.id, { y: height }), selection };
  }
  if (key === 'Delete' || key === 'Backspace')
    return { arena: removeObstacle(arena, o.id), selection: null };
  return null;
}

const cm = (metres: number) => formatNumber(Math.round(metres * 100));

/** The selection in words, for the editor's polite status after each keyboard edit. */
export function describeSelection(arena: ArenaDescription, selection: ArenaSelection): string {
  if (!selection) return '';
  if (selection.kind === 'start')
    return m['arena.editor.startAt']({
      x: cm(arena.start.x),
      z: cm(arena.start.z),
      angle: formatNumber(arena.start.heading),
    });
  if (selection.kind === 'marking') {
    const mk = markingById(arena, selection.id);
    if (!mk) return '';
    const centre = markingCentre(mk);
    return m['arena.editor.describeMarking']({
      name: obstacleName(arena, mk.id),
      x: cm(centre.x),
      z: cm(centre.z),
    });
  }
  const o = arenaItem(arena, selection.id);
  if (!o) return '';
  if (!isObstacle(o))
    return m['arena.editor.describeGoal']({
      name: obstacleName(arena, o.id),
      length: cm(o.size.x),
      width: cm(o.size.z),
      raised: cm(o.position.y),
      angle: formatNumber(o.rotation),
      x: cm(o.position.x),
      z: cm(o.position.z),
    });
  return m['arena.editor.describe']({
    name: obstacleName(arena, o.id),
    length: cm(o.size.x),
    width: cm(o.size.z),
    height: cm(o.size.y),
    angle: formatNumber(o.rotation),
    x: cm(o.position.x),
    z: cm(o.position.z),
  });
}
