import type { LibrarySchematic } from './library';
import type {
  ComponentDefinition,
  PinDefinition,
  PrimitiveDefinition,
  StimulusSchema,
} from './types';

/**
 * Input parts (#242, ADR-0094): three membrane keypads, a KY-040-style rotary
 * encoder with a push switch, an analog joystick module, a 5-way navigation
 * switch, an MPR121-style 12-pad capacitive touch board on I2C and an AD
 * keypad (five buttons on one analog wire). All generic look-alikes.
 *
 * Every key, pad and button is a Stimulus you press during a Run, on the
 * Bench or in the Properties panel (ADR-0024, ADR-0028), and every switch is
 * a real switch in the Circuit: a keypad is a row-and-column matrix with no
 * diodes, so a Program scans it and three keys pressed in an L show a fourth
 * that isn't (ghosting), as on the real thing.
 */

const BOOL: StimulusSchema = { type: 'boolean', default: false };

const pin = (id: string, name: string, nameKey: string, x: number, z = 0): PinDefinition => ({
  id,
  name,
  nameKey,
  offset: { x, z },
});
/** A Pin named by its label on the part ("R1 pin", "CLK pin"). */
const labelled = (id: string, name: string, x: number, z = 0) =>
  pin(id, name, 'pin.mcu.labelled', x, z);

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

// ---------------------------------------------------------------------------
// Membrane keypads
// ---------------------------------------------------------------------------

/** The Stimulus that presses the key with this legend: `key1`, `keyA`, `keyStar`, `keyHash`. */
export function keyStimulus(legend: string): string {
  if (legend === '*') return 'keyStar';
  if (legend === '#') return 'keyHash';
  return `key${legend}`;
}

/** The legend a key Stimulus presses (`keyStar` → `*`), or null for another Stimulus. */
export function keyLegend(stimulus: string): string | null {
  if (stimulus === 'keyStar') return '*';
  if (stimulus === 'keyHash') return '#';
  const match = /^key([0-9A-D])$/.exec(stimulus);
  return match ? match[1]! : null;
}

/** The legends of each keypad, row by row, as printed on its keys. */
export const KEYPAD_LAYOUTS = {
  '4x4': ['123A', '456B', '789C', '*0#D'],
  '3x4': ['123', '456', '789', '*0#'],
  '1x4': ['1234'],
} as const;
export type KeypadLayout = keyof typeof KEYPAD_LAYOUTS;

/**
 * A membrane keypad lying on the Bench, its ribbon ending in a female
 * connector you plug jumper Wires into. Each key joins its row line to its
 * column line while pressed. The 1×4 has one row: its common line.
 */
function keypad(id: string, key: string, layout: KeypadLayout): ComponentDefinition {
  const rows = KEYPAD_LAYOUTS[layout];
  const cols = rows[0]!.length;
  const single = rows.length === 1;
  const rowPins = single
    ? [pin('com', 'COM', 'pin.common', 0)]
    : rows.map((_, r) => labelled(`r${r + 1}`, `R${r + 1}`, r));
  const colPins = Array.from({ length: cols }, (_, c) =>
    single
      ? labelled(`k${c + 1}`, `K${c + 1}`, c + 1)
      : labelled(`c${c + 1}`, `C${c + 1}`, rows.length + c),
  );
  const stimuli: Record<string, StimulusSchema> = {};
  const electrical: PrimitiveDefinition[] = [];
  rows.forEach((legends, r) => {
    [...legends].forEach((legend, c) => {
      const name = keyStimulus(legend);
      stimuli[name] = BOOL;
      electrical.push({
        id: `s${r + 1}${c + 1}`,
        kind: 'switch',
        terminals: [rowPins[r]!.id, colPins[c]!.id],
        closed: 0,
        stimulus: name,
      });
    });
  });
  return {
    id,
    ...names(key),
    category: 'switch',
    group: 'switches',
    geometry: { kind: 'membraneKeypad', params: { layout } },
    // Too big for a breadboard: it lies beside it, wired to its connector (ADR-0094).
    mount: 'bench',
    headers: 'sockets',
    pins: [...rowPins, ...colPins],
    settings: {},
    stimuli,
    electrical,
  };
}

/** A 4×4 membrane keypad: 0–9, A–D, * and #, on 8 wires (R1–R4, C1–C4). */
export const keypad4x4 = keypad('keypad-4x4', 'keypad4x4', '4x4');
/** A 3×4 membrane keypad: a phone's 0–9, * and #, on 7 wires (R1–R4, C1–C3). */
export const keypad3x4 = keypad('keypad-3x4', 'keypad3x4', '3x4');
/** A 1×4 membrane keypad: four keys sharing one common wire. */
export const keypad1x4 = keypad('keypad-1x4', 'keypad1x4', '1x4');

// ---------------------------------------------------------------------------
// KY-040-style rotary encoder
// ---------------------------------------------------------------------------

/** One click of the encoder's knob: 20 detents a turn (degrees). */
export const ENCODER_DETENT = 18;
/** Its on-board pull-ups on CLK and DT (Ω). There is none on SW. */
export const ENCODER_PULLUP = 10_000;

/**
 * A KY-040-style rotary encoder module: 20 clicks a turn, one full cycle of
 * its two quadrature outputs (CLK and DT) per click, and a push switch on SW.
 * CLK and DT have 10 kΩ pull-ups to + on the module; SW has none, so a board
 * reads it with INPUT_PULLUP.
 */
export const rotaryEncoder: ComponentDefinition = {
  id: 'rotary-encoder',
  ...names('rotaryEncoder'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'rotaryEncoder' },
  pins: [
    labelled('clk', 'CLK', 0),
    labelled('dt', 'DT', 1),
    labelled('sw', 'SW', 2),
    pin('vcc', '+', 'pin.supply', 3),
    pin('gnd', 'GND', 'pin.ground', 4),
  ],
  settings: {},
  stimuli: {
    // The knob's angle from where the Run started: one click every 18°.
    turn: {
      type: 'number',
      unit: '°',
      default: 0,
      min: -3600,
      max: 3600,
      step: ENCODER_DETENT,
    },
    pressed: BOOL,
  },
  electrical: [
    { id: 'pullClk', kind: 'resistor', terminals: ['vcc', 'clk'], resistance: ENCODER_PULLUP },
    { id: 'pullDt', kind: 'resistor', terminals: ['vcc', 'dt'], resistance: ENCODER_PULLUP },
    { id: 'push', kind: 'switch', terminals: ['sw', 'gnd'], closed: 0, stimulus: 'pressed' },
    {
      id: 'encoder',
      kind: 'digitalBlock',
      logic: 'rotaryEncoder',
      inputs: {},
      // Each contact pulls its line to the common (GND) as the knob turns.
      outputs: {
        clk: { terminal: 'clk', type: 'openDrain' },
        dt: { terminal: 'dt', type: 'openDrain' },
      },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 1,
      params: { detent: ENCODER_DETENT },
    },
  ],
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// Analog joystick module
// ---------------------------------------------------------------------------

/** Each axis's potentiometer (Ω). */
export const JOYSTICK_POT = 10_000;

/** One axis: a 10 kΩ track from + to GND, its wiper on `out`, moved by `stimulus` (−100 to 100 %). */
function axis(out: string, stimulus: string): PrimitiveDefinition[] {
  const half = JOYSTICK_POT / 2;
  const slope = half / 100;
  const end = { min: 1, max: JOYSTICK_POT - 1 };
  return [
    {
      id: `${out}Top`,
      kind: 'resistor',
      terminals: ['vcc', out],
      resistance: half,
      response: { stimulus, curve: { type: 'linear', r0: half, slope: -slope, ...end } },
    },
    {
      id: `${out}Bottom`,
      kind: 'resistor',
      terminals: [out, 'gnd'],
      resistance: half,
      response: { stimulus, curve: { type: 'linear', r0: half, slope, ...end } },
    },
  ];
}

const STICK: StimulusSchema = {
  type: 'number',
  unit: '%',
  default: 0,
  min: -100,
  max: 100,
  step: 1,
};

/**
 * A thumb joystick module: two 10 kΩ potentiometers (left–right on VRx,
 * down–up on VRy), at half the supply when centred, and a push switch on SW
 * (to GND; no pull-up, so use INPUT_PULLUP). It springs back to the centre
 * when you let go of it on the Bench.
 */
export const joystickModule: ComponentDefinition = {
  id: 'joystick-module',
  ...names('joystickModule'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'joystickModule' },
  pins: [
    pin('gnd', 'GND', 'pin.ground', 0),
    pin('vcc', '+5V', 'pin.supply', 1),
    labelled('vrx', 'VRx', 2),
    labelled('vry', 'VRy', 3),
    labelled('sw', 'SW', 4),
  ],
  settings: {},
  stimuli: { stickX: STICK, stickY: STICK, pressed: BOOL },
  electrical: [
    ...axis('vrx', 'stickX'),
    ...axis('vry', 'stickY'),
    { id: 'push', kind: 'switch', terminals: ['sw', 'gnd'], closed: 0, stimulus: 'pressed' },
  ],
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// 5-way navigation switch
// ---------------------------------------------------------------------------

/** The navigation switch's five directions, in Pin order, with their Stimuli. */
export const NAV_DIRECTIONS = [
  ['up', 'UP', 'navUp'],
  ['down', 'DWN', 'navDown'],
  ['left', 'LFT', 'navLeft'],
  ['right', 'RHT', 'navRight'],
  ['mid', 'MID', 'navCentre'],
] as const;

/**
 * A 5-way navigation switch module: a small stick that you push up, down,
 * left or right, or press in the middle. Each direction joins its Pin to COM.
 */
export const navSwitch: ComponentDefinition = {
  id: 'nav-switch',
  ...names('navSwitch'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'navSwitch' },
  pins: [
    pin('com', 'COM', 'pin.common', 0),
    ...NAV_DIRECTIONS.map(([id, name], i) => labelled(id, name, i + 1)),
  ],
  settings: {},
  stimuli: Object.fromEntries(NAV_DIRECTIONS.map(([, , stimulus]) => [stimulus, BOOL])),
  electrical: NAV_DIRECTIONS.map(([id, , stimulus]) => ({
    id: `s${id}`,
    kind: 'switch',
    terminals: [id, 'com'],
    closed: 0,
    stimulus,
  })),
};

// ---------------------------------------------------------------------------
// MPR121-style capacitive touch board
// ---------------------------------------------------------------------------

/** I2C addresses the touch board can be set to (by its ADDR jumper). */
export const TOUCH_ADDRESSES = ['0x5A', '0x5B', '0x5C', '0x5D'] as const;
/** Touch electrodes on the board, numbered 0–11 on the pads. */
export const TOUCH_PADS = 12;
/** The board's I2C pull-ups (Ω). */
export const TOUCH_PULLUP = 10_000;

/**
 * A 12-pad capacitive touch board with an MPR121-style controller on I2C
 * (address 0x5A, or 0x5B–0x5D by its ADDR jumper). Touching a pad is a
 * Stimulus; IRQ (open drain, active low) goes low when any pad changes and
 * back once the board reads the touch status. 3.3 V only.
 */
export const touchKeypad: ComponentDefinition = {
  id: 'touch-keypad-mpr121',
  ...names('touchKeypad'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'touchKeypad' },
  mount: 'bench',
  headers: 'pins',
  pins: [
    pin('vcc', '3.3V', 'pin.supply', 0),
    labelled('irq', 'IRQ', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    pin('gnd', 'GND', 'pin.ground', 4),
  ],
  settings: {
    address: { type: 'enum', options: TOUCH_ADDRESSES, default: '0x5A' },
  },
  stimuli: Object.fromEntries(Array.from({ length: TOUCH_PADS }, (_, i) => [`touch${i}`, BOOL])),
  electrical: [
    // About 30 µA running: the controller is tiny.
    { id: 'draw', kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: 100e3 },
    { id: 'pullupSda', kind: 'resistor', terminals: ['vcc', 'sda'], resistance: TOUCH_PULLUP },
    { id: 'pullupScl', kind: 'resistor', terminals: ['vcc', 'scl'], resistance: TOUCH_PULLUP },
    { id: 'pullupIrq', kind: 'resistor', terminals: ['vcc', 'irq'], resistance: TOUCH_PULLUP },
    {
      id: 'controller',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: { irq: { terminal: 'irq', type: 'openDrain' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {
        address: {
          lookup: 'address',
          table: { '0x5A': 0x5a, '0x5B': 0x5b, '0x5C': 0x5c, '0x5D': 0x5d },
        },
        // I2C_DEVICE_KINDS.mpr121
        device: 2,
      },
    },
  ],
  // Runs on 1.71–3.6 V. The damage line sits a little above, so 3.3 V stays
  // out of the 80 % warning band, while 5 V or a reversed supply damages it.
  ratings: { maxVoltage: 4.2, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// AD keypad
// ---------------------------------------------------------------------------

/** The AD keypad's pull-up and the ladder resistors between its buttons (Ω). */
export const AD_KEYPAD_LADDER = { pullup: 2000, steps: [330, 620, 1000, 3300] } as const;

/**
 * An AD keypad: five buttons on one analog wire. OUT is pulled up to VCC
 * through 2 kΩ; each button pulls it towards GND through a longer stretch of
 * a resistor ladder, so each gives its own voltage (about 0, 0.7, 1.6, 2.5 and
 * 3.6 V on 5 V) and `analogRead` tells them apart. With two pressed, the one
 * nearest the start of the ladder wins, as on the real one.
 */
export const adKeypad: ComponentDefinition = {
  id: 'ad-keypad',
  ...names('adKeypad'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'adKeypad' },
  pins: [
    labelled('out', 'OUT', 0),
    pin('vcc', 'VCC', 'pin.supply', 1),
    pin('gnd', 'GND', 'pin.ground', 2),
  ],
  settings: {},
  stimuli: Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`button${n}`, BOOL])),
  electrical: [
    { id: 'pullup', kind: 'resistor', terminals: ['vcc', 'out'], resistance: 2000 },
    { id: 's1', kind: 'switch', terminals: ['out', 'gnd'], closed: 0, stimulus: 'button1' },
    ...AD_KEYPAD_LADDER.steps.flatMap((r, i): PrimitiveDefinition[] => [
      {
        id: `r${i + 1}`,
        kind: 'resistor',
        terminals: [i === 0 ? 'out' : `#n${i}`, `#n${i + 1}`],
        resistance: r,
      },
      {
        id: `s${i + 2}`,
        kind: 'switch',
        terminals: [`#n${i + 1}`, 'gnd'],
        closed: 0,
        stimulus: `button${i + 2}`,
      },
    ]),
  ],
  referencePin: 'gnd',
};

export const inputPartComponents: readonly ComponentDefinition[] = [
  keypad4x4,
  keypad3x4,
  keypad1x4,
  rotaryEncoder,
  joystickModule,
  navSwitch,
  touchKeypad,
  adKeypad,
];

/** How each input part is drawn on the schematic (#242). */
export const INPUT_SCHEMATIC: Readonly<Record<string, LibrarySchematic>> = {
  'keypad-4x4': { block: { name: 'KEYPAD 4x4', dip: false }, prefix: 'SW' },
  'keypad-3x4': { block: { name: 'KEYPAD 3x4', dip: false }, prefix: 'SW' },
  'keypad-1x4': { block: { name: 'KEYPAD 1x4', dip: false }, prefix: 'SW' },
  'rotary-encoder': { block: { name: 'ENCODER', dip: false }, prefix: 'SW' },
  'joystick-module': { block: { name: 'JOYSTICK', dip: false }, prefix: 'U' },
  'nav-switch': { block: { name: '5-WAY', dip: false }, prefix: 'SW' },
  'touch-keypad-mpr121': { block: { name: 'MPR121', dip: false }, prefix: 'U' },
  'ad-keypad': { block: { name: 'AD KEYPAD', dip: false }, prefix: 'SW' },
};
