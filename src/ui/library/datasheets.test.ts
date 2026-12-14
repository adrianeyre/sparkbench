import { describe, expect, it } from 'vitest';
import { listContent } from '../../learning/content/entries';
import { definitions } from '../../model';
import {
  DATASHEETS,
  datasheetFor,
  filterRows,
  keySpecs,
  lessonsFor,
  ratingValues,
  sortRows,
  type CompareRow,
} from './datasheets';

describe('datasheet cards (#79)', () => {
  it.each(definitions.components().map((d) => [d.id]))(
    '%s has a datasheet card entry with typical-use text',
    (id) => {
      const entry = datasheetFor(id);
      expect(entry, `No datasheet entry for Component definition "${id}"`).toBeDefined();
      expect(entry!.use().trim()).not.toBe('');
    },
  );

  it('has no entries for definitions that do not exist', () => {
    const ids = new Set(definitions.components().map((d) => d.id));
    expect(Object.keys(DATASHEETS).filter((id) => !ids.has(id))).toEqual([]);
  });

  it('reads ratings from the definition, at the default Settings where they depend on one', () => {
    const diode = ratingValues(definitions.requireComponent('diode'));
    expect(diode).toContainEqual({ id: 'maxCurrent', value: 0.3, unit: 'A', atDefault: true });
    const resistor = ratingValues(definitions.requireComponent('resistor'));
    expect(resistor).toEqual([{ id: 'maxPower', value: 0.5, unit: 'W', atDefault: false }]);
    expect(ratingValues(definitions.requireComponent('battery'))).toEqual([]);
  });

  it('gives key specs, using the reverse-voltage limit when there is no forward one', () => {
    expect(keySpecs(definitions.requireComponent('npn-transistor'))).toEqual({
      pins: 3,
      maxCurrent: 0.2,
      maxVoltage: 40,
      maxPower: 0.625,
    });
    expect(keySpecs(definitions.requireComponent('bridge-rectifier')).maxVoltage).toBe(400);
    expect(keySpecs(definitions.requireComponent('ground'))).toEqual({
      pins: 1,
      maxCurrent: null,
      maxVoltage: null,
      maxPower: null,
    });
  });
});

describe('Lesson links (#79)', () => {
  const lessons = listContent('lessons');

  it('links a Component to the Lessons whose Circuit uses it', () => {
    const forButton = lessonsFor('push-button', lessons).map((l) => l.id);
    expect(forButton).toContain('push-buttons');
    expect(lessonsFor('resistor', lessons).length).toBeGreaterThan(5);
    expect(lessonsFor('servo', lessons)).toEqual([]);
  });

  it('lists only real Component and Board definitions in the content index', () => {
    const items = [...lessons, ...listContent('templates'), ...listContent('quizzes')];
    for (const item of items)
      for (const id of item.components ?? [])
        expect(
          definitions.component(id) ?? definitions.board(id),
          `${item.kind}/${item.id} uses ${id}`,
        ).toBeDefined();
  });
});

describe('compare table rows (#79)', () => {
  const row = (id: string, name: string, current: number | null): CompareRow => ({
    id,
    name,
    group: 'passives',
    specs: { pins: 2, maxCurrent: current, maxVoltage: null, maxPower: null },
  });
  const rows = [row('a', 'Zener diode', 0.1), row('b', 'LED', 0.08), row('c', 'Résistor', null)];

  it('filters by name, ignoring case and accents', () => {
    expect(filterRows(rows, 'led').map((r) => r.id)).toEqual(['b']);
    expect(filterRows(rows, 'RESIS').map((r) => r.id)).toEqual(['c']);
    expect(filterRows(rows, '  ').length).toBe(3);
  });

  it('sorts by a column both ways, unrated values last', () => {
    expect(sortRows(rows, 'name', 'ascending').map((r) => r.id)).toEqual(['b', 'c', 'a']);
    expect(sortRows(rows, 'maxCurrent', 'ascending').map((r) => r.id)).toEqual(['b', 'a', 'c']);
    expect(sortRows(rows, 'maxCurrent', 'descending').map((r) => r.id)).toEqual(['a', 'b', 'c']);
  });
});
