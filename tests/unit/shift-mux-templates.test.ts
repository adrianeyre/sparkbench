import { describe, expect, it } from 'vitest';

import { SHIFT_MUX } from '../../scripts/templates/specs/shift-mux.ts';
import { builtInComponents, type StimulusValue } from '../../src/model';
import { V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation } from '../../src/sim/transient';

/**
 * The shift register, multiplexer and level shifter Templates (#245) run in C
 * and in Python and do what they say: LEDs from three Pins, buttons read
 * through a 74HC165, knobs read through a CD4051 or a 74HC4067, and a 5 V
 * sonar read by a 3.3 V board through a TXS0108.
 */

const net = (n: string) => (n === '-' ? '0' : n);

/** `wipers` turns knobs: each one's wiper Setting, from 0 to 1. */
function sim(id: string, wipers: Record<string, number> = {}) {
  const spec = SHIFT_MUX.find((s) => s.id === id)!;
  const parts = spec.parts.map((p) => ({
    id: p.id,
    definition: builtInComponents.find((d) => d.id === p.def)!,
    pins: Object.fromEntries(Object.entries(p.pins).map(([k, v]) => [k, net(v)])),
    ...(p.settings && {
      settings: { ...p.settings, ...(wipers[p.id] !== undefined && { wiper: wipers[p.id] }) },
    }),
    ...(p.program && { program: p.program }),
    ...(p.programLanguage && { programLanguage: p.programLanguage }),
  })) as Part[];
  const supply = spec.supply === null ? [] : [V('Vsupply', '+', '0', 9)];
  const s = new TransientSimulation(partsNetlist(parts, supply), { sampleInterval: 1e-3 });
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

const lit = (x: ReturnType<typeof sim>) =>
  [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (x.v(`led${i}-a`) > 1.5 ? 1 : 0)).join('');

const lines = (text: string) => text.trim().split('\n');

describe('74HC595 Templates (#245)', () => {
  it('shift-register-knight-rider runs one light along the 8 LEDs', () => {
    const x = sim('shift-register-knight-rider');
    const seen = new Set<string>();
    for (let i = 0; i < 12; i++) {
      x.run(0.04);
      seen.add(lit(x));
    }
    expect(x.run(0)).not.toContain('ERROR');
    // One LED at a time, and the light moves across most of them.
    for (const pattern of seen) expect(pattern.split('1').length - 1).toBeLessThanOrEqual(1);
    expect(seen.size).toBeGreaterThanOrEqual(5);
  });

  it('pico-shift-register-counter counts in binary on the LEDs', () => {
    const x = sim('pico-shift-register-counter');
    const out = x.run(0.75);
    expect(out).not.toContain('ERROR');
    const last = Number(lines(out).at(-1)!.replace('Showing ', ''));
    expect(last).toBeGreaterThanOrEqual(2);
    // Q0 is the lowest bit.
    const shown = [...lit(x)].reverse().join('');
    expect(parseInt(shown, 2)).toBe(last);
  });
});

describe('74HC165 Templates (#245)', () => {
  it('shift-register-buttons prints each button as its own bit', () => {
    const x = sim('shift-register-buttons');
    expect(x.run(0.1)).toContain('Buttons: 0');
    x.set('button0', 'pressed', true);
    x.set('button2', 'pressed', true);
    const out = x.run(0.1);
    expect(out).not.toContain('ERROR');
    // A is the last bit out, so the lowest bit; nothing is lost.
    expect(lines(out).at(-1)).toBe('Buttons: 101');
    expect(x.v('led-a')).toBeGreaterThan(1.5);
  });

  it('pico-shift-register-buttons reads the buttons by bit-banging', () => {
    const x = sim('pico-shift-register-buttons');
    expect(x.run(0.2)).toContain('Buttons: 0b0');
    x.set('button1', 'pressed', true);
    x.set('button3', 'pressed', true);
    const out = x.run(0.2);
    expect(out).not.toContain('ERROR');
    expect(lines(out).at(-1)).toBe('Buttons: 0b1010');
  });
});

describe('analog multiplexer Templates (#245)', () => {
  it('analog-mux-knobs reads each knob on its own channel', () => {
    const x = sim('analog-mux-knobs', { knob1: 0.2, knob3: 0.9 });
    const out = x.run(0.5);
    expect(out).not.toContain('ERROR');
    const values = lines(out).at(-1)!.trim().split(/\s+/).map(Number);
    expect(values).toHaveLength(4);
    // knob0 and knob2 at the middle; knob1 and knob3 turned far apart.
    expect(Math.abs(values[0]! - 512)).toBeLessThan(40);
    expect(Math.abs(values[2]! - 512)).toBeLessThan(40);
    expect(Math.abs(values[1]! - values[3]!)).toBeGreaterThan(500);
    expect(x.v('led-a')).toBeGreaterThan(1.5);
  });

  // #319: a knob at either end of its track (one of its two resistors 0 Ω) still runs.
  it.each([
    ['analog-mux-knobs', 0, 1023],
    ['analog-mux-knobs', 1, 0],
    ['analog-mux-16', 0, 1023],
    ['analog-mux-16', 1, 0],
  ])('%s with every knob at Knob position %d reads %d', (id, wiper, expected) => {
    const spec = SHIFT_MUX.find((s) => s.id === id)!;
    const knobs = spec.parts.filter((p) => p.def === 'potentiometer').map((p) => p.id);
    const x = sim(id, Object.fromEntries(knobs.map((k) => [k, wiper])));
    const out = x.run(0.7);
    expect(out).not.toContain('ERROR');
    const values = [
      ...lines(out)
        .at(-1)!
        .matchAll(/(?:=|^|\s)(\d+)/g),
    ].map((m) => Number(m[1]));
    expect(values).toHaveLength(4);
    for (const v of values) expect(Math.abs(v - expected)).toBeLessThanOrEqual(2);
  });

  it('pico-analog-mux-knobs reads the knobs with ADC through the CD4051', () => {
    const x = sim('pico-analog-mux-knobs', { knob2: 0.1 });
    const out = x.run(0.6);
    expect(out).not.toContain('ERROR');
    const values = JSON.parse(lines(out).at(-1)!) as number[];
    expect(Math.abs(values[0]! - 32768)).toBeLessThan(3000);
    expect(Math.abs(values[2]! - 32768)).toBeGreaterThan(20000);
  });

  it('analog-mux-16 reads four channels of the 74HC4067', () => {
    const x = sim('analog-mux-16', { knob0: 0.25 });
    const out = x.run(0.7);
    expect(out).not.toContain('ERROR');
    const last = lines(out).at(-1)!;
    const values = [...last.matchAll(/C\d+=(\d+)/g)].map((m) => Number(m[1]));
    expect(values).toHaveLength(4);
    expect(Math.abs(values[1]! - 512)).toBeLessThan(40);
    expect(Math.abs(values[0]! - 512)).toBeGreaterThan(150);
  });

  it('pico-analog-mux-16 reads channels 0, 5, 10 and 15', () => {
    const x = sim('pico-analog-mux-16', { knob3: 0.9 });
    const out = x.run(0.7);
    expect(out).not.toContain('ERROR');
    const values = JSON.parse(lines(out).at(-1)!) as number[];
    expect(values).toHaveLength(4);
    expect(Math.abs(values[0]! - 32768)).toBeLessThan(3000);
    expect(Math.abs(values[3]! - 32768)).toBeGreaterThan(20000);
  });
});

describe('TXS0108 Templates (#245)', () => {
  for (const id of ['pico-level-shifted-sonar', 'level-shifted-sonar']) {
    it(`${id} reads the 5 V sonar through the level shifter`, () => {
      const x = sim(id);
      x.set('sonar', 'distance', 50);
      let out = x.run(0.5);
      expect(out).not.toContain('ERROR');
      expect(lines(out).at(-1)).toMatch(/^Distance: (49|50|51) cm$/);
      expect(x.v('led-a')).toBeLessThan(0.5);
      x.set('sonar', 'distance', 10);
      out = x.run(0.5);
      expect(lines(out).at(-1)).toMatch(/^Distance: (9|10|11) cm$/);
      expect(x.v('led-a')).toBeGreaterThan(1.5);
      // The echo the board sees stays at 3.3 V.
      expect(x.v('echo-b')).toBeLessThan(5.5);
    });
  }
});
