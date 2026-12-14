import { describe, expect, it } from 'vitest';
import type { DigitalMessage } from '../../sim/digital';
import { SerialLog } from './serial-log';

/** The Serial monitor's lines (#101). */
const serial = (text: string, time = 0, component = 'mcu'): DigitalMessage => ({
  type: 'serial',
  time,
  component,
  text,
});

describe('SerialLog (#101)', () => {
  it('Serial.println(42) is exactly one line "42"', () => {
    const log = new SerialLog();
    log.append([serial('42\r\n')]);
    expect(log.lines.map((l) => [l.text, l.complete])).toEqual([['42', true]]);
  });

  it('print without a line end stays open and later text joins it', () => {
    const log = new SerialLog();
    log.append([serial('Value: ', 0.1)]);
    log.append([serial('7\r\n', 0.2), serial('next', 0.3)]);
    expect(log.lines.map((l) => [l.text, l.time, l.complete])).toEqual([
      ['Value: 7', 0.1, true],
      ['next', 0.3, false],
    ]);
  });

  it('keeps each Board’s lines apart', () => {
    const log = new SerialLog();
    log.append([serial('a', 0, 'one'), serial('b\n', 0, 'two'), serial('c\n', 0, 'one')]);
    expect(log.lines.map((l) => [l.component, l.text])).toEqual([
      ['one', 'ac'],
      ['two', 'b'],
    ]);
  });

  it('caps the lines kept, dropping the oldest, and cuts very long lines', () => {
    const log = new SerialLog(3, 5);
    log.append([serial('1\n2\n3\n4\n5\n')]);
    expect(log.lines.map((l) => l.text)).toEqual(['3', '4', '5']);
    expect(log.truncated).toBe(true);
    log.clear();
    expect(log.truncated).toBe(false);
    log.append([serial('abcdefghij\n')]);
    expect(log.lines.map((l) => l.text)).toEqual(['abcde']);
  });

  it('printing in a tight loop never keeps more than the cap', () => {
    const log = new SerialLog();
    for (let i = 0; i < 2000; i++) log.append([serial(`${i}\r\n`, i * 1e-3)]);
    expect(log.lines).toHaveLength(log.maxLines);
    expect(log.lines.at(-1)!.text).toBe('1999');
  });

  it('text the worker dropped marks the log as cut short', () => {
    const log = new SerialLog();
    log.append([serial('x\n')], 120);
    expect(log.truncated).toBe(true);
  });

  it('keeps the latest program error per Board, and Clear removes it', () => {
    const log = new SerialLog();
    log.append([
      { type: 'error', time: 1, component: 'mcu', code: 'divisionByZero', line: 4, data: {} },
    ]);
    expect(log.errors.get('mcu')).toMatchObject({ code: 'divisionByZero', line: 4 });
    log.clear();
    expect(log.errors.size).toBe(0);
  });
});
