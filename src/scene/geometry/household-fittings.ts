import {
  CatmullRomCurve3,
  LatheGeometry,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three/webgpu';
import {
  brushed,
  cavity,
  lightMaterial,
  metal,
  moulded,
  nickel,
  plastic,
  translucent,
} from '../materials';
import { box, cylinderY, mesh } from './helpers';
import {
  accessory,
  brass,
  bulbProfile,
  decal,
  gloss,
  lathe,
  part,
  placed,
  plateOnBox,
  text,
  type Build,
  type Done,
} from './household';
import {
  Kit,
  UK_FITTING,
  dinDevice,
  dinRail,
  lotCode,
  mergeGeometries,
  offset,
  rocker,
  roundedBox,
  screw,
  socketApertures,
} from './parts';

/**
 * The trainer-board fittings of #291 (household.ts's `fitting` calls these
 * with the board's `Build`), each the real UK accessory at its real size: a
 * mains smoke alarm, a switched fused connection unit, a 13 A socket with
 * USB-A and USB-C ports, a loop-in ceiling rose under its cover, a DIN-rail
 * contactor, an immersion heater with its boss and rod thermostat, and a
 * dual-voltage shaver socket; and the lamp holder's four bulbs.
 *
 * Nothing here runs at module load: household.ts imports this file and this
 * file imports its helpers back.
 */

/** A glowing lens, a dome `r` across and `h` tall at (x, y, z), named `light:<primitive>`. */
function lens(
  b: Build,
  key: string,
  primitive: string,
  at: { x: number; y: number; z: number },
  r: number,
  h: number,
  hex: number,
  glow: number,
): Object3D {
  return mesh(
    part(b.cache, `${b.def.id}:${key}`, () => {
      const dome = new SphereGeometry(r, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2);
      dome.scale(1, h / r, 1);
      dome.translate(at.x, at.y, at.z);
      return dome;
    }),
    lightMaterial(hex, glow, { translucent: true }),
    `light:${primitive}`,
  );
}

/** Text round an arc on a canvas: centred on (cx, cy), `r` out, centred at the top. */
function arcText(
  ctx: CanvasRenderingContext2D,
  words: string,
  cx: number,
  cy: number,
  r: number,
  px: number,
  sweep: number,
  fill: string,
  weight = 700,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  [...words].forEach((ch, i) => {
    ctx.save();
    ctx.rotate(-sweep / 2 + (i * sweep) / Math.max(1, words.length - 1));
    text(ctx, ch, 0, -r, px, fill, weight);
    ctx.restore();
  });
  ctx.restore();
}

// ---------------------------------------------------------------------------
// The lamp holder's bulbs (#291)
// ---------------------------------------------------------------------------

/**
 * The lamp the lamp holder's `bulb` Setting names, its B22 cap in the
 * holder's mouth (the cap's shoulder `capTop` mm above the board), each at the
 * real size of a 60 W-equivalent lamp: a clear A60 filament lamp, an A60
 * eco-halogen (a quartz capsule inside the pear), a 4-turn spiral CFL on its
 * ballast housing, and an A60 LED (an opal dome on its white heat-sink neck).
 * What glows is always `light:filament`, the light the lamp holder declares.
 */
export function lampBulb(b: Build, kit: Kit, capTop: number): Object3D[] {
  const { cache, def, settings } = b;
  const id = def.id;
  const bulb = String(settings.bulb ?? 'incandescent');
  const x = b.at.x ?? 0;
  const z = b.at.z ?? 0;
  const lampY = (b.at.y ?? 0) + capTop;
  const clear = bulb === 'incandescent' || bulb === 'halogen';
  // The B22 cap: a 22 mm shell (brass on a filament lamp, nickel on the others) and its crimped shoulder.
  kit.add(
    clear ? metal(0xcfb06a, 0.25) : nickel(),
    lathe(
      [
        [0, 0],
        [11, 0],
        [11, 15.5],
        [12.2, 17],
        [12.2, 18],
        [0, 18],
      ],
      48,
    ),
    offset(b.at, 0, capTop - 18, 0),
  );

  if (bulb === 'cfl') {
    // The ballast housing: white PBT, flaring from the cap to 44 mm across.
    const housing = new Kit();
    housing.add(
      gloss(0xf3f1ec, 0.35),
      lathe(
        [
          [0, -1],
          [11.6, -1],
          [13, 1],
          [18.5, 8],
          [21.5, 14],
          [22, 20],
          [22, 30],
          [21.4, 32],
          [19.5, 33],
          [0, 33],
        ],
        72,
      ),
      { x, y: lampY, z },
    );
    // A spiral of 9 mm phosphor-coated tube, 4 turns 34 mm across, coming back down its middle.
    const base = lampY + 33;
    const R = 13;
    const turns = 4;
    const rise = 56;
    const pts: Vector3[] = [new Vector3(x + R, base - 2, z)];
    for (let i = 0; i <= turns * 24; i++) {
      const t = i / (turns * 24);
      const a = t * turns * Math.PI * 2;
      pts.push(new Vector3(x + Math.cos(a) * R, base + 4 + t * rise, z + Math.sin(a) * R));
    }
    const topY = base + 4 + rise;
    pts.push(
      new Vector3(x + R * 0.75, topY + 4, z + 1.5),
      new Vector3(x + R * 0.2, topY + 4.5, z),
      new Vector3(x, topY - 2, z),
      new Vector3(x, base + rise * 0.5, z),
      new Vector3(x, base - 2, z),
    );
    const tube = new TubeGeometry(new CatmullRomCurve3(pts), 420, 4.5, 14, false);
    return [
      ...housing.meshes(cache, `household:${id}:cfl-housing`, 'ballast'),
      mesh(
        part(cache, `${id}:bulb:cfl`, () => tube),
        lightMaterial(0xf4f2ee, 0xfff1d6),
        'light:filament',
      ),
    ];
  }

  if (bulb === 'led') {
    // The heat-sink neck: white polycarbonate over aluminium, flaring to 52 mm, a bright trim at the dome.
    const neck = new Kit();
    neck.add(
      gloss(0xf2f2ef, 0.4),
      lathe(
        [
          [0, -1],
          [11.6, -1],
          [12.6, 1],
          [15.5, 9],
          [20, 18],
          [24.5, 26],
          [26, 30],
          [0, 30],
        ],
        72,
      ),
      { x, y: lampY, z },
    );
    const trim = new TorusGeometry(25.9, 0.7, 10, 96);
    trim.rotateX(Math.PI / 2);
    neck.add(metal(0xc9ccd0, 0.25), trim, { x, y: lampY + 30, z });
    // The opal dome: part of a 60 mm sphere.
    const cy = lampY + 45;
    const dome: [number, number][] = [];
    for (let i = 0; i <= 24; i++) {
      const a = -Math.PI / 6 + (i / 24) * (Math.PI / 2 + Math.PI / 6);
      dome.push([30 * Math.cos(a), 30 * Math.sin(a)]);
    }
    return [
      ...neck.meshes(cache, `household:${id}:led-neck`, 'heat-sink'),
      mesh(
        part(cache, `${id}:bulb:led`, () => placed(lathe(dome, 72), x, cy, z)),
        lightMaterial(0xf6f5f1, 0xfff4e0),
        'light:filament',
      ),
    ];
  }

  // A clear A60 pear: a coiled filament on its supports, or a halogen capsule on its leads.
  const inner: BufferGeometry[] = [];
  const stem = cylinderY(2.6, 14, 24, 1.4);
  stem.translate(x, lampY, z);
  inner.push(stem);
  const out: Object3D[] = [];
  if (bulb === 'halogen') {
    // The quartz capsule (10 mm across, 26 mm long) on two leads, its coil inside.
    for (const fx of [-1.6, 1.6]) {
      const lead = cylinderY(0.35, 18, 8);
      lead.translate(x + fx, lampY + 13, z);
      inner.push(lead);
    }
    const coil: Vector3[] = [];
    for (let i = 0; i <= 60; i++) {
      const a = i * 0.9;
      coil.push(new Vector3(x + Math.cos(a) * 0.9, lampY + 39 + i * 0.16, z + Math.sin(a) * 0.9));
    }
    inner.push(new TubeGeometry(new CatmullRomCurve3(coil), 240, 0.22, 6, false));
    for (const [fx, top] of [
      [-1.6, 39],
      [1.6, 48.6],
    ] as const) {
      const wire = cylinderY(0.25, top - 31, 6);
      wire.translate(x + fx * 0.6, lampY + 31, z);
      inner.push(wire);
    }
    out.push(
      mesh(
        part(cache, `${id}:capsule`, () =>
          placed(
            lathe(
              [
                [0, 0],
                [3.4, 0],
                [4.6, 1.2],
                [5, 4],
                [5, 21],
                [4.2, 24],
                [2, 25.6],
                [0, 26],
              ],
              40,
            ),
            x,
            lampY + 30,
            z,
          ),
        ),
        translucent(0xf6f4ec, 0.35),
        'capsule',
      ),
    );
  } else {
    inner.push(
      new TubeGeometry(
        new CatmullRomCurve3(
          [-6, -3.6, -1.2, 1.2, 3.6, 6].map(
            (fx, i) => new Vector3(x + fx, lampY + 28 + (i % 2 ? 1 : -0.4), z),
          ),
        ),
        48,
        0.35,
        8,
      ),
    );
    for (const fx of [-6, 6]) {
      const s = cylinderY(0.25, 24, 8);
      s.translate(x + fx, lampY + 4, z);
      inner.push(s);
    }
  }
  const glass = lightMaterial(0xf8f2e2, bulb === 'halogen' ? 0xffe6a8 : 0xffd27a, {
    translucent: true,
  });
  // Clear glass: what is inside it shows.
  glass.opacity = 0.5;
  out.push(
    mesh(
      part(cache, `${id}:filament:${bulb}`, () => mergeGeometries(inner)),
      metal(0x8a7a60, 0.4),
      'filament',
    ),
    mesh(
      part(cache, `${id}:bulb:${bulb}`, () =>
        placed(new LatheGeometry(bulbProfile(30, 12), 64), x, lampY, z),
      ),
      glass,
      'light:filament',
    ),
  );
  return out;
}

// ---------------------------------------------------------------------------
// Smoke alarm
// ---------------------------------------------------------------------------

/**
 * A mains smoke alarm as it hangs from a ceiling, drawn face up: its 120 mm
 * mounting base, the 117 mm head with its domed shoulder, the smoke
 * chamber's slotted cover, the test button, the sounder's holes and its green
 * (mains) and red (alarm) lights.
 */
export function smokeAlarmFitting(b: Build, kit: Kit, out: Object3D[], done: Done): Object3D[] {
  const { def } = b;
  const id = def.id;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const white = gloss(0xf4f3ef, 0.32);
  kit.add(
    gloss(0xe9e7e1, 0.4),
    lathe(
      [
        [0, 0],
        [60, 0],
        [60, 7.6],
        [59.2, 9],
        [0, 9],
      ],
      128,
    ),
    b.at,
  );
  // The head: a skirt, then a domed shoulder up to the chamber.
  const head = 9;
  kit.add(
    white,
    lathe(
      [
        [0, 0],
        [58, 0],
        [58.5, 0.8],
        [58.5, 11],
        [57.8, 14],
        [55, 18],
        [49, 22],
        [44, 24.8],
        [41, 25.4],
        [0, 25.4],
      ],
      128,
    ),
    offset(b.at, 0, head, 0),
  );
  // The smoke chamber's cover: a drum 68 mm across with its vent slots, and a flat cap.
  const shoulder = head + 25.4;
  kit.add(white, cylinderY(34, 10.2, 96), offset(b.at, 0, shoulder - 0.2, 0));
  const ventR = 34.02;
  for (let i = 0; i < 24; i++) {
    const a = ((i + 0.5) / 24) * Math.PI * 2;
    const slot = roundedBox(4.6, 6.8, 0.3, 0.6, 0.05);
    slot.rotateY(-a + Math.PI / 2);
    kit.add(cavity(), slot, {
      x: x + Math.cos(a) * ventR,
      y: y + shoulder + 1.6,
      z: z + Math.sin(a) * ventR,
    });
  }
  const capY = shoulder + 10;
  kit.add(
    white,
    lathe(
      [
        [0, 0],
        [34.6, 0],
        [34.6, 1.4],
        [33.4, 2.8],
        [0, 2.8],
      ],
      96,
    ),
    offset(b.at, 0, capY, 0),
  );
  // The test button in its recess.
  const capTop = capY + 2.8;
  kit.add(cavity(), cylinderY(15.8, 0.05, 72), offset(b.at, 0, capTop + 0.005, 0));
  kit.add(
    gloss(0xeeece6, 0.26),
    lathe(
      [
        [0, 0],
        [15, 0],
        [15, 2],
        [14.2, 3],
        [8, 3.6],
        [0, 3.7],
      ],
      72,
    ),
    offset(b.at, 0, capTop - 0.4, 0),
  );
  // The sounder's holes round the back of the shoulder, the lights' bezels at the front.
  for (let i = 0; i < 15; i++) {
    const a = Math.PI + ((i - 7) / 15) * Math.PI * 0.9;
    kit.add(cavity(), cylinderY(0.9, 0.05, 16), {
      x: x + Math.sin(a) * 38.5,
      y: y + shoulder + 0.01,
      z: z + Math.cos(a) * 38.5,
    });
  }
  const lights = [
    { name: 'supply', a: -0.2, hex: 0x3d8f45, glow: 0x4dff6a },
    { name: 'ledResistor', a: 0.2, hex: 0xa82a22, glow: 0xff3020 },
  ];
  for (const l of lights) {
    const lx = x + Math.sin(l.a) * 38.5;
    const lz = z + Math.cos(l.a) * 38.5;
    kit.add(gloss(0xdcdad3, 0.3), cylinderY(2.6, 0.3, 32), { x: lx, y: y + shoulder - 0.1, z: lz });
    out.push(
      lens(
        b,
        `lens:${l.name}`,
        l.name,
        { x: lx, y: y + shoulder + 0.2, z: lz },
        2,
        1.2,
        l.hex,
        l.glow,
      ),
    );
  }
  const lot = lotCode(id);
  const legend = decal(
    `${id}:cap`,
    { w: 68, h: 68 },
    { x, y: y + capTop + 0.012, z },
    (ctx, w, h) => {
      const s = w / 68;
      arcText(ctx, 'SMOKE  ALARM', w / 2, h / 2, s * 24.5, s * 3.4, Math.PI * 0.62, '#a3a098', 800);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(Math.PI);
      arcText(
        ctx,
        '230 V ~  ·  9 V BACKUP',
        0,
        0,
        s * 24.5,
        s * 2.4,
        Math.PI * 0.7,
        '#aaa79f',
        700,
      );
      ctx.restore();
      text(ctx, `${lot.date} ${lot.lot}`, w / 2 + s * 21, h / 2 + s * 1, s * 1.8, '#b5b2aa', 600);
    },
  );
  const button = decal(
    `${id}:test`,
    { w: 16, h: 8 },
    { x, y: y + capTop + 3.32, z },
    (ctx, w, h) => {
      text(ctx, 'PUSH', w / 2, h * 0.3, h * 0.3, '#9b988f', 800);
      text(ctx, 'TO TEST', w / 2, h * 0.7, h * 0.3, '#9b988f', 800);
    },
  );
  for (const d of [legend, button]) if (d) out.push(d);
  return done('alarm');
}

// ---------------------------------------------------------------------------
// Fused connection unit
// ---------------------------------------------------------------------------

/**
 * A BS 1363-4 switched fused connection unit (a fused spur) on its pattress:
 * the double-pole rocker with its red flash above, the fuse carrier below
 * with its prise slot and the fuse's rating, and the red neon beside it.
 */
export function fusedSpurFitting(b: Build, kit: Kit, out: Object3D[], done: Done): Object3D[] {
  const { cache, def, settings } = b;
  const id = def.id;
  const x = b.at.x ?? 0;
  const z = b.at.z ?? 0;
  const top = plateOnBox(kit, b.at);
  const red = gloss(0xc62a1e, 0.3);
  rocker(kit, { w: 24, d: 30, finish: accessory(), mark: red }, { x, y: top, z: z - 12 });
  // The fuse carrier: a moulded drawer in its recess, the finger slot at its end.
  const carrier = new Kit();
  const cx = x - 9;
  const cz = z + 22;
  carrier.add(cavity(), roundedBox(34, 0.05, 14, 2.2, 0.01), { x: cx, y: top - 0.01, z: cz });
  carrier.add(gloss(0xeeece6, 0.3), roundedBox(32.4, 1.7, 12.4, 1.8, 0.6), {
    x: cx,
    y: top - 0.9,
    z: cz,
  });
  carrier.add(cavity(), roundedBox(1.6, 0.05, 6.5, 0.7, 0.01), {
    x: cx + 13.2,
    y: top + 0.81,
    z: cz,
  });
  // The neon's window beside it.
  kit.add(cavity(), roundedBox(9.4, 0.05, 6.4, 1.4, 0.01), { x: x + 24, y: top - 0.01, z: cz });
  out.push(
    ...carrier.meshes(cache, `household:${id}:carrier`, 'fuse-carrier'),
    mesh(
      part(cache, `${id}:neon`, () =>
        placed(roundedBox(8.6, 1, 5.6, 1.2, 0.45), x + 24, top - 0.4, cz),
      ),
      lightMaterial(0xb5402a, 0xff5a1e, { translucent: true }),
      'light:neon',
    ),
  );
  const amps = Number(settings.fuse ?? 13);
  const fuse = decal(
    `${id}:fuse:${amps}`,
    { w: 24, h: 8 },
    { x: cx - 2, y: top + 0.82, z: cz },
    (ctx, w, h) => {
      text(ctx, 'FUSE', w * 0.36, h / 2, h * 0.52, '#9b988f', 800);
      text(ctx, `${amps}A`, w * 0.8, h / 2, h * 0.52, '#b3261e', 800);
    },
  );
  const legend = decal(
    `${id}:legend`,
    { w: 70, h: 6 },
    { x, y: top + 0.01, z: z + 34.5 },
    (ctx, w, h) => {
      text(ctx, 'FUSED SPUR  13 A  250 V ~', w * 0.36, h / 2, h * 0.5, '#aaa79f', 700);
      text(ctx, 'NEON', w * 0.84, h / 2, h * 0.5, '#aaa79f', 700);
    },
  );
  for (const d of [fuse, legend]) if (d) out.push(d);
  return done('spur', String(amps));
}

// ---------------------------------------------------------------------------
// Socket with USB ports
// ---------------------------------------------------------------------------

/** A USB-A receptacle seen face on, set in a plate at `top`: its steel shell, the mouth and the tongue. */
function usbAFace(kit: Kit, x: number, top: number, z: number, tongue: Material): void {
  kit.add(nickel(), roundedBox(13.6, 0.3, 6.2, 0.5, 0.08), { x, y: top, z });
  kit.add(cavity(), roundedBox(12.5, 0.05, 5.1, 0.3, 0.01), { x, y: top + 0.3, z });
  kit.add(tongue, box(11.2, 0.06, 1.84), { x, y: top + 0.34, z: z - 1.1 });
}

/** A USB-C receptacle seen face on: its 8.9 × 3.2 mm racetrack shell, the mouth and the tongue. */
function usbCFace(kit: Kit, x: number, top: number, z: number, tongue: Material): void {
  kit.add(nickel(), roundedBox(9.6, 0.3, 3.9, 1.95, 0.08), { x, y: top, z });
  kit.add(cavity(), roundedBox(8.6, 0.05, 2.9, 1.45, 0.01), { x, y: top + 0.3, z });
  kit.add(tongue, roundedBox(6.6, 0.06, 0.7, 0.3, 0.02), { x, y: top + 0.34, z });
}

/**
 * A BS 1363 switched single socket with USB charging ports: the apertures to
 * the left, the rocker at the top right, and a USB-A and a USB-C port under it.
 */
export function usbSocketFitting(b: Build, kit: Kit, out: Object3D[], done: Done): Object3D[] {
  const { def } = b;
  const id = def.id;
  const x = b.at.x ?? 0;
  const z = b.at.z ?? 0;
  const top = plateOnBox(kit, b.at);
  socketApertures(kit, { finish: accessory() }, { x: x - 9, y: top - 0.02, z: z + 3 });
  rocker(
    kit,
    { w: 13, d: 19, finish: accessory(), mark: gloss(0xc62a1e, 0.3) },
    { x: x + 25, y: top, z: z - 18 },
  );
  const tongue = moulded(0x1d1e21, 0.45);
  // Each port in a shallow moulded bezel.
  for (const [pz, w, d] of [
    [z + 11, 17, 9.4],
    [z + 23, 13, 7],
  ] as const)
    kit.add(accessory(), roundedBox(w, 0.5, d, 2, 0.3), { x: x + 25, y: top - 0.3, z: pz });
  usbAFace(kit, x + 25, top + 0.2, z + 11, tongue);
  usbCFace(kit, x + 25, top + 0.2, z + 23, tongue);
  const legend = decal(
    `${id}:legend`,
    { w: 72, h: 6 },
    { x: x + 2, y: top + 0.01, z: z + 33 },
    (ctx, w, h) => {
      text(ctx, '13 A  250 V ~', w * 0.3, h / 2, h * 0.5, '#aaa79f', 700);
      text(ctx, 'USB  5 V ⎓ 3.1 A', w * 0.8, h / 2, h * 0.5, '#aaa79f', 700);
    },
  );
  if (legend) out.push(legend);
  return done('socket');
}

// ---------------------------------------------------------------------------
// Ceiling rose
// ---------------------------------------------------------------------------

/**
 * A loop-in ceiling rose (BS 67) as it is screwed to a ceiling, drawn face
 * up: its 85 mm base, the screw-on cover with its grip ribs, and the cord
 * grip's boss with the flex hole.
 */
export function ceilingRoseFitting(b: Build, kit: Kit, out: Object3D[], done: Done): Object3D[] {
  const { def } = b;
  const id = def.id;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const white = accessory();
  kit.add(
    white,
    lathe(
      [
        [0, 0],
        [42.5, 0],
        [42.5, 4.4],
        [41.8, 5.4],
        [0, 5.4],
      ],
      128,
    ),
    b.at,
  );
  const coverY = 5.4;
  kit.add(
    white,
    lathe(
      [
        [0, 0],
        [40, 0],
        [40.2, 0.5],
        [40.2, 10],
        [39.6, 11.8],
        [36, 17],
        [29, 23],
        [21, 27.6],
        [15.6, 29.6],
        [13.6, 30.6],
        [13, 31.4],
        [13, 38],
        [12.3, 39],
        [0, 39],
      ],
      128,
    ),
    offset(b.at, 0, coverY, 0),
  );
  // The gap where the cover screws onto the base, and the cover's grip ribs.
  kit.add(cavity(), cylinderY(40.25, 0.3, 128), offset(b.at, 0, coverY, 0));
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    kit.add(
      white,
      roundedBox(1.2, 7.4, 1.2, 0.4, 0.3),
      offset(b.at, Math.cos(a) * 40.2, coverY + 1.2, Math.sin(a) * 40.2),
    );
  }
  // The flex hole in the cord grip.
  const boss = coverY + 39;
  kit.add(cavity(), cylinderY(4.2, 0.05, 40), offset(b.at, 0, boss + 0.01, 0));
  const legend = decal(
    `${id}:boss`,
    { w: 26, h: 26 },
    { x, y: y + boss + 0.012, z },
    (ctx, w, h) => {
      const s = w / 26;
      arcText(ctx, '6 A  230 V ~', w / 2, h / 2, s * 8.6, s * 2.2, Math.PI * 0.8, '#aaa79f', 700);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(Math.PI);
      arcText(ctx, 'BS 67', 0, 0, s * 8.6, s * 2.2, Math.PI * 0.35, '#aaa79f', 700);
      ctx.restore();
    },
  );
  if (legend) out.push(legend);
  return done('rose');
}

// ---------------------------------------------------------------------------
// Contactor
// ---------------------------------------------------------------------------

/**
 * A modular 4-pole contactor on a DIN rail: a 3-module (52.5 mm) case with
 * its 45 mm nose, the four main and auxiliary terminals and the coil's A1 at
 * the supply end, their 2/4/6/14 and A2 at the load end, a contact-position
 * window and the manual-override lever, and its printed ratings.
 */
export function contactorFitting(b: Build, kit: Kit, out: Object3D[], done: Done): Object3D[] {
  const { def, settings } = b;
  const id = def.id;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const modules = 3;
  const w = modules * UK_FITTING.module - 0.4;
  const shoulder = 46;
  const front = 66;
  const finish = plastic(0xe6e6e2, 0.42);
  dinRail(kit, w + 16, b.at);
  const devY = y + UK_FITTING.rail.h;
  dinDevice(
    kit,
    { modules, finish, shoulder, front, noToggle: true, noTerminals: true },
    { x, y: devY, z },
  );
  // A box-clamp terminal per pole, as `dinDevice` draws them, five at each end.
  const xs = [-20, -10, 0, 10, 20];
  const half = UK_FITTING.device / 2;
  for (const sz of [-1, 1])
    for (const tx of xs) {
      const tz = z + sz * (half - 9);
      kit.add(cavity(), cylinderY(3.3, 0.05, 36), { x: x + tx, y: devY + shoulder - 0.02, z: tz });
      screw(
        kit,
        { r: 2.8, h: 1, style: 'cheese', drive: 'combi', finish: nickel() },
        { x: x + tx, y: devY + shoulder - 0.95, z: tz },
      );
      kit.add(cavity(), roundedBox(7.4, 7.5, 0.05, 1, 0.01), {
        x: x + tx,
        y: devY + 12,
        z: z + sz * (half + 0.01),
      });
      kit.add(nickel(), roundedBox(6, 1.2, 0.06, 0.5, 0.01), {
        x: x + tx,
        y: devY + 13.5,
        z: z + sz * (half + 0.03),
      });
    }
  // The contact-position window with its flag, and the manual-override lever in its slot.
  const nose = devY + front;
  kit.add(cavity(), roundedBox(13, 0.05, 7, 1, 0.01), { x: x - 12, y: nose - 0.02, z: z - 14 });
  kit.add(gloss(0x2c2d31, 0.15), roundedBox(12, 0.3, 6, 0.8, 0.1), {
    x: x - 12,
    y: nose - 0.25,
    z: z - 14,
  });
  kit.add(plastic(0xe7c31c, 0.45), box(4, 0.06, 4.6), { x: x - 15, y: nose + 0.06, z: z - 14 });
  kit.add(cavity(), roundedBox(4, 0.05, 13, 1.6, 0.01), { x: x + 15, y: nose - 0.02, z: z - 14 });
  const lever = roundedBox(3, 5.5, 4, 1, 0.6);
  lever.rotateX(0.35);
  kit.add(moulded(0x55585d, 0.45), lever, { x: x + 15, y: nose - 2.5, z: z - 11 });
  const coil = String(settings.coilVoltage ?? '230');
  const lot = lotCode(id);
  const face = decal(
    `${id}:face:${coil}`,
    { w: 48, h: 30 },
    { x, y: nose + 0.012, z: z + 6 },
    (ctx, cw, ch) => {
      const s = cw / 48;
      // Window and lever legends (canvas top is 21 mm behind the face's centre).
      text(ctx, 'O', s * 9, s * 4.2, s * 2.6, '#3a3a3a', 800);
      text(ctx, 'I', s * 15, s * 4.2, s * 2.6, '#3a3a3a', 800);
      text(ctx, 'AUTO', s * 39, s * 4.2, s * 1.9, '#3a3a3a', 700);
      text(ctx, 'KM', cw / 2, s * 11.5, s * 4.6, '#2c2c2c', 800);
      text(ctx, '4 NO  25 A  AC-1', cw / 2, s * 17, s * 2.7, '#2c2c2c', 700);
      text(
        ctx,
        coil === '24' ? 'Uc 24 V ~/⎓' : 'Uc 230 V ~',
        cw / 2,
        s * 21.6,
        s * 2.7,
        '#2c2c2c',
        700,
      );
      text(ctx, `IEC 61095   ${lot.date} ${lot.lot}`, cw / 2, ch - s * 3, s * 1.9, '#555', 600);
    },
  );
  // The terminal numbers on the shoulders, by each screw.
  const numbers = decal(
    `${id}:terminals`,
    { w: 52, h: 90 },
    { x, y: devY + shoulder + 0.012, z },
    (ctx, cw) => {
      const s = cw / 52;
      const row = (labels: string[], mz: number) =>
        labels.forEach((l, i) => text(ctx, l, s * (26 + xs[i]!), s * mz, s * 2.4, '#2c2c2c', 800));
      row(['1', '3', '5', '13', 'A1'], 3.4);
      row(['2', '4', '6', '14', 'A2'], 86.6);
    },
  );
  for (const d of [face, numbers]) if (d) out.push(d);
  return done('housing', coil);
}

// ---------------------------------------------------------------------------
// Immersion heater
// ---------------------------------------------------------------------------

/**
 * An 11" immersion heater lying on the trainer board in two cradles, its
 * head towards the terminals: the brass 2¼" BSP boss (86 mm across the hex
 * flats) with its fibre washer and thread, the copper hairpin element and
 * the brass thermostat pocket running back from it, and on its face the
 * element's terminal nuts, the earth stud and the rod thermostat with its
 * dial (turned to the set temperature) and red reset button.
 */
export function immersionFitting(b: Build, kit: Kit, out: Object3D[], done: Done): Object3D[] {
  const { cache, def, settings } = b;
  const id = def.id;
  const x = b.at.x ?? 0;
  const y = b.at.y ?? 0;
  const z = b.at.z ?? 0;
  const face = z + 140;
  const hy = y + 47;
  /** A cylinder along z from `z0` back `len` mm, centred at (cx, cy). */
  const alongZ = (g: BufferGeometry, cx: number, cy: number, z0: number) => {
    g.rotateX(-Math.PI / 2);
    g.translate(cx, cy, z0);
    return g;
  };
  const yellow = brass();
  // The hex flange (flats top and bottom), the fibre washer and the thread into the tank.
  const hex = cylinderY(43 / Math.cos(Math.PI / 6), 12, 6);
  hex.rotateY(Math.PI / 6);
  kit.add(yellow, alongZ(hex, x, hy, face));
  kit.add(plastic(0x7a3f26, 0.7), alongZ(cylinderY(41, 2.5, 72), x, hy, face - 12));
  kit.add(yellow, alongZ(cylinderY(37, 18, 72), x, hy, face - 14.5));
  for (let i = 0; i < 9; i++) {
    const t = new TorusGeometry(37.2, 0.7, 6, 72);
    kit.add(yellow, t, { x, y: hy, z: face - 15.5 - i * 1.8 });
  }
  // The cradles it lies in: one under the boss, one near the element's end.
  const steelCradle = brushed(0x9aa0a6, 0.35);
  kit.add(steelCradle, roundedBox(70, hy - 43 - y, 14, 1.5, 0.4), { x, y, z: face - 6 });
  const elementY = hy - 8;
  const end = face - 32.5 - 250;
  kit.add(moulded(0x3a3c40, 0.5), roundedBox(48, elementY - 4.4 - y, 10, 2, 0.8), {
    x,
    y,
    z: end + 30,
  });
  // The element: a copper hairpin, legs 32 mm apart, 8 mm sheath.
  const leg = 16;
  const pts: Vector3[] = [new Vector3(x - leg, elementY, face - 14)];
  for (let i = 0; i <= 16; i++) {
    const a = Math.PI + (i / 16) * Math.PI;
    pts.push(new Vector3(x + Math.cos(a) * leg, elementY, end + Math.sin(a) * leg));
  }
  pts.push(new Vector3(x + leg, elementY, face - 14));
  // Straight legs: pin the spline's ends with extra points along them.
  const path = [
    pts[0]!,
    new Vector3(x - leg, elementY, (face + end) / 2),
    new Vector3(x - leg, elementY, end + 2),
    ...pts.slice(1, -1),
    new Vector3(x + leg, elementY, end + 2),
    new Vector3(x + leg, elementY, (face + end) / 2),
    pts.at(-1)!,
  ];
  out.push(
    mesh(
      part(
        cache,
        `${id}:element`,
        () => new TubeGeometry(new CatmullRomCurve3(path, false, 'centripetal'), 160, 4, 16, false),
      ),
      metal(0xb8743e, 0.3),
      'element',
    ),
  );
  // The thermostat pocket: a brass tube with its closed end.
  kit.add(yellow, alongZ(cylinderY(5, face - 32.5 - (end + 14), 32), x, hy + 10, face - 32.5));
  kit.add(yellow, new SphereGeometry(5, 24, 12), { x, y: hy + 10, z: end + 14 });
  // The element's terminal nuts and the earth stud on the head.
  for (const [tx, ty, earth] of [
    [-27, 18, false],
    [27, 18, false],
    [27, -24, true],
  ] as const) {
    const nut = cylinderY(earth ? 3.2 : 4.6, 4, 6);
    nut.rotateY(Math.PI / 6);
    kit.add(nickel(), alongZ(nut, x + tx, hy + ty, face + 4));
    kit.add(nickel(), alongZ(cylinderY(earth ? 1.8 : 2.5, 7, 24), x + tx, hy + ty, face + 7));
  }
  // The rod thermostat: its moulded head on the boss, the dial and the reset button.
  const statZ = face + 22;
  kit.add(gloss(0xf1efe9, 0.35), roundedBox(42, 54, 22, 3, 1.2), { x, y: hy - 26, z: face + 11 });
  const set = Math.min(75, Math.max(10, Number(settings.setTemperature ?? 60)));
  const turn = ((set - 10) / 65) * 1.5 * Math.PI - 0.75 * Math.PI;
  out.push(
    mesh(
      part(cache, `${id}:dial:${set}`, () => {
        const knob = lathe(
          [
            [0, 0],
            [12, 0],
            [12, 4.4],
            [11.2, 5.2],
            [0, 5.4],
          ],
          64,
        );
        // The grip bar across it, with the pointer at its top end.
        const bar = roundedBox(5, 4, 22, 1.4, 1);
        bar.translate(0, 5, 0);
        const g = mergeGeometries([knob, bar]);
        g.rotateX(Math.PI / 2);
        g.rotateZ(-turn);
        g.translate(x, hy + 8, statZ);
        return g;
      }),
      gloss(0xf6f5f1, 0.3),
      'thermostat',
    ),
    mesh(
      part(cache, `${id}:pointer:${set}`, () => {
        const tick = box(1.4, 6, 0.2);
        tick.translate(0, 4.5, 9.4);
        tick.rotateZ(-turn);
        tick.translate(x, hy + 8, statZ);
        return tick;
      }),
      gloss(0xc0281f, 0.3),
      'thermostat',
    ),
    mesh(
      part(cache, `${id}:reset`, () =>
        alongZ(cylinderY(3.2, 2.6, 32, 3.6), x, hy - 16, statZ + 2.6),
      ),
      gloss(0xc0281f, 0.3),
      'reset',
    ),
  );
  kit.add(cavity(), alongZ(cylinderY(4.4, 0.05, 32), x, hy - 16, statZ + 0.06));
  const scale = decal(
    `${id}:scale`,
    { w: 42, h: 52 },
    { x, y: hy + 1, z: statZ + 0.012 },
    (ctx, w) => {
      const s = w / 42;
      // The dial's centre is 7 mm above the decal's centre; the reset 17 mm below it.
      const cx = w / 2;
      const cy = s * (26 - 7);
      for (const t of [10, 20, 30, 40, 50, 60, 70, 75]) {
        const a = ((t - 10) / 65) * 1.5 * Math.PI - 0.75 * Math.PI;
        text(
          ctx,
          String(t),
          cx + Math.sin(a) * s * 16.8,
          cy - Math.cos(a) * s * 16.8,
          s * 2.6,
          '#3a3a3a',
          700,
        );
      }
      text(ctx, '°C', cx, cy + s * 16, s * 2.4, '#3a3a3a', 700);
      text(ctx, 'RESET', cx, s * (26 + 17) + s * 5.6, s * 2.4, '#b3261e', 800);
    },
    { vertical: true },
  );
  const power = Number(settings.power ?? 3000);
  const rating = decal(
    `${id}:rating:${power}`,
    { w: 56, h: 8 },
    { x, y: hy + 35, z: face + 0.012 },
    (ctx, w, h) => {
      text(ctx, `${power / 1000} kW  230 V ~  11"`, w / 2, h * 0.34, h * 0.36, '#5a4520', 800);
      text(ctx, '2¼" BSP   EN 60335-2-73', w / 2, h * 0.78, h * 0.28, '#5a4520', 700);
    },
    { vertical: true },
  );
  for (const d of [scale, rating]) if (d) out.push(d);
  return done('head', `${power}:${set}`);
}

// ---------------------------------------------------------------------------
// Shaver socket
// ---------------------------------------------------------------------------

/**
 * A dual-voltage shaver supply unit (BS EN 61558-2-5) on a two-gang plate:
 * a 230 V and a 115 V outlet, each a round boss with its two shuttered
 * apertures slotted to take a BS 4573 plug's pins (16.7 mm apart) or a
 * Europlug's (19 mm), and its legends.
 */
export function shaverFitting(b: Build, kit: Kit, out: Object3D[], done: Done): Object3D[] {
  const { def } = b;
  const id = def.id;
  const x = b.at.x ?? 0;
  const z = b.at.z ?? 0;
  const top = plateOnBox(kit, b.at, 8.5, 2);
  const white = accessory();
  const shutter = plastic(0x5b5e63, 0.55);
  for (const dx of [-34, 34]) {
    const ox = x + dx;
    const oz = z - 4;
    kit.add(
      white,
      lathe(
        [
          [0, 0],
          [17, 0],
          [17, 0.7],
          [16, 1.5],
          [0, 1.7],
        ],
        72,
      ),
      { x: ox, y: top - 0.3, z: oz },
    );
    for (const sx of [-1, 1]) {
      kit.add(plastic(0xdedbd3, 0.4), roundedBox(7.6, 0.06, 6.4, 3.2, 0.02), {
        x: ox + sx * 8.9,
        y: top + 1.37,
        z: oz,
      });
      kit.add(cavity(), roundedBox(6.6, 0.06, 5.4, 2.7, 0.02), {
        x: ox + sx * 8.9,
        y: top + 1.4,
        z: oz,
      });
      kit.add(shutter, roundedBox(5.4, 0.02, 4.2, 2.1, 0.01), {
        x: ox + sx * 8.9,
        y: top + 1.45,
        z: oz,
      });
    }
  }
  const legend = decal(`${id}:legend`, { w: 130, h: 70 }, { x, y: top + 0.01, z }, (ctx, w) => {
    const s = w / 130;
    // Canvas millimetres from the plate's top-left corner (x − 65, z − 35).
    text(ctx, '230 V', s * (65 - 34), s * 9, s * 4, '#9b988f', 800);
    text(ctx, '115 V', s * (65 + 34), s * 9, s * 4, '#9b988f', 800);
    text(ctx, 'SHAVERS ONLY', s * 65, s * 56, s * 4.4, '#9b988f', 800);
    text(ctx, '20 VA   BS EN 61558-2-5', s * 65, s * 63, s * 3, '#aaa79f', 700);
  });
  if (legend) out.push(legend);
  return done('plate');
}
