import { afterEach, describe, expect, it, vi } from 'vitest';
import { Box3, Mesh, Vector3, type Object3D } from 'three/webgpu';
import { PITCH_MM, driverComponents, type ComponentDefinition } from '../../model';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { BTS7960_BOARD, CH340, DRV8833_BOARD, FT232, L9110S_BOARD, TMC2208_BOARD } from './drivers';
import { pinLeadMeshes, pinsWithLeads } from './pin-leads';

/** The #278 interface and driver modules' models. */

const byId = (id: string) => driverComponents.find((d) => d.id === id)!;
const build = (def: ComponentDefinition, settings = {}) =>
  componentTemplate(new GeometryCache(), def, settings);

const named = (o: Object3D, name: string): Mesh[] => {
  const out: Mesh[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh && c.name === name) out.push(c);
  });
  return out;
};

const boundsOf = (objects: readonly Object3D[]) => {
  const box = new Box3();
  for (const o of objects) {
    o.updateWorldMatrix(true, false);
    box.union(new Box3().setFromObject(o));
  }
  return box;
};

/** The centre of a mesh's lowest half millimetre, in the model's coordinates. */
const bottomOf = (m: Mesh) => {
  m.updateWorldMatrix(true, false);
  const position = m.geometry.getAttribute('position');
  const v = new Vector3();
  let minY = Infinity;
  for (let i = 0; i < position.count; i++)
    minY = Math.min(minY, v.fromBufferAttribute(position, i).applyMatrix4(m.matrixWorld).y);
  let x = 0;
  let z = 0;
  let n = 0;
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i).applyMatrix4(m.matrixWorld);
    if (v.y > minY + 0.5) continue;
    x += v.x;
    z += v.z;
    n += 1;
  }
  return { x: x / n, z: z / n };
};

/** Each board's size across x and along z (mm), as on the real modules. */
const BOARDS: Readonly<Record<string, readonly [number, number]>> = {
  'ch340-usb-serial': [CH340.pcb.w, CH340.pcb.d],
  'ft232-usb-serial': [FT232.pcb.w, FT232.pcb.d],
  'drv8833-driver': [DRV8833_BOARD.w, DRV8833_BOARD.d],
  'l9110s-driver': [L9110S_BOARD.w, L9110S_BOARD.d],
  'bts7960-driver': [BTS7960_BOARD.w, BTS7960_BOARD.d],
  'tmc2208-driver': [TMC2208_BOARD.w, TMC2208_BOARD.d],
};

describe('driver and interface module models (#278)', () => {
  it.each(driverComponents.map((d) => [d.id, d] as const))('%s builds in code', (_, def) => {
    const object = build(def);
    let meshes = 0;
    object.traverse((o) => {
      if (o instanceof Mesh) {
        meshes += 1;
        expect(o.geometry.getAttribute('position').count, o.name).toBeGreaterThan(0);
      }
    });
    expect(meshes).toBeGreaterThan(def.pins.length);
    // A handful of draw calls besides the legs, wires and lights: the parts merged by material.
    let merged = 0;
    object.traverse((o) => {
      if (o instanceof Mesh && !/^(leg-|wire-|light:|marking)/.test(o.name)) merged += 1;
    });
    expect(merged).toBeLessThanOrEqual(32);
  });

  it.each(driverComponents.map((d) => [d.id, d] as const))(
    '%s has one leg down into the Hole of every Pin',
    (_, def) => {
      const object = build(def);
      expect([...pinsWithLeads(object)].sort()).toEqual(def.pins.map((p) => p.id).sort());
      for (const pin of def.pins) {
        const leads = pinLeadMeshes(object, pin.id);
        expect(leads, pin.id).toHaveLength(1);
        expect(boundsOf(leads).min.y, pin.id).toBeLessThan(-2);
        // The bottom of the leg is in the Hole.
        const bottom = bottomOf(leads[0]!);
        expect(bottom.x, pin.id).toBeCloseTo(pin.offset.x * PITCH_MM, 1);
        expect(bottom.z, pin.id).toBeCloseTo(pin.offset.z * PITCH_MM, 1);
      }
    },
  );

  it.each(Object.entries(BOARDS))('%s has its board at the real size', (id, [w, d]) => {
    const pcb = named(build(byId(id)), 'pcb');
    expect(pcb.length).toBeGreaterThan(0);
    const b = boundsOf(pcb);
    expect(Math.abs(b.max.x - b.min.x - w)).toBeLessThan(0.5);
    expect(Math.abs(b.max.z - b.min.z - d)).toBeLessThan(0.5);
    expect(b.max.y - b.min.y).toBeCloseTo(1.6, 1);
  });

  it('the CH340G dongle is 51 mm long with its USB-A plug', () => {
    const object = build(byId('ch340-usb-serial'));
    const b = boundsOf([...named(object, 'pcb'), ...named(object, 'usb')]);
    expect(Math.abs(b.max.z - b.min.z - CH340.overall)).toBeLessThan(0.5);
    expect(Math.abs(b.max.x - b.min.x - CH340.pcb.w)).toBeLessThan(0.5);
    // The plug's shell is a full-size USB-A: 12 × 4.5 mm.
    const plug = boundsOf(named(object, 'usb'));
    expect(plug.max.x - plug.min.x).toBeGreaterThan(12 - 0.1);
    expect(Math.abs(plug.max.y - plug.min.y - 4.5)).toBeLessThan(0.1);
  });

  it('the BTS7960 sits on the Bench behind its plugs, on a 50 × 50 × 20 mm heatsink', () => {
    const object = build(byId('bts7960-driver'));
    const sink = boundsOf(named(object, 'heatsink'));
    expect(Math.abs(sink.max.x - sink.min.x - 50)).toBeLessThan(0.5);
    expect(Math.abs(sink.max.z - sink.min.z - 50)).toBeLessThan(0.5);
    expect(Math.abs(sink.max.y - sink.min.y - 20)).toBeLessThan(0.5);
    expect(sink.min.z).toBeGreaterThanOrEqual(34 - 0.01);
    expect(sink.min.y).toBeCloseTo(-9, 3);
    const pcb = boundsOf(named(object, 'pcb'));
    expect(pcb.min.y).toBeCloseTo(sink.max.y, 3);
  });

  it('the L9110S lies on the Bench behind its plugs, with its two motor terminals', () => {
    const object = build(byId('l9110s-driver'));
    const pcb = boundsOf(named(object, 'pcb'));
    expect(pcb.min.z).toBeGreaterThanOrEqual(34 - 0.01);
    expect(pcb.max.y).toBeLessThan(0);
    const terminals = boundsOf(named(object, 'terminal'));
    expect(terminals.isEmpty()).toBe(false);
    expect(terminals.min.z).toBeGreaterThanOrEqual(pcb.min.z);
    expect(terminals.max.z).toBeLessThanOrEqual(pcb.max.z);
    // Two 2-way blocks side by side along the board's right end.
    expect(Math.abs(terminals.max.z - terminals.min.z - 4 * 5)).toBeLessThan(1);
    // On the breadboard only the plugs, over x 0–10 at z 0.
    const plugs = boundsOf(named(object, 'connector'));
    expect(plugs.min.x).toBeGreaterThan(-2);
    expect(plugs.max.x).toBeLessThan(10 * PITCH_MM + 2);
    expect(Math.abs(plugs.max.z) + Math.abs(plugs.min.z)).toBeLessThan(4);
  });

  it.each(driverComponents.filter((d) => d.lights).map((d) => [d.id, d] as const))(
    '%s has an LED lens for each of its lights, each on its own material',
    (_, def) => {
      const object = build(def);
      const lenses = (def.lights ?? []).map((light) => {
        const [lens] = named(object, `light:${light.primitive}`);
        expect(lens, light.primitive).toBeInstanceOf(Mesh);
        return lens!;
      });
      expect(new Set(lenses.map((m) => m.material)).size).toBe(lenses.length);
    },
  );

  it.each([
    ['5V', 0.5],
    ['3.3V', 1.5],
  ] as const)('the USB-serial jumper cap sits for %s', (voltage, at) => {
    for (const [id, first] of [
      ['ch340-usb-serial', 0],
      ['ft232-usb-serial', 3],
    ] as const) {
      const cap = boundsOf(named(build(byId(id), { voltage }), 'jumper'));
      expect((cap.min.x + cap.max.x) / 2).toBeCloseTo((first + at) * PITCH_MM, 3);
    }
  });

  it('the TMC2208 has no leg where its control row has no Pin', () => {
    const def = byId('tmc2208-driver');
    const object = build(def);
    const legs: Mesh[] = [];
    object.traverse((o) => {
      if (o instanceof Mesh && o.name.startsWith('leg-')) legs.push(o);
    });
    expect(legs).toHaveLength(def.pins.length);
    const b = boundsOf(named(object, 'chip'));
    // The chip is under the board (its bottom at 2.5 mm), as on a SilentStepStick-style carrier.
    expect(b.max.y).toBeLessThan(2.55);
  });

  it('the A4988 and DRV8825 carriers keep their own look', async () => {
    const { definitions } = await import('../../model');
    for (const id of ['a4988-driver', 'drv8825-driver']) {
      const object = build(definitions.requireComponent(id));
      expect(named(object, 'pcb')).toHaveLength(0);
      expect(named(object, 'body').length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// Legible markings, drawn on a stand-in canvas
// ---------------------------------------------------------------------------

interface Drawn {
  readonly text: string;
  readonly px: number;
  readonly canvas: { width: number; height: number };
}

/** A document whose canvases record the text drawn on them. */
function recordingDocument(drawn: Drawn[]) {
  const pxOf = (font: string) => Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 0);
  return {
    createElement: () => {
      const canvas = { width: 0, height: 0, getContext: () => ctx };
      const state: Record<string | symbol, unknown> = {
        font: '10px sans-serif',
        measureText: (t: string) => ({ width: t.length * 0.6 * pxOf(state.font as string) }),
        fillText: (text: string) => drawn.push({ text, px: pxOf(state.font as string), canvas }),
      };
      const ctx = new Proxy(state, {
        get: (t, k) => (k in t ? t[k] : () => undefined),
      });
      return canvas;
    },
  };
}

describe('driver markings are legible', () => {
  afterEach(() => vi.unstubAllGlobals());

  /** Each marking mesh's text and its height (mm), from its plane's size and its canvas. */
  const markings = (object: Object3D, drawn: readonly Drawn[]) => {
    const out: { text: string; mm: number; fits: boolean }[] = [];
    object.traverse((o) => {
      if (!(o instanceof Mesh) || o.name !== 'marking') return;
      o.geometry.computeBoundingBox();
      const b = o.geometry.boundingBox!;
      const node = (o.material as { colorNode?: { value?: { image?: unknown } } }).colorNode;
      const canvas = node?.value?.image;
      const pxPerMm = (canvas as { width: number }).width / (b.max.x - b.min.x);
      for (const d of drawn.filter((x) => x.canvas === canvas))
        out.push({
          text: d.text,
          mm: d.px / pxPerMm,
          fits: d.text.length * 0.6 * d.px <= (canvas as { width: number }).width + 1,
        });
    });
    return out;
  };

  it.each([
    ['max232', 'MAX232N'],
    ['ch340-usb-serial', 'CH340G'],
    ['ft232-usb-serial', 'FT232RL'],
    ['drv8833-driver', 'DRV8833'],
    ['l9110s-driver', 'L9110S'],
    ['bts7960-driver', 'BTS7960B'],
    ['tmc2208-driver', 'TMC2208'],
  ])('%s shows %s at least 0.5 mm tall', (id, text) => {
    const drawn: Drawn[] = [];
    vi.stubGlobal('document', recordingDocument(drawn));
    const found = markings(build(byId(id)), drawn).filter((m) => m.text === text);
    expect(found.length, text).toBeGreaterThan(0);
    for (const m of found) {
      expect(m.mm).toBeGreaterThanOrEqual(0.5);
      expect(m.fits).toBe(true);
    }
  });
});
