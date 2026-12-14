import type { ComponentDefinition } from '../../model';
import { boardFacts, type BoardFacts } from './datasheets';

/**
 * The board comparison (#181): one row per board, every value read from its
 * profile through `boardFacts` (ADR-0027), so nothing is written twice.
 * There are no prices.
 */
export interface BoardRow {
  readonly id: string;
  readonly name: string;
  readonly facts: BoardFacts;
}

export const BOARD_COLUMNS = [
  'name',
  'chip',
  'clock',
  'logicVoltage',
  'flash',
  'ram',
  'digital',
  'analog',
  'pwm',
  'adcBits',
  'uarts',
  'i2c',
  'spi',
  'wireless',
  'languages',
] as const;
export type BoardColumn = (typeof BOARD_COLUMNS)[number];

export function boardRows(
  defs: readonly ComponentDefinition[],
  nameOf: (def: ComponentDefinition) => string,
): BoardRow[] {
  return defs.flatMap((def) => {
    const facts = boardFacts(def);
    return facts && facts.kind === 'microcontroller'
      ? [{ id: def.id, name: nameOf(def), facts }]
      : [];
  });
}

/** The value a column sorts by: a number, or text. */
export function sortKey(row: BoardRow, column: BoardColumn): number | string {
  const f = row.facts;
  switch (column) {
    case 'name':
      return row.name;
    case 'chip':
      return f.chip;
    case 'clock':
      return f.clockMHz;
    case 'logicVoltage':
      return f.logicVoltage;
    case 'flash':
      return f.flashKB;
    case 'ram':
      return f.ramKB;
    case 'digital':
      return f.digitalPins;
    case 'analog':
      return f.analogPins;
    case 'pwm':
      return f.pwmPins;
    case 'adcBits':
      return f.adcBits;
    case 'uarts':
      return f.uarts;
    case 'i2c':
      return f.i2c ? 1 : 0;
    case 'spi':
      return f.spi.length;
    case 'wireless':
      return (f.wifi ? 2 : 0) + (f.bluetooth ? 1 : 0);
    case 'languages':
      return f.languages.length;
  }
}

/** Sorts by a column; ties keep name order. */
export function sortBoards(
  rows: readonly BoardRow[],
  column: BoardColumn,
  direction: 'ascending' | 'descending',
): BoardRow[] {
  const sign = direction === 'ascending' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = sortKey(a, column);
    const y = sortKey(b, column);
    const d =
      typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
    return d !== 0 ? sign * d : a.name.localeCompare(b.name);
  });
}
