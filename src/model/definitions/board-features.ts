import type {
  BoardBody,
  BoardFeature,
  BoardFeatureKind,
  ComponentDefinition,
  FeatureBox,
} from './types';
import { PITCH_MM } from './types';
import { TERMINAL_HEIGHT } from './household';

/**
 * Helpers for writing a board's Board features (#180) and finding the one at
 * a point. A feature's geometry is boxes in millimetres from the board's
 * first Pin; `p()` turns a position in pitches (Pin offsets) into millimetres.
 */

/** Pitches to millimetres. */
export const p = (pitches: number): number => pitches * PITCH_MM;

/** A box centred at (x, z) mm, `w` × `d` mm and `h` mm tall. */
export const box = (
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  rotate = false,
): FeatureBox => ({ x, z, w, d, h, ...(rotate && { rotate: true }) });

interface FeatureOptions {
  readonly params?: Readonly<Record<string, string>>;
  readonly leads?: { readonly count: number; readonly polarised: boolean };
  /** Name and purpose key stem, when it differs from `feature.<id>`. */
  readonly key?: string;
}

/** A Board feature named `feature.<key>`, with purpose `feature.<key>.purpose`. */
export function feature(
  id: string,
  kind: BoardFeatureKind,
  boxes: FeatureBox | readonly FeatureBox[],
  options: FeatureOptions = {},
): BoardFeature {
  const key = options.key ?? id;
  return {
    id,
    kind,
    nameKey: `feature.${key}`,
    ...(options.params && { nameParams: options.params }),
    purposeKey: `feature.${key}.purpose`,
    boxes: Array.isArray(boxes) ? boxes : [boxes as FeatureBox],
    ...(options.leads && { leads: options.leads }),
  };
}

/** A header in rows along x, one box per row: `rows` are [z, firstX, lastX] in pitches. */
export function headerBoxes(
  rows: readonly (readonly [number, number, number])[],
  height: number,
): FeatureBox[] {
  return rows.map(([z, from, to]) =>
    box(p((from + to) / 2), p(z), p(Math.abs(to - from) + 1), PITCH_MM, height),
  );
}

/** Whether a board-local point (mm) is inside a box, seen from above. */
export function boxContains(b: FeatureBox, x: number, z: number): boolean {
  let dx = x - b.x;
  let dz = z - b.z;
  if (b.rotate) {
    // Undo the 45° turn.
    const c = Math.SQRT1_2;
    [dx, dz] = [dx * c + dz * c, -dx * c + dz * c];
  }
  return Math.abs(dx) <= b.w / 2 && Math.abs(dz) <= b.d / 2;
}

/**
 * The Board feature at a board-local point (mm from the first Pin, seen from
 * above), or null. Where boxes overlap, the tallest wins: it is the one on top.
 */
export function featureAt(body: BoardBody, x: number, z: number): BoardFeature | null {
  let best: { feature: BoardFeature; h: number } | null = null;
  for (const f of body.features) {
    for (const b of f.boxes) {
      if (!boxContains(b, x, z)) continue;
      if (!best || b.h > best.h) best = { feature: f, h: b.h };
    }
  }
  return best?.feature ?? null;
}

/** The centre of a feature's first box, in board-local millimetres. */
export function featureCentre(f: BoardFeature): { x: number; z: number; h: number } {
  const b = f.boxes[0]!;
  return { x: b.x, z: b.z, h: b.h };
}

/**
 * Heights of a board's model (mm), shared by the scene and anything that
 * needs where a Wire end meets a header (#166).
 */
export const BOARD_HEIGHTS = {
  /** A breadboard board sits on black header strips this tall. */
  breadboardHeader: 2.5,
  /** A board on the Bench stands on feet this tall. */
  benchStandoff: 3,
  /** The printed circuit board. */
  pcb: 1.6,
  /** Female header sockets on a board that sits on the Bench. */
  socket: 8.5,
  /** Male header pins stand this far above the board. */
  pins: 6,
} as const;

/** Height of a board's printed circuit board top above the Bench or breadboard (mm). */
export function boardTop(definition: Pick<ComponentDefinition, 'mount'>): number {
  return (
    (definition.mount === 'bench' ? BOARD_HEIGHTS.benchStandoff : BOARD_HEIGHTS.breadboardHeader) +
    BOARD_HEIGHTS.pcb
  );
}

/** Where a Wire end meets a Pin of a board on the Bench: the top of its header (mm above the Bench). */
export function benchPinHeight(definition: Pick<ComponentDefinition, 'mount' | 'headers'>): number {
  if (definition.mount !== 'bench') return 0;
  return (
    boardTop(definition) +
    (definition.headers === 'pins' ? BOARD_HEIGHTS.pins : BOARD_HEIGHTS.socket)
  );
}

/**
 * Where a Wire end meets a Pin of a Component on the Bench (mm above the
 * Bench): the top of a board's header (#166), or the top of a terminal
 * (`terminalHeight`, else the household screw terminals' TERMINAL_HEIGHT,
 * #192; the Robot chassis's, #206). 0 for anything not on the Bench.
 */
export function benchWireHeight(
  definition: Pick<ComponentDefinition, 'mount' | 'headers' | 'terminalHeight'>,
): number {
  if (definition.mount !== 'bench') return 0;
  if (definition.headers) return benchPinHeight(definition);
  return definition.terminalHeight ?? TERMINAL_HEIGHT;
}
