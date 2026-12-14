import type { SettingValue } from '../circuit';
import { motorDriver } from './actuators';
import { potentiometer, pushButton, resistor } from './components';
import { dipPins } from './logic-sensors';
import { lcd1602 } from './screens';
import { defineShield, gridPoint, prototypingShield } from './shields';
import type {
  BoardDefinition,
  ComponentDefinition,
  DigitalBlockPrimitive,
  FittedComponent,
  HolePosition,
} from './types';

/**
 * The starter-kit Shields (#280, ADR-0096): the motor shield, the LCD keypad
 * shield and the sensor shield (the prototyping shield is in `shields.ts`).
 * Their chips, LCD, buttons and resistors are real Components fitted to the
 * Shield's own Holes (`BoardDefinition.fitted`): they are added with it, are
 * simulated like any other Component, and the Shield's tracks
 * (`connectionGroups`) join their Pins to the stacking headers.
 */

// ---------------------------------------------------------------------------
// The motor shield's latch: a 74HC595-style shift register (#280)
// ---------------------------------------------------------------------------

/** The 74HC595 pinout: QB–QH on 1–7, GND 8, QH′ 9, SRCLR 10, SRCLK 11, RCLK 12, OE 13, SER 14, QA 15, VCC 16. */
const LATCH_LABELS = [
  'QB',
  'QC',
  'QD',
  'QE',
  'QF',
  'QG',
  'QH',
  'GND',
  "QH'",
  'SRCLR',
  'SRCLK',
  'RCLK',
  'OE',
  'SER',
  'QA',
  'VCC',
];

/** Output Pin of each latch bit, QA (bit 0) first. */
export const LATCH_Q_PINS = ['15', '1', '2', '3', '4', '5', '6', '7'] as const;

const latchBlock: DigitalBlockPrimitive = {
  id: 'latch',
  kind: 'digitalBlock',
  logic: 'shieldLatch',
  inputs: {
    ser: { terminal: '14' },
    srclk: { terminal: '11' },
    rclk: { terminal: '12' },
    oe: { terminal: '13' },
    srclr: { terminal: '10' },
  },
  outputs: {
    ...Object.fromEntries(LATCH_Q_PINS.map((pin, i) => [`q${'abcdefgh'[i]}`, { terminal: pin }])),
    qhs: { terminal: '9' },
  },
  power: { vcc: '16', gnd: '8' },
  // 74HC-series at 5 V.
  propagationDelay: 15e-9,
  outputResistance: 50,
};

/**
 * The motor shield's latch: a 74HC595-style serial-in, parallel-out shift
 * register that holds the eight motor-direction bits (`AFMotor.h` shifts them
 * in on D8/D4 and latches them on D12; D7 low enables the outputs).
 */
export const shieldLatch: ComponentDefinition = {
  id: 'shield-latch',
  nameKey: 'component.shieldLatch.name',
  descriptionKey: 'component.shieldLatch.description',
  category: 'ic',
  group: 'logic',
  geometry: { kind: 'dip', params: { pins: 16, label: '74HC595' } },
  pins: dipPins(LATCH_LABELS, new Set([1, 2, 3, 4, 5, 6, 7, 9, 15])),
  settings: {},
  electrical: [
    // About 80 µA quiescent at 5 V, and the outputs' share.
    { id: 'supply', kind: 'resistor', terminals: ['16', '8'], resistance: 50e3 },
    latchBlock,
  ],
  ratings: { maxVoltage: 7, maxCurrent: 0.07 },
  referencePin: '8',
};

// ---------------------------------------------------------------------------
// Building blocks
// ---------------------------------------------------------------------------

/** Holes and nets of a Shield in the making: each net is a list of Hole ids. */
class ShieldLayout {
  readonly holes: HolePosition[] = [];
  readonly fitted: FittedComponent[] = [];
  readonly #nets = new Map<string, string[]>();

  /** Puts a Hole on a net (a header Hole's net is named after its Pin). */
  join(net: string, ...holes: string[]): void {
    const list = this.#nets.get(net) ?? [];
    list.push(...holes);
    this.#nets.set(net, list);
  }

  /** A Hole at (x, z); `y` raises its mouth to the top of a terminal or header pin. */
  hole(id: string, x: number, z: number, net?: string, y?: number): string {
    this.holes.push(gridPoint(id, x, z, y));
    if (net !== undefined) this.join(net, id);
    return id;
  }

  /**
   * Fits a Component with its first Pin over (x, z): a Hole for every Pin,
   * named `<key>-<pin>`, and each Pin on the net `nets` names.
   */
  fit(
    key: string,
    def: ComponentDefinition,
    x: number,
    z: number,
    nets: Readonly<Record<string, string>>,
    settings: Readonly<Record<string, SettingValue>> = {},
  ): void {
    const pins: Record<string, string> = {};
    for (const pin of def.pins) {
      const id = this.hole(`${key}-${pin.id}`, x + pin.offset.x, z + pin.offset.z, nets[pin.id]);
      pins[pin.id] = id;
    }
    this.fitted.push({ key, definitionId: def.id, pins, settings });
  }

  /**
   * The nets as connection groups. A net named after a Hole starts there: a
   * header Hole (`D8`) or a fitted Pin's own Hole (`latch-2`, the latch's QC).
   */
  groups(): string[][] {
    const own = new Set(this.holes.map((h) => h.id));
    return [...this.#nets.entries()]
      .map(([net, holes]) =>
        (isHeaderNet(net) || own.has(net)) && !holes.includes(net) ? [net, ...holes] : holes,
      )
      .filter((g) => g.length > 1);
  }
}

/** A net named after an Uno header Pin starts at that stacking-header Hole. */
/** Wire ends go in at the top of a screw terminal (mm above the board). */
const TERMINAL_TOP = 10;
/** … and on the tip of a male header pin. */
const PIN_TOP = 8.5;

const isHeaderNet = (net: string) =>
  /^(D\d+|A\d|5V|3V3|GND(_\d)?|VIN|RESET|IOREF|AREF|SDA|SCL)$/.test(net);

// ---------------------------------------------------------------------------
// Motor shield (L293D-style, #280)
// ---------------------------------------------------------------------------

/** Each motor terminal's L293D output: chip and Pin (M1 on IC1's 1Y/2Y …). */
const MOTOR_TERMINALS: readonly { readonly motor: number; readonly z: number }[] = [
  { motor: 1, z: -3 },
  { motor: 2, z: -6 },
  { motor: 3, z: -10 },
  { motor: 4, z: -13 },
];

function buildMotorShield(): BoardDefinition {
  const s = new ShieldLayout();
  const latch = (bit: number) => `latch-${LATCH_Q_PINS[bit]}`;
  // The latch: D8 data, D4 clock, D12 latch, D7 output enable (low), SRCLR tied high.
  s.fit('latch', shieldLatch, 3, -11, {
    '14': 'D8',
    '11': 'D4',
    '12': 'D12',
    '13': 'D7',
    '10': '5V',
    '16': '5V',
    '8': 'GND',
  });
  // Two L293D-style drivers. Logic on 5 V; the motors on EXT_PWR.
  // IC1: M1 on 1Y/2Y (inputs QC/QD, enable D11); M2 on 3Y/4Y (QB/QE, enable D3).
  s.fit('ic1', motorDriver, -8, -5, {
    '1': 'D11',
    '2': latch(2),
    '7': latch(3),
    '3': 'M1A',
    '6': 'M1B',
    '9': 'D3',
    '10': latch(1),
    '15': latch(4),
    '11': 'M2A',
    '14': 'M2B',
    '4': 'GND',
    '5': 'GND',
    '12': 'GND',
    '13': 'GND',
    '8': 'EXT+',
    '16': '5V',
  });
  // IC2: M3 on 1Y/2Y (QF/QH, enable D6); M4 on 3Y/4Y (QA/QG, enable D5).
  s.fit('ic2', motorDriver, -8, -11, {
    '1': 'D6',
    '2': latch(5),
    '7': latch(7),
    '3': 'M3A',
    '6': 'M3B',
    '9': 'D5',
    '10': latch(0),
    '15': latch(6),
    '11': 'M4A',
    '14': 'M4B',
    '4': 'GND',
    '5': 'GND',
    '12': 'GND',
    '13': 'GND',
    '8': 'EXT+',
    '16': '5V',
  });
  // The motor terminal blocks down the left edge: M1, M2, GND, then M3, M4, GND.
  for (const { motor, z } of MOTOR_TERMINALS) {
    s.hole(`M${motor}A`, -10, z, `M${motor}A`, TERMINAL_TOP);
    s.hole(`M${motor}B`, -10, z - 1, `M${motor}B`, TERMINAL_TOP);
  }
  s.hole('MGND1', -10, -5, 'GND', TERMINAL_TOP);
  s.hole('MGND2', -10, -12, 'GND', TERMINAL_TOP);
  // EXT_PWR: the motors' own supply (+ and −) by the power header.
  s.hole('EXT+', -6, -17, 'EXT+', TERMINAL_TOP);
  s.hole('EXT-', -5, -17, 'GND', TERMINAL_TOP);
  // Two servo headers (− + S) on the timer-1 Pins: SER1 on D10, SERVO_2 on D9.
  s.hole('SER1-g', 12, -3, 'GND', PIN_TOP);
  s.hole('SER1-v', 13, -3, '5V', PIN_TOP);
  s.hole('SER1-s', 14, -3, 'D10', PIN_TOP);
  s.hole('SERVO_2-g', 12, -5, 'GND', PIN_TOP);
  s.hole('SERVO_2-v', 13, -5, '5V', PIN_TOP);
  s.hole('SERVO_2-s', 14, -5, 'D9', PIN_TOP);
  return defineShield({
    id: 'motor-shield',
    nameKey: 'board.motorShield.name',
    descriptionKey: 'board.motorShield.description',
    geometry: { kind: 'shield', params: { variant: 'motor' } },
    holes: s.holes,
    connectionGroups: s.groups(),
    fitted: s.fitted,
  });
}

/**
 * The motor shield: two L293D-style drivers and a 74HC595-style latch for
 * four DC motors (M1–M4) or two steppers (M1+M2, M3+M4), two servo headers on
 * D10 and D9, and EXT_PWR for the motors' own supply. `AFMotor.h` drives it.
 */
export const motorShield: BoardDefinition = buildMotorShield();

// ---------------------------------------------------------------------------
// LCD keypad shield (#280)
// ---------------------------------------------------------------------------

/**
 * The keypad's resistor ladder, as on the common shield: a 2 kΩ pull-up on
 * A0, then 330 Ω, 620 Ω, 1 kΩ and 3.3 kΩ. RIGHT shorts A0 to ground (0),
 * UP reads about 145, DOWN 329, LEFT 505 and SELECT 741; none pressed, 1023.
 */
export const KEYPAD_LADDER = { pullUp: 2000, steps: [330, 620, 1000, 3300] } as const;
/** The keypad's buttons, RIGHT (nearest A0) first. */
export const KEYPAD_BUTTONS = ['right', 'up', 'down', 'left', 'select'] as const;

function buildLcdKeypadShield(): BoardDefinition {
  const s = new ShieldLayout();
  // The 1602 LCD in 4-bit mode: RS D8, E D9, D4–D7 on D4–D7, R/W to ground.
  s.fit(
    'lcd',
    lcd1602,
    -9,
    -17,
    {
      vss: 'GND',
      vdd: '5V',
      v0: 'V0',
      rs: 'D8',
      rw: 'GND',
      e: 'D9',
      d4: 'D4',
      d5: 'D5',
      d6: 'D6',
      d7: 'D7',
      a: '5V',
      k: 'GND',
    },
    { colour: 'blue' },
  );
  // The contrast trimmer: V0 near ground for clear characters.
  s.fit(
    'contrast',
    potentiometer,
    10,
    -2,
    { '1': '5V', wiper: 'V0', '2': 'GND' },
    {
      resistance: 10e3,
      wiper: 0.85,
    },
  );
  // The ladder: 2 kΩ from 5 V to A0, then a resistor between each button's node.
  s.fit('r-pull', resistor, -9, -7, { '1': '5V', '2': 'A0' }, { resistance: KEYPAD_LADDER.pullUp });
  const nodes = ['A0', 'K1', 'K2', 'K3', 'K4'];
  KEYPAD_LADDER.steps.forEach((r, i) =>
    s.fit(
      `r-${i + 1}`,
      resistor,
      -9,
      -9 - 2 * i,
      { '1': nodes[i]!, '2': nodes[i + 1]! },
      {
        resistance: r,
      },
    ),
  );
  // Five buttons along the near edge, each from its node to ground.
  KEYPAD_BUTTONS.forEach((button, i) =>
    s.fit(`key-${button}`, pushButton, -10 + 4 * i, -1, {
      '1': nodes[i]!,
      '1b': nodes[i]!,
      '2': 'GND',
      '2b': 'GND',
    }),
  );
  return defineShield({
    id: 'lcd-keypad-shield',
    nameKey: 'board.lcdKeypadShield.name',
    descriptionKey: 'board.lcdKeypadShield.description',
    geometry: { kind: 'shield', params: { variant: 'lcdKeypad' } },
    holes: s.holes,
    connectionGroups: s.groups(),
    fitted: s.fitted,
  });
}

/**
 * The LCD keypad shield: a 16 × 2 LCD on D4–D9 (`LiquidCrystal lcd(8, 9, 4,
 * 5, 6, 7)`) and five buttons on one analogue Pin, A0, through a resistor
 * ladder, so `analogRead(A0)` tells them apart.
 */
export const lcdKeypadShield: BoardDefinition = buildLcdKeypadShield();

// ---------------------------------------------------------------------------
// Sensor shield (#280)
// ---------------------------------------------------------------------------

/** Each digital Pin's G/V/S column sits under its header Pin, at the same x. */
const DIGITAL_X: readonly (readonly [string, number])[] = [
  ...[13, 12, 11, 10, 9, 8].map((n, i) => [`D${n}`, i] as const),
  ...[7, 6, 5, 4, 3, 2, 1, 0].map((n, i) => [`D${n}`, 7 + i] as const),
];
const ANALOG_X: readonly (readonly [string, number])[] = [0, 1, 2, 3, 4, 5].map(
  (n, i) => [`A${n}`, 9 + i] as const,
);

function buildSensorShield(): BoardDefinition {
  const s = new ShieldLayout();
  // A column of three under each Pin: Signal nearest the header, then V (5 V), then G.
  for (const [pin, x] of DIGITAL_X) {
    s.hole(`${pin}-s`, x, -16, pin, PIN_TOP);
    s.hole(`${pin}-v`, x, -15, '5V', PIN_TOP);
    s.hole(`${pin}-g`, x, -14, 'GND', PIN_TOP);
  }
  for (const [pin, x] of ANALOG_X) {
    s.hole(`${pin}-s`, x, -3, pin, PIN_TOP);
    s.hole(`${pin}-v`, x, -4, '5V', PIN_TOP);
    s.hole(`${pin}-g`, x, -5, 'GND', PIN_TOP);
  }
  return defineShield({
    id: 'sensor-shield',
    nameKey: 'board.sensorShield.name',
    descriptionKey: 'board.sensorShield.description',
    geometry: { kind: 'shield', params: { variant: 'sensor' } },
    holes: s.holes,
    connectionGroups: s.groups(),
  });
}

/**
 * The sensor shield: every digital and analogue Pin brought out as a G/V/S
 * column of three, so a servo or a three-wire sensor module plugs straight in.
 */
export const sensorShield: BoardDefinition = buildSensorShield();

/** Every Shield, in Board-list order (#267, #280). */
export const shieldBoards: readonly BoardDefinition[] = [
  prototypingShield,
  motorShield,
  lcdKeypadShield,
  sensorShield,
];
