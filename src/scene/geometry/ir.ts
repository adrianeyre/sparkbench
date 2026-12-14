import {
  CylinderGeometry,
  Group,
  Mesh,
  PlaneGeometry,
  SphereGeometry,
  type BufferGeometry,
  type MeshStandardNodeMaterial,
  type Object3D,
} from 'three/webgpu';
import {
  IR_REMOTE_KEYS,
  IR_REMOTE_OUTLINE,
  PITCH_MM as P,
  type ComponentDefinition,
  type Settings,
} from '../../model';
import { lightMaterial, moulded, plastic, printed, tin } from '../materials';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, box, canvasTexture, cylinderY, mesh } from './helpers';
import { Kit, flatLead, mergeGeometries, pcbPrint, roundedBox } from './parts';

/**
 * Procedural models for the IR parts (#234): a VS1838B-style 38 kHz IR
 * receiver standing on its three legs (OUT, GND, VCC) with its domed lens
 * facing the viewer, and a slim 21-key handheld IR remote lying flat on the
 * Bench. Generic look-alikes: no makers' names.
 *
 * Each of the remote's keys is its own mesh named `ir-key:<index>` (the index
 * in `IR_REMOTE_KEYS`), never batched, so the scene can press it (ADR-0024);
 * its glyph is a child named the same, so a press on the glyph presses the
 * key. The IR LED at its top end is `ir-remote-led`.
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;

/**
 * The receiver's body (mm): VS1838B-style, 6.0 wide × 7.0 tall, its epoxy
 * (an IR filter, black to the eye) 3.4 deep behind a Ø4.4 lens dome
 * standing 1.4 proud (iFuture / NetSonic VS1838B listings: 6 × 7 × 5 mm,
 * 2.54 mm pitch), standing on its legs `lift` above the Board.
 */
const RX = { w: 6, h: 7, d: 3.4, lift: 4.5, dome: 2.2, domeY: 4.5, proud: 1.4 } as const;

/** A covered receiver has a thumb over its lens: a soft rounded pad. */
const SKIN = 0xd8a988;

/** A receiver lead: a wide shoulder under the body, then the narrow leg down into the Hole. */
function receiverLead(x: number): BufferGeometry {
  const leg = flatLead(0.45, 0.4, RX.lift - 1, D);
  const shoulder = box(0.85, 1.4, 0.4);
  shoulder.translate(0, RX.lift - 1.2, 0);
  const g = mergeGeometries([leg, shoulder]);
  g.translate(x, 0, -0.4);
  return g;
}

export const irReceiverBuilder: Builder = (cache, settings) => {
  const g = new Group();
  const cx = P;
  for (const i of [0, 1, 2])
    g.add(
      mesh(
        cache.part(`irrx:lead:${i}`, () => receiverLead(i * P)),
        tin(),
        'leg',
      ),
    );
  const body = new Kit();
  const epoxy = moulded(0x121214, 0.32);
  const z0 = -0.4;
  // The body: a slightly drafted block with a shallow step where the lens boss starts.
  body.add(epoxy, roundedBox(RX.w, RX.h, RX.d, 0.45, 0.3), { x: cx, y: RX.lift, z: z0 });
  const boss = roundedBox(RX.w - 0.8, RX.h - 1.4, 0.9, 0.5, 0.2);
  boss.translate(cx, RX.lift + 0.7, z0 + RX.d / 2);
  body.add(epoxy, boss);
  // The lens: a glossier dome on the boss, its centre at the photodiode.
  const lens = new SphereGeometry(RX.dome, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  lens.rotateX(Math.PI / 2);
  lens.scale(1, 1, RX.proud / RX.dome);
  body.add(moulded(0x18181b, 0.12), lens, {
    x: cx,
    y: RX.lift + RX.domeY,
    z: z0 + RX.d / 2 + 0.45,
  });
  // An ejector-pin mark on the back.
  const pin = cylinderY(0.8, 0.02, 32);
  pin.rotateX(-Math.PI / 2);
  body.add(moulded(0x1a1a1d, 0.6), pin, { x: cx, y: RX.lift + RX.h / 2, z: z0 - RX.d / 2 });
  body.into(g, cache, 'irrx:body', 'body');
  if (settings.covered === true) {
    const thumb = new Kit();
    const pad = roundedBox(RX.w + 1.6, RX.h * 0.75, 3.2, 1.5, 1.2);
    thumb.add(plastic(SKIN, 0.8), pad, {
      x: cx,
      y: RX.lift + RX.h * 0.3,
      z: z0 + RX.d / 2 + 2.6,
    });
    thumb.into(g, cache, 'irrx:cover', 'cover');
  }
  return g;
};

// ---- the remote ---------------------------------------------------------------

/** The remote's body (mm): centred on its origin, its top end (the IR LED) at −z. */
const REMOTE = { h: 7, r: 6 } as const;
/** Generic 21-key car-MP3 remote: 86 × 40 × 7 mm, keys on a 10.5 × 9 mm grid. */
const KEY = { w: 7.6, d: 6.2, h: 1.2, gapX: 10.5, gapZ: 9 } as const;
/** Where the first row of keys is (z, mm). */
const FIRST_ROW = -25;

/** What each key shows, by id. */
const GLYPHS: Readonly<Record<string, string>> = {
  power: '⏻',
  mode: 'M',
  mute: '×',
  volumeDown: '−',
  up: '▲',
  volumeUp: '+',
  left: '◀',
  ok: 'OK',
  right: '▶',
  down: '▼',
  back: '↩',
};

const glyphOf = (id: string) => GLYPHS[id] ?? id.replace('digit', '');

/** The key's top face, as printed membrane text on a key cap. */
function glyphPlane(cache: GeometryCache, text: string): Mesh | null {
  const tex = canvasTexture(96, 80, (ctx) => {
    ctx.clearRect(0, 0, 96, 80);
    ctx.fillStyle = '#f2f2ee';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${text.length > 1 ? 34 : 48}px sans-serif`;
    ctx.fillText(text, 48, 42);
  });
  if (!tex) return null;
  const plane = mesh(
    cache.part('irRemote:glyph', () => {
      const p = new PlaneGeometry(KEY.w - 1.2, KEY.d - 1);
      p.rotateX(-Math.PI / 2);
      return p;
    }),
    printed(tex, `irRemote:glyph:${text}`),
  );
  plane.position.y = KEY.h + 0.03;
  plane.castShadow = false;
  return plane;
}

/**
 * The remote's printed membrane face: a dark overlay with a fine lighter
 * border, the IR mark under the window and the rows' divider lines.
 */
function remoteFace(w: number, len: number): Object3D | null {
  const face = { w: w - 4, d: len - 12 };
  return pcbPrint('ir-remote:face', face, { x: 0, y: REMOTE.h + 0.01, z: 3 }, (ctx, mm) => {
    ctx.fillStyle = '#2c2e33';
    ctx.beginPath();
    ctx.roundRect(0, 0, mm(face.w), mm(face.d), mm(3));
    ctx.fill();
    ctx.strokeStyle = 'rgba(205, 208, 214, 0.55)';
    ctx.lineWidth = mm(0.25);
    ctx.beginPath();
    ctx.roundRect(mm(1), mm(1), mm(face.w - 2), mm(face.d - 2), mm(2.4));
    ctx.stroke();
    // Divider between the control rows and the number pad.
    const split = FIRST_ROW + 3.5 * KEY.gapZ - (3 - face.d / 2);
    ctx.beginPath();
    ctx.moveTo(mm(3), mm(split));
    ctx.lineTo(mm(face.w - 3), mm(split));
    ctx.stroke();
  });
}

export const irRemoteBuilder: Builder = (cache) => {
  const g = new Group();
  const { x: w, z: len } = IR_REMOTE_OUTLINE.size;
  const shell = new Kit();
  const body = plastic(0x232428, 0.5);
  // Two moulded halves; the seam between them runs all round at 45 % height.
  const seamY = REMOTE.h * 0.45;
  shell.add(body, roundedBox(w, seamY - 0.06, len, REMOTE.r, 0.9));
  const upper = roundedBox(w, REMOTE.h - seamY - 0.06, len, REMOTE.r, 1.4);
  upper.translate(0, seamY + 0.06, 0);
  shell.add(body, upper);
  const seam = roundedBox(w - 0.5, 0.14, len - 0.5, REMOTE.r - 0.25, 0.02);
  seam.translate(0, seamY - 0.07, 0);
  const gap = plastic(0x08080a, 0.9);
  shell.add(gap, seam);
  // The CR2025 tray at the bottom end: its outline, finger grip and its slot.
  const end = len / 2;
  const trayW = 24;
  for (const [x, y, bw, bh] of [
    [0, 1.1, trayW, 0.1],
    [0, 4.2, trayW, 0.1],
    [-trayW / 2, 1.1, 0.1, 3.2],
    [trayW / 2, 1.1, 0.1, 3.2],
  ] as const) {
    const line = box(bw, bh, 0.1);
    line.translate(x, y, end - 0.02);
    shell.add(gap, line);
  }
  for (let i = 0; i < 6; i++) {
    const rib = roundedBox(0.45, 2, 0.5, 0.2, 0.1);
    rib.translate(-3.75 + i * 1.5, 1.7, end - 0.15);
    shell.add(body, rib);
  }
  // The IR window at the top end: a dark recess the LED looks out of.
  const window = roundedBox(9, 3.2, 0.3, 1.4, 0.1);
  window.translate(0, REMOTE.h / 2 - 1.6, -len / 2 - 0.05);
  shell.add(gap, window);
  shell.into(g, cache, 'irRemote:shell', 'body');
  const face = remoteFace(w, len);
  if (face) g.add(face);

  // The IR LED's dome in the window, looking out past the top end.
  const led = mesh(
    cache.part('irRemote:led', () => {
      const c = new CylinderGeometry(1.5, 1.5, 1.4, 32);
      c.rotateX(Math.PI / 2);
      const tip = new SphereGeometry(1.5, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2);
      tip.rotateX(-Math.PI / 2);
      tip.translate(0, 0, -0.7);
      return mergeGeometries([c, tip]);
    }),
    lightMaterial(0x2b2238, 0x9b6bff, { translucent: true }),
    'ir-remote-led',
  );
  led.position.set(0, REMOTE.h / 2, -len / 2 + 0.6);
  g.add(led);

  const keyCap = (colour: number) => plastic(colour, 0.42);
  IR_REMOTE_KEYS.forEach((key, i) => {
    const row = Math.floor(i / 3);
    const col = i % 3;
    const colour = key.id === 'power' ? 0xc23a2e : row < 4 ? 0x5a5d64 : 0x3a3c42;
    const cap = mesh(
      cache.part('irRemote:key', () => {
        // An embossed membrane key: a soft bubble standing out of the face.
        const k = roundedBox(KEY.w, KEY.h, KEY.d, 2.2, 0.55);
        k.translate(0, -0.2, 0);
        return k;
      }),
      keyCap(colour),
      `ir-key:${i}`,
    );
    cap.userData.noBatch = true;
    cap.position.set((col - 1) * KEY.gapX, REMOTE.h + 0.2, FIRST_ROW + row * KEY.gapZ);
    const glyph = glyphPlane(cache, glyphOf(key.id));
    if (glyph) {
      glyph.name = `ir-key:${i}`;
      glyph.userData.noBatch = true;
      glyph.position.y = KEY.h - 0.2 + 0.02;
      cap.add(glyph);
    }
    g.add(cap);
  });
  return g;
};

/** How far a held key goes down (mm). */
export const IR_KEY_TRAVEL = 0.6;

/**
 * Shows one of the remote's keys held down (or let go). Returns true if it moved.
 */
export function pressIrKey(object: Object3D, index: number, down: boolean): boolean {
  const key = object.getObjectByName(`ir-key:${index}`);
  if (!key) return false;
  const y = REMOTE.h + 0.2 - (down ? IR_KEY_TRAVEL : 0);
  if (key.position.y === y) return false;
  key.position.y = y;
  return true;
}

/**
 * Lights the remote's IR LED faintly purple while it sends, as a phone camera
 * shows one (the eye sees nothing). Each remote gets its own material on first
 * use, since clones share their template's. Returns true if it changed.
 */
export function applyIrRemote(object: Object3D, lit: boolean): boolean {
  const led = object.getObjectByName('ir-remote-led');
  if (!(led instanceof Mesh)) return false;
  if (!led.userData.ownMaterial) {
    led.material = (led.material as MeshStandardNodeMaterial).clone();
    led.userData.ownMaterial = true;
  }
  const material = led.material as MeshStandardNodeMaterial;
  const intensity = lit ? 1.2 : 0;
  if (material.emissiveIntensity === intensity) return false;
  material.emissiveIntensity = intensity;
  return true;
}

export const IR_BUILDERS: Readonly<Record<string, Builder>> = {
  irReceiver: irReceiverBuilder,
  irRemote: irRemoteBuilder,
};
