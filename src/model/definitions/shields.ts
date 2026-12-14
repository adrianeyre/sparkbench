import { BOARD_HEIGHTS, p } from './board-features';
import { unoBoard } from './boards';
import {
  PITCH_MM,
  type BoardDefinition,
  type FittedComponent,
  type HolePosition,
  type ShieldProfile,
} from './types';

/**
 * Shields (#267, #280, ADR-0096): Boards that stack onto a Microcontroller
 * board's headers. A Shield's frame is its board's: x along the board and z
 * across it, in millimetres from the board's origin, so each stacking-header
 * Hole sits exactly over the board Pin it plugs into. The Circuit saves a
 * stacked Shield with the id of its board (`Board.stackedOn`), and its
 * position and rotation follow the board's.
 */

/**
 * How high a stacked Shield's underside sits above the Bench (mm): on top of
 * its board's header sockets (feet, printed circuit board, sockets), its long
 * stacking pins down inside them.
 */
export const SHIELD_STACK_HEIGHT =
  BOARD_HEIGHTS.benchStandoff + BOARD_HEIGHTS.pcb + BOARD_HEIGHTS.socket;

/** A Shield's printed circuit board: the Uno outline, 68.6 × 53.3 mm, in the board's frame. */
export const SHIELD_OUTLINE = {
  centre: { x: p(2.5), z: p(-9.5) },
  size: { x: 68.6, z: 53.3 },
} as const;

/** The board Pins an Uno-style Shield's stacking headers plug into: every Uno header Pin. */
export const UNO_HEADER_PINS: readonly string[] = unoBoard.pins
  .filter((pin) => pin.id !== 'USB')
  .map((pin) => pin.id);

/** The stacking-header Holes of an Uno-style Shield, each over its board Pin (Hole id = Pin id). */
export function unoHeaderHoles(): HolePosition[] {
  return unoBoard.pins
    .filter((pin) => UNO_HEADER_PINS.includes(pin.id))
    .map((pin) => ({
      id: pin.id,
      x: pin.offset.x * PITCH_MM,
      z: pin.offset.z * PITCH_MM,
      // A Wire end goes in the top of the stacking header's socket.
      y: BOARD_HEIGHTS.socket,
    }));
}

/** A Hole or Pad at a grid point, in pitches from the board's origin. */
export const gridPoint = (id: string, x: number, z: number, y?: number): HolePosition => ({
  id,
  x: p(x),
  z: p(z),
  ...(y !== undefined && { y }),
});

export interface ShieldSpec {
  readonly id: string;
  readonly nameKey: string;
  readonly descriptionKey: string;
  readonly geometry: BoardDefinition['geometry'];
  /** Holes besides the stacking headers: a mini breadboard, terminals, a sensor header. */
  readonly holes?: readonly HolePosition[];
  /** Pads to solder to: a prototyping area. */
  readonly pads?: readonly HolePosition[];
  /** Holes and Pads joined by the Shield's own tracks (a breadboard strip, a power rail). */
  readonly connectionGroups?: readonly (readonly string[])[];
  /** Components fitted to it at the factory (#280). */
  readonly fitted?: readonly FittedComponent[];
}

/**
 * Builds an Uno-style Shield: the stacking headers (one Hole over each Uno
 * header Pin), and its own Holes and Pads.
 */
export function defineShield(spec: ShieldSpec): BoardDefinition {
  const header = unoHeaderHoles();
  const holes = [...header, ...(spec.holes ?? [])];
  const pads = [...(spec.pads ?? [])];
  const shield: ShieldProfile = {
    header: 'uno',
    joins: Object.fromEntries(header.map((h) => [h.id, h.id])),
  };
  return {
    id: spec.id,
    nameKey: spec.nameKey,
    descriptionKey: spec.descriptionKey,
    holes: holes.map((h) => h.id),
    pads: pads.map((h) => h.id),
    connectionGroups: spec.connectionGroups ?? [],
    layout: {
      size: { x: SHIELD_OUTLINE.size.x, y: BOARD_HEIGHTS.pcb, z: SHIELD_OUTLINE.size.z },
      pitch: PITCH_MM,
      holes,
      pads,
    },
    geometry: spec.geometry,
    shield,
    ...(spec.fitted && spec.fitted.length > 0 && { fitted: spec.fitted }),
  };
}

// ---------------------------------------------------------------------------
// Prototyping shield (#267, #280)
// ---------------------------------------------------------------------------

/** How tall the stuck-on mini breadboard stands (mm): its Holes' mouths are on its top. */
export const PROTO_BREADBOARD_HEIGHT = 8.5;
/** The mini breadboard's 17 columns, from x = −3 to x = 13 pitches. */
export const PROTO_BREADBOARD_COLUMNS = 17;
const PROTO_BB_X0 = -3;
/** Rows a–e (nearest the viewer) and f–j, either side of the middle channel. */
export const PROTO_BREADBOARD_ROWS: readonly string[] = 'abcdefghij'.split('');
const protoRowZ = (row: string): number => {
  const i = PROTO_BREADBOARD_ROWS.indexOf(row);
  // a at z = −5 … e at −9; the channel; f at −12 … j at −16.
  return i < 5 ? -5 - i : -7 - i;
};
/** The perfboard area: 6 columns × 14 rows of Pads beside the mini breadboard. */
export const PROTO_PAD_COLUMNS = 6;
export const PROTO_PAD_ROWS = 14;
const PROTO_PAD_X0 = -10;
const PROTO_PAD_Z0 = -3;

function buildPrototypingShield(): BoardDefinition {
  const holes: HolePosition[] = [];
  const groups: string[][] = [];
  for (let c = 1; c <= PROTO_BREADBOARD_COLUMNS; c++) {
    const x = PROTO_BB_X0 + c - 1;
    for (const row of PROTO_BREADBOARD_ROWS)
      holes.push(gridPoint(`${row}${c}`, x, protoRowZ(row), PROTO_BREADBOARD_HEIGHT));
    // Each column is two strips of five, as on any breadboard.
    groups.push(PROTO_BREADBOARD_ROWS.slice(0, 5).map((r) => `${r}${c}`));
    groups.push(PROTO_BREADBOARD_ROWS.slice(5).map((r) => `${r}${c}`));
  }
  const pads: HolePosition[] = [];
  for (let r = 1; r <= PROTO_PAD_ROWS; r++)
    for (let c = 1; c <= PROTO_PAD_COLUMNS; c++)
      pads.push(gridPoint(`r${r}c${c}`, PROTO_PAD_X0 + c - 1, PROTO_PAD_Z0 - (r - 1)));
  // Two power rails of Pads along the near edge, joined to the 5V and GND headers.
  const rail5v: HolePosition[] = [];
  const railGnd: HolePosition[] = [];
  for (let c = 1; c <= PROTO_BREADBOARD_COLUMNS; c++) {
    rail5v.push(gridPoint(`5v${c}`, PROTO_BB_X0 + c - 1, -3));
    railGnd.push(gridPoint(`gnd${c}`, PROTO_BB_X0 + c - 1, -18));
  }
  groups.push(['5V', ...rail5v.map((h) => h.id)]);
  groups.push(['GND', ...railGnd.map((h) => h.id)]);
  return defineShield({
    id: 'prototyping-shield',
    nameKey: 'board.prototypingShield.name',
    descriptionKey: 'board.prototypingShield.description',
    geometry: { kind: 'shield', params: { variant: 'prototyping' } },
    holes,
    pads: [...pads, ...rail5v, ...railGnd],
    connectionGroups: groups,
  });
}

/**
 * The prototyping shield: stacking headers, a 170-tie mini breadboard (17
 * columns, two strips of five each), a 6 × 14 perfboard area whose Pads take
 * Solder joints like the perfboard's, and 5 V and GND rails of Pads.
 */
export const prototypingShield: BoardDefinition = buildPrototypingShield();
