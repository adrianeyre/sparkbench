import { describe, expect, it } from 'vitest';
import {
  hallSensor,
  LDR_CURVE,
  ldr,
  REED_CLOSE_MM,
  REED_OPEN_MM,
  reedSwitch,
  responseResistance,
  servo,
  thermistor,
  THERMISTOR_CURVE,
  ultrasonicSensor,
  type Waveform,
} from '../model';
import { R, V } from './testing/elements';
import { partsNetlist } from './testing/parts';
import { TransientSimulation } from './transient';
import { SPEED_OF_SOUND } from './logic';

const VCC = 5;
const supply = () => V('Vcc', 'vcc', '0', VCC);

describe('servo (#75)', () => {
  const run = (pulse: number | null, seconds = 1) => {
    const pwm: Waveform = {
      shape: 'square',
      frequency: 50,
      amplitude: 2.5,
      offset: 2.5,
      duty: (pulse ?? 0) * 50,
    };
    const sim = new TransientSimulation(
      partsNetlist(
        [{ id: 'M1', definition: servo, pins: { gnd: '0', vplus: 'vcc', signal: 'sig' } }],
        [
          supply(),
          pulse === null
            ? V('Vsig', 'sig', '0', 0)
            : { ...V('Vsig', 'sig', '0', 0, 50), waveform: pwm },
        ],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(seconds);
    expect(sim.result.status).toBe('ok');
    return sim;
  };
  const angle = (sim: TransientSimulation) => Number(sim.digitalState()!['M1']!.angle);

  it('a 1.5 ms pulse gives 90° ± 2°; 1 ms → 0°; 2 ms → 180°', () => {
    expect(Math.abs(angle(run(1.5e-3)) - 90)).toBeLessThanOrEqual(2);
    expect(Math.abs(angle(run(1e-3)) - 0)).toBeLessThanOrEqual(2);
    expect(Math.abs(angle(run(2e-3)) - 180)).toBeLessThanOrEqual(2);
  });

  it('the arm moves at a limited slew rate', () => {
    const sim = run(2e-3, 0.1);
    // 600°/s: after the first pulse (at ~2 ms) it can't have reached 180° by 0.1 s.
    expect(angle(sim)).toBeGreaterThan(20);
    expect(angle(sim)).toBeLessThan(180);
  });

  it('with no pulse, the arm holds its last position', () => {
    const pwm: Waveform = {
      shape: 'square',
      frequency: 50,
      amplitude: 2.5,
      offset: 2.5,
      duty: 0.075,
    };
    const sim = new TransientSimulation(
      partsNetlist(
        [{ id: 'M1', definition: servo, pins: { gnd: '0', vplus: 'vcc', signal: 'sig' } }],
        [supply(), { ...V('Vsig', 'sig', '0', 0, 50), waveform: pwm }],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.5);
    const centred = angle(sim);
    expect(Math.abs(centred - 90)).toBeLessThanOrEqual(2);
    // Signal stops (held low).
    sim.schedule(0.5005, { type: 'replaceElements', elements: [V('Vsig', 'sig', '0', 0, 50)] });
    sim.advance(1.5);
    expect(angle(sim)).toBeCloseTo(centred, 6);
  });

  it('draws current from its supply Pins', () => {
    const sim = run(1.5e-3, 0.05);
    expect(-sim.values().elements['Vcc']!.current).toBeGreaterThan(5e-3);
  });
});

describe('LDR and thermistor (#72)', () => {
  it('LDR resistance at given lux values matches the curve in its definition', () => {
    const resistor = ldr.electrical[0];
    if (resistor?.kind !== 'resistor' || !resistor.response)
      throw new Error('LDR is not a responsive resistor');
    expect(resistor.response.curve).toBe(LDR_CURVE);
    // R = 10 kΩ · (lux / 10)^−0.7, between 100 Ω and 1 MΩ.
    for (const [lux, ohms] of [
      [10, 10e3],
      [100, 10e3 * 10 ** -0.7],
      [1000, 10e3 * 100 ** -0.7],
      [1, 10e3 * 0.1 ** -0.7],
    ] as const) {
      expect(responseResistance(LDR_CURVE, lux) / ohms).toBeCloseTo(1, 9);
    }
    expect(responseResistance(LDR_CURVE, 1e9)).toBe(100);
    expect(responseResistance(LDR_CURVE, 1e-6)).toBe(1e6);
  });

  it('the netlist uses the light Stimulus, and a Stimulus change during a Run changes the resistance', () => {
    const netlist = partsNetlist(
      [{ id: 'L1', definition: ldr, pins: { '1': 'vcc', '2': 'mid' }, stimuli: { light: 10 } }],
      [supply(), R('R1', 'mid', '0', 10e3)],
    );
    const sim = new TransientSimulation(netlist, { sampleInterval: 1e-3 });
    sim.advance(0.01);
    expect(sim.values().nodeVoltages['mid']).toBeCloseTo(2.5, 3);
    sim.apply({ type: 'stimulus', component: 'L1', stimulus: 'light', value: 1000 });
    sim.advance(0.02);
    const r = responseResistance(LDR_CURVE, 1000);
    expect(sim.values().nodeVoltages['mid']).toBeCloseTo((5 * 10e3) / (10e3 + r), 3);
  });

  it('thermistor resistance at 25 °C equals R25 and follows the beta equation', () => {
    const resistor = thermistor.electrical[0];
    if (resistor?.kind !== 'resistor' || !resistor.response) throw new Error('not responsive');
    expect(resistor.response.curve).toBe(THERMISTOR_CURVE);
    expect(responseResistance(THERMISTOR_CURVE, 25)).toBeCloseTo(10e3, 6);
    for (const celsius of [-10, 0, 50, 85]) {
      const t = celsius + 273.15;
      const expected = 10e3 * Math.exp(3950 * (1 / t - 1 / 298.15));
      expect(responseResistance(THERMISTOR_CURVE, celsius) / expected).toBeCloseTo(1, 9);
    }
    // NTC: hotter means lower resistance.
    expect(responseResistance(THERMISTOR_CURVE, 50)).toBeLessThan(10e3);
  });
});

describe('reed switch, Hall sensor and ultrasonic sensor (#73)', () => {
  it('reed switch closes/opens at the configured distance with hysteresis', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [{ id: 'S1', definition: reedSwitch, pins: { '1': 'vcc', '2': 'x' } }],
        [supply(), R('R1', 'x', '0', 1e3)],
      ),
      { sampleInterval: 1e-3 },
    );
    const closed = () => sim.values().nodeVoltages['x']! > 4;
    const move = (mm: number) => {
      sim.apply({ type: 'stimulus', component: 'S1', stimulus: 'magnetDistance', value: mm });
      sim.advance(sim.time + 2e-3);
      return closed();
    };
    sim.advance(2e-3);
    expect(closed()).toBe(false); // Default 50 mm away.
    expect(move(REED_OPEN_MM)).toBe(false);
    expect(move(REED_CLOSE_MM + 1)).toBe(false);
    expect(move(REED_CLOSE_MM)).toBe(true); // Pulls in at 10 mm.
    expect(move(REED_CLOSE_MM + 3)).toBe(true); // Hysteresis: stays closed between 10 and 15 mm.
    expect(move(REED_OPEN_MM)).toBe(true);
    expect(move(REED_OPEN_MM + 1)).toBe(false); // Drops out beyond 15 mm.
    expect(move(REED_CLOSE_MM + 3)).toBe(false);
  });

  it('Hall sensor output goes high when the magnet comes within range', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          {
            id: 'H1',
            definition: hallSensor,
            pins: { vcc: 'vcc', gnd: '0', out: 'out' },
            stimuli: { magnetDistance: 40 },
          },
        ],
        [supply(), R('R1', 'out', '0', 10e3)],
      ),
      { sampleInterval: 1e-4 },
    );
    sim.advance(1e-3);
    expect(sim.values().nodeVoltages['out']).toBeLessThan(0.5);
    sim.apply({ type: 'stimulus', component: 'H1', stimulus: 'magnetDistance', value: 5 });
    sim.advance(2e-3);
    expect(sim.values().nodeVoltages['out']).toBeGreaterThan(4.5);
    sim.apply({ type: 'stimulus', component: 'H1', stimulus: 'magnetDistance', value: 12 });
    sim.advance(3e-3);
    expect(sim.values().nodeVoltages['out']).toBeGreaterThan(4.5);
    sim.apply({ type: 'stimulus', component: 'H1', stimulus: 'magnetDistance', value: 20 });
    sim.advance(4e-3);
    expect(sim.values().nodeVoltages['out']).toBeLessThan(0.5);
  });

  it.each([5, 20, 100, 250])(
    'ultrasonic echo pulse width = 2·distance/343 m/s within 1%, at %d cm',
    (cm) => {
      // A 10 µs trigger pulse every 60 ms.
      const trigger: Waveform = {
        shape: 'square',
        frequency: 1 / 0.06,
        amplitude: 2.5,
        offset: 2.5,
        duty: 20e-6 / 0.06,
      };
      const sim = new TransientSimulation(
        partsNetlist(
          [
            {
              id: 'U1',
              definition: ultrasonicSensor,
              pins: { vcc: 'vcc', gnd: '0', trig: 'trig', echo: 'echo' },
              stimuli: { distance: cm },
            },
          ],
          [
            supply(),
            { ...V('Vtrig', 'trig', '0', 0, 50), waveform: trigger },
            R('R1', 'echo', '0', 10e3),
          ],
        ),
        { sampleInterval: 1e-4 },
      );
      sim.advance(0.1);
      expect(sim.result.status).toBe('ok');
      const echo = sim.digitalEvents.filter((e) => e.signal === 'out:echo' && e.time > 1e-3);
      const rise = echo.find((e) => e.value === 'high')!;
      const fall = echo.find((e) => e.value === 'low' && e.time > rise.time)!;
      const expected = (2 * (cm / 100)) / SPEED_OF_SOUND;
      expect(Math.abs(fall.time - rise.time - expected) / expected).toBeLessThan(0.01);
      // And the echo Pin really is high for that long.
      const samples = sim.advance(0.16);
      expect(samples.some((s) => s.nodeVoltages['echo']! > 4.5)).toBe(true);
    },
  );
});
