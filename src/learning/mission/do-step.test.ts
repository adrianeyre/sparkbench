import { describe, expect, it } from 'vitest';
import type { Circuit } from '../../model/circuit';
import type { Check } from '../../model/checks/types';
import { checkNeedsRun, evaluateCheck } from '../../model/checks/evaluate';
import { applyCommand } from '../../model/commands/commands';
import { createHistory } from '../../model/commands/history';
import { applyPatches } from '../../model/commands/patches';
import { builtInDefinitions as definitions } from '../../model/definitions';
import { sequentialIds } from '../../model/ids';
import { createCircuitStore } from '../../model/store';
import { listContent, loadContent } from '../content/loader';
import type { MissionStep } from '../content/types';
import { planDoStep } from './do-step';

const { item: lightAnLed } = await loadContent('missions', 'light-an-led');
const first = lightAnLed.steps[0]!;
const start = lightAnLed.circuit;

const plan = (circuit: Circuit, step: MissionStep = first, ids = sequentialIds('help')) =>
  planDoStep({ circuit, step, definitions, ids });

const meets = (circuit: Circuit, step: MissionStep = first) =>
  evaluateCheck(step.check, { circuit, definitions }).pass;

describe('Do this Step (#188)', () => {
  it("applying a Step's Ghost produces one command whose inverse restores the Circuit exactly", () => {
    const planned = plan(start);
    expect(planned.type).toBe('command');
    if (planned.type !== 'command') return;
    expect(planned.command.type).toBe('buildStep');

    const applied = applyCommand(start, planned.command);
    expect(meets(start)).toBe(false);
    expect(meets(applied.circuit)).toBe(true);
    // The resistor sits with its Pins in the Ghost's Holes and rotation.
    const resistor = applied.circuit.components.find((c) => c.definitionId === 'resistor')!;
    expect(resistor.rotation).toBe(0);
    expect(resistor.placement).toEqual({
      type: 'board',
      boardId: 'bb',
      pins: { '1': { type: 'hole', holeId: 'i10' }, '2': { type: 'hole', holeId: 'i14' } },
    });
    expect(applyPatches(applied.circuit, applied.inverse)).toEqual(start);

    // Through the history it is one undo step, and undo restores the Circuit exactly.
    const store = createCircuitStore(start);
    const history = createHistory(store);
    history.apply(planned.command);
    expect(history.nextUndo()).toBe(planned.command);
    expect(history.undo()).toBe(true);
    expect(store.get()).toEqual(start);
    expect(history.canUndo()).toBe(false);
  });

  it("applying the Ghost to a Circuit that already meets the Step's check changes nothing", () => {
    // Built in other Holes than the Ghost shows: the Step is met, so nothing is added.
    const built = applyCommand(start, {
      type: 'placeComponent',
      componentId: 'mine',
      definitionId: 'resistor',
      placement: {
        type: 'board',
        boardId: 'bb',
        pins: { '1': { type: 'hole', holeId: 'f10' }, '2': { type: 'hole', holeId: 'f14' } },
      },
      rotation: 0,
      settings: { resistance: 470 },
    }).circuit;
    expect(meets(built)).toBe(true);
    expect(plan(built)).toEqual({ type: 'none' });

    // Exactly as the Ghost shows: still nothing.
    const planned = plan(start);
    if (planned.type !== 'command') throw new Error('expected a command');
    const done = applyCommand(start, planned.command).circuit;
    expect(plan(done)).toEqual({ type: 'none' });
  });

  it('does nothing for a Step with no Ghost hint', () => {
    const runIt = lightAnLed.steps[1]!;
    expect(runIt.ghost).toEqual([]);
    expect(plan(start, runIt)).toEqual({ type: 'none' });
  });

  it('is blocked, and changes nothing, when a Hole the Ghost uses is taken', () => {
    const taken = applyCommand(start, {
      type: 'addWire',
      wire: {
        id: 'w',
        from: { type: 'hole', boardId: 'bb', holeId: 'i10' },
        to: { type: 'hole', boardId: 'bb', holeId: 'tp30' },
        bendPoints: [],
        colour: '#d62828',
      },
    }).circuit;
    expect(plan(taken)).toEqual({ type: 'blocked' });
  });

  it('adds Wires between the Ghost Holes, skipping what is already there', () => {
    const step: MissionStep = {
      id: 'wires',
      check: { type: 'exists', reason: 'needs-resistor', part: { kind: 'resistor' } },
      ghost: [
        { type: 'wire', boardId: 'bb', from: 'a30', to: 'tn20' },
        { type: 'wire', boardId: 'bb', from: 'j15', to: 'tn10' },
      ],
    };
    const planned = plan(start, step);
    if (planned.type !== 'command' || planned.command.type !== 'buildStep')
      throw new Error('expected a buildStep command');
    expect(planned.command.components).toEqual([]);
    expect(planned.command.wires).toHaveLength(1);
    expect(planned.command.wires[0]).toMatchObject({
      from: { type: 'hole', boardId: 'bb', holeId: 'a30' },
      to: { type: 'hole', boardId: 'bb', holeId: 'tn20' },
    });
    const applied = applyCommand(start, planned.command);
    expect(applyPatches(applied.circuit, applied.inverse)).toEqual(start);
  });
});

/** The same Check with every Setting condition on its part selectors removed. */
function withoutSettings(check: Check): Check {
  return JSON.parse(JSON.stringify(check), (key: string, value: unknown) =>
    key === 'settings' ? undefined : value,
  ) as Check;
}

describe('Do this Step on every Mission (#188)', () => {
  const missions = listContent('missions').map((entry) => entry.id);

  it.each(missions)('%s: each Step with a Ghost hint passes once built from it', async (id) => {
    const { item: mission } = await loadContent('missions', id);
    let circuit = mission.circuit;
    const ids = sequentialIds('help');
    for (const step of mission.steps) {
      // A Step that needs a Run (or has no Ghost) can't be passed here; stop there.
      if (step.ghost.length === 0 || checkNeedsRun(step.check)) break;
      // A Wire to a Bench board's header, or a board on the Bench, is the learner's to
      // place (#166): Do this Step leaves that Step to them, so stop there too.
      if (step.ghost.some((g) => g.type === 'headerWire' || g.type === 'benchComponent')) {
        expect(plan(circuit, step, ids), `${id}/${step.id}`).toEqual({ type: 'none' });
        break;
      }
      if (meets(circuit, step)) continue;
      const planned = plan(circuit, step, ids);
      expect(planned.type, `${id}/${step.id}`).toBe('command');
      if (planned.type !== 'command') return;
      circuit = applyCommand(circuit, planned.command).circuit;
      // The Ghost carries no Settings (changing them is the learner's job), so a Step
      // that also asks for a value, such as 470 Ω, passes once that is set.
      const anySettings = withoutSettings(step.check);
      expect(evaluateCheck(anySettings, { circuit, definitions }), `${id}/${step.id}`).toEqual({
        pass: true,
      });
    }
  });
});

describe('Do this Step on a stripboard (#268)', () => {
  it('seats a Ghost on a pad-only Board on its Pads, and sees a part already there', () => {
    const board: Circuit = {
      boards: [{ id: 'sb', kind: 'stripboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
      components: [],
      wires: [],
    };
    const step: MissionStep = {
      id: 'move',
      check: {
        type: 'exists',
        reason: 'needs-part',
        part: { kind: 'resistor', board: 'stripboard' },
      },
      ghost: [
        {
          type: 'component',
          definitionId: 'resistor',
          boardId: 'sb',
          pins: { '1': 'b6', '2': 'b10' },
          rotation: 0,
        },
        { type: 'wire', boardId: 'sb', from: 'a1', to: 'a3' },
      ],
    };
    const planned = plan(board, step);
    expect(planned.type).toBe('command');
    if (planned.type !== 'command' || planned.command.type !== 'buildStep') return;
    expect(planned.command.components[0]!.placement).toEqual({
      type: 'board',
      boardId: 'sb',
      pins: { '1': { type: 'pad', padId: 'b6' }, '2': { type: 'pad', padId: 'b10' } },
    });
    expect(planned.command.wires[0]!.from).toEqual({ type: 'pad', boardId: 'sb', padId: 'a1' });
    const applied = applyCommand(board, planned.command).circuit;
    expect(meets(applied, step)).toBe(true);
    // A second press finds the part and Wire in place.
    expect(
      plan(applied, { ...step, check: { type: 'not', reason: 'x', check: step.check } }).type,
    ).toBe('none');
  });
});
