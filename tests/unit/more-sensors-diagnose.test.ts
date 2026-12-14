import { describe, expect, it } from 'vitest';
import {
  esp32Board,
  fingerprintSensor,
  microcontroller,
  ov7670Camera,
  type ComponentDefinition,
} from '../../src/model';
import type { Component } from '../../src/model/circuit';
import { moreSensorDiagnoses } from '../../src/learning/diagnostics/more-sensors-diagnose';
import type { Sample } from '../../src/sim/transient';

/** The fingerprint reader and OV7670 Diagnoses (#283, ADR-0063), from the board's report. */

const known = (parts: readonly (readonly [string, ComponentDefinition])[]) =>
  parts.map(([id, definition]) => ({
    component: { id, definitionId: definition.id, settings: {} } as unknown as Component,
    definition,
  }));
const sample = (board: string, report: Record<string, boolean>) =>
  ({ time: 1, nodeVoltages: {}, digital: { [board]: report } }) as unknown as Sample;

describe('#283 Diagnoses', () => {
  it('a reader that never answered points at its TX, RX and power, and the board', () => {
    const k = known([
      ['M', microcontroller],
      ['F', fingerprintSensor],
    ]);
    const [d] = moreSensorDiagnoses(k, sample('M', { fingerprintNoReply: true }));
    expect(d?.rule).toBe('fingerprintNoReply');
    expect(d?.components).toEqual(['F', 'M']);
    expect(d?.pins.map((p) => (p.type === 'pin' ? p.pinId : ''))).toEqual([
      'tx',
      'rx',
      'vin',
      'gnd',
    ]);
  });

  it('a camera not found shows SIOC and SIOD; one on the wrong Pins shows its data Pins', () => {
    const k = known([
      ['B', esp32Board],
      ['C', ov7670Camera],
    ]);
    const rules = (report: Record<string, boolean>) =>
      moreSensorDiagnoses(k, sample('B', report)).map((d) => d.rule);
    expect(rules({ ov7670NotFound: true })).toEqual(['ov7670NotFound']);
    expect(rules({ ov7670Pins: true })).toEqual(['ov7670Pins']);
    const [d] = moreSensorDiagnoses(k, sample('B', { ov7670NotFound: true }));
    expect(d?.pins.map((p) => (p.type === 'pin' ? p.pinId : ''))).toContain('siod');
  });

  it('says nothing with no Run, a clean report, or no such part', () => {
    const k = known([['M', microcontroller]]);
    expect(moreSensorDiagnoses(k, null)).toEqual([]);
    expect(moreSensorDiagnoses(k, sample('M', { fingerprintNoReply: true }))).toEqual([]);
    expect(
      moreSensorDiagnoses(
        known([
          ['M', microcontroller],
          ['F', fingerprintSensor],
        ]),
        sample('M', {}),
      ),
    ).toEqual([]);
  });
});
