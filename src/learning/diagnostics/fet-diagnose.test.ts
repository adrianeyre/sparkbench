import { describe, expect, it } from 'vitest';
import {
  builtInDefinitions,
  microcontroller,
  pushButton,
  resistor,
  type ComponentDefinition,
} from '../../model';
import type { Component } from '../../model/circuit';
import { fetDiagnoses } from './fet-diagnose';

/** #271: a MOSFET whose gate floats gives a Diagnosis. */

interface Part {
  readonly id: string;
  readonly definition: ComponentDefinition;
  readonly pins: Readonly<Record<string, string>>;
}

const fet = (id = 'irlz44n-mosfet', gate = 'g'): Part => ({
  id: 'Q',
  definition: builtInDefinitions.requireComponent(id),
  pins: { gate, drain: 'd', source: '0' },
});

function diagnose(parts: readonly Part[]) {
  const known = parts.map((p) => ({
    component: { id: p.id, definitionId: p.definition.id, settings: {} } as unknown as Component,
    definition: p.definition,
  }));
  const netOf = (componentId: string, pinId: string) =>
    parts.find((p) => p.id === componentId)!.pins[pinId] ?? `${componentId}:${pinId}`;
  return fetDiagnoses(known, netOf, () => []).map((d) => [d.rule, ...d.components]);
}

describe('fetDiagnoses (#271)', () => {
  it('[unit] a gate wired to nothing floats', () => {
    expect(diagnose([fet()])).toEqual([['gateFloating', 'Q']]);
  });

  it('[unit] a push button to + alone leaves the gate floating whenever it is let go', () => {
    const button: Part = { id: 'B', definition: pushButton, pins: { '1': '+', '2': 'g' } };
    expect(diagnose([fet(), button])).toEqual([['gateFloating', 'Q']]);
  });

  it('[unit] a pull-down resistor or a board Pin holds the gate', () => {
    const pull: Part = { id: 'R', definition: resistor, pins: { '1': 'g', '2': '0' } };
    const button: Part = { id: 'B', definition: pushButton, pins: { '1': '+', '2': 'g' } };
    expect(diagnose([fet(), button, pull])).toEqual([]);
    const board: Part = { id: 'M', definition: microcontroller, pins: { D9: 'g', GND: '0' } };
    expect(diagnose([fet('2n7000-mosfet'), board])).toEqual([]);
  });

  it('[unit] every discrete MOSFET is checked; a JFET is not (its gate is a junction)', () => {
    for (const id of [
      '2n7000-mosfet',
      'bs170-mosfet',
      'irf540n-mosfet',
      'irf9540-mosfet',
      'ao3400-breakout',
    ])
      expect(diagnose([fet(id)])).toEqual([['gateFloating', 'Q']]);
    expect(diagnose([fet('j201-jfet')])).toEqual([]);
  });
});
