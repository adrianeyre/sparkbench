import { describe, expect, it } from 'vitest';
import { esp32Board, type ComponentDefinition } from '../../model';
import type { Component } from '../../model/circuit';
import type { Sample } from '../../sim/transient';
import { DIAGNOSIS_RULES } from './diagnose';
import { fieldBusDiagnoses, type FieldBusDiagnosisRule } from './field-bus-diagnose';

/** RS-485, CAN and I2S Diagnoses from the last Run's reports (#270). */

/** A stand-in bus part with the Pins the Diagnoses point at. */
const busPart = {
  id: 'test-bus-part',
  pins: ['vcc', 'gnd', 'de', 'a', 'b', 'canh', 'canl'].map((id) => ({ id })),
  electrical: [],
} as unknown as ComponentDefinition;

const part = (id: string, definition: ComponentDefinition = busPart) => ({
  component: { id, definitionId: definition.id, settings: {} } as unknown as Component,
  definition,
});

const sample = (digital: Record<string, Record<string, boolean | number>>) =>
  ({ time: 1, digital }) as unknown as Sample;

const rules = (d: readonly { rule: FieldBusDiagnosisRule }[]) => d.map((x) => x.rule);

describe('RS-485, CAN and I2S Diagnoses (#270)', () => {
  it('none before a Run, or when nothing went wrong', () => {
    expect(fieldBusDiagnoses([part('t1')], null)).toEqual([]);
    expect(fieldBusDiagnoses([part('t1')], sample({ t1: { powered: true } }))).toEqual([]);
  });

  it('swapped A and B: one Diagnosis naming both transceivers and their A and B Pins', () => {
    const d = fieldBusDiagnoses(
      [part('t1'), part('t2')],
      sample({ t1: { rs485Swapped: true }, t2: { rs485Swapped: true } }),
    );
    expect(d).toHaveLength(1);
    expect(d[0]).toMatchObject({ rule: 'rs485Swapped', components: ['t1', 't2'] });
    expect(d[0]!.pins.map((p) => (p.type === 'pin' ? `${p.componentId}.${p.pinId}` : ''))).toEqual([
      't1.a',
      't1.b',
      't2.a',
      't2.b',
    ]);
  });

  it('a missing RS-485 terminator, a driver left off and two drivers at once', () => {
    const d = fieldBusDiagnoses(
      [part('t1'), part('t2')],
      sample({
        t1: { rs485NoTermination: true, rs485DriverOff: true },
        t2: { rs485Collision: true },
      }),
    );
    expect(rules(d)).toEqual(['rs485DriverOff', 'rs485Collision', 'rs485NoTermination']);
  });

  it('a lone CAN node gets no ACK', () => {
    expect(rules(fieldBusDiagnoses([part('c1')], sample({ c1: { canNoAck: true } })))).toEqual([
      'canNoAck',
    ]);
  });

  it('a missing 120 Ω terminator is the cause, not the missing ACK that follows', () => {
    const d = fieldBusDiagnoses(
      [part('c1'), part('c2')],
      sample({ c1: { canNoTermination: true, canNoAck: true }, c2: { canNoTermination: true } }),
    );
    expect(rules(d)).toEqual(['canNoTermination']);
    expect(d[0]!.components).toEqual(['c1', 'c2']);
  });

  it('swapped CANH and CANL, and a bit-rate mismatch', () => {
    const d = fieldBusDiagnoses(
      [part('c1'), part('c2')],
      sample({ c1: { canSwapped: true }, c2: { canBitrateMismatch: true } }),
    );
    expect(rules(d)).toEqual(['canSwapped', 'canBitrateMismatch']);
  });

  it("I2S problems come from the board's report", () => {
    const d = fieldBusDiagnoses(
      [part('mcu', esp32Board)],
      sample({ mcu: { i2sClocksSwapped: true, i2sDirection: true, i2sChannel: true } }),
    );
    expect(rules(d)).toEqual(['i2sClocksSwapped', 'i2sDirection', 'i2sChannel']);
    expect(d[0]!.components).toEqual(['mcu']);
  });

  it('every rule has its place in the Diagnoses order', () => {
    const all: FieldBusDiagnosisRule[] = [
      'rs485DriverOff',
      'rs485Collision',
      'rs485Swapped',
      'rs485NoTermination',
      'canNoAck',
      'canNoTermination',
      'canSwapped',
      'canBitrateMismatch',
      'i2sClocksSwapped',
      'i2sDirection',
      'i2sChannel',
    ];
    for (const r of all) expect(DIAGNOSIS_RULES).toContain(r);
  });
});
