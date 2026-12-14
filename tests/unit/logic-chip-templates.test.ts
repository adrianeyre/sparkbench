import { describe, expect, it } from 'vitest';

import { LOGIC_CHIP_TEMPLATES } from '../../scripts/templates/specs/logic-chips.ts';
import type { PartSpec } from '../../scripts/templates/layout';
import { builtInComponents, logicChipComponents, type StimulusValue } from '../../src/model';
import { V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { Run } from '../../src/sim/run';

/**
 * The logic chip Templates (#275) do what their words say: each is run as a
 * netlist of real Components and its LEDs or display are read.
 */

const net = (n: string) => (n === '-' ? '0' : n);

export function simulate(parts: readonly PartSpec[], volts: number) {
  const list: Part[] = parts.map((p) => ({
    id: p.id,
    definition: builtInComponents.find((d) => d.id === p.def)!,
    pins: Object.fromEntries(Object.entries(p.pins).map(([k, v]) => [k, net(v)])),
    ...(p.settings && { settings: p.settings }),
  }));
  const run = new Run(partsNetlist(list, [V('Vsupply', '+', '0', volts)]), {
    sampleInterval: 1e-3,
  });
  let t = 0;
  const api = {
    run,
    advance(dt: number) {
      t += dt;
      run.advance(t);
      return api;
    },
    set(component: string, stimulus: string, value: StimulusValue) {
      run.setStimulus(component, stimulus, value);
      return api;
    },
    volts: (node: string) => run.values().nodeVoltages[node] ?? 0,
    high: (node: string) => (run.values().nodeVoltages[node] ?? 0) > volts / 2,
    /** An LED's current (A). */
    current: (component: string) => Math.abs(run.values().elements[`${component}/d`]?.current ?? 0),
  };
  return api;
}

const template = (id: string) => {
  const spec = LOGIC_CHIP_TEMPLATES.find((s) => s.id === id)!;
  const volts = Number(spec.supply?.settings?.voltage ?? 9);
  return simulate(spec.parts, volts);
};

const SEGMENTS = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
const litSegments = (x: ReturnType<typeof template>) =>
  SEGMENTS.filter((s) => x.volts(s) > 1.5).join('');

describe('logic chip Templates (#275)', () => {
  it('[unit] every logic chip is in at least one Template', () => {
    const used = new Set(LOGIC_CHIP_TEMPLATES.flatMap((t) => t.parts.map((p) => p.def)));
    for (const def of logicChipComponents) expect(used, def.id).toContain(def.id);
  });

  it.each(LOGIC_CHIP_TEMPLATES.map((t) => [t.id] as const))(
    '[unit] %s runs without a Fault',
    (id) => {
      const x = template(id).advance(0.3);
      expect(x.run.faults.map((f) => f.kind)).toEqual([]);
    },
  );

  it('[unit] cd4017-led-chaser lights one LED after another', () => {
    const x = template('cd4017-led-chaser');
    const seen = new Set<string>();
    for (let i = 0; i < 80; i += 1) {
      x.advance(0.05);
      const lit = ['q0', 'q1', 'q2', 'q3'].filter((q) => x.high(q));
      expect(lit.length).toBeLessThanOrEqual(1);
      if (lit[0]) seen.add(lit[0]);
    }
    expect([...seen].sort()).toEqual(['q0', 'q1', 'q2', 'q3']);
  });

  it('[unit] cd4026-count-to-nine shows every digit from 0 to 9', () => {
    const x = template('cd4026-count-to-nine');
    const seen = new Set<string>();
    for (let i = 0; i < 120; i += 1) seen.add(litSegments(x.advance(0.04)));
    expect(seen.size).toBe(10);
  });

  it('[unit] cd4511-bcd-display shows 5 from switches 1 and 3', () => {
    const x = template('cd4511-bcd-display').advance(0.05);
    expect(litSegments(x)).toBe('acdfg');
  });

  it('[unit] 74hc161-count-on-a-display counts 0–9 then goes blank', () => {
    const x = template('74hc161-count-on-a-display');
    const seen = new Set<string>();
    for (let i = 0; i < 200; i += 1) seen.add(litSegments(x.advance(0.04)));
    expect(seen).toContain('');
    expect(seen).toContain('abcdefg');
    // 0–9 and blank.
    expect(seen.size).toBe(11);
  });

  it('[unit] cd4040-divider halves the speed at each output', () => {
    const x = template('cd4040-divider');
    const edges: Record<string, number> = { q1: 0, q2: 0, q3: 0, q4: 0 };
    const before = Object.fromEntries(Object.keys(edges).map((q) => [q, x.high(q)]));
    for (let i = 0; i < 400; i += 1) {
      x.advance(0.005);
      for (const q of Object.keys(edges)) {
        if (x.high(q) !== before[q]) edges[q] = (edges[q] ?? 0) + 1;
        before[q] = x.high(q);
      }
    }
    expect(edges.q1).toBeGreaterThan(8);
    for (const [slow, fast] of [
      ['q2', 'q1'],
      ['q3', 'q2'],
      ['q4', 'q3'],
    ] as const)
      expect(Math.abs(edges[slow]! * 2 - edges[fast]!)).toBeLessThanOrEqual(2);
  });

  it('[unit] cd4060-slow-blinker blinks Q4 about twice a second', () => {
    const x = template('cd4060-slow-blinker');
    let edges = 0;
    let before = x.high('q4');
    for (let i = 0; i < 300; i += 1) {
      x.advance(0.01);
      if (x.high('q4') !== before) edges += 1;
      before = x.high('q4');
    }
    // Over 3 s: about 2 blinks a second is 12 edges.
    expect(edges).toBeGreaterThanOrEqual(6);
    expect(edges).toBeLessThanOrEqual(24);
  });

  it('[unit] cd4013-push-on-push-off toggles with each press', () => {
    const x = template('cd4013-push-on-push-off').advance(0.1);
    expect(x.high('q')).toBe(false);
    x.set('button', 'pressed', true).advance(0.05).set('button', 'pressed', false).advance(0.05);
    expect(x.high('q')).toBe(true);
    x.set('button', 'pressed', true).advance(0.05).set('button', 'pressed', false).advance(0.05);
    expect(x.high('q')).toBe(false);
  });

  it('[unit] 74hc138-one-of-four pulls only output 0 low', () => {
    const x = template('74hc138-one-of-four').advance(0.05);
    expect(['y0', 'y1', 'y2', 'y3'].map((y) => x.high(y))).toEqual([false, true, true, true]);
    expect(x.current('led-0')).toBeGreaterThan(0.002);
  });

  it('[unit] 74hc157-pick-an-input passes switch 1 to the LED', () => {
    const x = template('74hc157-pick-an-input').advance(0.05);
    expect(x.high('out')).toBe(true);
  });

  it('[unit] 74hc245-bus-buffer copies the switches to the LEDs', () => {
    const x = template('74hc245-bus-buffer').advance(0.05);
    expect(['b0', 'b1', 'b2', 'b3'].map((b) => x.high(b))).toEqual([true, false, true, true]);
  });

  it('[unit] 74hc573-hold-a-number copies while the button is held, then holds', () => {
    const x = template('74hc573-hold-a-number').advance(0.05);
    expect(['q0', 'q1', 'q2', 'q3'].map((q) => x.high(q))).toEqual([false, false, false, false]);
    x.set('button', 'pressed', true).advance(0.05);
    expect(['q0', 'q1', 'q2', 'q3'].map((q) => x.high(q))).toEqual([true, true, false, true]);
    x.set('button', 'pressed', false).advance(0.05);
    expect(['q0', 'q1', 'q2', 'q3'].map((q) => x.high(q))).toEqual([true, true, false, true]);
  });

  it('[unit] 74hc283-adder shows 3 + 1 = 4', () => {
    const x = template('74hc283-adder').advance(0.05);
    expect(['s0', 's1', 's2'].map((s) => x.high(s))).toEqual([false, false, true]);
  });

  it('[unit] 74hc85-compare lights A > B for 2 and 1', () => {
    const x = template('74hc85-compare').advance(0.05);
    expect(['bigger', 'same', 'smaller'].map((n) => x.high(n))).toEqual([true, false, false]);
  });
});
