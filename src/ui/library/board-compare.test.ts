import { describe, expect, it } from 'vitest';
import { definitions } from '../../model';
import { boardRows, sortBoards } from './board-compare';

const rows = boardRows(definitions.components(), (d) => d.id);

describe('board comparison (#181)', () => {
  it('has a row for every microcontroller board and chip', () => {
    expect(rows.map((r) => r.id).sort()).toEqual(
      [
        'blue-pill-board',
        'esp32-board',
        'esp32-s3-board',
        'mega-board',
        'microcontroller',
        'nodemcu-board',
        'pico-board',
        'pico-w-board',
        'uno-board',
        // #279 microcontroller boards
        'pro-mini-board',
        'pro-micro-board',
        'due-board',
        'xiao-board',
        'black-pill-board',
        'digispark-board',
        'esp01-board',
        'd1-mini-board',
        'esp32-c3-board',
        'esp32-cam-board',
        'pico2-board',
        'microbit-board',
        // Microcontroller chips (#269) carry a board profile too.
        'atmega328p-chip',
        'attiny85-chip',
      ].sort(),
    );
  });

  it('derives every value from the definition, not a second copy (ADR-0027)', () => {
    for (const row of rows) {
      const def = definitions.requireComponent(row.id);
      const board = def.board!;
      const onHeader = board.io.filter((io) => !io.pin.startsWith('#'));
      expect(row.facts).toMatchObject({
        chip: board.chip,
        clockMHz: board.clockMHz,
        logicVoltage: board.logicVoltage,
        flashKB: board.flashKB,
        ramKB: board.ramKB,
        digitalPins: onHeader.length,
        analogPins: onHeader.filter((io) => io.adc !== undefined).length,
        pwmPins: onHeader.filter((io) => io.pwm).length,
        adcBits: board.adcBits,
        uarts: board.uarts.length,
        i2c: board.i2c !== undefined,
        spi: (board.spi ?? []).map((p) => expect.stringContaining(p.port)),
        wifi: board.wifi,
        bluetooth: board.bluetooth,
        languages: board.languages,
      });
    }
  });

  it('follows a change to a definition', () => {
    const uno = definitions.requireComponent('uno-board');
    const changed = { ...uno, board: { ...uno.board!, clockMHz: 20, logicVoltage: 3.3 } };
    const [row] = boardRows([changed], () => 'x');
    expect(row!.facts.clockMHz).toBe(20);
    expect(row!.facts.logicVoltage).toBe(3.3);
  });

  it('sorting by Logic voltage groups the 3.3 V boards together', () => {
    const sorted = sortBoards(rows, 'logicVoltage', 'ascending').map((r) => r.facts.logicVoltage);
    expect(sorted).toEqual([...sorted].sort((a, b) => a - b));
    const first5 = sorted.indexOf(5);
    expect(sorted.slice(0, first5).every((v) => v === 3.3)).toBe(true);
    expect(sorted.slice(first5).every((v) => v === 5)).toBe(true);
    const descending = sortBoards(rows, 'logicVoltage', 'descending');
    expect(descending[0]!.facts.logicVoltage).toBe(5);
  });

  it('has no prices', () => {
    expect(JSON.stringify(rows)).not.toMatch(/price|cost|£|\$/i);
  });
});
