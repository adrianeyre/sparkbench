import { describe, expect, it, vi } from 'vitest';

import { DEFAULT_ARENA, robotChassis, type ElectricalNetlist } from '../../model';
import { loadArenaPhysics } from '../arena/loader';
import type { ArenaRunSpec, ArenaWorldFactory } from '../arena/types';
import { netlist as raw, R, V } from '../testing/elements';
import { partsNetlist } from '../testing/parts';
import type { Snapshot, WorkerToPage } from './protocol';
import { SimulationRunner } from './runner';

/**
 * Arena Runs in the solver worker (#207): the physics engine is loaded only
 * for an Arena Run, with a "loading" state, and robot poses ride on the
 * Run's samples while Step, Reset and Time scale keep working.
 */
const bench = (): ElectricalNetlist => raw(V('V1', 'in', '0', 9), R('R1', 'in', '0', 1000));

const robot = (): ElectricalNetlist =>
  partsNetlist(
    [
      {
        id: 'robot',
        definition: robotChassis,
        pins: {
          leftPlus: 'v',
          leftMinus: '0',
          rightPlus: 'v',
          rightMinus: '0',
          // Wired so nothing floats (a Circuit's netlist gives unwired terminals a leak).
          bumpLeftCom: '0',
          bumpLeftNo: '0',
          bumpRightCom: '0',
          bumpRightNo: '0',
        },
      },
    ],
    [V('V1', 'v', '0', 6)],
  );

const ARENA: ArenaRunSpec = { arena: DEFAULT_ARENA, robots: [{ componentId: 'robot', mass: 600 }] };

function harness(loadPhysics: () => Promise<ArenaWorldFactory>) {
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
    loadPhysics,
  });
  const pump = (ms: number) => {
    const end = clock + ms;
    while (clock < end) {
      clock += 4;
      for (const callback of queue.splice(0)) callback();
    }
  };
  const snapshots = () => messages.filter((m): m is Snapshot => m.type === 'snapshot');
  return { runner, pump, messages, snapshots, last: () => snapshots().at(-1)! };
}

describe('Arena Runs in the solver worker (#207)', () => {
  it('[unit] the worker loads the physics engine only for an Arena Run', async () => {
    const load = vi.fn(loadArenaPhysics);
    const h = harness(load);
    h.runner.handle({ type: 'load', netlist: bench() });
    h.runner.handle({ type: 'start' });
    h.pump(100);
    h.runner.handle({ type: 'load', netlist: robot() });
    h.pump(100);
    expect(load).not.toHaveBeenCalled();
    expect(h.messages.some((m) => m.type === 'physics')).toBe(false);
    expect(h.last().samples.every((s) => s.robots === undefined)).toBe(true);

    h.runner.handle({ type: 'load', netlist: robot(), arena: ARENA });
    expect(load).toHaveBeenCalledTimes(1);
    expect(h.messages.at(-1)).toEqual({ type: 'physics', status: 'loading' });
    await vi.waitFor(() => expect(h.messages).toContainEqual({ type: 'physics', status: 'ready' }));

    // A second Arena Run reuses the engine.
    h.runner.handle({ type: 'load', netlist: robot(), arena: ARENA });
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('starts the Run once the engine is ready, and samples robot poses', async () => {
    const h = harness(loadArenaPhysics);
    h.runner.handle({ type: 'load', netlist: robot(), arena: ARENA });
    h.runner.handle({ type: 'start' });
    await vi.waitFor(() => expect(h.messages).toContainEqual({ type: 'physics', status: 'ready' }));
    h.pump(500);
    const last = h.last();
    expect(last.running).toBe(true);
    expect(last.time).toBeGreaterThan(0.4);
    const pose = last.samples.at(-1)!.robots!['robot']!;
    expect(pose.position.z).toBeLessThan(-0.01);
    expect(pose.headAngle).toBe(90);
  });

  it('Step advances the robot by one sample; Reset puts it back at the start', async () => {
    const h = harness(loadArenaPhysics);
    h.runner.handle({ type: 'load', netlist: robot(), arena: ARENA });
    await vi.waitFor(() => expect(h.messages).toContainEqual({ type: 'physics', status: 'ready' }));
    for (let i = 0; i < 300; i += 1) h.runner.handle({ type: 'step' });
    const stepped = h.last();
    expect(stepped.time).toBeCloseTo(0.3, 6);
    expect(stepped.samples.at(-1)!.robots!['robot']!.speed).toBeGreaterThan(0.05);
    h.runner.handle({ type: 'reset' });
    const reset = h.last();
    expect(reset.time).toBe(0);
    expect(reset.samples.at(-1)!.robots!['robot']!.position).toMatchObject({ x: 0, z: 0 });
  });

  it('reports a failed load, and tries again on the next Arena Run', async () => {
    let fail = true;
    const load = vi.fn(() => (fail ? Promise.reject(new Error('offline')) : loadArenaPhysics()));
    const h = harness(load);
    h.runner.handle({ type: 'load', netlist: robot(), arena: ARENA });
    h.runner.handle({ type: 'start' });
    await vi.waitFor(() =>
      expect(h.messages).toContainEqual({ type: 'physics', status: 'failed', message: 'offline' }),
    );
    expect(h.last().running).toBe(false);
    fail = false;
    h.runner.handle({ type: 'load', netlist: robot(), arena: ARENA });
    await vi.waitFor(() => expect(h.messages).toContainEqual({ type: 'physics', status: 'ready' }));
    expect(load).toHaveBeenCalledTimes(2);
  });
});
