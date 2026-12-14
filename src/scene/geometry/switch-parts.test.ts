import { describe, expect, it } from 'vitest';
import { Box3, Mesh, type Object3D } from 'three/webgpu';
import { PITCH_MM, benchWireHeight, switchPartComponents } from '../../model';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { pinsWithLeads } from './pin-leads';
import { LATCH_PREFIX, SELECTOR_KNOB, STEP_PREFIX, THUMBWHEEL_DRUM } from './switch-parts';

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

const build = (id: string) =>
  componentTemplate(
    new GeometryCache(),
    switchPartComponents.find((d) => d.id === id)!,
  );

const triangles = (o: Object3D) => {
  let n = 0;
  o.traverse((c) => {
    if (!(c instanceof Mesh)) return;
    const g = c.geometry;
    n += (g.index ? g.index.count : g.attributes.position!.count) / 3;
  });
  return n;
};

const meshes = (o: Object3D) => {
  let n = 0;
  o.traverse((c) => {
    if (c instanceof Mesh) n += 1;
  });
  return n;
};

describe('switch part models (#289)', () => {
  it.each(switchPartComponents.map((d) => [d.id, d] as const))(
    '%s builds within its mesh and triangle budget',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      expect(meshes(object)).toBeGreaterThan(3);
      expect(meshes(object)).toBeLessThan(60);
      expect(triangles(object)).toBeLessThan(60_000);
    },
  );

  it.each(switchPartComponents.filter((d) => d.mount === 'bench').map((d) => [d.id, d] as const))(
    '%s takes Wires at its wire height, at every Pin',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      const height = benchWireHeight(def);
      for (const pin of def.pins) {
        const [terminal] = named(object, `terminal:${pin.id}`);
        expect(terminal, pin.id).toBeDefined();
        const b = boundsOf(terminal!);
        expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
        expect((b.min.z + b.max.z) / 2).toBeCloseTo(pin.offset.z * PITCH_MM, 3);
        expect(Math.abs(b.max.y - height)).toBeLessThan(0.05);
      }
    },
  );

  it('the thumbwheel stands on a leg into the Hole of every Pin', () => {
    const def = switchPartComponents.find((d) => d.id === 'bcd-thumbwheel')!;
    const object = componentTemplate(new GeometryCache(), def);
    expect([...pinsWithLeads(object)].sort()).toEqual(def.pins.map((p) => p.id).sort());
    for (const pin of def.pins) {
      const b = boundsOf(named(object, `leg-${pin.id}`)[0]!);
      expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
      expect((b.min.z + b.max.z) / 2).toBeCloseTo(pin.offset.z * PITCH_MM, 3);
      expect(b.min.y).toBeLessThan(-2);
    }
  });

  it("the selector's knob turns about the shaft, its pointer towards way 1", () => {
    const object = build('rotary-selector-switch');
    const knob = object.getObjectByName(SELECTOR_KNOB)!;
    expect(knob).toBeInstanceOf(Mesh);
    expect(knob.position.x).toBe(0);
    expect(knob.position.z).toBe(0);
    expect(knob.userData.noBatch).toBe(true);
    // Everything on the knob is named like it, so a press anywhere on it turns it.
    knob.traverse((c) => expect(c.name).toBe(SELECTOR_KNOB));
    const pointer = knob.children[0] as Mesh;
    pointer.geometry.computeBoundingBox();
    const b = pointer.geometry.boundingBox!;
    expect((b.min.z + b.max.z) / 2).toBeLessThan(-3);
    expect(Math.abs((b.min.x + b.max.x) / 2)).toBeLessThan(0.01);
  });

  it("the thumbwheel's drum turns about x, with + and − buttons", () => {
    const object = build('bcd-thumbwheel');
    const drum = object.getObjectByName(THUMBWHEEL_DRUM) as Mesh;
    expect(drum).toBeInstanceOf(Mesh);
    expect(drum.userData.noBatch).toBe(true);
    drum.geometry.computeBoundingBox();
    const b = drum.geometry.boundingBox!;
    // Centred on its axle (the object's origin), along x.
    expect(b.min.y + b.max.y).toBeCloseTo(0, 3);
    expect(b.min.z + b.max.z).toBeCloseTo(0, 3);
    expect(b.max.x - b.min.x).toBeGreaterThan(b.max.y - b.min.y - 6);
    expect(named(object, `${STEP_PREFIX}digit:1`)).toHaveLength(1);
    expect(named(object, `${STEP_PREFIX}digit:-1`)).toHaveLength(1);
    const plus = boundsOf(named(object, `${STEP_PREFIX}digit:1`)[0]!);
    const minus = boundsOf(named(object, `${STEP_PREFIX}digit:-1`)[0]!);
    expect(plus.min.y).toBeGreaterThan(drum.position.y);
    expect(minus.max.y).toBeLessThan(drum.position.y);
  });

  it("the emergency stop's mushroom head latches down", () => {
    const object = build('emergency-stop');
    const [head] = named(object, `${LATCH_PREFIX}stopped`);
    expect(head).toBeInstanceOf(Mesh);
    expect(head!.userData.latch).toEqual({ stimulus: 'stopped', depth: expect.any(Number) });
    expect(head!.userData.latch.depth).toBeGreaterThan(0);
    expect(head!.userData.noBatch).toBe(true);
    expect(head!.position.y).toBe(0);
  });

  it.each(['pressure-mat', 'footswitch'])('the %s is held down by press:pressed', (id) => {
    const object = build(id);
    const [part] = named(object, 'press:pressed');
    expect(part).toBeInstanceOf(Mesh);
    expect(part!.userData.press).toEqual({ stimulus: 'pressed', depth: expect.any(Number) });
    expect(part!.userData.press.depth).toBeGreaterThan(0);
    expect(part!.userData.noBatch).toBe(true);
  });

  it.each([
    // The part's footprint across x and along z (mm), to its real size (ADR-0101).
    ['emergency-stop', `${LATCH_PREFIX}stopped`, 40, 40],
    ['emergency-stop', 'box', 72, 72],
    ['pressure-mat', 'press:pressed', 284, 184],
    ['footswitch', 'press:pressed', 84, 131],
  ] as const)('the %s stands on a trainer board, its %s its real size', (id, name, w, d) => {
    const object = build(id);
    expect(named(object, 'board').length).toBeGreaterThan(0);
    const box = new Box3();
    for (const m of named(object, name)) if (m instanceof Mesh) box.union(boundsOf(m));
    expect(box.max.x - box.min.x).toBeCloseTo(w, -0.5);
    if (name !== 'box') expect(box.max.z - box.min.z).toBeCloseTo(d, -0.5);
  });

  it('nothing goes through the Bench, but the thumbwheel legs', () => {
    for (const def of switchPartComponents) {
      const object = componentTemplate(new GeometryCache(), def);
      object.traverse((c) => {
        if (!(c instanceof Mesh) || c.name.startsWith('leg-')) return;
        expect(boundsOf(c).min.y, `${def.id} ${c.name}`).toBeGreaterThan(-0.2);
      });
    }
  });
});
