import { describe, expect, it } from 'vitest';
import { Box3, Group, Mesh, type Object3D } from 'three/webgpu';
import {
  ACTUATOR_STROKES,
  BODY_Z,
  PITCH_MM,
  bigActuatorComponents,
  type ComponentDefinition,
} from '../../model';
import { actuatorLayout } from './big-actuators';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { pinsWithLeads } from './pin-leads';

/** The #288 motors and actuators: legs in every Hole, moving parts, real sizes. */

const def = (id: string): ComponentDefinition => bigActuatorComponents.find((d) => d.id === id)!;
const build = (id: string, settings = {}) =>
  componentTemplate(new GeometryCache(), def(id), settings);

const named = (o: Object3D, name: string): Object3D[] => {
  const out: Object3D[] = [];
  o.traverse((c) => {
    if (c.name === name) out.push(c);
  });
  return out;
};

const meshes = (o: Object3D): Mesh[] => {
  const out: Mesh[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh) out.push(c);
  });
  return out;
};

/** The world bounds of every object called `name`. */
const boundsOf = (o: Object3D, name: string) => {
  o.updateMatrixWorld(true);
  const box = new Box3();
  for (const part of named(o, name)) box.union(new Box3().setFromObject(part));
  return box;
};

const size = (b: Box3): [number, number, number] => [
  b.max.x - b.min.x,
  b.max.y - b.min.y,
  b.max.z - b.min.z,
];

const triangles = (o: Object3D) =>
  meshes(o).reduce((n, m) => {
    const g = m.geometry;
    return n + (g.index ? g.index.count : g.getAttribute('position').count) / 3;
  }, 0);

describe('big actuator models (#288)', () => {
  it.each(bigActuatorComponents.map((d) => [d.id, d] as const))(
    '%s builds, with a leg into the Hole of every Pin',
    (_, d) => {
      const object = componentTemplate(new GeometryCache(), d);
      expect(meshes(object).length).toBeGreaterThan(3);
      expect([...pinsWithLeads(object)].sort()).toEqual(d.pins.map((p) => p.id).sort());
      for (const pin of d.pins) {
        const [leg] = named(object, `leg-${pin.id}`);
        expect(leg, pin.id).toBeDefined();
        const b = new Box3().setFromObject(leg!);
        expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
        expect((b.min.z + b.max.z) / 2).toBeCloseTo(pin.offset.z * PITCH_MM, 3);
        expect(b.min.y).toBeLessThan(-2);
      }
    },
  );

  it.each(bigActuatorComponents.map((d) => [d.id, d] as const))(
    '%s stays within budget: a handful of draw calls, merged by material',
    (_, d) => {
      for (const settings of [{}, { propeller: '8x4.5' }, { stroke: '200' }] as Record<
        string,
        string
      >[]) {
        const object = componentTemplate(new GeometryCache(), d, settings);
        // A leg per Pin, a wire per conductor, and a few meshes per material.
        expect(meshes(object).length).toBeLessThanOrEqual(2 * d.pins.length + 30);
        expect(triangles(object)).toBeLessThan(150_000);
      }
    },
  );

  it.each(['brushless-motor', 'pc-fan-4pin', 'peristaltic-pump'])(
    '%s has a shaft group that turns about y, kept out of the batches',
    (id) => {
      const [shaft] = named(build(id), 'shaft');
      expect(shaft).toBeInstanceOf(Group);
      const parts = meshes(shaft!);
      expect(parts.length).toBeGreaterThan(0);
      for (const m of parts) expect(m.userData.noBatch).toBe(true);
    },
  );

  it('the outrunner has a Ø27.5 mm bell, and an 8 inch propeller only when set', () => {
    const bare = build('brushless-motor');
    const [bx, , bz] = size(boundsOf(bare, 'bell'));
    expect(bx).toBeCloseTo(27.5, 0);
    expect(bz).toBeCloseTo(27.5, 0);
    expect(named(bare, 'propeller')).toHaveLength(0);
    const fitted = build('brushless-motor', { propeller: '8x4.5' });
    const [px, , pz] = size(boundsOf(fitted, 'propeller'));
    // 203 mm tip to tip, turning about the bell's axis.
    expect(Math.max(px, pz)).toBeGreaterThan(200);
    expect(Math.max(px, pz)).toBeLessThan(206);
    const shaft = named(fitted, 'shaft')[0]!;
    expect(named(shaft, 'propeller').length).toBeGreaterThan(0);
  });

  it('the fan is 120 × 120 × 25 mm, lying flat behind its plug', () => {
    const b = boundsOf(build('pc-fan-4pin'), 'body');
    const [x, y, z] = size(b);
    expect(x).toBeCloseTo(120, 0);
    expect(y).toBeCloseTo(25, 0);
    expect(z).toBeCloseTo(120, 0);
    expect(b.min.z).toBeGreaterThan(5);
    expect(b.min.y).toBeCloseTo(-9, 1);
  });

  it('the ESC is about 45 × 9 × 24 mm on the Bench', () => {
    const [x, y, z] = size(boundsOf(build('esc-30a'), 'body'));
    expect(Math.abs(x - 45)).toBeLessThan(0.5);
    expect(Math.abs(y - 9)).toBeLessThan(0.5);
    expect(Math.abs(z - 24)).toBeLessThan(0.5);
  });

  it("the linear actuator's rod starts retracted at baseX, and its body grows with the stroke", () => {
    const lengths = ACTUATOR_STROKES.map((stroke) => {
      const object = build('linear-actuator', { stroke });
      const [rod] = named(object, 'rod');
      expect(rod).toBeInstanceOf(Group);
      expect(rod!.userData.baseX).toBe(rod!.position.x);
      expect(rod!.userData.baseX).toBe(actuatorLayout(Number(stroke)).baseX);
      for (const m of meshes(rod!)) expect(m.userData.noBatch).toBe(true);
      const [x, , z] = size(boundsOf(object, 'body'));
      // About Ø30 mm motor beside the tube.
      expect(z).toBeGreaterThan(60);
      return x;
    });
    // Body ≈ stroke + about 100 mm.
    ACTUATOR_STROKES.forEach((stroke, i) =>
      expect(Math.abs(lengths[i]! - (Number(stroke) + 94))).toBeLessThan(1),
    );
  });

  it.each([
    ['solenoid-valve', { x: 0, y: 2, z: 0 }],
    ['solenoid-lock', { x: -6, y: 0, z: 0 }],
  ] as const)('%s has a plunger that moves by its travel', (id, travel) => {
    const [plunger] = named(build(id), 'plunger');
    expect(plunger).toBeInstanceOf(Group);
    expect(plunger!.userData.travel).toEqual(travel);
    expect(meshes(plunger!).length).toBeGreaterThan(0);
  });

  it('the valve is about 84 mm port to port, the lock 55 × 27 × 41 mm', () => {
    const [vx] = size(boundsOf(build('solenoid-valve'), 'body'));
    expect(Math.abs(vx - 84)).toBeLessThan(1);
    const [lx, ly, lz] = size(boundsOf(build('solenoid-lock'), 'body'));
    expect(Math.abs(lx - 55)).toBeLessThan(0.5);
    expect(Math.abs(ly - 27)).toBeLessThan(0.5);
    expect(Math.abs(lz - 41)).toBeLessThan(0.5);
  });

  it('the pump head is about 52 × 40 mm, face up', () => {
    const [x, , z] = size(boundsOf(build('peristaltic-pump'), 'body'));
    expect(Math.abs(x - 52)).toBeLessThan(0.5);
    expect(Math.abs(z - 40)).toBeLessThan(0.5);
  });

  it('the DRV2605 breakout board is about 18 × 20 mm', () => {
    const [x, , z] = size(boundsOf(build('drv2605-haptic'), 'body'));
    expect(Math.abs(x - 17.8)).toBeLessThan(0.5);
    expect(Math.abs(z - 20.3)).toBeLessThan(0.5);
  });

  it.each([
    ['peltier-module', [40, 3.8, 40]],
    ['usb-heating-pad', [100, 2.6, 80]],
  ] as const)('%s is centred where it warms from, at its real size', (id, dims) => {
    const d = def(id);
    const b = boundsOf(build(id), 'body');
    const centre = d.warmsNearby!.centre!;
    expect(centre).toEqual({ x: PITCH_MM / 2, z: BODY_Z });
    expect(Math.abs((b.min.x + b.max.x) / 2 - centre.x)).toBeLessThan(1);
    expect(Math.abs((b.min.z + b.max.z) / 2 - centre.z)).toBeLessThan(1);
    size(b).forEach((v, i) => expect(Math.abs(v - dims[i]!)).toBeLessThan(0.5));
  });
});
