import { describe, expect, it } from 'vitest';

import { EXPANDERS } from '../../scripts/templates/specs/expanders.ts';
import { builtInComponents, type StimulusValue } from '../../src/model';
import { V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation } from '../../src/sim/transient';

/**
 * The I/O expander, ADC, DAC and EEPROM Templates (#245) run their Programs
 * in C and Python and do something you can see: LEDs that follow buttons or
 * count, readings in the Serial monitor, a word read back from the EEPROM.
 */

const net = (n: string) => (n === '-' ? '0' : n);

function sim(id: string) {
  const spec = EXPANDERS.find((s) => s.id === id)!;
  const parts = spec.parts.map((p) => ({
    id: p.id,
    definition: builtInComponents.find((d) => d.id === p.def)!,
    pins: Object.fromEntries(Object.entries(p.pins).map(([k, v]) => [k, net(v)])),
    ...(p.settings && { settings: p.settings }),
    ...(p.program && { program: p.program }),
    ...(p.programLanguage && { programLanguage: p.programLanguage }),
  })) as Part[];
  const s = new TransientSimulation(partsNetlist(parts, [V('Vsupply', '+', '0', 9)]), {
    sampleInterval: 1e-3,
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

const lines = (text: string) => text.trim().split(/\r?\n/);
/** Whether an LED's series resistor (between `a` and `b`) carries current. */
const lit = (x: ReturnType<typeof sim>, a: string, b: string) => Math.abs(x.v(a) - x.v(b)) > 0.5;

describe('I/O expander Templates (#245)', () => {
  it('pcf8574-buttons-leds: a pressed button lights the LED opposite it', () => {
    const x = sim('pcf8574-buttons-leds');
    let out = x.run(0.3);
    expect(out).not.toContain('ERROR');
    expect(lit(x, 'v5', 'led5-a')).toBe(false);
    x.set('button1', 'pressed', true);
    out = x.run(0.3);
    expect(lines(out).at(-1)).toBe('Buttons: 1101');
    expect(lit(x, 'v5', 'led5-a')).toBe(true);
    expect(lit(x, 'v5', 'led4-a')).toBe(false);
  });

  it('pcf8574-python: one light runs along the LEDs', () => {
    const x = sim('pcf8574-python');
    const out = x.run(0.6);
    expect(out).not.toContain('ERROR');
    expect(lines(out).slice(0, 2)).toEqual(['LED 0', 'LED 1']);
    const on = [0, 1, 2, 3].filter((n) => lit(x, 'v33', `led${n}-a`));
    expect(on).toHaveLength(1);
  });

  it.each(['mcp23017-binary-counter', 'mcp23017-python'])(
    '%s counts in binary and the button starts again',
    (id) => {
      const x = sim(id);
      let out = x.run(1.3);
      expect(out).not.toContain('ERROR');
      expect(
        lines(out)
          .slice(0, 3)
          .map((l) => l.replace(':', '')),
      ).toEqual(['Count 0', 'Count 1', 'Count 2']);
      // Count 2 is showing: only GPA1's LED is lit.
      expect([0, 1, 2, 3].map((n) => x.v(`gpa${n}`) > 1.5)).toEqual([false, true, false, false]);
      x.set('restart', 'pressed', true);
      out = x.run(0.6);
      expect(lines(out).at(-1)!.replace(':', '')).toBe('Count 0');
    },
  );
});

describe('ADC and DAC Templates (#245)', () => {
  it('ads1115-voltmeter reads the knob at half way and A0-A1 near zero', () => {
    const x = sim('ads1115-voltmeter');
    const out = x.run(1.2);
    expect(out).not.toContain('ERROR');
    const last = lines(out).at(-1)!;
    const [a0, diff] = [...last.matchAll(/(-?\d+\.\d+) V/g)].map((m) => Number(m[1]));
    expect(a0).toBeCloseTo(x.v('knob'), 2);
    expect(Math.abs(diff!)).toBeLessThan(0.3);
  });

  it('ads1115-python prints the knob voltage', () => {
    const x = sim('ads1115-python');
    const out = x.run(1.2);
    expect(out).not.toContain('ERROR');
    const volts = Number(lines(out).at(-1)!.split('  ')[1]!.replace(' V', ''));
    expect(volts).toBeCloseTo(x.v('knob'), 2);
  });

  it('mcp4725-dimmer steps its output up and A0 reads it back', () => {
    const x = sim('mcp4725-dimmer');
    const out = x.run(1.4);
    expect(out).not.toContain('ERROR');
    const readings = lines(out).map((l) => Number(l.split(' -> ')[1]!.replace(' V', '')));
    expect(readings[0]).toBeLessThan(0.1);
    expect(readings.at(-1)).toBeGreaterThan(readings[1]!);
  });

  it('mcp4725-python climbs in steps the ADC reads back', () => {
    const x = sim('mcp4725-python');
    const out = x.run(1.2);
    expect(out).not.toContain('ERROR');
    const readings = lines(out).map((l) => Number(l.split('-> ')[1]!.replace(' V', '')));
    expect(readings.length).toBeGreaterThan(3);
    expect(readings[1]).toBeGreaterThan(readings[0]!);
    expect(readings[3]).toBeGreaterThan(readings[2]!);
  });
});

describe('EEPROM Templates (#245)', () => {
  it('eeprom-24lc256-wire reads the word back and counts in the first byte', () => {
    const x = sim('eeprom-24lc256-wire');
    const out = x.run(2.2);
    expect(out).not.toContain('ERROR');
    expect(lines(out)).toEqual(['Read back: Hello', 'Stored: 0', 'Stored: 1', 'Stored: 2']);
  });

  it('eeprom-24lc256-python reads the word back with addrsize=16 and counts', () => {
    const x = sim('eeprom-24lc256-python');
    const out = x.run(2.2);
    expect(out).not.toContain('ERROR');
    expect(lines(out)).toEqual(["Read back: b'Hello'", 'Stored: 0', 'Stored: 1', 'Stored: 2']);
  });
});
