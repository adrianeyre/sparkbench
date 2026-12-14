import { describe, expect, it } from 'vitest';

import { TEMPERATURE_SENSORS } from '../../scripts/templates/specs/temperature-sensors.ts';
import { builtInComponents, type StimulusValue } from '../../src/model';
import { V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation } from '../../src/sim/transient';

/**
 * The temperature and gas sensor Templates (#238) run and answer their part:
 * each prints what it reads and lights its LED when the reading passes its
 * limit, in C on the Uno-style board and in Python on the Pico-style board.
 */

const net = (n: string) => (n === '-' ? '0' : n);

function sim(id: string) {
  const spec = TEMPERATURE_SENSORS.find((s) => s.id === id)!;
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

const last = (text: string) => text.trim().split(/\r?\n/).at(-1)!.trim();

describe('temperature sensor Templates (#238)', () => {
  it.each([
    ['ds18b20-two-probes', 'led-a'],
    ['ds18b20-python', 'led-a'],
  ])('%s reads both probes and lights the LED when one is warm', (id, led) => {
    const x = sim(id);
    let out = x.run(2.2);
    expect(out).not.toContain('ERROR');
    expect(out).toMatch(/Found 2 probes/);
    expect(out).toContain('20.00 C');
    expect(x.v(led)).toBeLessThan(0.5);
    x.set('tank', 'temperature', 28.5);
    out = x.run(2.2);
    expect(out).toContain('28.50 C');
    expect(x.v(led)).toBeGreaterThan(1.5);
  });

  it.each(['lm35-thermometer', 'lm35-python'])('%s reads 10 mV per degree', (id) => {
    const x = sim(id);
    const out = x.run(0.8);
    expect(out).not.toContain('ERROR');
    expect(Number(last(out).replace(' C', ''))).toBeCloseTo(25, 0);
    expect(x.v('led-a')).toBeLessThan(0.5);
    x.set('lm35', 'temperature', 42);
    expect(Number(last(x.run(0.8)).replace(' C', ''))).toBeCloseTo(42, 0);
    expect(x.v('led-a')).toBeGreaterThan(1.5);
  });

  it.each(['max6675-oven', 'max6675-python'])('%s reads the thermocouple', (id) => {
    const x = sim(id);
    let out = x.run(1.8);
    expect(out).not.toContain('ERROR');
    expect(last(out)).toBe('25.00 C');
    x.set('thermocouple', 'temperature', 200);
    out = x.run(1.2);
    expect(last(out)).toBe('200.00 C');
    expect(x.v('led-a')).toBeGreaterThan(1.5);
    x.set('thermocouple', 'probeOpen', true);
    expect(last(x.run(1.2))).toBe('Thermocouple open: check the probe.');
  });
});

describe('gas sensor Templates (#238)', () => {
  it.each([
    ['mq7-co-alarm', 30, 10, 400],
    ['mq7-python', 30, 10, 400],
    ['mq3-breathalyser', 10, 20, 800],
    ['mq3-python', 10, 20, 800],
  ] as const)(
    '%s waits for warm-up, then lights the LED as the gas rises',
    (id, warm, clean, dirty) => {
      const x = sim(id);
      const out = x.run(warm + 1);
      expect(out).not.toContain('ERROR');
      expect(out).toContain('Warming up');
      expect(x.v('led-a')).toBeLessThan(0.5);
      x.set('gas', 'gas', clean);
      x.set('gas', 'gas', dirty);
      expect(x.run(1)).not.toContain('ERROR');
      expect(x.v('led-a')).toBeGreaterThan(1.5);
    },
  );

  it.each(['mq135-air-quality', 'mq135-python'])('%s: fresh, then stuffy', (id) => {
    const x = sim(id);
    let out = x.run(21.5);
    expect(out).not.toContain('ERROR');
    const fresh = last(out);
    expect(fresh).toMatch(/Fresh$/);
    expect(Number(fresh.match(/CO2: (\d+)/)![1])).toBeGreaterThan(300);
    expect(Number(fresh.match(/CO2: (\d+)/)![1])).toBeLessThan(550);
    expect(x.v('green-a')).toBeGreaterThan(1.5);
    x.set('gas', 'gas', 2000);
    out = x.run(1.2);
    expect(last(out)).toMatch(/Stuffy! Open a window\.$/);
    expect(x.v('red-a')).toBeGreaterThan(1.5);
    expect(x.v('green-a')).toBeLessThan(0.5);
  });
});
