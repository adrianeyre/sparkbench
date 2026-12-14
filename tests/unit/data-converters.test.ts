import { describe, expect, it } from 'vitest';
import {
  adc0804 as adc0804Def,
  dac0808 as dac0808Def,
  mcp3008 as mcp3008Def,
  mcp4131 as mcp4131Def,
  microcontroller,
  sram23lc1024,
} from '../../src/model';
import type { Component } from '../../src/model/circuit';
import { busDiagnoses } from '../../src/learning/diagnostics/bus-diagnose';
import {
  adc0804Code,
  dac0808Current,
  Mcp3008,
  mcp3008Code,
  mcp3008Pair,
  Mcp4131,
  SRAM,
  Sram23lc1024,
} from '../../src/sim/data-converters';
import { mcp3008Result } from '../../src/sim/data-converter-libraries';
import { R, V } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation, type Sample } from '../../src/sim/transient';

/** #277: the data converters and memory chips, chip by chip and on a board. */

describe('MCP3008 protocol', () => {
  const adc = () => new Mcp3008((single, ch) => (single ? 100 * ch + 1 : 1000 + ch));

  it('answers gpiozero and the MicroPython driver: 01, then SGL+channel, then 00', () => {
    const a = adc();
    const [, hi, lo] = a.transfer([0x01, 0x80 | (5 << 4), 0x00]);
    expect(((hi! & 0x03) << 8) | lo!).toBe(501);
  });

  it("answers Adafruit's library: 1 S D2 D1 D0 then two bytes", () => {
    const a = adc();
    expect(mcp3008Result(a.transfer([0x80 | 0x40 | (3 << 3), 0, 0]))).toBe(301);
  });

  it('waits for a new start bit once CS has gone HIGH', () => {
    const a = adc();
    a.transfer([0x01]);
    a.deselect();
    // Without a start bit, nothing comes back.
    expect(a.transfer([0x00, 0x00])).toEqual([0, 0]);
    // Byte by byte, in one CS-low message.
    a.deselect();
    a.transfer([0x01]);
    const hi = a.transfer([0x80 | (2 << 4)])[0]!;
    const lo = a.transfer([0x00])[0]!;
    expect(((hi & 0x03) << 8) | lo).toBe(201);
  });

  it('differential pairs and the code from a voltage', () => {
    expect(mcp3008Pair(0)).toEqual([0, 1]);
    expect(mcp3008Pair(1)).toEqual([1, 0]);
    expect(mcp3008Pair(6)).toEqual([6, 7]);
    expect(mcp3008Code(2.5, 5)).toBe(512);
    expect(mcp3008Code(5, 5)).toBe(1023);
    expect(mcp3008Code(-1, 5)).toBe(0);
  });
});

describe('MCP4131 commands', () => {
  it('starts mid-scale, writes, increments and decrements', () => {
    const pot = new Mcp4131();
    expect(pot.wiper).toBe(64);
    pot.transfer([0x00, 32]);
    expect(pot.wiper).toBe(32);
    pot.transfer([0x04, 0x04]);
    expect(pot.wiper).toBe(34);
    pot.transfer([0x08]);
    expect(pot.wiper).toBe(33);
    // 129 positions: 128 is the top.
    pot.transfer([0x01, 0xff]);
    expect(pot.wiper).toBe(128);
    // A write split across two transfers, ended early by CS: nothing changes.
    pot.transfer([0x00]);
    pot.deselect();
    pot.transfer([0x08]);
    expect(pot.wiper).toBe(127);
  });

  it('splits the track around the wiper, with the wiper resistance on each side', () => {
    const pot = new Mcp4131();
    pot.transfer([0x00, 32]);
    expect(pot.resistances(10_000)).toEqual({ aw: 7575, wb: 2575 });
  });
});

describe('23LC1024 commands', () => {
  it('writes and reads back in sequential mode', () => {
    const m = new Sram23lc1024();
    m.transfer([SRAM.write, 0x00, 0x01, 0x00, 72, 105]);
    m.deselect();
    expect(m.transfer([SRAM.read, 0x00, 0x01, 0x00, 0, 0]).slice(4)).toEqual([72, 105]);
  });

  it('reads and sets the mode; page mode wraps in its 32 bytes; byte mode takes one', () => {
    const m = new Sram23lc1024();
    expect(m.transfer([SRAM.readMode, 0])[1]).toBe(SRAM.sequentialMode);
    m.deselect();
    m.transfer([SRAM.writeMode, SRAM.pageMode]);
    m.deselect();
    m.transfer([SRAM.write, 0, 0, 31, 1, 2]);
    m.deselect();
    expect(m.memory[31]).toBe(1);
    expect(m.memory[0]).toBe(2);
    m.transfer([SRAM.writeMode, SRAM.byteMode]);
    m.deselect();
    m.transfer([SRAM.write, 0, 0, 40, 7, 8]);
    expect(m.memory[40]).toBe(7);
    expect(m.memory[41]).toBe(0);
  });
});

describe('ADC0804 and DAC0808 arithmetic', () => {
  it('codes a voltage over twice VREF/2', () => {
    expect(adc0804Code(2.5, 5)).toBe(128);
    expect(adc0804Code(5, 5)).toBe(255);
    expect(adc0804Code(1, 2)).toBe(128);
  });
  it('sinks the reference current times the code over 256', () => {
    expect(dac0808Current(1e-3, 255)).toBeCloseTo(0.996e-3, 6);
    expect(dac0808Current(1e-3, 128)).toBeCloseTo(0.5e-3, 9);
  });
});

// ---- On a board ---------------------------------------------------------------------

const uno = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', ...pins },
  program,
});

const SPI = { D13: 'sck', D11: 'mosi', D12: 'miso', D10: 'cs' } as const;

function run(parts: readonly Part[], extra: Parameters<typeof partsNetlist>[1] = [], t = 0.3) {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  sim.advance(t);
  const text = sim
    .takeMessages()
    .messages.map((m) => (m.type === 'serial' ? m.text : ''))
    .join('');
  const lines = text.trim().split(/\r?\n/);
  return { sim, text, last: lines.at(-1) ?? '' };
}

function diagnose(parts: readonly Part[], sim: TransientSimulation) {
  const known = parts.map((p) => ({
    component: { id: p.id, definitionId: p.definition.id, settings: {} } as unknown as Component,
    definition: p.definition,
  }));
  const netOf = (componentId: string, pinId: string) =>
    parts.find((p) => p.id === componentId)!.pins[pinId] ?? `${componentId}:${pinId}`;
  return busDiagnoses(known, netOf, { digital: sim.digitalState() } as unknown as Sample);
}

const MCP3008_C = `#include <Adafruit_MCP3008.h>
Adafruit_MCP3008 adc;
void setup() {
  Serial.begin(9600);
  adc.begin();
}
void loop() {
  Serial.println(adc.readADC(2));
  delay(50);
}
`;

const mcp3008Part = (pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'U1',
  definition: mcp3008Def,
  pins: {
    '3': 'in2',
    '9': '0',
    '14': '0',
    '10': 'cs',
    '11': 'mosi',
    '12': 'miso',
    '13': 'sck',
    '15': '5v',
    '16': '5v',
    ...pins,
  },
});

describe('MCP3008 on an Uno-style board (Adafruit_MCP3008)', () => {
  it('reads the voltage on CH2 over SPI', () => {
    const { last } = run([uno(MCP3008_C, SPI), mcp3008Part()], [V('vin', 'in2', '0', 1.25)]);
    expect(Number(last)).toBeGreaterThanOrEqual(254);
    expect(Number(last)).toBeLessThanOrEqual(257);
  });

  it('DIN and DOUT swapped: the reading is lost (0) and a Diagnosis says why', () => {
    const parts = [uno(MCP3008_C, SPI), mcp3008Part({ '11': 'miso', '12': 'mosi' })];
    const { sim, last } = run(parts, [V('vin', 'in2', '0', 1.25)]);
    expect(last).toBe('0');
    expect(diagnose(parts, sim).map((d) => d.rule)).toContain('spiMosiMisoSwapped');
  });

  it('no common ground: the reading is lost and a Diagnosis says why', () => {
    const parts = [
      uno(MCP3008_C, SPI),
      mcp3008Part({ '9': 'g2', '14': 'g2', '16': 'v2', '15': 'v2' }),
    ];
    const { sim, last } = run(parts, [V('vin', 'in2', 'g2', 1.25), V('sup', 'v2', 'g2', 5)]);
    expect(last).toBe('0');
    expect(diagnose(parts, sim).map((d) => d.rule)).toContain('spiNoCommonGround');
  });
});

describe('MCP4131 on a board: SPI.transfer moves the wiper', () => {
  const POT_C = `#include <SPI.h>
void setup() {
  Serial.begin(9600);
  pinMode(10, OUTPUT);
  digitalWrite(10, HIGH);
  SPI.begin();
  digitalWrite(10, LOW);
  SPI.transfer(0x00);
  SPI.transfer(32);
  digitalWrite(10, HIGH);
}
void loop() {
  delay(20);
  Serial.println(analogRead(A0));
}
`;
  it('a write of 32 puts the wiper a quarter of the way up the track', () => {
    const pot: Part = {
      id: 'U2',
      definition: mcp4131Def,
      pins: {
        '1': 'cs',
        '2': 'sck',
        '3': 'mosi',
        '4': '0',
        '5': '5v',
        '6': 'w',
        '7': '0',
        '8': '5v',
      },
    };
    const { sim, last } = run([uno(POT_C, { ...SPI, A0: 'w' }), pot]);
    // W/B over the whole track: 2575 / 10150 of 5 V.
    expect(sim.values().nodeVoltages.w).toBeCloseTo((5 * 2575) / 10150, 2);
    expect(Number(last)).toBeCloseTo(((1023 * 2575) / 10150) | 0, -1);
  });
});

describe('23LC1024 on a board: write, then read back', () => {
  const SRAM_C = `#include <SPI.h>
void setup() {
  Serial.begin(9600);
  pinMode(10, OUTPUT);
  digitalWrite(10, HIGH);
  SPI.begin();
  digitalWrite(10, LOW);
  SPI.transfer(0x02);
  SPI.transfer(0x00);
  SPI.transfer(0x01);
  SPI.transfer(0x00);
  SPI.transfer(42);
  SPI.transfer(43);
  digitalWrite(10, HIGH);
  digitalWrite(10, LOW);
  SPI.transfer(0x03);
  SPI.transfer(0x00);
  SPI.transfer(0x01);
  SPI.transfer(0x00);
  int a = SPI.transfer(0);
  int b = SPI.transfer(0);
  digitalWrite(10, HIGH);
  Serial.println(a + b);
}
void loop() {}
`;
  const sram = (hold: string): Part => ({
    id: 'U3',
    definition: sram23lc1024,
    pins: { '1': 'cs', '2': 'miso', '4': '0', '5': 'mosi', '6': 'sck', '7': hold, '8': '5v' },
  });
  it('gives back what it was given', () => {
    expect(run([uno(SRAM_C, SPI), sram('5v')]).last).toBe('85');
  });
  it('HOLD left open: the chip pauses, nothing comes back and a Diagnosis says why', () => {
    const parts = [uno(SRAM_C, SPI), sram('open')];
    const { sim, last } = run(parts);
    expect(last).toBe('0');
    expect(diagnose(parts, sim).map((d) => d.rule)).toContain('spiHoldNotHigh');
  });
  it('HOLD tied to VCC: no HOLD Diagnosis', () => {
    const parts = [uno(SRAM_C, SPI), sram('5v')];
    const { sim } = run(parts);
    expect(diagnose(parts, sim).map((d) => d.rule)).not.toContain('spiHoldNotHigh');
  });
});

describe('ADC0804 on a board: the WR, INTR, RD handshake', () => {
  const ADC_C = `void setup() {
  Serial.begin(9600);
  pinMode(10, OUTPUT);
  pinMode(12, OUTPUT);
  digitalWrite(10, HIGH);
  digitalWrite(12, HIGH);
  pinMode(11, INPUT);
}
void loop() {
  digitalWrite(10, LOW);
  digitalWrite(10, HIGH);
  while (digitalRead(11) == HIGH) {}
  digitalWrite(12, LOW);
  int v = 0;
  for (int i = 0; i < 8; i++) {
    v = v + (digitalRead(2 + i) << i);
  }
  digitalWrite(12, HIGH);
  Serial.println(v);
  delay(20);
}
`;
  it('converts VIN(+) against VCC (VREF/2 left open)', () => {
    const adc: Part = {
      id: 'U4',
      definition: adc0804Def,
      pins: {
        '1': '0',
        '2': 'rd',
        '3': 'wr',
        '5': 'intr',
        '6': 'vin',
        '7': '0',
        '8': '0',
        '10': '0',
        '18': 'd0',
        '17': 'd1',
        '16': 'd2',
        '15': 'd3',
        '14': 'd4',
        '13': 'd5',
        '12': 'd6',
        '11': 'd7',
        '20': '5v',
      },
    };
    const pins = {
      D10: 'wr',
      D11: 'intr',
      D12: 'rd',
      D2: 'd0',
      D3: 'd1',
      D4: 'd2',
      D5: 'd3',
      D6: 'd4',
      D7: 'd5',
      D8: 'd6',
      D9: 'd7',
    };
    const { last } = run([uno(ADC_C, pins), adc], [V('vin', 'vin', '0', 2)]);
    expect(Number(last)).toBeGreaterThanOrEqual(101);
    expect(Number(last)).toBeLessThanOrEqual(103);
  });
});

describe('DAC0808: IOUT sinks the reference current times the code', () => {
  it('with A1 high (128) and 1 mA in, 0.5 mA through the load', () => {
    const dac: Part = {
      id: 'U5',
      definition: dac0808Def,
      pins: {
        '2': '0',
        '3': 'vee',
        '4': 'iout',
        '5': '5v',
        '13': '5v',
        '14': 'ref',
        '15': '0',
        ...Object.fromEntries(['6', '7', '8', '9', '10', '11', '12'].map((p) => [p, '0'])),
      },
    };
    const sim = new TransientSimulation(
      partsNetlist(
        [dac],
        [
          V('supply', '5v', '0', 5),
          V('neg', '0', 'vee', 9),
          R('rref', '5v', 'ref', 5000),
          R('load', 'iout', '0', 1000),
        ],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.02);
    // 1 mA × 128/256 through 1 kΩ, pulled below ground.
    expect(sim.values().nodeVoltages.iout).toBeCloseTo(-0.5, 2);
  });
  it('VREF(−) through its own resistor to ground takes no reference current', () => {
    const dac: Part = {
      id: 'U5',
      definition: dac0808Def,
      pins: {
        '2': '0',
        '3': 'vee',
        '4': 'iout',
        '5': '5v',
        '13': '5v',
        '14': 'ref',
        '15': 'refm',
        ...Object.fromEntries(['6', '7', '8', '9', '10', '11', '12'].map((p) => [p, '0'])),
      },
    };
    const sim = new TransientSimulation(
      partsNetlist(
        [dac],
        [
          V('supply', '5v', '0', 5),
          V('neg', '0', 'vee', 9),
          R('rref', '5v', 'ref', 5000),
          R('rrefm', 'refm', '0', 5000),
          R('load', 'iout', '0', 1000),
        ],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.02);
    expect(sim.values().nodeVoltages.iout).toBeCloseTo(-0.5, 2);
  });
});
