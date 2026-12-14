import { describe, expect, it } from 'vitest';
import { microcontroller, microsdModule, type ComponentDefinition } from '../../model';
import type { Component } from '../../model/circuit';
import type { Sample } from '../../sim/transient';
import { busDiagnoses } from './bus-diagnose';
import { sdCardDiagnoses } from './sd-card-diagnose';

/** microSD card module wiring Diagnoses (#248, ADR-0063, ADR-0107). */

interface Part {
  readonly id: string;
  readonly definition: ComponentDefinition;
  readonly pins: Readonly<Record<string, string>>;
}

function known(parts: readonly Part[]) {
  return {
    known: parts.map((p) => ({
      component: { id: p.id, definitionId: p.definition.id, settings: {} } as unknown as Component,
      definition: p.definition,
    })),
    netOf: (componentId: string, pinId: string) =>
      parts.find((p) => p.id === componentId)!.pins[pinId] ?? `${componentId}:${pinId}`,
  };
}

const nano: Part = {
  id: 'M',
  definition: microcontroller,
  pins: { GND: '0', '5V': '5v', '3V3': '3v3', D13: 'sck', D11: 'mosi', D12: 'miso', D4: 'cs' },
};

const card = (pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'SD1',
  definition: microsdModule,
  pins: { gnd: '0', vcc: '5v', sck: 'sck', mosi: 'mosi', miso: 'miso', cs: 'cs', ...pins },
});

function rules(parts: readonly Part[], sample: Sample | null = null) {
  const k = known(parts);
  return sdCardDiagnoses(k.known, k.netOf, sample);
}

describe('microSD card Diagnoses (#248)', () => {
  it('a module on 5 V with all four SPI lines has none', () => {
    expect(rules([nano, card()])).toEqual([]);
    const k = known([nano, card()]);
    expect(busDiagnoses(k.known, k.netOf, null)).toEqual([]);
  });

  it('VCC on the board’s 3V3 is too little for its regulator', () => {
    const [d] = rules([nano, card({ vcc: '3v3' })]);
    expect(d).toMatchObject({
      rule: 'sdLowSupply',
      components: ['SD1', 'M'],
      data: { volts: '4.5' },
    });
  });

  it('a Run that reported a low supply is named too, however it was fed', () => {
    const sample = { digital: { SD1: { sdLowSupply: true } } } as unknown as Sample;
    expect(rules([nano, card({ vcc: 'bench' })], sample).map((d) => d.rule)).toEqual([
      'sdLowSupply',
    ]);
  });

  it('MOSI on the board but MISO not wired back', () => {
    const [d] = rules([nano, card({ miso: 'nowhere' })]);
    expect(d).toMatchObject({ rule: 'sdNoMiso', components: ['SD1', 'M'], data: { pin: 'D12' } });
  });

  it('swapped MOSI and MISO is the SPI rule’s, not this one', () => {
    const parts = [nano, card({ mosi: 'miso', miso: 'mosi' })];
    expect(rules(parts)).toEqual([]);
    const parts2 = [nano, card({ miso: 'mosi', mosi: 'mosi' })];
    expect(rules(parts2)).toEqual([]);
  });

  it('the SPI rules cover the card module too', () => {
    const k = known([nano, card({ cs: 'floating' })]);
    expect(busDiagnoses(k.known, k.netOf, null).map((d) => d.rule)).toContain('spiCsNotDriven');
    const s = known([nano, card({ mosi: 'miso', miso: 'mosi' })]);
    expect(busDiagnoses(s.known, s.netOf, null).map((d) => d.rule)).toContain('spiMosiMisoSwapped');
  });
});
