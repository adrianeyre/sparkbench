import { describe, expect, it } from 'vitest';
import { Box3, Mesh, type Object3D } from 'three/webgpu';
import {
  PITCH_MM,
  TERMINAL_HEIGHT,
  definitions,
  householdFittingComponents,
  type Settings,
} from '../../model';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { modelReport } from '../model-audit';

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

const triangles = (o: Object3D) => {
  let n = 0;
  o.traverse((c) => {
    if (!(c instanceof Mesh)) return;
    const g = c.geometry;
    n += (g.index ? g.index.count : g.attributes.position!.count) / 3;
  });
  return n;
};

const meshCount = (o: Object3D) => {
  let n = 0;
  o.traverse((c) => {
    if (c instanceof Mesh) n += 1;
  });
  return n;
};

/** The `light:<primitive>` meshes each fitting must have, for the lights it declares. */
const defaults = (def: { settings: Record<string, { default: unknown }> }): Settings =>
  Object.fromEntries(Object.entries(def.settings).map(([k, v]) => [k, v.default])) as Settings;

const lightsOf = (id: string) =>
  householdFittingComponents.find((d) => d.id === id)!.lights?.map((l) => l.primitive) ?? [];

describe('household fitting models (#291)', () => {
  it.each(householdFittingComponents.map((d) => [d.id, d] as const))(
    '%s builds within its mesh and triangle budget, a terminal at every Pin',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      expect(meshCount(object)).toBeLessThan(120);
      expect(triangles(object)).toBeLessThan(80_000);
      for (const pin of def.pins) {
        const [terminal] = named(object, `terminal:${pin.id}`);
        expect(terminal, pin.id).toBeDefined();
        const b = boundsOf(terminal!);
        expect(b.max.y).toBeCloseTo(TERMINAL_HEIGHT, 3);
        expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
        expect((b.min.z + b.max.z) / 2).toBeCloseTo(pin.offset.z * PITCH_MM, 3);
      }
    },
  );

  it.each([
    ['smoke-alarm', ['supply', 'ledResistor']],
    ['fused-spur', ['neon']],
  ] as const)('the %s has a glowing lens for each of its lights', (id, lights) => {
    const def = definitions.requireComponent(id);
    const object = componentTemplate(new GeometryCache(), def);
    for (const light of lights) {
      const [lens] = named(object, `light:${light}`);
      expect(lens, light).toBeInstanceOf(Mesh);
    }
  });

  it('every light a fitting declares has a mesh to glow', () => {
    for (const def of householdFittingComponents) {
      const object = componentTemplate(new GeometryCache(), def);
      for (const light of lightsOf(def.id))
        expect(named(object, `light:${light}`), `${def.id} ${light}`).toHaveLength(1);
    }
  });

  it('each fitting has its own parts', () => {
    const cache = new GeometryCache();
    const has = (id: string, name: string) =>
      named(componentTemplate(cache, definitions.requireComponent(id)), name).length > 0;
    expect(has('smoke-alarm', 'alarm')).toBe(true);
    expect(has('fused-spur', 'fuse-carrier')).toBe(true);
    expect(has('fused-spur', 'spur')).toBe(true);
    expect(has('usb-wall-socket', 'socket')).toBe(true);
    expect(has('ceiling-rose', 'rose')).toBe(true);
    expect(has('contactor', 'housing')).toBe(true);
    expect(has('immersion-heater', 'element')).toBe(true);
    expect(has('immersion-heater', 'thermostat')).toBe(true);
    expect(has('immersion-heater', 'reset')).toBe(true);
    expect(has('shaver-socket', 'plate')).toBe(true);
  });

  it.each([
    // The accessory's footprint across x and along z (mm), to its real size (ADR-0101).
    ['smoke-alarm', 'alarm', 120, 120],
    ['fused-spur', 'spur', 86, 86],
    ['usb-wall-socket', 'socket', 86, 86],
    ['ceiling-rose', 'rose', 85, 85],
    ['shaver-socket', 'plate', 146, 86],
  ] as const)('the %s is its real size', (id, name, w, d) => {
    const object = componentTemplate(new GeometryCache(), definitions.requireComponent(id));
    const box = new Box3();
    for (const m of named(object, name)) box.union(boundsOf(m));
    expect(box.max.x - box.min.x).toBeCloseTo(w, 0);
    expect(box.max.z - box.min.z).toBeCloseTo(d, 0);
  });

  it('stands each fitting behind its terminals, on the trainer board', () => {
    for (const def of householdFittingComponents) {
      const object = componentTemplate(new GeometryCache(), def);
      const back = Math.min(...def.pins.map((p) => p.offset.z * PITCH_MM));
      const [board] = named(object, 'board');
      expect(board, def.id).toBeDefined();
      object.traverse((c) => {
        if (!(c instanceof Mesh) || ['board', 'marking'].includes(c.name)) return;
        if (c.name.startsWith('terminal:')) return;
        // Everything but the terminal blocks and the cables to them is behind the blocks.
        expect(boundsOf(c).min.z, `${def.id} ${c.name}`).toBeLessThan(back);
      });
    }
  });

  it("the immersion heater's dial turns to its set temperature", () => {
    const def = definitions.requireComponent('immersion-heater');
    const dial = (t: number) =>
      (
        named(
          componentTemplate(new GeometryCache(), def, { ...defaults(def), setTemperature: t }),
          'thermostat',
        )[0] as Mesh
      ).geometry;
    expect(dial(10)).not.toBe(dial(75));
  });

  it('nothing goes through the Bench', () => {
    for (const def of householdFittingComponents) {
      const object = componentTemplate(new GeometryCache(), def);
      object.traverse((c) => {
        if (c instanceof Mesh)
          expect(boundsOf(c).min.y, `${def.id} ${c.name}`).toBeGreaterThan(-0.2);
      });
    }
  });
});

describe('lamp holder bulbs (#291)', () => {
  const lamp = definitions.requireComponent('lamp-holder');
  const withBulb = (bulb: string): Settings => ({ ...lamp.settings, bulb }) as Settings;

  it.each(['incandescent', 'halogen', 'cfl', 'led'])(
    'a %s bulb builds, glowing as light:filament',
    (bulb) => {
      const object = componentTemplate(new GeometryCache(), lamp, withBulb(bulb));
      const [glow] = named(object, 'light:filament');
      expect(glow).toBeInstanceOf(Mesh);
      expect(named(object, 'holder').length).toBeGreaterThan(0);
      expect(triangles(object)).toBeLessThan(60_000);
      // The bulb stands on the holder, above the terminals.
      expect(boundsOf(glow!).min.y).toBeGreaterThan(TERMINAL_HEIGHT);
    },
  );

  it.each(['incandescent', 'halogen', 'cfl', 'led'])(
    'a %s bulb is a real 60 W-size lamp, within the model budget',
    (bulb) => {
      const object = componentTemplate(new GeometryCache(), lamp, withBulb(bulb));
      const glow = boundsOf(named(object, 'light:filament')[0]!);
      // An A60 pear is 60 mm across; a spiral CFL's tube about 35 mm.
      expect(glow.max.x - glow.min.x).toBeCloseTo(bulb === 'cfl' ? 35 : 60, -1);
      expect(modelReport(lamp, object).overBudget).toEqual([]);
    },
  );

  it('each bulb is its own shape', () => {
    const cache = new GeometryCache();
    const shapes = ['incandescent', 'halogen', 'cfl', 'led'].map((bulb) => {
      const [glow] = named(componentTemplate(cache, lamp, withBulb(bulb)), 'light:filament');
      return (glow as Mesh).geometry;
    });
    expect(new Set(shapes).size).toBe(4);
  });
});
