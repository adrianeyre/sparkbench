import { describe, expect, it } from 'vitest';
import { Box3, Mesh, type Object3D } from 'three/webgpu';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { pinLeadMeshes, pinsWithLeads } from './pin-leads';
import { AUDIO_BOARD_SIZES } from './audio-modules';
import { definitions } from '../../model';

const meshes = (o: Object3D): Mesh[] => {
  const out: Mesh[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh) out.push(c);
  });
  return out;
};

const IDS = ['isd1820', 'max98357', 'vs1053'];
const build = (id: string) =>
  componentTemplate(new GeometryCache(), definitions.requireComponent(id));

describe('audio module models (#287)', () => {
  it.each(IDS)('%s has one leg into every Pin Hole', (id) => {
    const def = definitions.requireComponent(id);
    const object = build(id);
    expect(def.pins.filter((p) => !pinsWithLeads(object).has(p.id))).toEqual([]);
    for (const pin of def.pins) expect(pinLeadMeshes(object, pin.id)).toHaveLength(1);
  });

  it.each(IDS)('%s is a handful of draw calls, merged by material', (id) => {
    const def = definitions.requireComponent(id);
    expect(meshes(build(id)).length).toBeLessThanOrEqual(def.pins.length + 24);
  });

  it.each(Object.entries(AUDIO_BOARD_SIZES))(
    'the %s board is drawn at its real size',
    (id, size) => {
      const object = build(id);
      object.updateMatrixWorld(true);
      const board = new Box3();
      for (const m of meshes(object).filter((m) => m.name === 'pcb')) board.expandByObject(m);
      const extent = board.getSize(board.min.clone());
      expect(extent.x).toBeGreaterThanOrEqual(size.w - 0.1);
      expect(extent.z).toBeGreaterThanOrEqual(size.d - 0.1);
      expect(extent.x).toBeLessThan(size.w + 4);
    },
  );

  it('the boards are their real sizes', () => {
    expect(AUDIO_BOARD_SIZES.isd1820).toEqual({ w: 38, d: 42.5 });
    expect(AUDIO_BOARD_SIZES.max98357).toEqual({ w: 19.4, d: 17.8 });
    expect(AUDIO_BOARD_SIZES.vs1053).toEqual({ w: 32, d: 44 });
  });
});
