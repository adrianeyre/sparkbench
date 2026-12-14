import { describe, expect, it } from 'vitest';
import {
  definitions,
  irReceiver,
  irRemote,
  microcontroller,
  resistor as resistorDef,
  type ElectricalElement,
} from '../../src/model';
import type { Component } from '../../src/model/circuit';
import { irDiagnoses } from '../../src/learning/diagnostics/ir-diagnose';
import { V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation, type Sample } from '../../src/sim/transient';

/** IR Diagnoses (#234, ADR-0063): why an IR message is lost. */

const infraredLed = definitions.component('infrared-led')!;
const remote = (): Part => ({ id: 'remote', definition: irRemote, pins: {} });
const receiver = (id = 'rx', settings: Record<string, boolean> = {}): Part => ({
  id,
  definition: irReceiver,
  pins: { out: `${id}_out`, gnd: '0', vcc: '5v' },
  settings,
});
const supply = (): ElectricalElement => V('V_5v', '5v', '0', 5);
const nano = (id: string, program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id,
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', ...pins },
  program,
});
const RECEIVE_C = `#include <IRremote.hpp>
void setup() { IrReceiver.begin(2); }
void loop() {}
`;
const SEND_C = `#include <IRremote.hpp>
void setup() { IrSender.begin(3); }
void loop() {}
`;
/** What `irDiagnoses` needs, from test Parts: each Component and its Pins' Nets. */
function diagnoseParts(parts: readonly Part[], sample: Sample | null = null) {
  const known = parts.map((p) => ({
    component: {
      id: p.id,
      definitionId: p.definition.id,
      settings: p.settings ?? {},
    } as unknown as Component,
    definition: p.definition,
  }));
  const netOf = (componentId: string, pinId: string) => {
    const part = parts.find((p) => p.id === componentId)!;
    return part.pins[pinId] ?? `${componentId}:${pinId}`;
  };
  return irDiagnoses(known, netOf, sample);
}

/** The boards' reports after a short Run. */
function lastSample(parts: readonly Part[], extra: ElectricalElement[], seconds: number): Sample {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  sim.advance(seconds);
  return { digital: sim.digitalState() } as unknown as Sample;
}

describe('IR Diagnoses (#234)', () => {
  it('a covered receiver, and one with no common ground with its board', () => {
    const parts = [
      remote(),
      receiver('rx', { covered: true }),
      { ...receiver('rx2'), pins: { out: 'rx2_out', gnd: 'other', vcc: '5v' } },
      nano('mcu', RECEIVE_C, { D2: 'rx2_out' }),
    ];
    expect(diagnoseParts(parts).map((d) => d.rule)).toEqual(['irCovered', 'irNoCommonGround']);
  });

  it('a Program receiving on another Pin than the receiver is wired to', () => {
    const parts = [remote(), receiver('rx'), nano('mcu', RECEIVE_C, { D3: 'rx_out' })];
    const sample = lastSample(parts, [supply()], 0.02);
    const [d] = diagnoseParts(parts, sample);
    expect(d).toMatchObject({
      rule: 'irWrongPin',
      components: ['rx', 'mcu'],
      data: { program: '2', wired: '3' },
    });
  });

  it('sending with no infrared LED, or with it backwards', () => {
    const none = [nano('tx', SEND_C, { D3: 'tx3' })];
    expect(diagnoseParts(none, lastSample(none, [supply()], 0.02))).toEqual([
      expect.objectContaining({ rule: 'irNoLed', data: { pin: '3' } }),
    ]);
    const backwards = [
      nano('tx', SEND_C, { D3: 'tx3' }),
      { id: 'led', definition: infraredLed, pins: { anode: '0', cathode: 'led_k' } },
      { id: 'r1', definition: resistorDef, pins: { '1': 'tx3', '2': 'led_k' } },
    ];
    const sample = lastSample(backwards, [supply()], 0.02);
    expect(diagnoseParts(backwards, sample).map((d) => d.rule)).toEqual(['irLedReversed']);
    const right = [
      nano('tx', SEND_C, { D3: 'tx3' }),
      { id: 'led', definition: infraredLed, pins: { anode: 'led_a', cathode: '0' } },
      { id: 'r1', definition: resistorDef, pins: { '1': 'tx3', '2': 'led_a' } },
    ];
    expect(diagnoseParts(right, lastSample(right, [supply()], 0.02))).toEqual([]);
  });
});
