import { ExtrudeGeometry, Group, Shape, type BufferGeometry, type Object3D } from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import { moulded, tin } from '../materials';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, cylinderY, mesh } from './helpers';
import { marking } from './marking';
import { Kit, mergeGeometries } from './parts';

/**
 * 3D models of the logic chips (#275): plastic DIP-14, DIP-16 and DIP-20
 * packages to the JEDEC MS-001 sizes on their datasheets, generic and
 * unbranded but marked with the part number and a lot code.
 *
 * - The body is 6.35 mm wide and 3.3 mm tall; 19.3 mm long with 14 or 16
 *   Pins and 24.33 mm with 20. Its two halves taper away from the mould's
 *   parting line (the draft that lets it out of the mould), which runs round
 *   the body as a thin flash line where the leads come out.
 * - The pin-1 end has a half-round notch moulded into its top, and Pin 1 a
 *   polished dimple beside it; the two round ejector-pin marks sit near the
 *   ends of the top face.
 * - Each lead leaves the body at the parting line 1.52 mm wide and 0.25 mm
 *   thick, bends down through a rounded corner at the 7.62 mm row, and steps
 *   in at the seating plane (0.51 mm under the body) to the 0.46 mm pin that
 *   goes into the Hole, with a chamfered tip.
 *
 * Every lead is its own mesh, `leg-<pin>`, so the Bench can bend a moved
 * Pin's lead; everything else merges into one mesh per finish.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;
/** Body width (E1), height (A2), standoff under it (A1) and the lead row spacing (E), mm. */
export const DIP_WIDTH = 6.35;
export const DIP_HEIGHT = 3.3;
export const DIP_STANDOFF = 0.51;
export const DIP_ROW = 3 * P;
/** Lead widths (b, b1) and thickness (c), mm. */
export const LEAD_NARROW = 0.46;
export const LEAD_WIDE = 1.52;
export const LEAD_THICK = 0.25;
/** The seating plane: where the leads' shoulders stand, just above the Board. */
const SEAT = 0.4;
const BASE = SEAT + DIP_STANDOFF;
const TOP = BASE + DIP_HEIGHT;
/** The parting line, where the leads come out (mm above the body's underside). */
const PARTING = BASE + 1.35;
/** Draft: how far each face leans in over its half's height (mm). */
const DRAFT = 0.12;

/** Body length (D) by Pin count, from the datasheets' package tables (mm). */
export function dipLength(pins: number): number {
  return pins >= 20 ? 24.33 : 19.3;
}

/** Points along an arc (radians, `steps` segments), added to a path with lines. */
function arc(s: Shape, cx: number, cy: number, r: number, from: number, to: number, steps: number) {
  for (let i = 1; i <= steps; i++) {
    const a = from + ((to - from) * i) / steps;
    s.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
  }
}

/** Segments in a body corner's quarter circle, and in the notch's half circle. */
const CORNER_STEPS = 6;
const NOTCH_STEPS = 28;

/** A rounded-rectangle outline, optionally with the half-round pin-1 notch at −x. */
function outline(len: number, w: number, r: number, notch = 0): Shape {
  const hw = len / 2;
  const hd = w / 2;
  const s = new Shape();
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  arc(s, hw - r, -hd + r, r, -Math.PI / 2, 0, CORNER_STEPS);
  s.lineTo(hw, hd - r);
  arc(s, hw - r, hd - r, r, 0, Math.PI / 2, CORNER_STEPS);
  s.lineTo(-hw + r, hd);
  arc(s, -hw + r, hd - r, r, Math.PI / 2, Math.PI, CORNER_STEPS);
  if (notch > 0) {
    s.lineTo(-hw, notch);
    arc(s, -hw, 0, notch, Math.PI / 2, -Math.PI / 2, NOTCH_STEPS);
  }
  s.lineTo(-hw, -hd + r);
  arc(s, -hw + r, -hd + r, r, Math.PI, Math.PI * 1.5, CORNER_STEPS);
  return s;
}

/** An outline extruded upwards from y = 0 to `h`, with an optional rounded top edge. */
function slab(shape: Shape, h: number, bevel = 0): BufferGeometry {
  const g = new ExtrudeGeometry(shape, {
    depth: Math.max(0.001, h - 2 * bevel),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 4,
    curveSegments: 1,
  });
  g.rotateX(-Math.PI / 2);
  // The bevel rounds both ends and reaches below y = 0: stand it on y = 0.
  g.computeBoundingBox();
  g.translate(0, -g.boundingBox!.min.y, 0);
  return g;
}

/**
 * Leans every face of a body piece in towards its centre line as it gets
 * further from the parting line at `from`, by `by` mm at `to`.
 */
function draft(
  g: BufferGeometry,
  len: number,
  w: number,
  from: number,
  to: number,
): BufferGeometry {
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const f = Math.min(1, Math.max(0, (p.getY(i) - from) / (to - from)));
    p.setX(i, p.getX(i) * (1 - (2 * DRAFT * f) / len));
    p.setZ(i, p.getZ(i) * (1 - (2 * DRAFT * f) / w));
  }
  p.needsUpdate = true;
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

/** The moulded body, centred on x = z = 0, with its notch at −x. */
function body(len: number): BufferGeometry {
  const r = 0.35;
  const lower = slab(outline(len, DIP_WIDTH, r), PARTING - BASE - 0.06, 0.2);
  lower.translate(0, BASE, 0);
  draft(lower, len, DIP_WIDTH, PARTING, BASE);
  const notchDepth = 0.75;
  const upper = slab(outline(len, DIP_WIDTH, r), TOP - PARTING - 0.06 - notchDepth + 0.1);
  upper.translate(0, PARTING + 0.06, 0);
  const lid = slab(outline(len, DIP_WIDTH, r, 0.9), notchDepth, 0.28);
  lid.translate(0, TOP - notchDepth, 0);
  for (const g of [upper, lid]) draft(g, len, DIP_WIDTH, PARTING, TOP);
  // The flash line round the parting line.
  const flash = slab(outline(len + 0.08, DIP_WIDTH + 0.08, r + 0.04), 0.12);
  flash.translate(0, PARTING - 0.06, 0);
  return mergeGeometries([lower, upper, lid, flash]);
}

/**
 * One lead, for a Pin at x on the row at z, coming out of the body side at
 * `edge` (the near row has its body side towards −z, the far row towards +z).
 */
function lead(x: number, z: number, outward: 1 | -1): BufferGeometry {
  const t = LEAD_THICK;
  const ri = 0.2;
  const ro = ri + t;
  const y = PARTING;
  // Side profile in (s, y): s runs outwards from the row's centre line.
  const inside = -(DIP_ROW - DIP_WIDTH) / 2 - 0.2;
  const cs = t / 2 - ro;
  const cy = y + t / 2 - ro;
  const side = new Shape();
  side.moveTo(inside, y - t / 2);
  side.lineTo(cs, y - t / 2);
  side.absarc(cs, cy, ri, Math.PI / 2, 0, true);
  side.lineTo(-t / 2, SEAT);
  side.lineTo(t / 2, SEAT);
  side.lineTo(t / 2, cy);
  side.absarc(cs, cy, ro, 0, Math.PI / 2, false);
  side.lineTo(inside, y + t / 2);
  side.closePath();
  const upper = new ExtrudeGeometry(side, {
    depth: LEAD_WIDE,
    bevelEnabled: false,
    curveSegments: 10,
  });
  upper.translate(0, 0, -LEAD_WIDE / 2);
  // Shape s → world ±z (outwards), extrusion → world x.
  upper.rotateY(outward > 0 ? -Math.PI / 2 : Math.PI / 2);

  // Front profile in (x, y): the shoulder steps in to the narrow pin, which ends in a chamfer.
  const hw = LEAD_WIDE / 2;
  const hn = LEAD_NARROW / 2;
  const front = new Shape();
  front.moveTo(-hn + 0.12, D);
  front.lineTo(hn - 0.12, D);
  front.lineTo(hn, D + 0.3);
  front.lineTo(hn, SEAT - 0.25);
  front.lineTo(hw, SEAT);
  front.lineTo(hw, SEAT + 0.3);
  front.lineTo(-hw, SEAT + 0.3);
  front.lineTo(-hw, SEAT);
  front.lineTo(-hn, SEAT - 0.25);
  front.lineTo(-hn, D + 0.3);
  front.closePath();
  const pin = new ExtrudeGeometry(front, { depth: t, bevelEnabled: false });
  pin.translate(0, 0, -t / 2);
  const g = mergeGeometries([upper, pin]);
  g.translate(x, 0, z);
  return g;
}

/** A lot and date code for a part number: made up, but the same every time. */
export function lotCode(label: string): string {
  let h = 7;
  for (const c of label) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const letters = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  const week = 1 + (h % 52);
  const year = 18 + ((h >>> 6) % 7);
  return `${year}${String(week).padStart(2, '0')}${letters[(h >>> 9) % letters.length]}${(h >>> 14) % 10}${letters[(h >>> 17) % letters.length]}`;
}

const logicChipBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const pins = Number(def.geometry.params?.pins ?? 16);
  const perSide = pins / 2;
  const label = String(def.geometry.params?.label ?? '');
  const len = dipLength(pins);
  const cx = ((perSide - 1) * P) / 2;
  const cz = -DIP_ROW / 2;
  const k = `logicChip:${pins}`;

  const shell = new Kit();
  shell.add(moulded(0x1b1b1d, 0.62), body(len), { x: cx, z: cz });
  shell.into(g, cache, `${k}:body`, 'body');

  // Pin 1's polished dimple and the two matt ejector-pin marks on the top face.
  const marks = new Kit();
  marks.add(moulded(0x101012, 0.22), cylinderY(0.5, 0.02, 40), {
    x: cx - len / 2 + 1.55,
    y: TOP,
    z: cz + DIP_WIDTH / 2 - 1.25,
  });
  for (const s of [-1, 1])
    marks.add(moulded(0x222224, 0.8), cylinderY(1.1, 0.015, 48), {
      x: cx + s * (len / 2 - 3),
      y: TOP,
      z: cz - 1.1,
    });
  marks.into(g, cache, `${k}:marks`, 'pin1');

  const text = marking(
    `logicChip:${label}`,
    [label, lotCode(label)],
    { w: Math.min(len - 7.5, 13), h: 3.4 },
    { x: cx + 0.9, y: TOP + 0.012, z: cz + 0.35 },
    { colour: '#b9b9bc' },
  );
  if (text) g.add(text);

  for (let i = 0; i < pins; i++) {
    const near = i < perSide;
    const x = near ? i * P : (pins - 1 - i) * P;
    const z = near ? 0 : -DIP_ROW;
    g.add(
      mesh(
        cache.part(`${k}:leg:${i}`, () => lead(x, z, near ? 1 : -1)),
        tin(),
        `leg-${i + 1}`,
      ),
    );
  }
  return g;
};

/** The pin-1 end's notch, for tests: its radius (mm). */
export const NOTCH_RADIUS = 0.9;

export const LOGIC_CHIP_BUILDERS: Readonly<Record<string, Builder>> = {
  logicChip: logicChipBuilder,
};
