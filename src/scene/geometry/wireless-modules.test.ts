import { describe, expect, it } from 'vitest';
import { Box3, Mesh, Vector3, type Object3D } from 'three/webgpu';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { pinLeadMeshes, pinsWithLeads } from './pin-leads';
import {
  PITCH_MM,
  ask433Receiver,
  ask433Transmitter,
  hc06Bluetooth,
  hm10Ble,
  loraModule,
} from '../../model';

/** The wireless modules' models (#285, ADR-0101). */

const meshes = (o: Object3D): Mesh[] => {
  const out: Mesh[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh) out.push(c);
  });
  return out;
};

/** The size of the meshes named `name`. */
function size(o: Object3D, name: string): Vector3 {
  const box = new Box3();
  o.updateMatrixWorld(true);
  for (const m of meshes(o).filter((x) => x.name === name)) box.expandByObject(m);
  return box.getSize(new Vector3());
}

const ALL = [ask433Transmitter, ask433Receiver, hc06Bluetooth, hm10Ble, loraModule];

describe('wireless module models', () => {
  it.each(ALL.map((d) => [d.id, d] as const))(
    '%s builds with no NaN positions, in a handful of draw calls',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      const list = meshes(object);
      expect(list.length).toBeGreaterThan(0);
      for (const m of list) {
        const pos = m.geometry.getAttribute('position');
        expect(pos.count).toBeGreaterThan(0);
        expect(Array.from(pos.array).every(Number.isFinite)).toBe(true);
      }
      expect(list.length).toBeLessThanOrEqual(def.pins.length + 22);
    },
  );

  it.each(ALL.map((d) => [d.id, d] as const))(
    '%s has one header pin into every Pin Hole',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      expect(def.pins.filter((p) => !pinsWithLeads(object).has(p.id))).toEqual([]);
      for (const pin of def.pins) expect(pinLeadMeshes(object, pin.id)).toHaveLength(1);
    },
  );

  it.each([
    ['ask433-transmitter', ask433Transmitter, 19, 19],
    ['ask433-receiver', ask433Receiver, 30, 14],
  ] as const)('%s stands upright, its datasheet size, within 0.5 mm', (_, def, w, h) => {
    const object = componentTemplate(new GeometryCache(), def);
    const pcb = size(object, 'pcb');
    expect(Math.abs(pcb.x - w)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(pcb.y - h)).toBeLessThanOrEqual(0.5);
    expect(pcb.z).toBeLessThan(4);
    // Over its own header row: a small footprint on the breadboard.
    const box = new Box3().setFromObject(object);
    expect(box.min.z).toBeGreaterThan(-2);
    expect(box.max.z).toBeLessThan(6);
    for (const pin of def.pins) {
      const x = pin.offset.x * PITCH_MM;
      expect(x).toBeGreaterThan(box.min.x);
      expect(x).toBeLessThan(box.max.x);
    }
  });

  it.each([
    ['hc06-bluetooth', hc06Bluetooth, 16, 37],
    ['hm10-ble', hm10Ble, 16, 37],
    ['lora-module', loraModule, 20, 26],
  ] as const)('%s is its datasheet size, within 0.5 mm', (_, def, w, d) => {
    const pcb = size(componentTemplate(new GeometryCache(), def), 'pcb');
    expect(Math.abs(pcb.x - w)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(pcb.z - d)).toBeLessThanOrEqual(0.5);
  });

  it('the Bluetooth sub-modules and the LoRa shield can are their datasheet sizes', () => {
    const cache = new GeometryCache();
    const hm = size(componentTemplate(cache, hm10Ble), 'module');
    expect(Math.abs(hm.x - 13.5)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(hm.z - 26.9)).toBeLessThanOrEqual(0.5);
    const hc = size(componentTemplate(cache, hc06Bluetooth), 'module');
    expect(Math.abs(hc.x - 13)).toBeLessThanOrEqual(0.5);
    const lora = size(componentTemplate(cache, loraModule), 'antenna');
    expect(lora.x).toBeGreaterThan(8);
  });

  it('each board lies over its header row, reaching away from the Bench edge', () => {
    for (const def of [hc06Bluetooth, hm10Ble, loraModule]) {
      const object = componentTemplate(new GeometryCache(), def);
      const box = new Box3();
      object.updateMatrixWorld(true);
      for (const m of meshes(object).filter((x) => x.name === 'pcb')) box.expandByObject(m);
      expect(box.min.z).toBeLessThan(0);
      expect(box.max.z).toBeGreaterThan(10);
    }
  });
});
