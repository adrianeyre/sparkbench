import { describe, expect, it } from 'vitest';
import {
  ATMEGA328P_PROFILE,
  dcMotor,
  defineBoard,
  l298nDriver,
  levelShifter,
  microcontroller,
  motorSpeed,
  type BoardProfile,
  type ComponentDefinition,
  type ElectricalElement,
  type Settings,
} from '../model';
import { R, V } from './testing/elements';
import { partsNetlist } from './testing/parts';
import { Run } from './run';
import { TransientSimulation } from './transient';

// ---------------------------------------------------------------------------
// 4-channel level shifter (#175)
// ---------------------------------------------------------------------------

describe('4-channel level shifter (#175)', () => {
  /** HV 5 V and LV 3.3 V; channel 1 optionally driven low (0 V through 100 Ω) from one side. */
  const shifter = (driven: 'lv1' | 'hv1' | null) => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          {
            id: 'U1',
            definition: levelShifter,
            pins: { hv: 'hv', lv: 'lv', gnd: '0', gnd2: '0', hv1: 'hv1', lv1: 'lv1' },
          },
        ],
        [
          V('Vhv', 'hv', '0', 5),
          V('Vlv', 'lv', '0', 3.3),
          ...(driven ? [V('Vdrv', 'drv', '0', 0), R('Rdrv', 'drv', driven, 100)] : []),
        ],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.005);
    expect(sim.result.status).toBe('ok');
    return sim.values().nodeVoltages;
  };

  it('[unit] with HV 5 V and LV 3.3 V, driving LV1 low pulls HV1 below 0.4 V', () => {
    const v = shifter('lv1');
    expect(v['lv1']!).toBeLessThan(0.4);
    expect(v['hv1']!).toBeLessThan(0.4);
  });

  it('[unit] with HV 5 V and LV 3.3 V, driving HV1 low pulls LV1 below 0.4 V', () => {
    const v = shifter('hv1');
    expect(v['hv1']!).toBeLessThan(0.4);
    expect(v['lv1']!).toBeLessThan(0.4);
  });

  it('leaves each side at its own supply when neither is driven', () => {
    const v = shifter(null);
    expect(v['hv1']!).toBeCloseTo(5, 1);
    expect(v['lv1']!).toBeCloseTo(3.3, 1);
  });
});

/** A 3.3 V board like the one in logic-voltage.test.ts: P0–P3 are 0–3, with a 3.3 V rail. */
const PROFILE_33: BoardProfile = {
  ...ATMEGA328P_PROFILE,
  chip: 'TEST33',
  logicVoltage: 3.3,
  inputThreshold: { low: 0.25, high: 0.75 },
  adcBits: 12,
  io: [
    { pin: 'P0', number: 0 },
    { pin: 'P1', number: 1 },
    { pin: 'P2', number: 2 },
    { pin: 'P3', number: 3 },
  ],
  constants: { LED_BUILTIN: 0 },
  ledBuiltin: 0,
  fastPwm: undefined,
  uarts: [],
};

const board33: ComponentDefinition = defineBoard({
  id: 'test-board-33',
  nameKey: 'component.microcontroller.name',
  descriptionKey: 'component.microcontroller.description',
  geometry: { kind: 'microcontroller' },
  profile: PROFILE_33,
  rows: [{ z: 0, pins: ['P0', 'P1', 'P2', 'P3', '3V3', 'GND'] }],
  logicRail: '3V3',
  rails: [{ pin: '3V3', volts: 3.3, seriesResistance: 0.1 }],
  grounds: ['GND'],
  program: { default: 'void setup() {}\nvoid loop() {}\n' },
});

/** The 5 V Nano-style board sends a pattern on its TX Pin (D1): 10 ms high, 20 ms low. */
const SENDER = `void setup() {
  pinMode(1, OUTPUT);
}
void loop() {
  digitalWrite(1, HIGH);
  delay(10);
  digitalWrite(1, LOW);
  delay(20);
}
`;

/** The 3.3 V board reads its RX-side Pin (P1) every millisecond and prints it. */
const RECEIVER = `void setup() {
  Serial.begin(9600);
  pinMode(1, INPUT);
}
void loop() {
  Serial.print(digitalRead(1));
  delay(1);
}
`;

/** Lengths of the runs of equal characters, e.g. "1100" → [['1', 2], ['0', 2]]. */
function runs(bits: string): [string, number][] {
  const out: [string, number][] = [];
  for (const bit of bits) {
    const last = out.at(-1);
    if (last && last[0] === bit) last[1]++;
    else out.push([bit, 1]);
  }
  return out;
}

describe('a 5 V board talks to a 3.3 V board through the level shifter (#175)', () => {
  const link = (throughShifter: boolean) => {
    const nano = {
      id: 'nano',
      definition: microcontroller,
      pins: { GND: '0', GND2: '0', '5V': 'hv', D1: 'tx' },
      program: SENDER,
    };
    const board = {
      id: 'b33',
      definition: board33,
      pins: { GND: '0', '3V3': 'lv', P1: throughShifter ? 'rx' : 'tx' },
      program: RECEIVER,
    };
    const shifter = {
      id: 'shift',
      definition: levelShifter,
      pins: { hv: 'hv', lv: 'lv', gnd: '0', gnd2: '0', hv1: 'tx', lv1: 'rx' },
    };
    const run = new Run(partsNetlist(throughShifter ? [nano, board, shifter] : [nano, board]), {
      sampleInterval: 1e-4,
    });
    let highest = 0;
    for (let i = 0; i < 200; i++) {
      run.advance((i + 1) * 1e-3);
      highest = Math.max(highest, run.values().nodeVoltages[throughShifter ? 'rx' : 'tx']!);
    }
    const bits = run
      .takeMessages()
      .messages.flatMap((m) => (m.type === 'serial' && m.component === 'b33' ? [m.text] : []))
      .join('');
    return { run, bits, highest };
  };

  it('[unit] the 5 V board’s TX through the shifter into the 3.3 V board raises no over-voltage Fault, and the signal gets through', () => {
    const { run, bits, highest } = link(true);
    expect(run.faults.filter((f) => f.kind === 'overVoltage')).toEqual([]);
    expect(run.isDamaged('b33')).toBe(false);
    // The 3.3 V side never goes above the 3.3 V board's Logic voltage.
    expect(highest).toBeLessThan(3.3 + 0.3);
    // The 3.3 V board reads the same pattern the 5 V board sends: 10 ms high, 20 ms low.
    const whole = runs(bits).slice(1, -1);
    expect(whole.length).toBeGreaterThanOrEqual(8);
    for (const [bit, length] of whole) {
      const expected = bit === '1' ? 10 : 20;
      expect(Math.abs(length - expected), `${bit}×${length}`).toBeLessThanOrEqual(2);
    }
  });

  it('without the shifter, the same link damages the 3.3 V board’s Pin', () => {
    const { run } = link(false);
    expect(run.faults.some((f) => f.kind === 'overVoltage')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// L298N-style dual motor driver module (#176)
// ---------------------------------------------------------------------------

describe('L298N-style dual motor driver module (#176)', () => {
  const speed = (sim: TransientSimulation) => motorSpeed(sim.values().elements['M1/emf']!.voltage);

  interface Drive {
    readonly in1: number;
    readonly in2: number;
    /** A level on ENA, a PWM duty (with the ENA jumper off), or nothing wired (`null`). */
    readonly ena: number | { readonly duty: number } | null;
    readonly seconds?: number;
    readonly settings?: Settings;
    /**
     * A load on the shaft that takes torque in proportion to speed, like a
     * robot's wheel on the floor (Ω across the motor's back-EMF).
     */
    readonly load?: number;
  }

  /** 12 V on the motor supply, the module making its own 5 V, and a DC motor on OUT1 and OUT2. */
  const drive = ({ in1, in2, ena, seconds = 0.6, settings = {}, load }: Drive) => {
    const pwm = ena !== null && typeof ena === 'object';
    const enable: ElectricalElement[] =
      ena === null
        ? []
        : pwm
          ? [
              {
                id: 'Vena',
                kind: 'voltageSource',
                nodes: ['ena', '0'],
                voltage: 0,
                // An Uno-style board's analogWrite: 490 Hz.
                waveform: {
                  shape: 'square',
                  frequency: 490,
                  amplitude: 2.5,
                  offset: 2.5,
                  duty: ena.duty,
                },
              },
            ]
          : [V('Vena', 'ena', '0', ena)];
    const sim = new TransientSimulation(
      partsNetlist(
        [
          {
            id: 'U1',
            definition: l298nDriver,
            settings: pwm ? { ...settings, enaJumper: false } : settings,
            pins: {
              vs: 'vs',
              gnd: '0',
              v5: 'v5',
              ena: 'ena',
              in1: 'in1',
              in2: 'in2',
              out1: 'out1',
              out2: 'out2',
            },
          },
          { id: 'M1', definition: dcMotor, pins: { positive: 'out1', negative: 'out2' } },
        ],
        [
          V('Vs', 'vs', '0', 12),
          V('Vin1', 'in1', '0', in1),
          V('Vin2', 'in2', '0', in2),
          ...enable,
          ...(load === undefined ? [] : [R('Rload', 'M1#b', 'out2', load)]),
        ],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(seconds);
    expect(sim.result.status).toBe('ok');
    return sim;
  };

  it('[unit] IN1 high, IN2 low and ENA high spin the motor forwards', () => {
    expect(speed(drive({ in1: 5, in2: 0, ena: 5 }))).toBeGreaterThan(500);
  });

  it('[unit] swapping IN1 and IN2 spins the motor backwards', () => {
    const forwards = speed(drive({ in1: 5, in2: 0, ena: 5 }));
    const backwards = speed(drive({ in1: 0, in2: 5, ena: 5 }));
    expect(backwards).toBeLessThan(-500);
    expect(backwards).toBeCloseTo(-forwards, -1);
  });

  it('[unit] both inputs low stops the motor', () => {
    expect(Math.abs(speed(drive({ in1: 0, in2: 0, ena: 5 })))).toBeLessThan(1);
  });

  it('ENA low lets the motor coast to a stop', () => {
    expect(Math.abs(speed(drive({ in1: 5, in2: 0, ena: 0 })))).toBeLessThan(1);
  });

  it('the ENA jumper (a Setting) enables the bridge with nothing wired to ENA', () => {
    expect(speed(drive({ in1: 5, in2: 0, ena: null }))).toBeGreaterThan(500);
    const off = drive({ in1: 5, in2: 0, ena: null, settings: { enaJumper: false } });
    expect(Math.abs(speed(off))).toBeLessThan(1);
  });

  it('[unit] with 12 V in, the motor sees about 10 V', () => {
    const v = drive({ in1: 5, in2: 0, ena: 5 }).values().nodeVoltages;
    const across = v['out1']! - v['out2']!;
    expect(across).toBeGreaterThan(9.5);
    expect(across).toBeLessThan(10.5);
  });

  it('the motor’s current comes from the 12 V supply', () => {
    const values = drive({ in1: 5, in2: 0, ena: 5 }).values();
    const motor = values.elements['M1/armature']!.current;
    expect(Math.abs(values.elements['Vs']!.current)).toBeGreaterThan(Math.abs(motor));
  });

  it('[unit] PWM on ENA sets the motor’s speed in proportion', () => {
    // A robot's wheel on the floor: at full drive it turns at about half the no-load speed.
    const at = (duty: number) =>
      speed(drive({ in1: 5, in2: 0, ena: { duty }, seconds: 0.5, load: 30 }));
    const full = at(1);
    expect(full).toBeGreaterThan(300);
    for (const duty of [0.25, 0.5, 0.75])
      expect(at(duty) / full, `duty ${duty}`).toBeCloseTo(duty, 1);
  }, 120_000);

  it('the on-board regulator makes 5 V while its jumper is on, and lights the power LED', () => {
    const on = drive({ in1: 0, in2: 0, ena: null }).values();
    expect(on.nodeVoltages['v5']!).toBeCloseTo(5, 0);
    expect(on.elements['U1/led']!.current).toBeGreaterThan(0.002);
    const off = drive({
      in1: 0,
      in2: 0,
      ena: null,
      seconds: 0.1,
      settings: { regulatorJumper: false },
    });
    expect(off.values().nodeVoltages['v5']!).toBeLessThan(0.5);
  });
});
