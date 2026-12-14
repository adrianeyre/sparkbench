import { describe, expect, it } from 'vitest';

import type { Circuit } from '../../model/circuit';
import { createHistory } from '../../model/commands/history';
import { DEFAULT_ARENA } from '../../model/arena';
import { definitions } from '../../model/definitions';
import { circuitToJson } from '../../model/persistence/file';
import { createCircuitStore } from '../../model/store';
import type { PageToWorker } from '../../sim/worker/protocol';
import { CircuitState } from '../circuit-state.svelte';
import { SimulationClient, type WorkerLike } from './client';
import { RunController } from './run-controller.svelte';
import { SimulationState } from './simulation-state.svelte';

const hole = (holeId: string) => ({ type: 'hole' as const, boardId: 'bb', holeId });
const circuit = {
  boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
  components: [
    {
      id: 'supply',
      definitionId: 'battery',
      placement: { type: 'bench', position: { x: -60, y: 0, z: 30 } },
      rotation: 0,
      settings: { voltage: 9 },
    },
    {
      id: 'resistor',
      definitionId: 'resistor',
      placement: {
        type: 'board',
        boardId: 'bb',
        pins: { 1: { type: 'hole', holeId: 'a10' }, 2: { type: 'hole', holeId: 'a14' } },
      },
      rotation: 0,
      settings: { resistance: 470 },
    },
    {
      id: 'button',
      definitionId: 'push-button',
      placement: {
        type: 'board',
        boardId: 'bb',
        pins: {
          1: { type: 'hole', holeId: 'e30' },
          2: { type: 'hole', holeId: 'e32' },
          '1b': { type: 'hole', holeId: 'f30' },
          '2b': { type: 'hole', holeId: 'f32' },
        },
      },
      rotation: 0,
      settings: {},
    },
  ],
  wires: [
    {
      id: 'lead-plus',
      from: { type: 'pin', componentId: 'supply', pinId: 'positive' },
      to: hole('tp1'),
      bendPoints: [],
      colour: '#d62828',
    },
    {
      id: 'lead-minus',
      from: { type: 'pin', componentId: 'supply', pinId: 'negative' },
      to: hole('tn1'),
      bendPoints: [],
      colour: '#1d1d1d',
    },
    { id: 'w1', from: hole('tp2'), to: hole('e10'), bendPoints: [], colour: '#d62828' },
    { id: 'w2', from: hole('e14'), to: hole('c30'), bendPoints: [], colour: '#d62828' },
    { id: 'w3', from: hole('c32'), to: hole('tn2'), bendPoints: [], colour: '#1d1d1d' },
  ],
} as unknown as Circuit;

function setup(options: ConstructorParameters<typeof RunController>[3] = {}) {
  const sent: PageToWorker[] = [];
  const worker: WorkerLike = { postMessage: (m) => sent.push(m), onmessage: null, terminate() {} };
  const simulation = new SimulationState(new SimulationClient(() => worker));
  const store = createCircuitStore(circuit);
  const editor = new CircuitState(store, createHistory(store));
  const run = new RunController(editor, simulation, definitions, options);
  return { sent, editor, run, types: () => sent.map((m) => m.type) };
}

describe('RunController (#35, #36)', () => {
  it('Run loads the netlist and starts; Pause, Step and Reset follow the state machine', async () => {
    const { run, types, sent } = setup();
    run.pause(); // Invalid while idle: ignored.
    run.step();
    expect(sent).toEqual([]);
    await run.run();
    expect(run.state).toBe('running');
    expect(types()).toEqual(['load', 'setTimeScale', 'start']);
    run.step(); // Not while running.
    run.pause();
    run.step();
    expect(run.state).toBe('paused');
    run.reset();
    expect(run.state).toBe('idle');
    expect(types().slice(3)).toEqual(['pause', 'step', 'unload']);
  });

  it('a structural edit ends the Run and raises the notice; a Setting change does not', async () => {
    const { run, editor, sent } = setup();
    await run.run();
    editor.apply({
      type: 'changeSetting',
      componentId: 'resistor',
      settingId: 'resistance',
      value: 1000,
    });
    expect(run.state).toBe('running');
    expect(run.stoppedByEdit).toBe(false);
    expect(sent.at(-1)).toMatchObject({ type: 'setSetting' });

    editor.apply({ type: 'removeWire', wireId: 'w1' });
    expect(run.state).toBe('idle');
    expect(run.stoppedByEdit).toBe(true);
    expect(sent.at(-1)).toEqual({ type: 'unload' });
  });

  it('pressing the push button reaches the worker but changes nothing saved or undoable', async () => {
    const { run, editor, sent } = setup();
    const saved = circuitToJson(editor.circuit);
    const undo = editor.nextUndo;
    await run.run();
    run.setStimulus('button', 'pressed', true);
    expect(sent.at(-1)).toEqual({
      type: 'setStimulus',
      componentId: 'button',
      stimulus: 'pressed',
      value: true,
    });
    expect(run.stimulus('button', 'pressed')).toBe(true);
    run.setStimulus('button', 'pressed', false);
    expect(circuitToJson(editor.circuit)).toBe(saved);
    expect(editor.nextUndo).toBe(undo);
    expect(editor.canUndo).toBe(false);
  });

  it('runs pre-run checks first, and a failing one cancels the Run (#37 hook)', async () => {
    const { run, sent } = setup();
    const seen: Circuit[] = [];
    const remove = run.addPreRunCheck((c) => {
      seen.push(c);
      return false;
    });
    await run.run();
    expect(seen).toHaveLength(1);
    expect(run.state).toBe('idle');
    expect(sent).toEqual([]);
    remove();
    await run.run();
    expect(run.state).toBe('running');
  });

  it('a Run is an Arena Run when the arena option gives one (#208, ADR-0074)', async () => {
    const spec = { arena: DEFAULT_ARENA, robots: [{ componentId: 'robot', mass: 600 }] };
    let arena: typeof spec | null = spec;
    const { run, sent } = setup({ arena: () => arena });
    expect(run.arenaRun).toBe(false);
    await run.run();
    expect(sent[0]).toMatchObject({ type: 'load', arena: spec });
    expect(run.arenaRun).toBe(true);
    run.reset();
    expect(run.arenaRun).toBe(false);
    arena = null;
    await run.run();
    const load = sent.filter((m) => m.type === 'load').at(-1)!;
    expect('arena' in load).toBe(false);
    expect(run.arenaRun).toBe(false);
  });
});
