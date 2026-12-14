import { describe, expect, it } from 'vitest';

import { WIRELESS } from '../../scripts/templates/specs/wireless.ts';
import { builtInComponents, type StimulusValue } from '../../src/model';
import { V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation } from '../../src/sim/transient';

/**
 * The wireless Templates (#285) run their sample Programs, in C and in
 * Python, and do what their words say.
 */

const net = (n: string) => (n === '-' ? '0' : n);

function sim(id: string) {
  const spec = WIRELESS.find((s) => s.id === id)!;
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
  const text: Record<string, string> = {};
  const phone: string[] = [];
  return {
    run(dt: number) {
      t += dt;
      s.advance(t);
      for (const m of s.takeMessages().messages) {
        if (m.type === 'serial') text[m.component] = (text[m.component] ?? '') + m.text;
        if (m.type === 'error') text.error = (text.error ?? '') + JSON.stringify(m);
        if (m.type === 'radio' && m.to.includes('phone'))
          phone.push(String.fromCharCode(...m.bytes));
      }
      return text;
    },
    set(c: string, st: string, v: StimulusValue) {
      s.apply({ type: 'stimulus', component: c, stimulus: st, value: v });
    },
    phone: (component: string, value: string) =>
      s.apply({ type: 'serialInput', component, text: value }),
    heard: () => phone.join(''),
    v: (node: string) => s.values().nodeVoltages[node] ?? 0,
  };
}

describe('433 MHz doorbell Templates (#285)', () => {
  it.each(['ask433-wireless-doorbell', 'pico-ask433-wireless-doorbell'])(
    '%s rings when the button is pressed, and not before',
    (id) => {
      const x = sim(id);
      let out = x.run(0.6);
      expect(out.error).toBeUndefined();
      expect(out.bell ?? '').not.toContain('Ding dong!');
      x.set('button', 'pressed', true);
      out = x.run(0.5);
      expect(out.sender).toContain('Sent Ding');
      expect(out.bell).toContain('Ding dong!');
    },
  );
});

describe('Bluetooth LED Templates (#285)', () => {
  it.each([
    ['hc06-bluetooth-led', 'bluetooth', 'led-a'],
    ['pico-hc06-bluetooth', 'bluetooth', 'led-a'],
    ['hm10-ble-led', 'ble', 'led-a'],
    ['pico-hm10-ble', 'ble', 'led-a'],
  ])('%s: the phone switches the LED', (id, module, node) => {
    const x = sim(id);
    const out = x.run(0.8);
    expect(out.error).toBeUndefined();
    expect(x.v(node)).toBeLessThan(1);
    x.phone(module, '1');
    x.run(0.3);
    expect(x.v(node)).toBeGreaterThan(1.5);
    expect(x.heard()).toContain('LED on');
  });

  it('the HM-10 Template lights its STATE LED once the phone connects', () => {
    const x = sim('hm10-ble-led');
    x.run(0.8);
    x.phone('ble', '1');
    x.run(0.3);
    expect(x.v('linked')).toBeGreaterThan(2.5);
  });
});

describe('LoRa weather beacon Templates (#285)', () => {
  it.each(['lora-weather-beacon', 'pico-lora-weather-beacon'])(
    '%s carries the temperature to the base',
    (id) => {
      const x = sim(id);
      x.set('thermometer', 'temperature', 30);
      const out = x.run(2.4);
      expect(out.error).toBeUndefined();
      expect(out.beacon).toContain('Sent 1');
      expect(out.base).toMatch(/Beacon \d: 3\d\.\d C/);
    },
  );
});
