import type { Circuit } from './circuit';
import type { BoardProfile, DefinitionRegistry } from './definitions/types';
import { deriveNetlist, pinKey } from './netlist/deriveNetlist';
import type { SchematicLayout } from './schematic/layout';

/**
 * Pin callouts (#252): a Bench aid that labels each board Pin a Program can
 * use with the name the Program uses for it, joined by a leader line to every
 * Component Pin on the same Net ("GPIO 5 → Trig"). Advice only, never an edit
 * (ADR-0037): everything here is read from the Circuit and its netlist.
 */

/** One board Pin and one Component Pin on its Net. */
export interface PinCallout {
  /** Stable id: `<board component>:<board pin>><component>:<pin>`. */
  readonly id: string;
  /** The board's Pin. */
  readonly board: { readonly componentId: string; readonly pinId: string };
  /** The Pin's name in a Program on that board: `D7`, `A0`, `GPIO 5`, `GP15`, `GPIO17`, `PA0`. */
  readonly codeName: string;
  /** The Component Pin it is wired to. */
  readonly target: {
    readonly componentId: string;
    readonly definitionId: string;
    readonly pinId: string;
  };
  /** The Net they share. */
  readonly netId: string;
}

/**
 * The name a Program uses for a board's Pin, or null for a Pin a Program
 * can't name (power, ground, an internal Node).
 *
 * - ESP32 boards print `D5` or `VP` on the silkscreen, but code says GPIO
 *   numbers, so the callout reads `GPIO 5` (`GPIO 36` for VP).
 * - Every other board's Pin id already is its name in code: `D7` and `A0`
 *   on the Uno-, Nano- and Mega-style boards, `GP15` on the Pico, `GPIO17` on
 *   the Pi, `D5` on the NodeMCU (a constant its Programs use) and `PA0` on the
 *   Blue Pill.
 */
export function codePinName(profile: BoardProfile, pinId: string): string | null {
  if (pinId.startsWith('#')) return null;
  const io = profile.io.find((p) => p.pin === pinId);
  if (!io) return null;
  if (/^ESP32/i.test(profile.chip)) return `GPIO ${io.number}`;
  return pinId;
}

/**
 * Every callout in a Circuit: for each board's I/O Pin, each Pin of another
 * Component on the same Net (through Wires, breadboard strips or a Pad).
 * Sorted by board, Pin and target, so the same Circuit always gives the same
 * list. A Wire between two boards' I/O Pins gives one callout, not two.
 */
export function pinCallouts(circuit: Circuit, definitions: DefinitionRegistry): PinCallout[] {
  const netlist = deriveNetlist(circuit, definitions);
  const nets = new Map(netlist.nets.map((net) => [net.id, net]));
  const byId = new Map(circuit.components.map((c) => [c.id, c]));
  const profileOf = (componentId: string): BoardProfile | undefined => {
    const component = byId.get(componentId);
    return component ? definitions.component(component.definitionId)?.board : undefined;
  };
  const out: PinCallout[] = [];
  for (const component of circuit.components) {
    const profile = profileOf(component.id);
    if (!profile) continue;
    for (const io of profile.io) {
      const codeName = codePinName(profile, io.pin);
      if (!codeName) continue;
      const netId = netlist.pinNet.get(pinKey(component.id, io.pin));
      const net = netId === undefined ? undefined : nets.get(netId);
      if (!net || netId === undefined) continue;
      for (const ref of net.pins) {
        if (ref.componentId === component.id) continue;
        const other = profileOf(ref.componentId);
        // Board to board: keep the one from the lower-sorted end.
        if (other && codePinName(other, ref.pinId) !== null) {
          const self = `${component.id}:${io.pin}`;
          if (`${ref.componentId}:${ref.pinId}` < self) continue;
        }
        const target = byId.get(ref.componentId)!;
        out.push({
          id: `${component.id}:${io.pin}>${ref.componentId}:${ref.pinId}`,
          board: { componentId: component.id, pinId: io.pin },
          codeName,
          target: {
            componentId: ref.componentId,
            definitionId: target.definitionId,
            pinId: ref.pinId,
          },
          netId,
        });
      }
    }
  }
  return out.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

// ---------------------------------------------------------------------------
// Label placement in screen space
// ---------------------------------------------------------------------------

export interface LabelRequest {
  readonly id: string;
  /** The point the label is about (screen px). */
  readonly anchor: { readonly x: number; readonly y: number };
  readonly width: number;
  readonly height: number;
}

/** A placed label: its top-left corner (screen px). */
export interface PlacedLabel {
  readonly id: string;
  readonly x: number;
  readonly y: number;
}

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Whether two rectangles overlap, counting `margin` px of clear space round each. */
export function rectsOverlap(a: Rect, b: Rect, margin = 0): boolean {
  return (
    a.x < b.x + b.width + margin &&
    b.x < a.x + a.width + margin &&
    a.y < b.y + b.height + margin &&
    b.y < a.y + a.height + margin
  );
}

export interface PlaceOptions {
  /** Distance from the anchor to the label (px). */
  readonly gap?: number;
  /** Clear space kept between labels (px). */
  readonly margin?: number;
  /** Where labels should stay inside, when they can. */
  readonly bounds?: Rect;
}

/**
 * Places labels so none overlap, deterministically. Labels are taken in order
 * of their anchors (top to bottom, then left to right, then id). Each tries
 * four spots round its anchor (above, below, right, left), keeping the first
 * that is clear of the labels already placed and inside `bounds`. When none
 * is, it starts below its anchor and is pushed down past each label it
 * overlaps; it only ever moves down, so this ends after at most one push per
 * label. Results are in the order given.
 */
export function placeLabels(
  labels: readonly LabelRequest[],
  options: PlaceOptions = {},
): PlacedLabel[] {
  const gap = options.gap ?? 10;
  const margin = options.margin ?? 4;
  const { bounds } = options;
  const inside = (r: Rect) =>
    !bounds ||
    (r.x >= bounds.x &&
      r.y >= bounds.y &&
      r.x + r.width <= bounds.x + bounds.width &&
      r.y + r.height <= bounds.y + bounds.height);
  const order = [...labels].sort(
    (a, b) =>
      a.anchor.y - b.anchor.y ||
      a.anchor.x - b.anchor.x ||
      (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
  const placed: (Rect & { id: string })[] = [];
  for (const label of order) {
    const { x: ax, y: ay } = label.anchor;
    const { width, height } = label;
    const candidates: Rect[] = [
      { x: ax - width / 2, y: ay - gap - height, width, height },
      { x: ax - width / 2, y: ay + gap, width, height },
      { x: ax + gap, y: ay - height / 2, width, height },
      { x: ax - gap - width, y: ay - height / 2, width, height },
    ];
    let spot = candidates.find((c) => inside(c) && !placed.some((p) => rectsOverlap(c, p, margin)));
    if (!spot) {
      let y = candidates[1]!.y;
      const x = candidates[1]!.x;
      for (;;) {
        const here = { x, y, width, height };
        const hit = placed.find((p) => rectsOverlap(here, p, margin));
        if (!hit) break;
        y = hit.y + hit.height + margin;
      }
      spot = { x, y, width, height };
    }
    placed.push({ ...spot, id: label.id });
  }
  const byId = new Map(placed.map((p) => [p.id, p]));
  return labels.map((l) => {
    const p = byId.get(l.id)!;
    return { id: l.id, x: p.x, y: p.y };
  });
}

// ---------------------------------------------------------------------------
// Net labels in the Schematic
// ---------------------------------------------------------------------------

export interface SchematicNetLabel {
  readonly netId: string;
  /** The code names of the board Pins on the Net, e.g. `D7` or `GPIO 5`. */
  readonly text: string;
  /** Where the text sits: the middle of the Net's longest line, just above it. */
  readonly x: number;
  readonly y: number;
}

/**
 * One net label per Schematic Net with a callout, naming its board Pins as in
 * code ("D7", or "D1 / RX" with two). Placed on the Net's longest horizontal
 * line (its track), or its longest line when it has no track.
 */
export function schematicNetLabels(
  layout: SchematicLayout,
  callouts: readonly PinCallout[],
): SchematicNetLabel[] {
  const names = new Map<string, Set<string>>();
  for (const c of callouts) {
    const set = names.get(c.netId) ?? new Set<string>();
    set.add(c.codeName);
    names.set(c.netId, set);
  }
  const out: SchematicNetLabel[] = [];
  for (const net of layout.nets) {
    const set = names.get(net.id);
    if (!set || net.segments.length === 0) continue;
    const length = (s: (typeof net.segments)[number]) =>
      Math.abs(s.to.x - s.from.x) + Math.abs(s.to.y - s.from.y);
    const horizontal = net.segments.filter((s) => s.from.y === s.to.y);
    const pool = horizontal.length > 0 ? horizontal : net.segments;
    const best = pool.reduce((a, b) => (length(b) > length(a) ? b : a));
    out.push({
      netId: net.id,
      text: [...set].sort().join(' / '),
      x: (best.from.x + best.to.x) / 2,
      y: (best.from.y + best.to.y) / 2 - 3,
    });
  }
  return out;
}
