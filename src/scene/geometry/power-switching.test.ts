import { describe, expect, it } from 'vitest';
import { Box3, Mesh, MeshStandardNodeMaterial, Vector3, type Object3D } from 'three/webgpu';
import { PITCH_MM, definitions, type ComponentDefinition } from '../../model';
import { goldPlate, tin } from '../materials';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { pinLeadMeshes, pinsWithLeads } from './pin-leads';
import { PACKAGE_MM, POWER_SWITCHING_BUILDERS, lotCode, markingLines } from './power-switching';

/** The discrete FETs' and thyristors' models (#271, #272, ADR-0101). */

const IDS = [
  '2n7000-mosfet',
  'bs170-mosfet',
  'j201-jfet',
  '2n5457-jfet',
  'irlz44n-mosfet',
  'irf540n-mosfet',
  'irf9540-mosfet',
  'ao3400-breakout',
  'c106-scr',
  'bt136-triac',
  'db3-diac',
  '2n2646-ujt',
  'moc3021-opto-triac',
] as const;
const defs = IDS.map((id) => definitions.requireComponent(id));
const ours = defs.filter((d) => d.geometry.kind in POWER_SWITCHING_BUILDERS);
const build = (def: ComponentDefinition) => componentTemplate(new GeometryCache(), def);

const meshes = (o: Object3D): Mesh[] => {
  const out: Mesh[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh) out.push(c);
  });
  return out;
};
const boundsOf = (o: Object3D) => {
  o.updateMatrixWorld(true);
  return new Box3().setFromObject(o);
};
const sizeOf = (o: Object3D) => boundsOf(o).getSize(new Vector3());
const named = (o: Object3D, name: string) => meshes(o).filter((m) => m.name === name);
const triangles = (o: Object3D) =>
  meshes(o).reduce((n, m) => n + m.geometry.getAttribute('position').count / 3, 0);
/** The centre (x, z) of the slice of a leg within 0.3 mm of its bottom (`end` 'top': its top). */
const endOf = (leg: Mesh, end: 'bottom' | 'top' = 'bottom') => {
  const pos = leg.geometry.getAttribute('position');
  const v = new Vector3();
  const sign = end === 'bottom' ? 1 : -1;
  let edge = Infinity;
  for (let i = 0; i < pos.count; i++) edge = Math.min(edge, sign * v.fromBufferAttribute(pos, i).y);
  const slice = new Box3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    if (sign * v.y <= edge + 0.3) slice.expandByPoint(v);
  }
  const c = slice.getCenter(new Vector3());
  return { x: c.x, z: c.z, y: sign * edge };
};

describe('FET and thyristor models (#271, #272)', () => {
  it('every one of the 13 parts has a builder, and 12 of them are new packages', () => {
    for (const def of defs) expect(() => build(def), def.id).not.toThrow();
    expect(ours).toHaveLength(12);
  });

  it.each(ours.map((d) => [d.id, d] as const))(
    '%s has one leg named for each Pin, down into its Hole',
    (_, def) => {
      const object = build(def);
      expect([...pinsWithLeads(object)].sort()).toEqual(def.pins.map((p) => p.id).sort());
      for (const pin of def.pins) {
        const legs = named(object, `leg-${pin.id}`);
        expect(legs, pin.id).toHaveLength(1);
        expect(pinLeadMeshes(object, pin.id)).toEqual(legs);
        const bottom = endOf(legs[0]!);
        expect(bottom.x).toBeCloseTo(pin.offset.x * PITCH_MM, 2);
        expect(bottom.z).toBeCloseTo(pin.offset.z * PITCH_MM, 2);
        expect(bottom.y).toBeLessThan(-2.5);
        expect([tin(), goldPlate()]).toContain(legs[0]!.material);
      }
    },
  );

  it.each(ours.map((d) => [d.id, d] as const))(
    '%s is a handful of draw calls and few triangles, in real finishes',
    (_, def) => {
      const object = build(def);
      const list = meshes(object);
      expect(list.length).toBeLessThanOrEqual(def.pins.length + 12);
      expect(triangles(object)).toBeLessThan(40_000);
      for (const m of list) {
        // Every finish is a lit PBR material from materials.ts (they are all named there).
        expect(m.material).toBeInstanceOf(MeshStandardNodeMaterial);
        expect((m.material as MeshStandardNodeMaterial).name).not.toBe('');
      }
    },
  );

  it.each(ours.map((d) => [d.id, d] as const))(
    '%s is marked with its part number and a lot code',
    (_, def) => {
      const lines = markingLines(def);
      expect(lines[0]).toBe(def.geometry.params?.label);
      if (def.geometry.kind !== 'sot23Breakout') expect(lines[1]).toMatch(/^\d{4} [A-Z]$/);
    },
  );

  it('the lot code is stable for a part number', () => {
    expect(lotCode('IRLZ44N')).toBe(lotCode('IRLZ44N'));
    expect(lotCode('IRLZ44N')).not.toBe(lotCode('IRF540N'));
  });
});

describe('package sizes match their JEDEC outlines to 0.1 mm', () => {
  const body = (id: string) => named(build(definitions.requireComponent(id)), 'body');

  it('the outline sizes sit inside the JEDEC ranges', () => {
    const inRange = (v: number, lo: number, hi: number) => {
      expect(v).toBeGreaterThanOrEqual(lo);
      expect(v).toBeLessThanOrEqual(hi);
    };
    const { to92, to220, to126, to18, sot23, do35 } = PACKAGE_MM;
    inRange(to92.w, 4.45, 5.2);
    inRange(to92.d, 3.18, 4.19);
    inRange(to92.h, 4.32, 5.33);
    inRange(to220.w, 9.66, 10.66);
    inRange(to220.body, 8.38, 9.4);
    inRange(to220.d, 4.06, 4.83);
    inRange(to220.tab, 1.14, 1.4);
    inRange(to220.hole, 3.6, 3.8);
    inRange(to126.w, 7.4, 7.8);
    inRange(to126.h, 10.5, 11.1);
    inRange(to126.hole, 3.0, 3.2);
    inRange(to18.flange, 5.31, 5.84);
    inRange(to18.cap, 4.52, 4.95);
    inRange(to18.h, 4.32, 5.33);
    inRange(sot23.w, 2.8, 3.04);
    inRange(do35.len, 3.0, 4.0);
    inRange(do35.dia, 1.5, 2.0);
    inRange(do35.lead, 0.46, 0.56);
  });

  it('a TO-92 body is its datasheet width, depth and height', () => {
    const [b] = body('2n7000-mosfet');
    const s = sizeOf(b!);
    expect(s.x).toBeCloseTo(PACKAGE_MM.to92.w, 1);
    expect(s.z).toBeCloseTo(PACKAGE_MM.to92.d, 1);
    expect(s.y).toBeCloseTo(PACKAGE_MM.to92.h, 1);
  });

  it('a TO-220 is 10.16 wide, its body 9.15 tall, 4.5 deep with the tab, 15.5 tall with it', () => {
    const object = build(definitions.requireComponent('irlz44n-mosfet'));
    const b = sizeOf(named(object, 'body')[0]!);
    expect(b.x).toBeCloseTo(PACKAGE_MM.to220.w, 1);
    expect(b.y).toBeCloseTo(PACKAGE_MM.to220.body, 1);
    const [tab] = named(object, 'tab');
    const t = sizeOf(tab!);
    expect(t.y).toBeCloseTo(PACKAGE_MM.to220.overall, 1);
    expect(t.z).toBeCloseTo(PACKAGE_MM.to220.tab, 1);
    const all = new Box3().union(boundsOf(named(object, 'body')[0]!)).union(boundsOf(tab!));
    expect(all.max.z - all.min.z).toBeCloseTo(PACKAGE_MM.to220.d, 1);
  });

  it("a TO-220's tab is tagged with the Pin it is joined to", () => {
    for (const [id, pin] of [
      ['irf540n-mosfet', 'drain'],
      ['bt136-triac', 'mt2'],
    ] as const) {
      const [tab] = named(build(definitions.requireComponent(id)), 'tab');
      expect(tab!.userData.joinedTo).toBe(pin);
    }
  });

  it('a TO-126 is 7.6 × 10.8 × 2.7', () => {
    const s = sizeOf(body('c106-scr')[0]!);
    expect(s.x).toBeCloseTo(PACKAGE_MM.to126.w, 1);
    expect(s.y).toBeCloseTo(PACKAGE_MM.to126.h, 1);
    expect(s.z).toBeCloseTo(PACKAGE_MM.to126.d, 1);
  });

  it('the TO-126 legs leave the body at 2.28 mm and are formed to the 2.54 mm grid', () => {
    const object = build(definitions.requireComponent('c106-scr'));
    const tops = ['cathode', 'anode', 'gate'].map(
      (id) => endOf(named(object, `leg-${id}`)[0]!, 'top').x,
    );
    expect(tops[1]! - tops[0]!).toBeCloseTo(PACKAGE_MM.to126.pitch, 2);
    expect(tops[2]! - tops[1]!).toBeCloseTo(PACKAGE_MM.to126.pitch, 2);
  });

  it('a TO-18 can is its flange across (with the tab out past it) and its height tall', () => {
    const s = sizeOf(body('2n2646-ujt')[0]!);
    expect(s.y).toBeCloseTo(PACKAGE_MM.to18.h, 1);
    // The tab reaches 0.9 mm past the flange at 45°, so the can is wider than its flange.
    expect(s.x).toBeGreaterThan(PACKAGE_MM.to18.flange);
    expect(s.x).toBeLessThan(PACKAGE_MM.to18.flange + PACKAGE_MM.to18.tabOut);
  });

  it('the breakout carries a SOT-23 of 2.9 × 1.3 mm on its board, with a 3-pin header', () => {
    const object = build(definitions.requireComponent('ao3400-breakout'));
    const chip = named(object, 'chip');
    // The moulded body is the chip mesh in moulded epoxy (the others are its tinned leads).
    const moulded = chip.find((m) => (m.material as { name: string }).name.startsWith('moulded'));
    const s = sizeOf(moulded!);
    expect(s.x).toBeCloseTo(PACKAGE_MM.sot23.w, 1);
    expect(s.z).toBeCloseTo(PACKAGE_MM.sot23.d, 1);
    expect(s.y).toBeCloseTo(PACKAGE_MM.sot23.h, 1);
    expect(named(object, 'header').length).toBeGreaterThan(0);
  });

  it('the DIAC is a DO-35 glass body with no cathode band', () => {
    const object = build(definitions.requireComponent('db3-diac'));
    const s = sizeOf(named(object, 'body')[0]!);
    expect(s.x).toBeCloseTo(PACKAGE_MM.do35.len, 1);
    expect(s.y).toBeCloseTo(PACKAGE_MM.do35.dia, 1);
    expect(s.z).toBeCloseTo(PACKAGE_MM.do35.dia, 1);
    expect(named(object, 'band')).toEqual([]);
    expect(named(object, 'inside').length).toBeGreaterThan(0);
  });
});
