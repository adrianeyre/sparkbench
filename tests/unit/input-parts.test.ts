import { describe, expect, it } from 'vitest';

import { INPUT_PARTS } from '../../scripts/templates/specs/input-parts.ts';
import { busDiagnoses } from '../../src/learning/diagnostics/bus-diagnose';
import { inputDiagnoses } from '../../src/learning/diagnostics/input-diagnose';
import { builtInComponents, touchKeypad, type StimulusValue } from '../../src/model';
import type { Component } from '../../src/model/circuit';
import { V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation, type Sample } from '../../src/sim/transient';

/**
 * The input parts' Template Programs (#242) run and answer their part: each
 * Template's Program, in C or Python, prints or lights what the part reads.
 */

const net = (n: string) => (n === '-' ? '0' : n);

function sim(id: string) {
  const spec = INPUT_PARTS.find((s) => s.id === id)!;
  const parts: Part[] = spec.parts.map((p) => ({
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
    current(el: string) {
      return Math.abs(s.branchCurrent(el));
    },
  };
}

const press = (x: ReturnType<typeof sim>, c: string, st: string, hold = 0.1) => {
  x.set(c, st, true);
  x.run(hold);
  x.set(c, st, false);
  x.run(0.1);
};

describe('input part Templates (#242)', () => {
  it('keypad-4x4-serial', () => {
    const x = sim('keypad-4x4-serial');
    x.run(0.1);
    press(x, 'keypad', 'key7');
    press(x, 'keypad', 'keyD');
    const out = x.run(0.1);
    expect(out).toContain('Key: 7');
    expect(out).toContain('Key: D');
  });

  it('pico-keypad-scanner', () => {
    const x = sim('pico-keypad-scanner');
    x.run(0.5);
    press(x, 'keypad', 'key5');
    press(x, 'keypad', 'keyHash');
    const out = x.run(0.1);
    expect(out).toContain('Key: 5');
    expect(out).toContain('Key: #');
  });

  it('keypad-1x4-leds', () => {
    const x = sim('keypad-1x4-leds');
    x.run(0.1);
    x.set('keys', 'key3', true);
    x.run(0.1);
    const v = x.s.values().nodeVoltages;
    expect(v['l3']).toBeGreaterThan(4);
    expect(v['l1']).toBeLessThan(0.1);
  });

  it('encoder-dimmer', () => {
    const x = sim('encoder-dimmer');
    x.run(0.1);
    x.set('encoder', 'turn', 18 * 3);
    x.run(0.2);
    x.set('encoder', 'turn', 18 * 30);
    x.run(0.3);
    x.set('encoder', 'pressed', true);
    const out = x.run(0.1);
    expect(out).toContain('Brightness: 3');
    expect(out).toContain('Brightness: 10');
  });

  it('pico-rotary-encoder', () => {
    const x = sim('pico-rotary-encoder');
    x.run(0.5);
    x.set('encoder', 'turn', 18 * 4);
    x.run(0.3);
    x.set('encoder', 'pressed', true);
    const out = x.run(0.2);
    expect(out).toContain('Brightness: 4');
  });

  it('touch-keypad-serial', () => {
    const x = sim('touch-keypad-serial');
    x.run(0.1);
    x.set('touch', 'touch5', true);
    const out = x.run(0.1);
    expect(out).toContain('5 touched');
  });

  it('pico-touch-keypad', () => {
    const x = sim('pico-touch-keypad');
    x.run(0.5);
    x.set('touch', 'touch11', true);
    const out = x.run(0.2);
    expect(out).toContain('Pad 11 touched');
  });

  it('joystick-reader', () => {
    const x = sim('joystick-reader');
    x.run(0.3);
    x.set('stick', 'stickX', 100);
    x.set('stick', 'pressed', true);
    const out = x.run(0.3);
    expect(out).toMatch(/X: 51[01] {2}Y: 51[01]/);
    expect(out).toContain('X: 1023  Y: 511  pressed');
  });

  it('menu-buttons', () => {
    const x = sim('menu-buttons');
    x.run(0.1);
    press(x, 'nav', 'navLeft');
    press(x, 'ad', 'button3');
    press(x, 'ad', 'button1');
    const out = x.run(0.1);
    expect(out).toContain('Left');
    expect(out).toContain('Button 3');
    expect(out).toContain('Button 1');
  });

  it('pico-keypad-4x4', () => {
    const x = sim('pico-keypad-4x4');
    x.run(0.5);
    x.set('keypad', 'keyB', true);
    x.run(0.1);
    expect(x.s.values().nodeVoltages['gp15']).toBeGreaterThan(3);
    x.set('keypad', 'keyB', false);
    x.run(0.1);
    press(x, 'keypad', 'keyStar');
    const out = x.run(0.1);
    expect(out).toContain('Key: B');
    expect(out).toContain('Key: *');
    expect(out).not.toContain('ERROR');
  });

  it('pico-keypad-1x4', () => {
    const x = sim('pico-keypad-1x4');
    x.run(0.5);
    x.set('keys', 'key2', true);
    x.run(0.1);
    const v = x.s.values().nodeVoltages;
    expect(v['l2']).toBeGreaterThan(3);
    expect(v['l4']).toBeLessThan(0.1);
    expect(x.run(0.01)).not.toContain('ERROR');
  });

  it('pico-joystick', () => {
    const x = sim('pico-joystick');
    x.run(0.5);
    x.set('stick', 'stickY', 100);
    x.set('stick', 'pressed', true);
    const out = x.run(0.5);
    expect(out).toMatch(/X: 3\d{4} {2}Y: 3\d{4}\n/);
    expect(out).toMatch(/X: 3\d{4} {2}Y: 6\d{4} {2}pressed/);
    expect(out).not.toContain('ERROR');
  });

  it('pico-menu-buttons', () => {
    const x = sim('pico-menu-buttons');
    x.run(0.5);
    press(x, 'nav', 'navUp');
    for (const n of [1, 2, 3, 4, 5]) press(x, 'ad', `button${n}`);
    const out = x.run(0.1);
    expect(out).toBe('Up\nButton 1\nButton 2\nButton 3\nButton 4\nButton 5\n');
  });
});

describe('the touch keypad wired wrongly (#242, ADR-0063)', () => {
  const diagnose = (parts: readonly Part[], sample: Sample | null) =>
    busDiagnoses(
      parts.map((p) => ({
        component: {
          id: p.id,
          definitionId: p.definition.id,
          settings: p.settings ?? {},
        } as unknown as Component,
        definition: p.definition,
      })),
      (id, pinId) => parts.find((p) => p.id === id)!.pins[pinId] ?? `${id}:${pinId}`,
      sample,
    ).map((d) => d.rule);

  const spec = INPUT_PARTS.find((s) => s.id === 'touch-keypad-serial')!;
  const board = spec.parts.find((p) => p.id === 'board')!;
  const nano: Part = {
    id: 'board',
    definition: builtInComponents.find((d) => d.id === 'microcontroller')!,
    pins: { GND: '0', GND2: '0', '3V3': 'v33', A4: 'sda', A5: 'scl' },
    program: board.program!,
  };
  const pins = { vcc: 'v33', gnd: '0', sda: 'sda', scl: 'scl' };

  it('at another address the Program says so, and the Diagnosis names both addresses', () => {
    const parts: Part[] = [
      nano,
      { id: 'touch', definition: touchKeypad, pins, settings: { address: '0x5B' } },
    ];
    const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
    sim.advance(0.05);
    const text = sim
      .takeMessages()
      .messages.map((m) => (m.type === 'serial' ? m.text : ''))
      .join('');
    expect(text).toContain('No touch keypad found');
    expect(diagnose(parts, { digital: sim.digitalState() } as unknown as Sample)).toContain(
      'i2cWrongAddress',
    );
  });

  it('SDA and SCL swapped is a Diagnosis', () => {
    const parts: Part[] = [
      nano,
      { id: 'touch', definition: touchKeypad, pins: { ...pins, sda: 'scl', scl: 'sda' } },
    ];
    expect(diagnose(parts, null)).toContain('i2cSwapped');
  });
});

describe("the input part Templates' wiring (#242, ADR-0063)", () => {
  it.each(INPUT_PARTS.map((s) => s.id))('%s has no keypad or encoder Diagnosis', (id) => {
    const spec = INPUT_PARTS.find((s) => s.id === id)!;
    const known = spec.parts.map((p) => ({
      component: { id: p.id, definitionId: p.def, settings: {} } as unknown as Component,
      definition: builtInComponents.find((d) => d.id === p.def)!,
    }));
    const netOf = (c: string, pinId: string) =>
      spec.parts.find((p) => p.id === c)!.pins[pinId] ?? `${c}:${pinId}`;
    expect(inputDiagnoses(known, netOf)).toEqual([]);
  });
});
