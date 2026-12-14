import { describe, expect, it } from 'vitest';
import {
  hx711Module,
  ina219Module,
  loadCell,
  microcontroller,
  type ComponentDefinition,
} from '../../model';
import type { Component } from '../../model/circuit';
import type { Sample } from '../../sim/transient';
import { busDiagnoses } from './bus-diagnose';

/** HX711, load-cell and I2C sensor Diagnoses (#240, ADR-0063). */

interface Part {
  readonly id: string;
  readonly definition: ComponentDefinition;
  readonly pins: Readonly<Record<string, string>>;
  readonly settings?: Readonly<Record<string, string>>;
}

function diagnose(parts: readonly Part[], report: Record<string, number | boolean> = {}) {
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
  const sample = { digital: { M: report } } as unknown as Sample;
  return busDiagnoses(known, netOf, sample);
}

const board: Part = {
  id: 'M',
  definition: microcontroller,
  pins: { GND: '0', D2: 'sck', D3: 'dt' },
};
const amp = (pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'H',
  definition: hx711Module,
  pins: { gnd: '0', dt: 'dt', sck: 'sck', ep: 'e+', em: 'e-', am: 'a-', ap: 'a+', ...pins },
});
const cell = (pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'L',
  definition: loadCell,
  pins: { ep: 'e+', em: 'e-', am: 'a-', ap: 'a+', ...pins },
});

describe('HX711 and load-cell Diagnoses (#240)', () => {
  it('a correctly wired scale has none', () => {
    expect(diagnose([board, amp(), cell()])).toEqual([]);
  });

  it("DT and SCK swapped (from the board's report) names both Pins", () => {
    const found = diagnose([board, amp(), cell()], { hx711Problem: 2, hx711Dt: 3, hx711Sck: 2 });
    expect(found.map((d) => d.rule)).toEqual(['hx711Swapped']);
    expect(found[0]!.data).toEqual({ dt: '3', sck: '2' });
    expect(found[0]!.pins).toContainEqual({ type: 'pin', componentId: 'M', pinId: 'D3' });
  });

  it('nothing on the pins, or no common ground, each say so', () => {
    expect(diagnose([board], { hx711Problem: 1, hx711Dt: 3, hx711Sck: 2 })[0]?.rule).toBe(
      'hx711NotFound',
    );
    expect(diagnose([board, amp()], { hx711Problem: 3, hx711Dt: 3, hx711Sck: 2 })[0]?.rule).toBe(
      'hx711NoCommonGround',
    );
  });

  it('a load cell with A+ and E+ swapped is miswired; one not wired to the HX711 at all is not judged', () => {
    const swapped = diagnose([board, amp(), cell({ ep: 'a+', ap: 'e+' })]);
    expect(swapped.map((d) => d.rule)).toEqual(['loadCellMiswired']);
    expect(swapped[0]!.pins).toContainEqual({ type: 'pin', componentId: 'L', pinId: 'ap' });
    expect(diagnose([board, amp(), cell({ ep: 'x', em: 'y', am: 'z', ap: 'w' })])).toEqual([]);
  });

  it('an INA219 at another address is in the wrong-address Diagnosis', () => {
    const ina: Part = {
      id: 'I',
      definition: ina219Module,
      pins: { gnd: '0', sda: 'sda', scl: 'scl' },
      settings: { address: '0x41' },
    };
    const uno: Part = { ...board, pins: { GND: '0', A4: 'sda', A5: 'scl' } };
    const found = diagnose([uno, ina], { i2cMissing: 0x40 });
    expect(found.map((d) => d.rule)).toEqual(['i2cWrongAddress']);
    expect(found[0]!.data).toEqual({ address: '0x40', found: '0x41' });
  });
});
