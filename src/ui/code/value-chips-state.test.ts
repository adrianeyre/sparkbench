import { EditorState, type TransactionSpec } from '@codemirror/state';
import { describe, expect, it } from 'vitest';
import type { ValueChip } from '../../model/value-chips';
import { chipsField, placedChips, resyncChips, setChipSpecs } from './value-chips-state';

const BLINK = `void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}
`;

const chip = (id: string, occurrence: number): ValueChip => ({
  id,
  kind: 'number',
  label: id === 'on' ? 'onTime' : 'offTime',
  match: { before: 'delay(', occurrence },
  unit: 'milliseconds',
  min: 50,
  max: 2000,
});
const CHIPS = [chip('on', 1), chip('off', 2)];

function setup(doc = BLINK) {
  const field = chipsField(CHIPS);
  let state = EditorState.create({ doc, extensions: [field] });
  const chips = () => placedChips(state, field).map((p) => `${p.chip.id}=${p.text}`);
  const at = (id: string) => placedChips(state, field).find((p) => p.chip.id === id)!;
  const edit = (spec: TransactionSpec) => {
    state = state.update(spec).state;
  };
  return { chips, at, edit, text: () => state.doc.toString() };
}

describe('value chips follow edits in the editor (#251)', () => {
  it('finds the chips in a new editor', () => {
    expect(setup().chips()).toEqual(['on=500', 'off=500']);
  });

  it('keeps a chip when its value is retyped, and moves it with text typed before it', () => {
    const t = setup();
    const on = t.at('on');
    t.edit({ changes: { from: on.from, to: on.to, insert: '750' } });
    t.edit({ changes: { from: 0, insert: '// Blink\n' } });
    expect(t.chips()).toEqual(['on=750', 'off=500']);
    expect(t.text().slice(t.at('on').from, t.at('on').to)).toBe('750');
  });

  it('keeps a chip when a digit is typed at its start', () => {
    const t = setup();
    t.edit({ changes: { from: t.at('on').from, insert: '1' } });
    expect(t.chips()).toEqual(['on=1500', 'off=500']);
  });

  it('quietly drops a chip whose value goes out of range or stops being a number', () => {
    const t = setup();
    const on = t.at('on');
    t.edit({ changes: { from: on.from, to: on.to, insert: '9999' } });
    expect(t.chips()).toEqual(['off=500']);
    const off = t.at('off');
    t.edit({ changes: { from: off.from, to: off.to, insert: 'pause' } });
    expect(t.chips()).toEqual([]);
    // Text is left exactly as typed.
    expect(t.text()).toContain('delay(9999)');
    expect(t.text()).toContain('delay(pause)');
  });

  it('drops a chip whose context is edited away', () => {
    const t = setup();
    const on = t.at('on');
    t.edit({ changes: { from: on.from - 6, to: on.from, insert: 'wait(' } });
    expect(t.chips()).toEqual(['off=500']);
  });

  it('finds the chips again after a change from outside (Undo, Redo)', () => {
    const t = setup();
    t.edit({ changes: { from: t.at('on').from, to: t.at('on').to, insert: '9999' } });
    expect(t.chips()).toEqual(['off=500']);
    const text = t.text();
    t.edit({
      changes: { from: 0, to: text.length, insert: BLINK.replace('500', '300') },
      annotations: resyncChips.of(true),
    });
    expect(t.chips()).toEqual(['on=300', 'off=500']);
  });

  it('takes a new set of chips', () => {
    const t = setup();
    t.edit({ effects: setChipSpecs.of([chip('off', 2)]) });
    expect(t.chips()).toEqual(['off=500']);
  });
});
