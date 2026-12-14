import { describe, expect, it } from 'vitest';
import {
  bcdThumbwheel,
  emergencyStop,
  keypad1x4,
  keypad4x4,
  microcontroller,
  rotaryEncoder,
  rotarySelectorSwitch,
  touchKeypad,
  type ComponentDefinition,
} from '../../model';
import type { Component } from '../../model/circuit';
import { busDiagnoses } from './bus-diagnose';
import { inputDiagnoses } from './input-diagnose';

/** Keypad, rotary-encoder and touch-keypad wiring Diagnoses (#242, ADR-0063). */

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

const diagnose = (parts: readonly Part[]) => {
  const k = known(parts);
  return inputDiagnoses(k.known, k.netOf);
};

const board = (pins: Readonly<Record<string, string>>): Part => ({
  id: 'M',
  definition: microcontroller,
  pins: { GND: '0', ...pins },
});

const MATRIX = {
  r1: 'r1',
  r2: 'r2',
  r3: 'r3',
  r4: 'r4',
  c1: 'c1',
  c2: 'c2',
  c3: 'c3',
  c4: 'c4',
};
const MATRIX_PINS = {
  D9: 'r1',
  D8: 'r2',
  D7: 'r3',
  D6: 'r4',
  D5: 'c1',
  D4: 'c2',
  D3: 'c3',
  D2: 'c4',
};

describe('keypad Diagnoses (#242)', () => {
  it('a 4×4 keypad with all eight lines on Pins has none', () => {
    expect(
      diagnose([board(MATRIX_PINS), { id: 'K', definition: keypad4x4, pins: MATRIX }]),
    ).toEqual([]);
  });

  it('a column line left off the board names that line', () => {
    const { D2: _, ...pins } = MATRIX_PINS;
    const found = diagnose([board(pins), { id: 'K', definition: keypad4x4, pins: MATRIX }]);
    expect(found.map((d) => d.rule)).toEqual(['keypadLineUnwired']);
    expect(found[0]!.components).toEqual(['K', 'M']);
    expect(found[0]!.pins).toEqual([{ type: 'pin', componentId: 'K', pinId: 'c4' }]);
  });

  it('a row line on 5V instead of a Pin is found too', () => {
    const found = diagnose([
      board({ ...MATRIX_PINS, D9: 'x', '5V': 'r1' }),
      { id: 'K', definition: keypad4x4, pins: MATRIX },
    ]);
    expect(found.map((d) => d.pins.map((p) => p.pinId))).toEqual([['r1']]);
  });

  it('a keypad not wired to any board Pin yet is left alone', () => {
    expect(diagnose([board({}), { id: 'K', definition: keypad4x4, pins: MATRIX }])).toEqual([]);
  });

  it("the 1×4 keypad's common line may go to GND, but every key line needs a Pin", () => {
    const keys = { com: '0', k1: 'k1', k2: 'k2', k3: 'k3', k4: 'k4' };
    expect(
      diagnose([
        board({ D2: 'k1', D3: 'k2', D4: 'k3', D5: 'k4' }),
        { id: 'K', definition: keypad1x4, pins: keys },
      ]),
    ).toEqual([]);
    const found = diagnose([
      board({ D2: 'k1', D3: 'k2', D4: 'k3' }),
      { id: 'K', definition: keypad1x4, pins: keys },
    ]);
    expect(found.map((d) => d.pins.map((p) => p.pinId))).toEqual([['k4']]);
  });
});

describe('rotary encoder Diagnoses (#242)', () => {
  const encoder = (pins: Readonly<Record<string, string>> = {}): Part => ({
    id: 'E',
    definition: rotaryEncoder,
    pins: { clk: 'clk', dt: 'dt', sw: 'sw', vcc: 'v5', gnd: '0', ...pins },
  });
  const wired = { D2: 'clk', D3: 'dt', D4: 'sw', '5V': 'v5' };

  it('CLK and DT on Pins with a common ground: none', () => {
    expect(diagnose([board(wired), encoder()])).toEqual([]);
  });

  it('DT on 5V instead of a Pin names DT', () => {
    const found = diagnose([board({ ...wired, D3: 'x' }), encoder({ dt: 'v5' })]);
    expect(found.map((d) => d.rule)).toEqual(['encoderNotOnPins']);
    expect(found[0]!.pins.map((p) => p.pinId)).toEqual(['dt']);
  });

  it('only SW on a Pin names both CLK and DT', () => {
    const found = diagnose([board({ D4: 'sw' }), encoder()]);
    expect(found.map((d) => d.rule)).toEqual(['encoderNotOnPins']);
    expect(found[0]!.pins.map((p) => p.pinId)).toEqual(['clk', 'dt']);
  });

  it('no ground wire to the board', () => {
    const found = diagnose([board(wired), encoder({ gnd: 'elsewhere' })]);
    expect(found.map((d) => d.rule)).toEqual(['encoderNoCommonGround']);
    expect(found[0]!.components).toEqual(['E', 'M']);
  });
});

describe('touch keypad (MPR121) Diagnoses (#242)', () => {
  // An I2C device: the bus rules cover it.
  const parts = (gnd: string): Part[] => [
    board({ '3V3': 'v33', A4: 'sda', A5: 'scl' }),
    { id: 'T', definition: touchKeypad, pins: { vcc: 'v33', gnd, sda: 'sda', scl: 'scl' } },
  ];
  const bus = (p: readonly Part[]) => {
    const k = known(p);
    return busDiagnoses(k.known, k.netOf, null).map((d) => d.rule);
  };

  it('with a common ground: none', () => {
    expect(bus(parts('0'))).toEqual([]);
  });

  it('with no ground wire to the board: i2cNoCommonGround', () => {
    expect(bus(parts('elsewhere'))).toEqual(['i2cNoCommonGround']);
  });
});

/** Switch-part Diagnoses (#289): an unwired common, a bypassed emergency stop. */
describe('switch parts', () => {
  const selector = (com: string): Part => ({
    id: 'S1',
    definition: rotarySelectorSwitch,
    pins: { com, p1: 'a', p2: 'b' },
  });

  it('a selector with its common on GND is fine', () => {
    expect(diagnose([selector('0'), board({ D2: 'a', D3: 'b' })])).toEqual([]);
  });

  it('a selector with its common on 5V is fine', () => {
    expect(diagnose([selector('5'), board({ D2: 'a', D3: 'b', '5V': '5' })])).toEqual([]);
  });

  it('a selector with its common loose: switchCommonUnwired on C', () => {
    const found = diagnose([selector('loose'), board({ D2: 'a', D3: 'b' })]);
    expect(found.map((d) => d.rule)).toEqual(['switchCommonUnwired']);
    expect(found[0]!.pins).toEqual([{ type: 'pin', componentId: 'S1', pinId: 'com' }]);
  });

  it('a selector with its common on another I/O Pin: switchCommonUnwired', () => {
    expect(
      diagnose([selector('c'), board({ D2: 'a', D3: 'b', D4: 'c' })]).map((d) => d.rule),
    ).toEqual(['switchCommonUnwired']);
  });

  it('a selector not on the board at all says nothing', () => {
    expect(diagnose([selector('loose'), board({})])).toEqual([]);
  });

  it('a thumbwheel with C loose: switchCommonUnwired', () => {
    const wheel: Part = {
      id: 'T1',
      definition: bcdThumbwheel,
      pins: { c: 'loose', b1: 'a', b2: 'b', b4: 'c', b8: 'd' },
    };
    const found = diagnose([wheel, board({ D2: 'a', D3: 'b', D4: 'c', D5: 'd' })]);
    expect(found.map((d) => d.id)).toEqual(['switchCommonUnwired:T1:M']);
  });

  it('an emergency stop with both terminals on one net: emergencyStopBypassed', () => {
    const stop: Part = { id: 'E1', definition: emergencyStop, pins: { '11': 'x', '12': 'x' } };
    expect(diagnose([stop]).map((d) => d.rule)).toEqual(['emergencyStopBypassed']);
  });

  it('an emergency stop wired in series is fine', () => {
    const stop: Part = { id: 'E1', definition: emergencyStop, pins: { '11': 'x', '12': 'y' } };
    expect(diagnose([stop])).toEqual([]);
  });
});
