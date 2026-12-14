import type { LibrarySchematic } from './library';
import type { ComponentDefinition, PinDefinition, PrimitiveDefinition } from './types';

/**
 * More switch styles (#289, ADR-0094): a 1-pole 12-way rotary selector, a
 * BCD thumbwheel switch, an alarm pressure mat, a latching emergency stop and
 * a footswitch. All generic look-alikes.
 *
 * Each is real switch contacts in the Circuit, worked by a Stimulus you set
 * during a Run, on the Bench (a click, a drag or the wheel) or in the
 * Properties panel (its keyboard route): the selector's and the thumbwheel's
 * position is a number, the mat and the pedal are held down, and the
 * emergency stop latches until it is pressed again (twisted out, on the real
 * one). Each has a contact rating: more current than that damages its
 * contacts, which then stay open.
 */

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

const pin = (id: string, name: string, nameKey: string, x: number, z = 0): PinDefinition => ({
  id,
  name,
  nameKey,
  offset: { x, z },
});
/** A Pin named by the label printed or stamped beside it ("7 pin"). */
const labelled = (id: string, name: string, x: number, z = 0) =>
  pin(id, name, 'pin.mcu.labelled', x, z);

/** Resistance of a closed contact, in series with the contacts so their current can be rated (Ω). */
const CONTACT = 0.005;

const contact = (id: string, a: string, b: string, resistance = CONTACT): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

// ---------------------------------------------------------------------------
// Rotary selector switch, 1 pole 12 ways
// ---------------------------------------------------------------------------

/** Ways of the rotary selector. */
export const SELECTOR_WAYS = 12;
/** The selector's knob turns this far per way (degrees). */
export const SELECTOR_STEP_DEGREES = 30;
/** Its contact rating (A): a small wafer switch's. */
export const SELECTOR_MAX_CURRENT = 0.15;

/**
 * Where each way's solder tag ends, in Holes from the centre of the switch: on
 * a circle six Holes across, every 30°, clockwise from the back (−z), each
 * rounded to the grid. Way 1 is at the back; the pole's tag sits just inside,
 * between ways 12 and 1.
 */
export const SELECTOR_TAGS: readonly (readonly [x: number, z: number])[] = Array.from(
  { length: SELECTOR_WAYS },
  (_, i) => {
    const a = (i * SELECTOR_STEP_DEGREES * Math.PI) / 180;
    return [Math.round(6 * Math.sin(a)) || 0, Math.round(-6 * Math.cos(a)) || 0] as const;
  },
);
export const SELECTOR_POLE_TAG = [-1, -5] as const;

/**
 * A 1-pole 12-way rotary selector switch (a wafer switch): its knob joins the
 * pole (C) to one of twelve ways at a time, break before make. It stands on
 * the Bench, shaft up, with its solder tags bent out around it.
 */
export const rotarySelectorSwitch: ComponentDefinition = {
  id: 'rotary-selector-switch',
  ...names('rotarySelectorSwitch'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'rotarySelector' },
  mount: 'bench',
  terminalHeight: 3,
  pins: [
    pin('com', 'C', 'pin.common', SELECTOR_POLE_TAG[0], SELECTOR_POLE_TAG[1]),
    ...SELECTOR_TAGS.map(([x, z], i) => labelled(`p${i + 1}`, String(i + 1), x, z)),
  ],
  settings: {},
  stimuli: {
    // Which way the knob points: 1 to 12.
    position: { type: 'number', unit: '', default: 1, min: 1, max: SELECTOR_WAYS, step: 1 },
  },
  electrical: [
    contact('wiper', 'com', '#w'),
    ...Array.from({ length: SELECTOR_WAYS }, (_, i): PrimitiveDefinition => ({
      id: `way${i + 1}`,
      kind: 'switch',
      terminals: ['#w', `p${i + 1}`],
      closed: i === 0 ? 1 : 0,
      stimulus: 'position',
      closedAt: [i + 1],
    })),
  ],
  ratings: { maxCurrent: SELECTOR_MAX_CURRENT, ratedPrimitive: 'wiper', whenDamaged: 'open' },
};

// ---------------------------------------------------------------------------
// BCD thumbwheel switch
// ---------------------------------------------------------------------------

/** The four BCD outputs, each closed to C for the digits with that bit set. */
export const BCD_BITS = [1, 2, 4, 8] as const;
/** Its contact rating (A). */
export const THUMBWHEEL_MAX_CURRENT = 0.1;

/** The digits 0–9 with `bit` set. */
export const digitsWithBit = (bit: number): number[] =>
  Array.from({ length: 10 }, (_, d) => d).filter((d) => (d & bit) !== 0);

/**
 * A BCD thumbwheel switch: one digit, 0 to 9, set by its + and − buttons (or
 * its wheel). Outputs 1, 2, 4 and 8 join C for each bit of the digit that is
 * 1, so 6 joins 2 and 4. Its five pins sit in a row on the breadboard.
 */
export const bcdThumbwheel: ComponentDefinition = {
  id: 'bcd-thumbwheel',
  ...names('bcdThumbwheel'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'bcdThumbwheel' },
  pins: [
    pin('c', 'C', 'pin.common', 0),
    ...BCD_BITS.map((bit, i) => labelled(`b${bit}`, String(bit), i + 1)),
  ],
  settings: {},
  stimuli: {
    digit: { type: 'number', unit: '', default: 0, min: 0, max: 9, step: 1 },
  },
  electrical: [
    contact('common', 'c', '#c'),
    ...BCD_BITS.map((bit): PrimitiveDefinition => ({
      id: `bit${bit}`,
      kind: 'switch',
      terminals: ['#c', `b${bit}`],
      closed: 0,
      stimulus: 'digit',
      closedAt: digitsWithBit(bit),
    })),
  ],
  ratings: { maxCurrent: THUMBWHEEL_MAX_CURRENT, ratedPrimitive: 'common', whenDamaged: 'open' },
};

// ---------------------------------------------------------------------------
// Pressure mat
// ---------------------------------------------------------------------------

/** The mat's contact rating (A). */
export const PRESSURE_MAT_MAX_CURRENT = 0.5;

/**
 * An alarm pressure mat: two foil sheets that touch when someone stands on
 * it. Its alarm pair (A1, A2) is open until stood on; its tamper pair (T1,
 * T2) is a loop that is always closed, so an alarm panel knows if the cable
 * is cut. It lies on the Bench, its four-core cable in a terminal block.
 */
export const pressureMat: ComponentDefinition = {
  id: 'pressure-mat',
  ...names('pressureMat'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'pressureMat' },
  mount: 'bench',
  pins: [
    labelled('a1', 'A1', 0),
    labelled('a2', 'A2', 2),
    labelled('t1', 'T1', 4),
    labelled('t2', 'T2', 6),
  ],
  settings: {},
  stimuli: { pressed: { type: 'boolean', default: false } },
  electrical: [
    contact('foil', 'a1', '#a', 0.2),
    { id: 'mat', kind: 'switch', terminals: ['#a', 'a2'], closed: 0, stimulus: 'pressed' },
    // The tamper loop: a wire round the mat and back.
    contact('tamper', 't1', 't2', 0.5),
  ],
  ratings: { maxCurrent: PRESSURE_MAT_MAX_CURRENT, ratedPrimitive: 'foil', whenDamaged: 'open' },
};

// ---------------------------------------------------------------------------
// Emergency stop
// ---------------------------------------------------------------------------

/** The emergency stop's contact rating (A). */
export const EMERGENCY_STOP_MAX_CURRENT = 10;

/**
 * An emergency stop: a red mushroom button on a yellow box. Its contacts (11
 * and 12) are normally closed; a press opens them and the button latches
 * down, so the machine stays stopped until someone twists it out. A wire
 * that breaks also stops the machine: that is why it is normally closed.
 */
export const emergencyStop: ComponentDefinition = {
  id: 'emergency-stop',
  ...names('emergencyStop'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'emergencyStop' },
  mount: 'bench',
  pins: [labelled('11', '11', 0), labelled('12', '12', 4)],
  settings: {},
  // Latched down: pressed once, it stays pressed until released.
  stimuli: { stopped: { type: 'boolean', default: false } },
  electrical: [
    contact('contacts', '11', '#c'),
    {
      id: 'nc',
      kind: 'switch',
      terminals: ['#c', '12'],
      closed: 1,
      stimulus: 'stopped',
      invert: true,
    },
  ],
  ratings: {
    maxCurrent: EMERGENCY_STOP_MAX_CURRENT,
    ratedPrimitive: 'contacts',
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// Footswitch
// ---------------------------------------------------------------------------

/** The footswitch's contact rating (A). */
export const FOOTSWITCH_MAX_CURRENT = 10;

/**
 * A footswitch: a pedal with a changeover microswitch inside. C joins NC
 * until the pedal is pressed, then NO while it is held down (momentary).
 */
export const footswitch: ComponentDefinition = {
  id: 'footswitch',
  ...names('footswitch'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'footswitch' },
  mount: 'bench',
  pins: [
    pin('com', 'C', 'pin.common', 0),
    pin('no', 'NO', 'pin.normallyOpen', 3),
    pin('nc', 'NC', 'pin.normallyClosed', 6),
  ],
  settings: {},
  stimuli: { pressed: { type: 'boolean', default: false } },
  electrical: [
    contact('contacts', 'com', '#c'),
    { id: 'make', kind: 'switch', terminals: ['#c', 'no'], closed: 0, stimulus: 'pressed' },
    {
      id: 'break',
      kind: 'switch',
      terminals: ['#c', 'nc'],
      closed: 1,
      stimulus: 'pressed',
      invert: true,
    },
  ],
  ratings: { maxCurrent: FOOTSWITCH_MAX_CURRENT, ratedPrimitive: 'contacts', whenDamaged: 'open' },
};

export const switchPartComponents: readonly ComponentDefinition[] = [
  rotarySelectorSwitch,
  bcdThumbwheel,
  pressureMat,
  emergencyStop,
  footswitch,
];

/** How each switch is drawn on the schematic (#289): a switch block with its designator. */
export const SWITCH_PART_SCHEMATIC: Readonly<Record<string, LibrarySchematic>> = {
  'rotary-selector-switch': { block: { name: '1P12T', dip: false }, prefix: 'SW' },
  'bcd-thumbwheel': { block: { name: 'BCD 8421', dip: false }, prefix: 'SW' },
  'pressure-mat': { block: { name: 'MAT', dip: false }, prefix: 'SW' },
  'emergency-stop': { block: { name: 'E-STOP', dip: false }, prefix: 'S' },
  footswitch: { block: { name: 'FOOT', dip: false }, prefix: 'SW' },
};
