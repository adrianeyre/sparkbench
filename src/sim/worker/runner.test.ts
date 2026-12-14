import { describe, expect, it } from 'vitest';

import type { ElectricalNetlist } from '../../model';
import { C, LED, netlist, R, V } from '../testing/elements';
import type { Snapshot, WorkerToPage } from './protocol';
import { SimulationRunner, SNAPSHOT_INTERVAL_MS } from './runner';

const rc = (): ElectricalNetlist =>
  netlist(V('V1', 'in', '0', 9), R('R1', 'in', 'out', 10e3), C('C1', 'out', '0', 100e-6));

/** A runner on a fake clock: time only moves when the test (or a slow step) moves it. */
function harness() {
  let clock = 0;
  const queue: (() => void)[] = [];
  const messages: WorkerToPage[] = [];
  const runner = new SimulationRunner({
    post: (m) => messages.push(structuredClone(m)),
    now: () => clock,
    schedule: (callback) => queue.push(callback),
    wait: (ms) => {
      clock += ms;
    },
  });
  /** Lets `ms` of wall time pass, running scheduled batches with a 4 ms gap between them. */
  const pump = (ms: number, gap = 4) => {
    const end = clock + ms;
    while (clock < end) {
      clock += gap;
      const batch = queue.splice(0);
      for (const callback of batch) callback();
    }
  };
  const snapshots = () => messages.filter((m): m is Snapshot => m.type === 'snapshot');
  const last = () => snapshots().at(-1)!;
  return { runner, pump, messages, snapshots, last, now: () => clock };
}

describe('SimulationRunner', () => {
  it('keeps simulated time in step with wall time at 1× when the solver keeps up', () => {
    const h = harness();
    h.runner.handle({ type: 'load', netlist: rc() });
    h.runner.handle({ type: 'start' });
    h.pump(2000);
    expect(h.last().time).toBeGreaterThan(1.9);
    expect(h.last().time).toBeLessThan(2.05);
    expect(h.last().effectiveTimeScale).toBeGreaterThan(0.95);
    expect(h.last().requestedTimeScale).toBe(1);
  });

  it('keeps up with very frequent batches for longer than the measuring window', () => {
    // Real workers yield every few microseconds; the bookkeeping must stay cheap.
    const h = harness();
    h.runner.handle({ type: 'load', netlist: rc() });
    h.runner.handle({ type: 'start' });
    const start = performance.now();
    h.pump(2500, 0.05);
    expect(performance.now() - start).toBeLessThan(5000);
    expect(h.last().time).toBeGreaterThan(2.4);
    expect(h.last().effectiveTimeScale).toBeGreaterThan(0.95);
  });

  it('runs at the requested slow-motion Time scale', () => {
    const h = harness();
    h.runner.handle({ type: 'load', netlist: rc() });
    h.runner.handle({ type: 'setTimeScale', timeScale: 0.1 });
    h.runner.handle({ type: 'start' });
    h.pump(2000);
    expect(h.last().time).toBeCloseTo(0.2, 1);
    expect(h.last().effectiveTimeScale).toBeCloseTo(0.1, 2);
  });

  it('with an artificially slowed solver, simulated time advances continuously with no gaps and the effective Time scale drops', () => {
    const h = harness();
    h.runner.handle({ type: 'load', netlist: rc() });
    h.runner.handle({ type: 'debugSlowdown', stepDelayMs: 20 });
    h.runner.handle({ type: 'start' });
    h.pump(3000);

    const effective = h.last().effectiveTimeScale;
    expect(effective).toBeLessThan(0.9);
    expect(effective).toBeGreaterThan(0);
    expect(h.last().time).toBeLessThan(3 * 0.9);

    // Every sample interval is reported exactly once, in order, from t = 0.
    const times = h.snapshots().flatMap((s) => s.samples.map((sample) => sample.time));
    expect(times.length).toBeGreaterThan(10);
    times.forEach((t, i) => expect(t).toBeCloseTo(i * 1e-3, 12));
    // Simulated time never jumps backwards or by more than the solver stepped.
    const reported = h.snapshots().map((s) => s.time);
    for (let i = 1; i < reported.length; i += 1)
      expect(reported[i]!).toBeGreaterThanOrEqual(reported[i - 1]!);

    // Performance recovers: the effective Time scale climbs back to the requested one.
    h.runner.handle({ type: 'debugSlowdown', stepDelayMs: 0 });
    h.pump(2500);
    expect(h.last().effectiveTimeScale).toBeGreaterThan(0.9);
  });

  it('a load while running replaces the netlist and resets simulated time to 0', () => {
    const h = harness();
    h.runner.handle({ type: 'load', netlist: rc() });
    h.runner.handle({ type: 'start' });
    h.pump(500);
    expect(h.last().time).toBeGreaterThan(0.4);

    const replacement = netlist(
      V('V1', 'in', '0', 5),
      R('R1', 'in', 'out', 1e3),
      C('C1', 'out', '0', 10e-6),
    );
    h.runner.handle({ type: 'load', netlist: replacement });
    const afterLoad = h.last();
    expect(afterLoad.time).toBe(0);
    expect(afterLoad.running).toBe(true);
    expect(afterLoad.samples[0]).toMatchObject({ time: 0 });
    expect(afterLoad.samples[0]!.nodeVoltages['in']).toBe(5);

    h.pump(100);
    expect(h.last().running).toBe(true);
    expect(h.last().time).toBeGreaterThan(0.05);
    expect(h.last().samples.at(-1)!.nodeVoltages['in']).toBe(5);
  });

  it('pauses, single-steps by exactly one sample interval, and resets to 0', () => {
    const h = harness();
    h.runner.handle({ type: 'load', netlist: rc() });
    h.runner.handle({ type: 'start' });
    h.pump(300);
    h.runner.handle({ type: 'pause' });
    const paused = h.last().time;
    h.pump(300);
    expect(h.last().time).toBe(paused);

    h.runner.handle({ type: 'reset' });
    expect(h.last().time).toBe(0);
    h.runner.handle({ type: 'step' });
    expect(h.last().time).toBeCloseTo(1e-3, 15);
    h.runner.handle({ type: 'step' });
    expect(h.last().time).toBeCloseTo(2e-3, 15);
    expect(h.last().samples.map((s) => s.time)).toEqual([2e-3]);
  });

  it('Step advances exactly one sample interval from wherever Pause left simulated time', () => {
    const h = harness();
    h.runner.handle({ type: 'load', netlist: rc() });
    h.runner.handle({ type: 'start' });
    h.pump(37, 2.5);
    h.runner.handle({ type: 'pause' });
    const paused = h.last().time;
    expect(Math.abs(paused / 1e-3 - Math.round(paused / 1e-3))).toBeGreaterThan(1e-6);
    h.runner.handle({ type: 'step' });
    expect(h.last().time - paused).toBeCloseTo(1e-3, 12);
  });

  it('posts Faults, and Reset clears them', () => {
    const h = harness();
    h.runner.handle({
      type: 'load',
      netlist: {
        ...netlist(V('V1', 'in', '0', 9), LED('D1', 'in', '0')),
        components: [
          {
            id: 'D1',
            definitionId: 'led',
            maxCurrent: 0.08,
            continuousCurrent: 0.02,
            ratedElement: 'D1',
            whenDamaged: 'open',
          },
        ],
      },
    });
    h.runner.handle({ type: 'start' });
    h.pump(50);
    const faults = h.messages.filter((m) => m.type === 'fault').at(-1);
    expect(faults).toMatchObject({
      faults: [{ kind: 'overCurrent', severity: 'damage', components: ['D1'] }],
    });

    h.runner.handle({ type: 'reset' });
    expect(h.messages.filter((m) => m.type === 'fault').at(-1)).toEqual({
      type: 'fault',
      faults: [],
    });
  });

  it('unload ends the Run: time back to 0, no Faults, and start does nothing until the next load', () => {
    const h = harness();
    h.runner.handle({ type: 'load', netlist: rc() });
    h.runner.handle({ type: 'start' });
    h.pump(200);
    expect(h.last().time).toBeGreaterThan(0.1);

    h.runner.handle({ type: 'unload' });
    expect(h.last()).toMatchObject({ time: 0, running: false, samples: [] });
    expect(h.messages.filter((m) => m.type === 'fault').at(-1)).toEqual({
      type: 'fault',
      faults: [],
    });
    const count = h.snapshots().length;
    h.runner.handle({ type: 'start' });
    h.runner.handle({ type: 'step' });
    h.pump(100);
    expect(h.snapshots()).toHaveLength(count);
  });

  it('posts at most one snapshot per animation frame while running', () => {
    const h = harness();
    h.runner.handle({ type: 'load', netlist: rc() });
    h.runner.handle({ type: 'start' });
    const start = h.snapshots().length;
    h.pump(1000);
    const count = h.snapshots().length - start;
    expect(count).toBeLessThanOrEqual(Math.ceil(1000 / SNAPSHOT_INTERVAL_MS) + 1);
    expect(count).toBeGreaterThan(30);
  });

  it('reports solver errors in a message instead of throwing', () => {
    const h = harness();
    h.runner.handle({ type: 'start' }); // Nothing loaded: ignored.
    h.runner.handle({ type: 'load', netlist: null as never });
    expect(h.messages.some((m) => m.type === 'error')).toBe(true);
  });
});
