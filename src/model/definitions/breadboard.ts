import { PITCH_MM, type BoardDefinition, type HolePosition } from './types';

/**
 * Full-size solderless breadboard (PRD WB-2) as data: 63 columns × two banks of
 * five Holes (rows a–e and f–j), and four power rails of 50 Holes (a + and −
 * pair along each long edge), at 2.54 mm pitch. Each five-Hole column half is
 * one strip; each rail is one strip along its full length.
 *
 * Hole ids: terminal Holes are `<row><column>` (`a1` … `j63`); rail Holes are
 * `<rail><n>`, n = 1…50.
 *
 * Board-local coordinates in millimetres: x along the columns (centred), z across
 * the rows (row a nearest the viewer, +z), top surface at y = height.
 */
export const BREADBOARD_COLUMNS = 63;
export const BREADBOARD_RAIL_LENGTH = 50;
export const BREADBOARD_ROWS_TOP = ['a', 'b', 'c', 'd', 'e'] as const;
export const BREADBOARD_ROWS_BOTTOM = ['f', 'g', 'h', 'i', 'j'] as const;
export const BREADBOARD_ROWS = [...BREADBOARD_ROWS_TOP, ...BREADBOARD_ROWS_BOTTOM] as const;
/** Rail ids: top +, top −, bottom +, bottom −. Holes are `${rail}${n}`, n = 1…50. */
export const BREADBOARD_RAILS = ['tp', 'tn', 'bp', 'bn'] as const;

export type BreadboardRow = (typeof BREADBOARD_ROWS)[number];
export type BreadboardRail = (typeof BREADBOARD_RAILS)[number];

const P = PITCH_MM;

/** Board-local x of a column (columns are centred on the board). */
export function columnX(column: number): number {
  return (column - (BREADBOARD_COLUMNS + 1) / 2) * P;
}

/** Row z: a–e on the near side, f–j far side, with a 3-pitch centre gap between e and f. */
export function rowZ(row: BreadboardRow): number {
  const i = BREADBOARD_ROWS.indexOf(row);
  return i < 5 ? (4 - i + 1.5) * P : -(i - 5 + 1.5) * P;
}

/** Rail z: two rails beyond each bank, a 3-pitch gap from rows a/j. */
export const RAIL_Z: Readonly<Record<BreadboardRail, number>> = {
  tp: -(4 + 1.5 + 3 + 1) * P,
  tn: -(4 + 1.5 + 3) * P,
  bn: (4 + 1.5 + 3) * P,
  bp: (4 + 1.5 + 3 + 1) * P,
};

/** Rail Hole n (1–50) sits at column 2 + group × 6 + position in group (ten groups of five). */
export function railColumn(n: number): number {
  const index = n - 1;
  return 2 + Math.floor(index / 5) * 6 + (index % 5);
}

function buildBreadboard(): BoardDefinition {
  const holes: string[] = [];
  const positions: HolePosition[] = [];
  const groups: string[][] = [];
  for (let column = 1; column <= BREADBOARD_COLUMNS; column += 1) {
    for (const bank of [BREADBOARD_ROWS_TOP, BREADBOARD_ROWS_BOTTOM]) {
      const strip = bank.map((row) => `${row}${column}`);
      holes.push(...strip);
      groups.push(strip);
      bank.forEach((row, i) => positions.push({ id: strip[i]!, x: columnX(column), z: rowZ(row) }));
    }
  }
  for (const rail of BREADBOARD_RAILS) {
    const strip = Array.from({ length: BREADBOARD_RAIL_LENGTH }, (_, i) => `${rail}${i + 1}`);
    holes.push(...strip);
    groups.push(strip);
    strip.forEach((id, i) =>
      positions.push({ id, x: columnX(railColumn(i + 1)), z: RAIL_Z[rail] }),
    );
  }
  return {
    id: 'breadboard',
    nameKey: 'board.breadboard.name',
    descriptionKey: 'board.breadboard.description',
    holes,
    pads: [],
    connectionGroups: groups,
    layout: {
      size: { x: (BREADBOARD_COLUMNS + 2) * P, y: 8.5, z: 2 * (RAIL_Z.bp + 1.5 * P) },
      pitch: P,
      holes: positions,
      pads: [],
    },
    geometry: { kind: 'breadboard' },
  };
}

export const breadboard: BoardDefinition = buildBreadboard();
