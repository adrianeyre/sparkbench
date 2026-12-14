import type { Board, PinSeat, Vec3 } from '../circuit';
import type { BoardDefinition, BoardLayout, HolePosition } from '../definitions/types';

/** Rotate a board-local point about the vertical axis by `degrees`. */
export function rotateY(x: number, z: number, degrees: number): { x: number; z: number } {
  const r = (degrees * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  // Matches three.js Object3D.rotation.y (right-handed, y up).
  return { x: x * c + z * s, z: -x * s + z * c };
}

/** Hole-lookup API for one placed Board (PRD WB-2). */
export class HoleMap {
  readonly board: Board;
  readonly definition: BoardDefinition;
  readonly #byId = new Map<string, HolePosition>();
  readonly #pads: ReadonlySet<string>;

  constructor(board: Board, definition: BoardDefinition) {
    this.board = board;
    this.definition = definition;
    this.#pads = new Set(definition.pads);
    for (const hole of [...definition.layout.holes, ...definition.layout.pads])
      this.#byId.set(hole.id, hole);
  }

  /** The Board's physical layout: size, pitch and Hole positions. */
  get layout(): BoardLayout {
    return this.definition.layout;
  }

  /** Board-local position of a Hole or Pad, or undefined if the Board has none by that id. */
  position(holeId: string): HolePosition | undefined {
    return this.#byId.get(holeId);
  }

  has(holeId: string): boolean {
    return this.#byId.has(holeId);
  }

  /** True when this id is one of the Board's Pads (a perfboard), not a Hole. */
  isPad(id: string): boolean {
    return this.#pads.has(id);
  }

  /** How a Pin would sit at this Hole or Pad. */
  seat(id: string): PinSeat {
    return this.#pads.has(id) ? { type: 'pad', padId: id } : { type: 'hole', holeId: id };
  }

  /** World position of a Hole on the Board's top surface. */
  worldPosition(holeId: string): Vec3 | null {
    const hole = this.#byId.get(holeId);
    if (!hole) return null;
    const { x, z } = rotateY(hole.x, hole.z, this.board.rotation);
    return {
      x: this.board.position.x + x,
      y: this.board.position.y + this.definition.layout.size.y + (hole.y ?? 0),
      z: this.board.position.z + z,
    };
  }

  /** Board-local (x, z) of a world point. */
  toLocal(point: { x: number; z: number }): { x: number; z: number } {
    return rotateY(
      point.x - this.board.position.x,
      point.z - this.board.position.z,
      -this.board.rotation,
    );
  }

  /** The Hole or Pad at a Board-local point, within a quarter pitch; null if there is none. */
  holeAtLocal(x: number, z: number): string | null {
    const tolerance = this.definition.layout.pitch / 4;
    for (const hole of this.#byId.values()) {
      if (Math.hypot(hole.x - x, hole.z - z) < tolerance) return hole.id;
    }
    return null;
  }

  /**
   * The Hole nearest a world point, or `null` if none is within `snapRadius`
   * millimetres (default: half a pitch). Only x and z are considered.
   */
  nearestHole(
    point: { x: number; z: number },
    snapRadius = this.definition.layout.pitch / 2,
  ): string | null {
    const local = this.toLocal(point);
    let best: string | null = null;
    let bestDistance = snapRadius;
    for (const hole of this.#byId.values()) {
      const d = Math.hypot(hole.x - local.x, hole.z - local.z);
      if (d <= bestDistance) {
        bestDistance = d;
        best = hole.id;
      }
    }
    return best;
  }
}
