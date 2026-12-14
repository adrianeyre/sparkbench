import {
  DataTexture,
  Group,
  SphereGeometry,
  Mesh,
  MeshBasicNodeMaterial,
  NearestFilter,
  PlaneGeometry,
  RGBAFormat,
  SRGBColorSpace,
  UnsignedByteType,
  type Object3D,
} from 'three/webgpu';
import { texture as textureNode, uv } from 'three/tsl';
import {
  PITCH_MM as P,
  frameColours,
  type ComponentDefinition,
  type ScreenFrame,
  type Settings,
} from '../../model';
import { cavity, epoxy, goldPlate, moulded, plastic, solderMask, tin } from '../materials';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, cylinderY, mesh } from './helpers';
import { Kit, boardArt, fpcTail, glassPanel, roundedBox } from './parts';

/**
 * Procedural models for the bus Components (ADR-0063): the SSD1306 OLED
 * module (#173), the DHT11 and DHT22 sensors (#174), and the ESP32-style and
 * NodeMCU-style boards (#168).
 *
 * The OLED module lies flat on its header with the screen facing up, the
 * header along the screen's top edge, so text reads the right way up from
 * the default camera. Its screen is an unlit `oled-pixels` mesh whose
 * texture holds the module's 128×64 pixels; `applyScreen` copies a frame in.
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;

/** The module's size and where its screen sits (mm), from the 0.96" module's drawing. */
const MODULE = { w: 27.3, d: 27.8 } as const;
const SCREEN = { w: 21.744, d: 10.864 } as const;
/**
 * The OLED glass: 26.7 × 19.26 × 1.45 mm with a 4 mm ledge at the flex end,
 * its top edge `top` mm down the board (0.96" 128×64 panel drawing).
 */
const PANEL = { w: 26.7, d: 19.26, h: 1.45, ledge: 4, top: 4 } as const;
const HEADER = 2.5;
const PCB = 1.2;

export interface ScreenPixels {
  readonly texture: DataTexture;
  readonly data: Uint8Array;
  readonly width: number;
  readonly height: number;
  /** The frame last shown, so an unchanged frame isn't copied again. */
  shown: string | null;
}

/** The names of screen meshes: the first OLED's, and every other screen's (#229–#232). */
const SCREEN_MESHES = ['oled-pixels', 'screen-pixels'] as const;
/** The dark glass of an unpowered screen, unless the mesh says otherwise (`userData.dark`). */
const SCREEN_DARK = 0x06070a;

function blankScreen(width: number, height: number, dark: number, idle?: Uint8Array): ScreenPixels {
  const data = new Uint8Array(width * height * 4);
  if (idle && idle.length === data.length) data.set(idle);
  else
    for (let i = 0; i < width * height; i++) {
      data[i * 4] = (dark >> 16) & 0xff;
      data[i * 4 + 1] = (dark >> 8) & 0xff;
      data[i * 4 + 2] = dark & 0xff;
      data[i * 4 + 3] = 0xff;
    }
  const texture = new DataTexture(data, width, height, RGBAFormat, UnsignedByteType);
  texture.magFilter = NearestFilter;
  texture.minFilter = NearestFilter;
  texture.colorSpace = SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return { texture, data, width, height, shown: '' };
}

/**
 * What each screen shows with nothing on it (a segment display's unlit
 * segments, an LCD's faint character cells), as RGBA bytes at its pixel size
 * in texture order (row 0 at the bottom). Kept by the screen's geometry,
 * which every clone of the template shares (`userData` is copied as JSON).
 */
const idleScreens = new WeakMap<object, Uint8Array>();

/** Gives a screen mesh its look with nothing shown (see `idleScreens`). */
export function setIdleScreen(screen: Mesh, idle: Uint8Array): void {
  idleScreens.set(screen.geometry, idle);
}

function idleOf(screen: Object3D): Uint8Array | undefined {
  return screen instanceof Mesh ? idleScreens.get(screen.geometry) : undefined;
}

/** Each placed module's own pixels: the template's screen mesh is shared until then. */
const instances = new WeakMap<Object3D, ScreenPixels>();

function screenMesh(object: Object3D): Object3D | undefined {
  for (const name of SCREEN_MESHES) {
    const found = object.getObjectByName(name);
    if (found) return found;
  }
  return undefined;
}

/**
 * Gives a placed screen its own texture (a clone of the template would share
 * one), sized from the mesh's `userData.pixels` (128×64 for the first OLED).
 * Call once on each new instance; harmless on anything else.
 */
export function prepareScreen(object: Object3D): void {
  const screen = screenMesh(object);
  if (!(screen instanceof Mesh) || instances.has(screen)) return;
  const size = (screen.userData.pixels as { w: number; h: number } | undefined) ?? {
    w: 128,
    h: 64,
  };
  const dark = (screen.userData.dark as number | undefined) ?? SCREEN_DARK;
  const pixels = blankScreen(size.w, size.h, dark, idleOf(screen));
  const material = new MeshBasicNodeMaterial();
  material.colorNode = textureNode(pixels.texture, uv());
  screen.material = material;
  screen.userData.darkColour = dark;
  instances.set(screen, pixels);
}

/**
 * Shows a frame (null: the screen is unpowered or the Run was reset) on a
 * screen. Only a changed frame is copied and uploaded. Returns true if the
 * pixels changed.
 */
export function applyScreen(object: Object3D, frame: ScreenFrame | null): boolean {
  const screen = screenMesh(object);
  let pixels = screen && instances.get(screen);
  if (!(screen instanceof Mesh) || !pixels) return false;
  if (frame && frame.on && (frame.width !== pixels.width || frame.height !== pixels.height)) {
    // The texture takes the frame's own size the first time one arrives.
    pixels.texture.dispose();
    pixels = blankScreen(
      frame.width,
      frame.height,
      screen.userData.darkColour as number,
      idleOf(screen),
    );
    const material = screen.material as MeshBasicNodeMaterial;
    material.colorNode = textureNode(pixels.texture, uv());
    material.needsUpdate = true;
    instances.set(screen, pixels);
  }
  const colours = frameColours(frame);
  const key =
    colours === null || frame === null
      ? ''
      : `${frame.inverted ? 'i' : 'n'}${frame.format ?? 'mono'}${frame.palette?.join(',') ?? ''}${frame.frame}`;
  if (pixels.shown === key) return false;
  pixels.shown = key;
  const { data, width, height } = pixels;
  const dark = screen.userData.darkColour as number;
  const idle = idleOf(screen);
  if (colours === null && idle && idle.length === data.length) {
    data.set(idle);
    pixels.texture.needsUpdate = true;
    return true;
  }
  for (let y = 0; y < height; y++) {
    // Texture row 0 is the bottom of the screen; frame row 0 is the top.
    const row = (height - 1 - y) * width;
    for (let x = 0; x < width; x++) {
      const c = colours === null ? dark : (colours[y * width + x] ?? dark);
      const at = (row + x) * 4;
      data[at] = (c >> 16) & 0xff;
      data[at + 1] = (c >> 8) & 0xff;
      data[at + 2] = c & 0xff;
    }
  }
  pixels.texture.needsUpdate = true;
  return true;
}

/** What a screen shows now: '' when dark, else a key of its pixels (test hook). */
export function screenShown(object: Object3D): string | null {
  const screen = screenMesh(object);
  const pixels = screen && instances.get(screen);
  return pixels ? pixels.shown : null;
}

// ---------------------------------------------------------------------------
// Module boards: shared with the sensors and the interface modules
// ---------------------------------------------------------------------------

// The module PCB pieces moved into the parts kit (#266); re-exported for the builders that use them.
export {
  SILK,
  headerSpacers,
  modulePcb,
  mountingHole,
  pcbPrint,
  silkText,
  solderJoint,
  type ModulePcb,
  type PrintDraw,
} from './parts';
import { headerSpacers, modulePcb, mountingHole, solderJoint } from './parts';

/** A row of straight header pins down into the Holes, along x from 0. */
function headerPins(cache: GeometryCache, count: number, top: number, key: string): Object3D[] {
  const out: Object3D[] = [];
  for (let i = 0; i < count; i++) {
    out.push(
      mesh(
        cache.part(`${key}:pin:${i}`, () =>
          bentLeg(
            [
              [i * P, D, 0],
              [i * P, top, 0],
            ],
            0.32,
          ),
        ),
        goldPlate(),
        'leg',
      ),
    );
  }
  return out;
}

/**
 * The 0.96" I²C OLED module: a blue board on a 4-pin header, its OLED glass
 * (the pale substrate's edge, the black face, the driver bonded on the bare
 * ledge), the amber flex folding round the bottom edge, the copper under the
 * mask, plated corner holes and pin names.
 */
export const oledScreenBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = 1.5 * P;
  for (const part of headerPins(cache, 4, HEADER + PCB + 0.9, 'oled')) g.add(part);
  // The board extends toward the viewer from the header at its top edge.
  const pcbCentreZ = MODULE.d / 2 - 2;
  const top = HEADER + PCB;
  const panelZ = PANEL.top + PANEL.d / 2;
  const screenZ = panelZ - PANEL.ledge / 2;
  const header = new Kit();
  headerSpacers(
    header,
    [0, 1, 2, 3].map((i) => [i * P, 0] as const),
    HEADER,
  );
  header.into(g, cache, 'oled:spacer', 'header');
  const board = new Kit();
  modulePcb(
    board,
    { w: MODULE.w, d: MODULE.d, h: PCB, r: 0.9, colour: 0x163c93 },
    {
      x: cx,
      y: HEADER,
      z: pcbCentreZ,
    },
  );
  for (let i = 0; i < 4; i++) solderJoint(board, i * P, 0, top);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      mountingHole(
        board,
        cx + sx * (MODULE.w / 2 - 1.9),
        pcbCentreZ + sz * (MODULE.d / 2 - 2),
        top,
        1,
      );
  // The flex from the glass's ledge round the board's bottom edge to its back.
  const edge = pcbCentreZ + MODULE.d / 2;
  fpcTail(
    board,
    { w: 11, len: edge - (panelZ + PANEL.d / 2), top, bottom: HEADER, under: 6 },
    { x: cx, z: panelZ + PANEL.d / 2 },
  );
  board.into(g, cache, 'oled:board', 'pcb');
  const glass = new Kit();
  // The panel stands on a strip of foam tape.
  glass.add(moulded(0x1d1d20, 0.8), box(PANEL.w - 2, 0.1, PANEL.d - 3), {
    x: cx,
    y: top,
    z: panelZ,
  });
  glassPanel(
    glass,
    {
      w: PANEL.w,
      d: PANEL.d,
      h: PANEL.h,
      ledge: PANEL.ledge,
      face: plastic(0x07080b, 0.08),
    },
    { x: cx, y: top + 0.1, z: panelZ },
  );
  glass.into(g, cache, 'oled:glass', 'glass');
  const print = boardArt(
    {
      key: 'oled',
      w: MODULE.w,
      d: MODULE.d,
      cx,
      cz: pcbCentreZ,
      y: top,
      mask: 0x163c93,
      nets: [0, 1, 2, 3].map((i) => [
        [i * P, 0],
        [i * P, 3],
        [cx + (i - 1.5) * 1.6, PANEL.top + 2],
      ]),
      parts: [[cx, panelZ, PANEL.w, PANEL.d]],
      vias: 10,
    },
    (pen) => {
      def.pins.forEach((pin, i) => pen.text(pin.name, i * P, 2.15, 1.05));
      pen.outline(cx, 0, 4 * P + 0.25, 2.8);
    },
  );
  if (print) g.add(print);
  // Dark until `prepareScreen` gives the placed module its own pixels.
  const screen = mesh(
    cache.part('oled:screen', () => {
      const plane = new PlaneGeometry(SCREEN.w, SCREEN.d);
      plane.rotateX(-Math.PI / 2);
      plane.translate(cx, top + 0.1 + PANEL.h + 0.01, screenZ);
      return plane;
    }),
    plastic(0x06070a, 0.3),
    'oled-pixels',
  );
  screen.castShadow = false;
  g.add(screen);
  return g;
};

/** A DHT sensor's housing (mm), from the DHT11 and AM2302 (DHT22) datasheets. */
const DHT = {
  11: { w: 12, h: 15.5, d: 5.5, cols: 6, rows: 7, bar: 0.42, colour: 0x2a86cf },
  22: { w: 15.1, h: 25, d: 7.7, cols: 7, rows: 11, bar: 0.48, colour: 0xf1f0ea },
} as const;

/**
 * The DHT sensor's housing: DHT11 blue and small, DHT22 white and larger,
 * standing on its four pins (stepped at the shoulder where they leave the
 * housing) with its grille of square vents facing the viewer, and behind it
 * the green sensor board with the humidity element and the thermistor.
 */
export const dhtSensorBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const dht11 = def.geometry.params?.model === 11;
  const spec = dht11 ? DHT[11] : DHT[22];
  const size = { w: spec.w, h: spec.h, d: spec.d };
  const cx = 1.5 * P;
  const lift = 2.2;
  for (let i = 0; i < 4; i++) {
    g.add(
      mesh(
        cache.part(`dht:lead:${i}`, () =>
          bentLeg(
            [
              [i * P, D, 0],
              [i * P, lift + 0.5, 0],
            ],
            0.25,
          ),
        ),
        tin(),
        'leg',
      ),
    );
  }
  const shell = plastic(spec.colour, 0.5);
  const body = new Kit();
  // The pins' wide shoulders, standing the housing off the board.
  for (let i = 0; i < 4; i++) {
    const shoulder = box(0.9, 1.2, 0.3);
    shoulder.translate(i * P, lift - 1.2, 0);
    body.add(tin(), shoulder);
  }
  const t = 0.7;
  const back = dht11 ? 1.4 : 2;
  const rim = dht11 ? 1.1 : 1.3;
  const gy0 = lift + size.h * (dht11 ? 0.3 : 0.25);
  const gy1 = lift + size.h - (dht11 ? 1.1 : 3.4);
  const gx0 = cx - size.w / 2 + rim;
  const gx1 = cx + size.w / 2 - rim;
  const zb = -size.d / 2;
  const zf = size.d / 2;
  const slab = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const piece = roundedBox(w, h, d, 0.3, 0.12);
    piece.translate(x, y, z);
    body.add(shell, piece);
  };
  // The back plate, the solid foot and top, and the side walls round the grille.
  slab(size.w, size.h, back, cx, lift, zb + back / 2);
  slab(size.w, gy0 - lift, size.d, cx, lift, 0);
  slab(size.w, lift + size.h - gy1, size.d, cx, gy1, 0);
  for (const side of [-1, 1])
    slab(rim, gy1 - gy0 + 0.2, size.d, cx + side * (size.w / 2 - rim / 2), gy0 - 0.1, 0);
  // The grille: square vents between thin bars.
  const cell = { w: (gx1 - gx0 + spec.bar) / spec.cols, h: (gy1 - gy0 + spec.bar) / spec.rows };
  const bar = (w: number, h: number, x: number, y: number) => {
    const piece = box(w, h, t);
    piece.translate(x, y, zf - t / 2);
    body.add(shell, piece);
  };
  for (let c = 1; c < spec.cols; c++)
    bar(spec.bar, gy1 - gy0, gx0 + c * cell.w - spec.bar / 2, gy0);
  for (let r = 1; r < spec.rows; r++)
    bar(gx1 - gx0, spec.bar, (gx0 + gx1) / 2, gy0 + r * cell.h - spec.bar);
  if (!dht11) {
    // The DHT22's mounting hole through its top.
    for (const z of [zf + 0.005, zb - 0.005]) {
      const hole = cylinderY(1.5, 0.02, 32);
      hole.rotateX(Math.PI / 2);
      hole.translate(cx, lift + size.h - 1.7, z);
      body.add(cavity(), hole);
    }
  }
  body.into(g, cache, `dht:body:${def.id}`, 'body');
  // Behind the vents: the sensor board, the humidity element and the thermistor bead.
  const inside = new Kit();
  const boardZ = zb + back;
  const pcb = box(gx1 - gx0 + 0.4, gy1 - gy0, 0.6);
  pcb.translate(cx, gy0, boardZ + 0.3);
  inside.add(solderMask(0x1f6a3c), pcb);
  const element = roundedBox(dht11 ? 4.2 : 6, 0.5, dht11 ? 5 : 7.5, 0.3, 0.1);
  element.rotateX(Math.PI / 2);
  element.translate(cx - (dht11 ? 1 : 1.5), gy0 + (gy1 - gy0) * 0.55, boardZ + 0.6);
  inside.add(moulded(0x3a2a1e, 0.45), element);
  const comb = box(dht11 ? 3 : 4.4, dht11 ? 3.6 : 5.6, 0.05);
  comb.translate(
    cx - (dht11 ? 1 : 1.5),
    gy0 + (gy1 - gy0) * 0.55 - (dht11 ? 1.8 : 2.8),
    boardZ + 1.12,
  );
  inside.add(goldPlate(), comb);
  const bead = new SphereGeometry(dht11 ? 0.7 : 0.9, 20, 12);
  bead.translate(cx + (dht11 ? 2.6 : 3.6), gy0 + (gy1 - gy0) * 0.3, boardZ + 1.3);
  inside.add(epoxy(0x1a1310), bead);
  for (const dx of [-0.3, 0.3]) {
    const wire = box(0.12, 1.6, 0.12);
    wire.translate(cx + (dht11 ? 2.6 : 3.6) + dx, gy0 + (gy1 - gy0) * 0.3 - 1.6, boardZ + 1.2);
    inside.add(tin(), wire);
  }
  inside.into(g, cache, `dht:grille:${def.id}`, 'grille');
  return g;
};

export const BUS_DEVICE_BUILDERS: Readonly<Record<string, Builder>> = {
  oledScreen: oledScreenBuilder,
  dhtSensor: dhtSensorBuilder,
};
