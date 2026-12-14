import { describe, expect, it } from 'vitest';
import { proMiniBoard, usbSerialAdapter, type ComponentDefinition } from '../../model';
import type { Component } from '../../model/circuit';
import { busDiagnoses } from './bus-diagnose';
import { usbSerialDiagnoses } from './usb-serial-diagnose';

/** The USB-serial adapter's wiring Diagnoses (#279, ADR-0063). */

interface Part {
  readonly id: string;
  readonly definition: ComponentDefinition;
  readonly pins: Readonly<Record<string, string>>;
  readonly settings?: Readonly<Record<string, string>>;
  readonly program?: string;
}

function known(parts: readonly Part[]) {
  return {
    known: parts.map((p) => ({
      component: {
        id: p.id,
        definitionId: p.definition.id,
        settings: p.settings ?? {},
        ...(p.program && { program: p.program }),
      } as unknown as Component,
      definition: p.definition,
    })),
    netOf: (componentId: string, pinId: string) =>
      parts.find((p) => p.id === componentId)!.pins[pinId] ?? `${componentId}:${pinId}`,
  };
}

const rules = (parts: readonly Part[]) => {
  const k = known(parts);
  return [...busDiagnoses(k.known, k.netOf, null), ...usbSerialDiagnoses(k.known, k.netOf)].map(
    (d) => d.rule,
  );
};

const HELLO = 'void setup() { Serial.begin(9600); Serial.println("hi"); }\nvoid loop() {}\n';
const mini = (pins: Readonly<Record<string, string>>): Part => ({
  id: 'M',
  definition: proMiniBoard,
  pins: { GND: '0', ...pins },
  program: HELLO,
});
const adapter = (
  pins: Readonly<Record<string, string>>,
  settings: Readonly<Record<string, string>> = {},
): Part => ({ id: 'U', definition: usbSerialAdapter, pins, settings });

describe('USB-serial Diagnoses (#279)', () => {
  it('a Pro Mini wired across to an adapter has none', () => {
    expect(
      rules([mini({ TXO: 'a', RXI: 'b' }), adapter({ rxd: 'a', txd: 'b', gnd: '0' })]),
    ).toEqual([]);
  });

  it('a Pro Mini printing to Serial with no adapter needs one', () => {
    expect(rules([mini({})])).toEqual(['noUsbNeedsAdapter']);
  });

  it('TX to TX is found, as between two boards', () => {
    expect(
      rules([mini({ TXO: 'a', RXI: 'b' }), adapter({ txd: 'a', rxd: 'b', gnd: '0' })]),
    ).toContain('uartTxToTx');
  });

  it('no common ground is found', () => {
    expect(
      rules([mini({ TXO: 'a', RXI: 'b' }), adapter({ rxd: 'a', txd: 'b', gnd: 'g2' })]),
    ).toContain('uartNoCommonGround');
  });

  it("a 3.3 V adapter on a 5 V board: the board's 5 V TX into the adapter is found", () => {
    const parts = [
      mini({ TXO: 'a', RXI: 'b' }),
      adapter({ rxd: 'a', txd: 'b', gnd: '0' }, { voltage: '3.3' }),
    ];
    expect(rules(parts)).toEqual(['uartVoltage']);
  });
});
