import { describe, expect, it } from 'vitest';
import {
  brushlessMotor,
  buildElectricalNetlist,
  builtInDefinitions,
  drv2605Haptic,
  esc30a,
  linearActuator,
  microcontroller,
  pcFan,
  peltierModule,
  peristalticPump,
  picoBoard,
  solenoidLock,
  solenoidValve,
  thermistor,
  usbHeatingPad,
  vibrationMotor,
} from '../model';
import { circuit, onBench } from '../model/testing/builders';
import { REPL_GREETING } from './python';
import type { DigitalMessage } from './digital';
import { drv2605Effect, ESC_STATES } from './big-actuators';
import { V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import { Run } from './run';
import { TransientSimulation } from './transient';

/**
 * The #288 motors and actuators against real Components: an ESC arming and
 * spinning a brushless motor from `Servo`, a PC fan's speed and tach, a
 * linear actuator's end stops, a pump's flow, the solenoids, the DRV2605
 * from C and Python, and heat parts warming a thermistor near them.
 */

const board = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', ...pins },
  program,
});

const serialText = (messages: readonly DigitalMessage[]) =>
  messages
    .map((m) => (m.type === 'serial' ? m.text : ''))
    .join('')
    .split(REPL_GREETING)[0]!;

describe('ESC and brushless motor (#288, ADR-0100)', () => {
  const escRun = (program: string, battery = 11.1, propeller = 'none') =>
    new Run(
      partsNetlist(
        [
          board(program, { D9: 'sig' }),
          {
            id: 'E1',
            definition: esc30a,
            pins: { gnd: '0', signal: 'sig', bplus: 'bat', bminus: '0', a: 'a', b: 'b', c: 'c' },
          },
          {
            id: 'M1',
            definition: brushlessMotor,
            pins: { a: 'a', b: 'b', c: 'c' },
            settings: { propeller },
          },
        ],
        [V('battery', 'bat', '0', battery)],
      ),
      // Simulated time only: a busy test machine must not use up the solver's wall-clock budget.
      { sampleInterval: 5e-3, now: () => 0 },
    );
  /** Seconds of ESC and motor Run: about 15 s on an idle machine, several times that in CI. */
  const ESC_TIMEOUT = 120_000;
  const ARM_THEN_HALF = `#include <Servo.h>
Servo esc;
void setup() {
  esc.attach(9);
  esc.writeMicroseconds(1000);  // arm: low throttle
  delay(1500);
  esc.writeMicroseconds(1500);  // half throttle
}
void loop() {}
`;

  it(
    '[unit] plays its power-on notes, arms on low throttle, then spins the motor',
    { timeout: ESC_TIMEOUT },
    () => {
      const run = escRun(ARM_THEN_HALF);
      const early = run.advance(0.05).samples.at(-1)!.digital!['E1']!;
      expect(Number(early.tone)).toBeGreaterThan(0);
      const armed = run.advance(1.4).samples.at(-1)!.digital!['E1']!;
      expect(armed.state).toBe(ESC_STATES.armed);
      const spinning = run.advance(3).samples.at(-1)!.digital!;
      expect(Number(spinning['M1']!.rpm)).toBeGreaterThan(3000);
      expect(Number(spinning['E1']!.throttle)).toBeCloseTo(0.5, 1);
      expect(run.faults).toEqual([]);
    },
  );

  it('[unit] a high throttle at power-on does not arm it, and the motor stays still', () => {
    const run = escRun(`#include <Servo.h>
Servo esc;
void setup() {
  esc.attach(9);
  esc.writeMicroseconds(2000);
}
void loop() {}
`);
    const last = run.advance(2).samples.at(-1)!.digital!;
    expect(last['E1']!.armed).toBe(false);
    expect(Math.abs(Number(last['M1']!.rpm))).toBeLessThan(10);
  });

  it('[unit] its BEC gives 5 V on the servo lead', () => {
    const run = escRun(ARM_THEN_HALF);
    const v = run.advance(0.05).samples.at(-1)!.nodeVoltages;
    expect(v['E1:bec'] ?? 0).toBeGreaterThan(0);
  });

  it('[unit] a propeller loads it: slower and more current', { timeout: ESC_TIMEOUT }, () => {
    const free = escRun(ARM_THEN_HALF).advance(3).samples.at(-1)!;
    const loaded = escRun(ARM_THEN_HALF, 11.1, '8x4.5').advance(3).samples.at(-1)!;
    expect(Number(loaded.digital!['M1']!.rpm)).toBeLessThan(Number(free.digital!['M1']!.rpm));
    expect(Math.abs(loaded.elements['M1/armature']!.current)).toBeGreaterThan(
      Math.abs(free.elements['M1/armature']!.current),
    );
  });

  it('[unit] 4 cells (16.8 V) or a reversed battery damage it', () => {
    expect(supplyFaults(esc30a, 'bplus', 16.8, 'bminus')).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(esc30a, 'bplus', -11.1, 'bminus')).toContainEqual(REVERSED);
  });
});

describe('4-pin PWM PC fan (#288)', () => {
  const fan = (program: string | null, supply = 12) =>
    new Run(
      partsNetlist(
        [
          ...(program === null ? [] : [board(program, { D9: 'pwm', D2: 'tach' })]),
          {
            id: 'F1',
            definition: pcFan,
            pins: { gnd: '0', v12: '12v', pwm: 'pwm', sense: 'tach' },
          },
        ],
        [V('supply', '12v', '0', supply)],
      ),
      { sampleInterval: 5e-3 },
    );

  it('[unit] with nothing on PWM it runs flat out', () => {
    const rpm = Number(fan(null).advance(6).samples.at(-1)!.digital!['F1']!.rpm);
    expect(rpm).toBeGreaterThan(1900);
  });

  it('[unit] analogWrite sets its speed, and the tach pulses twice a turn', () => {
    const run = fan(`volatile long pulses = 0;
void count() { pulses++; }
void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(2), count, FALLING);
  analogWrite(9, 64);  // a quarter
  delay(5000);
  pulses = 0;
  delay(1000);
  Serial.println(pulses * 30);  // rpm: 2 pulses a turn, 60 s
}
void loop() {}
`);
    const samples = run.advance(6.2).samples;
    const rpm = Number(samples.at(-1)!.digital!['F1']!.rpm);
    // 20 % + 80 % × 25 % = 40 % of 2000 rpm.
    expect(rpm).toBeGreaterThan(700);
    expect(rpm).toBeLessThan(900);
    const printed = Number(serialText(run.takeMessages().messages).trim().split('\n').at(-1));
    expect(Math.abs(printed - rpm)).toBeLessThan(100);
  });

  it('[unit] 24 V on +12V, or a reversed supply, damages it', () => {
    expect(supplyFaults(pcFan, 'v12', 24)).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(pcFan, 'v12', -12)).toContainEqual(REVERSED);
  });
});

describe('12 V linear actuator (#288)', () => {
  const actuator = (volts: number, seconds: number, stroke = '50') => {
    const run = new Run(
      partsNetlist(
        [
          {
            id: 'A1',
            definition: linearActuator,
            pins: { positive: 'p', negative: '0' },
            settings: { stroke },
          },
        ],
        [V('supply', 'p', '0', volts)],
      ),
      { sampleInterval: 5e-3 },
    );
    const last = run.advance(seconds).samples.at(-1)!;
    return {
      position: Number(last.digital!['A1']!.position),
      current: Math.abs(last.elements['A1/armature']!.current),
      run,
    };
  };

  it('[unit] + on red pushes the rod out at about 10 mm/s', () => {
    const { position } = actuator(12, 2);
    expect(position).toBeGreaterThan(15);
    expect(position).toBeLessThan(25);
  });

  it('[unit] its end stop stops it at the end of its stroke: no current there', () => {
    const { position, current } = actuator(12, 8);
    expect(position).toBeCloseTo(50, 0);
    expect(current).toBeLessThan(0.05);
  });

  it('[unit] reversed it stays in at the in end (its end stop is open)', () => {
    const { position, current } = actuator(-12, 1);
    expect(position).toBe(0);
    expect(current).toBeLessThan(0.05);
  });
});

describe('Peristaltic pump (#288)', () => {
  it('[unit] at 12 V it turns about 95 rpm and pumps about 75 mL a minute', () => {
    const run = new Run(
      partsNetlist(
        [{ id: 'P1', definition: peristalticPump, pins: { positive: 'p', negative: '0' } }],
        [V('supply', 'p', '0', 12)],
      ),
      { sampleInterval: 5e-3 },
    );
    const state = run.advance(1).samples.at(-1)!.digital!['P1']!;
    expect(Number(state.rpm)).toBeGreaterThan(80);
    expect(Number(state.rpm)).toBeLessThan(110);
    expect(Number(state.flow)).toBeGreaterThan(60);
  });
});

describe('Solenoid valve and lock (#288)', () => {
  it.each([
    ['valve', solenoidValve, 12, 0.5],
    ['lock', solenoidLock, 12, 0.8],
  ] as const)(
    '[unit] the %s pulls in at 12 V, draws its rated current, and lets go',
    (_, def, v, amps) => {
      const sim = new TransientSimulation(
        partsNetlist(
          [{ id: 'S1', definition: def, pins: { '1': 'p', '2': '0' } }],
          [V('supply', 'p', '0', v)],
        ),
        { sampleInterval: 5e-3 },
      );
      const on = sim.advance(0.5).at(-1)!;
      expect(on.digital!['S1']!.energised).toBe(true);
      expect(Math.abs(on.elements['S1/coilResistance']!.current)).toBeCloseTo(amps, 1);
    },
  );

  it('[unit] 24 V on the lock burns its coil', () => {
    const run = new Run(
      partsNetlist(
        [{ id: 'S1', definition: solenoidLock, pins: { '1': 'p', '2': '0' } }],
        [V('supply', 'p', '0', 24)],
      ),
      { sampleInterval: 5e-3 },
    );
    run.advance(0.5);
    expect(run.faults.some((f) => f.components.includes('S1') && f.severity === 'damage')).toBe(
      true,
    );
  });
});

describe('DRV2605 haptic driver (#288)', () => {
  const PLAY_C = `#include <Wire.h>
#include <Adafruit_DRV2605.h>
Adafruit_DRV2605 drv;
void setup() {
  Serial.begin(9600);
  if (!drv.begin()) {
    Serial.println("No DRV2605");
    return;
  }
  drv.selectLibrary(1);
  drv.setMode(DRV2605_MODE_INTTRIG);
  drv.setWaveform(0, 47);  // buzz
  drv.setWaveform(1, 0);
  drv.go();
  Serial.println("Buzz");
}
void loop() {}
`;
  const haptic = (program: string, wiring: Readonly<Record<string, string>>, pullups = true) => {
    const def = pullups
      ? drv2605Haptic
      : {
          ...drv2605Haptic,
          electrical: drv2605Haptic.electrical.filter((p) => !p.id.startsWith('pullup')),
        };
    return new TransientSimulation(
      partsNetlist([
        board(program, { A4: 'sda', A5: 'scl' }),
        { id: 'U1', definition: def, pins: { ...wiring, motorPlus: 'mp', motorMinus: 'mm' } },
        { id: 'M1', definition: vibrationMotor, pins: { positive: 'mp', negative: 'mm' } },
      ]),
      { sampleInterval: 5e-3 },
    );
  };

  it('[unit] Adafruit_DRV2605 plays an effect on the vibration motor, then stops', () => {
    const sim = haptic(PLAY_C, { vin: '5v', gnd: '0', sda: 'sda', scl: 'scl' });
    const playing = sim.advance(0.15).at(-1)!;
    expect(serialText(sim.takeMessages().messages)).toContain('Buzz');
    expect(playing.digital!['U1']!.playing).toBe(true);
    expect(playing.nodeVoltages['mp']! - playing.nodeVoltages['mm']!).toBeGreaterThan(3);
    const done = sim.advance(0.6).at(-1)!;
    expect(done.digital!['U1']!.playing).toBe(false);
  });

  it('[unit] SDA and SCL swapped, no pull-ups or no common ground: begin() fails, nothing plays', () => {
    for (const [wiring, pullups] of [
      [{ vin: '5v', gnd: '0', sda: 'scl', scl: 'sda' }, true],
      [{ vin: '5v', gnd: '0', sda: 'sda', scl: 'scl' }, false],
      [{ vin: '5v', gnd: 'elsewhere', sda: 'sda', scl: 'scl' }, true],
    ] as const) {
      const sim = haptic(PLAY_C, wiring, pullups);
      const last = sim.advance(0.15).at(-1)!;
      expect(serialText(sim.takeMessages().messages)).toContain('No DRV2605');
      expect(last.digital?.['U1']?.playing ?? false).toBe(false);
    }
  });

  it('[unit] Python adafruit_drv2605 plays a sequence; the wrong address raises RuntimeError', () => {
    const python = (address: string) =>
      new TransientSimulation(
        partsNetlist([
          {
            id: 'board',
            definition: picoBoard,
            pins: {
              ...Object.fromEntries(
                picoBoard.pins.filter((p) => /^GND/.test(p.id)).map((p) => [p.id, '0']),
              ),
              '3V3': '3v3',
              GP4: 'sda',
              GP5: 'scl',
            },
            program: `from machine import I2C, Pin
import adafruit_drv2605
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
try:
    drv = adafruit_drv2605.DRV2605(i2c${address})
    drv.sequence[0] = adafruit_drv2605.Effect(1)
    drv.sequence[1] = adafruit_drv2605.Pause(0.1)
    drv.sequence[2] = adafruit_drv2605.Effect(47)
    drv.play()
    print("playing", drv.mode)
except RuntimeError as e:
    print("error", e)
`,
            programLanguage: 'python',
          },
          {
            id: 'U1',
            definition: drv2605Haptic,
            pins: {
              vin: '3v3',
              gnd: '0',
              sda: 'sda',
              scl: 'scl',
              motorPlus: 'mp',
              motorMinus: 'mm',
            },
          },
          { id: 'M1', definition: vibrationMotor, pins: { positive: 'mp', negative: 'mm' } },
        ]),
        { sampleInterval: 5e-3 },
      );
    const ok = python('');
    const playing = ok.advance(1.2).at(-1)!;
    expect(serialText(ok.takeMessages().messages)).toContain('playing 0');
    expect(playing.digital!['U1']!.effect).not.toBeUndefined();
    const wrong = python(', address=0x5B');
    wrong.advance(1.2);
    expect(serialText(wrong.takeMessages().messages)).toContain('error');
  });

  it('[unit] effect lengths: a click is short, an alert long', () => {
    expect(drv2605Effect(1).time).toBeLessThan(0.15);
    expect(drv2605Effect(16).time).toBe(1);
  });

  it('[unit] 9 V on VIN or a reversed supply damages it', () => {
    expect(supplyFaults(drv2605Haptic, 'vin', 9)).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(drv2605Haptic, 'vin', -5)).toContainEqual(REVERSED);
  });
});

describe('Heat parts warm a temperature Stimulus nearby (#288)', () => {
  /** A heat part on the Bench with a thermistor `gap` mm from its body. */
  const heated = (heater: typeof peltierModule, gap: number) => {
    const centre = heater.warmsNearby!.centre;
    const sensor = onBench('T1', thermistor.id);
    const built = circuit({
      components: [
        onBench('H1', heater.id),
        // The thermistor's leads straddle the point `gap` mm along x from the heat part's centre.
        {
          ...sensor,
          placement: { type: 'bench', position: { x: centre.x + gap - 1.27, y: 0, z: centre.z } },
        },
      ],
    });
    const netlist = buildElectricalNetlist(built, builtInDefinitions);
    return netlist.warming ?? [];
  };

  it('[unit] a thermistor close to a heating pad is linked to it; one far away is not', () => {
    expect(heated(usbHeatingPad, 10).length).toBe(1);
    expect(heated(usbHeatingPad, 200).length).toBe(0);
  });

  const warmRun = (heater: typeof peltierModule, volts: number, share = 0.8) => {
    const pins: Record<string, string> =
      heater === usbHeatingPad ? { '1': 'p', '2': '0' } : { positive: 'p', negative: '0' };
    const plus = 'p';
    const base = partsNetlist(
      [
        { id: 'H1', definition: heater, pins },
        {
          id: 'T1',
          definition: thermistor,
          pins: { '1': 'vt', '2': '0' },
          stimuli: { temperature: 20 },
        },
      ],
      [V('supply', 'p', '0', volts), V('tsense', 'vt', '0', 1)],
    );
    const run = new Run(
      {
        ...base,
        warming: [
          {
            element: 'H1/element',
            component: 'T1',
            share,
            air: 20,
            ...(heater.warmsNearby!.pump && {
              pump: { plus, minus: '0', coolShare: -0.6 * share },
            }),
          },
        ],
      },
      { sampleInterval: 0.05 },
    );
    const before = run.advance(0.1).samples.at(-1)!;
    const after = run.advance(30).samples.at(-1)!;
    const r = (s: typeof before) => 1 / Math.abs(s.elements['T1/r']?.current ?? 1);
    return {
      warmedTo: Number(after.digital?.['T1']?.warmedTo ?? 20),
      resistanceBefore: r(before),
      resistanceAfter: r(after),
    };
  };

  it('[unit] a heating pad warms the thermistor next to it (its resistance falls)', () => {
    const { warmedTo, resistanceBefore, resistanceAfter } = warmRun(usbHeatingPad, 5);
    expect(warmedTo).toBeGreaterThan(30);
    expect(resistanceAfter).toBeLessThan(resistanceBefore * 0.8);
  });

  it('[unit] a Peltier cools what is next to its marked face; reversed, it warms it', () => {
    expect(warmRun(peltierModule, 12).warmedTo).toBeLessThan(5);
    expect(warmRun(peltierModule, -12).warmedTo).toBeGreaterThan(40);
  });

  it('[unit] a heating pad on 12 V is damaged', () => {
    const run = new Run(
      partsNetlist(
        [{ id: 'H1', definition: usbHeatingPad, pins: { '1': 'p', '2': '0' } }],
        [V('supply', 'p', '0', 12)],
      ),
      { sampleInterval: 1e-3 },
    );
    run.advance(0.05);
    expect(run.faults.some((f) => f.components.includes('H1'))).toBe(true);
  });
});
