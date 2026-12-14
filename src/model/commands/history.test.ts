import { describe, expect, it, vi } from 'vitest';

import { createDefaultCircuit, type Circuit } from '../circuit';
import { sequentialIds } from '../ids';
import { fixturesForVersion } from '../persistence/fixtures/fixtures';
import { createCircuitStore } from '../store';
import { builtInDefinitions } from '../definitions';
import { rotationInPlace, rotationsInPlace } from '../editing';
import {
  breadboardAt,
  bridge,
  circuit,
  cut,
  hole,
  joint,
  onBench,
  onBoard,
  onPads,
  perfboardAt,
  pin,
  stripboardAt,
  wire,
} from '../testing/builders';
import {
  applyCommand,
  CommandError,
  commandKind,
  type Command,
  type CommandType,
} from './commands';
import { createHistory } from './history';
import { arenaPreset } from '../arena-presets';

const led = fixturesForVersion(1).find((f) => f.name === 'led-with-resistor')!.data as {
  circuit: Circuit;
};

/** A small Circuit every command can act on. */
function startCircuit(): Circuit {
  return circuit({
    boards: [
      breadboardAt(),
      perfboardAt(),
      stripboardAt('sb', -240),
      // A Shield lying on the Bench, and a board it can stack on (#267).
      { id: 'sh', kind: 'prototyping-shield', position: { x: 0, y: 0, z: 200 }, rotation: 0 },
    ],
    components: [
      onBoard('r1', 'resistor', { '1': 'a1', '2': 'a5' }),
      onBoard('r2', 'resistor', { '1': 'b5', '2': 'b9' }),
      onBoard('led', 'led', { anode: 'c9', cathode: 'c12' }),
      onPads('p1', 'resistor', { '1': 'a1', '2': 'a5' }),
      {
        ...onBench('uno', 'uno-board'),
        placement: { type: 'bench', position: { x: -20.32, y: 0, z: -101.6 } },
      },
    ],
    wires: [
      wire('w1', hole('d1'), hole('tp1')),
      wire('w2', pin('led', 'cathode'), hole('tn1')),
      wire('w3', hole('e12'), hole('tn3')),
    ],
    joints: [joint('j1', 'p1', '1')],
    bridges: [bridge('br1', 'a5', 'a6')],
    cuts: [cut('k1', 'c6')],
  });
}

const examples: Record<CommandType, Command> = {
  replaceCircuit: { type: 'replaceCircuit', circuit: led.circuit },
  setArena: { type: 'setArena', arena: arenaPreset('maze') },
  setProbe: { type: 'setProbe', channel: 'ch1', at: hole('e9') },
  addBoard: {
    type: 'addBoard',
    board: { ...breadboardAt('bb2'), position: { x: 200, y: 0, z: 0 } },
  },
  removeBoard: { type: 'removeBoard', boardId: 'bb' },
  stackShield: { type: 'stackShield', boardId: 'sh', onto: 'uno' },
  addComponent: {
    type: 'addComponent',
    component: onBoard('r3', 'resistor', { '1': 'f20', '2': 'f24' }),
  },
  placeComponent: {
    type: 'placeComponent',
    componentId: 'r4',
    definitionId: 'resistor',
    placement: {
      type: 'board',
      boardId: 'bb',
      pins: { '1': { type: 'hole', holeId: 'g30' }, '2': { type: 'hole', holeId: 'g34' } },
    },
    rotation: 0,
    settings: { resistance: 1000 },
  },
  movePin: {
    type: 'movePin',
    componentId: 'r1',
    pinId: '2',
    placement: {
      type: 'board',
      boardId: 'bb',
      pins: { '1': { type: 'hole', holeId: 'a1' }, '2': { type: 'hole', holeId: 'h40' } },
      anchor: 'a1',
    },
  },
  moveComponent: {
    type: 'moveComponent',
    componentId: 'r1',
    placement: {
      type: 'board',
      boardId: 'bb',
      pins: { '1': { type: 'hole', holeId: 'a2' }, '2': { type: 'hole', holeId: 'a6' } },
    },
    rotation: 90,
  },
  rotateComponent: {
    type: 'rotateComponent',
    ...rotationInPlace(startCircuit(), 'r1', builtInDefinitions)!,
  },
  moveComponents: {
    type: 'moveComponents',
    moves: [
      {
        componentId: 'r1',
        placement: onBoard('r1', 'resistor', { '1': 'a2', '2': 'a6' }).placement,
        rotation: 0,
      },
      {
        componentId: 'r2',
        placement: onBoard('r2', 'resistor', { '1': 'b6', '2': 'b10' }).placement,
        rotation: 0,
      },
    ],
  },
  rotateComponents: {
    type: 'rotateComponents',
    moves: rotationsInPlace(startCircuit(), ['r1', 'led'], builtInDefinitions)!,
  },
  removeComponent: { type: 'removeComponent', componentId: 'led' },
  removeComponents: { type: 'removeComponents', componentIds: ['r1', 'led'] },
  duplicateComponents: {
    type: 'duplicateComponents',
    components: [
      onBoard('r1c', 'resistor', { '1': 'f20', '2': 'f24' }),
      onBoard('ledc', 'led', { anode: 'h30', cathode: 'h31' }),
    ],
    wires: [wire('wc', pin('r1c', '2'), pin('ledc', 'anode'))],
  },
  buildStep: {
    type: 'buildStep',
    components: [onBoard('r5', 'resistor', { '1': 'f40', '2': 'f44' })],
    wires: [wire('w8', hole('j40'), hole('tp20'))],
  },
  addWire: { type: 'addWire', wire: wire('w9', hole('j30'), hole('bn10')) },
  editWire: {
    type: 'editWire',
    wireId: 'w1',
    bendPoints: [{ x: 1, y: 2, z: 3 }],
    colour: '#0000ff',
  },
  removeWire: { type: 'removeWire', wireId: 'w2' },
  changeSetting: { type: 'changeSetting', componentId: 'r2', settingId: 'resistance', value: 1000 },
  setProgram: {
    type: 'setProgram',
    componentId: 'r2',
    program: 'void setup() {}\nvoid loop() {}\n',
  },
  solder: { type: 'solder', joints: [joint('j2', 'p1', '2')] },
  desolder: { type: 'desolder', jointIds: ['j1'] },
  addBridge: { type: 'addBridge', bridge: bridge('br2', 'b5', 'a5') },
  removeBridge: { type: 'removeBridge', bridgeId: 'br1' },
  addCut: { type: 'addCut', cut: cut('k2', 'd9') },
  removeCut: { type: 'removeCut', cutId: 'k1' },
};

describe('CircuitStore', () => {
  it('notifies subscribers on change and stops after unsubscribe', () => {
    const store = createCircuitStore(createDefaultCircuit(sequentialIds()));
    const seen: Circuit[] = [];
    const unsubscribe = store.subscribe((c) => seen.push(c));
    store.set(led.circuit);
    unsubscribe();
    store.set(createDefaultCircuit(sequentialIds()));
    expect(seen).toEqual([led.circuit]);
  });

  it('runs without DOM globals', () => {
    expect(typeof (globalThis as { document?: unknown }).document).toBe('undefined');
  });
});

describe('commands', () => {
  for (const [type, command] of Object.entries(examples)) {
    it(`${type}: apply then undo restores the original; redo restores the result`, () => {
      const original = startCircuit();
      const store = createCircuitStore(original);
      const history = createHistory(store);

      history.apply(command);
      const applied = store.get();
      expect(applied).not.toEqual(original);

      expect(history.undo()).toBe(true);
      expect(store.get()).toEqual(original);

      expect(history.redo()).toBe(true);
      expect(store.get()).toEqual(applied);
    });

    it(`${type}: survives a JSON round trip and re-applies to the same result`, () => {
      const original = startCircuit();
      const revived = JSON.parse(JSON.stringify(command)) as Command;
      expect(revived).toEqual(command);
      expect(applyCommand(original, revived).circuit).toEqual(
        applyCommand(original, command).circuit,
      );
    });
  }

  it('never mutates the input Circuit', () => {
    const original = startCircuit();
    const snapshot = structuredClone(original);
    for (const command of Object.values(examples)) applyCommand(original, command);
    expect(original).toEqual(snapshot);
  });

  it('removing a Component removes the Wires on its Pins, and undo puts them back in place', () => {
    const store = createCircuitStore(led.circuit);
    const history = createHistory(store);
    history.apply({ type: 'removeComponent', componentId: 'battery-1' });
    expect(store.get().components.map((c) => c.id)).toEqual(['resistor-1', 'led-1']);
    expect(store.get().wires).toEqual([]);
    history.undo();
    expect(store.get()).toEqual(led.circuit);
    history.redo();
    expect(store.get().wires).toEqual([]);
  });

  it('rejects unknown and duplicate ids with a CommandError', () => {
    const original = startCircuit();
    expect(() => applyCommand(original, { type: 'removeWire', wireId: 'nope' })).toThrow(
      CommandError,
    );
    expect(() =>
      applyCommand(original, { type: 'addComponent', component: original.components[0]! }),
    ).toThrow(CommandError);
  });
});

describe('History', () => {
  it('undoes a transaction of 3 commands in a single undo()', () => {
    const original = startCircuit();
    const store = createCircuitStore(original);
    const history = createHistory(store);

    history.transaction(() => {
      history.apply(examples.addComponent);
      history.apply(examples.addWire);
      history.apply(examples.changeSetting);
    });
    expect(store.get().components).toHaveLength(6);

    history.undo();
    expect(store.get()).toEqual(original);
    expect(history.canUndo()).toBe(false);

    history.redo();
    expect(store.get().components).toHaveLength(6);
    expect(store.get().wires).toHaveLength(4);
  });

  it('rolls a transaction back if it throws', () => {
    const original = startCircuit();
    const store = createCircuitStore(original);
    const history = createHistory(store);
    expect(() =>
      history.transaction(() => {
        history.apply(examples.addComponent);
        history.apply({ type: 'removeWire', wireId: 'missing' });
      }),
    ).toThrow(CommandError);
    expect(store.get()).toEqual(original);
    expect(history.canUndo()).toBe(false);
  });

  it('merges 50 changeSetting commands on one knob in one interaction into one undo step', () => {
    const original = startCircuit();
    const store = createCircuitStore(original);
    const history = createHistory(store);
    for (let i = 1; i <= 50; i += 1) {
      history.apply(
        { type: 'changeSetting', componentId: 'r2', settingId: 'resistance', value: 100 * i },
        { interaction: 'drag-1' },
      );
    }
    expect(store.get().components[1]!.settings['resistance']).toBe(5000);

    expect(history.undo()).toBe(true);
    expect(store.get()).toEqual(original);
    expect(history.canUndo()).toBe(false);

    history.redo();
    expect(store.get().components[1]!.settings['resistance']).toBe(5000);
  });

  it('does not merge Setting changes from different interactions or Settings', () => {
    const store = createCircuitStore(startCircuit());
    const history = createHistory(store);
    const set = (componentId: string, value: number, interaction: string) =>
      history.apply(
        { type: 'changeSetting', componentId, settingId: 'resistance', value },
        { interaction },
      );
    set('r2', 1, 'drag-1');
    set('r2', 2, 'drag-2');
    set('r1', 3, 'drag-2');
    let steps = 0;
    while (history.undo()) steps += 1;
    expect(steps).toBe(3);
  });

  it('clears redo when a new command is applied after an undo', () => {
    const store = createCircuitStore(startCircuit());
    const history = createHistory(store);
    history.apply(examples.addWire);
    history.undo();
    expect(history.canRedo()).toBe(true);
    history.apply(examples.changeSetting);
    expect(history.canRedo()).toBe(false);
    expect(history.redo()).toBe(false);
  });

  it('clear() empties both stacks', () => {
    const store = createCircuitStore(startCircuit());
    const history = createHistory(store);
    history.apply(examples.addWire);
    history.apply(examples.removeWire);
    history.undo();
    history.clear();
    expect(history.canUndo()).toBe(false);
    expect(history.canRedo()).toBe(false);
  });

  it('caps the history', () => {
    const store = createCircuitStore(led.circuit);
    const history = createHistory(store, { limit: 2 });
    for (let i = 0; i < 3; i++)
      history.apply({ type: 'replaceCircuit', circuit: { ...led.circuit } });
    history.undo();
    history.undo();
    expect(history.canUndo()).toBe(false);
  });

  it('names the next undo and redo steps', () => {
    const store = createCircuitStore(startCircuit());
    const history = createHistory(store);
    history.apply(examples.addWire);
    expect(history.nextUndo()).toEqual(examples.addWire);
    history.undo();
    expect(history.nextRedo()).toEqual(examples.addWire);
    expect(history.nextUndo()).toBeUndefined();
  });

  it('emits structural for structural commands, setting for changeSetting, instrument for setProbe', () => {
    for (const command of Object.values(examples)) {
      const history = createHistory(createCircuitStore(startCircuit()));
      const listener = vi.fn();
      history.subscribe(listener);
      history.apply(command);
      const expected =
        command.type === 'changeSetting'
          ? 'setting'
          : command.type === 'setProbe'
            ? 'instrument'
            : 'structural';
      expect(listener).toHaveBeenLastCalledWith({
        cause: 'apply',
        commands: [command],
        kind: expected,
      });
      expect(commandKind(command)).toBe(expected);
    }
    const history = createHistory(createCircuitStore(startCircuit()));
    const listener = vi.fn();
    history.subscribe(listener);
    history.apply(examples.addWire);
    history.undo();
    expect(listener).toHaveBeenLastCalledWith(
      expect.objectContaining({ cause: 'undo', kind: 'structural' }),
    );
  });

  it('tells store subscribers the change cause and what changed', () => {
    const store = createCircuitStore(startCircuit());
    const history = createHistory(store);
    const listener = vi.fn();
    store.subscribe(listener);
    history.apply(examples.changeSetting);
    expect(listener.mock.calls[0]![2]).toEqual(
      expect.objectContaining({
        cause: { type: 'command', name: 'changeSetting', kind: 'setting' },
        changed: { boards: [], components: ['r2'], wires: [], joints: [], bridges: [], cuts: [] },
      }),
    );
  });
});

describe('oscilloscope probes (#62)', () => {
  it('setProbe puts a probe on, moves it and takes it off, each undoable', () => {
    const store = createCircuitStore(startCircuit());
    const history = createHistory(store);
    history.apply({ type: 'setProbe', channel: 'ch2', at: pin('r1', '2') });
    history.apply({ type: 'setProbe', channel: 'ch1', at: hole('a1') });
    expect(store.get().probes).toEqual([
      { channel: 'ch1', at: hole('a1') },
      { channel: 'ch2', at: pin('r1', '2') },
    ]);
    history.apply({ type: 'setProbe', channel: 'ch1', at: hole('a3') });
    expect(store.get().probes?.[0]).toEqual({ channel: 'ch1', at: hole('a3') });
    history.apply({ type: 'setProbe', channel: 'ch1', at: null });
    expect(store.get().probes).toEqual([{ channel: 'ch2', at: pin('r1', '2') }]);
    history.undo();
    history.undo();
    expect(store.get().probes?.[0]).toEqual({ channel: 'ch1', at: hole('a1') });
  });

  it('a probe on a deleted Component comes off with it, and undo puts both back', () => {
    const store = createCircuitStore(startCircuit());
    const history = createHistory(store);
    history.apply({ type: 'setProbe', channel: 'ch1', at: pin('led', 'anode') });
    history.apply({ type: 'removeComponent', componentId: 'led' });
    expect(store.get().probes).toBeUndefined();
    history.undo();
    expect(store.get().probes).toEqual([{ channel: 'ch1', at: pin('led', 'anode') }]);
  });

  it('refuses a probe on a missing Component', () => {
    const history = createHistory(createCircuitStore(startCircuit()));
    expect(() => history.apply({ type: 'setProbe', channel: 'ch1', at: pin('nope', '1') })).toThrow(
      CommandError,
    );
  });
});
