import { describe, expect, it } from 'vitest';
import {
  bts7960Driver,
  ch340UsbSerial,
  dcMotor,
  drv8833Driver,
  ft232UsbSerial,
  l9110sDriver,
  max232,
  microcontroller,
  nema17Stepper,
  tmc2208Driver,
} from '../model';
import type { DigitalMessage } from './digital';
import { microsteps } from './motors';
import { V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import { Run } from './run';
import { TransientSimulation } from './transient';

/**
 * The #278 interface and driver chips against real Components: a board's
 * UART through a USB-serial module to the Serial monitor (and through a
 * MAX232 pair), the DRV8833, L9110S and BTS7960 truth tables on a DC motor,
 * and the TMC2208 stepping a NEMA 17.
 */

const board = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', ...pins },
  program,
});

const textFrom = (messages: readonly DigitalMessage[], component: string) =>
  messages.map((m) => (m.type === 'serial' && m.component === component ? m.text : '')).join('');

const HELLO = `void setup() {
  Serial.begin(9600);
}
void loop() {
  Serial.println("hi");
  delay(50);
}
`;

const ECHO = `void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}
void loop() {
  if (Serial.available() > 0) {
    char c = Serial.read();
    if (c == 'L') digitalWrite(13, HIGH);
  }
}
`;

describe('USB-serial modules (#278)', () => {
  const linked = (
    module: typeof ch340UsbSerial,
    program: string,
    wiring: Readonly<Record<string, string>>,
    settings: Readonly<Record<string, string>> = {},
  ) =>
    new TransientSimulation(
      partsNetlist([
        board(program, { D1: 'tx', D0: 'rx', D13: 'led' }),
        { id: 'U1', definition: module, pins: wiring, settings },
      ]),
      { sampleInterval: 1e-3 },
    );

  it.each([
    ['CH340', ch340UsbSerial],
    ['FT232', ft232UsbSerial],
  ] as const)(
    '[unit] %s: what the board prints reaches the Serial monitor through RXD',
    (_, def) => {
      const sim = linked(def, HELLO, { rxd: 'tx', txd: 'rx', gnd: '0' });
      sim.advance(0.2);
      expect(sim.result.status).toBe('ok');
      expect(textFrom(sim.takeMessages().messages, 'U1')).toContain('hi');
    },
  );

  it('[unit] TX and RX swapped: nothing arrives', () => {
    const sim = linked(ch340UsbSerial, HELLO, { rxd: 'rx', txd: 'tx', gnd: '0' });
    sim.advance(0.2);
    expect(textFrom(sim.takeMessages().messages, 'U1')).toBe('');
  });

  it('[unit] a wrong baud rate gives garbage', () => {
    const sim = linked(
      ch340UsbSerial,
      HELLO,
      { rxd: 'tx', txd: 'rx', gnd: '0' },
      { baud: '115200' },
    );
    sim.advance(0.2);
    expect(textFrom(sim.takeMessages().messages, 'U1')).not.toContain('hi');
  });

  it('[unit] text typed in its Serial monitor reaches the board through TXD', () => {
    const sim = linked(ft232UsbSerial, ECHO, { rxd: 'tx', txd: 'rx', gnd: '0' });
    sim.advance(0.05);
    sim.apply({ type: 'serialInput', component: 'U1', text: 'L' });
    const led = sim.advance(0.1).at(-1)!;
    expect(led.nodeVoltages['led']).toBeGreaterThan(4);
  });

  it('[unit] VCC is 5 V or 3.3 V by its jumper', () => {
    const volts = (voltage: string) => {
      const sim = linked(ch340UsbSerial, HELLO, { gnd: '0', vcc: 'vcc' }, { voltage });
      return sim.advance(0.01).at(-1)!.nodeVoltages['vcc']!;
    };
    expect(volts('5V')).toBeCloseTo(5, 1);
    expect(volts('3.3V')).toBeCloseTo(3.3, 1);
  });

  it('[unit] another supply on its VCC Pin is a Fault', () => {
    const run = new Run(
      partsNetlist(
        [{ id: 'U1', definition: ch340UsbSerial, pins: { vcc: 'supply', gnd: '0' } }],
        [V('bat', 'supply', '0', 9)],
      ),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.01);
    expect(run.faults.some((f) => f.components.includes('U1') && f.severity === 'damage')).toBe(
      true,
    );
  });
});

describe('MAX232 (#278)', () => {
  it('[unit] a driver gives inverted RS-232 levels and a receiver turns them back', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          {
            id: 'U1',
            definition: max232,
            pins: { '16': '5v', '15': '0', '11': 'ttl', '14': 'line', '13': 'line', '12': 'back' },
          },
        ],
        [V('vcc', '5v', '0', 5), V('in', 'ttl', '0', 5)],
      ),
      { sampleInterval: 1e-3 },
    );
    const v = sim.advance(0.01).at(-1)!.nodeVoltages;
    expect(v['line']).toBeLessThan(-5);
    expect(v['back']).toBeGreaterThan(4.5);
  });

  it('[unit] a board talks to a USB-serial module through a MAX232 pair (RS-232 line between)', () => {
    const pair = (id: string, ttlIn: string, lineOut: string, lineIn: string, ttlOut: string) => ({
      id,
      definition: max232,
      pins: { '16': '5v', '15': '0', '11': ttlIn, '14': lineOut, '13': lineIn, '12': ttlOut },
    });
    const sim = new TransientSimulation(
      partsNetlist([
        board(HELLO, { D1: 'tx' }),
        pair('U1', 'tx', 'line', 'none1', 'n1'),
        pair('U2', 'n2', 'none2', 'line', 'ttl'),
        { id: 'U3', definition: ch340UsbSerial, pins: { rxd: 'ttl', gnd: '0' } },
      ]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.2);
    expect(textFrom(sim.takeMessages().messages, 'U3')).toContain('hi');
  });

  it('[unit] 9 V on VCC damages it', () => {
    expect(supplyFaults(max232, '16', 9, '15')).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(max232, '16', -5, '15')).toContainEqual(REVERSED);
  });
});

/** A driver's two outputs across a DC motor, its inputs from fixed sources. */
function bridgeRun(
  part: Part,
  inputs: Readonly<Record<string, number>>,
  supplies: Readonly<Record<string, number>>,
  outputs: readonly [string, string],
) {
  const run = new Run(
    partsNetlist(
      [
        { ...part, pins: { ...part.pins, [outputs[0]]: 'm1', [outputs[1]]: 'm2' } },
        { id: 'M1', definition: dcMotor, pins: { positive: 'm1', negative: 'm2' } },
      ],
      [
        ...Object.entries(supplies).map(([node, v]) => V(`s_${node}`, node, '0', v)),
        ...Object.entries(inputs).map(([node, v]) => V(`i_${node}`, node, '0', v)),
      ],
    ),
    { sampleInterval: 1e-3 },
  );
  const v = run.advance(0.3).samples.at(-1)!.nodeVoltages;
  return { across: v['m1']! - v['m2']!, faults: run.faults.map((f) => f.kind) };
}

describe('DC motor H-bridges (#278)', () => {
  const drv = (in1: number, in2: number, eep = 5) =>
    bridgeRun(
      {
        id: 'U1',
        definition: drv8833Driver,
        pins: { vcc: 'vm', gnd: '0', in1: 'a', in2: 'b', eep: 'eep' },
      },
      { a: in1, b: in2, eep },
      { vm: 6 },
      ['out1', 'out2'],
    ).across;

  it('[unit] DRV8833: IN1 high runs it forwards, IN2 backwards, both low coasts, both high brakes', () => {
    expect(drv(5, 0)).toBeGreaterThan(4);
    expect(drv(0, 5)).toBeLessThan(-4);
    expect(Math.abs(drv(0, 0))).toBeLessThan(0.5);
    expect(Math.abs(drv(5, 5))).toBeLessThan(0.5);
    // nSLEEP low turns it off.
    expect(Math.abs(drv(5, 0, 0))).toBeLessThan(0.5);
  });

  it('[unit] DRV8833: 12 V is over its 10.8 V supply; a reversed supply damages it', () => {
    expect(supplyFaults(drv8833Driver, 'vcc', 14)).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(drv8833Driver, 'vcc', -6)).toContainEqual(REVERSED);
  });

  const l9110 = (ia: number, ib: number) =>
    bridgeRun(
      { id: 'U1', definition: l9110sDriver, pins: { vcc: 'vm', gnd: '0', aia: 'a', aib: 'b' } },
      { a: ia, b: ib },
      { vm: 6 },
      ['oa1', 'oa2'],
    ).across;

  it('[unit] L9110S: A-IA high forwards, A-IB high backwards, both the same stops', () => {
    expect(l9110(5, 0)).toBeGreaterThan(3.5);
    expect(l9110(0, 5)).toBeLessThan(-3.5);
    expect(Math.abs(l9110(0, 0))).toBeLessThan(0.3);
    expect(Math.abs(l9110(5, 5))).toBeLessThan(0.3);
  });

  it('[unit] L9110S: 15 V or a reversed supply damages it', () => {
    expect(supplyFaults(l9110sDriver, 'vcc', 15)).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(l9110sDriver, 'vcc', -6)).toContainEqual(REVERSED);
  });

  const bts = (r: number, l: number, en = 5, vcc = 5) =>
    bridgeRun(
      {
        id: 'U1',
        definition: bts7960Driver,
        pins: {
          bplus: 'vb',
          bminus: '0',
          gnd: '0',
          vcc: 'vcc',
          rpwm: 'r',
          lpwm: 'l',
          ren: 'en',
          len: 'en',
        },
      },
      { r, l, en, vcc },
      { vb: 12 },
      ['mplus', 'mminus'],
    );

  it('[unit] BTS7960: RPWM runs it one way, LPWM the other, R_EN/L_EN low lets it go', () => {
    expect(bts(5, 0).across).toBeGreaterThan(11);
    expect(bts(0, 5).across).toBeLessThan(-11);
    expect(Math.abs(bts(5, 5).across)).toBeLessThan(0.3);
    expect(Math.abs(bts(5, 0, 0).across)).toBeLessThan(1);
  });

  it('[unit] BTS7960: motor power without its 5 V logic supply is noLogicSupply, and nothing turns', () => {
    const run = bts(5, 0, 5, 0);
    expect(run.faults).toContain('noLogicSupply');
    expect(Math.abs(run.across)).toBeLessThan(1);
  });

  it('[unit] BTS7960: a reversed battery or 30 V damages it', () => {
    expect(supplyFaults(bts7960Driver, 'bplus', 35, 'bminus')).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(bts7960Driver, 'bplus', -12, 'bminus')).toContainEqual(REVERSED);
  });
});

describe('TMC2208 (#278)', () => {
  it('[unit] MS1 and MS2 pick 1/8 (both low), 1/2, 1/4 and 1/16', () => {
    expect(microsteps(2, false, false, false)).toBe(8);
    expect(microsteps(2, true, false, false)).toBe(2);
    expect(microsteps(2, false, true, false)).toBe(4);
    expect(microsteps(2, true, true, false)).toBe(16);
  });

  const stepping = (vio: string) => {
    const run = new Run(
      partsNetlist(
        [
          board(
            `void setup() {
  pinMode(3, OUTPUT);
  pinMode(4, OUTPUT);
  digitalWrite(4, HIGH);
  // 1/8 steps: 8 pulses a full step, 80 for 10.
  for (int i = 0; i < 80; i++) {
    digitalWrite(3, HIGH);
    delayMicroseconds(10);
    digitalWrite(3, LOW);
    delay(1);
  }
}
void loop() {}
`,
            { D3: 'step', D4: 'dir' },
          ),
          {
            id: 'U1',
            definition: tmc2208Driver,
            pins: {
              step: 'step',
              dir: 'dir',
              vm: '12v',
              gnd: '0',
              vio,
              a1: 'a1',
              a2: 'a2',
              b1: 'b1',
              b2: 'b2',
            },
          },
          {
            id: 'M1',
            definition: nema17Stepper,
            pins: { a1: 'a1', a2: 'a2', b1: 'b1', b2: 'b2' },
          },
        ],
        [V('vm', '12v', '0', 12)],
      ),
      { sampleInterval: 1e-3 },
    );
    const last = run.advance(0.25).samples.at(-1)!;
    return {
      steps: Number(last.digital?.['M1']?.steps ?? 0),
      faults: run.faults.map((f) => f.kind),
    };
  };

  it('[unit] STEP and DIR from a board turn a NEMA 17 in 1/8 steps', () => {
    const { steps, faults } = stepping('5v');
    expect(Math.abs(steps)).toBeGreaterThanOrEqual(9);
    expect(Math.abs(steps)).toBeLessThanOrEqual(11);
    expect(faults).toEqual([]);
  });

  it('[unit] motor power without VIO is noLogicSupply, and nothing turns', () => {
    const { steps, faults } = stepping('nothing');
    expect(faults).toContain('noLogicSupply');
    expect(steps).toBe(0);
  });

  it('[unit] 40 V on VM or a reversed VIO damages it', () => {
    expect(supplyFaults(tmc2208Driver, 'vm', 45)).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(tmc2208Driver, 'vio', -5)).toContainEqual(REVERSED);
  });
});
