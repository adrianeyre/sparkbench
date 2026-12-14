import { describe, expect, it } from 'vitest';
import { Box3, Mesh, type Object3D } from 'three/webgpu';
import { PITCH_MM, benchWireHeight, inputPartComponents } from '../../model';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { ENCODER_KNOB, JOYSTICK_STICK, PRESS_PREFIX } from './input-parts';
import { pinsWithLeads } from './pin-leads';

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

describe('input part models (#242)', () => {
  it.each(inputPartComponents.map((d) => [d.id, d] as const))(
    '%s has a pressable mesh for every key, pad and button Stimulus',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      for (const [name, schema] of Object.entries(def.stimuli ?? {})) {
        if (schema.type !== 'boolean' || name === 'pressed') continue;
        const [part] = named(object, `${PRESS_PREFIX}${name}`);
        expect(part, name).toBeInstanceOf(Mesh);
        expect(part!.userData.press.stimulus).toBe(name);
        expect(part!.userData.noBatch).toBe(true);
      }
    },
  );

  it.each(inputPartComponents.filter((d) => d.mount !== 'bench').map((d) => [d.id, d] as const))(
    '%s stands on a leg into the Hole of every Pin',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      expect([...pinsWithLeads(object)].sort()).toEqual(def.pins.map((p) => p.id).sort());
      for (const pin of def.pins) {
        const [leg] = named(object, `leg-${pin.id}`);
        const b = boundsOf(leg!);
        expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
        expect((b.min.z + b.max.z) / 2).toBeCloseTo(pin.offset.z * PITCH_MM, 3);
        expect(b.min.y).toBeLessThan(-2);
      }
    },
  );

  it.each(inputPartComponents.filter((d) => d.mount === 'bench').map((d) => [d.id, d] as const))(
    '%s takes Wires at the top of its connector, at every Pin',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      const height = benchWireHeight(def);
      for (const pin of def.pins) {
        const [socket] = named(object, `socket-${pin.id}`);
        expect(socket, pin.id).toBeDefined();
        const b = boundsOf(socket!);
        expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
        expect((b.min.z + b.max.z) / 2).toBeCloseTo(pin.offset.z * PITCH_MM, 3);
        expect(Math.abs(b.max.y - height)).toBeLessThan(0.05);
      }
    },
  );

  it('the keypads have a key for each legend of their layout', () => {
    const cache = new GeometryCache();
    const count = (id: string) => {
      const def = inputPartComponents.find((d) => d.id === id)!;
      let keys = 0;
      componentTemplate(cache, def).traverse((o) => {
        if (o.userData.press) keys += 1;
      });
      return keys;
    };
    expect(count('keypad-4x4')).toBe(16);
    expect(count('keypad-3x4')).toBe(12);
    expect(count('keypad-1x4')).toBe(4);
    expect(count('touch-keypad-mpr121')).toBe(12);
  });

  it('the encoder has a knob and the joystick a stick, both left out of the batches', () => {
    const cache = new GeometryCache();
    const encoder = inputPartComponents.find((d) => d.id === 'rotary-encoder')!;
    const joystick = inputPartComponents.find((d) => d.id === 'joystick-module')!;
    const knob = componentTemplate(cache, encoder).getObjectByName(ENCODER_KNOB);
    const stick = componentTemplate(cache, joystick).getObjectByName(JOYSTICK_STICK);
    expect(knob).toBeInstanceOf(Mesh);
    expect(stick).toBeDefined();
    for (const part of [knob!, stick!])
      part.traverse((o) => {
        if (o instanceof Mesh) expect(o.userData.noBatch).toBe(true);
      });
    // The stick's meshes carry its name, so a press on any of them finds it.
    const meshes: string[] = [];
    stick!.traverse((o) => {
      if (o instanceof Mesh) meshes.push(o.name);
    });
    expect(new Set(meshes)).toEqual(new Set([JOYSTICK_STICK]));
  });
});
