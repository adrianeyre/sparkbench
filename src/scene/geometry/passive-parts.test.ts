import { describe, expect, it } from 'vitest';
import { Box3, Mesh, Vector3, type BufferGeometry, type Object3D } from 'three/webgpu';
import { PITCH_MM, type ComponentDefinition } from '../../model';
import { passivePartComponents } from '../../model/definitions/passive-parts';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import {
  PASSIVE_PART_BUILDERS,
  ROTOR,
  crystalMarking,
  ntcMarking,
  oscillatorMarking,
  resonatorMarking,
  sipMarking,
  threeDigitCode,
  transformerLabel,
  varistorMarking,
  varistorThickness,
} from './passive-parts';
import { pinLeadMeshes, pinsWithLeads, type PinLead } from './pin-leads';

/** The passives of #274 with a model of their own (the DIP ones use the `dip` builder). */
const parts = passivePartComponents.filter((d) => d.geometry.kind in PASSIVE_PART_BUILDERS);

/**
 * The most a model may cost: no builder is told the Quality level, so this is
 * the budget at the lowest one too (distance LOD only drops small meshes).
 */
const MAX_TRIANGLES = 20_000;
/** Draw calls beyond one per Pin lead: a few merged materials and the printing. */
const MAX_EXTRA_MESHES = 14;

const meshes = (o: Object3D): Mesh[] => {
  const out: Mesh[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh) out.push(c);
  });
  return out;
};

const triangles = (o: Object3D) =>
  meshes(o).reduce((n, m) => {
    const g = m.geometry as BufferGeometry;
    return n + (g.index ? g.index.count : g.getAttribute('position').count) / 3;
  }, 0);

const boundsOf = (o: Object3D) => {
  o.updateMatrixWorld(true);
  return new Box3().setFromObject(o);
};

/** The middle of a mesh's lowest vertices (within 0.3 mm of its bottom), in model space. */
function bottomOf(m: Mesh): Vector3 {
  m.updateMatrixWorld(true);
  const position = (m.geometry as BufferGeometry).getAttribute('position');
  const v = new Vector3();
  let minY = Infinity;
  for (let i = 0; i < position.count; i++)
    minY = Math.min(minY, v.fromBufferAttribute(position, i).applyMatrix4(m.matrixWorld).y);
  const low = new Box3();
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i).applyMatrix4(m.matrixWorld);
    if (v.y <= minY + 0.3) low.expandByPoint(v);
  }
  return low.getCenter(new Vector3());
}

const build = (def: ComponentDefinition, settings = {}) =>
  componentTemplate(new GeometryCache(), def, settings);

const byId = (id: string) => parts.find((d) => d.id === id)!;

describe('passive part models (#274)', () => {
  it('every new passive has its own builder', () => {
    expect(parts.map((d) => d.id).sort()).toEqual(
      [
        'quartz-crystal',
        'watch-crystal',
        'ceramic-resonator',
        'crystal-oscillator',
        'varistor',
        'gas-discharge-tube',
        'inrush-ntc',
        'sip-resistor-array',
        'trimmer-capacitor',
        'tuning-capacitor',
        'common-mode-choke',
        'centre-tap-transformer',
        'audio-output-transformer',
      ].sort(),
    );
  });

  it.each(parts.map((d) => [d.id, d] as const))(
    '%s has one lead per Pin, ending in its Hole',
    (_, def) => {
      const object = build(def);
      expect([...pinsWithLeads(object)].sort()).toEqual(def.pins.map((p) => p.id).sort());
      for (const pin of def.pins) {
        const leads = pinLeadMeshes(object, pin.id);
        expect(leads, pin.id).toHaveLength(1);
        expect(leads[0]!.name).toBe(`leg-${pin.id}`);
        // Its bottom end is down in the Pin's Hole, centred on it.
        const bottom = bottomOf(leads[0]!);
        expect(bottom.y).toBeLessThan(-2);
        expect(bottom.x).toBeCloseTo(pin.offset.x * PITCH_MM, 1);
        expect(bottom.z).toBeCloseTo(pin.offset.z * PITCH_MM, 1);
        // It leaves the body above the Board, never down in the Hole.
        const { attach } = leads[0]!.userData.pinLead as PinLead;
        expect(attach[1]).toBeGreaterThan(0);
      }
    },
  );

  it.each(parts.map((d) => [d.id, d] as const))(
    '%s sits on the Board and stays within its triangle and draw-call budget',
    (_, def) => {
      const object = build(def);
      const body = meshes(object).filter((m) => !m.name.startsWith('leg-'));
      for (const m of body) expect(boundsOf(m).min.y, m.name).toBeGreaterThanOrEqual(-0.01);
      expect(triangles(object)).toBeLessThan(MAX_TRIANGLES);
      expect(meshes(object).length).toBeLessThanOrEqual(def.pins.length + MAX_EXTRA_MESHES);
    },
  );

  it('shares geometry between parts with the same Settings', () => {
    const cache = new GeometryCache();
    const def = byId('varistor');
    componentTemplate(cache, def, { varistorVoltage: 18 });
    const builds = cache.partBuilds;
    componentTemplate(cache, byId('varistor'), { varistorVoltage: 18 });
    expect(cache.partBuilds).toBe(builds);
  });
});

describe('Settings change the passive models', () => {
  it('a varistor is thicker for a higher voltage', () => {
    const depth = (v: number) => {
      const body = build(byId('varistor'), { varistorVoltage: v }).getObjectByName('body')!;
      const b = boundsOf(body);
      return b.max.z - b.min.z;
    };
    expect(depth(18)).toBeCloseTo(varistorThickness(18), 1);
    expect(depth(470)).toBeCloseTo(varistorThickness(470), 1);
    expect(depth(470)).toBeGreaterThan(depth(18) + 1.5);
  });

  it("the trimmer's slot turns half a turn across its range", () => {
    const def = byId('trimmer-capacitor');
    const angle = (c: number) => build(def, { capacitance: c }).getObjectByName(ROTOR)!.rotation.y;
    expect(angle(5e-12)).toBeCloseTo(0, 6);
    expect(Math.abs(angle(30e-12))).toBeCloseTo(Math.PI, 6);
    expect(Math.abs(angle(17.5e-12))).toBeCloseTo(Math.PI / 2, 6);
  });

  it("the tuning capacitor's rotor is fully meshed at its most and out at its least", () => {
    const def = byId('tuning-capacitor');
    const angle = (c: number) => build(def, { capacitance: c }).getObjectByName(ROTOR)!.rotation.z;
    expect(angle(365e-12)).toBeCloseTo(0, 6);
    expect(angle(10e-12)).toBeCloseTo(Math.PI, 6);
    // Turning the rotor builds no new geometry.
    const cache = new GeometryCache();
    componentTemplate(cache, def, { capacitance: 100e-12 });
    const builds = cache.partBuilds;
    componentTemplate(cache, def, { capacitance: 300e-12 });
    expect(cache.partBuilds).toBe(builds);
  });

  it("the tuning capacitor's rotor runs from the back plate out through its flatted shaft", () => {
    const object = build(byId('tuning-capacitor'));
    const rotor = boundsOf(object.getObjectByName(ROTOR)!);
    // The rotor's plates span the frame's depth, its flatted shaft out of the front.
    expect(rotor.max.z - rotor.min.z).toBeGreaterThan(18);
  });
});

describe('passive markings follow the Settings', () => {
  it('crystals, resonators and oscillators print their frequency', () => {
    expect(crystalMarking(16e6)).toBe('16.000');
    expect(crystalMarking(4e6)).toBe('4.000');
    expect(resonatorMarking(16e6)).toBe('16.00MG');
    expect(resonatorMarking(8e6)).toBe('8.00MG');
    expect(oscillatorMarking(20e6)).toBe('20.000 MHz');
  });

  it('three-digit codes are two digits and a power of ten', () => {
    expect(threeDigitCode(18)).toBe('180');
    expect(threeDigitCode(470)).toBe('471');
    expect(threeDigitCode(100)).toBe('101');
    expect(threeDigitCode(10)).toBe('100');
    expect(threeDigitCode(10_000)).toBe('103');
    expect(threeDigitCode(1_000_000)).toBe('105');
  });

  it('varistors, thermistors and SIP networks print their codes', () => {
    expect(varistorMarking(18)).toBe('10D180K');
    expect(varistorMarking(470)).toBe('10D471K');
    expect(ntcMarking(2.5)).toBe('2R5D-9');
    expect(ntcMarking(5)).toBe('5D-9');
    expect(ntcMarking(47)).toBe('47D-9');
    expect(sipMarking(10_000)).toBe('A103J');
    expect(sipMarking(330)).toBe('A331J');
  });

  it("the transformer's label shows its primary and centre-tapped secondary", () => {
    expect(transformerLabel(230, 9)).toEqual(['230V', '9-0-9V']);
    expect(transformerLabel(120, 12.6)).toEqual(['120V', '12.6-0-12.6V']);
  });
});
