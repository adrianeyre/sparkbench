import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import type { PageToWorker, WorkerToPage } from '../../sim/worker/protocol';
import { emptyCircuit } from '../../model/circuit';
import { SimulationClient, type WorkerLike } from './client';
import FaultPanel from './FaultPanel.svelte';
import RunStatus from './RunStatus.svelte';
import { SimulationState } from './simulation-state.svelte';

function fakeWorker() {
  const sent: PageToWorker[] = [];
  let created = 0;
  const worker: WorkerLike = {
    postMessage: (m) => sent.push(m),
    onmessage: null,
    terminate: () => {},
  };
  const client = new SimulationClient(() => {
    created += 1;
    return worker;
  });
  const reply = (message: WorkerToPage) =>
    worker.onmessage?.({ data: message } as MessageEvent<WorkerToPage>);
  return { client, sent, reply, created: () => created };
}

const snapshot = (effectiveTimeScale: number, running = true): WorkerToPage => ({
  type: 'snapshot',
  time: 1.5,
  running,
  requestedTimeScale: 1,
  effectiveTimeScale,
  samples: [{ time: 1.5, nodeVoltages: { out: 7 }, elements: {}, components: {} }],
});

describe('SimulationClient', () => {
  it('creates the worker on first use and keeps the latest values', () => {
    const { client, sent, reply, created } = fakeWorker();
    expect(created()).toBe(0);
    client.send({ type: 'load', netlist: { ground: '0', elements: [] } });
    client.send({ type: 'start' });
    expect(created()).toBe(1);
    expect(sent.map((m) => m.type)).toEqual(['load', 'start']);

    reply(snapshot(1));
    expect(client.state).toMatchObject({ loaded: true, running: true, time: 1.5 });
    expect(client.state.latest?.nodeVoltages['out']).toBe(7);
    reply({
      type: 'fault',
      faults: [
        {
          id: 'a',
          kind: 'shortCircuit',
          severity: 'error',
          components: ['b'],
          time: 1,
          values: {},
        },
      ],
    });
    expect(client.state.faults).toHaveLength(1);
  });
});

describe('RunStatus', () => {
  it('shows "Running at N×" only while the effective Time scale is below 90% of the requested one', () => {
    const { client, reply } = fakeWorker();
    const simulation = new SimulationState(client);
    client.send({ type: 'load', netlist: { ground: '0', elements: [] } });

    reply(snapshot(0.95));
    let { body } = render(RunStatus, { props: { simulation } });
    expect(body).not.toContain('Running at');

    reply(snapshot(0.42));
    ({ body } = render(RunStatus, { props: { simulation } }));
    expect(body).toContain('Running at 0.4×');
    expect(body).toContain('aria-live="polite"');

    reply(snapshot(0.42, false)); // Paused: no warning.
    ({ body } = render(RunStatus, { props: { simulation } }));
    expect(body).not.toContain('Running at');
  });

  it('says the physics engine is loading for an Arena Run, and when it could not load (#207)', () => {
    const { client, reply } = fakeWorker();
    const simulation = new SimulationState(client);
    const arena = {
      arena: {
        floor: { grip: 'wood' as const, size: { x: 3, z: 3 } },
        obstacles: [],
        start: { x: 0, z: 0, heading: 0 },
      },
      robots: [{ componentId: 'robot', mass: 600 }],
    };
    client.send({ type: 'load', netlist: { ground: '0', elements: [] }, arena });
    expect(client.state.physics).toBe('loading');
    let { body } = render(RunStatus, { props: { simulation } });
    expect(body).toContain('Loading the physics engine…');

    reply({ type: 'physics', status: 'failed', message: 'offline' });
    ({ body } = render(RunStatus, { props: { simulation } }));
    expect(body).toContain('engine couldn');

    reply({ type: 'physics', status: 'ready' });
    ({ body } = render(RunStatus, { props: { simulation } }));
    expect(body).not.toContain('physics engine');

    // A Bench Run has no physics engine to wait for.
    client.send({ type: 'load', netlist: { ground: '0', elements: [] } });
    expect(client.state.physics).toBeNull();
  });

  it('passes an Arena Run’s collisions on as they arrive (#207)', () => {
    const { client, reply } = fakeWorker();
    const seen: unknown[] = [];
    client.onCollisions((events) => seen.push(...events));
    client.send({ type: 'load', netlist: { ground: '0', elements: [] } });
    const event = {
      time: 0.5,
      robot: 'robot',
      part: 'bumpLeft' as const,
      obstacle: 'wall',
      started: true,
    };
    reply({ ...snapshot(1), collisions: [event] } as WorkerToPage);
    expect(seen).toEqual([event]);
  });
});

describe('FaultPanel', () => {
  it('lists each Fault with its explanation and fix', () => {
    const { client, reply } = fakeWorker();
    const simulation = new SimulationState(client);
    client.send({ type: 'load', netlist: { ground: '0', elements: [] } });
    let { body } = render(FaultPanel, { props: { simulation, circuit: emptyCircuit } });
    expect(body).toContain('No faults.');

    reply({
      type: 'fault',
      faults: [
        {
          id: 's',
          kind: 'shortCircuit',
          severity: 'error',
          components: ['bat'],
          time: 0,
          values: { current: 9 },
        },
      ],
    });
    ({ body } = render(FaultPanel, { props: { simulation, circuit: emptyCircuit } }));
    expect(body).toContain('Problem:');
    expect(body).toContain('Short circuit across bat');
    expect(body).toContain('About 9 A is flowing out of bat');
    expect(body).toContain('Remove the Wire or part');
  });
});
