import { describe, expect, it } from 'vitest';
import { builtInDefinitions } from '../model/definitions';
import { deriveNetlist, pinKey } from '../model/netlist/deriveNetlist';
import { circuit, pin, wire } from '../model/testing/builders';
import { buildElectricalNetlist } from '../model/netlist/electrical';
import { Run } from './run';
import { averagePower, part, rmsCurrent, runMains, wired } from './testing/household';

const mains = (supply = '230V50Hz') => part('mains', 'mains-supply', { supply });

describe('Mains supply (#192)', () => {
  it.each([
    ['230V50Hz', 230],
    ['120V60Hz', 120],
  ])('gives the expected RMS current into a resistive load at %s', (supply, volts) => {
    const load = part('lamp', 'lamp-holder', { wattage: 100, voltage: String(volts) });
    const run = runMains(
      wired(
        [mains(supply), load],
        [
          ['mains.L', 'lamp.L'],
          ['lamp.N', 'mains.N'],
        ],
      ),
    );
    run.until(0.2);
    // R = V² / P; the supply's loop impedance and neutral link add 0.85 Ω.
    const resistance = (volts * volts) / 100;
    const expected = volts / (resistance + 0.85);
    expect(rmsCurrent(run, 'lamp/filament')).toBeGreaterThan(expected * 0.99);
    expect(rmsCurrent(run, 'lamp/filament')).toBeLessThan(expected * 1.01);
    expect(run.faults()).toEqual([]);
  });

  it('keeps live, neutral and earth as distinct Nets until they are joined', () => {
    const alone = circuit({ components: [mains()] });
    const net = (c: typeof alone, p: string) =>
      deriveNetlist(c, builtInDefinitions).pinNet.get(pinKey('mains', p));
    const nets = ['L', 'N', 'E'].map((p) => net(alone, p));
    expect(new Set(nets).size).toBe(3);
    const joined = { ...alone, wires: [wire('w', pin('mains', 'N'), pin('mains', 'E'))] };
    expect(net(joined, 'N')).toBe(net(joined, 'E'));
    expect(net(joined, 'L')).not.toBe(net(joined, 'N'));
  });
});

describe('lamp and wall switches (#193)', () => {
  /** Stairs: two two-way switches with their L1 and L2 joined by strappers. */
  const stairs = () =>
    runMains(
      wired(
        [
          mains(),
          part('top', 'two-way-switch'),
          part('bottom', 'two-way-switch'),
          part('lamp', 'lamp-holder', { wattage: 60 }),
        ],
        [
          ['mains.L', 'top.COM'],
          ['top.L1', 'bottom.L1'],
          ['top.L2', 'bottom.L2'],
          ['bottom.COM', 'lamp.L'],
          ['lamp.N', 'mains.N'],
        ],
      ),
    );

  const lit = (run: ReturnType<typeof stairs>) => averagePower(run, 'lamp/filament') > 30;

  it('gives a lamp that either of two two-way switches turns on and off', () => {
    const run = stairs();
    let t = 0;
    const at = (top: boolean, bottom: boolean) => {
      run.stimulus('top', 'on', top);
      run.stimulus('bottom', 'on', bottom);
      t += 0.1;
      run.until(t);
      return lit(run);
    };
    const start = at(false, false);
    expect(at(true, false)).toBe(!start);
    expect(at(true, true)).toBe(start);
    expect(at(false, true)).toBe(!start);
    expect(at(false, false)).toBe(start);
  });

  it('lights the lamp for exactly the odd-parity positions of two-way, intermediate, two-way', () => {
    const run = runMains(
      wired(
        [
          mains(),
          part('a', 'two-way-switch'),
          part('mid', 'intermediate-switch'),
          part('b', 'two-way-switch'),
          part('lamp', 'lamp-holder', { wattage: 60 }),
        ],
        [
          ['mains.L', 'a.COM'],
          ['a.L1', 'mid.A1'],
          ['a.L2', 'mid.A2'],
          ['mid.B1', 'b.L2'],
          ['mid.B2', 'b.L1'],
          ['b.COM', 'lamp.L'],
          ['lamp.N', 'mains.N'],
        ],
      ),
    );
    let t = 0;
    for (let mask = 0; mask < 8; mask += 1) {
      const positions = [mask & 1, mask & 2, mask & 4].map(Boolean);
      run.stimulus('a', 'on', positions[0]!);
      run.stimulus('mid', 'on', positions[1]!);
      run.stimulus('b', 'on', positions[2]!);
      t += 0.1;
      run.until(t);
      const odd = positions.filter(Boolean).length % 2 === 1;
      expect(lit(run), `positions ${positions.join(', ')}`).toBe(odd);
    }
  });

  it('draws about 0.26 A through a 60 W lamp at 230 V', () => {
    const run = runMains(
      wired(
        [mains(), part('sw', 'one-way-switch'), part('lamp', 'lamp-holder', { wattage: 60 })],
        [
          ['mains.L', 'sw.COM'],
          ['sw.L1', 'lamp.L'],
          ['lamp.N', 'mains.N'],
        ],
      ),
    );
    run.stimulus('sw', 'on', true);
    run.until(0.2);
    expect(rmsCurrent(run, 'lamp/filament')).toBeCloseTo(0.26, 2);
    expect(averagePower(run, 'lamp/filament')).toBeGreaterThan(59);
  });

  it('burns the lamp out on over-voltage: a 120 V lamp on 230 V', () => {
    const run = runMains(
      wired(
        [mains(), part('lamp', 'lamp-holder', { wattage: 60, voltage: '120' })],
        [
          ['mains.L', 'lamp.L'],
          ['lamp.N', 'mains.N'],
        ],
      ),
    );
    run.until(0.2);
    expect(run.damaged().has('lamp')).toBe(true);
    expect(run.faults().some((f) => f.kind === 'overVoltage' && f.components[0] === 'lamp')).toBe(
      true,
    );
  });
});

/** A lamp switched by `switchId` (a two-terminal switch with L and Lout). */
const switchedLamp = (definitionId: string, settings: Record<string, number> = {}) =>
  runMains(
    wired(
      [mains(), part('sw', definitionId, settings), part('lamp', 'lamp-holder', { wattage: 60 })],
      [
        ['mains.L', 'sw.L'],
        ['sw.Lout', 'lamp.L'],
        ['lamp.N', 'mains.N'],
      ],
    ),
  );

describe('timer switch, PIR switch and dimmer (#194)', () => {
  const lit = (run: ReturnType<typeof switchedLamp>) => averagePower(run, 'lamp/filament') > 30;

  it.each([
    ['1 ms', 0.001],
    ['20 ms', 0.02],
    ['250 ms', 0.25],
  ])(
    'holds the lamp on for its set time in simulated time, advanced in %s chunks (any Time scale)',
    (_label, chunk) => {
      // The Time scale only changes how much simulated time the worker asks for at once.
      const run = switchedLamp('timer-switch', { time: 2 });
      const advanceTo = (t: number) => {
        for (let now = run.run.time; now < t - 1e-9; now = Math.min(t, now + chunk))
          run.until(Math.min(t, now + chunk));
      };
      advanceTo(0.1);
      expect(lit(run)).toBe(false);
      run.stimulus('sw', 'pressed', true);
      advanceTo(0.2);
      run.stimulus('sw', 'pressed', false);
      advanceTo(1.0);
      expect(lit(run)).toBe(true);
      advanceTo(2.05);
      expect(lit(run)).toBe(true);
      advanceTo(2.2);
      expect(lit(run)).toBe(false);
    },
  );

  it('turns the PIR switch on with the motion Stimulus and off after its hold time without it', () => {
    const run = switchedLamp('pir-switch', { holdTime: 1 });
    run.until(0.1);
    expect(lit(run)).toBe(false);
    run.stimulus('sw', 'motion', true);
    run.until(0.5);
    expect(lit(run)).toBe(true);
    run.stimulus('sw', 'motion', false);
    run.until(1.4);
    expect(lit(run)).toBe(true);
    run.until(1.6);
    expect(lit(run)).toBe(false);
  });

  it('gives about half the lamp’s full power at half setting', () => {
    const power = (level: number) => {
      const run = switchedLamp('dimmer', { level });
      run.until(0.3);
      return averagePower(run, 'lamp/filament');
    };
    const full = power(100);
    expect(full).toBeGreaterThan(58);
    const half = power(50);
    expect(half / full).toBeGreaterThan(0.45);
    expect(half / full).toBeLessThan(0.55);
    expect(power(0)).toBeLessThan(1);
  });

  it('cuts the sine: the lamp sees nothing for the first part of each half-cycle', () => {
    const run = switchedLamp('dimmer', { level: 50 });
    const samples = run.until(0.2).filter((s) => s.time >= 0.1);
    const lampVolts = samples.map((s) => Math.abs(s.elements['lamp/filament']!.voltage));
    // Roughly half the samples are cut to zero; the rest follow the sine.
    const zero = lampVolts.filter((v) => v < 5).length / lampVolts.length;
    expect(zero).toBeGreaterThan(0.35);
    expect(zero).toBeLessThan(0.65);
    expect(Math.max(...lampVolts)).toBeGreaterThan(300);
  });
});

describe('socket, plug, appliance and extension lead (#195)', () => {
  it('draws the sum of four appliances’ currents through the extension lead’s plug', () => {
    const appliances = [1, 2, 3, 4].map((n) => part(`a${n}`, 'appliance', { power: 500 }));
    const run = runMains(
      wired(
        [mains(), part('socket', 'socket'), part('lead', 'extension-lead'), ...appliances],
        [
          ['mains.L', 'socket.L'],
          ['mains.N', 'socket.N'],
          ['mains.E', 'socket.E'],
          ['socket.outL', 'lead.pinL'],
          ['socket.outN', 'lead.pinN'],
          ['socket.outE', 'lead.pinE'],
          ...[1, 2, 3, 4].flatMap((n): [string, string][] => [
            [`lead.out${n}L`, `a${n}.L`],
            [`lead.out${n}N`, `a${n}.N`],
            [`lead.out${n}E`, `a${n}.E`],
          ]),
        ],
      ),
    );
    run.until(0.2);
    const each = [1, 2, 3, 4].map((n) => rmsCurrent(run, `a${n}/element`));
    const sum = each.reduce((a, b) => a + b, 0);
    expect(sum).toBeGreaterThan(8);
    expect(rmsCurrent(run, 'lead/cable')).toBeCloseTo(sum, 2);
    expect(run.faults()).toEqual([]);
  });

  /** An appliance on a plug in a socket. */
  const plugged = (fault: string, earth = true) =>
    runMains(
      wired(
        [
          mains(),
          part('socket', 'socket'),
          part('plug', 'plug', { fuse: 13 }),
          part('kettle', 'appliance', { power: 2000, fault }),
        ],
        [
          ['mains.L', 'socket.L'],
          ['mains.N', 'socket.N'],
          ['mains.E', 'socket.E'],
          ['socket.outL', 'plug.pinL'],
          ['socket.outN', 'plug.pinN'],
          ['socket.outE', 'plug.pinE'],
          ['plug.L', 'kettle.L'],
          ['plug.N', 'kettle.N'],
          ...(earth ? [['plug.E', 'kettle.E'] as [string, string]] : []),
        ],
      ),
    );

  it('blows the plug fuse on a live-to-neutral appliance fault', () => {
    const run = plugged('liveToNeutral');
    run.until(0.2);
    const blown = run.faults().find((f) => f.kind === 'fuseBlown');
    expect(blown?.components).toEqual(['plug']);
    expect(blown?.values.rating).toBe(13);
    expect(run.damaged().has('plug')).toBe(true);
    // With the fuse gone, nothing flows.
    run.until(0.3);
    expect(rmsCurrent(run, 'kettle/element')).toBeLessThan(0.01);
  });

  it('sends a live-to-case fault current to earth when the earth is wired', () => {
    const run = plugged('liveToCase');
    // Just after the first cycle, before the fuse has cut it off.
    run.until(0.0201);
    // Almost all of the fault current returns down the earth wire, not the neutral.
    const toEarth = rmsCurrent(run, 'kettle/bond');
    expect(toEarth).toBeGreaterThan(100);
    expect(run.faults().some((f) => f.kind === 'shock')).toBe(false);
    run.until(0.5);
    // A current that large blows the 13 A fuse.
    expect(run.faults().some((f) => f.kind === 'fuseBlown')).toBe(true);
  });

  it('raises an overload Fault naming the extension lead and its rating', () => {
    const appliances = [1, 2, 3].map((n) => part(`a${n}`, 'appliance', { power: 1500 }));
    const run = runMains(
      wired(
        [mains(), part('lead', 'extension-lead', { rating: 10 }), ...appliances],
        [
          ['mains.L', 'lead.pinL'],
          ['mains.N', 'lead.pinN'],
          ['mains.E', 'lead.pinE'],
          ...[1, 2, 3].flatMap((n): [string, string][] => [
            [`lead.out${n}L`, `a${n}.L`],
            [`lead.out${n}N`, `a${n}.N`],
            [`lead.out${n}E`, `a${n}.E`],
          ]),
        ],
      ),
    );
    run.until(0.2);
    const fault = run.faults().find((f) => f.components[0] === 'lead');
    expect(fault).toMatchObject({ kind: 'overCurrent', definitionId: 'extension-lead' });
    expect(fault?.values.rating).toBe(10);
    expect(fault?.values.current).toBeGreaterThan(17);
  });
});

describe('MCB, RCD and the shock Fault (#196)', () => {
  /** `count` appliances of `power` watts each behind one MCB. */
  const behindMcb = (rating: number, power: number, count = 1) =>
    runMains(
      wired(
        [
          mains(),
          part('cb', 'mcb', { rating }),
          ...Array.from({ length: count }, (_, i) => part(`a${i}`, 'appliance', { power })),
        ],
        [
          ['mains.L', 'cb.in'],
          ...Array.from({ length: count }, (_, i): [string, string][] => [
            ['cb.out', `a${i}.L`],
            [`a${i}.N`, 'mains.N'],
            [`a${i}.E`, 'mains.E'],
          ]).flat(),
        ],
      ),
    );

  /** Three equal appliances behind a 6 A MCB, drawing `amps` in total (allowing for the supply's 0.85 Ω). */
  const loadFor = (amps: number) => {
    const each = 3 * (230 / amps - 0.86);
    return behindMcb(6, (230 * 230) / each, 3);
  };

  const tripTime = (run: ReturnType<typeof behindMcb>, limit: number) => {
    for (let t = 0.02; t <= limit; t += t < 1 ? 0.02 : 0.1) {
      run.until(t);
      if (run.faults().some((f) => f.kind === 'tripped')) return t;
    }
    return Infinity;
  };

  it('trips sooner at 5× its rating than at 1.5×, and never below its rating', () => {
    // A 6 A MCB, with loads sized for 1.5×, 5× and 0.95× its rating.
    const slow = tripTime(loadFor(6 * 1.5), 30);
    const fast = tripTime(loadFor(6 * 5.05), 30);
    expect(fast).toBeLessThan(0.1);
    expect(slow).toBeGreaterThan(1);
    expect(slow).toBeLessThan(30);
    expect(fast).toBeLessThan(slow);
    expect(tripTime(loadFor(6 * 0.95), 30)).toBe(Infinity);
  }, 60_000);

  it('can be reset by hand once the overload has gone', () => {
    const run = loadFor(6 * 5.05);
    expect(tripTime(run, 1)).toBeLessThan(0.1);
    run.until(run.run.time + 0.05);
    expect(rmsCurrent(run, 'a0/element')).toBeLessThan(0.01);
    run.setSetting('a0', 'power', 500);
    run.setSetting('a1', 'power', 100);
    run.setSetting('a2', 'power', 100);
    run.stimulus('cb', 'reset', true);
    run.stimulus('cb', 'reset', false);
    run.until(run.run.time + 0.1);
    expect(run.faults().some((f) => f.kind === 'tripped')).toBe(false);
    expect(rmsCurrent(run, 'a0/element')).toBeGreaterThan(2);
  });

  /** An appliance behind an RCD, with its case earthed or not. */
  const behindRcd = (fault: string, earth = true) =>
    runMains(
      wired(
        [mains(), part('rcd', 'rcd'), part('kettle', 'appliance', { power: 2000, fault })],
        [
          ['mains.L', 'rcd.Lin'],
          ['mains.N', 'rcd.Nin'],
          ['rcd.Lout', 'kettle.L'],
          ['rcd.Nout', 'kettle.N'],
          ...(earth ? [['kettle.E', 'mains.E'] as [string, string]] : []),
        ],
      ),
    );

  it('trips the RCD on a 30 mA live-to-earth leak and not on a balanced load', () => {
    const balanced = behindRcd('none');
    balanced.until(1);
    expect(balanced.faults()).toEqual([]);
    const leaking = behindRcd('leakToEarth');
    leaking.until(0.1);
    const trip = leaking.faults().find((f) => f.kind === 'tripped');
    expect(trip?.components).toEqual(['rcd']);
    expect(trip?.values.current).toBeGreaterThan(0.03);
    expect(trip?.values.current).toBeLessThan(0.04);
  });

  it('raises the shock Fault for a live-to-case fault with no earth; with earth and an RCD the RCD trips instead', () => {
    const unearthed = runMains(
      wired(
        [mains(), part('kettle', 'appliance', { power: 2000, fault: 'liveToCase' })],
        [
          ['mains.L', 'kettle.L'],
          ['mains.N', 'kettle.N'],
        ],
      ),
    );
    unearthed.until(0.6);
    const shock = unearthed.faults().find((f) => f.kind === 'shock');
    expect(shock?.components).toEqual(['kettle']);
    expect(shock?.values.voltage).toBeGreaterThan(200);
    expect(shock?.values.earthed).toBe(false);

    const protectedRun = behindRcd('liveToCase');
    protectedRun.until(0.6);
    expect(protectedRun.faults().some((f) => f.kind === 'shock')).toBe(false);
    expect(protectedRun.faults().find((f) => f.kind === 'tripped')?.components).toEqual(['rcd']);
  });

  it('raises the shock Fault when the case is earthed but nothing trips', () => {
    // A leak to an earthed case on a circuit with no RCD: fault current flows to earth for ever.
    const run = runMains(
      wired(
        [mains(), part('kettle', 'appliance', { power: 2000, fault: 'leakToEarth' })],
        [
          ['mains.L', 'kettle.L'],
          ['mains.N', 'kettle.N'],
          ['kettle.E', 'mains.E'],
        ],
      ),
    );
    run.until(0.6);
    const shock = run.faults().find((f) => f.kind === 'shock');
    expect(shock?.values.earthed).toBe(true);
  });

  it('trips the RCD with its test button, and Reset on it restores power', () => {
    const run = behindRcd('none');
    run.until(0.1);
    run.stimulus('rcd', 'test', true);
    run.until(0.2);
    run.stimulus('rcd', 'test', false);
    run.until(0.3);
    expect(run.faults().some((f) => f.kind === 'tripped')).toBe(true);
    expect(rmsCurrent(run, 'kettle/element')).toBeLessThan(0.01);
    run.stimulus('rcd', 'reset', true);
    run.stimulus('rcd', 'reset', false);
    run.until(0.5);
    expect(run.faults()).toEqual([]);
    expect(rmsCurrent(run, 'kettle/element')).toBeGreaterThan(8);
  });

  it('trips only the faulty circuit’s MCB in a consumer unit', () => {
    const run = runMains(
      wired(
        [
          mains(),
          part('cu', 'consumer-unit'),
          part('lamp', 'lamp-holder', { wattage: 60 }),
          part('heater', 'appliance', { power: 2000, fault: 'liveToNeutral' }),
          part('cooker', 'appliance', { power: 3000 }),
        ],
        [
          ['mains.L', 'cu.L'],
          ['mains.N', 'cu.N'],
          ['mains.E', 'cu.E'],
          ['cu.L1', 'lamp.L'],
          ['cu.N1', 'lamp.N'],
          ['cu.L2', 'heater.L'],
          ['cu.N2', 'heater.N'],
          ['cu.E2', 'heater.E'],
          ['cu.L3', 'cooker.L'],
          ['cu.N3', 'cooker.N'],
          ['cu.E3', 'cooker.E'],
        ],
      ),
    );
    run.until(0.2);
    const trips = run.faults().filter((f) => f.kind === 'tripped');
    expect(trips.map((f) => f.values.device)).toEqual(['protection.mcb2']);
    expect(averagePower(run, 'lamp/filament')).toBeGreaterThan(55);
    expect(averagePower(run, 'cooker/element')).toBeGreaterThan(2700);
  });
});

describe('transformer (#198)', () => {
  it('gives about 12 V RMS from 230 V with a 230:12 turns ratio', () => {
    const run = runMains(
      wired(
        [
          mains(),
          part('t', 'transformer', { primaryTurns: 230, secondaryTurns: 12 }),
          part('lamp', 'lamp-holder', { wattage: 25, voltage: '120' }),
        ],
        [
          ['mains.L', 't.P1'],
          ['mains.N', 't.P2'],
          ['t.S1', 'lamp.L'],
          ['t.S2', 'lamp.N'],
        ],
      ),
    );
    run.until(0.3);
    const cycle = run.run.lastCycle!;
    const secondary = cycle['lamp/filament']!.voltage;
    expect(secondary).toBeGreaterThan(11.5);
    expect(secondary).toBeLessThan(12.1);
    // Power in matches power out: the primary draws 12/230 of the secondary current.
    const ratio = cycle['t/primary']!.current / cycle['lamp/filament']!.current;
    expect(ratio).toBeCloseTo(12 / 230, 2);
  });
});

describe('electricity meter (#202)', () => {
  it('adds 0.1 kWh for a 1 kW load over six simulated minutes', () => {
    // The appliance draws exactly 1 kW once the supply's 0.35 Ω and the meter's
    // own 0.01 Ω are allowed for: solve P = (230 R / (R + r))² / R for R.
    const r = 0.36;
    let R = 52.9;
    for (let i = 0; i < 50; i += 1) R = (230 * R) ** 2 / (R + r) ** 2 / 1000;
    const run = new Run(
      buildElectricalNetlist(
        wired(
          [
            mains(),
            part('meter', 'electricity-meter'),
            part('heater', 'appliance', { power: (230 * 230) / R }),
          ],
          [
            ['mains.L', 'meter.Lin'],
            ['mains.N', 'meter.Nin'],
            ['meter.Lout', 'heater.L'],
            ['meter.Nout', 'heater.N'],
            ['heater.E', 'mains.E'],
          ],
        ),
        builtInDefinitions,
      ),
      { sampleInterval: 60 },
    );
    // The meter sums v·i·dt each step, so a tenth of an hour checks the same counting to
    // the same 1 %. A whole hour of 50 Hz mains took over 400 s in CI.
    run.advance(360, undefined, { exact: true });
    expect(run.meterKWh('meter')).toBeGreaterThan(0.099);
    expect(run.meterKWh('meter')).toBeLessThan(0.101);
  }, 120_000);
});
