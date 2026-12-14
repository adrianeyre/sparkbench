import { afterEach, describe, expect, it, vi } from 'vitest';
import { Box3, Mesh, type Material, type Object3D } from 'three/webgpu';
import {
  BOARD_HEIGHTS,
  PITCH_MM,
  benchWireHeight,
  builtInComponents,
  type ComponentDefinition,
} from '../../model';
import { moulded, nickel, tin } from '../materials';
import { MB102_STEM, RAIL_POSITIONS } from './analogue-power';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { pinLeadMeshes, pinsWithLeads, type PinLead } from './pin-leads';

/** The analogue and power parts' models: the Pentawatt amplifier and five power modules. */

const KINDS = [
  'pentawatt',
  'pam8403Module',
  'tp4056Module',
  'mt3608Module',
  'lm2596Module',
  'mb102Module',
] as const;

const defOf = (kind: string): ComponentDefinition => {
  const def = builtInComponents.find((d) => d.geometry.kind === kind);
  if (!def) throw new Error(`No definition draws "${kind}"`);
  return def;
};

const meshes = (o: Object3D): Mesh[] => {
  const out: Mesh[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh) out.push(c);
  });
  return out;
};

const named = (o: Object3D, name: string): Object3D[] => {
  const out: Object3D[] = [];
  o.traverse((c) => {
    if (c.name === name) out.push(c);
  });
  return out;
};

const boundsOf = (o: Object3D) => {
  o.updateMatrixWorld(true);
  return new Box3().setFromObject(o);
};

/** Bounds of the meshes in a finish whose material name starts with `prefix`. */
const finishBounds = (o: Object3D, match: (m: Material) => boolean) => {
  const box = new Box3();
  for (const m of meshes(o)) if (match(m.material as Material)) box.union(boundsOf(m));
  return box;
};

const triangles = (o: Object3D) =>
  meshes(o).reduce((n, m) => {
    const g = m.geometry;
    return n + (g.index ? g.index.count : g.getAttribute('position').count) / 3;
  }, 0);

const build = (kind: string, settings = {}) =>
  componentTemplate(new GeometryCache(), defOf(kind), settings);

/** The boards' datasheet sizes (mm): across x, along z. */
const BOARD_SIZES: Readonly<Record<string, readonly [number, number]>> = {
  pam8403Module: [21, 18],
  tp4056Module: [26, 17.5],
  mt3608Module: [36, 17],
  lm2596Module: [43, 21],
  mb102Module: [34, 53],
};

/** A canvas stand-in, so the printed markings and silkscreen are built outside a browser. */
function fakeDocument() {
  return {
    createElement: () => {
      const canvas: Record<string, unknown> = { width: 0, height: 0 };
      const ctx = new Proxy({ canvas } as Record<string | symbol, unknown>, {
        get: (t, k) => (k in t ? t[k] : () => undefined),
        set: (t, k, v) => {
          t[k] = v;
          return true;
        },
      });
      canvas.getContext = () => ctx;
      return canvas;
    },
  };
}

describe('analogue and power part models', () => {
  it.each(KINDS)('%s builds a visible model', (kind) => {
    const list = meshes(build(kind));
    expect(list.length).toBeGreaterThan(0);
    for (const m of list) expect(m.geometry.getAttribute('position').count).toBeGreaterThan(0);
  });

  it.each(KINDS)('%s is a handful of draw calls, merged by material', (kind) => {
    const def = defOf(kind);
    // One mesh per Pin (its lead or pin), a few per finish, and the LEDs.
    expect(meshes(build(kind)).length).toBeLessThanOrEqual(def.pins.length + 22);
  });

  it.each(KINDS)('%s stays inside the triangle budget', (kind) => {
    expect(triangles(build(kind))).toBeLessThan(60_000);
  });

  it.each(KINDS)('%s has a lit LED mesh for each of its lights', (kind) => {
    const def = defOf(kind);
    const object = build(kind);
    for (const light of def.lights ?? []) {
      const [lens] = named(object, `light:${light.primitive}`);
      expect(lens, light.primitive).toBeInstanceOf(Mesh);
    }
  });

  it('the LEDs are the ones on the real boards', () => {
    expect(named(build('tp4056Module'), 'light:chrgLed')).toHaveLength(1);
    expect(named(build('tp4056Module'), 'light:stdbyLed')).toHaveLength(1);
    expect(named(build('lm2596Module'), 'light:led')).toHaveLength(1);
    expect(named(build('mb102Module'), 'light:led')).toHaveLength(1);
  });
});

describe('the Pentawatt amplifier', () => {
  it('stands on a lead into the Hole of every Pin', () => {
    const def = defOf('pentawatt');
    const object = build('pentawatt');
    expect([...pinsWithLeads(object)].sort()).toEqual(def.pins.map((p) => p.id).sort());
    for (const pin of def.pins) {
      const [leg] = named(object, `leg-${pin.id}`);
      const b = boundsOf(leg!);
      expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
      expect((b.min.z + b.max.z) / 2).toBeCloseTo(pin.offset.z * PITCH_MM, 3);
      expect(b.min.y).toBeLessThan(-2);
      const { attach } = pinLeadMeshes(object, pin.id)[0]!.userData.pinLead as PinLead;
      // The lead's top, where it leaves the formed part, never its end in the Hole.
      expect(attach[1]).toBeGreaterThan(0);
    }
  });

  it('has the datasheet body: 10.4 wide, 9.2 tall, standing clear of the board', () => {
    const body = finishBounds(build('pentawatt'), (m) => m === moulded(0x18181a, 0.5));
    expect(body.max.x - body.min.x).toBeCloseTo(10.4, 0);
    expect(Math.abs(body.max.x - body.min.x - 10.4)).toBeLessThan(0.1);
    expect(Math.abs(body.max.y - body.min.y - 9.2)).toBeLessThan(0.1);
    expect(body.min.y).toBeGreaterThan(3);
    // Centred over the middle lead.
    expect((body.min.x + body.max.x) / 2).toBeCloseTo(2 * PITCH_MM, 3);
  });

  it('its leads leave the body at a 1.7 mm pitch and fan out onto the 2.54 mm Holes', () => {
    const object = build('pentawatt');
    const leads = meshes(object).find((m) => m.name === 'body' && m.material === tin())!;
    const body = finishBounds(object, (m) => m === moulded(0x18181a, 0.5));
    // Lead centres where they leave the shoulders under the body, in the lead plane z = 0.
    const position = leads.geometry.getAttribute('position');
    const xs: number[] = [];
    for (let i = 0; i < position.count; i++) {
      const y = position.getY(i);
      const z = position.getZ(i);
      if (Math.abs(y - (body.min.y - 0.9)) < 0.02 && Math.abs(z) < 0.3) xs.push(position.getX(i));
    }
    // Each lead's two edges (0.85 mm apart), lead by lead along x.
    const edges = [...new Set(xs.map((x) => Math.round(x * 1000) / 1000))].sort((a, b) => a - b);
    expect(edges).toHaveLength(10);
    const centres = [0, 1, 2, 3, 4].map((i) => (edges[2 * i]! + edges[2 * i + 1]!) / 2);
    for (let i = 0; i < 5; i++) expect(edges[2 * i + 1]! - edges[2 * i]!).toBeCloseTo(0.85, 2);
    expect(centres).toHaveLength(5);
    for (let i = 1; i < 5; i++) expect(centres[i]! - centres[i - 1]!).toBeCloseTo(1.7, 1);
  });
});

describe('the Bench power modules', () => {
  const bench = KINDS.filter((k) => k !== 'pentawatt' && k !== 'mb102Module');

  it.each(bench)('%s takes Wires at the top of a header pin at every Pin', (kind) => {
    const def = defOf(kind);
    expect(def.mount).toBe('bench');
    const object = build(kind);
    const height = benchWireHeight(def);
    for (const pin of def.pins) {
      const [socket] = named(object, `socket-${pin.id}`);
      expect(socket, pin.id).toBeDefined();
      const b = boundsOf(socket!);
      expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
      expect((b.min.z + b.max.z) / 2).toBeCloseTo(pin.offset.z * PITCH_MM, 3);
      expect(Math.abs(b.max.y - height)).toBeLessThan(0.05);
    }
  });

  it.each(bench)('%s lies on its header pins’ tails, nothing under the Bench', (kind) => {
    const object = build(kind);
    expect(boundsOf(object).min.y).toBeGreaterThan(-0.001);
    const mask = finishBounds(object, (m) => m.name.startsWith('mask:'));
    expect(mask.min.y).toBeCloseTo(BOARD_HEIGHTS.benchStandoff, 3);
  });

  it.each(Object.entries(BOARD_SIZES))('%s board is its real size', (kind, [w, d]) => {
    const mask = finishBounds(build(kind), (m) => m.name.startsWith('mask:'));
    expect(Math.abs(mask.max.x - mask.min.x - w)).toBeLessThan(0.5);
    expect(Math.abs(mask.max.z - mask.min.z - d)).toBeLessThan(0.5);
  });

  it.each(Object.keys(BOARD_SIZES))('%s board holds every Pin', (kind) => {
    const def = defOf(kind);
    const mask = finishBounds(build(kind), (m) => m.name.startsWith('mask:'));
    for (const pin of def.pins) {
      expect(pin.offset.x * PITCH_MM).toBeGreaterThan(mask.min.x + 1);
      expect(pin.offset.x * PITCH_MM).toBeLessThan(mask.max.x - 1);
      expect(pin.offset.z * PITCH_MM).toBeGreaterThan(mask.min.z + 1);
      expect(pin.offset.z * PITCH_MM).toBeLessThan(mask.max.z - 1);
    }
  });

  it("the TP4056's USB-C socket overhangs its input end", () => {
    const object = build('tp4056Module');
    const mask = finishBounds(object, (m) => m.name.startsWith('mask:'));
    const shell = finishBounds(object, (m) => m === nickel());
    expect(shell.min.x).toBeLessThan(mask.min.x);
    expect(shell.min.x).toBeGreaterThan(mask.min.x - 1.5);
  });
});

describe('the MB102 breadboard supply', () => {
  it('stands on a pin into every rail Hole, its board across the breadboard', () => {
    const def = defOf('mb102Module');
    const object = build('mb102Module');
    expect([...pinsWithLeads(object)].sort()).toEqual(def.pins.map((p) => p.id).sort());
    for (const pin of def.pins) {
      const [leg] = named(object, `leg-${pin.id}`);
      const b = boundsOf(leg!);
      expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
      expect((b.min.z + b.max.z) / 2).toBeCloseTo(pin.offset.z * PITCH_MM, 3);
      expect(b.min.y).toBeLessThan(-2);
    }
    const mask = finishBounds(object, (m) => m.name.startsWith('mask:'));
    expect(mask.min.y).toBeCloseTo(BOARD_HEIGHTS.breadboardHeader, 3);
  });

  it('puts each rail jumper on the column of its Setting', () => {
    const cache = new GeometryCache();
    const def = defOf('mb102Module');
    const capX = (settings: Record<string, string>, side: 'top' | 'bottom') => {
      const object = componentTemplate(cache, def, settings);
      const caps = named(object, `jumper-${side}`);
      expect(caps.length).toBeGreaterThan(0);
      const box = new Box3();
      for (const c of caps) box.union(boundsOf(c));
      return (box.min.x + box.max.x) / 2;
    };
    const five = capX({ topRail: '5V', bottomRail: '5V' }, 'top');
    expect(capX({ topRail: 'off' }, 'top') - five).toBeCloseTo(PITCH_MM, 3);
    expect(capX({ topRail: '3.3V' }, 'top') - five).toBeCloseTo(2 * PITCH_MM, 3);
    expect(capX({ bottomRail: '3.3V' }, 'bottom') - capX({}, 'bottom')).toBeCloseTo(
      2 * PITCH_MM,
      3,
    );
    // The top jumper doesn't move with the bottom rail's Setting.
    expect(capX({ bottomRail: '3.3V' }, 'top')).toBeCloseTo(five, 3);
    expect(RAIL_POSITIONS).toEqual(['5V', 'off', '3.3V']);
  });

  it("the power switch's stem is latched down while on", () => {
    const stemTop = (on: boolean) =>
      boundsOf(named(build('mb102Module', { on }), 'switch-stem')[0]!).max.y;
    expect(stemTop(false) - stemTop(true)).toBeCloseTo(MB102_STEM.off - MB102_STEM.on, 3);
  });
});

describe('printed markings and silkscreen', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['pentawatt', 1],
    ['pam8403Module', 2],
    ['tp4056Module', 5],
    ['mt3608Module', 5],
    ['lm2596Module', 7],
    ['mb102Module', 6],
  ] as const)('%s carries its part numbers and silkscreen', (kind, count) => {
    vi.stubGlobal('document', fakeDocument());
    expect(named(build(kind), 'marking').length).toBeGreaterThanOrEqual(count);
  });
});
