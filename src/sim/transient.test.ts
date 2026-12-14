import { describe, expect, it } from 'vitest';
import { C, LED, netlist, R, S, V } from './testing/elements';
import { TransientSimulation } from './transient';

const rcCharge = () =>
  netlist(V('V1', 'in', '0', 9), R('R1', 'in', 'out', 10e3), C('C1', 'out', '0', 100e-6));

describe('transient analysis', () => {
  it('charges a capacitor to 63.2% of the supply at t = τ (within 0.5%)', () => {
    const sim = new TransientSimulation(rcCharge());
    const samples = sim.advance(1);
    const atTau = samples.find((s) => Math.abs(s.time - 1) < 1e-12)!;
    const expected = 9 * (1 - Math.exp(-1)); // 5.689 V, 63.2% of 9 V
    expect(Math.abs(atTau.nodeVoltages['out']! - expected) / expected).toBeLessThan(0.005);
    expect(atTau.nodeVoltages['out']! / 9).toBeCloseTo(0.632, 3);
  });

  it('reports samples at fixed intervals (default 1 ms) from t = 0', () => {
    const sim = new TransientSimulation(rcCharge());
    const samples = sim.advance(0.1);
    expect(samples).toHaveLength(101);
    samples.forEach((s, i) => expect(s.time).toBe(i * 1e-3));
    expect(samples[0]!.nodeVoltages['out']).toBe(0);
  });

  it('uses backward Euler for the first step and after a breakpoint, trapezoidal otherwise', () => {
    const sim = new TransientSimulation(rcCharge(), { recordSteps: true });
    sim.schedule(0.05, { type: 'replaceElements', elements: [R('R1', 'in', 'out', 5e3)] });
    sim.advance(0.1);
    expect(sim.steps[0]!.method).toBe('backwardEuler');
    expect(sim.steps[1]!.method).toBe('trapezoidal');
    const atBreakpoint = sim.steps.findIndex((s) => s.time === 0.05);
    expect(atBreakpoint).toBeGreaterThan(0);
    expect(sim.steps[atBreakpoint + 1]!.method).toBe('backwardEuler');
  });

  it('lands a step exactly on a switch toggled at t = 0.3 s', () => {
    const circuit = netlist(
      V('V1', 'in', '0', 9),
      S('S1', 'in', 'x', true),
      R('R1', 'x', 'out', 10e3),
      C('C1', 'out', '0', 100e-6),
    );
    const sim = new TransientSimulation(circuit, { recordSteps: true });
    sim.schedule(0.3, { type: 'switch', element: 'S1', closed: false });
    const samples = sim.advance(0.6);
    expect(sim.steps.map((s) => s.time)).toContain(0.3);
    // After the switch opens the capacitor holds its charge.
    const at = (t: number) => samples[Math.round(t / 1e-3)]!.nodeVoltages['out']!;
    expect(at(0.3)).toBeCloseTo(9 * (1 - Math.exp(-0.3)), 3);
    expect(at(0.6)).toBeCloseTo(at(0.3), 3);
  });

  it('applies a Setting change at the next step as a breakpoint', () => {
    const sim = new TransientSimulation(rcCharge(), { recordSteps: true });
    sim.advance(0.2);
    const t = sim.time;
    sim.apply({ type: 'replaceElements', elements: [R('R1', 'in', 'out', 1e3)] });
    sim.advance(0.3);
    const next = sim.steps.find((s) => s.time > t)!;
    expect(next.method).toBe('backwardEuler');
  });

  it('gives a bit-identical step sequence and results across two identical runs', () => {
    const run = () => {
      const sim = new TransientSimulation(
        netlist(
          V('V1', 'in', '0', 9),
          R('R1', 'in', 'a', 1e3),
          LED('D1', 'a', 'out'),
          C('C1', 'out', '0', 100e-6),
        ),
        {
          recordSteps: true,
        },
      );
      sim.schedule(0.25, { type: 'replaceElements', elements: [R('R1', 'in', 'a', 470)] });
      const samples = sim.advance(0.5);
      return { steps: sim.steps, samples };
    };
    const first = run();
    const second = run();
    expect(second.steps).toStrictEqual(first.steps);
    expect(second.samples).toStrictEqual(first.samples);
  });

  it('simulates 10 s of the RC circuit in under 100 ms of CPU time', () => {
    new TransientSimulation(rcCharge()).advance(1); // Warm up the JIT.
    // Node's process.cpuUsage (app tsconfig has no Node types).
    const { process } = globalThis as unknown as {
      process: { cpuUsage(previous?: unknown): { user: number; system: number } };
    };
    const start = process.cpuUsage();
    const sim = new TransientSimulation(rcCharge());
    const samples = sim.advance(10);
    const used = process.cpuUsage(start);
    const cpuMs = (used.user + used.system) / 1000;
    expect(samples).toHaveLength(10_001);
    expect(sim.result.status).toBe('ok');
    // Budget 100 ms; typically ~10 ms locally, leaving headroom for CI.
    expect(cpuMs).toBeLessThan(100);
  });

  it('reports a capacitor held at its initial voltage and discharging through a switch', () => {
    const sim = new TransientSimulation(
      netlist(
        C('C1', 'top', '0', 100e-6, 9),
        S('S1', 'top', 'mid', true),
        R('R1', 'mid', '0', 10e3),
      ),
    );
    const samples = sim.advance(1);
    expect(samples[0]!.nodeVoltages['top']).toBe(9);
    expect(samples[1000]!.nodeVoltages['top']).toBeCloseTo(9 * Math.exp(-1), 3);
  });

  it('takes a 12 ns step to a landing with a motor winding and a Node held only by an open switch', () => {
    // A motor's 10 mH winding, and an unwired bump switch's contact (the Robot chassis in an
    // Arena Run). The winding's branch row once held 2L/h, 1.7 × 10⁶ over 12 ns, and the LU
    // judged the open switch's 1 nS pivot singular next to it: a Run then failed with
    // couldNotSolve, and shorter retries only made it worse.
    const sim = new TransientSimulation(
      netlist(
        V('V1', 'supply', '0', 6),
        R('R1', 'supply', 'coil', 2.2),
        { id: 'L1', kind: 'inductor', nodes: ['coil', '0'], inductance: 0.01 },
        S('S1', '0', 'contact', false),
      ),
    );
    sim.landOn(1e-3);
    sim.advance(1e-3);
    const landing = sim.time + 1.2e-8;
    sim.landOn(landing);
    sim.advance(landing);
    expect(sim.result.status).toBe('ok');
    expect(sim.time).toBe(landing);
    sim.advance(2e-3);
    expect(sim.result.status).toBe('ok');
  });
});
