import { PITCH_MM, type BoardDefinition, type BoardLayout, type HolePosition } from './types';

/**
 * A perfboard (PRD WB-2, #104) as data: a grid of copper Pads at 2.54 mm pitch
 * that are **not** joined to each other. A Pin on a Pad joins the Pad's Net only
 * once it is soldered, and neighbouring Pads are joined with Solder bridges.
 *
 * Pad ids are `<row><column>`: rows `a`…`t` (row a nearest the viewer, +z) and
 * columns 1…30, like the breadboard's terminal Holes.
 *
 * Board-local coordinates in millimetres: x along the columns (centred), z across
 * the rows, top surface at y = height.
 */
export const PERFBOARD_COLUMNS = 30;
export const PERFBOARD_ROWS: readonly string[] = 'abcdefghijklmnopqrst'.split('');

const P = PITCH_MM;

/** Board-local x of a perfboard column (columns are centred on the board). */
export function perfboardColumnX(column: number): number {
  return (column - (PERFBOARD_COLUMNS + 1) / 2) * P;
}

/** Board-local z of a perfboard row: row a nearest the viewer. */
export function perfboardRowZ(row: string): number {
  const i = PERFBOARD_ROWS.indexOf(row);
  return ((PERFBOARD_ROWS.length - 1) / 2 - i) * P;
}

function buildPerfboard(): BoardDefinition {
  const pads: HolePosition[] = [];
  for (const row of PERFBOARD_ROWS) {
    for (let column = 1; column <= PERFBOARD_COLUMNS; column += 1)
      pads.push({ id: `${row}${column}`, x: perfboardColumnX(column), z: perfboardRowZ(row) });
  }
  return {
    id: 'perfboard',
    nameKey: 'board.perfboard.name',
    descriptionKey: 'board.perfboard.description',
    holes: [],
    pads: pads.map((p) => p.id),
    // Pads are not joined inside the Board: that is what solder is for.
    connectionGroups: [],
    layout: {
      size: { x: (PERFBOARD_COLUMNS + 2) * P, y: 1.6, z: (PERFBOARD_ROWS.length + 2) * P },
      pitch: P,
      holes: [],
      pads,
    },
    geometry: { kind: 'perfboard' },
  };
}

export const perfboard: BoardDefinition = buildPerfboard();

/**
 * True when Pads `a` and `b` of a Board are next to each other along a row or a
 * column (one pitch apart), so a Solder bridge can join them.
 */
export function padsAdjacent(layout: BoardLayout, a: string, b: string): boolean {
  if (a === b) return false;
  const pa = layout.pads.find((p) => p.id === a);
  const pb = layout.pads.find((p) => p.id === b);
  if (!pa || !pb) return false;
  const dx = Math.abs(pa.x - pb.x);
  const dz = Math.abs(pa.z - pb.z);
  const near = (d: number, to: number) => Math.abs(d - to) < layout.pitch / 10;
  return (near(dx, layout.pitch) && near(dz, 0)) || (near(dx, 0) && near(dz, layout.pitch));
}
