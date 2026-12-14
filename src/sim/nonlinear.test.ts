import { describe, expect, it } from 'vitest';
import { LED_COLOURS, LED_FORWARD_VOLTAGE } from '../model';
import { solveDc, type DcResult } from './dc';
import { LED, netlist, R, V } from './testing/elements';

function ok(result: DcResult) {
  if (result.status !== 'ok') throw new Error(`expected ok, got ${JSON.stringify(result)}`);
  return result;
}

describe('diode and LED Newton-Raphson', () => {
  it('fits each LED colour to its forward voltage at 20 mA', () => {
    for (const colour of LED_COLOURS) {
      const vf = LED_FORWARD_VOLTAGE[colour];
      // Drive exactly 20 mA through the LED from an ideal source via a resistor sized for it.
      const result = ok(
        solveDc(
          netlist(V('V1', 'in', '0', vf + 2), R('R1', 'in', 'a', 100), LED('D1', 'a', '0', colour)),
        ),
      );
      expect(result.elements['D1']!.current).toBeCloseTo(0.02, 6);
      expect(result.nodeVoltages['a']).toBeCloseTo(vf, 6);
    }
  });

  it('converges for a red LED + 330 Ω across 9 V in ≤ 20 iterations from a zero initial guess', () => {
    const result = ok(
      solveDc(netlist(V('V1', 'in', '0', 9), R('R1', 'in', 'a', 330), LED('D1', 'a', '0', 'red'))),
    );
    expect(result.method).toBe('newton');
    expect(result.iterations).toBeLessThanOrEqual(20);
    expect(result.elements['D1']!.current).toBeCloseTo((9 - 1.81) / 330, 4);
  });

  it('converges for an LED across 9 V with no resistor to a very large current, not NaN', () => {
    const result = ok(solveDc(netlist(V('V1', 'in', '0', 9), LED('D1', 'in', '0', 'red'))));
    const current = result.elements['D1']!.current;
    expect(Number.isFinite(current)).toBe(true);
    expect(current).toBeGreaterThan(1); // Amps: limited only by the LED's 2 Ω series resistance.
    for (const value of Object.values(result.nodeVoltages))
      expect(Number.isFinite(value)).toBe(true);
  });

  it('reports "could not solve" with the Component ids for a pathological circuit, within 500 ms', () => {
    // A diode with physically absurd data (1e300 A saturation current) overflows every strategy.
    // (With series resistance it would just act as that resistance, so leave it out.)
    const start = performance.now();
    const result = solveDc({
      ground: '0',
      elements: [
        { ...V('V1', 'in', '0', 9), component: 'bat' },
        { ...R('R1', 'in', 'a', 100), component: 'res' },
        {
          ...LED('D1', 'a', '0'),
          saturationCurrent: 1e300,
          seriesResistance: 0,
          component: 'badDiode',
        },
      ],
    });
    const elapsed = performance.now() - start;
    expect(result).toEqual({ status: 'couldNotSolve', components: ['badDiode'] });
    expect(elapsed).toBeLessThan(500);
  });

  it('gives up within the time budget and never returns NaN', () => {
    let clock = 0;
    const result = solveDc(
      netlist(V('V1', 'in', '0', 9), R('R1', 'in', 'a', 330), LED('D1', 'a', '0')),
      {
        maxIterations: 2,
        timeBudgetMs: 500,
        now: () => (clock += 100),
      },
    );
    expect(result).toEqual({ status: 'couldNotSolve', components: ['D1'] });
  });

  it('falls back to gmin or source stepping when plain Newton runs out of iterations', () => {
    const result = ok(
      solveDc(netlist(V('V1', 'in', '0', 9), R('R1', 'in', 'a', 330), LED('D1', 'a', '0')), {
        maxIterations: 8,
      }),
    );
    expect(['gminStepping', 'sourceStepping']).toContain(result.method);
    expect(result.elements['D1']!.current).toBeCloseTo((9 - 1.81) / 330, 4);
  });

  it('a reverse-biased LED passes only leakage current', () => {
    const result = ok(
      solveDc(netlist(V('V1', 'in', '0', 9), R('R1', 'in', 'k', 330), LED('D1', '0', 'k'))),
    );
    expect(Math.abs(result.elements['D1']!.current)).toBeLessThan(1e-9);
    expect(result.nodeVoltages['k']).toBeCloseTo(9, 6);
  });

  it('gives bit-identical results across repeated solves', () => {
    const build = () =>
      netlist(
        V('V1', 'in', '0', 9, 1),
        R('R1', 'in', 'a', 220),
        LED('D1', 'a', '0', 'red'),
        LED('D2', 'a', '0', 'green'),
      );
    const first = solveDc(build());
    for (let i = 0; i < 5; i += 1) expect(solveDc(build())).toStrictEqual(first);
  });
});
