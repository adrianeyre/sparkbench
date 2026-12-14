import {
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Shape,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Object3D,
} from 'three/webgpu';
import {
  PITCH_MM as P,
  benchWireHeight,
  type ComponentDefinition,
  type Settings,
} from '../../model';
import { brushed, cavity, goldPlate, moulded, nickel, plastic, tin } from '../materials';
import { mountingHole, pcbPrint, silkText, solderJoint } from './bus-devices';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, cylinderX, cylinderY, mesh } from './helpers';
import { marking } from './marking';
import { Kit, chip, mergeGeometries, roundedBox, usbC } from './parts';

/**
 * 3D models for the connectors (#290, ADR-0101): screw terminal blocks, a DC
 * barrel jack, a USB-C breakout, a 9 V battery snap, a DIP IC socket, a
 * crocodile clip lead (and the clip the scene puts on whatever a clip grips),
 * JST-XH leads and 4 mm banana sockets. Generic look-alikes at their
 * datasheet sizes, built from the parts kit so each is a few draw calls.
 *
 * Every Pin's lead (a solder pin, a lug, a flying lead) is its own mesh down
 * into its Hole, named `leg-<pin>` or `lead-<pin>`, so `tagPinLeads` finds it;
 * the crocodile lead lies on the Bench and takes its Wires at the top of each
 * end (`terminal:<pin>`, at its terminal height).
 */

type Builder = (
  cache: GeometryCache,
  settings: Settings,
  def: ComponentDefinition,
  variant?: { readonly reach?: number },
) => Object3D;

const D = -LEAD_DEPTH;

/** How far a chip's seating plane rises when it sits in the DIP socket (mm). */
export const DIP_SOCKET_HEIGHT = 3.2;

/** PVC insulation colours for leads and clip boots. */
export const LEAD_HEX: Readonly<Record<string, number>> = {
  red: 0xc62828,
  black: 0x1c1c1e,
  green: 0x2e7d32,
  yellow: 0xf2c12e,
  white: 0xecebe6,
  blue: 0x1e5fb4,
};

/** Soft PVC: a lead's insulation or a clip's boot. */
const pvc = (hex: number) => plastic(hex, 0.42);

/** A straight solder pin or lug from inside the Hole up to `top`, its own mesh. */
function leg(
  cache: GeometryCache,
  key: string,
  pin: string,
  x: number,
  z: number,
  top: number,
  radius = 0.3,
  material = tin(),
): Object3D {
  return mesh(
    cache.part(`${key}:leg:${pin}`, () =>
      bentLeg(
        [
          [x, D, z],
          [x, top / 2, z],
          [x, top, z],
        ],
        radius,
      ),
    ),
    material,
    `leg-${pin}`,
  );
}

/** A lathed body of revolution about y from (radius, height) pairs. */
function latheY(profile: readonly (readonly [number, number])[], segments = 48): BufferGeometry {
  return new LatheGeometry(
    profile.map(([r, y]) => new Vector2(r, y)),
    segments,
  );
}

// ---------------------------------------------------------------------------
// Screw terminal blocks
// ---------------------------------------------------------------------------

/** 5.08 mm pitch PCB terminal block: one way is 5.08 wide, 7.6 deep, 10 tall. */
const TB = { pitch: 5.08, depth: 7.6, height: 10, entry: { w: 3.5, h: 3.3, y: 1.4 } };

/**
 * A rising-cage screw terminal block, its wire entries facing the viewer
 * (+z): a green PA66 housing with a stepped top, a nickel screw in a
 * counterbore over each cage, the cage's jaws visible in each entry, the
 * dovetail key and slot on the ends that let blocks join, and its rating
 * moulded on the back.
 */
const screwTerminalBuilder: Builder = (cache, _settings, def) => {
  const ways = Number(def.geometry.params?.ways ?? 2);
  const key = `tb${ways}`;
  const g = new Group();
  const kit = new Kit();
  const housing = moulded(0x1f7d48, 0.5);
  const W = ways * TB.pitch;
  const cx = ((ways - 1) * TB.pitch) / 2;
  const zc = 0.4;
  // The housing: a lower block and the raised screw tower, rounded where moulded.
  kit.add(housing, roundedBox(W - 0.05, TB.height * 0.62, TB.depth, 0.35, 0.25), { x: cx, z: zc });
  const tower = roundedBox(W - 0.05, TB.height * 0.38, TB.depth * 0.7, 0.4, 0.3);
  tower.translate(0, TB.height * 0.62 - 0.02, -TB.depth * 0.15);
  kit.add(housing, tower, { x: cx, z: zc });
  // A small chamfered lip over the wire entries.
  const lip = roundedBox(W - 0.4, 0.6, 1.2, 0.2, 0.15);
  lip.translate(0, TB.entry.y + TB.entry.h + 0.3, TB.depth / 2 - 0.55);
  kit.add(housing, lip, { x: cx, z: zc });
  // Stand-off feet under the housing.
  for (let i = 0; i < ways; i++)
    for (const dz of [-TB.depth / 2 + 0.8, TB.depth / 2 - 0.8]) {
      const foot = box(1.2, 0.4, 0.8);
      foot.translate(i * TB.pitch, -0.01, zc + dz);
      kit.add(housing, foot);
    }
  for (let i = 0; i < ways; i++) {
    const x = i * TB.pitch;
    // Wire entry: a dark mouth with the rising cage's nickel jaws inside.
    const mouth = box(TB.entry.w, TB.entry.h, 0.5);
    mouth.translate(x, TB.entry.y, zc + TB.depth / 2 - 0.2);
    kit.add(cavity(), mouth);
    const cage = box(TB.entry.w - 0.5, 0.45, 0.6);
    cage.translate(x, TB.entry.y + 0.25, zc + TB.depth / 2 - 0.55);
    const cageTop = box(TB.entry.w - 0.5, 0.45, 0.6);
    cageTop.translate(x, TB.entry.y + TB.entry.h - 0.7, zc + TB.depth / 2 - 0.55);
    const cageSide = box(0.3, TB.entry.h - 0.3, 0.6);
    for (const s of [-1, 1]) {
      const side = cageSide.clone();
      side.translate(x + s * (TB.entry.w / 2 - 0.4), TB.entry.y + 0.15, zc + TB.depth / 2 - 0.55);
      kit.add(nickel(), side);
    }
    kit.add(nickel(), cage).add(nickel(), cageTop);
    // The screw: a counterbore in the tower, a domed nickel head with a combination slot.
    const top = TB.height;
    const sz = zc - TB.depth * 0.15;
    const bore = cylinderY(1.85, 0.05, 40);
    bore.translate(x, top + 0.005, sz);
    kit.add(cavity(), bore);
    const head = latheY(
      [
        [0, top - 1.1],
        [1.55, top - 1.1],
        [1.6, top - 0.75],
        [1.45, top - 0.45],
        [0, top - 0.35],
      ],
      40,
    );
    head.translate(x, 0, sz);
    kit.add(nickel(), head);
    for (const turn of [0, Math.PI / 2]) {
      const slot = box(turn === 0 ? 2.9 : 0.5, 0.25, turn === 0 ? 0.5 : 1.6);
      slot.translate(x, top - 0.5, sz);
      kit.add(cavity(), slot);
    }
  }
  // Dovetail key on the +x end and the slot it fits on the −x end.
  const key0 = box(0.8, TB.height * 0.55, 1.6);
  key0.translate(W - TB.pitch / 2 + 0.35, 0.2, zc);
  kit.add(housing, key0);
  const slot = box(0.3, TB.height * 0.55, 1.8);
  slot.translate(-TB.pitch / 2 + 0.12, 0.2, zc);
  kit.add(cavity(), slot);
  kit.into(g, cache, key, 'body');
  // Flat tinned solder pins, 1.0 × 0.8, into the Holes.
  for (let i = 0; i < ways; i++) g.add(leg(cache, key, String(i + 1), i * TB.pitch, 0, 0.4, 0.42));
  const rating = marking(
    `${key}:rating`,
    ['300V 16A  5.08'],
    { w: Math.min(W - 1, 9), h: 1.4 },
    { x: cx, y: TB.height * 0.45, z: zc - TB.depth / 2 - 0.02 },
    { vertical: true, colour: '#cfe6d6' },
  );
  if (rating) {
    // On the back face, reading from behind.
    rating.rotation.y = Math.PI;
    rating.position.set(2 * cx, 0, 2 * (zc - TB.depth / 2 - 0.02));
    g.add(rating);
  }
  return g;
};

// ---------------------------------------------------------------------------
// DC barrel jack
// ---------------------------------------------------------------------------

/**
 * A 2.1 mm PCB barrel jack (DC-005 style): a black body 14 × 9 × 11 mm lying
 * along x with its round 6.3 mm opening facing +x, the 2.1 mm centre pin and
 * the sleeve spring inside it, and three tinned blade lugs down into the
 * Holes: the centre pin's at the back (x = 0), the sleeve's at the front
 * (x = 5.08) and the switch's on the side (x = 2.54, z = 5.08).
 */
const barrelJackBuilder: Builder = (cache) => {
  const g = new Group();
  const kit = new Kit();
  const body = moulded(0x161618, 0.5);
  const L = 14;
  const W = 9;
  const H = 11;
  const back = -1.8;
  const front = back + L;
  const mid = (back + front) / 2;
  const axisY = 6.5;
  const block = roundedBox(L, H - 2.2, W, 0.6, 0.4);
  block.translate(mid, 0, 0);
  kit.add(body, block);
  // The round nose round the opening, standing proud of the block.
  const nose = cylinderX(W / 2, L - 3, 64);
  nose.translate(mid + 1.5, axisY, 0);
  kit.add(body, nose);
  const lip = new TorusGeometry(3.6, 0.35, 16, 64);
  lip.rotateY(Math.PI / 2);
  lip.translate(front, axisY, 0);
  kit.add(body, lip);
  // The 6.3 mm bore, the 2.1 mm centre pin and the sleeve spring along its floor.
  const bore = cylinderX(3.15, 0.4, 64);
  bore.translate(front - 0.15, axisY, 0);
  kit.add(cavity(), bore);
  const pin = cylinderX(1.0, 9, 32);
  pin.translate(front - 4.8, axisY, 0);
  const pinTip = new CylinderGeometry(1.0, 0.4, 0.5, 32);
  pinTip.rotateZ(Math.PI / 2);
  pinTip.translate(front - 0.1, axisY, 0);
  kit.add(tin(), pin).add(tin(), pinTip);
  const spring = box(6, 0.25, 2.4);
  spring.rotateZ(-0.06);
  spring.translate(front - 4, axisY - 3.0, 0);
  kit.add(nickel(), spring);
  // Moulding seam round the block and the ejector-pin dimple on top.
  const seam = box(L - 0.4, 0.08, W + 0.04);
  seam.translate(mid, (H - 2.2) * 0.5, 0);
  kit.add(moulded(0x0e0e10, 0.65), seam);
  const dimple = cylinderY(1.1, 0.05, 32);
  dimple.translate(mid - 2, H - 2.2 + 0.003, 0);
  kit.add(moulded(0x0e0e10, 0.7), dimple);
  // The centre pin's lug folds up the back face to meet the pin.
  const backLug = box(0.3, axisY + 1, 3);
  backLug.translate(back - 0.15, 0.4, 0);
  kit.add(tin(), backLug);
  // The switch lug's tab down the side.
  const sideLug = box(3, 4, 0.3);
  sideLug.translate(P, 0.4, W / 2 + 0.15);
  kit.add(tin(), sideLug);
  kit.into(g, cache, 'dcjack', 'body');
  g.add(leg(cache, 'dcjack', 'tip', 0, 0, 1.2, 0.45));
  g.add(leg(cache, 'dcjack', 'sleeve', 2 * P, 0, 0.4, 0.45));
  g.add(leg(cache, 'dcjack', 'switch', P, 2 * P, 0.4, 0.45));
  return g;
};

// ---------------------------------------------------------------------------
// USB-C breakout
// ---------------------------------------------------------------------------

const USBC_LABELS = ['VBUS', 'GND', 'CC1', 'CC2', 'D+', 'D−'];

/**
 * A USB-C breakout: a black 1.6 mm board 17.8 × 14 mm on six header Pins at
 * 2.54 mm, the USB-C receptacle on its far edge (opening −z), the two 5.1 kΩ
 * pull-downs on CC1 and CC2, traces, vias and the Pin names in silkscreen.
 */
const usbCBreakoutBuilder: Builder = (cache) => {
  const g = new Group();
  const kit = new Kit();
  const spacer = 2.5;
  const pcbH = 1.6;
  const top = spacer + pcbH;
  const w = 17.8;
  const d = 14;
  const cx = 2.5 * P;
  const cz = -5.6;
  // Spacer block under the six Pins, the board, and its mask.
  for (let i = 0; i < 6; i++) {
    const s = roundedBox(P - 0.08, spacer, P - 0.08, 0.25, 0.12);
    s.translate(i * P, 0, 0);
    kit.add(moulded(0x141416, 0.5), s);
  }
  const core = roundedBox(w, pcbH - 0.1, d, 0.8, 0.01);
  core.translate(cx, spacer + 0.05, cz);
  kit.add(plastic(0xc4bc98, 0.75), core);
  for (const y of [spacer, top - 0.05]) {
    const mask = roundedBox(w, 0.05, d, 0.8, 0.01);
    mask.translate(cx, y, cz);
    kit.add(plastic(0x15161a, 0.32), mask);
  }
  // The receptacle overhanging the far edge, its mouth facing −z.
  usbC(kit, { x: cx, y: top, z: cz - d / 2 + 2.6, turn: Math.PI / 2 });
  // Its shell's through-hole legs, soldered.
  for (const s of [-1, 1]) solderJoint(kit, cx + s * 4.3, cz - d / 2 + 4.6, top, 0.8);
  // The CC pull-downs (0603) and two vias each.
  chip(kit, '0603', 'r', { x: cx - 2.6, y: top, z: cz + 1.2, turn: Math.PI / 2 });
  chip(kit, '0603', 'r', { x: cx + 2.6, y: top, z: cz + 1.2, turn: Math.PI / 2 });
  for (const [vx, vz] of [
    [cx - 5.6, cz + 1.0],
    [cx + 5.6, cz + 1.0],
    [cx - 1.0, cz - 1.0],
    [cx + 1.0, cz - 1.0],
  ] as const)
    mountingHole(kit, vx, vz, top, 0.2);
  // Pins soldered on top.
  for (let i = 0; i < 6; i++) solderJoint(kit, i * P, 0, top, 0.85);
  kit.into(g, cache, 'usbc', 'body');
  for (const [i, pin] of ['vbus', 'gnd', 'cc1', 'cc2', 'dp', 'dm'].entries())
    g.add(leg(cache, 'usbc', pin, i * P, 0, top + 0.3, 0.32, goldPlate()));
  const print = pcbPrint('usbc-breakout', { w, d }, { x: cx, y: top + 0.012, z: cz }, (ctx, mm) => {
    // Copper traces under the mask, from the receptacle to each Pin.
    ctx.strokeStyle = 'rgba(70, 72, 80, 0.9)';
    ctx.lineWidth = mm(0.35);
    const pinX = (i: number) => w / 2 - cx + i * P;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(mm(w / 2 - 1.5 + (i - 2.5) * 0.6), mm(4.2));
      ctx.lineTo(mm(w / 2 - 1.5 + (i - 2.5) * 0.6), mm(7.5));
      ctx.lineTo(mm(pinX(i)), mm(10));
      ctx.lineTo(mm(pinX(i)), mm(d - 2.2));
      ctx.stroke();
    }
    // Pin names along the near edge, the part's name in the middle.
    USBC_LABELS.forEach((label, i) => silkText(ctx, mm, label, pinX(i), d - 4.2, 1.0));
    silkText(ctx, mm, 'USB-C', w / 2, 8.6, 1.4);
    silkText(ctx, mm, '5.1k', w / 2 - 4.6, 7.6, 0.8);
    silkText(ctx, mm, '5.1k', w / 2 + 4.6, 7.6, 0.8);
  });
  if (print) g.add(print);
  return g;
};

// ---------------------------------------------------------------------------
// 9 V battery snap with its battery
// ---------------------------------------------------------------------------

/** Nearest the snap's battery comes to the Holes its leads end in (mm), as the battery's. */
const SNAP_MIN_REACH = 12;
/** The Bench top under a breadboard, where an off-board body lies (mm below the Board top). */
const BENCH_Y = -8.5;

/**
 * A T-type 9 V battery snap clipped onto a PP3 battery that lies on the Bench
 * off the Board: the black vinyl cap with its two press studs (the larger
 * hexagonal one negative), the battery's ribbed case and printed wrap, and a
 * red and a black stranded lead to the two Pins. A longer `reach` moves the
 * battery out so it clears the Board, as the battery's does.
 */
const batterySnapBuilder: Builder = (cache, _settings, _def, variant) => {
  const g = new Group();
  const extra = Math.max(0, Math.round((variant?.reach ?? SNAP_MIN_REACH) - SNAP_MIN_REACH));
  const key = extra === 0 ? '' : `:${extra}`;
  const bz = 44 + extra;
  const loopZ = 18 + extra * 0.7;
  const loopY = 9 + Math.min(extra * 0.2, 6);
  // The battery: steel case and blue printed wrap.
  g.add(
    mesh(
      cache.part(`snap:battery${key}`, () => {
        const geo = roundedBox(26.5, 17.5, 46, 2.2, 1.2);
        geo.translate(0, BENCH_Y, bz);
        return geo;
      }),
      brushed(0x5c6066, 0.35),
      'body',
    ),
  );
  g.add(
    mesh(
      cache.part(`snap:wrap${key}`, () => {
        const geo = roundedBox(26.8, 17.8, 36, 2.3, 1.1);
        geo.translate(0, BENCH_Y - 0.15, bz + 4);
        return geo;
      }),
      plastic(0x2b3a1e, 0.42),
      'label',
    ),
  );
  const label = marking(
    `snap:9v${key}`,
    ['9V', 'PP3  6LR61'],
    { w: 22, h: 14 },
    { x: 0, y: BENCH_Y + 17.68, z: bz + 6 },
    { colour: '#f1e7c4' },
  );
  if (label) g.add(label);
  // The snap: a vinyl cap over the battery's end, with the two studs it grips.
  const snapZ = bz - 23 - 4.2;
  const kit = new Kit();
  const cap = roundedBox(25.5, 12, 8.4, 2.4, 1.2);
  cap.translate(0, BENCH_Y + 2.8, snapZ);
  kit.add(moulded(0x141416, 0.62), cap);
  // The cap's moulded grip ribs.
  for (let i = -3; i <= 3; i++) {
    const rib = roundedBox(0.8, 0.35, 7.4, 0.3, 0.12);
    rib.translate(i * 3, BENCH_Y + 14.8, snapZ);
    kit.add(moulded(0x141416, 0.62), rib);
  }
  // The studs: a round + stud and the larger hexagonal − socket, nickel, between cap and case.
  const plusStud = cylinderX(2.6, 1.4, 40);
  plusStud.rotateY(Math.PI / 2);
  plusStud.translate(-6.35, BENCH_Y + 8.8, snapZ + 4.6);
  const minusStud = new CylinderGeometry(4.2, 4.2, 1.4, 6);
  minusStud.rotateX(Math.PI / 2);
  minusStud.translate(6.35, BENCH_Y + 8.8, snapZ + 4.6);
  kit.add(nickel(), plusStud).add(nickel(), minusStud);
  // Where the leads leave the cap, a moulded strain relief.
  const relief = roundedBox(9, 3, 3, 1.2, 0.6);
  relief.translate(0, BENCH_Y + 5, snapZ - 5.2);
  kit.add(moulded(0x141416, 0.62), relief);
  kit.into(g, cache, `snap:cap${key}`, 'snap');
  const lead = (fromX: number, to: number, hex: number, name: string, k: string) =>
    mesh(
      cache.part(`snap:lead${k}${key}`, () =>
        bentLeg(
          [
            [fromX, BENCH_Y + 6.5, snapZ - 6.6],
            [fromX, Math.max(BENCH_Y + 12, 3), snapZ - 10],
            [fromX < 0 ? -1 : 2, loopY - (fromX < 0 ? 0 : 1), loopZ],
            [0, 6, to + 4],
            [0, 1, to],
            [0, D, to],
          ],
          0.65,
        ),
      ),
      pvc(hex),
      name,
    );
  g.add(lead(-2, 0, LEAD_HEX.red!, 'lead-positive', '+'));
  g.add(lead(2, P, LEAD_HEX.black!, 'lead-negative', '-'));
  return g;
};

// ---------------------------------------------------------------------------
// DIP IC socket
// ---------------------------------------------------------------------------

/**
 * A 16-pin dual-wipe DIP socket, 0.3 in wide: a black PBT frame open in the
 * middle, two rails of contacts (each a funnel opening with its tinned leaf
 * spring), end bridges with the pin-1 notch at the Pin-1 end, stand-off
 * bumps, and flat tinned pins down into the Holes. A chip seated in it sits
 * `DIP_SOCKET_HEIGHT` above the Board.
 */
const dipSocketBuilder: Builder = (cache, _settings, def) => {
  const pins = Number(def.geometry.params?.pins ?? 16);
  const perSide = pins / 2;
  const key = `dipsocket${pins}`;
  const g = new Group();
  const kit = new Kit();
  const frame = moulded(0x141416, 0.48);
  const H = DIP_SOCKET_HEIGHT + 0.9;
  const L = perSide * P + 0.4;
  const cx = ((perSide - 1) * P) / 2;
  const rowZ = [0, -3 * P];
  const cz = -1.5 * P;
  const rail = 2.5;
  for (const z of rowZ) {
    const r = roundedBox(L, H, rail, 0.3, 0.2);
    r.translate(cx, 0, z);
    kit.add(frame, r);
  }
  // End bridges joining the rails, the Pin-1 one with its semicircular notch.
  for (const [end, x] of [
    ['one', -P / 2 + 0.2 + 0.8],
    ['far', cx * 2 + P / 2 - 0.2 - 0.8],
  ] as const) {
    const shape = new Shape();
    const span = 3 * P - rail + 0.4;
    shape.moveTo(-span / 2, -0.8);
    if (end === 'one') {
      shape.lineTo(-0.9, -0.8);
      shape.absarc(0, -0.8, 0.9, Math.PI, 0, true);
    }
    shape.lineTo(span / 2, -0.8);
    shape.lineTo(span / 2, 0.8);
    shape.lineTo(-span / 2, 0.8);
    shape.closePath();
    const bridge = new ExtrudeGeometry(shape, {
      depth: H - 1,
      bevelEnabled: false,
      curveSegments: 16,
    });
    // Shape x → −z across the rails, shape y → x, extrusion up.
    bridge.rotateX(-Math.PI / 2);
    bridge.rotateY(-Math.PI / 2);
    bridge.translate(x, 1, cz);
    kit.add(frame, bridge);
  }
  // A thin web under the open middle, as moulded.
  const web = box(L - 2, 0.6, 3 * P - rail);
  web.translate(cx, 0, cz);
  kit.add(frame, web);
  for (let i = 0; i < perSide; i++)
    for (const z of rowZ) {
      const x = i * P;
      // The contact's funnel opening and the leaf spring inside it.
      const mouth = box(1.1, 0.05, 1.5);
      mouth.translate(x, H + 0.002, z);
      kit.add(cavity(), mouth);
      const chamfer = new CylinderGeometry(0.95, 0.6, 0.35, 4, 1, true);
      chamfer.rotateY(Math.PI / 4);
      chamfer.translate(x, H - 0.17, z);
      kit.add(cavity(), chamfer);
      for (const s of [-1, 1]) {
        const leaf = box(0.7, 0.9, 0.12);
        leaf.rotateX(s * 0.25);
        leaf.translate(x, H - 1.4, z + s * 0.4);
        kit.add(tin(), leaf);
      }
      // A stand-off bump under each contact.
      const bump = cylinderY(0.5, 0.25, 16);
      bump.translate(x, -0.2, z + (z === 0 ? 0.8 : -0.8));
      kit.add(frame, bump);
    }
  kit.into(g, cache, key, 'body');
  def.pins.forEach((pin) =>
    g.add(leg(cache, key, pin.id, pin.offset.x * P, pin.offset.z * P, 0.5, 0.3)),
  );
  return g;
};

// ---------------------------------------------------------------------------
// Crocodile clip lead, and the clip
// ---------------------------------------------------------------------------

/** How long a clip is, tip to boot end (mm): where its lead leaves it along +x. */
export const CROC_CLIP_LENGTH = 30;

/**
 * One insulated crocodile clip, its jaws' gripping tip at the origin and the
 * lead leaving its boot along +x at (CROC_CLIP_LENGTH, 0, 0): two stamped
 * nickel-plated steel jaws with their teeth, the coil spring at the pivot, and
 * a soft PVC boot over the handles in the lead's colour. The scene puts one
 * on whatever a clip grips, turned so +x points back along its Wire.
 */
export function crocodileClip(cache: GeometryCache, colour: string): Object3D {
  const hex = LEAD_HEX[colour] ?? LEAD_HEX.red!;
  return cache.template(`croc-clip:${colour}`, () => {
    const g = new Group();
    g.name = 'crocodile-clip';
    const steel = new Kit();
    // Each jaw: a channel-section strip from the tip back to the pivot, angled open.
    for (const s of [-1, 1]) {
      const jaw = box(13, 0.45, 4.4);
      jaw.translate(6.5, 0, 0);
      jaw.rotateZ(s * 0.1);
      jaw.translate(0, s * 0.35, 0);
      steel.add(nickel(), jaw);
      for (const side of [-1, 1]) {
        const flange = box(12.4, 1.3, 0.3);
        flange.translate(6.6, s > 0 ? -1.0 : 0.1, 0);
        flange.rotateZ(s * 0.1);
        flange.translate(0, s * 0.35, side * 2.05);
        steel.add(nickel(), flange);
      }
      // Teeth along the jaw's gripping edges.
      for (let i = 0; i < 7; i++)
        for (const side of [-1, 1]) {
          const tooth = new CylinderGeometry(0, 0.45, 0.8, 4);
          if (s > 0) tooth.rotateX(Math.PI);
          const tx = 0.8 + i * 1.5;
          tooth.translate(tx, s * (0.35 + tx * 0.1) - s * 1.4, side * 2.05);
          steel.add(nickel(), tooth);
        }
    }
    // The pivot rivet and the coil spring round it.
    const rivet = new CylinderGeometry(0.7, 0.7, 5.4, 24);
    rivet.rotateX(Math.PI / 2);
    rivet.translate(13, 0, 0);
    steel.add(nickel(), rivet);
    const turns = 5;
    const helix = new CatmullRomCurve3(
      Array.from({ length: turns * 16 + 1 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return new Vector3(
          13 + 1.3 * Math.cos(a),
          1.3 * Math.sin(a),
          -1.6 + (3.2 * i) / (turns * 16),
        );
      }),
    );
    steel.add(brushed(0x9ea3a8, 0.3), new TubeGeometry(helix, turns * 24, 0.22, 8, false));
    steel.into(g, cache, `croc-clip:steel`, 'clip');
    // The boot: a flattened PVC sleeve over the handles, tapering to the lead.
    const boot = mesh(
      cache.part('croc-clip:boot', () => {
        const profile: Vector2[] = [];
        const n = 18;
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          const r = 3.4 - 1.8 * Math.pow(t, 1.6);
          profile.push(new Vector2(r, 11 + t * (CROC_CLIP_LENGTH - 11)));
        }
        profile.unshift(new Vector2(0.01, 11));
        profile.push(new Vector2(0.01, CROC_CLIP_LENGTH));
        const geo = new LatheGeometry(profile, 40);
        // Along +x, a little flattened like a moulded boot.
        geo.rotateZ(-Math.PI / 2);
        geo.scale(1, 0.75, 1);
        return geo;
      }),
      pvc(hex),
      'clip-boot',
    );
    g.add(boot);
    return g;
  });
}

/**
 * A crocodile clip lead lying on the Bench: a loose loop of 1 mm² PVC lead in
 * its colour with a paper cable tag at the middle, and at each end a short
 * stub standing up to the terminal height, capped with a crimp ferrule, where
 * the Wire to that end's clip starts (`terminal:end1`, `terminal:end2`).
 */
const crocodileLeadBuilder: Builder = (cache, settings, def) => {
  const colour = String(settings.colour ?? 'red');
  const hex = LEAD_HEX[colour] ?? LEAD_HEX.red!;
  const g = new Group();
  const height = benchWireHeight(def);
  const x2 = 12 * P;
  const r = 1.1;
  g.add(
    mesh(
      cache.part(`croc-lead:loop:${height}`, () =>
        bentLeg(
          [
            [0, height - 1.2, 0],
            [0, r, -3],
            [-4, r, -12],
            [4, r, -22],
            [x2 / 2, r, -25],
            [x2 - 4, r, -22],
            [x2 + 4, r, -12],
            [x2, r, -3],
            [x2, height - 1.2, 0],
          ],
          r,
        ),
      ),
      pvc(hex),
      'lead',
    ),
  );
  const kit = new Kit();
  for (const [pin, x] of [
    ['end1', 0],
    ['end2', x2],
  ] as const) {
    const ferrule = cylinderY(1.35, 1.2, 32);
    ferrule.translate(x, height - 1.2, 0);
    const end = new Kit().add(nickel(), ferrule);
    end.into(g, cache, `croc-lead:${pin}:${height}`, `terminal:${pin}`);
  }
  const tag = roundedBox(8, 0.3, 5, 0.6, 0.1);
  tag.translate(x2 / 2, 2 * r, -25);
  kit.add(plastic(0xefe9da, 0.8), tag);
  kit.into(g, cache, 'croc-lead:tag', 'tag');
  const text = marking(
    `croc-lead:${colour}`,
    ['CLIP LEAD', '600 V 10 A'],
    { w: 7, h: 3.6 },
    { x: x2 / 2, y: 2 * r + 0.32, z: -25 },
    { colour: '#2a2a2a' },
  );
  if (text) g.add(text);
  return g;
};

// ---------------------------------------------------------------------------
// JST-XH leads
// ---------------------------------------------------------------------------

/**
 * A 2-pin JST-XH-style header (2.50 mm pitch) with its mating plug pushed in:
 * the natural nylon shroud with its polarising slots and the pin-1 triangle,
 * the plug's housing and locking ramp standing above it, and a red (pin 1)
 * and a black (pin 2) 24 AWG lead from the plug down to Pins lead1 and lead2.
 */
const jstXhBuilder: Builder = (cache) => {
  const g = new Group();
  const kit = new Kit();
  const nylon = plastic(0xeee6cf, 0.6);
  const cx = P / 2;
  const W = 7.4;
  const Dz = 5.75;
  const H = 7;
  const wall = 0.6;
  // The shroud: four walls round an open top, standing on its base.
  const base = roundedBox(W, 1.2, Dz, 0.3, 0.15);
  base.translate(cx, 0, 0);
  kit.add(nylon, base);
  for (const z of [-Dz / 2 + wall / 2, Dz / 2 - wall / 2]) {
    const w = box(W, H, wall);
    w.translate(cx, 0, z);
    kit.add(nylon, w);
  }
  for (const x of [cx - W / 2 + wall / 2, cx + W / 2 - wall / 2]) {
    const w = box(wall, H, Dz);
    w.translate(x, 0, 0);
    kit.add(nylon, w);
  }
  // The polarising slots in the back wall.
  for (const s of [-1, 1]) {
    const slot = box(1.2, H - 2.2, 0.62);
    slot.translate(cx + s * 2.2, 2.2, -Dz / 2 + wall / 2);
    kit.add(cavity(), slot);
  }
  // The plug: its housing inside the shroud, rising above it, with the lock ramp on the front.
  const plug = roundedBox(W - 2 * wall - 0.2, 9.6 - 1.2, Dz - 2 * wall - 0.2, 0.25, 0.15);
  plug.translate(cx, 1.2, 0);
  kit.add(nylon, plug);
  const ramp = new CylinderGeometry(0.01, 1.2, 2.6, 3);
  ramp.rotateX(Math.PI / 2);
  ramp.rotateZ(Math.PI);
  ramp.scale(1.2, 1, 0.6);
  ramp.translate(cx, H - 1.3, Dz / 2 + 0.2);
  kit.add(nylon, ramp);
  // Wire entries in the plug's top.
  for (const x of [0, P]) {
    const hole = cylinderY(0.75, 0.05, 24);
    hole.translate(x, 9.6, 0);
    kit.add(cavity(), hole);
  }
  kit.into(g, cache, 'jstxh', 'body');
  // Square header posts into the Holes.
  g.add(leg(cache, 'jstxh', '1', 0, 0, 1.2, 0.32));
  g.add(leg(cache, 'jstxh', '2', P, 0, 1.2, 0.32));
  // The leads, from the plug's top over and down to their Pins.
  // Along −z, toward the far side of the centre gap from the header.
  const z = -4 * P;
  for (const [pin, x, hex] of [
    ['lead1', 0, LEAD_HEX.red!],
    ['lead2', P, LEAD_HEX.black!],
  ] as const)
    g.add(
      mesh(
        cache.part(`jstxh:${pin}`, () =>
          bentLeg(
            [
              [x, 9.5, 0],
              [x, 12, -1.6],
              [x, 10, z + 4],
              [x, 4, z + 0.6],
              [x, 1, z],
              [x, D, z],
            ],
            0.55,
          ),
        ),
        pvc(hex),
        `lead-${pin}`,
      ),
    );
  const mark = marking(
    'jstxh:pin1',
    ['▲1'],
    { w: 2.4, h: 1.4 },
    { x: -1, y: H + 0.01, z: -Dz / 2 + 0.3 },
    { colour: '#3a3a3a' },
  );
  if (mark) g.add(mark);
  return g;
};

// ---------------------------------------------------------------------------
// 4 mm banana sockets
// ---------------------------------------------------------------------------

/**
 * A red and a black 4 mm binding post on a black moulded bracket: each a
 * knurled insulated cap with the 4 mm bore down its middle (a nickel liner
 * inside it), a nickel-plated brass body with its cross hole for a bare wire,
 * a hex nut, and a tinned solder tag down into its Hole; + and − moulded on
 * the bracket.
 */
const bananaBuilder: Builder = (cache) => {
  const g = new Group();
  const kit = new Kit();
  const span = 8 * P;
  const bracketH = 2.4;
  const bracket = roundedBox(span + 13, bracketH, 12, 1.2, 0.4);
  bracket.translate(span / 2, 0, 0);
  kit.add(moulded(0x18181a, 0.55), bracket);
  for (const [x, hex] of [
    [0, 0xb71c1c],
    [span, 0x1c1c1e],
  ] as const) {
    const y0 = bracketH;
    // Hex nut on the bracket, then the brass body with its cross hole.
    const nut = new CylinderGeometry(4.6, 4.6, 2.2, 6);
    nut.translate(x, y0 + 1.1, 0);
    kit.add(nickel(), nut);
    const body = cylinderY(3.1, 5.5, 48);
    body.translate(x, y0 + 2.2, 0);
    kit.add(nickel(), body);
    const cross = cylinderX(1.1, 6.4, 24);
    cross.translate(x, y0 + 5, 0);
    kit.add(cavity(), cross);
    // The insulated cap: lathed, with fine knurling ribs round it.
    const cap = latheY(
      [
        [2.05, y0 + 7.6],
        [5.4, y0 + 7.6],
        [5.6, y0 + 8.4],
        [5.6, y0 + 15.4],
        [5.1, y0 + 16.2],
        [2.6, y0 + 16.4],
        [2.05, y0 + 16],
      ],
      64,
    );
    cap.translate(x, 0, 0);
    kit.add(plastic(hex, 0.38), cap);
    const ribs: BufferGeometry[] = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const rib = box(0.5, 6.4, 0.5);
      rib.rotateY(-a);
      rib.translate(x + 5.6 * Math.cos(a), y0 + 8.7, 5.6 * Math.sin(a));
      ribs.push(rib);
    }
    kit.add(plastic(hex, 0.38), mergeGeometries(ribs));
    // The 4 mm bore, lined with nickel, open at the top.
    const liner = new CylinderGeometry(2.05, 2.05, 9, 40, 1, true);
    liner.translate(x, y0 + 11.5, 0);
    kit.add(nickel(), liner);
    const floor = cylinderY(2.05, 0.05, 32);
    floor.translate(x, y0 + 7.2, 0);
    kit.add(cavity(), floor);
    // The insulated collar under the cap, down to the body.
    const collar = cylinderY(3.6, 2, 48);
    collar.translate(x, y0 + 5.6, 0);
    kit.add(plastic(hex, 0.38), collar);
  }
  kit.into(g, cache, 'banana', 'body');
  g.add(leg(cache, 'banana', 'red', 0, 0, 0.6, 0.45));
  g.add(leg(cache, 'banana', 'black', span, 0, 0.6, 0.45));
  for (const [sign, x] of [
    ['+', 0],
    ['−', span],
  ] as const) {
    const mark = marking(
      `banana:${sign}`,
      [sign],
      { w: 2.6, h: 2.6 },
      { x, y: bracketH + 0.01, z: 4.7 },
      { colour: '#d8d8d8' },
    );
    if (mark) g.add(mark);
  }
  return g;
};

export const CONNECTOR_BUILDERS: Readonly<Record<string, Builder>> = {
  screwTerminal: screwTerminalBuilder,
  dcBarrelJack: barrelJackBuilder,
  usbCBreakout: usbCBreakoutBuilder,
  batterySnap: batterySnapBuilder,
  dipSocket: dipSocketBuilder,
  crocodileLead: crocodileLeadBuilder,
  jstXhLeads: jstXhBuilder,
  bananaSockets: bananaBuilder,
};
