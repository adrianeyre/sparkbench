import { describe, expect, it } from 'vitest';

import { FORCE_SENSORS } from '../../scripts/templates/specs/force-sensors.ts';
import { builtInComponents, type StimulusValue } from '../../src/model';
import { V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation } from '../../src/sim/transient';

/**
 * The analog sensors' Python Templates (#240) run and answer their part: the
 * ACS712, the voltage sensor module and the capacitive soil sensor, each read
 * with ADC on a Pico-style board, print what they read and light an LED.
 */

const net = (n: string) => (n === '-' ? '0' : n);

function sim(id: string, supply = 9) {
  const spec = FORCE_SENSORS.find((s) => s.id === id)!;
  const parts = spec.parts.map((p) => ({
    id: p.id,
    definition: builtInComponents.find((d) => d.id === p.def)!,
    pins: Object.fromEntries(Object.entries(p.pins).map(([k, v]) => [k, net(v)])),
    ...(p.settings && { settings: p.settings }),
    ...(p.program && { program: p.program }),
    ...(p.programLanguage && { programLanguage: p.programLanguage }),
  })) as Part[];
  const s = new TransientSimulation(partsNetlist(parts, [V('Vsupply', '+', '0', supply)]), {
    sampleInterval: 1e-3,
  });
  let t = 0;
  let text = '';
  return {
    s,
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
    led: () => s.values().nodeVoltages['led'] ?? 0,
  };
}

const lines = (text: string) => text.trim().split('\n');

describe('analog sensor Templates in Python (#240)', () => {
  it('acs712-python prints the motor current and lights the LED while it flows', () => {
    const x = sim('acs712-python');
    const out = x.run(1.5);
    expect(out).not.toContain('ERROR');
    const readings = lines(out).map((l) => Number(l.replace(' mA', '')));
    // A jump as the motor starts, then the little it needs to spin with nothing to turn.
    expect(Math.max(...readings)).toBeGreaterThan(100);
    expect(readings.at(-1)).toBeGreaterThan(30);
    expect(readings.at(-1)).toBeLessThan(60);
    expect(x.led()).toBeGreaterThan(2.5);
  });

  it('voltage-sensor-python reads the 9 V battery', () => {
    const x = sim('voltage-sensor-python');
    const out = x.run(1.5);
    expect(out).not.toContain('ERROR');
    expect(lines(out).at(-1)).toBe('9.0 V');
    expect(x.led()).toBeGreaterThan(2.5);
  });

  it('voltage-sensor-python: a flat 6 V battery leaves the LED dark', () => {
    const x = sim('voltage-sensor-python', 6);
    const out = x.run(1.5);
    expect(lines(out).at(-1)).toBe('6.0 V');
    expect(x.led()).toBeLessThan(0.1);
  });

  it('soil-sensor-python asks for water when dry, not when wet', () => {
    const x = sim('soil-sensor-python');
    x.set('soil', 'moisture', 10);
    let out = x.run(1);
    expect(out).not.toContain('ERROR');
    const dry = Number(lines(out).at(-1)!.replace('Soil: ', ''));
    expect(x.led()).toBeGreaterThan(2.5);
    x.set('soil', 'moisture', 80);
    out = x.run(1);
    const wet = Number(lines(out).at(-1)!.replace('Soil: ', ''));
    expect(wet).toBeLessThan(dry);
    expect(wet).toBeLessThan(21000);
    expect(x.led()).toBeLessThan(0.1);
  });
});
