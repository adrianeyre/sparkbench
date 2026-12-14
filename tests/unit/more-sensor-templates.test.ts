import { describe, expect, it } from 'vitest';

import { MORE_SENSORS } from '../../scripts/templates/specs/more-sensors.ts';
import {
  builtInComponents,
  pictureIndex,
  type ComponentDefinition,
  type StimulusValue,
} from '../../src/model';
import { V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation } from '../../src/sim/transient';

/**
 * The #283 Templates run their sample Programs, in C and in Python, and do
 * what their words say.
 */

const net = (n: string) => (n === '-' ? '0' : n);

/** The Pins a board joins inside itself (its grounds) share a Net, as the app's netlist makes them. */
function withShorts(
  definition: ComponentDefinition,
  pins: Record<string, string>,
): Record<string, string> {
  const out = { ...pins };
  for (const group of definition.internalShorts ?? []) {
    const wired = group.find((p) => out[p] !== undefined);
    if (wired !== undefined) for (const p of group) out[p] = out[wired]!;
  }
  return out;
}

function sim(id: string, stimuli: Record<string, Record<string, StimulusValue>> = {}) {
  const spec = MORE_SENSORS.find((s) => s.id === id)!;
  const parts = spec.parts.map((p) => {
    const definition = builtInComponents.find((d) => d.id === p.def)!;
    return {
      id: p.id,
      definition,
      pins: withShorts(
        definition,
        Object.fromEntries(Object.entries(p.pins).map(([k, v]) => [k, net(v)])),
      ),
      ...(p.settings && { settings: p.settings }),
      ...(p.program && { program: p.program }),
      ...(p.programLanguage && { programLanguage: p.programLanguage }),
      ...(stimuli[p.id] && { stimuli: stimuli[p.id] }),
    };
  }) as Part[];
  const s = new TransientSimulation(partsNetlist(parts, [V('Vsupply', '+', '0', 9)]), {
    sampleInterval: 1e-4,
  });
  let t = 0;
  let text = '';
  return {
    run(dt: number) {
      t += dt;
      s.advance(t);
      for (const m of s.takeMessages().messages) {
        if (m.type === 'serial') text += m.text;
        if (m.type === 'error') text += `ERROR ${JSON.stringify(m)}\n`;
      }
      return text;
    },
    set(c: string, st: string, v: StimulusValue) {
      s.apply({ type: 'stimulus', component: c, stimulus: st, value: v });
    },
    v: (node: string) => s.values().nodeVoltages[node] ?? 0,
  };
}

const clean = (out: string) => {
  expect(out).not.toContain('ERROR');
  return out;
};

describe('#283 Templates', () => {
  it('water-quality-tester prints the pH, TDS and cloudiness', () => {
    const out = clean(
      sim('water-quality-tester', {
        ph: { ph: 4 },
        tds: { tds: 500 },
        turbidity: { turbidity: 1000 },
      }).run(1.2),
    );
    const m = /pH ([\d.]+) {2}TDS (\d+) ppm {2}Cloudiness (\d+) NTU/.exec(out)!;
    expect(Number(m[1])).toBeCloseTo(4, 0);
    expect(Math.abs(Number(m[2]) - 500)).toBeLessThan(25);
    expect(Math.abs(Number(m[3]) - 1000)).toBeLessThan(60);
  });

  it('wind-and-rain-station prints the wind speed, its direction and the rain', () => {
    const out = clean(
      sim('wind-and-rain-station', {
        anemometer: { wind: 24 },
        vane: { direction: 90 },
        gauge: { rain: 300 },
      }).run(4.6),
    );
    const last = out.trim().split(/\r?\n/).at(-1)!;
    const m = /Wind ([\d.]+) km\/h from ([\d.]+) degrees {2}Rain so far ([\d.]+) mm/.exec(last)!;
    expect(Math.abs(Number(m[1]) - 24)).toBeLessThanOrEqual(2.4);
    expect(Number(m[2])).toBe(90);
    // 300 mm/h is a tip every 3.35 s.
    expect(Number(m[3])).toBeGreaterThan(0);
  });

  it('three-microphones: the MAX9814 swings most, the bare capsule least', () => {
    const out = clean(
      sim('three-microphones', {
        max4466: { sound: 80, tone: 440 },
        max9814: { sound: 80, tone: 440 },
        electret: { sound: 80, tone: 440 },
      }).run(0.6),
    );
    const m = /MAX4466 (\d+) {2}MAX9814 (\d+) {2}Electret (\d+)/.exec(out)!;
    const [a, b, c] = [Number(m[1]), Number(m[2]), Number(m[3])];
    expect(a).toBeGreaterThan(c);
    expect(b).toBeGreaterThan(a);
    expect(c).toBeLessThan(10);
  });

  it('inmp441-sound-meter prints the level and lights the LED for a loud sound', () => {
    const x = sim('inmp441-sound-meter', { mic: { sound: 100, tone: 1000 } });
    expect(clean(x.run(0.5))).toContain('Level -17.0 dBFS');
    expect(x.v('led-a')).toBeGreaterThan(1.5);
    x.set('mic', 'sound', 60);
    x.run(0.3);
    expect(x.v('led-a')).toBeLessThan(0.5);
  });

  it('pico-inmp441-sound-meter reads machine.I2S and lights the LED for a loud sound', () => {
    const x = sim('pico-inmp441-sound-meter', { mic: { sound: 100, tone: 1000 } });
    expect(clean(x.run(0.5))).toMatch(/Peak 4\d{3} of 32767/);
    expect(x.v('led-a')).toBeGreaterThan(1.5);
  });

  it('fingerprint-door-lock opens for an enrolled finger', () => {
    const x = sim('fingerprint-door-lock', { reader: { fingerprint: 2 } });
    const out = clean(x.run(2.5));
    expect(out).toContain('Found the fingerprint reader');
    expect(out).toContain('Fingers enrolled: 2');
    expect(out).toContain('Welcome, finger #2');
    expect(x.v('led-a')).toBeGreaterThan(1.5);
  });

  it('pico-fingerprint-reader lights red for a stranger', () => {
    const x = sim('pico-fingerprint-reader', { reader: { fingerprint: 3 } });
    const out = clean(x.run(2));
    expect(out).toContain('Fingers enrolled: 2');
    expect(out).toContain('Not a finger I know');
    expect(x.v('red-a')).toBeGreaterThan(1.5);
  });

  it('ov7670-night-light lights the LED for the dark night picture', () => {
    const x = sim('ov7670-night-light', { camera: { picture: pictureIndex('night') } });
    const m = /Brightness (\d+)/.exec(clean(x.run(2)))!;
    expect(Number(m[1])).toBeLessThan(60);
    expect(x.v('led-a')).toBeGreaterThan(1.5);
  });

  it('pico-ov7670-camera finds the plain wall bright', () => {
    const x = sim('pico-ov7670-camera', { camera: { picture: pictureIndex('wall') } });
    const m = /Brightness (\d+)/.exec(clean(x.run(2)))!;
    expect(Number(m[1])).toBeGreaterThan(150);
    expect(x.v('led-a')).toBeLessThan(0.5);
  });

  it('geiger-counter-cpm prints counts per minute and lights the LED above 1 µSv/h', () => {
    const x = sim('geiger-counter-cpm', { geiger: { radiation: 2 } });
    const m = /(\d+) CPM {2}([\d.]+) uSv\/h/.exec(clean(x.run(10.2)))!;
    expect(Number(m[2])).toBeGreaterThan(1.3);
    expect(Number(m[2])).toBeLessThan(2.8);
    expect(x.v('led-a')).toBeGreaterThan(1.5);
  });
});
