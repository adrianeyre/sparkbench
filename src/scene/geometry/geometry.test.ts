import { describe, expect, it } from 'vitest';
import { Mesh, type Object3D } from 'three/webgpu';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { breadboardTemplate } from './breadboard';
import { perfboardTemplate, solderBridgeGeometry, solderJointGeometry } from './perfboard';
import { benchTemplate } from './bench';
import { bentLeadGeometry, pinLeadMeshes, pinsWithLeads, type PinLead } from './pin-leads';
import { IR_KEY_TRAVEL, applyIrRemote, pressIrKey } from './ir';
import {
  IR_REMOTE_KEYS,
  PITCH_MM,
  benchWireHeight,
  builtInComponents,
  breadboard,
  definitions,
  perfboard,
} from '../../model';

const meshes = (o: Object3D): Mesh[] => {
  const out: Mesh[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh) out.push(c);
  });
  return out;
};
const byName = (o: Object3D, name: string) => o.getObjectByName(name);

describe('geometry cache (#21)', () => {
  it('returns the cached object for the same definition + Settings', () => {
    const cache = new GeometryCache();
    const r = definitions.requireComponent('resistor');
    const a = componentTemplate(cache, r, { resistance: 220 });
    const b = componentTemplate(cache, r, { resistance: 220 });
    expect(b).toBe(a);
    // Omitted Settings fall back to defaults, which hit the same cache entry.
    expect(componentTemplate(cache, r)).toBe(a);
    expect(componentTemplate(cache, r, { resistance: 470 })).not.toBe(a);
  });
});

describe('procedural Components (#23)', () => {
  it.each(builtInComponents.map((d) => [d.id, d] as const))(
    '%s builds a visible model',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      const list = meshes(object);
      expect(list.length).toBeGreaterThan(0);
      for (const m of list) expect(m.geometry.getAttribute('position').count).toBeGreaterThan(0);
    },
  );

  it('changing resistance regenerates only the colour bands and keeps Pin ids', () => {
    const cache = new GeometryCache();
    const r = definitions.requireComponent('resistor');
    const a = componentTemplate(cache, r, { resistance: 220 });
    const buildsAfterFirst = cache.partBuilds;
    const b = componentTemplate(cache, r, { resistance: 4700 });
    // No new geometry: bands reuse their shapes, only their materials change.
    expect(cache.partBuilds).toBe(buildsAfterFirst);
    expect((byName(b, 'body') as Mesh).geometry).toBe((byName(a, 'body') as Mesh).geometry);
    expect((byName(b, 'body') as Mesh).material).toBe((byName(a, 'body') as Mesh).material);
    expect((byName(b, 'band-0') as Mesh).material).not.toBe((byName(a, 'band-0') as Mesh).material);
    expect(r.pins.map((p) => p.id)).toEqual(['1', '2']);
  });

  it('changing LED colour changes only the lens material', () => {
    const cache = new GeometryCache();
    const led = definitions.requireComponent('led');
    const red = componentTemplate(cache, led, { colour: 'red' });
    const blue = componentTemplate(cache, led, { colour: 'blue' });
    expect((byName(blue, 'body') as Mesh).geometry).toBe((byName(red, 'body') as Mesh).geometry);
    expect((byName(blue, 'anode') as Mesh).material).toBe((byName(red, 'anode') as Mesh).material);
    expect((byName(blue, 'body') as Mesh).material).not.toBe(
      (byName(red, 'body') as Mesh).material,
    );
  });

  it('capacitor switches body style at 1 µF', () => {
    const cache = new GeometryCache();
    const cap = definitions.requireComponent('capacitor');
    expect(byName(componentTemplate(cache, cap, { capacitance: 1e-4 }), 'stripe')).toBeDefined();
    expect(byName(componentTemplate(cache, cap, { capacitance: 1e-8 }), 'disc')).toBeDefined();
  });
});

describe('semiconductor, IC and display geometry (#65, #66, #69, #71, #77)', () => {
  it.each(['seven-segment-cc', 'seven-segment-ca'])(
    '%s has eight segment lights, each with its own material',
    (id) => {
      const object = componentTemplate(new GeometryCache(), definitions.requireComponent(id));
      const lights = meshes(object).filter((m) => m.name.startsWith('light:'));
      expect(lights.map((m) => m.name).sort()).toEqual(
        ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'].map((s) => `light:${s}`).sort(),
      );
      expect(new Set(lights.map((m) => m.material)).size).toBe(8);
    },
  );

  it.each(['rgb-led-cc', 'rgb-led-ca'])('%s has an RGB light lens', (id) => {
    const object = componentTemplate(new GeometryCache(), definitions.requireComponent(id));
    expect(byName(object, 'light:rgb')).toBeInstanceOf(Mesh);
  });

  it('the zener has a glass body and a 1N4001 an epoxy one, both with a cathode band', () => {
    const cache = new GeometryCache();
    // A 1N4148 is a glass DO-35 like the zener; a 1N4001 is a moulded DO-41.
    const diode = componentTemplate(cache, definitions.requireComponent('diode'), {
      model: '1N4001',
    });
    const zener = componentTemplate(cache, definitions.requireComponent('zener-diode'));
    expect(byName(diode, 'band')).toBeDefined();
    expect(byName(zener, 'band')).toBeDefined();
    expect((byName(diode, 'body') as Mesh).material).not.toBe(
      (byName(zener, 'body') as Mesh).material,
    );
  });

  it('a DIP-8 has eight legs', () => {
    const object = componentTemplate(new GeometryCache(), definitions.requireComponent('op-amp'));
    expect(meshes(object).filter((m) => m.name.startsWith('leg-'))).toHaveLength(8);
  });
});

describe('breadboard geometry (#22)', () => {
  it('is generated in code with one instanced mesh for all Holes', () => {
    const object = breadboardTemplate(new GeometryCache(), breadboard);
    const holes = object.getObjectByName('holes') as Mesh & {
      count: number;
      isInstancedMesh: boolean;
    };
    expect(holes.isInstancedMesh).toBe(true);
    expect(holes.count).toBe(830);
    expect(byName(object, 'body')).toBeDefined();
    expect(byName(object, 'stripe-tp')).toBeDefined();
  });

  it('the perfboard is generated in code with one instanced copper ring per Pad (#104)', () => {
    const object = perfboardTemplate(new GeometryCache(), perfboard);
    const pads = object.getObjectByName('pads') as Mesh & {
      count: number;
      isInstancedMesh: boolean;
    };
    expect(pads.isInstancedMesh).toBe(true);
    expect(pads.count).toBe(600);
    expect(byName(object, 'body')).toBeDefined();
  });

  it('solder joints and bridges are procedural geometry, cached per shape (#104)', () => {
    const cache = new GeometryCache();
    expect(solderJointGeometry(cache)).toBe(solderJointGeometry(cache));
    const bridge = solderBridgeGeometry(cache, 2.54);
    bridge.computeBoundingBox();
    expect(bridge.boundingBox!.max.x - bridge.boundingBox!.min.x).toBeGreaterThan(2.54);
  });

  it('bench builds', () => {
    expect(meshes(benchTemplate(new GeometryCache()))).toHaveLength(1);
  });
});

describe('battery reach', () => {
  const nearest = (o: Object3D) => {
    let min = Infinity;
    for (const name of ['body', 'snap', 'label']) {
      const mesh = byName(o, name) as Mesh;
      mesh.geometry.computeBoundingBox();
      min = Math.min(min, mesh.geometry.boundingBox!.min.z);
    }
    return min;
  };

  it('moves the body out to the reach it is given, so it clears the Board', () => {
    const cache = new GeometryCache();
    const battery = definitions.requireComponent('battery');
    const usual = componentTemplate(cache, battery);
    const far = componentTemplate(cache, battery, {}, { reach: 30 });
    expect(far).not.toBe(usual);
    // 18 mm further out than usual (the snap's chamfer starts half a millimetre early).
    expect(nearest(far) - nearest(usual)).toBeCloseTo(18, 1);
    expect(nearest(far)).toBeGreaterThan(29);
  });

  it('never brings the body closer than its usual reach', () => {
    const cache = new GeometryCache();
    const battery = definitions.requireComponent('battery');
    expect(nearest(componentTemplate(cache, battery, {}, { reach: 2 }))).toBe(
      nearest(componentTemplate(cache, battery)),
    );
  });
});

describe('Pin leads (moving a lead to another Hole)', () => {
  // Components on the Bench (boards with headers, #166; household parts, #192; the
  // Robot chassis's terminal block, ADR-0072) take Wires at their terminals, not leads into Holes.
  it.each(builtInComponents.filter((d) => d.mount !== 'bench').map((d) => [d.id, d] as const))(
    '%s has a lead for every Pin, ending in its Hole',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      const missing = def.pins.map((p) => p.id).filter((id) => !pinsWithLeads(object).has(id));
      expect(missing).toEqual([]);
      for (const pin of def.pins) {
        for (const lead of pinLeadMeshes(object, pin.id)) {
          const { attach } = lead.userData.pinLead as PinLead;
          // The body end, never the end down in the Hole.
          const spot = { x: pin.offset.x * PITCH_MM, z: pin.offset.z * PITCH_MM };
          const inHole = attach[1] < -1 && Math.hypot(attach[0] - spot.x, attach[2] - spot.z) < 1.2;
          expect(inHole).toBe(false);
        }
      }
    },
  );

  it('a battery lead leaves the body at its snap, far from the Hole', () => {
    const def = definitions.requireComponent('battery');
    const object = componentTemplate(new GeometryCache(), def);
    const [lead] = pinLeadMeshes(object, 'positive');
    const { attach } = lead!.userData.pinLead as PinLead;
    expect(attach[2]).toBeGreaterThan(10);
  });

  it('a bent lead runs from the body down into the new Hole', () => {
    const geo = bentLeadGeometry([0, 3, 0], { x: 10, z: 5 }, 0.3);
    geo.computeBoundingBox();
    const box = geo.boundingBox!;
    expect(box.min.y).toBeLessThan(-2);
    expect(box.max.x).toBeGreaterThan(9.5);
    expect(box.max.z).toBeGreaterThan(4.5);
  });
});

describe('Board features are pickable meshes (#180)', () => {
  for (const def of builtInComponents.filter((d) => d.boardBody)) {
    it(`${def.id}: every Board feature has its own mesh, tagged with its id`, () => {
      const object = componentTemplate(new GeometryCache(), def);
      const tagged = new Set<string>();
      object.traverse((o) => {
        if (typeof o.userData.feature === 'string') tagged.add(o.userData.feature as string);
      });
      expect([...tagged].sort()).toEqual(def.boardBody!.features.map((f) => f.id).sort());
    });
  }
});

describe('Bench-mount household Components (#192)', () => {
  it.each(
    builtInComponents
      // #279 Boards on their edge pads (the micro:bit-style board) aren't screw terminals.
      .filter((d) => d.mount === 'bench' && !d.headers && !d.robot && !d.boardBody)
      .map((d) => [d.id, d] as const),
  )('%s has a terminal at every Pin, its top where Wires land', (_, def) => {
    const object = componentTemplate(new GeometryCache(), def);
    for (const pin of def.pins) {
      const terminal = object.getObjectByName(`terminal:${pin.id}`) as Mesh | undefined;
      expect(terminal, pin.id).toBeDefined();
      terminal!.geometry.computeBoundingBox();
      const b = terminal!.geometry.boundingBox!;
      // TERMINAL_HEIGHT unless the part sets its own (the rotary selector's solder tags).
      expect(b.max.y).toBeCloseTo(benchWireHeight(def), 3);
      expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
      expect((b.min.z + b.max.z) / 2).toBeCloseTo(pin.offset.z * PITCH_MM, 3);
    }
  });

  it('the lamp has a glowing bulb and the fan a rotor', () => {
    const cache = new GeometryCache();
    expect(
      componentTemplate(cache, definitions.requireComponent('lamp-holder')).getObjectByName(
        'light:filament',
      ),
    ).toBeDefined();
    expect(
      componentTemplate(cache, definitions.requireComponent('fan-motor')).getObjectByName(
        'fan-rotor',
      ),
    ).toBeDefined();
  });
});

describe('more IR and light Components (#235)', () => {
  const ids = ['ir-phototransistor', 'tcrt5000', 'line-sensor-array', 'veml6070-uv-sensor'];

  it.each(ids)('%s has one lead or header pin into every Pin Hole', (id) => {
    const def = definitions.requireComponent(id);
    const object = componentTemplate(new GeometryCache(), def);
    expect(def.pins.filter((p) => !pinsWithLeads(object).has(p.id))).toEqual([]);
    for (const pin of def.pins) expect(pinLeadMeshes(object, pin.id)).toHaveLength(1);
  });

  it.each(ids)('%s is a handful of draw calls, merged by material', (id) => {
    const def = definitions.requireComponent(id);
    const object = componentTemplate(new GeometryCache(), def);
    // One mesh per Pin lead, a few per material, and the array's five indicator lights.
    expect(meshes(object).length).toBeLessThanOrEqual(def.pins.length + 22);
  });

  it('the line sensor array has an indicator light for each of its lights', () => {
    const def = definitions.requireComponent('line-sensor-array');
    const object = componentTemplate(new GeometryCache(), def);
    for (const light of def.lights ?? [])
      expect(object.getObjectByName(`light:${light.primitive}`), light.primitive).toBeDefined();
  });

  it("the array's reflective sensors hang under its board, clear of the breadboard", () => {
    const object = componentTemplate(
      new GeometryCache(),
      definitions.requireComponent('line-sensor-array'),
    );
    object.updateMatrixWorld(true);
    const sensors = meshes(object).filter((m) => m.name === 'sensor');
    expect(sensors.length).toBeGreaterThan(0);
    for (const s of sensors) {
      s.geometry.computeBoundingBox();
      const bounds = s.geometry.boundingBox!.clone().applyMatrix4(s.matrixWorld);
      expect(bounds.min.y).toBeGreaterThan(0);
      expect(bounds.max.y).toBeLessThan(10);
    }
  });
});

describe('IR receiver and IR remote (#234)', () => {
  const build = (id: string, settings = {}) =>
    componentTemplate(new GeometryCache(), definitions.requireComponent(id), settings);

  it('the receiver has one leg into each Pin Hole (OUT, GND, VCC)', () => {
    const def = definitions.requireComponent('ir-receiver');
    const object = build('ir-receiver');
    expect(def.pins.map((p) => p.id)).toHaveLength(3);
    expect(def.pins.filter((p) => !pinsWithLeads(object).has(p.id))).toEqual([]);
    for (const pin of def.pins) expect(pinLeadMeshes(object, pin.id)).toHaveLength(1);
  });

  it('the receiver is a handful of draw calls, merged by material', () => {
    const def = definitions.requireComponent('ir-receiver');
    expect(meshes(build('ir-receiver')).length).toBeLessThanOrEqual(def.pins.length + 4);
  });

  it('covering the receiver puts a thumb over its lens', () => {
    expect(byName(build('ir-receiver'), 'cover')).toBeUndefined();
    expect(byName(build('ir-receiver', { covered: true }), 'cover')).toBeDefined();
  });

  it('the remote lies on the Bench with no Pins, an IR LED and every key', () => {
    const def = definitions.requireComponent('ir-remote');
    const object = build('ir-remote');
    expect(def.pins).toEqual([]);
    expect(pinsWithLeads(object).size).toBe(0);
    expect(byName(object, 'ir-remote-led')).toBeInstanceOf(Mesh);
    IR_REMOTE_KEYS.forEach((key, i) => {
      const cap = byName(object, `ir-key:${i}`);
      expect(cap, key.id).toBeInstanceOf(Mesh);
      // Each key stays its own mesh so the scene can press it (ADR-0024).
      expect(cap!.userData.noBatch, key.id).toBe(true);
    });
  });

  it('the remote is its shell, its LED and one cap (and glyph) per key', () => {
    expect(meshes(build('ir-remote')).length).toBeLessThanOrEqual(2 * IR_REMOTE_KEYS.length + 4);
  });

  it('a held key goes down by its travel and comes back up', () => {
    const object = build('ir-remote').clone();
    const key = byName(object, 'ir-key:0')!;
    const up = key.position.y;
    expect(pressIrKey(object, 0, true)).toBe(true);
    expect(key.position.y).toBeCloseTo(up - IR_KEY_TRAVEL, 6);
    expect(pressIrKey(object, 0, true)).toBe(false);
    expect(pressIrKey(object, 0, false)).toBe(true);
    expect(key.position.y).toBeCloseTo(up, 6);
    expect(pressIrKey(object, IR_REMOTE_KEYS.length, true)).toBe(false);
  });

  it("the remote's LED lights while it sends, on its own material", () => {
    const template = build('ir-remote');
    const object = template.clone();
    expect(applyIrRemote(object, true)).toBe(true);
    expect(applyIrRemote(object, true)).toBe(false);
    const led = byName(object, 'ir-remote-led') as Mesh;
    expect(led.material).not.toBe((byName(template, 'ir-remote-led') as Mesh).material);
    expect(applyIrRemote(object, false)).toBe(true);
  });
});
