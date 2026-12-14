import { describe, expect, it } from 'vitest';
import { Mesh, type InstancedMesh, type Object3D } from 'three/webgpu';
import {
  apa102Strip,
  displayMeterComponents,
  panelAmmeter,
  panelVoltmeter,
  tftGc9a01,
  tftSt7789,
} from '../../model';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { applyNeedle, needleFraction } from './displays-meters';
import { pinsWithLeads } from './pin-leads';
import { LED_CHAIN_KINDS, SCREEN_KINDS, applyLeds } from './screens';

/** The #284 displays' and meters' models. */

const names = (o: Object3D, prefix: string): string[] => {
  const out: string[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh && c.name.startsWith(prefix)) out.push(c.name);
  });
  return out;
};

describe('display and meter models (#284)', () => {
  it.each(displayMeterComponents.map((d) => [d.id, d] as const))(
    '%s builds, with a lead into the Hole of every Pin',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def, {});
      expect([...pinsWithLeads(object)].sort()).toEqual(def.pins.map((p) => p.id).sort());
    },
  );

  it.each(displayMeterComponents.filter((d) => d.lights).map((d) => [d.id, d] as const))(
    '%s has a glowing mesh for each of its lights',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def, {});
      expect(names(object, 'light:').sort()).toEqual(
        (def.lights ?? []).map((l) => `light:${l.primitive}`).sort(),
      );
    },
  );

  it.each(
    displayMeterComponents
      .filter((d) => SCREEN_KINDS.has(d.geometry.kind))
      .map((d) => [d.id, d] as const),
  )('%s has a screen mesh for its frames', (_, def) => {
    const object = componentTemplate(new GeometryCache(), def, {});
    expect(object.getObjectByName('screen-pixels')).toBeInstanceOf(Mesh);
  });

  it('the TFTs are 240×240 pixels', () => {
    for (const def of [tftSt7789, tftGc9a01]) {
      const screen = componentTemplate(new GeometryCache(), def, {}).getObjectByName(
        'screen-pixels',
      );
      expect(screen?.userData.pixels).toEqual({ w: 240, h: 240 });
    }
  });

  it('the APA102 strip has as many LEDs as its length Setting, and shows colours', () => {
    expect(LED_CHAIN_KINDS.has(apa102Strip.geometry.kind)).toBe(true);
    const object = componentTemplate(new GeometryCache(), apa102Strip, { length: 20 }).clone();
    expect((object.getObjectByName('led-dies') as InstancedMesh).count).toBe(20);
    expect(applyLeds(object, [0x00ff00, ...Array(19).fill(0)])).toBe(true);
  });

  it('a panel meter needle swings from its zero to full scale and rests on its stops', () => {
    for (const def of [panelVoltmeter, panelAmmeter]) {
      const object = componentTemplate(new GeometryCache(), def, {}).clone();
      expect(needleFraction(object)).toBeCloseTo(0, 5);
      expect(applyNeedle(object, 0.5)).toBe(true);
      expect(applyNeedle(object, 0.5)).toBe(false);
      expect(needleFraction(object)).toBeCloseTo(0.5, 5);
      applyNeedle(object, 3);
      expect(needleFraction(object)).toBeCloseTo(1.08, 5);
      applyNeedle(object, -1);
      expect(needleFraction(object)).toBeCloseTo(-0.04, 5);
    }
  });

  it('each panel meter range builds its own dial', () => {
    const cache = new GeometryCache();
    const a = componentTemplate(cache, panelVoltmeter, { fullScale: '5 V' });
    const b = componentTemplate(cache, panelVoltmeter, { fullScale: '30 V' });
    expect(a).not.toBe(b);
  });
});
