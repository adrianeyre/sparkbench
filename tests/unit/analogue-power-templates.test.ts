import { describe, expect, it } from 'vitest';
import { layoutTemplate } from '../../scripts/templates/layout';
import { ANALOGUE_POWER } from '../../scripts/templates/specs/analogue-power';
import { runCircuit } from '../../src/sim/testing/run-circuit';

/**
 * The analogue and power Templates (#276, #246) do what their Run text says,
 * with no Fault.
 */

const runTemplate = (id: string, seconds: number) => {
  const spec = ANALOGUE_POWER.find((s) => s.id === id);
  if (!spec) throw new Error(`no Template ${id}`);
  const run = runCircuit(layoutTemplate(spec));
  const last = run.until(seconds).at(-1)!;
  const current = (element: string) => Math.abs(last.elements[element]?.current ?? 0);
  return { run, last, current, digital: last.digital ?? {}, faults: run.faults() };
};

describe('analogue and power Templates (#276, #246)', () => {
  it('[unit] every Template lays out and runs without a Fault', () => {
    for (const spec of ANALOGUE_POWER)
      expect(runTemplate(spec.id, 0.05).faults, spec.id).toEqual([]);
  });

  it('[unit] the LM317, LM337 and negative regulators light their LEDs', () => {
    expect(runTemplate('lm317-adjustable-supply', 0.05).current('led/d')).toBeGreaterThan(2e-3);
    expect(runTemplate('lm337-negative-supply', 0.05).current('led/d')).toBeGreaterThan(2e-3);
    const negative = runTemplate('negative-regulators', 0.05);
    expect(negative.current('led5/d')).toBeGreaterThan(5e-3);
    expect(negative.current('led12/d')).toBeGreaterThan(5e-3);
  });

  it('[unit] the TP4056 charges the cell', () => {
    const { digital } = runTemplate('tp4056-charge-a-cell', 0.5);
    expect(digital.charger?.charging).toBe(true);
    expect(Number(digital.charger?.current)).toBeGreaterThan(0.9);
  });

  it('[unit] the boost and buck modules run their loads', () => {
    expect(runTemplate('mt3608-boost', 0.3).current('led1/d')).toBeGreaterThan(5e-3);
    expect(runTemplate('lm2596-buck', 0.3).current('led/d')).toBeGreaterThan(5e-3);
  });

  it('[unit] the MB102 lights both LEDs', () => {
    const { current } = runTemplate('mb102-two-rails', 0.05);
    expect(current('led1/d')).toBeGreaterThan(5e-3);
    expect(current('led2/d')).toBeGreaterThan(5e-3);
  });

  it('[unit] the amplifiers play 440 Hz through their speakers', () => {
    expect(Number(runTemplate('pam8403-stereo', 0.2).digital.speaker?.tone)).toBeCloseTo(440, 0);
    expect(Number(runTemplate('tda2030-amplifier', 0.8).digital.speaker?.tone)).toBeCloseTo(440, 0);
  });

  it('[unit] the LM3914 lights a bar for the potentiometer’s half-way voltage', () => {
    const { digital } = runTemplate('lm3914-battery-gauge', 0.05);
    expect(Number(digital.driver?.level)).toBeGreaterThanOrEqual(4);
    expect(Number(digital.driver?.level)).toBeLessThanOrEqual(6);
  });

  it('[unit] the NE567 locks onto 1 kHz and lights its LED', () => {
    const { current } = runTemplate('ne567-tone-detector', 0.15);
    expect(current('led/d')).toBeGreaterThan(2e-3);
  });

  it('[unit] the CD4046 and XR2206 oscillate', () => {
    expect(Number(runTemplate('cd4046-vco', 0.05).digital.pll?.frequency)).toBeGreaterThan(100);
    expect(
      Number(runTemplate('xr2206-function-generator', 0.05).digital.gen?.frequency),
    ).toBeCloseTo(1000, -2);
  });
});
