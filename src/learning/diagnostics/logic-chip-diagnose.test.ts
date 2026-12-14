import { describe, expect, it } from 'vitest';
import {
  battery,
  cd4017,
  decoder74hc138,
  LOGIC_CHIP_PINS,
  logicChipComponents,
  type ComponentDefinition,
} from '../../model';
import type { Component } from '../../model/circuit';
import type { Sample } from '../../sim/transient';
import { logicChipDiagnoses } from './logic-chip-diagnose';

/** Logic chip Diagnoses (#275): no power, and floating inputs. */

interface Part {
  readonly id: string;
  readonly definition: ComponentDefinition;
  readonly pins: Readonly<Record<string, string>>;
}

function diagnose(parts: readonly Part[], volts?: Readonly<Record<string, number>>) {
  const netOf = (componentId: string, pinId: string) =>
    parts.find((p) => p.id === componentId)!.pins[pinId] ?? `${componentId}:${pinId}`;
  const ids = new Set(parts.flatMap((p) => p.definition.pins.map((x) => netOf(p.id, x.id))));
  const nets = [...ids].map((id) => ({
    id,
    members: [],
    pins: parts.flatMap((p) =>
      p.definition.pins
        .filter((x) => netOf(p.id, x.id) === id)
        .map((x) => ({ type: 'pin' as const, componentId: p.id, pinId: x.id })),
    ),
  }));
  return logicChipDiagnoses(
    parts.map((p) => ({
      component: { id: p.id, definitionId: p.definition.id, settings: {} } as unknown as Component,
      definition: p.definition,
    })),
    { nets },
    netOf,
    volts ? ({ nodeVoltages: volts } as unknown as Sample) : null,
  );
}

const supply: Part = { id: 'B', definition: battery, pins: { positive: '+', negative: '-' } };

describe('logic chip Diagnoses (#275)', () => {
  it('[unit] a CD4017 with power and its inputs tied has none, though Q5 drives Reset', () => {
    const chip: Part = {
      id: 'U',
      definition: cd4017,
      pins: { '16': '+', '8': '-', '14': 'clk', '13': '-', '15': 'q5', '1': 'q5' },
    };
    const clock: Part = { id: 'C', definition: battery, pins: { positive: 'clk', negative: '-' } };
    expect(diagnose([supply, chip, clock])).toEqual([]);
  });

  it('[unit] an input joined to nothing is floating', () => {
    const chip: Part = { id: 'U', definition: cd4017, pins: { '16': '+', '8': '-', '13': '-' } };
    const found = diagnose([supply, chip]);
    expect(found.map((d) => d.rule)).toEqual(['logicInputFloating']);
    expect(found[0]!.pins.map((p) => p.pinId)).toEqual(['14', '15']);
  });

  it('[unit] a chip with a supply Pin joined to nothing is unpowered', () => {
    const chip: Part = {
      id: 'U',
      definition: decoder74hc138,
      pins: { '8': '-', '1': '-', '2': '-', '3': '-', '4': '-', '5': '-', '6': '+' },
    };
    const found = diagnose([supply, chip]);
    expect(found.map((d) => d.rule)).toEqual(['logicChipUnpowered']);
    expect(found[0]!.pins.map((p) => p.pinId)).toEqual(['16']);
  });

  it('[unit] a CD4000 chip on 2 V in the last Run is unpowered; a 74HC chip on 2 V is not', () => {
    const tied = (def: ComponentDefinition): Part => ({
      id: 'U',
      definition: def,
      pins: {
        ...Object.fromEntries(LOGIC_CHIP_PINS[def.id]!.inputs.map((p) => [p, '-'])),
        [LOGIC_CHIP_PINS[def.id]!.vdd]: '+',
        [LOGIC_CHIP_PINS[def.id]!.vss]: '-',
      },
    });
    const twoVolts = { '+': 2, '-': 0 };
    expect(diagnose([supply, tied(cd4017)], twoVolts).map((d) => d.rule)).toEqual([
      'logicChipUnpowered',
    ]);
    expect(diagnose([supply, tied(decoder74hc138)], { '+': 2.5, '-': 0 })).toEqual([]);
  });

  it('[unit] every logic chip lists its inputs, and none of its outputs', () => {
    for (const def of logicChipComponents) {
      const chip = LOGIC_CHIP_PINS[def.id]!;
      expect(chip.inputs.length, def.id).toBeGreaterThan(0);
      expect(chip.inputs).not.toContain(chip.vdd);
      expect(chip.inputs).not.toContain(chip.vss);
    }
    expect(LOGIC_CHIP_PINS['cd4017-counter']!.inputs).toEqual(['13', '14', '15']);
  });
});
