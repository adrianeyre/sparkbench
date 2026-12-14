/**
 * Layout checks for Templates (ADR-0052): each Component's 3D body, measured the
 * way the scene draws it, must not overlap another body or sit over another
 * Component's Pin Holes. Supplies are left out: their bodies sit off the Board.
 */
import { Group } from 'three/webgpu';

import type { Circuit } from '../../src/model/circuit';
import { builtInComponents } from '../../src/model/definitions';
import { breadboard } from '../../src/model/definitions/breadboard';
import { GeometryCache } from '../../src/scene/geometry/cache';
import { componentTemplate } from '../../src/scene/geometry/components';
import { bodyBoundsOf } from '../../src/scene/overlays';

const SUPPLIES = new Set(['battery', 'batterySnap', 'dcSupply', 'functionGenerator', 'usbSupply']);
const DEFS = new Map(builtInComponents.map((d) => [d.id, d]));
const HOLES = new Map(breadboard.layout.holes.map((h) => [h.id, h]));
const cache = new GeometryCache();

interface Body {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

const overlaps = (a: Body, b: Body) =>
  a.minX < b.maxX && b.minX < a.maxX && a.minZ < b.maxZ && b.minZ < a.maxZ;

/** Each clash as words, e.g. "r1 overlaps led" or "c1 covers r2 at h12". */
export function layoutClashes(circuit: Circuit): string[] {
  const bodies: Body[] = [];
  const pins: { component: string; hole: string; x: number; z: number }[] = [];
  // #280 Shields: only the breadboard; parts fitted on a Shield sit where its layout puts them.
  const onBreadboard = new Set(
    circuit.boards.filter((b) => b.kind === breadboard.id).map((b) => b.id),
  );
  for (const c of circuit.components) {
    if (c.placement.type !== 'board' || !onBreadboard.has(c.placement.boardId)) continue;
    const def = DEFS.get(c.definitionId);
    if (!def) continue;
    for (const seat of Object.values(c.placement.pins)) {
      if (seat.type !== 'hole') continue;
      const h = HOLES.get(seat.holeId)!;
      pins.push({ component: c.id, hole: h.id, x: h.x, z: h.z });
    }
    if (SUPPLIES.has(def.geometry.kind)) continue;
    const first = c.placement.pins[def.pins[0]!.id];
    const anchor = first?.type === 'hole' ? HOLES.get(first.holeId) : undefined;
    if (!anchor) continue;
    const object = new Group();
    object.add(componentTemplate(cache, def, c.settings).clone());
    object.position.set(anchor.x, 8.5, anchor.z);
    object.rotation.y = (c.rotation * Math.PI) / 180;
    const box = bodyBoundsOf(object);
    bodies.push({ id: c.id, minX: box.min.x, maxX: box.max.x, minZ: box.min.z, maxZ: box.max.z });
  }
  // A chip pushed into an IC socket (#290) sits on it by design: the pair never clash.
  const holesOf = (id: string) => pins.filter((p) => p.component === id).map((p) => p.hole);
  const socketed = new Set<string>();
  for (const s of circuit.components) {
    if (!DEFS.get(s.definitionId)?.socket) continue;
    const contacts = new Set(holesOf(s.id));
    for (const c of circuit.components) {
      const held = holesOf(c.id);
      if (c !== s && held.length > 0 && held.every((h) => contacts.has(h)))
        socketed.add(`${s.id}\u0000${c.id}`).add(`${c.id}\u0000${s.id}`);
    }
  }
  const clashes: string[] = [];
  bodies.forEach((a, i) => {
    for (const b of bodies.slice(i + 1))
      if (overlaps(a, b) && !socketed.has(`${a.id}\u0000${b.id}`))
        clashes.push(`${a.id} overlaps ${b.id}`);
    for (const p of pins)
      if (socketed.has(`${a.id}\u0000${p.component}`)) continue;
      else if (p.component !== a.id && p.x > a.minX && p.x < a.maxX && p.z > a.minZ && p.z < a.maxZ)
        clashes.push(`${a.id} covers ${p.component} at ${p.hole}`);
  });
  return clashes;
}
