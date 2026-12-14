import { describe, expect, it } from 'vitest';
import { Mesh, type Object3D } from 'three/webgpu';
import { definitions } from '../../model';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { pinLeadMeshes, pinsWithLeads } from './pin-leads';

const meshes = (o: Object3D): Mesh[] => {
  const out: Mesh[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh) out.push(c);
  });
  return out;
};

describe('I/O expander, ADC, DAC and EEPROM models (#245)', () => {
  const ids = ['pcf8574', 'mcp23017', 'ads1115-module', 'mcp4725-module', 'eeprom-24lc256'];

  it.each(ids)('%s has one lead or header pin into every Pin Hole', (id) => {
    const def = definitions.requireComponent(id);
    const object = componentTemplate(new GeometryCache(), def);
    expect(def.pins.filter((p) => !pinsWithLeads(object).has(p.id))).toEqual([]);
    for (const pin of def.pins) expect(pinLeadMeshes(object, pin.id)).toHaveLength(1);
  });

  it.each(['ads1115-module', 'mcp4725-module'])(
    '%s is a handful of draw calls, merged by material',
    (id) => {
      const def = definitions.requireComponent(id);
      const object = componentTemplate(new GeometryCache(), def);
      expect(meshes(object).length).toBeLessThanOrEqual(def.pins.length + 20);
    },
  );
});
