import {
  CatmullRomCurve3,
  Group,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type Object3D,
} from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import {
  brushed,
  cavity,
  ceramic,
  lightMaterial,
  moulded,
  nickel,
  plastic,
  translucent,
} from '../materials';
import type { GeometryCache } from './cache';
import { box, cylinderX, cylinderY, mesh } from './helpers';
import {
  Tilted,
  decal,
  flex,
  gloss,
  lathe,
  shockTriangle,
  steel,
  text,
  trainerBoard,
  type Role,
} from './household';
import {
  Kit,
  bindingPost,
  cushion,
  dinDevice,
  dinRail,
  lotCode,
  mergeGeometries,
  offset,
  rocker,
  roundedBox,
  screw,
  socketApertures,
  frontPlate,
  type Place,
} from './parts';

/**
 * 3D models for the heat, solar and backup power Components (#200, #201;
 * ADR-0069, ADR-0101). Like every household Component they are trainer-board
 * fittings: a white board with a terminal block at each Pin along its front
 * edge, where Wires land, each block moulded in its conductor's colour (brown
 * live, blue neutral, green-and-yellow earth, red +, black −), and the real
 * thing behind at its real size: a 1 kVA suitcase inverter generator, a 5 W
 * solar panel on its stand, a 150 W inverter, a 600 VA tower UPS, an open-coil
 * heating element, a room thermostat, a DIN-rail segment time switch and a
 * four-pole changeover switch.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

/** Each style's footprint (mm) behind the terminals. */
const FIT: Readonly<Record<string, { w: number; d: number; gap?: number }>> = {
  generator: { w: 404, d: 226 },
  solar: { w: 256, d: 200, gap: 24 },
  inverter: { w: 104, d: 166 },
  backup: { w: 106, d: 286 },
  element: { w: 132, d: 76 },
  thermostat: { w: 86, d: 86 },
  clock: { w: 70, d: 92 },
  changeover: { w: 90, d: 92 },
};

/** A terminal's role from the letter the definition gives it. */
const ROLE: Readonly<Record<string, Role>> = {
  L: 'live',
  N: 'neutral',
  E: 'earth',
  '+': 'positive',
  '-': 'negative',
};

const householdPowerBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const style = String(def.geometry.params?.style ?? 'generator');
  const letters = String(def.geometry.params?.terminals ?? '');
  const position = String(settings.position ?? 'mains');
  const board = trainerBoard(cache, def, `power:${def.id}`, {
    fit: FIT[style] ?? { w: 80, d: 80 },
    role: (_, i) => ROLE[letters[i] ?? ''] ?? null,
    label: (pin) => pin.name,
  });
  for (const o of board.objects) g.add(o);
  const pins = def.pins.map((p, i) => ({
    x: p.offset.x * P,
    z: p.offset.z * P,
    role: ROLE[letters[i] ?? ''] ?? null,
  }));
  const kit = new Kit();
  const out: Object3D[] = [];
  const at = board.fitting.at;
  build(style, { cache, def, settings, kit, out, at, pins });
  for (const m of kit.meshes(cache, `householdPower:${def.id}:${style}:${position}`, style))
    g.add(m);
  for (const o of out) g.add(o);
  return g;
};

interface Build {
  readonly cache: GeometryCache;
  readonly def: ComponentDefinition;
  readonly settings: Settings;
  readonly kit: Kit;
  readonly out: Object3D[];
  readonly at: Place;
  readonly pins: readonly { x: number; z: number; role: Role }[];
}

function build(style: string, b: Build): void {
  switch (style) {
    case 'generator':
      return generator(b);
    case 'solar':
      return solar(b);
    case 'inverter':
      return inverter(b);
    case 'backup':
      return backup(b);
    case 'element':
      return element(b);
    case 'thermostat':
      return thermostat(b);
    case 'clock':
      return timeSwitch(b);
    case 'changeover':
      return changeover(b);
    default:
      return;
  }
}

/** A row of vent slots on a vertical face facing +z (or ±x with `side`). */
function ventSlots(
  kit: Kit,
  at: { x: number; y: number; z: number },
  n: number,
  len: number,
  pitch: number,
  side?: 1 | -1,
): void {
  for (let i = 0; i < n; i++) {
    const slot = roundedBox(2.4, len, 0.06, 1.2, 0.01);
    const offsetAlong = (i - (n - 1) / 2) * pitch;
    if (side) {
      slot.rotateY(Math.PI / 2);
      kit.add(cavity(), slot, { x: at.x + side * 0.02, y: at.y, z: at.z + offsetAlong });
    } else kit.add(cavity(), slot, { x: at.x + offsetAlong, y: at.y, z: at.z + 0.02 });
  }
}

/**
 * A 1 kVA suitcase inverter generator (about 400 × 220 × 340 mm): its
 * moulded shell with a carry handle, fuel cap, side vents and recoil start,
 * and the control panel with its 13 A socket, outlet breaker, switches and
 * warning lights, and 12 V DC posts.
 */
function generator(b: Build): void {
  const { kit, out, def } = b;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const W = 400;
  const D = 220;
  const H = 330;
  const shell = gloss(0xd9531e, 0.32);
  const grey = moulded(0x3a3c40, 0.5);
  kit.add(grey, cushion(W + 4, 34, D + 4, 40, 10), { x, y, z });
  kit.add(shell, cushion(W, H - 28, D, 40, 26), { x, y: y + 28, z });
  // The moulding seam round the shell, and the carry handle over a recessed grip.
  kit.add(plastic(0xb34418, 0.5), box(W - 30, 1.2, D + 0.4), { x, y: y + 180, z });
  kit.add(cavity(), roundedBox(150, 0.1, 46, 18, 0.05), { x, y: y + H - 0.05, z });
  kit.add(grey, roundedBox(170, 26, 30, 12, 6), { x, y: y + H - 4, z });
  kit.add(grey, roundedBox(140, 4, 30, 2, 1), { x, y: y + H - 4, z });
  // The fuel cap on top, with its grip ribs and breather knob.
  kit.add(
    moulded(0x1d1e21, 0.45),
    lathe(
      [
        [0, 0],
        [30, 0],
        [30, 8],
        [27, 13],
        [0, 14],
      ],
      72,
    ),
    {
      x: x - 130,
      y: y + H - 4,
      z: z - 20,
    },
  );
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    kit.add(moulded(0x1d1e21, 0.45), roundedBox(3, 9, 6, 1, 0.8), {
      x: x - 130 + Math.cos(a) * 29.5,
      y: y + H - 2,
      z: z - 20 + Math.sin(a) * 29.5,
    });
  }
  kit.add(moulded(0x1d1e21, 0.45), cylinderY(6, 6, 32), { x: x - 130, y: y + H + 9, z: z - 20 });
  // Side vents and the recoil start's T-handle in its pocket.
  for (const side of [-1, 1] as const)
    ventSlots(kit, { x: x + (side * W) / 2, y: y + 70, z }, 14, 120, 11, side);
  kit.add(cavity(), roundedBox(0.1, 50, 90, 10, 0.05), {
    x: x + W / 2 + 0.05,
    y: y + 210,
    z: z + 30,
  });
  const grip = cylinderX(6, 70, 32);
  grip.rotateY(Math.PI / 2);
  kit.add(moulded(0x1d1e21, 0.45), grip, { x: x + W / 2 + 6, y: y + 229, z: z + 30 });
  // The control panel on the front face.
  const face = z + D / 2;
  kit.add(grey, roundedBox(220, 150, 4, 10, 1.2), { x: x + 70, y: y + 60, z: face - 2.4 });
  const panel = new Tilted(kit, { x: x + 70, y: y + 135, z: face + 1.6 });
  // A 13 A socket outlet, rotated so its earth is up.
  frontPlate(panel, { finish: moulded(0x1d1e21, 0.4), h: 5, w: 70, d: 70 }, { x: -50, y: -1 });
  socketApertures(panel, { finish: moulded(0x1d1e21, 0.4) }, { x: -50, y: 3.98, z: 0 });
  // The outlet breaker, the eco throttle rocker, the engine switch and the warning lights.
  kit.add(moulded(0x1d1e21, 0.45), cylinderX(9, 8, 40).rotateY(Math.PI / 2), {
    x: x + 110,
    y: y + 170,
    z: face + 2,
  });
  kit.add(plastic(0xe9e9e4, 0.4), cylinderX(6, 10, 40).rotateY(Math.PI / 2), {
    x: x + 110,
    y: y + 170,
    z: face + 4,
  });
  rocker(panel, { w: 16, d: 24, finish: moulded(0x1d1e21, 0.4) }, { x: 40, y: 0, z: 30 });
  rocker(panel, { w: 16, d: 24, finish: gloss(0xc62a1e, 0.35) }, { x: 70, y: 0, z: 30 });
  const lamps: [number, number][] = [
    [0x2fb34a, 20],
    [0xd0281c, 40],
    [0xe3a51c, 60],
  ];
  for (const [hex, dx] of lamps)
    out.push(
      mesh(
        b.cache.part(`householdPower:${def.id}:lamp:${dx}`, () => {
          const g = cylinderX(3.2, 2.4, 32).rotateY(Math.PI / 2);
          g.translate(x + 70 + dx - 10, y + 108, face + 0.8);
          return g;
        }),
        gloss(hex, 0.12),
        'indicator',
      ),
    );
  // The 12 V DC posts.
  for (const [dx, cap] of [
    [-90, gloss(0xc42b25, 0.35)],
    [-60, moulded(0x1d1e21, 0.4)],
  ] as const)
    bindingPost(new Tilted(kit, { x: x + 70 + dx, y: y + 90, z: face }), { cap }, {});
  const label = decal(
    `householdPower:${def.id}:panel`,
    { w: 210, h: 40 },
    { x: x + 70, y: y + 210, z: face + 0.05 },
    (ctx, w, h) => {
      const s = w / 210;
      shockTriangle(ctx, s * 14, h * 0.5, s * 20);
      text(ctx, '1.0 kVA  INVERTER GENERATOR', s * 112, h * 0.28, s * 11, '#f1f1ec', 800);
      text(ctx, '230 V ~ 50 Hz   12 V ⎓ 8.3 A', s * 112, h * 0.66, s * 9, '#e2e2dc', 600);
      const lot = lotCode(def.id);
      text(ctx, `S/N ${lot.date}${lot.lot}`, s * 186, h * 0.9, s * 6, '#c9c9c3', 500);
    },
    { vertical: true },
  );
  if (label) out.push(label);
  // The output lead from the panel's socket area to the board's terminals.
  flex(
    kit,
    new Vector3(x + 20, y + 40, face + 2),
    new Vector3(0, -0.3, 1),
    b.pins,
    moulded(0x1d1e21, 0.45),
  );
}

/**
 * A 5 W, 12 V solar panel (about 250 × 180 × 17 mm) on its stand: 36
 * monocrystalline cells with their busbars and fingers under glass, in an
 * anodised aluminium frame, tilted to the sky, its junction box and lead.
 */
function solar(b: Build): void {
  const { kit, out, def, cache } = b;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const W = 250;
  const D = 180;
  const tilt = 0.52;
  const panel = new Group();
  panel.position.set(x, y + 70, z + 10);
  panel.rotation.x = tilt;
  const pk = new Kit();
  const alu = brushed(0xcfd3d8, 0.28);
  // The frame: four extruded sections, mitred at the corners, round the laminate.
  for (const [w, d, fx, fz] of [
    [W, 9, 0, -D / 2 + 4.5],
    [W, 9, 0, D / 2 - 4.5],
    [9, D - 18, -W / 2 + 4.5, 0],
    [9, D - 18, W / 2 - 4.5, 0],
  ] as const)
    pk.add(alu, roundedBox(w, 17, d, 0.8, 0.5), { x: fx, y: -17, z: fz });
  pk.add(cavity(), box(W - 1, 0.05, 0.4), { x: 0, y: -0.02, z: -D / 2 + 9 });
  pk.add(plastic(0x111a2e, 0.4), box(W - 16, 3, D - 16), { y: -3.5 });
  // The junction box on the back, and its frame's corner keys.
  pk.add(moulded(0x1d1e21, 0.5), roundedBox(56, 14, 40, 3, 1), { y: -17.5, z: 30 });
  for (const m of pk.meshes(cache, `householdPower:${def.id}:panel`, 'cells')) panel.add(m);
  panel.add(
    mesh(
      cache.part(`householdPower:${def.id}:glass`, () =>
        placed(box(W - 17, 0.5, D - 17), 0, -0.6, 0),
      ),
      translucent(0xe8eef4, 0.12),
      'glass',
    ),
  );
  const cells = decal(
    `householdPower:${def.id}:cells`,
    { w: W - 17, h: D - 17 },
    { x: 0, y: -0.48, z: 0 },
    (ctx, w, h) => {
      // 36 cells, 9 × 4, each with two busbars across and fine fingers along.
      const cols = 9;
      const rows = 4;
      const gap = w * 0.006;
      const cw = (w - gap * (cols + 1)) / cols;
      const ch = (h - gap * (rows + 1)) / rows;
      ctx.fillStyle = '#d9dde3';
      ctx.fillRect(0, 0, w, h);
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const x0 = gap + c * (cw + gap);
          const y0 = gap + r * (ch + gap);
          const k = Math.min(cw, ch) * 0.12;
          const grad = ctx.createLinearGradient(x0, y0, x0 + cw, y0 + ch);
          grad.addColorStop(0, '#18264a');
          grad.addColorStop(1, '#0c1427');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(x0 + k, y0);
          ctx.lineTo(x0 + cw - k, y0);
          ctx.lineTo(x0 + cw, y0 + k);
          ctx.lineTo(x0 + cw, y0 + ch - k);
          ctx.lineTo(x0 + cw - k, y0 + ch);
          ctx.lineTo(x0 + k, y0 + ch);
          ctx.lineTo(x0, y0 + ch - k);
          ctx.lineTo(x0, y0 + k);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(190,200,215,0.22)';
          ctx.lineWidth = Math.max(1, w * 0.0006);
          for (let f = 1; f < 24; f++) {
            const fx = x0 + (cw * f) / 24;
            ctx.beginPath();
            ctx.moveTo(fx, y0 + 1);
            ctx.lineTo(fx, y0 + ch - 1);
            ctx.stroke();
          }
          ctx.fillStyle = '#c9ced5';
          for (const bb of [0.3, 0.7]) ctx.fillRect(x0, y0 + ch * bb - w * 0.0015, cw, w * 0.003);
        }
      // The ribbons joining one row to the next at the panel's ends.
      ctx.fillStyle = '#b9bec6';
      ctx.fillRect(gap * 0.2, gap, gap * 0.6, h - 2 * gap);
      ctx.fillRect(w - gap * 0.8, gap, gap * 0.6, h - 2 * gap);
    },
  );
  if (cells) panel.add(cells);
  out.push(panel);
  // The stand: two folded aluminium legs and a back brace, up to the frame.
  const legs = steel(0xc9cdd2);
  for (const sx of [-1, 1]) {
    kit.add(legs, roundedBox(4, 4, D * 0.92, 1, 0.5), { x: x + sx * 100, y, z: z + 6 });
    const strut = roundedBox(4, 120, 4, 1, 0.5);
    strut.rotateX(-0.6);
    kit.add(legs, strut, { x: x + sx * 100, y: y + 2, z: z - 56 });
    kit.add(legs, roundedBox(4, 40, 4, 1, 0.5), { x: x + sx * 100, y: y + 2, z: z + 66 });
  }
  kit.add(legs, roundedBox(204, 4, 4, 1, 0.5), { x, y: y + 2, z: z - 62 });
  // The panel's lead: from the junction box down to the + and − terminals.
  flex(
    kit,
    new Vector3(x, y + 50, z - 2),
    new Vector3(0, -1, 0.3),
    b.pins,
    moulded(0x1d1e21, 0.45),
  );
  const label = decal(
    `householdPower:${def.id}:label`,
    { w: 60, h: 16 },
    { x, y: y + 2.6, z: z + 92 },
    (ctx, w, h) => {
      text(ctx, '5 W  MONO  PV', w / 2, h * 0.3, h * 0.26, '#2c2c2c', 800);
      text(ctx, 'Vmp 18 V   Imp 0.28 A', w / 2, h * 0.72, h * 0.2, '#3a3a3a', 600);
    },
  );
  if (label) out.push(label);
}

const placed = (geo: BufferGeometry, x: number, y: number, z: number) => {
  geo.translate(x, y, z);
  return geo;
};

/**
 * A 150 W inverter (about 160 × 100 × 56 mm): an extruded aluminium case with
 * fins along it, black end caps, and on its front end the 13 A outlet, its
 * rocker, the power and fault lights, the DC input posts and a fan grille.
 */
function inverter(b: Build): void {
  const { kit, out, def, cache } = b;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const W = 100;
  const L = 150;
  const H = 54;
  const alu = brushed(0xbcc1c7, 0.3);
  kit.add(alu, roundedBox(W - 6, H, L, 6, 1.4), { x, y, z });
  // Fins along the case: across the top and down both sides.
  for (let i = 0; i < 11; i++)
    kit.add(alu, roundedBox(1.6, 5, L - 2, 0.6, 0.4), { x: x - 40 + i * 8, y: y + H - 1, z });
  for (const sx of [-1, 1])
    for (let i = 0; i < 5; i++)
      kit.add(alu, roundedBox(5, 1.6, L - 2, 0.6, 0.4), {
        x: x + sx * (W / 2 - 4),
        y: y + 8 + i * 9,
        z,
      });
  const black = moulded(0x1d1e21, 0.45);
  for (const sz of [-1, 1])
    kit.add(black, cushion(W, H + 6, 10, 6, 2.4), { x, y, z: z + sz * (L / 2 + 3) });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      screw(
        kit,
        { r: 2.2, h: 1, style: 'pan', drive: 'pozi', finish: nickel() },
        offset({ x, y, z }, sx * 42, H - 0.6, sz * (L / 2 + 3)),
      );
  const face = z + L / 2 + 8;
  const panel = new Tilted(kit, { x, y: y + H / 2 + 3, z: face });
  socketApertures(panel, { finish: black }, { x: -20, y: 0, z: 1 });
  rocker(panel, { w: 12, d: 18, finish: gloss(0xc62a1e, 0.35) }, { x: 30, y: 0, z: -10 });
  for (const [dx, cap] of [
    [22, gloss(0xc42b25, 0.35)],
    [40, black],
  ] as const)
    bindingPost(new Tilted(kit, { x: x + dx, y: y + 14, z: face }), { cap, h: 10 }, {});
  for (const [hex, dx] of [
    [0x2fb34a, 24],
    [0xd0281c, 36],
  ] as const)
    out.push(
      mesh(
        cache.part(`householdPower:${def.id}:led:${dx}`, () => {
          const g = cylinderX(1.6, 1.2, 24).rotateY(Math.PI / 2);
          g.translate(x + dx, y + 46, face + 0.4);
          return g;
        }),
        gloss(hex, 0.12),
        'status',
      ),
    );
  // The fan grille on the back end.
  for (const r of [6, 12, 18]) {
    const ring = new TorusGeometry(r, 0.6, 8, 64);
    kit.add(steel(0x8d9298), ring, { x, y: y + H / 2 + 3, z: z - L / 2 - 8.6 });
  }
  const label = decal(
    `householdPower:${def.id}:label`,
    { w: 90, h: 30 },
    { x, y: y + H + 4.2, z: z + 20 },
    (ctx, w, h) => {
      ctx.fillStyle = 'rgba(28,29,33,0.94)';
      ctx.fillRect(0, 0, w, h);
      text(ctx, '150 W  POWER INVERTER', w / 2, h * 0.22, h * 0.15, '#f1f1ec', 800);
      text(ctx, 'DC 12/24 V  →  AC 230 V ~ 50 Hz', w / 2, h * 0.48, h * 0.12, '#dcdcd6', 600);
      text(ctx, 'MODIFIED SINE WAVE', w / 2, h * 0.68, h * 0.1, '#c9c9c3', 600);
      const lot = lotCode(def.id);
      text(ctx, `${lot.date}${lot.lot}`, w / 2, h * 0.86, h * 0.09, '#a9a9a3', 500);
    },
  );
  if (label) out.push(label);
}

/**
 * A 600 VA tower UPS (about 100 × 140 × 280 mm): its case with side vents,
 * the front bezel with its power button, the mains and battery lights (the
 * green one glows while it charges) and its rating label.
 */
function backup(b: Build): void {
  const { kit, out, def, cache } = b;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const W = 100;
  const H = 140;
  const L = 280;
  const body = gloss(0x24272c, 0.42);
  kit.add(body, cushion(W, H, L, 8, 4), { x, y, z });
  for (const sx of [-1, 1] as const)
    ventSlots(kit, { x: x + (sx * W) / 2, y: y + 30, z: z - 60 }, 18, 50, 7, sx);
  kit.add(moulded(0x17181b, 0.4), cushion(W - 2, H - 4, 14, 8, 4), {
    x,
    y: y + 2,
    z: z + L / 2 - 4,
  });
  const face = z + L / 2 + 3;
  for (let i = 0; i < 10; i++)
    kit.add(cavity(), roundedBox(60, 2, 0.06, 1, 0.01), { x, y: y + 14 + i * 5, z: face + 0.02 });
  kit.add(
    plastic(0xd9d9d4, 0.4),
    lathe(
      [
        [0, 0],
        [9, 0],
        [9, 2.4],
        [7, 3.4],
        [0, 3.6],
      ],
      48,
    ).rotateX(Math.PI / 2),
    {
      x,
      y: y + 104,
      z: face,
    },
  );
  kit.add(cavity(), new TorusGeometry(9.6, 0.5, 8, 48), { x, y: y + 104, z: face + 0.3 });
  out.push(
    mesh(
      cache.part('household:backup:lamp', () => {
        const g = cylinderX(2, 2, 24).rotateY(Math.PI / 2);
        g.translate(x - 22, y + 104, face + 0.6);
        return g;
      }),
      lightMaterial(0x2b5a2b, 0x40ff60),
      'light:charger',
    ),
    mesh(
      cache.part(`householdPower:${def.id}:amber`, () => {
        const g = cylinderX(2, 2, 24).rotateY(Math.PI / 2);
        g.translate(x + 22, y + 104, face + 0.6);
        return g;
      }),
      gloss(0xe3a51c, 0.15),
      'indicator',
    ),
  );
  const label = decal(
    `householdPower:${def.id}:label`,
    { w: 80, h: 30 },
    { x, y: y + 122, z: face + 0.05 },
    (ctx, w, h) => {
      text(ctx, 'UPS 600 VA', w / 2, h * 0.3, h * 0.3, '#eef0f2', 800);
      text(ctx, 'LINE-INTERACTIVE', w / 2, h * 0.66, h * 0.16, '#c7cbd0', 600);
    },
    { vertical: true },
  );
  if (label) out.push(label);
  const rating = decal(
    `householdPower:${def.id}:rating`,
    { w: 70, h: 100 },
    { x: x + W / 2 + 0.05, y: y + 80, z: z + 60 },
    (ctx, w, h) => {
      ctx.fillStyle = 'rgba(232,232,228,0.95)';
      ctx.fillRect(0, 0, w, h);
      text(ctx, 'INPUT 230 V ~ 50 Hz 3 A', w / 2, h * 0.15, h * 0.06, '#222', 700);
      text(ctx, 'OUTPUT 600 VA / 360 W', w / 2, h * 0.27, h * 0.06, '#222', 700);
      text(ctx, 'BATTERY 12 V 7 Ah', w / 2, h * 0.39, h * 0.06, '#222', 700);
      shockTriangle(ctx, w / 2, h * 0.6, h * 0.18);
      const lot = lotCode(def.id);
      text(ctx, `S/N ${lot.date}${lot.lot}7731`, w / 2, h * 0.85, h * 0.05, '#333', 600);
    },
    { vertical: true, turn: Math.PI / 2 },
  );
  if (rating) out.push(rating);
  flex(kit, new Vector3(x, y + 20, face), new Vector3(0, -0.4, 1), b.pins, moulded(0x1d1e21, 0.45));
}

/**
 * An open-coil heating element: a helix of resistance wire strung back and
 * forth between steatite insulators on a steel plate, ending at screw lugs;
 * the coil glows as it heats.
 */
function element(b: Build): void {
  const { kit, out, def, cache } = b;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  kit.add(steel(0xb9bdc2), roundedBox(124, 1.5, 68, 4, 0.4), { x, y, z });
  const ins = ceramic(0xefe9da);
  const runs = [-18, 0, 18];
  const coilY = y + 12;
  for (const rz of runs)
    for (const sx of [-1, 1]) {
      kit.add(
        ins,
        lathe(
          [
            [0, 0],
            [4.6, 0],
            [4.6, 2],
            [3.2, 3],
            [3.2, 9],
            [4.6, 10],
            [4.6, 13],
            [0, 13],
          ],
          40,
        ),
        {
          x: x + sx * 52,
          y: y + 1.5,
          z: z + rz,
        },
      );
    }
  // The helix: 3 mm across, 1.2 mm pitch, along three runs joined at the ends.
  const pts: Vector3[] = [];
  const path: [number, number][] = [
    [-50, -18],
    [50, -18],
    [50, 0],
    [-50, 0],
    [-50, 18],
    [50, 18],
  ];
  const along: Vector3[] = [];
  for (let i = 1; i < path.length; i++) {
    const [x0, z0] = path[i - 1]!;
    const [x1, z1] = path[i]!;
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.round(len / 0.15);
    for (let k = 0; k < n; k++) {
      const t = k / n;
      along.push(new Vector3(x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t));
    }
  }
  const pitch = 1.2;
  let dist = 0;
  for (let i = 0; i < along.length; i++) {
    if (i > 0) dist += along[i]!.distanceTo(along[i - 1]!);
    const a = (dist / pitch) * Math.PI * 2;
    const p = along[i]!;
    const nxt = along[Math.min(along.length - 1, i + 1)]!;
    const prv = along[Math.max(0, i - 1)]!;
    const dx = nxt.x - prv.x;
    const dz = nxt.z - prv.z;
    const l = Math.hypot(dx, dz) || 1;
    // The helix's offset, perpendicular to the run: across it in plan and up.
    const nx = -dz / l;
    const nz = dx / l;
    pts.push(
      new Vector3(
        x + p.x + nx * Math.cos(a) * 1.5,
        coilY + Math.sin(a) * 1.5,
        z + p.z + nz * Math.cos(a) * 1.5,
      ),
    );
  }
  out.push(
    mesh(
      cache.part(
        `householdPower:${def.id}:coil`,
        () => new TubeGeometry(new CatmullRomCurve3(pts), Math.min(6000, pts.length), 0.32, 6),
      ),
      lightMaterial(0x7a7d82, 0xff3a10),
      'light:element',
    ),
  );
  // The screw lugs at the coil's ends, and the cold tails to the board's terminals.
  for (const [lx, lz] of [
    [-58, -18],
    [58, 18],
  ] as const) {
    kit.add(nickel(), roundedBox(8, 0.8, 10, 1.5, 0.2), { x: x + lx, y: y + 1.5, z: z + lz });
    screw(
      kit,
      { r: 2.6, h: 1.2, style: 'pan', drive: 'pozi', finish: nickel() },
      { x: x + lx, y: y + 2.3, z: z + lz },
    );
  }
  flex(
    kit,
    new Vector3(x + 58, y + 4, z + 26),
    new Vector3(0, 0, 1),
    b.pins,
    plastic(0xefeee9, 0.45),
  );
}

/**
 * A mechanical room thermostat (86 × 86 × 32 mm): a white case with its
 * side vents, a 50 mm dial with fine grip ribs, the 5–30 °C scale round it
 * and the set-point index.
 */
function thermostat(b: Build): void {
  const { kit, out, def, cache } = b;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const white = gloss(0xf3f2ee, 0.3);
  kit.add(white, cushion(86, 28, 86, 8, 6), { x, y, z });
  for (const sz of [-1, 1])
    for (let i = 0; i < 9; i++)
      kit.add(cavity(), roundedBox(1.6, 0.06, 12, 0.8, 0.01), {
        x: x - 32 + i * 8,
        y: y + 27.98,
        z: z + sz * 36,
      });
  out.push(
    mesh(
      cache.part(`householdPower:${def.id}:dial`, () => {
        const geos: BufferGeometry[] = [
          lathe(
            [
              [0, 0],
              [24, 0],
              [24.4, 0.8],
              [24.4, 6.5],
              [23.4, 8],
              [0, 8.4],
            ],
            80,
          ),
        ];
        for (let i = 0; i < 60; i++) {
          const a = (i / 60) * Math.PI * 2;
          const rib = roundedBox(0.9, 5.2, 0.9, 0.35, 0.3);
          rib.rotateY(-a);
          rib.translate(Math.cos(a) * 24.4, 1, Math.sin(a) * 24.4);
          geos.push(rib);
        }
        return placed(mergeGeometries(geos), x, y + 28, z);
      }),
      white,
      'dial',
    ),
    mesh(
      cache.part(`householdPower:${def.id}:pointer`, () =>
        placed(roundedBox(1.4, 0.3, 10, 0.6, 0.1), x, y + 36.3, z - 16),
      ),
      gloss(0xc23b22, 0.35),
      'dial',
    ),
  );
  const scale = decal(
    `householdPower:${def.id}:scale`,
    { w: 84, h: 84 },
    { x, y: y + 28.015, z },
    (ctx, w) => {
      const c = w / 2;
      const s = w / 84;
      for (let t = 5; t <= 30; t++) {
        const a = Math.PI * (0.75 + ((t - 5) / 25) * 1.5);
        const r0 = s * (t % 5 ? 28 : 27);
        ctx.strokeStyle = '#555';
        ctx.lineWidth = s * (t % 5 ? 0.35 : 0.6);
        ctx.beginPath();
        ctx.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0);
        ctx.lineTo(c + Math.cos(a) * s * 30, c + Math.sin(a) * s * 30);
        ctx.stroke();
        if (t % 5 === 0)
          text(
            ctx,
            String(t),
            c + Math.cos(a) * s * 34,
            c + Math.sin(a) * s * 34,
            s * 4.2,
            '#333',
            700,
          );
      }
      text(ctx, '°C', c, c + s * 34, s * 4.2, '#333', 700);
    },
  );
  if (scale) out.push(scale);
}

/**
 * A DIN-rail segment time switch (3 modules, 52.5 mm): a 24-hour dial ringed
 * with 96 captive quarter-hour segments, some pushed out to switch on, its
 * clock face and the I / auto / 0 override.
 */
function timeSwitch(b: Build): void {
  const { kit, out, def } = b;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const white = plastic(0xf0efea, 0.42);
  dinRail(kit, 66, { x, y, z });
  const top = y + 7.5;
  dinDevice(kit, { modules: 3, finish: white, noToggle: true }, { x, y: top, z });
  const front = top + 66;
  kit.add(
    white,
    lathe(
      [
        [0, 0],
        [21, 0],
        [21, 3],
        [0, 3],
      ],
      80,
    ),
    { x, y: front, z: z - 4 },
  );
  const on = new Set([28, 29, 30, 31, 32, 33, 68, 69, 70, 71, 72, 73, 74, 75, 76]);
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2 - Math.PI / 2;
    const seg = roundedBox(1.1, on.has(i) ? 3.8 : 2.6, 2.6, 0.3, 0.2);
    seg.rotateY(-a);
    kit.add(on.has(i) ? gloss(0x2c6bd1, 0.35) : plastic(0xdfe3e8, 0.4), seg, {
      x: x + Math.cos(a) * 19.6,
      y: front + 2,
      z: z - 4 + Math.sin(a) * 19.6,
    });
  }
  kit.add(gloss(0x1b1b1b, 0.3), mergeGeometries([box(0.9, 0.5, 13), cylinderY(1.4, 0.8, 24)]), {
    x,
    y: front + 5,
    z: z - 4,
  });
  kit.add(cavity(), roundedBox(12, 0.05, 4, 1, 0.01), { x, y: front - 0.02, z: z + 19 });
  kit.add(moulded(0x1d1e21, 0.4), roundedBox(3.6, 2, 3.4, 0.6, 0.4), {
    x: x - 3,
    y: front - 0.6,
    z: z + 19,
  });
  const face = decal(
    `householdPower:${def.id}:face`,
    { w: 34, h: 34 },
    { x, y: front + 3.02, z: z - 4 },
    (ctx, w) => {
      const c = w / 2;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
        const r0 = c * (i % 6 ? 0.84 : 0.76);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = c * (i % 6 ? 0.02 : 0.04);
        ctx.beginPath();
        ctx.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0);
        ctx.lineTo(c + Math.cos(a) * c * 0.94, c + Math.sin(a) * c * 0.94);
        ctx.stroke();
      }
      for (const [n, a] of [
        ['0', -90],
        ['6', 0],
        ['12', 90],
        ['18', 180],
      ] as const) {
        const r = (a * Math.PI) / 180;
        text(ctx, n, c + Math.cos(r) * c * 0.58, c + Math.sin(r) * c * 0.58, c * 0.16, '#222', 700);
      }
    },
  );
  if (face) out.push(face);
  const legend = decal(
    `householdPower:${def.id}:legend`,
    { w: 40, h: 8 },
    { x, y: front + 0.01, z: z + 16 },
    (ctx, w, h) => {
      text(ctx, 'I    ⏲    0', w / 2, h * 0.75, h * 0.32, '#333', 800);
      text(ctx, '230 V ~  16(4) A', w / 2, h * 0.22, h * 0.24, '#444', 600);
    },
  );
  if (legend) out.push(legend);
}

/**
 * A four-pole changeover switch (4 modules, 70 mm) on its rail: the rotary
 * handle pointing at I (mains), 0 (off) or II (generator) for its Setting.
 */
function changeover(b: Build): void {
  const { kit, out, def, settings } = b;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const white = plastic(0xf0efea, 0.42);
  dinRail(kit, 84, { x, y, z });
  const top = y + 7.5;
  dinDevice(kit, { modules: 4, finish: white, noToggle: true }, { x, y: top, z });
  const front = top + 66;
  const position = String(settings.position ?? 'mains');
  const angle = position === 'generator' ? -Math.PI / 4 : position === 'off' ? 0 : Math.PI / 4;
  kit.add(
    moulded(0x1d1e21, 0.4),
    lathe(
      [
        [0, 0],
        [13, 0],
        [13, 2],
        [11, 3],
        [0, 3],
      ],
      64,
    ),
    { x, y: front, z: z - 2 },
  );
  const handle = roundedBox(8, 9, 30, 3, 2.5);
  handle.rotateY(angle);
  kit.add(gloss(0xc62a1e, 0.35), handle, { x, y: front + 2.8, z: z - 2 });
  const lot = lotCode(def.id);
  const legend = decal(
    `householdPower:${def.id}:legend`,
    { w: 64, h: 40 },
    { x, y: front + 0.01, z: z - 2 },
    (ctx, w, h) => {
      const s = w / 64;
      for (const [t, a] of [
        ['I', -135],
        ['0', -90],
        ['II', -45],
      ] as const) {
        const r = (a * Math.PI) / 180;
        text(
          ctx,
          t,
          w / 2 + Math.cos(r) * s * 18,
          h / 2 + Math.sin(r) * s * 17,
          s * 4.6,
          '#222',
          800,
        );
      }
      text(ctx, '63 A  4P   230/400 V ~', w / 2, h * 0.86, s * 3, '#333', 600);
      text(ctx, lot.date, w * 0.88, h * 0.95, s * 2.2, '#555', 500);
    },
  );
  if (legend) out.push(legend);
}

export const HOUSEHOLD_POWER_BUILDERS: Readonly<Record<string, Builder>> = {
  householdPower: householdPowerBuilder,
};
