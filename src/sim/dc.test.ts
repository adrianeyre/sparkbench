import { describe, expect, it } from 'vitest';
import type { ElectricalElement } from '../model';
import { solveDc, type DcResult } from './dc';
import { I, netlist, R, S, V } from './testing/elements';

function ok(result: DcResult) {
  if (result.status !== 'ok') throw new Error(`expected ok, got ${JSON.stringify(result)}`);
  return result;
}

const relativeError = (actual: number, expected: number) =>
  Math.abs(actual - expected) / Math.abs(expected);

describe('solveDc: linear circuits', () => {
  it('voltage divider (9 V, 1 kΩ, 2 kΩ) gives 6.000 V at the midpoint within 1e-9', () => {
    const result = ok(
      solveDc(
        netlist(V('V1', 'in', '0', 9), R('R1', 'in', 'mid', 1000), R('R2', 'mid', '0', 2000)),
      ),
    );
    expect(relativeError(result.nodeVoltages['mid']!, 6)).toBeLessThan(1e-9);
    expect(relativeError(result.elements['R1']!.current, 0.003)).toBeLessThan(1e-9);
    // The source delivers 27 mW (negative = delivering, passive sign convention).
    expect(relativeError(result.elements['V1']!.power, -0.027)).toBeLessThan(1e-9);
    expect(result.nodeVoltages['0']).toBe(0);
  });

  it('Wheatstone bridge matches hand-calculated values within 1e-9', () => {
    // Nodal analysis by hand: V(a) = 204/31 V, V(b) = 184/31 V, I(R5) = 1/7750 A.
    const result = ok(
      solveDc(
        netlist(
          V('V1', 'in', '0', 10),
          R('R1', 'in', 'a', 1000),
          R('R2', 'a', '0', 2000),
          R('R3', 'in', 'b', 3000),
          R('R4', 'b', '0', 4000),
          R('R5', 'a', 'b', 5000),
        ),
      ),
    );
    expect(relativeError(result.nodeVoltages['a']!, 204 / 31)).toBeLessThan(1e-9);
    expect(relativeError(result.nodeVoltages['b']!, 184 / 31)).toBeLessThan(1e-9);
    expect(relativeError(result.elements['R5']!.current, 1 / 7750)).toBeLessThan(1e-9);
  });

  it('3-loop ladder network matches hand-calculated values within 1e-9', () => {
    // 12 V, three sections of 1 kΩ series / 2 kΩ shunt: 264/43, 144/43, 96/43 V; source current 63/10750 A.
    const result = ok(
      solveDc(
        netlist(
          V('V1', 'in', '0', 12),
          R('Ra', 'in', 'n1', 1000),
          R('Rb', 'n1', '0', 2000),
          R('Rc', 'n1', 'n2', 1000),
          R('Rd', 'n2', '0', 2000),
          R('Re', 'n2', 'n3', 1000),
          R('Rf', 'n3', '0', 2000),
        ),
      ),
    );
    expect(relativeError(result.nodeVoltages['n1']!, 264 / 43)).toBeLessThan(1e-9);
    expect(relativeError(result.nodeVoltages['n2']!, 144 / 43)).toBeLessThan(1e-9);
    expect(relativeError(result.nodeVoltages['n3']!, 96 / 43)).toBeLessThan(1e-9);
    expect(relativeError(-result.elements['V1']!.current, 63 / 10750)).toBeLessThan(1e-9);
  });

  it('current source and voltage source series resistance', () => {
    // 1 mA from ground into 'a' through 1 kΩ to ground: V(a) = 1 V.
    const isrc = ok(solveDc(netlist(I('I1', '0', 'a', 1e-3), R('R1', 'a', '0', 1000))));
    expect(relativeError(isrc.nodeVoltages['a']!, 1)).toBeLessThan(1e-9);
    // 9 V with 1 Ω internal resistance into 8 Ω: terminal voltage 8 V.
    const battery = ok(solveDc(netlist(V('B', 'p', '0', 9, 1), R('L', 'p', '0', 8))));
    expect(relativeError(battery.nodeVoltages['p']!, 8)).toBeLessThan(1e-9);
  });

  it('switch: 1 mΩ when on, 1 GΩ when off', () => {
    const closed = ok(
      solveDc(
        netlist(V('V1', 'in', '0', 5), S('S1', 'in', 'out', true), R('R1', 'out', '0', 1000)),
      ),
    );
    expect(relativeError(closed.nodeVoltages['out']!, 5 * (1000 / 1000.001))).toBeLessThan(1e-9);
    const open = ok(
      solveDc(
        netlist(V('V1', 'in', '0', 5), S('S1', 'in', 'out', false), R('R1', 'out', '0', 1000)),
      ),
    );
    expect(relativeError(open.nodeVoltages['out']!, 5 * (1000 / (1e9 + 1000)))).toBeLessThan(1e-9);
  });

  it('reports a dangling Node (resistor with one end unconnected) as floating, without NaN', () => {
    const result = ok(
      solveDc(
        netlist(V('V1', 'in', '0', 9), R('R1', 'in', '0', 1000), R('R2', 'in', 'dangling', 1000)),
      ),
    );
    expect(result.floatingNodes).toEqual(['dangling']);
    for (const value of Object.values(result.nodeVoltages))
      expect(Number.isFinite(value)).toBe(true);
    expect(result.elements['R2']!.current).toBe(0);
  });

  it('reports Nodes with no path to the reference as floating when the matrix is singular', () => {
    const result = solveDc(
      netlist(
        V('V1', 'in', '0', 9),
        R('R1', 'in', '0', 1000),
        { ...R('R2', 'x', 'y', 1000), component: 'island' },
        I('I1', 'x', 'y', 1e-3),
      ),
    );
    expect(result).toEqual({
      status: 'singular',
      floatingNodes: ['x', 'y'],
      components: ['I1', 'island'],
    });
  });

  it('reports a loop of voltage sources as singular, naming the sources', () => {
    const result = solveDc(
      netlist(V('V1', 'a', '0', 5), V('V2', 'a', '0', 6), R('R1', 'a', '0', 1)),
    );
    expect(result).toMatchObject({ status: 'singular', components: ['V1', 'V2'] });
  });

  it('gives bit-identical results when solving the same netlist twice', () => {
    const elements: ElectricalElement[] = [
      V('V1', 'in', '0', 10),
      R('R1', 'in', 'a', 1000),
      R('R2', 'a', '0', 2200),
      R('R3', 'in', 'b', 3300),
      R('R4', 'b', '0', 4700),
      R('R5', 'a', 'b', 5600),
    ];
    const first = solveDc(netlist(...elements));
    const second = solveDc(netlist(...elements));
    expect(second).toStrictEqual(first);
  });
});

describe('solveDc: performance', () => {
  it('solves a 200-Node resistor mesh in under 4 ms', () => {
    // 10 × 20 grid of Nodes with 1 kΩ between neighbours, driven at one corner.
    const rows = 10;
    const columns = 20;
    const name = (r: number, c: number) => (r === 0 && c === 0 ? '0' : `n${r}_${c}`);
    const elements: ElectricalElement[] = [V('V1', name(rows - 1, columns - 1), '0', 5)];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < columns; c += 1) {
        if (c + 1 < columns) elements.push(R(`h${r}_${c}`, name(r, c), name(r, c + 1), 1000));
        if (r + 1 < rows) elements.push(R(`v${r}_${c}`, name(r, c), name(r + 1, c), 1000));
      }
    }
    const mesh = netlist(...elements);
    const first = ok(solveDc(mesh));
    expect(Object.keys(first.nodeVoltages)).toHaveLength(rows * columns);

    for (let i = 0; i < 5; i += 1) solveDc(mesh); // Warm up the JIT.
    const runs: number[] = [];
    for (let i = 0; i < 15; i += 1) {
      const start = performance.now();
      solveDc(mesh);
      runs.push(performance.now() - start);
    }
    runs.sort((a, b) => a - b);
    // Budget 4 ms; typically well under 1 ms locally (median of 15 runs), leaving headroom for CI.
    expect(runs[Math.floor(runs.length / 2)]!).toBeLessThan(4);
  });
});
