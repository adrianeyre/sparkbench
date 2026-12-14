import { describe, expect, it } from 'vitest';
import {
  breadboard,
  builtInComponents,
  immersionHeater,
  perfboard,
  type ComponentDefinition,
} from '../model/definitions';
import { Definitions } from '../model/definitions/registry';
import { part, rmsCurrent, runMains, wired } from './testing/household';
import { runCircuit, type CircuitRun } from './testing/run-circuit';

/** The lamp holder's bulb types and more household fittings (#291), on the Mains supply. */

const mains = () => part('mains', 'mains-supply', { supply: '230V50Hz' });
const level = (run: CircuitRun, id: string) =>
  Number(run.samples.at(-1)?.digital?.[id]?.level ?? 0);
const kinds = (run: CircuitRun) => run.faults().map((f) => f.kind);

const lampRun = (settings: Record<string, string | number> = {}) =>
  runMains(
    wired(
      [mains(), part('lamp', 'lamp-holder', { wattage: 60, ...settings })],
      [
        ['mains.L', 'lamp.L'],
        ['lamp.N', 'mains.N'],
      ],
    ),
  );

/** Real power over apparent power at the supply, over the last cycle. */
function powerFactor(run: CircuitRun): number {
  const source = run.run.lastCycle!['mains/source']!;
  return Math.abs(source.power) / (Math.abs(source.voltage) * source.current);
}

describe('the lamp holder’s bulb (#291)', () => {
  it('keeps today’s lamp by default: 60 W, 0.26 A, fully lit, a power factor of 1', () => {
    const run = lampRun();
    run.until(0.5);
    expect(rmsCurrent(run, 'lamp/filament')).toBeCloseTo(0.26, 2);
    expect(level(run, 'lamp')).toBeCloseTo(0.6, 2);
    expect(powerFactor(run)).toBeGreaterThan(0.98);
    expect(run.faults()).toEqual([]);
  });

  it('draws an inrush through a cold filament: well over twice its running peak at switch-on', () => {
    const run = lampRun({ bulb: 'incandescent' });
    run.until(0.005);
    const peak = (from: number) =>
      Math.max(
        ...run.samples
          .filter((s) => s.time >= from)
          .map((s) => Math.abs(s.elements['lamp/filament']?.current ?? 0)),
      );
    const inrush = peak(0);
    run.until(0.5);
    expect(inrush).toBeGreaterThan(2.5 * peak(0.4));
  });

  it('gives a halogen bulb the same light from about 72% of the power', () => {
    const run = lampRun({ bulb: 'halogen' });
    run.until(0.5);
    const power = Number(run.samples.at(-1)!.digital!.lamp!.power);
    expect(power).toBeGreaterThan(0.68 * 60);
    expect(power).toBeLessThan(0.76 * 60);
    expect(level(run, 'lamp')).toBeGreaterThan(0.55);
  });

  it('warms a CFL up slowly from half brightness', () => {
    const run = lampRun({ bulb: 'cfl' });
    run.until(0.1);
    const start = level(run, 'lamp');
    run.until(3);
    expect(start).toBeGreaterThan(0.25);
    expect(start).toBeLessThan(0.4);
    expect(level(run, 'lamp')).toBeGreaterThan(start);
    expect(level(run, 'lamp')).toBeLessThan(0.6);
  });

  it('lights an LED at once from about 15% of the power, with a low power factor', () => {
    const run = lampRun({ bulb: 'led' });
    run.until(0.3);
    expect(level(run, 'lamp')).toBeCloseTo(0.6, 2);
    const power = Number(run.samples.at(-1)!.digital!.lamp!.power);
    expect(power).toBeGreaterThan(0.12 * 60);
    expect(power).toBeLessThan(0.18 * 60);
    expect(powerFactor(run)).toBeLessThan(0.7);
  });

  /** A lamp on a dimmer at `percent`. */
  const dimmed = (bulb: string, percent: number) => {
    const run = runMains(
      wired(
        [
          mains(),
          part('dimmer', 'dimmer', { level: percent }),
          part('lamp', 'lamp-holder', { wattage: 60, bulb }),
        ],
        [
          ['mains.L', 'dimmer.L'],
          ['dimmer.Lout', 'lamp.L'],
          ['lamp.N', 'mains.N'],
        ],
      ),
    );
    run.until(0.5);
    return level(run, 'lamp');
  };

  it('dims a filament bulb, but an LED drops out on a dimmer turned well down', () => {
    expect(dimmed('incandescent', 30)).toBeGreaterThan(0.02);
    expect(dimmed('led', 30)).toBe(0);
    expect(dimmed('led', 100)).toBeGreaterThan(0.5);
  });
});

describe('mains smoke alarms (#291)', () => {
  const alarms = (linked = true) =>
    runMains(
      wired(
        [mains(), part('hall', 'smoke-alarm'), part('landing', 'smoke-alarm')],
        [
          ['mains.L', 'hall.L'],
          ['hall.L', 'landing.L'],
          ['mains.N', 'hall.N'],
          ['hall.N', 'landing.N'],
          ...(linked ? [['hall.IC', 'landing.IC'] as const] : []),
        ],
      ),
    );

  it('sounds both alarms when one senses smoke, and quiets both when it clears', () => {
    const run = alarms();
    run.until(0.2);
    expect(Math.max(level(run, 'hall'), level(run, 'landing'))).toBeLessThan(0.01);
    run.stimulus('hall', 'smoke', true);
    run.until(0.4);
    expect(level(run, 'hall')).toBe(1);
    expect(level(run, 'landing')).toBe(1);
    run.stimulus('hall', 'smoke', false);
    run.until(0.6);
    expect(Math.max(level(run, 'hall'), level(run, 'landing'))).toBeLessThan(0.01);
    expect(run.faults()).toEqual([]);
  });

  it('sounds both from either alarm’s test button', () => {
    const run = alarms();
    run.until(0.2);
    run.stimulus('landing', 'test', true);
    run.until(0.4);
    expect(level(run, 'hall')).toBe(1);
    expect(level(run, 'landing')).toBe(1);
  });

  it('sounds only the alarm that senses smoke when the IC terminals aren’t joined', () => {
    const run = alarms(false);
    run.until(0.2);
    run.stimulus('hall', 'smoke', true);
    run.until(0.4);
    expect(level(run, 'hall')).toBe(1);
    expect(level(run, 'landing')).toBeLessThan(0.01);
  });

  it('still sounds in a power cut, from its battery', () => {
    const run = alarms();
    run.until(0.2);
    run.setSetting('mains', 'on', false);
    run.stimulus('hall', 'smoke', true);
    run.until(0.5);
    expect(level(run, 'landing')).toBe(1);
  });
});

describe('fused spur (#291)', () => {
  const spur = (fuse: number, power: number) =>
    runMains(
      wired(
        [mains(), part('spur', 'fused-spur', { fuse }), part('rail', 'appliance', { power })],
        [
          ['mains.L', 'spur.Lin'],
          ['mains.N', 'spur.Nin'],
          ['spur.Lout', 'rail.L'],
          ['spur.Nout', 'rail.N'],
        ],
      ),
    );

  it('feeds its appliance through its own fuse, and its switch cuts it off', () => {
    const run = spur(13, 2000);
    run.until(0.3);
    expect(rmsCurrent(run, 'rail/element')).toBeGreaterThan(8);
    run.stimulus('spur', 'on', false);
    run.until(0.5);
    expect(rmsCurrent(run, 'rail/element')).toBeLessThan(0.01);
    expect(run.faults()).toEqual([]);
  });

  it('blows a 3 A fuse under a 2 kW appliance, naming the spur', () => {
    const run = spur(3, 2000);
    run.until(2);
    const blown = run.faults().find((f) => f.kind === 'fuseBlown');
    expect(blown?.components).toEqual(['spur']);
    expect(rmsCurrent(run, 'rail/element')).toBeLessThan(0.01);
  });
});

describe('USB wall socket (#291)', () => {
  const socket = () =>
    runMains(
      wired(
        [mains(), part('socket', 'usb-wall-socket')],
        [
          ['mains.L', 'socket.L'],
          ['mains.N', 'socket.N'],
        ],
      ),
    );
  const volts = (run: CircuitRun) => run.samples.at(-1)!.elements['socket/bleed']!.voltage;

  it('gives 5 V on its USB port while it has the mains, and none in a power cut', () => {
    const run = socket();
    run.until(0.3);
    expect(volts(run)).toBeGreaterThan(4.9);
    expect(volts(run)).toBeLessThan(5.2);
    run.setSetting('mains', 'on', false);
    run.until(0.6);
    expect(volts(run)).toBeLessThan(0.1);
    expect(run.faults()).toEqual([]);
  });
});

describe('contactor (#291)', () => {
  const contactor = (coilVoltage: string, coilOn = true) =>
    runMains(
      wired(
        [
          mains(),
          part('km', 'contactor', { coilVoltage }),
          part('heater', 'appliance', { power: 2000 }),
        ],
        [
          ...(coilOn ? [['mains.L', 'km.A1'] as const] : []),
          ['mains.N', 'km.A2'],
          ['mains.L', 'km.l1'],
          ['km.t1', 'heater.L'],
          ['heater.N', 'mains.N'],
        ],
      ),
    );

  it('pulls in on its rated coil and switches the load through its main contact', () => {
    const run = contactor('230');
    run.until(0.5);
    expect(rmsCurrent(run, 'heater/element')).toBeGreaterThan(8);
    expect(rmsCurrent(run, 'km/winding')).toBeLessThan(0.04);
    expect(run.faults()).toEqual([]);
  });

  it('stays open with its coil unpowered', () => {
    const run = contactor('230', false);
    run.until(0.3);
    expect(rmsCurrent(run, 'heater/element')).toBeLessThan(0.01);
  });

  it('burns out a 24 V coil on 230 V', () => {
    const run = contactor('24');
    run.until(0.5);
    expect(run.damaged().has('km')).toBe(true);
    expect(run.faults().some((f) => f.kind === 'overCurrent' && f.components[0] === 'km')).toBe(
      true,
    );
    expect(kinds(run)).not.toContain('couldNotSolve');
  });
});

describe('immersion heater (#291)', () => {
  const circuit = wired(
    [mains(), part('immersion', 'immersion-heater', { warmUpTime: 5 })],
    [
      ['mains.L', 'immersion.L'],
      ['mains.N', 'immersion.N'],
      ['immersion.E', 'mains.E'],
    ],
  );
  const temperature = (run: CircuitRun) =>
    Number(run.samples.at(-1)!.digital!.immersion!.temperature);

  it('holds the water near its set temperature with its thermostat', () => {
    const run = runCircuit(circuit);
    const seen: number[] = [];
    for (let t = 8; t <= 20; t += 1) {
      run.until(t);
      seen.push(temperature(run));
    }
    expect(Math.min(...seen)).toBeGreaterThan(55);
    expect(Math.max(...seen)).toBeLessThan(65);
    expect(run.faults()).toEqual([]);
  });

  it('opens its safety cut-out at 85 °C if the thermostat sticks shut, and keeps it open', () => {
    // A stuck thermostat: the same heater with its thermostat welded closed.
    const stuck: ComponentDefinition = {
      ...immersionHeater,
      electrical: immersionHeater.electrical.map((p) =>
        p.id === 'thermostat' && p.kind === 'switch'
          ? { id: p.id, kind: 'switch', terminals: p.terminals, closed: 1 }
          : p,
      ) as ComponentDefinition['electrical'],
    };
    const definitions = new Definitions(
      [...builtInComponents.filter((d) => d.id !== stuck.id), stuck],
      [breadboard, perfboard],
    );
    const run = runCircuit(circuit, definitions);
    run.until(15);
    const peak = temperature(run);
    run.until(25);
    expect(peak).toBeLessThan(90);
    expect(temperature(run)).toBeLessThan(peak);
    expect(rmsCurrent(run, 'immersion/element')).toBeLessThan(0.01);
  });
});

describe('shaver socket (#291)', () => {
  const shaver = (bulb: string, extra: readonly (readonly [string, string])[] = []) =>
    runMains(
      wired(
        [
          mains(),
          part('shaver', 'shaver-socket'),
          part('mirror', 'lamp-holder', { wattage: 60, bulb }),
          ...(extra.length > 0 ? [part('body', 'lamp-holder', { wattage: 25 })] : []),
        ],
        [
          ['mains.L', 'shaver.L'],
          ['mains.N', 'shaver.N'],
          ['shaver.E', 'mains.E'],
          ['shaver.S1', 'mirror.L'],
          ['shaver.S2', 'mirror.N'],
          ...extra,
        ],
      ),
    );

  it('lights an LED mirror lamp from its isolated outlet', () => {
    const run = shaver('led');
    run.until(1);
    expect(level(run, 'mirror')).toBeGreaterThan(0.5);
    expect(kinds(run)).not.toContain('tripped');
  });

  it('opens its cut-out for a 60 W filament bulb, and resets once the load is right', () => {
    const run = shaver('incandescent');
    run.until(3);
    expect(run.faults().some((f) => f.kind === 'tripped' && f.components[0] === 'shaver')).toBe(
      true,
    );
    expect(rmsCurrent(run, 'mirror/filament')).toBeLessThan(0.01);
    run.setSetting('mirror', 'bulb', 'led');
    run.stimulus('shaver', 'reset', true);
    run.stimulus('shaver', 'reset', false);
    run.until(4);
    expect(level(run, 'mirror')).toBeGreaterThan(0.5);
  });

  it('gives nothing to earth: a path from one outlet pin to earth carries no current', () => {
    // A lamp from the outlet pin to earth stands in for a hand on the pin and a foot on a tap.
    const run = shaver('led', [
      ['shaver.S1', 'body.L'],
      ['body.N', 'mains.E'],
    ]);
    run.until(0.5);
    expect(rmsCurrent(run, 'body/filament')).toBeLessThan(1e-4);
  });
});

describe('household fittings on the wrong voltage (#291)', () => {
  // Two 230 V supplies in series give 460 V, as wiring a fitting across two
  // phases would: each fitting is rated for 230 V and gets a Fault.
  const across = (id: string, definitionId: string, live: string, neutral: string) =>
    runMains(
      wired(
        [mains(), part('mains2', 'mains-supply', { supply: '230V50Hz' }), part(id, definitionId)],
        [
          ['mains.L', `${id}.${live}`],
          ['mains.N', 'mains2.L'],
          [`${id}.${neutral}`, 'mains2.N'],
        ],
      ),
    );
  const overVoltage = (run: CircuitRun, id: string) =>
    run.faults().some((f) => f.kind === 'overVoltage' && f.components[0] === id);

  it.each([
    ['spur', 'fused-spur', 'Lin', 'Nin'],
    ['rose', 'ceiling-rose', 'L1', 'N1'],
    ['immersion', 'immersion-heater', 'L', 'N'],
    ['shaver', 'shaver-socket', 'L', 'N'],
    ['alarm', 'smoke-alarm', 'L', 'N'],
  ])('%s (%s) is damaged on 460 V', (id, definitionId, live, neutral) => {
    const run = across(id, definitionId, live, neutral);
    run.until(0.3);
    expect(overVoltage(run, id)).toBe(true);
    expect(run.damaged().has(id)).toBe(true);
  });

  it.each([
    ['spur', 'fused-spur', 'Lin', 'Nin'],
    ['rose', 'ceiling-rose', 'L1', 'N1'],
    ['immersion', 'immersion-heater', 'L', 'N'],
    ['shaver', 'shaver-socket', 'L', 'N'],
  ])('%s (%s) is fine on its own 230 V', (id, definitionId, live, neutral) => {
    const run = runMains(
      wired(
        [mains(), part(id, definitionId)],
        [
          ['mains.L', `${id}.${live}`],
          [`${id}.${neutral}`, 'mains.N'],
        ],
      ),
    );
    run.until(0.3);
    expect(run.faults()).toEqual([]);
  });
});
