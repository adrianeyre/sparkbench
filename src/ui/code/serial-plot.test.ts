import { describe, expect, it } from 'vitest';
import type { DigitalMessage } from '../../sim/digital';
import {
  autoRange,
  BoardPlot,
  fixedRange,
  parsePlotLine,
  PLOT_MAX_SERIES,
  SerialPlot,
  seriesPath,
} from './serial-plot';

/** The Serial plotter's data (#250). */
const serial = (text: string, time = 0, component = 'mcu'): DigitalMessage => ({
  type: 'serial',
  time,
  component,
  text,
});

const values = (line: string) =>
  parsePlotLine(line)?.map((v) => [v.label, v.position, v.value]) ?? null;

describe('parsePlotLine (#250)', () => {
  it('reads one number, as Serial.println(42) or print(42) prints it', () => {
    expect(values('42')).toEqual([[null, 1, 42]]);
  });

  it('separates values with spaces, commas or tabs', () => {
    const expected = [
      [null, 1, 1],
      [null, 2, 2.5],
      [null, 3, -3],
    ];
    expect(values('1 2.5 -3')).toEqual(expected);
    expect(values('1,2.5,-3')).toEqual(expected);
    expect(values('1\t2.5\t-3')).toEqual(expected);
    expect(values('1, 2.5,\t-3 ')).toEqual(expected);
  });

  it('reads label:value pairs', () => {
    expect(values('temp:21.5 humidity:40')).toEqual([
      ['temp', 1, 21.5],
      ['humidity', 2, 40],
    ]);
    expect(values('a:1,b:2')).toEqual([
      ['a', 1, 1],
      ['b', 2, 2],
    ]);
  });

  it('takes the next word as the value after "label:"', () => {
    expect(values('temp: 21.5, light: 300')).toEqual([
      ['temp', 1, 21.5],
      ['light', 2, 300],
    ]);
  });

  it('names an unlabelled value by its position, even among labelled ones', () => {
    expect(values('x:1 7')).toEqual([
      ['x', 1, 1],
      [null, 2, 7],
    ]);
  });

  it('reads decimals and exponents', () => {
    expect(values('.5 +1.25 1e3 -2.5E-2 3.')).toEqual([
      [null, 1, 0.5],
      [null, 2, 1.25],
      [null, 3, 1000],
      [null, 4, -0.025],
      [null, 5, 3],
    ]);
  });

  it('ignores lines that are not numbers', () => {
    expect(parsePlotLine('Hello')).toBeNull();
    expect(parsePlotLine('Ready, 3 sensors')).toBeNull();
    expect(parsePlotLine('temp:warm')).toBeNull();
    expect(parsePlotLine('nan')).toBeNull();
    expect(parsePlotLine('1.2.3')).toBeNull();
    expect(parsePlotLine('0x10')).toBeNull();
    expect(parsePlotLine('')).toBeNull();
    expect(parsePlotLine('  \t ')).toBeNull();
    expect(parsePlotLine('temp:')).toBeNull();
  });
});

describe('BoardPlot (#250)', () => {
  it('buffers a partial line until its line ending', () => {
    const plot = new BoardPlot();
    expect(plot.write('12', 0.1)).toBe(false);
    expect(plot.points).toHaveLength(0);
    expect(plot.write(',3', 0.2)).toBe(false);
    expect(plot.write('4\r', 0.3)).toBe(true);
    // The \n of a \r\n split across two writes ends an empty line, which is ignored.
    expect(plot.write('\n5\n', 0.4)).toBe(true);
    expect(plot.points.map((p) => [p.index, p.time, p.values])).toEqual([
      [1, 0.1, [12, 34]],
      [2, 0.4, [5, null]],
    ]);
  });

  it('adds a series when it first appears; earlier points have no value for it', () => {
    const plot = new BoardPlot();
    plot.write('a:1\nb:2 a:3\n', 0);
    expect(plot.series.map((s) => s.key)).toEqual(['label:a', 'label:b']);
    expect(plot.points.map((p) => p.values)).toEqual([[1], [3, 2]]);
  });

  it('keeps the last points only', () => {
    const plot = new BoardPlot(3);
    plot.write('1\n2\n3\n4\n5\n', 0);
    expect(plot.points.map((p) => [p.index, p.values[0]])).toEqual([
      [3, 3],
      [4, 4],
      [5, 5],
    ]);
  });

  it('keeps 500 points by default', () => {
    const plot = new BoardPlot();
    plot.write(Array.from({ length: 600 }, (_, i) => `${i}\n`).join(''), 0);
    expect(plot.points).toHaveLength(500);
    expect(plot.points[0]!.values[0]).toBe(100);
  });

  it('draws at most eight series and says when there were more', () => {
    const plot = new BoardPlot();
    plot.write(`${Array.from({ length: PLOT_MAX_SERIES + 2 }, (_, i) => i).join(' ')}\n`, 0);
    expect(plot.series).toHaveLength(PLOT_MAX_SERIES);
    expect(plot.overflow).toBe(true);
  });

  it('continues a seeded unfinished line', () => {
    const plot = new BoardPlot();
    plot.seed('1', 0.5);
    plot.write('0\n', 0.6);
    expect(plot.points.map((p) => [p.time, p.values])).toEqual([[0.5, [10]]]);
  });

  it('clear starts again from point 1', () => {
    const plot = new BoardPlot();
    plot.write('1\n2', 0);
    plot.clear();
    plot.write('3\n', 1);
    expect(plot.points.map((p) => [p.index, p.values])).toEqual([[1, [3]]]);
    expect(plot.series).toHaveLength(1);
  });
});

describe('SerialPlot (#250)', () => {
  it('keeps each Board apart and ignores other messages', () => {
    const plot = new SerialPlot();
    expect(
      plot.append([
        serial('1\n', 0, 'a'),
        serial('2', 0, 'b'),
        { type: 'error', time: 0, component: 'a', code: 'x', line: 1, data: {} },
        serial('0\n', 0.1, 'b'),
      ] as DigitalMessage[]),
    ).toBe(true);
    expect(plot.board('a').points.map((p) => p.values)).toEqual([[1]]);
    expect(plot.board('b').points.map((p) => p.values)).toEqual([[20]]);
    plot.clear();
    expect(plot.board('a').points).toHaveLength(0);
  });
});

describe('scaling and drawing (#250)', () => {
  const point = (index: number, ...values: (number | null)[]) => ({ index, time: 0, values });

  it('auto range fits every value with a little room', () => {
    expect(autoRange([point(1, 0, 5), point(2, 10, null)])).toEqual({ min: -0.5, max: 10.5 });
    expect(autoRange([point(1, 3)])).toEqual({ min: 2, max: 4 });
    expect(autoRange([])).toEqual({ min: -1, max: 1 });
  });

  it('a fixed range needs a minimum below the maximum', () => {
    expect(fixedRange(0, 1023)).toEqual({ min: 0, max: 1023 });
    expect(fixedRange(5, 5)).toBeNull();
    expect(fixedRange(null, 5)).toBeNull();
    expect(fixedRange(Number.NaN, 5)).toBeNull();
  });

  it('draws a path with a gap where a value is missing, clamped to the range', () => {
    const points = [point(1, 0), point(2, 10), point(3, null), point(4, 20)];
    expect(seriesPath(points, 0, { min: 0, max: 10 }, { width: 30, height: 10 }, 4)).toBe(
      'M0.0 10.0h0L10.0 0.0M30.0 0.0h0',
    );
  });
});
