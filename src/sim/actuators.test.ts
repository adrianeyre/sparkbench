import { describe, expect, it } from 'vitest';
import {
  ACTIVE_BUZZER_TONE,
  activeBuzzer,
  DC_MOTOR,
  dcMotor,
  MOTOR_FRICTION_RESISTANCE,
  motorDriver,
  motorSpeed,
  passiveBuzzer,
  relay,
  RELAY,
  type ElectricalElement,
  type ElectricalNetlist,
  type Waveform,
} from '../model';
import { solveDc } from './dc';
import { R, V } from './testing/elements';
import { partsNetlist } from './testing/parts';
import { TransientSimulation } from './transient';

const emf = (sim: TransientSimulation, id = 'M1') => sim.values().elements[`${id}/emf`]!.voltage;
const speedOf = (sim: TransientSimulation, id = 'M1') => motorSpeed(emf(sim, id));

describe('DC motor (#74)', () => {
  const spin = (volts: number, seconds = 1) => {
    const sim = new TransientSimulation(
      partsNetlist(
        [{ id: 'M1', definition: dcMotor, pins: { positive: 'vcc', negative: '0' } }],
        [V('Vs', 'vcc', '0', volts)],
      ),
    );
    sim.advance(seconds);
    expect(sim.result.status).toBe('ok');
    return sim;
  };

  it('[unit] steady-state speed scales with the applied voltage', () => {
    const speeds = [3, 6, 9].map((v) => speedOf(spin(v)));
    expect(speeds[1]! / speeds[0]!).toBeCloseTo(2, 2);
    expect(speeds[2]! / speeds[0]!).toBeCloseTo(3, 2);
    // ω = V · Rf / (Ra + Rf) / k, from the motor's equivalent circuit.
    const expected =
      (6 * MOTOR_FRICTION_RESISTANCE) /
      (MOTOR_FRICTION_RESISTANCE + DC_MOTOR.armatureResistance) /
      DC_MOTOR.motorConstant;
    expect(speeds[1]!).toBeCloseTo(expected, -1);
    // A small hobby motor: thousands of rpm at 6 V.
    expect((speeds[1]! * 60) / (2 * Math.PI)).toBeGreaterThan(4000);
  });

  it('[unit] reversing the voltage reverses the rotation', () => {
    expect(speedOf(spin(6))).toBeGreaterThan(0);
    expect(speedOf(spin(-6))).toBeCloseTo(-speedOf(spin(6)), 6);
  });

  it('spins up over tens of milliseconds and draws its stall current at first', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [{ id: 'M1', definition: dcMotor, pins: { positive: 'vcc', negative: '0' } }],
        [V('Vs', 'vcc', '0', 6)],
      ),
      { sampleInterval: 1e-3 },
    );
    const samples = sim.advance(0.5);
    const at = (t: number) => samples.find((s) => Math.abs(s.time - t) < 1e-9)!;
    const current = (t: number) => at(t).elements['M1/armature']!.current;
    // Electrical time constant L/R ≈ 0.3 ms: near the stall current (6 V / 30 Ω) after a couple of ms.
    expect(current(0.003)).toBeGreaterThan(0.15);
    expect(motorSpeed(at(0.01).elements['M1/emf']!.voltage)).toBeLessThan(speedOf(sim) / 2);
    expect(current(0.5)).toBeLessThan(0.05);
  });

  it('agrees with the DC operating point (inductor short, rotor capacitor open)', () => {
    const result = solveDc(
      partsNetlist(
        [{ id: 'M1', definition: dcMotor, pins: { positive: 'vcc', negative: '0' } }],
        [V('Vs', 'vcc', '0', 6)],
      ),
    );
    expect(result.status).toBe('ok');
    if (result.status !== 'ok') return;
    expect(motorSpeed(result.elements['M1/emf']!.voltage)).toBeCloseTo(speedOf(spin(6)), -1);
  });
});

describe('L293D-style motor driver (#74)', () => {
  /** VCC1 = 5 V logic, VCC2 = 9 V motor supply; a motor across outputs 1Y and 2Y. */
  const drive = (en: number, in1: number, in2: number, seconds = 0.6) => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          {
            id: 'U1',
            definition: motorDriver,
            pins: {
              '16': 'vcc1',
              '8': 'vcc2',
              '4': '0',
              '1': 'en',
              '2': 'in1',
              '7': 'in2',
              '3': 'y1',
              '6': 'y2',
            },
          },
          { id: 'M1', definition: dcMotor, pins: { positive: 'y1', negative: 'y2' } },
        ],
        [
          V('V1', 'vcc1', '0', 5),
          V('V2', 'vcc2', '0', 9),
          V('Ven', 'en', '0', en),
          V('Vin1', 'in1', '0', in1),
          V('Vin2', 'in2', '0', in2),
        ],
      ),
    );
    sim.advance(seconds);
    expect(sim.result.status).toBe('ok');
    return sim;
  };

  it('[unit] swapping the inputs reverses the motor', () => {
    const forward = speedOf(drive(5, 5, 0));
    const reverse = speedOf(drive(5, 0, 5));
    expect(forward).toBeGreaterThan(500);
    expect(reverse).toBeCloseTo(-forward, 0);
  });

  it('[unit] outputs follow the inputs only while enabled; both inputs the same brakes the motor', () => {
    expect(Math.abs(speedOf(drive(0, 5, 0)))).toBeLessThan(1);
    expect(Math.abs(speedOf(drive(5, 5, 5)))).toBeLessThan(1);
    expect(Math.abs(speedOf(drive(5, 0, 0)))).toBeLessThan(1);
  });

  it('reads 3.3 V logic as high although the motor supply is 9 V', () => {
    expect(speedOf(drive(3.3, 3.3, 0))).toBeGreaterThan(500);
  });
});

describe('relay (#76)', () => {
  /** A relay coil on a source, switching 5 V through COM to an NO load and an NC load. */
  const setup = (coil: number) =>
    new TransientSimulation(
      partsNetlist(
        [
          {
            id: 'K1',
            definition: relay,
            pins: { coil1: 'coil', coil2: '0', com: 'v5', no: 'no', nc: 'nc' },
          },
        ],
        [
          V('Vc', 'coil', '0', coil),
          V('V5', 'v5', '0', 5),
          R('Rno', 'no', '0', 1000),
          R('Rnc', 'nc', '0', 1000),
        ],
      ),
      { sampleInterval: 1e-3 },
    );
  const coilTo = (sim: TransientSimulation, volts: number) =>
    sim.apply({ type: 'replaceElements', elements: [V('Vc', 'coil', '0', volts)] });
  const energised = (sim: TransientSimulation) => sim.digitalState()?.['K1']?.energised === true;
  const contacts = (sim: TransientSimulation) => ({
    no: sim.values().nodeVoltages['no']!,
    nc: sim.values().nodeVoltages['nc']!,
  });

  it('[unit] contacts change over at the pull-in voltage and back at the drop-out voltage', () => {
    const sim = setup(0);
    sim.advance(0.05);
    expect(energised(sim)).toBe(false);
    expect(contacts(sim).nc).toBeCloseTo(5, 2);
    expect(contacts(sim).no).toBeCloseTo(0, 2);

    // Just below pull-in: nothing happens, however long it is held.
    coilTo(sim, RELAY.pullInVoltage * 0.98);
    sim.advance(0.15);
    expect(energised(sim)).toBe(false);
    // Just above: the coil current rises (L/R ≈ 1.4 ms) and the contacts change over.
    coilTo(sim, RELAY.pullInVoltage * 1.02);
    sim.advance(0.25);
    expect(energised(sim)).toBe(true);
    expect(contacts(sim).no).toBeCloseTo(5, 2);
    expect(contacts(sim).nc).toBeCloseTo(0, 2);

    // Hysteresis: well below pull-in but above drop-out it stays in.
    coilTo(sim, RELAY.dropOutVoltage * 1.1);
    sim.advance(0.35);
    expect(energised(sim)).toBe(true);
    // Below drop-out it releases.
    coilTo(sim, RELAY.dropOutVoltage * 0.9);
    sim.advance(0.45);
    expect(energised(sim)).toBe(false);
    expect(contacts(sim).nc).toBeCloseTo(5, 2);
  });

  it('pulls in a few milliseconds after the coil is powered (its inductance)', () => {
    const sim = setup(5);
    const samples = sim.advance(0.02);
    const first = samples.find((s) => s.digital?.['K1']?.energised === true);
    expect(first).toBeDefined();
    expect(first!.time).toBeGreaterThan(0.001);
    expect(first!.time).toBeLessThan(0.006);
  });

  it('works with either coil polarity', () => {
    const sim = setup(-5);
    sim.advance(0.05);
    expect(energised(sim)).toBe(true);
  });
});

describe('buzzers (#76)', () => {
  const buzz = (definition: typeof activeBuzzer, source: ElectricalElement, seconds = 0.05) => {
    const netlist: ElectricalNetlist = partsNetlist(
      [{ id: 'B1', definition, pins: { positive: 'in', negative: '0' } }],
      [source],
    );
    const sim = new TransientSimulation(netlist, { sampleInterval: 1e-4 });
    sim.advance(seconds);
    expect(sim.result.status).toBe('ok');
    return sim.digitalState()!['B1']!;
  };
  const square = (frequency: number): Waveform => ({
    shape: 'square',
    frequency,
    amplitude: 2.5,
    offset: 2.5,
  });

  it('an active buzzer sounds its own tone whenever it is powered', () => {
    const on = buzz(activeBuzzer, V('Vs', 'in', '0', 5));
    expect(on.powered).toBe(true);
    expect(on.tone).toBe(ACTIVE_BUZZER_TONE);
    expect(buzz(activeBuzzer, V('Vs', 'in', '0', 0)).powered).toBe(false);
  });

  it('a passive buzzer sounds at the frequency it is driven at, and not on steady DC', () => {
    for (const frequency of [440, 1000, 2500]) {
      const state = buzz(passiveBuzzer, { ...V('Vs', 'in', '0', 0), waveform: square(frequency) });
      expect(Number(state.tone)).toBeCloseTo(frequency, -1);
    }
    expect(buzz(passiveBuzzer, V('Vs', 'in', '0', 5)).tone).toBe(0);
  });
});
