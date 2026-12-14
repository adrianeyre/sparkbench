import { describe, expect, it } from 'vitest';
import { d1MiniBoard, esp01Board, resistor, type ComponentDefinition } from '../../model';
import type { Component } from '../../model/circuit';
import { boardDiagnoses } from './board-diagnose';

/** Board Diagnoses (#279): a bare board that can't run, or can't wake. */

interface Part {
  readonly id: string;
  readonly definition: ComponentDefinition;
  readonly pins: Readonly<Record<string, string>>;
  readonly program?: string;
}

function diagnose(parts: readonly Part[]) {
  const known = parts.map((p) => ({
    component: {
      id: p.id,
      definitionId: p.definition.id,
      settings: {},
      ...(p.program !== undefined && { program: p.program }),
    } as unknown as Component,
    definition: p.definition,
  }));
  const netOf = (componentId: string, pinId: string) =>
    parts.find((p) => p.id === componentId)!.pins[pinId] ?? `${componentId}:${pinId}`;
  return boardDiagnoses(known, netOf).map((d) => d.rule);
}

describe('chipEnableFloating (#279)', () => {
  it('an ESP-01 with CH_PD joined to nothing stays off', () => {
    expect(diagnose([{ id: 'E', definition: esp01Board, pins: {} }])).toEqual([
      'chipEnableFloating',
    ]);
  });

  it('a pull-up on CH_PD clears it', () => {
    expect(
      diagnose([
        { id: 'E', definition: esp01Board, pins: { CH_PD: 'en', VCC: 'v' } },
        { id: 'R', definition: resistor, pins: { '1': 'v', '2': 'en' } },
      ]),
    ).toEqual([]);
  });
});

describe('deepSleepNoWake (#279)', () => {
  const sleepy =
    '#include <ESP8266WiFi.h>\nvoid setup() { ESP.deepSleep(1000000); }\nvoid loop() {}\n';

  it('a D1 mini Program that deep-sleeps with D0 not on RST never wakes', () => {
    expect(diagnose([{ id: 'D', definition: d1MiniBoard, pins: {}, program: sleepy }])).toEqual([
      'deepSleepNoWake',
    ]);
  });

  it('D0 wired to RST clears it', () => {
    expect(
      diagnose([
        { id: 'D', definition: d1MiniBoard, pins: { D0: 'w', RST: 'w' }, program: sleepy },
      ]),
    ).toEqual([]);
  });

  it('a Program that never sleeps needs no wake wire', () => {
    expect(diagnose([{ id: 'D', definition: d1MiniBoard, pins: {} }])).toEqual([]);
  });
});
