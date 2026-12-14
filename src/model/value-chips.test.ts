import { describe, expect, it } from 'vitest';
import {
  chipAtPosition,
  chipSpecProblems,
  clampChipNumber,
  findChip,
  formatChipValue,
  readChipAt,
  resolveChips,
  textOf,
  type ValueChip,
} from './value-chips';

const BLINK = `void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(250);
}
`;

const onTime: ValueChip = {
  id: 'on-time',
  kind: 'number',
  label: 'onTime',
  match: { before: 'delay(', occurrence: 1 },
  unit: 'milliseconds',
  min: 50,
  max: 2000,
  step: 50,
  componentId: 'led',
};
const offTime: ValueChip = {
  ...onTime,
  id: 'off-time',
  match: { before: 'delay(', occurrence: 2 },
};

describe('value chips are found by their context (#251)', () => {
  it('finds a number after the nth occurrence of its context', () => {
    const on = findChip(textOf(BLINK), onTime);
    const off = findChip(textOf(BLINK), offTime);
    expect(on?.value).toBe(500);
    expect(BLINK.slice(on!.from, on!.to)).toBe('500');
    expect(off?.value).toBe(250);
    expect(BLINK.slice(off!.from, off!.to)).toBe('250');
  });

  it('finds nothing when the context is missing or there are too few occurrences', () => {
    expect(findChip(textOf(BLINK), { ...onTime, match: { before: 'wait(' } })).toBeNull();
    expect(
      findChip(textOf(BLINK), { ...onTime, match: { before: 'delay(', occurrence: 3 } }),
    ).toBeNull();
  });

  it('is not a chip when the value is out of range or not a number', () => {
    expect(findChip(textOf('delay(5);'), onTime)).toBeNull();
    expect(findChip(textOf('delay(9000);'), onTime)).toBeNull();
    expect(findChip(textOf('delay(wait);'), onTime)).toBeNull();
    // A number that runs into a name is not a value: `500ms` is not 500.
    expect(findChip(textOf('delay(500ms);'), onTime)).toBeNull();
  });

  it('reads a chip again only where its context still is', () => {
    const doc = textOf(BLINK);
    const on = findChip(doc, onTime)!;
    expect(readChipAt(doc, on.from, onTime)?.value).toBe(500);
    expect(readChipAt(doc, on.from + 1, onTime)).toBeNull();
  });

  it('resolves every chip in text order and drops overlapping ones', () => {
    const placed = resolveChips(textOf(BLINK), [offTime, onTime, { ...onTime, id: 'twin' }]);
    expect(placed.map((p) => p.chip.id)).toEqual(['on-time', 'off-time']);
    expect(chipAtPosition(placed, placed[1]!.to)?.chip.id).toBe('off-time');
    expect(chipAtPosition(placed, 0)).toBeUndefined();
  });

  it('reads colours, true/false and choices', () => {
    const colour: ValueChip = {
      id: 'c',
      kind: 'colour',
      label: 'colour',
      match: { before: 'fill(' },
    };
    const level: ValueChip = {
      id: 'l',
      kind: 'boolean',
      label: 'level',
      match: { before: 'write(2, ' },
    };
    const mode: ValueChip = {
      id: 'm',
      kind: 'choice',
      label: 'level',
      match: { before: 'pinMode(2, ' },
      options: ['INPUT', 'INPUT_PULLUP'],
    };
    expect(findChip(textOf('fill(0xFF8800);'), colour)?.value).toBe('#ff8800');
    expect(
      findChip(textOf('fill("#00aa11");'), { ...colour, match: { before: 'fill("' } })?.value,
    ).toBe('#00aa11');
    expect(findChip(textOf('write(2, LOW);'), level)?.value).toBe(false);
    expect(findChip(textOf('write(2, True)'), level)?.value).toBe(true);
    expect(findChip(textOf('write(2, HIGHER);'), level)).toBeNull();
    expect(findChip(textOf('pinMode(2, INPUT_PULLUP);'), mode)?.value).toBe('INPUT_PULLUP');
    expect(findChip(textOf('pinMode(2, INPUT);'), mode)?.value).toBe('INPUT');
    expect(findChip(textOf('pinMode(2, OUTPUT);'), mode)).toBeNull();
  });
});

describe('a new value is written like the old one (#251)', () => {
  it('keeps numbers in range and on their step', () => {
    const on = findChip(textOf(BLINK), onTime)!;
    expect(formatChipValue(on, 730)).toBe('750');
    expect(formatChipValue(on, 99_999)).toBe('2000');
    expect(formatChipValue(on, -5)).toBe('50');
    expect(clampChipNumber({ ...onTime, step: 0.5, min: 0, max: 5 }, 1.3)).toBe(1.5);
    const half = findChip(textOf('delay(1.5)'), { ...onTime, step: 0.5, min: 0, max: 5 })!;
    expect(formatChipValue(half, 2)).toBe('2.0');
  });

  it('keeps a colour prefix and case, and a true/false style', () => {
    const colour: ValueChip = { id: 'c', kind: 'colour', label: 'colour', match: { before: '(' } };
    expect(formatChipValue(findChip(textOf('(0xFF8800)'), colour)!, '#00aa11')).toBe('0x00AA11');
    expect(formatChipValue(findChip(textOf('(#ff8800)'), colour)!, '#00AA11')).toBe('#00aa11');
    const level: ValueChip = { id: 'l', kind: 'boolean', label: 'level', match: { before: '(' } };
    expect(formatChipValue(findChip(textOf('(LOW)'), level)!, true)).toBe('HIGH');
    expect(formatChipValue(findChip(textOf('(True)'), level)!, false)).toBe('False');
    expect(formatChipValue(findChip(textOf('(false)'), level)!, true)).toBe('true');
  });

  it("never writes a choice that isn't one of its options", () => {
    const mode: ValueChip = {
      id: 'm',
      kind: 'choice',
      label: 'level',
      match: { before: '(' },
      options: ['INPUT', 'INPUT_PULLUP'],
    };
    const placed = findChip(textOf('(INPUT)'), mode)!;
    expect(formatChipValue(placed, 'INPUT_PULLUP')).toBe('INPUT_PULLUP');
    expect(formatChipValue(placed, 'system("x")')).toBe('INPUT');
  });
});

describe('chip specs are checked (#251)', () => {
  it('accepts a well-formed chip', () => {
    expect(chipSpecProblems(onTime)).toEqual([]);
  });

  it('rejects a number chip without a range, and fields of another kind', () => {
    const { min: _min, ...noMin } = onTime;
    expect(chipSpecProblems(noMin)).toHaveLength(1);
    expect(chipSpecProblems({ ...onTime, min: 10, max: 10 })).toHaveLength(1);
    expect(chipSpecProblems({ ...onTime, options: ['a', 'b'] })).toHaveLength(1);
    expect(
      chipSpecProblems({ id: 'x', kind: 'choice', label: 'level', match: { before: '(' } }),
    ).toHaveLength(1);
    expect(
      chipSpecProblems({
        id: 'x',
        kind: 'boolean',
        label: 'level',
        match: { before: '(' },
        unit: 'degrees',
      }),
    ).toHaveLength(1);
  });
});
