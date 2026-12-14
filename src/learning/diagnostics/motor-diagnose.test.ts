import { describe, expect, it } from 'vitest';
import type { Component, ComponentDefinition } from '../../model';
import { servo } from '../../model/definitions/logic-sensors';
import { microcontroller } from '../../model/definitions/microcontroller';
import {
  a4988Driver,
  continuousServo,
  drv8825Driver,
  n20EncoderMotor,
  nema17Stepper,
  pca9685Driver,
  stepper28byj48,
  tb6612fngDriver,
  uln2003Driver,
} from '../../model/definitions/motors';
import { robotChassis } from '../../model/definitions/robot';
import {
  linearActuator,
  peristalticPump,
  solenoidLock,
  solenoidValve,
} from '../../model/definitions/big-actuators';
import { transistor2n2222 } from '../../model/definitions/extras';
import { diode } from '../../model/definitions/semiconductors';
import { busDiagnoses } from './bus-diagnose';
import { motorDiagnoses } from './motor-diagnose';

/** A Component placed nowhere in particular: the rules only look at nets. */
const known = (id: string, definition: ComponentDefinition) => ({
  component: {
    id,
    definitionId: definition.id,
    placement: { type: 'bench', position: { x: 0, y: 0, z: 0 } },
    rotation: 0,
    settings: {},
  } as unknown as Component,
  definition,
});

/** Nets from `component:pin` → net name. */
const nets =
  (map: Record<string, string>) =>
  (componentId: string, pinId: string): string | undefined =>
    map[`${componentId}:${pinId}`];

describe('motor Diagnoses (#243)', () => {
  const parts = [known('M', nema17Stepper), known('D', a4988Driver)];

  it('a NEMA 17 wired coil to coil is no Diagnosis', () => {
    const netOf = nets({
      'M:a1': 'x',
      'D:1a': 'x',
      'M:a2': 'y',
      'D:1b': 'y',
      'M:b1': 'z',
      'D:2a': 'z',
      'M:b2': 'w',
      'D:2b': 'w',
    });
    expect(motorDiagnoses(parts, netOf)).toEqual([]);
  });

  it('a coil split across both channels of an A4988 is a Diagnosis naming the motor and driver', () => {
    // A2 and B1 swapped: each coil has one wire on each channel.
    const netOf = nets({
      'M:a1': 'x',
      'D:1a': 'x',
      'M:b1': 'y',
      'D:1b': 'y',
      'M:a2': 'z',
      'D:2a': 'z',
      'M:b2': 'w',
      'D:2b': 'w',
    });
    const found = motorDiagnoses(parts, netOf);
    expect(found.map((d) => d.rule)).toEqual(['stepperCoilSplit', 'stepperCoilSplit']);
    expect(found[0]!.components).toEqual(['M', 'D']);
    expect(found[0]!.pins.map((p) => p.type === 'pin' && p.pinId)).toEqual([
      'a1',
      'a2',
      '1a',
      '2a',
    ]);
  });

  it('also finds a split coil on a DRV8825', () => {
    const netOf = nets({ 'M:a1': 'x', 'D:a1': 'x', 'M:a2': 'y', 'D:b2': 'y' });
    const found = motorDiagnoses([known('M', nema17Stepper), known('D', drv8825Driver)], netOf);
    expect(found).toHaveLength(1);
  });
});

describe('the PCA9685 on the I2C bus (#243)', () => {
  it('SDA and SCL swapped is the i2cSwapped Diagnosis', () => {
    const parts = [known('U', microcontroller), known('P', pca9685Driver)];
    const netOf = nets({ 'U:A4': 'sda', 'U:A5': 'scl', 'P:sda': 'scl', 'P:scl': 'sda' });
    expect(busDiagnoses(parts, netOf, null).map((d) => d.rule)).toContain('i2cSwapped');
  });
});

describe('the PCA9685 at the wrong address (#243)', () => {
  it('is the generic i2cWrongAddress Diagnosis, naming the address the board has', () => {
    const pwm = known('P', pca9685Driver);
    const parts = [
      known('U', microcontroller),
      { ...pwm, component: { ...pwm.component, settings: { address: '0x41' } } },
    ];
    const netOf = nets({
      'U:A4': 'sda',
      'U:A5': 'scl',
      'P:sda': 'sda',
      'P:scl': 'scl',
      'U:GND': 'gnd',
      'P:gnd': 'gnd',
    });
    // The last Run: the Program wrote to 0x40 and nothing answered.
    const sample = { digital: { U: { i2cMissing: 0x40 } } } as never;
    const found = busDiagnoses(parts, netOf, sample).filter((d) => d.rule === 'i2cWrongAddress');
    expect(found).toHaveLength(1);
    expect(found[0]!.data).toEqual({ address: '0x40', found: '0x41' });
  });
});

describe('28BYJ-48 phase order on a ULN2003 board (#243)', () => {
  const parts = [known('M', stepper28byj48), known('B', uln2003Driver)];
  /** OUT1 to OUT4 wired to these motor wires. */
  const wired = (order: readonly string[]) =>
    nets(
      Object.fromEntries(
        order.flatMap((wire, i) => [
          [`M:${wire}`, `n${i}`],
          [`B:out${i + 1}`, `n${i}`],
        ]),
      ),
    );

  it.each([
    ['in the plug’s order', ['orange', 'yellow', 'pink', 'blue']],
    ['reversed, so it turns the other way', ['blue', 'pink', 'yellow', 'orange']],
    ['starting from another phase', ['pink', 'blue', 'orange', 'yellow']],
  ])('no Diagnosis %s', (_, order) => {
    expect(motorDiagnoses(parts, wired(order))).toEqual([]);
  });

  it('yellow and pink swapped is a Diagnosis naming the motor and the board', () => {
    const found = motorDiagnoses(parts, wired(['orange', 'pink', 'yellow', 'blue']));
    expect(found.map((d) => d.rule)).toEqual(['stepperPhaseOrder']);
    expect(found[0]!.components).toEqual(['M', 'B']);
  });

  it('a motor only partly wired is left to the other Diagnoses', () => {
    const netOf = nets({ 'M:orange': 'x', 'B:out1': 'x', 'M:pink': 'y', 'B:out2': 'y' });
    expect(motorDiagnoses(parts, netOf)).toEqual([]);
  });
});

describe('PCA9685 servos with no V+ supply (#243)', () => {
  const battery = {
    ...servo,
    id: 'battery-pack-4aa',
    pins: [{ id: 'positive', name: '+', nameKey: 'pin.supply', offset: { x: 0, z: 0 } }],
  } as ComponentDefinition;
  const parts = [
    known('P', pca9685Driver),
    known('S', servo),
    known('W', continuousServo),
    known('BAT', battery),
  ];
  const wiring = {
    'P:pwm0': 's',
    'S:signal': 's',
    'P:pwm1': 'w',
    'W:signal': 'w',
    'S:vplus': 'v',
    'W:vplus': 'v',
    'P:vplus': 'v',
  };

  it('servos on its outputs, powered from V+ with nothing on V+, is a Diagnosis', () => {
    const found = motorDiagnoses(parts, nets(wiring));
    expect(found.map((d) => d.rule)).toEqual(['servoDriverNoPower']);
    expect(found[0]!.components).toEqual(['P', 'S', 'W']);
  });

  it('a battery on V+ is no Diagnosis', () => {
    expect(motorDiagnoses(parts, nets({ ...wiring, 'BAT:positive': 'v' }))).toEqual([]);
  });

  it('a PCA9685 driving only LEDs needs no V+', () => {
    expect(motorDiagnoses([known('P', pca9685Driver)], nets({ 'P:pwm0': 'led' }))).toEqual([]);
  });
});

describe('a board and a motor part with no common ground (#243)', () => {
  it.each([
    ['a TB6612FNG', tb6612fngDriver, 'ain1', 'gnd'],
    ['a ULN2003 board', uln2003Driver, 'in1', 'gnd'],
    ['an A4988', a4988Driver, 'step', 'gnd'],
    ['a servo', servo, 'signal', 'gnd'],
    ['a continuous servo', continuousServo, 'signal', 'gnd'],
    ['an N20’s encoder', n20EncoderMotor, 'c1', 'gnd'],
    ['the Robot chassis’s encoders', robotChassis, 'leftEncA', 'encGnd'],
  ])('%s on a board Pin with its ground elsewhere is a Diagnosis', (_, definition, signal, gnd) => {
    const parts = [known('U', microcontroller), known('X', definition)];
    const apart = nets({
      'U:D2': 'sig',
      [`X:${signal}`]: 'sig',
      'U:GND': 'g1',
      [`X:${gnd}`]: 'g2',
    });
    const found = motorDiagnoses(parts, apart);
    expect(found.map((d) => d.rule)).toEqual(['motorNoCommonGround']);
    expect(found[0]!.components).toEqual(['X', 'U']);
    const joined = nets({
      'U:D2': 'sig',
      [`X:${signal}`]: 'sig',
      'U:GND': 'g',
      [`X:${gnd}`]: 'g',
    });
    expect(motorDiagnoses(parts, joined)).toEqual([]);
  });

  it('a part not wired to the board at all is no Diagnosis', () => {
    const parts = [known('U', microcontroller), known('X', servo)];
    expect(motorDiagnoses(parts, nets({ 'U:GND': 'g1', 'X:gnd': 'g2' }))).toEqual([]);
  });
});

describe('inductive loads without a flyback diode (#288)', () => {
  const coils = [
    known('V', solenoidValve),
    known('L', solenoidLock),
    known('P', peristalticPump),
    known('A', linearActuator),
  ];

  it.each(coils.map((c) => [c.definition.id, c] as const))(
    'a %s switched by a transistor with no diode across it is a Diagnosis',
    (_, load) => {
      const [first, second] = load.definition.pins.map((p) => p.id);
      const netOf = nets({
        [`${load.component.id}:${first}`]: '12v',
        [`${load.component.id}:${second}`]: 'sw',
        'Q:collector': 'sw',
        'Q:emitter': 'gnd',
      });
      const found = motorDiagnoses([load, known('Q', transistor2n2222)], netOf);
      expect(found).toEqual([
        expect.objectContaining({
          rule: 'inductiveNoFlyback',
          components: [load.component.id, 'Q'],
        }),
      ]);
    },
  );

  it('a diode across the coil, or no transistor at all, is no Diagnosis', () => {
    const netOf = nets({
      'V:1': '12v',
      'V:2': 'sw',
      'Q:collector': 'sw',
      'Q:emitter': 'gnd',
      'D:anode': 'sw',
      'D:cathode': '12v',
    });
    const valve = known('V', solenoidValve);
    expect(motorDiagnoses([valve, known('Q', transistor2n2222), known('D', diode)], netOf)).toEqual(
      [],
    );
    expect(motorDiagnoses([valve], nets({ 'V:1': '12v', 'V:2': 'gnd' }))).toEqual([]);
  });
});
