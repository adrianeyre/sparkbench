import { describe, expect, it } from 'vitest';
import { Box3, Mesh, type Object3D } from 'three/webgpu';
import { PITCH_MM, benchWireHeight, definitions, lightPowerComponents } from '../../model';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { pinLeadMeshes, pinsWithLeads } from './pin-leads';
import { applyLaserBeam, applyPuck, puckHeld } from './lights-power';
import { applyStimulusVisuals } from '../stimuli';

/** 3D models for the light parts and power modules (#273, #244, ADR-0101). */

const build = (id: string, settings = {}) =>
  componentTemplate(new GeometryCache(), definitions.requireComponent(id), settings);

const meshes = (o: Object3D): Mesh[] => {
  const out: Mesh[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh) out.push(c);
  });
  return out;
};

const boundsOf = (o: Object3D) => new Box3().setFromObject(o);

const onBreadboard = lightPowerComponents.filter((d) => d.mount !== 'bench');
const onBench = lightPowerComponents.filter((d) => d.mount === 'bench');

describe('light parts and power modules (#273, #244)', () => {
  it.each(onBreadboard.map((d) => [d.id, d] as const))(
    '%s has one lead or header pin into every Pin Hole',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      expect(def.pins.filter((p) => !pinsWithLeads(object).has(p.id))).toEqual([]);
      for (const pin of def.pins) expect(pinLeadMeshes(object, pin.id)).toHaveLength(1);
    },
  );

  it.each(onBench.map((d) => [d.id, d] as const))(
    '%s takes Wires at the top of a terminal at every Pin',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      const height = benchWireHeight(def);
      for (const pin of def.pins) {
        const terminal = object.getObjectByName(`terminal:${pin.id}`) as Mesh | undefined;
        expect(terminal, pin.id).toBeDefined();
        terminal!.geometry.computeBoundingBox();
        const b = terminal!.geometry.boundingBox!;
        expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
        expect((b.min.z + b.max.z) / 2).toBeCloseTo(pin.offset.z * PITCH_MM, 3);
        expect(b.max.y).toBeCloseTo(height, 3);
      }
    },
  );

  it.each(lightPowerComponents.map((d) => [d.id, d] as const))(
    '%s has a lit part for each of its lights',
    (_, def) => {
      if (def.geometry.kind === 'led') return;
      const object = componentTemplate(new GeometryCache(), def);
      for (const light of def.lights ?? [])
        expect(object.getObjectByName(`light:${light.primitive}`), light.primitive).toBeDefined();
    },
  );

  it.each(lightPowerComponents.map((d) => [d.id, d] as const))(
    '%s is a modest number of draw calls, merged by material',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      expect(meshes(object).length).toBeLessThanOrEqual(def.pins.length * 2 + 24);
    },
  );

  it('the neon lamp has a glow on each electrode', () => {
    const object = build('ne2-neon-lamp');
    const a = boundsOf(object.getObjectByName('light:glowA')!);
    const b = boundsOf(object.getObjectByName('light:glowB')!);
    // Electrode a is on Pin a's side (−x), b on Pin b's.
    expect(a.max.x).toBeLessThan(b.min.x + 0.5);
  });

  it('the flashing LED shows its oscillator chip inside, a plain LED does not', () => {
    const flashing = build('flashing-led');
    const plain = build('led');
    const frame = (o: Object3D) => meshes(o).filter((m) => m.name === 'lead-frame').length;
    expect(frame(flashing)).toBeGreaterThan(frame(plain));
  });

  it.each(['laser-diode', 'ky008-laser-module'])(
    "%s's beam shows only while it lases, and reaches across the bench",
    (id) => {
      const object = build(id);
      const beam = object.getObjectByName('laser-beam')!;
      expect(beam.visible).toBe(false);
      expect(beam.userData.effect).toBe(true);
      expect(applyLaserBeam(object, true)).toBe(true);
      expect(beam.visible).toBe(true);
      expect(applyLaserBeam(object, true)).toBe(false);
      const size = boundsOf(beam);
      expect(Math.max(size.max.y - size.min.y, size.max.z - size.min.z)).toBeGreaterThan(200);
      applyLaserBeam(object, false);
      expect(beam.visible).toBe(false);
    },
  );

  it('the KY-008 points its beam away from its header (−z)', () => {
    const object = build('ky008-laser-module');
    const beam = object.getObjectByName('laser-beam')!;
    beam.visible = true;
    expect(boundsOf(beam).min.z).toBeLessThan(-200);
  });

  it.each(['slotted-optical-switch', 'laser-receiver-module'])(
    '%s shows a card blocking its beam while the blocked Stimulus is on',
    (id) => {
      const def = definitions.requireComponent(id);
      const object = componentTemplate(new GeometryCache(), def).clone();
      const card = object.getObjectByName('beam-block')!;
      applyStimulusVisuals(object, def, { blocked: false });
      expect(card.visible).toBe(false);
      applyStimulusVisuals(object, def, { blocked: true });
      expect(card.visible).toBe(true);
    },
  );

  it('the electromagnet module holds its puck while energised and lets go when not', () => {
    const def = definitions.requireComponent('electromagnet-module');
    const object = componentTemplate(new GeometryCache(), def).clone();
    applyPuck(object, true);
    expect(puckHeld(object)).toBe(true);
    expect(applyPuck(object, false)).toBe(true);
    expect(puckHeld(object)).toBe(false);
    applyStimulusVisuals(object, def, { puck: false });
    expect(object.getObjectByName('puck')!.visible).toBe(false);
  });

  it('the relay module shows its JD-VCC jumper only while it is fitted', () => {
    expect(
      build('relay-module-4ch', { jdVccJumper: true }).getObjectByName('jumper'),
    ).toBeDefined();
    expect(
      build('relay-module-4ch', { jdVccJumper: false }).getObjectByName('jumper'),
    ).toBeUndefined();
  });

  it('the star LED lens takes the colour Setting', () => {
    const lens = (colour: string) =>
      (build('star-power-led', { colour }).getObjectByName('light:d') as Mesh).material;
    expect(lens('red')).not.toBe(lens('white'));
  });
});
