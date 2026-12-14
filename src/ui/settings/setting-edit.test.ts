import { describe, expect, it } from 'vitest';

import type { Circuit } from '../../model/circuit';
import { createHistory } from '../../model/commands/history';
import { definitions } from '../../model/definitions';
import { createCircuitStore } from '../../model/store';
import { listedValues, SettingEditor } from './setting-edit';

const circuit = {
  boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
  components: [
    {
      id: 'r',
      definitionId: 'resistor',
      placement: {
        type: 'board',
        boardId: 'bb',
        pins: { 1: { type: 'hole', holeId: 'a10' }, 2: { type: 'hole', holeId: 'a14' } },
      },
      rotation: 0,
      settings: { resistance: 220 },
    },
    {
      id: 'pot',
      definitionId: 'potentiometer',
      placement: {
        type: 'board',
        boardId: 'bb',
        pins: {
          1: { type: 'hole', holeId: 'a20' },
          wiper: { type: 'hole', holeId: 'a21' },
          2: { type: 'hole', holeId: 'a22' },
        },
      },
      rotation: 0,
      settings: { resistance: 10_000, wiper: 0.5 },
    },
  ],
  wires: [],
} as unknown as Circuit;

function setup() {
  const store = createCircuitStore(circuit);
  const history = createHistory(store);
  let n = 0;
  const editor = new SettingEditor(
    (command, options) => history.apply(command, options),
    () => `drag-${++n}`,
  );
  const setting = (id: string, key: string) =>
    store.get().components.find((c) => c.id === id)!.settings[key];
  return { history, editor, setting };
}

describe('SettingEditor (#36)', () => {
  it('a resistor value change is a single undo step', () => {
    const { history, editor, setting } = setup();
    editor.set('r', 'resistance', 1000);
    expect(setting('r', 'resistance')).toBe(1000);
    history.undo();
    expect(setting('r', 'resistance')).toBe(220);
    expect(history.canUndo()).toBe(false);
  });

  it('a 2 s knob drag (120 updates at 60 Hz) is one undo entry', () => {
    const { history, editor, setting } = setup();
    for (let frame = 1; frame <= 120; frame++) editor.update('pot', 'wiper', 0.5 + frame * 0.004);
    editor.end();
    expect(setting('pot', 'wiper')).toBeCloseTo(0.98, 9);
    history.undo();
    expect(setting('pot', 'wiper')).toBe(0.5);
    expect(history.canUndo()).toBe(false);
  });

  it('separate drags are separate undo steps', () => {
    const { history, editor, setting } = setup();
    editor.update('pot', 'wiper', 0.6);
    editor.end();
    editor.update('pot', 'wiper', 0.7);
    editor.end();
    history.undo();
    expect(setting('pot', 'wiper')).toBe(0.6);
  });

  it('lists the allowed resistor values, and E6 capacitances in range', () => {
    const resistor = definitions.component('resistor')!.settings['resistance']!;
    expect(listedValues('resistance', resistor as never)).toContain(4700);
    const capacitor = definitions.component('capacitor')!.settings['capacitance']!;
    const values = listedValues('capacitance', capacitor as never)!;
    expect(values).toContain(100e-6);
    expect(values).toContain(220e-6);
  });
});
