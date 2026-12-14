import { describe, expect, it } from 'vitest';

import { buildElectricalNetlist, builtInDefinitions as definitions } from '../model';
import { evaluateCheck, type Check } from '../model/checks';
import { ledCircuit } from '../model/testing/builders';
import { SimulationRunner } from './worker/runner';
import type { Sample } from './transient';
import type { WorkerToPage } from './worker/protocol';

/** Runs the Circuit in the worker's runner (with a fake clock) and collects the samples. */
function runInWorker(resistance: number, seconds = 0.05): Sample[] {
  const samples: Sample[] = [];
  let clock = 0;
  const queue: (() => void)[] = [];
  const runner = new SimulationRunner({
    post: (message: WorkerToPage) => {
      if (message.type === 'snapshot') samples.push(...message.samples);
    },
    now: () => clock,
    schedule: (callback) => queue.push(callback),
    wait: () => {},
  });
  const circuit = ledCircuit(resistance);
  runner.handle({ type: 'load', netlist: buildElectricalNetlist(circuit, definitions) });
  runner.handle({ type: 'start' });
  while (queue.length > 0 && (samples.at(-1)?.time ?? 0) < seconds) {
    clock += 16;
    queue.shift()!();
  }
  return samples;
}

const ledCurrent: Check = {
  type: 'measure',
  quantity: 'current',
  part: { kind: 'led' },
  band: { min: 0.005, max: 0.02 },
  reason: 'led-current',
};

describe('measurement predicates against a real Run (#47)', () => {
  it('"LED current 5–20 mA" passes for 9 V + 470 Ω + red LED', () => {
    const samples = runInWorker(470);
    expect(samples.length).toBeGreaterThan(10);
    expect(evaluateCheck(ledCurrent, { circuit: ledCircuit(470), definitions, samples })).toEqual({
      pass: true,
    });
  });

  it('fails for 9 V + 10 kΩ', () => {
    const samples = runInWorker(10_000);
    const result = evaluateCheck(ledCurrent, { circuit: ledCircuit(10_000), definitions, samples });
    expect(result).toMatchObject({ pass: false, reason: 'led-current', predicate: 'measure' });
  });
});
