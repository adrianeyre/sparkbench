import {
  BREADBOARD_RAILS,
  BREADBOARD_ROWS_BOTTOM,
  BREADBOARD_ROWS_TOP,
  RAIL_Z,
  rowZ,
} from './breadboard';
import { PITCH_MM, type BoardDefinition, type HolePosition } from './types';

/**
 * A stripboard (#268, ADR-0097) and the two smaller solderless breadboards
 * from starter kits, as data.
 *
 * The stripboard is a paper-composite board drilled at 2.54 mm pitch with a
 * copper strip under each row of Holes. Every Hole is a Pad: a Pin joins its
 * strip only once it is soldered (as on the perfboard, #104), and each strip
 * is one connection group, in order along the strip, so a Track cut at a Hole
 * breaks the strip there (the netlist splits it, and the cut Hole joins
 * neither side). Hole ids are `<row><column>`: rows `a`…`x` (row a nearest
 * the viewer, +z) and columns 1…37, so the strips run along the columns, like
 * a breadboard's rails.
 *
 * Board-local coordinates in millimetres: x along the columns (centred), z
 * across the rows, top surface at y = height.
 */
export const STRIPBOARD_COLUMNS = 37;
export const STRIPBOARD_ROWS: readonly string[] = 'abcdefghijklmnopqrstuvwx'.split('');

const P = PITCH_MM;

/** Board-local x of a stripboard column (columns are centred on the board). */
export function stripboardColumnX(column: number): number {
  return (column - (STRIPBOARD_COLUMNS + 1) / 2) * P;
}

/** Board-local z of a stripboard row: row a nearest the viewer. */
export function stripboardRowZ(row: string): number {
  const i = STRIPBOARD_ROWS.indexOf(row);
  return ((STRIPBOARD_ROWS.length - 1) / 2 - i) * P;
}

function buildStripboard(): BoardDefinition {
  const pads: HolePosition[] = [];
  const strips: string[][] = [];
  for (const row of STRIPBOARD_ROWS) {
    const strip: string[] = [];
    for (let column = 1; column <= STRIPBOARD_COLUMNS; column += 1) {
      const id = `${row}${column}`;
      strip.push(id);
      pads.push({ id, x: stripboardColumnX(column), z: stripboardRowZ(row) });
    }
    strips.push(strip);
  }
  return {
    id: 'stripboard',
    nameKey: 'board.stripboard.name',
    descriptionKey: 'board.stripboard.description',
    holes: [],
    pads: pads.map((p) => p.id),
    // Each row's copper strip, in order along it, so a Track cut can split it.
    connectionGroups: strips,
    trackCuts: true,
    layout: {
      // A 95 × 64 mm board, 1.6 mm thick (24 strips of 37 Holes).
      size: { x: 95.25, y: 1.6, z: 64 },
      pitch: P,
      holes: [],
      pads,
    },
    geometry: { kind: 'stripboard' },
  };
}

export const stripboard: BoardDefinition = buildStripboard();

/** The strip (row letter) a stripboard Hole is on, e.g. `c12` → `c`. */
export function stripOfHole(hole: string): string {
  return hole.replace(/\d+$/, '');
}

/**
 * A solderless breadboard of `columns` columns with two banks of five Holes
 * each (rows a–e and f–j), and, when `railLength` is set, four power rails of
 * that many Holes in groups of five, as on the full-size breadboard. Hole ids
 * and row positions match the full-size breadboard's.
 */
function smallBreadboard(
  id: string,
  key: string,
  columns: number,
  railLength: number,
  size: { readonly x: number; readonly z: number },
): BoardDefinition {
  const columnX = (column: number) => (column - (columns + 1) / 2) * P;
  const holes: string[] = [];
  const positions: HolePosition[] = [];
  const groups: string[][] = [];
  for (let column = 1; column <= columns; column += 1) {
    for (const bank of [BREADBOARD_ROWS_TOP, BREADBOARD_ROWS_BOTTOM]) {
      const strip = bank.map((row) => `${row}${column}`);
      holes.push(...strip);
      groups.push(strip);
      bank.forEach((row, i) => positions.push({ id: strip[i]!, x: columnX(column), z: rowZ(row) }));
    }
  }
  if (railLength > 0) {
    for (const rail of BREADBOARD_RAILS) {
      const strip = Array.from({ length: railLength }, (_, i) => `${rail}${i + 1}`);
      holes.push(...strip);
      groups.push(strip);
      // Groups of five with a gap of one column between them, from column 2.
      strip.forEach((hole, i) =>
        positions.push({
          id: hole,
          x: columnX(2 + Math.floor(i / 5) * 6 + (i % 5)),
          z: RAIL_Z[rail],
        }),
      );
    }
  }
  return {
    id,
    nameKey: `board.${key}.name`,
    descriptionKey: `board.${key}.description`,
    holes,
    pads: [],
    connectionGroups: groups,
    layout: { size: { x: size.x, y: 8.5, z: size.z }, pitch: P, holes: positions, pads: [] },
    geometry: { kind: 'breadboard', params: { columns, railLength } },
  };
}

/** Columns and rail length of the half-size breadboard: 300 terminal Holes and 4 × 25 on the rails. */
export const HALF_BREADBOARD_COLUMNS = 30;
export const HALF_BREADBOARD_RAIL_LENGTH = 25;
/** Columns of the mini breadboard: 17 × 10 = 170 Holes and no rails. */
export const MINI_BREADBOARD_COLUMNS = 17;

/** A half-size (400-point) breadboard, 82.5 × 55 mm: 30 columns and four 25-Hole rails. */
export const halfSizeBreadboard: BoardDefinition = smallBreadboard(
  'half-size-breadboard',
  'halfSizeBreadboard',
  HALF_BREADBOARD_COLUMNS,
  HALF_BREADBOARD_RAIL_LENGTH,
  { x: 82.5, z: 55 },
);

/** A mini (170-point) breadboard, 47 × 35 mm: 17 columns and no rails. */
export const miniBreadboard: BoardDefinition = smallBreadboard(
  'mini-breadboard',
  'miniBreadboard',
  MINI_BREADBOARD_COLUMNS,
  0,
  { x: 47, z: 35 },
);
