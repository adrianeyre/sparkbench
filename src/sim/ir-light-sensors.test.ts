import { describe, expect, it } from 'vitest';
import { irPhototransistor, lineSensorArray, tcrt5000, veml6070 } from '../model';
import { R, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import { Run } from './run';

/**
 * #235: the IR phototransistor, the bare TCRT5000 and the 5-channel line
 * sensor array, each built from the closed primitive set (ADR-0005), against
 * their datasheets' behaviour.
 */

function simulate(parts: readonly Part[], extra: Parameters<typeof partsNetlist>[1]) {
  const run = new Run(partsNetlist(parts, extra));
  run.advance(0.005);
  return run;
}

const volts = (run: Run, node: string) => run.values().nodeVoltages[node] ?? 0;

describe('IR phototransistor (#235)', () => {
  /** A 10 kΩ pull-up from 5 V to the collector, emitter to ground. */
  const circuit = (ir: number) =>
    simulate(
      [{ id: 'Q1', definition: irPhototransistor, pins: { c: 'out', e: '0' }, stimuli: { ir } }],
      [V('Vcc', 'vcc', '0', 5), R('pull', 'vcc', 'out', 10e3)],
    );

  it('collector current follows the IR light: dark reads high, bright pulls low', () => {
    expect(volts(circuit(0.001), 'out')).toBeGreaterThan(4.9);
    // 0.1 mW/cm²: about 0.2 mA, a 2 V drop across 10 kΩ.
    const mid = volts(circuit(0.1), 'out');
    expect(mid).toBeGreaterThan(2.5);
    expect(mid).toBeLessThan(3.5);
    // 1 mW/cm²: the transistor saturates.
    expect(volts(circuit(1), 'out')).toBeLessThan(0.4);
  });

  it('a Stimulus change during a Run moves the output', () => {
    const sim = circuit(0.001);
    expect(volts(sim, 'out')).toBeGreaterThan(4.9);
    sim.setStimulus('Q1', 'ir', 2);
    sim.advance(0.015);
    expect(volts(sim, 'out')).toBeLessThan(0.4);
  });

  it('wired backwards with 12 V across it, the reverse rating gives a damage Fault', () => {
    const sim = simulate(
      [{ id: 'Q1', definition: irPhototransistor, pins: { c: '0', e: 'x' } }],
      [V('Vcc', 'vcc', '0', 12), R('pull', 'vcc', 'x', 1e3)],
    );
    expect(sim.faults.map((f) => [f.kind, f.severity])).toContainEqual(['overVoltage', 'damage']);
  });
});

describe('TCRT5000 reflective sensor (#235)', () => {
  /** LED through 220 Ω from 5 V; detector with a 10 kΩ pull-up. */
  const circuit = (reflectance: number, surfaceDistance = 2.5, ledResistor = 220) =>
    simulate(
      [
        {
          id: 'U1',
          definition: tcrt5000,
          pins: { a: 'led', k: '0', c: 'out', e: '0' },
          stimuli: { reflectance, surfaceDistance },
        },
      ],
      [
        V('Vcc', 'vcc', '0', 5),
        R('rled', 'vcc', 'led', ledResistor),
        R('pull', 'vcc', 'out', 10e3),
      ],
    );

  it('white pulls the output low, black leaves it high', () => {
    expect(volts(circuit(90), 'out')).toBeLessThan(0.5);
    expect(volts(circuit(5), 'out')).toBeGreaterThan(3.5);
  });

  it('the same white surface further away sends back less', () => {
    const near = volts(circuit(40, 2.5), 'out');
    const far = volts(circuit(40, 15), 'out');
    expect(far).toBeGreaterThan(near + 1);
  });

  it('with no LED resistor its LED takes too much current: a Fault', () => {
    const sim = simulate(
      [{ id: 'U1', definition: tcrt5000, pins: { a: 'vcc', k: '0', c: 'out', e: '0' } }],
      [V('Vcc', 'vcc', '0', 5), R('pull', 'vcc', 'out', 10e3)],
    );
    expect(sim.faults.some((f) => f.kind === 'overCurrent')).toBe(true);
  });

  const damage = (run: Run, channel: string, reverse: boolean) =>
    run.faults.some(
      (f) =>
        f.kind === 'overVoltage' &&
        f.severity === 'damage' &&
        f.channel === channel &&
        f.values.reverse === reverse,
    );

  it('more than its 70 V collector–emitter rating across the detector: a damage Fault', () => {
    const sim = simulate(
      [{ id: 'U1', definition: tcrt5000, pins: { a: '0', k: '0', c: 'out', e: '0' } }],
      [V('Vcc', 'vcc', '0', 80), R('pull', 'vcc', 'out', 10e3)],
    );
    expect(damage(sim, 'q', false)).toBe(true);
  });

  it('its LED reversed (12 V from K to A, past its 5 V rating): a damage Fault', () => {
    const sim = simulate(
      [{ id: 'U1', definition: tcrt5000, pins: { a: '0', k: 'vcc', c: '0', e: '0' } }],
      [V('Vcc', 'vcc', '0', 12)],
    );
    expect(damage(sim, 'd', true)).toBe(true);
  });

  it('its detector reversed (12 V on E through the pull-up): a damage Fault', () => {
    const sim = simulate(
      [{ id: 'U1', definition: tcrt5000, pins: { a: '0', k: '0', c: '0', e: 'out' } }],
      [V('Vcc', 'vcc', '0', 12), R('pull', 'vcc', 'out', 10e3)],
    );
    expect(damage(sim, 'q', true)).toBe(true);
  });
});

describe('VEML6070 supply (#235)', () => {
  it('no Fault from 3.3 V or 5 V', () => {
    expect(supplyFaults(veml6070, 'vin', 3.3)).toEqual([]);
    expect(supplyFaults(veml6070, 'vin', 5)).toEqual([]);
  });

  it('9 V on VIN damages it', () => {
    expect(supplyFaults(veml6070, 'vin', 9)).toContainEqual(OVER_VOLTAGE);
  });

  it('its supply reversed damages it', () => {
    expect(supplyFaults(veml6070, 'vin', -5)).toContainEqual(REVERSED);
  });
});

describe('5-channel line sensor array (#235)', () => {
  const circuit = (
    reflectances: readonly number[],
    settings: Record<string, number | string> = {},
    supply = 5,
  ) =>
    simulate(
      [
        {
          id: 'A1',
          definition: lineSensorArray,
          pins: {
            gnd: '0',
            vcc: 'vcc',
            ...Object.fromEntries(
              [1, 2, 3, 4, 5].flatMap((n) => [
                [`d${n}`, `d${n}`],
                [`a${n}`, `a${n}`],
              ]),
            ),
          },
          settings,
          stimuli: Object.fromEntries(reflectances.map((r, i) => [`reflectance${i + 1}`, r])),
        },
      ],
      [V('Vcc', 'vcc', '0', supply)],
    );

  it('each digital output is high over black and low over white, with its analog level', () => {
    const sim = circuit([80, 80, 5, 80, 80]);
    expect(volts(sim, 'd3')).toBeGreaterThan(4.5);
    expect(volts(sim, 'a3')).toBeGreaterThan(4);
    for (const n of [1, 2, 4, 5]) {
      expect(volts(sim, `d${n}`)).toBeLessThan(0.5);
      expect(volts(sim, `a${n}`)).toBeLessThan(1);
    }
  });

  it('the sensitivity pot moves where a grey surface switches', () => {
    // A dark floor (12 %) reads as black at the middle setting …
    expect(volts(circuit([12, 80, 80, 80, 80]), 'd1')).toBeGreaterThan(4.5);
    // … a mid grey (30 %) as white, until the pot is turned up.
    expect(volts(circuit([30, 80, 80, 80, 80]), 'd1')).toBeLessThan(0.5);
    expect(volts(circuit([30, 80, 80, 80, 80], { sensitivity: 100 }), 'd1')).toBeGreaterThan(4.5);
  });

  it('works from 3.3 V, and 9 V is a damage Fault', () => {
    const low = circuit([80, 80, 5, 80, 80], {}, 3.3);
    expect(volts(low, 'd3')).toBeGreaterThan(3);
    expect(volts(low, 'd1')).toBeLessThan(0.4);
    const high = circuit([80, 80, 80, 80, 80], {}, 9);
    expect(high.faults.map((f) => [f.kind, f.severity])).toContainEqual(['overVoltage', 'damage']);
  });

  it('power reversed is a damage Fault', () => {
    const sim = simulate(
      [{ id: 'A1', definition: lineSensorArray, pins: { gnd: 'vcc', vcc: '0' } }],
      [V('Vcc', 'vcc', '0', 5)],
    );
    expect(sim.faults.map((f) => [f.kind, f.severity])).toContainEqual(['overVoltage', 'damage']);
  });
});
