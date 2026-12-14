import type { BoardFeature, ComponentDefinition } from '../../model';

/**
 * Rebuild the board (#183), Assembly's take-apart-and-solder (ADR-0036) for
 * a board's own parts. Every Board feature with leads goes into a tray; the
 * learner places each back on its footprint and solders every joint. As in
 * Assembly, a polarised part the wrong way round is refused with the reason.
 * Done when every part is placed and every joint soldered.
 */
export interface RebuildPart {
  readonly feature: BoardFeature;
  readonly joints: number;
  readonly polarised: boolean;
}

/** The parts that go into the tray: the Board features with leads. */
export function rebuildParts(definition: ComponentDefinition): RebuildPart[] {
  return (definition.boardBody?.features ?? []).flatMap((feature) =>
    feature.leads
      ? [{ feature, joints: feature.leads.count, polarised: feature.leads.polarised }]
      : [],
  );
}

export type RebuildVerdict =
  | { readonly ok: true }
  /** A polarised part turned half round: its pin 1 is at the wrong end. */
  | { readonly ok: false; readonly reason: 'reversed' }
  /** Another part's footprint. */
  | { readonly ok: false; readonly reason: 'wrongPlace'; readonly other: string }
  /** A part is already on that footprint. */
  | { readonly ok: false; readonly reason: 'taken'; readonly other: string };

/** Two parts that fit each other's footprints: the same kind of part, the same shape. */
function interchangeable(a: BoardFeature, b: BoardFeature): boolean {
  const shape = (f: BoardFeature) =>
    JSON.stringify([
      f.nameKey,
      f.nameParams ?? {},
      f.leads,
      f.boxes.map((x) => [x.w, x.d, x.h, x.rotate ?? false]),
    ]);
  return shape(a) === shape(b);
}

export class RebuildRound {
  readonly parts: readonly RebuildPart[];
  /** Footprint (feature id) → the part placed on it. */
  readonly #placed = new Map<string, string>();
  /** Part → joints soldered. */
  readonly #soldered = new Map<string, number>();

  constructor(definition: ComponentDefinition) {
    this.parts = rebuildParts(definition);
  }

  part(id: string): RebuildPart | undefined {
    return this.parts.find((p) => p.feature.id === id);
  }

  /** Parts still in the tray, in order. */
  get tray(): readonly RebuildPart[] {
    const placed = new Set(this.#placed.values());
    return this.parts.filter((p) => !placed.has(p.feature.id));
  }

  /** The footprint a part sits on, or null in the tray. */
  footprintOf(partId: string): string | null {
    for (const [footprint, part] of this.#placed) if (part === partId) return footprint;
    return null;
  }

  /** The part on a footprint, or null when it's empty. */
  partOn(footprintId: string): string | null {
    return this.#placed.get(footprintId) ?? null;
  }

  /**
   * Puts a part from the tray on a footprint, turned half round or not.
   * Refused, with the reason, when it doesn't belong there.
   */
  place(partId: string, footprintId: string, turned: boolean): RebuildVerdict {
    const part = this.part(partId);
    const target = this.part(footprintId);
    if (!part || !target || this.footprintOf(partId) !== null)
      return { ok: false, reason: 'wrongPlace', other: footprintId };
    const occupant = this.#placed.get(footprintId);
    if (occupant) return { ok: false, reason: 'taken', other: occupant };
    if (partId !== footprintId && !interchangeable(part.feature, target.feature))
      return { ok: false, reason: 'wrongPlace', other: footprintId };
    if (turned && part.polarised) return { ok: false, reason: 'reversed' };
    this.#placed.set(footprintId, partId);
    return { ok: true };
  }

  /** Back to the tray (only before any joint is soldered). */
  lift(partId: string): boolean {
    const footprint = this.footprintOf(partId);
    if (footprint === null || this.solderedJoints(partId) > 0) return false;
    this.#placed.delete(footprint);
    return true;
  }

  solderedJoints(partId: string): number {
    return this.#soldered.get(partId) ?? 0;
  }

  /** Solders the part's next joint; false when it isn't placed or is done. */
  solder(partId: string): boolean {
    const part = this.part(partId);
    if (!part || this.footprintOf(partId) === null) return false;
    const done = this.solderedJoints(partId);
    if (done >= part.joints) return false;
    this.#soldered.set(partId, done + 1);
    return true;
  }

  /** Solders every joint left on a placed part. */
  solderAll(partId: string): boolean {
    let any = false;
    while (this.solder(partId)) any = true;
    return any;
  }

  get placedCount(): number {
    return this.#placed.size;
  }

  get jointCount(): number {
    return this.parts.reduce((n, p) => n + p.joints, 0);
  }

  get solderedCount(): number {
    return [...this.#soldered.values()].reduce((n, j) => n + j, 0);
  }

  get finished(): boolean {
    return this.placedCount === this.parts.length && this.solderedCount === this.jointCount;
  }
}
