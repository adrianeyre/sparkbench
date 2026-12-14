import type {
  ComponentDefinition,
  Param,
  PinDefinition,
  PrimitiveDefinition,
  ProtectionDefinition,
} from './types';

/**
 * Household wiring Components (#192-#196, #198, #202; ADR-0067): a Mains
 * supply, lamps and wall switches, sockets, plugs, appliances, protective
 * devices, a consumer unit, motors and transformers, and an electricity
 * meter. They sit on the Bench beside the breadboard (`mount: 'bench'`), with
 * screw terminals that Wires connect to, and are built from the same closed
 * primitive set as every other Component (ADR-0005). Nothing here is a real
 * wiring regulation or plug shape: it is a simulation, never a guide to
 * working on real mains.
 *
 * Wire colours follow the harmonised colours: brown live, blue neutral and
 * green-and-yellow earth (`MAINS_WIRE_COLOURS`).
 */

/**
 * How high a household Component's screw terminals stand above the Bench top
 * (mm), where Wire ends land: every Bench Component's terminals unless its
 * definition says otherwise (`terminalHeight`).
 */
export const TERMINAL_HEIGHT = 6;

/** Default Wire colour for a Wire starting at a live, neutral or earth terminal. */
export const MAINS_WIRE_COLOURS = { live: 'brown', neutral: 'blue', earth: 'greenYellow' } as const;

/** The supply's two choices (#192): 230 V at 50 Hz, or 120 V at 60 Hz. */
export const MAINS_SUPPLIES = ['230V50Hz', '120V60Hz'] as const;
export const MAINS_RMS: Readonly<Record<(typeof MAINS_SUPPLIES)[number], number>> = {
  '230V50Hz': 230,
  '120V60Hz': 120,
};
/** The supply's loop impedance (Ω): what limits a dead short to a few hundred amps. */
export const MAINS_SOURCE_RESISTANCE = 0.35;
/** The neutral–earth link at the supply (Ω). */
export const MAINS_EARTH_LINK = 0.5;
/** Resistance of a closed contact or a sense element in series with the load (Ω). */
const SENSE = 0.005;
/** Lamp and appliance ratings are for 230 V or 120 V. */
export const RATED_VOLTAGES = ['230', '120'] as const;
const V_SQUARED: Readonly<Record<string, number>> = { '230': 230 * 230, '120': 120 * 120 };
/** Lamp wattages (#193). */
export const LAMP_WATTAGES = [25, 40, 60, 75, 100] as const;
/** Plug fuse ratings (#195), A. */
export const PLUG_FUSES = [3, 5, 13] as const;
/** MCB ratings (#196), A. */
export const MCB_RATINGS = [6, 10, 16, 20, 32, 40] as const;
/** Extension lead ratings (#195), A. */
export const LEAD_RATINGS = [10, 13] as const;
/** An RCD's trip current (A). */
export const RCD_THRESHOLD = 0.03;
/** The test button's resistor (Ω): about 100 mA at 230 V and 55 mA at 120 V, both above 30 mA. */
export const RCD_TEST_RESISTANCE = 2200;
/** An appliance's insulation between its live parts and its metal case (Ω). */
const INSULATION = 10e6;

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

/** Screw terminals in a row, `spacing` Holes apart; `z` puts a second row behind the first. */
function terminals(
  list: readonly (readonly [id: string, nameKey: string])[],
  spacing = 3,
  z = 0,
  start = 0,
): PinDefinition[] {
  return list.map(([id, nameKey], i) => ({
    id,
    name: id,
    nameKey: `pin.${nameKey}`,
    offset: { x: start + i * spacing, z },
  }));
}

const resistor = (id: string, a: string, b: string, resistance: Param): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

const closedSwitch = (
  id: string,
  a: string,
  b: string,
  closed: Param = 1,
): PrimitiveDefinition => ({
  id,
  kind: 'switch',
  terminals: [a, b],
  closed,
});

const geometry = (style: string, params: Readonly<Record<string, number | string>> = {}) => ({
  kind: 'household',
  params: { style, ...params },
});

// ---------------------------------------------------------------------------
// #192: the Mains supply
// ---------------------------------------------------------------------------

/**
 * The source every household Circuit starts from: live, neutral and earth
 * terminals, 230 V at 50 Hz or 120 V at 60 Hz. Neutral is joined to earth at
 * the supply, as it is at a substation, so a fault to earth returns there.
 * Its **Switch on** Setting makes a power cut when unticked (#201).
 */
export const mainsSupply: ComponentDefinition = {
  id: 'mains-supply',
  ...names('mainsSupply'),
  category: 'source',
  group: 'household',
  mount: 'bench',
  geometry: geometry('mainsSupply'),
  pins: terminals([
    ['L', 'live'],
    ['N', 'neutral'],
    ['E', 'earth'],
  ]),
  settings: {
    supply: { type: 'enum', options: MAINS_SUPPLIES, default: '230V50Hz' },
    // Unticked, the supply is off: a power cut (#201).
    on: { type: 'boolean', default: true },
  },
  electrical: [
    {
      id: 'source',
      kind: 'voltageSource',
      terminals: ['#l', 'N'],
      voltage: 0,
      seriesResistance: MAINS_SOURCE_RESISTANCE,
      sine: {
        amplitude: {
          lookup: 'supply',
          table: { '230V50Hz': 230 * Math.SQRT2, '120V60Hz': 120 * Math.SQRT2 },
        },
        frequency: { lookup: 'supply', table: { '230V50Hz': 50, '120V60Hz': 60 } },
      },
    },
    // The supply's own switch: open is a power cut (#201).
    closedSwitch('switch', '#l', 'L', { flag: 'on' }),
    resistor('earthLink', 'N', 'E', MAINS_EARTH_LINK),
  ],
  mains: { supply: { live: 'L', neutral: 'N', earth: 'E' } },
};

// ---------------------------------------------------------------------------
// #193: lamps and wall switches
// ---------------------------------------------------------------------------

/**
 * The bulbs a lamp holder takes (#291): a plain filament (the default, as
 * before), a halogen, a compact fluorescent (CFL) and an LED. The wattage is
 * the filament lamp it matches: a "60 W" LED gives a 60 W lamp's light.
 */
export const BULB_TYPES = ['incandescent', 'halogen', 'cfl', 'led'] as const;
export type BulbType = (typeof BULB_TYPES)[number];
const byBulb = (table: Readonly<Record<BulbType, number>>): Param => ({ lookup: 'bulb', table });

/** The power each bulb draws for the same light, as a fraction of a filament lamp's. */
export const BULB_DRAW: Readonly<Record<BulbType, number>> = {
  incandescent: 1,
  halogen: 0.72,
  cfl: 0.25,
  led: 0.15,
};
/** Each bulb's power factor: a CFL's and a cheap LED's driver draws current out of step. */
export const BULB_POWER_FACTOR: Readonly<Record<BulbType, number>> = {
  incandescent: 1,
  halogen: 1,
  cfl: 0.55,
  led: 0.5,
};
/** A cold filament's resistance over its hot resistance: why a lamp draws an inrush. */
export const BULB_COLD_RESISTANCE: Readonly<Record<BulbType, number>> = {
  incandescent: 1 / 12,
  halogen: 1 / 14,
  cfl: 1,
  led: 1,
};
/** Each bulb's warm-up time constant (s): a CFL takes a minute or so to reach full light. */
export const BULB_WARM_UP: Readonly<Record<BulbType, number>> = {
  incandescent: 0.05,
  halogen: 0.03,
  cfl: 30,
  led: 0,
};
/** A driver's drop-out, as a fraction of the bulb's rated voltage (0: a filament, which dims). */
export const BULB_DROP_OUT: Readonly<Record<BulbType, number>> = {
  incandescent: 0,
  halogen: 0,
  cfl: 0.85,
  led: 0.75,
};
/** Series resistance of a driver's input (its fuse resistor), which limits the inrush into its capacitor (Ω). */
export const DRIVER_INPUT_RESISTANCE = 22;
/**
 * A filament bulb has no driver: its all-but-nothing capacitor hangs off the
 * supply through this instead (Ω), so it never makes the solver take
 * vanishingly small steps (an inverter stopping, ADR-0069).
 */
const NO_DRIVER = 1e9;

/** tan φ × draw, for the driver capacitor; a filament's is all but zero. */
const CAPACITIVE: Readonly<Record<BulbType, number>> = Object.fromEntries(
  BULB_TYPES.map((b) => {
    const pf = BULB_POWER_FACTOR[b];
    return [b, pf >= 1 ? 1e-9 : (Math.sqrt(1 - pf * pf) / pf) * BULB_DRAW[b]];
  }),
) as Record<BulbType, number>;
/** 1 / (ω V²) at each rated voltage's own mains frequency. */
const PER_OMEGA_V2: Readonly<Record<string, number>> = {
  '230': 1 / (2 * Math.PI * 50 * 230 * 230),
  '120': 1 / (2 * Math.PI * 60 * 120 * 120),
};

/** The power a bulb draws at its rated voltage (W). */
const bulbPower: Param = { product: [{ setting: 'wattage' }, byBulb(BULB_DRAW)] };

/**
 * A lamp holder and its bulb (#193, #291): the bulb's load is a resistor of
 * V² / P for its rated voltage and the power it draws. A filament bulb's
 * resistance is about a twelfth of that when cold, so it draws an inrush for
 * a moment; a CFL's or LED's driver has a capacitor across the supply (its
 * power factor, and a sharp inrush as it charges). Its light follows its
 * bulb (`BulbDefinition`). It burns out (goes open) above 130% of its rated
 * voltage.
 */
export const lampHolder: ComponentDefinition = {
  id: 'lamp-holder',
  ...names('lampHolder'),
  category: 'actuator',
  group: 'household',
  mount: 'bench',
  geometry: geometry('lampHolder'),
  pins: terminals([
    ['L', 'live'],
    ['N', 'neutral'],
  ]),
  settings: {
    wattage: { type: 'number', unit: 'W', default: 60, min: 25, max: 100, allowed: LAMP_WATTAGES },
    voltage: { type: 'enum', options: RATED_VOLTAGES, default: '230' },
    // A saved Circuit from before #291 has none: a plain filament bulb, as it was.
    bulb: { type: 'enum', options: BULB_TYPES, default: 'incandescent' },
  },
  electrical: [
    {
      id: 'filament',
      kind: 'resistor',
      terminals: ['L', 'N'],
      resistance: { product: [{ lookup: 'voltage', table: V_SQUARED }, { inverse: bulbPower }] },
      heat: {
        kind: 'filament',
        ratedPower: bulbPower,
        ratedTemperature: byBulb({ incandescent: 2500, halogen: 2900, cfl: 60, led: 60 }),
        timeConstant: byBulb({ incandescent: 0.1, halogen: 0.06, cfl: 0.05, led: 0.05 }),
        coldRatio: byBulb(BULB_COLD_RESISTANCE),
      },
    },
    // A driver's input: its fuse resistor and smoothing capacitor (next to nothing for a filament).
    resistor(
      'driverInput',
      'L',
      '#d',
      byBulb({
        incandescent: NO_DRIVER,
        halogen: NO_DRIVER,
        cfl: DRIVER_INPUT_RESISTANCE,
        led: DRIVER_INPUT_RESISTANCE,
      }),
    ),
    {
      id: 'driverCapacitor',
      kind: 'capacitor',
      terminals: ['#d', 'N'],
      capacitance: {
        product: [
          byBulb(CAPACITIVE as Record<BulbType, number>),
          { setting: 'wattage' },
          { lookup: 'voltage', table: PER_OMEGA_V2 },
        ],
      },
    },
  ],
  lights: [
    {
      primitive: 'filament',
      colour: 'white',
      fullCurrent: 1,
      fullPower: 100,
      bulb: {
        ratedLevel: { product: [{ setting: 'wattage' }, 0.01] },
        ratedPower: bulbPower,
        regulated: byBulb({ incandescent: 0, halogen: 0, cfl: 1, led: 1 }),
        dropOut: {
          product: [
            { lookup: 'voltage', table: { '230': 230, '120': 120 } },
            byBulb(BULB_DROP_OUT),
          ],
        },
        warmUp: byBulb(BULB_WARM_UP),
        warmStart: byBulb({ incandescent: 0, halogen: 0, cfl: 0.5, led: 1 }),
      },
    },
  ],
  // Lamps glow in proportion to their power: a 100 W lamp at full power is fully bright.
  ratings: {
    // Burns out at 130% of its rated voltage; "getting hot" from about 104%.
    maxVoltage: { lookup: 'voltage', table: { '230': 299, '120': 156 } },
    ratedPrimitive: 'filament',
    whenDamaged: 'open',
    rms: true,
  },
  mains: { load: { live: 'L', neutral: 'N' } },
};

/** A one-way switch: COM to L1 when on. */
export const oneWaySwitch: ComponentDefinition = {
  id: 'one-way-switch',
  ...names('oneWaySwitch'),
  category: 'switch',
  group: 'household',
  mount: 'bench',
  geometry: geometry('wallSwitch', { way: 'one' }),
  stimuli: { on: { type: 'boolean', default: false } },
  pins: terminals([
    ['COM', 'common'],
    ['L1', 'l1'],
  ]),
  settings: {},
  electrical: [
    { id: 'contact', kind: 'switch', terminals: ['COM', 'L1'], closed: 0, stimulus: 'on' },
  ],
  mains: { through: [['COM', 'L1']], singlePole: true },
};

/** A two-way switch: COM to L1 when off, COM to L2 when on (stairs switching). */
export const twoWaySwitch: ComponentDefinition = {
  id: 'two-way-switch',
  ...names('twoWaySwitch'),
  category: 'switch',
  group: 'household',
  mount: 'bench',
  geometry: geometry('wallSwitch', { way: 'two' }),
  stimuli: { on: { type: 'boolean', default: false } },
  pins: terminals([
    ['COM', 'common'],
    ['L1', 'l1'],
    ['L2', 'l2'],
  ]),
  settings: {},
  electrical: [
    { id: 'up', kind: 'switch', terminals: ['COM', 'L1'], closed: 1, stimulus: 'on', invert: true },
    { id: 'down', kind: 'switch', terminals: ['COM', 'L2'], closed: 0, stimulus: 'on' },
  ],
  mains: {
    through: [
      ['COM', 'L1'],
      ['COM', 'L2'],
    ],
    singlePole: true,
  },
};

/**
 * An intermediate switch, between two two-way switches (a corridor): straight
 * through (A1–B1, A2–B2) when off, crossed over (A1–B2, A2–B1) when on.
 */
export const intermediateSwitch: ComponentDefinition = {
  id: 'intermediate-switch',
  ...names('intermediateSwitch'),
  category: 'switch',
  group: 'household',
  mount: 'bench',
  geometry: geometry('wallSwitch', { way: 'intermediate' }),
  stimuli: { on: { type: 'boolean', default: false } },
  pins: terminals([
    ['A1', 'a1'],
    ['A2', 'a2'],
    ['B1', 'b1'],
    ['B2', 'b2'],
  ]),
  settings: {},
  electrical: [
    {
      id: 'straight1',
      kind: 'switch',
      terminals: ['A1', 'B1'],
      closed: 1,
      stimulus: 'on',
      invert: true,
    },
    {
      id: 'straight2',
      kind: 'switch',
      terminals: ['A2', 'B2'],
      closed: 1,
      stimulus: 'on',
      invert: true,
    },
    { id: 'cross1', kind: 'switch', terminals: ['A1', 'B2'], closed: 0, stimulus: 'on' },
    { id: 'cross2', kind: 'switch', terminals: ['A2', 'B1'], closed: 0, stimulus: 'on' },
  ],
  mains: {
    through: [
      ['A1', 'B1'],
      ['A2', 'B2'],
      ['A1', 'B2'],
      ['A2', 'B1'],
    ],
    singlePole: true,
  },
};

// ---------------------------------------------------------------------------
// #194: switches that switch themselves, and a dimmer
// ---------------------------------------------------------------------------

/**
 * A switch with its own electronics in the switched line: a 5 V supply
 * floating on the load side powers a digital block whose open-drain output
 * joins L to Lout while it is low.
 */
function electronicSwitch(
  id: string,
  key: string,
  logic: 'timerSwitch' | 'pirSwitch' | 'dimmer',
  extra: Pick<ComponentDefinition, 'settings'> &
    Partial<Pick<ComponentDefinition, 'stimuli'>> & {
      params: Readonly<Record<string, Param>>;
      sense?: boolean;
    },
): ComponentDefinition {
  return {
    id,
    ...names(key),
    category: 'switch',
    group: 'household',
    mount: 'bench',
    geometry: geometry(logic === 'dimmer' ? 'dimmer' : 'wallSwitch', { way: logic }),
    ...(extra.stimuli && { stimuli: extra.stimuli }),
    pins: terminals([
      ['L', 'live'],
      ['Lout', 'switchedLive'],
    ]),
    settings: extra.settings,
    electrical: [
      { id: 'supply', kind: 'voltageSource', terminals: ['#vcc', 'Lout'], voltage: 5 },
      {
        id: 'control',
        kind: 'digitalBlock',
        logic,
        inputs: extra.sense ? { mains: { terminal: 'L', against: 'Lout' } } : {},
        outputs: { q: { terminal: 'L', type: 'openDrain' } },
        power: { vcc: '#vcc', gnd: 'Lout' },
        propagationDelay: 1e-6,
        outputResistance: 0.01,
        params: extra.params,
      },
    ],
    mains: { through: [['L', 'Lout']], singlePole: true },
  };
}

/** A timed push switch (a staircase light): a press keeps the lamp on for its set time. */
export const timerSwitch = electronicSwitch('timer-switch', 'timerSwitch', 'timerSwitch', {
  settings: { time: { type: 'number', unit: 's', default: 30, min: 1, max: 600 } },
  stimuli: { pressed: { type: 'boolean', default: false } },
  params: { time: { setting: 'time' } },
});

/** A PIR switch (a porch light): on while it sees motion, off once it has seen none for its hold time. */
export const pirSwitch = electronicSwitch('pir-switch', 'pirSwitch', 'pirSwitch', {
  settings: { holdTime: { type: 'number', unit: 's', default: 10, min: 1, max: 600 } },
  stimuli: { motion: { type: 'boolean', default: false } },
  params: { holdTime: { setting: 'holdTime' } },
});

/**
 * A leading-edge (phase-cut) dimmer: each half-cycle it waits, then switches
 * the lamp on until the next zero crossing. The knob sets how much of each
 * half-cycle gets through; the oscilloscope shows the cut sine.
 */
export const dimmer = electronicSwitch('dimmer', 'dimmer', 'dimmer', {
  settings: { level: { type: 'number', unit: '%', default: 50, min: 0, max: 100 } },
  params: { level: { setting: 'level' } },
  sense: true,
});

// ---------------------------------------------------------------------------
// #195: sockets, plugs, appliances and extension leads
// ---------------------------------------------------------------------------

/**
 * A socket: screw terminals at the back (wire a new socket from these) and the
 * contacts a plug goes into at the front, joined inside.
 */
export const socket: ComponentDefinition = {
  id: 'socket',
  ...names('socket'),
  category: 'reference',
  group: 'household',
  mount: 'bench',
  geometry: geometry('socket'),
  pins: [
    ...terminals([
      ['L', 'live'],
      ['N', 'neutral'],
      ['E', 'earth'],
    ]),
    ...terminals(
      [
        ['outL', 'outletLive'],
        ['outN', 'outletNeutral'],
        ['outE', 'outletEarth'],
      ],
      3,
      -5,
    ).map((p) => ({ ...p, optional: true })),
  ],
  settings: {},
  electrical: [],
  internalShorts: [
    ['L', 'outL'],
    ['N', 'outN'],
    ['E', 'outE'],
  ],
};

/** A plug: its three pins go into a socket, its three terminals take an appliance's flex. The fuse is in the live. */
export const plug: ComponentDefinition = {
  id: 'plug',
  ...names('plug'),
  category: 'reference',
  group: 'household',
  mount: 'bench',
  geometry: geometry('plug'),
  pins: [
    ...terminals([
      ['pinL', 'plugPinLive'],
      ['pinN', 'plugPinNeutral'],
      ['pinE', 'plugPinEarth'],
    ]),
    ...terminals(
      [
        ['L', 'live'],
        ['N', 'neutral'],
        ['E', 'earth'],
      ],
      3,
      -5,
    ),
  ],
  settings: {
    fuse: { type: 'number', unit: 'A', default: 13, min: 3, max: 13, allowed: PLUG_FUSES },
  },
  electrical: [resistor('fuse', 'pinL', '#f', SENSE), closedSwitch('fuseLink', '#f', 'L')],
  internalShorts: [
    ['pinN', 'N'],
    ['pinE', 'E'],
  ],
  protection: [
    {
      id: 'fuse',
      type: 'fuse',
      sense: 'fuse',
      rating: { setting: 'fuse' },
      opens: ['fuseLink'],
      nameKey: 'protection.plugFuse',
    },
  ],
  mains: { through: [['pinL', 'L']], singlePole: true },
};

export const APPLIANCE_FAULTS = ['none', 'liveToCase', 'liveToNeutral', 'leakToEarth'] as const;
/** A damp element's leak to the case (Ω): about 34 mA at 230 V, enough to trip an RCD. */
export const LEAK_RESISTANCE = 6800;
export const APPLIANCE_KINDS = ['kettle', 'heater', 'toaster', 'washer'] as const;

/**
 * An appliance with a metal case (#195): a heating element of V² / P, a case
 * bonded to its earth Pin, and a fault Setting: a live wire touching the case,
 * live touching neutral, or a damp element leaking a little current to the case.
 */
export const appliance: ComponentDefinition = {
  id: 'appliance',
  ...names('appliance'),
  category: 'actuator',
  group: 'household',
  mount: 'bench',
  geometry: geometry('appliance'),
  pins: terminals([
    ['L', 'live'],
    ['N', 'neutral'],
    ['E', 'earth'],
  ]),
  settings: {
    power: { type: 'number', unit: 'W', default: 2000, min: 100, max: 3000 },
    kind: { type: 'enum', options: APPLIANCE_KINDS, default: 'kettle' },
    fault: { type: 'enum', options: APPLIANCE_FAULTS, default: 'none' },
  },
  electrical: [
    resistor('element', 'L', 'N', { product: [230 * 230, { inverse: { setting: 'power' } }] }),
    resistor('bond', '#case', 'E', 0.05),
    resistor('insulation', '#case', 'N', INSULATION),
    closedSwitch('caseFault', 'L', '#case', {
      lookup: 'fault',
      table: { none: 0, liveToCase: 1, liveToNeutral: 0, leakToEarth: 0 },
    }),
    closedSwitch('shortFault', 'L', '#s', {
      lookup: 'fault',
      table: { none: 0, liveToCase: 0, liveToNeutral: 1, leakToEarth: 0 },
    }),
    resistor('shortPath', '#s', 'N', 0.05),
    closedSwitch('leakFault', 'L', '#k', {
      lookup: 'fault',
      table: { none: 0, liveToCase: 0, liveToNeutral: 0, leakToEarth: 1 },
    }),
    resistor('leakPath', '#k', '#case', LEAK_RESISTANCE),
  ],
  mains: { load: { live: 'L', neutral: 'N' }, exposedMetal: '#case', bond: 'bond' },
};

const outlets = [1, 2, 3, 4] as const;

/** An extension lead (#195): four outlets sharing one fused plug, and a current rating for its cable. */
export const extensionLead: ComponentDefinition = {
  id: 'extension-lead',
  ...names('extensionLead'),
  category: 'reference',
  group: 'household',
  mount: 'bench',
  geometry: geometry('extensionLead'),
  pins: [
    ...terminals([
      ['pinL', 'plugPinLive'],
      ['pinN', 'plugPinNeutral'],
      ['pinE', 'plugPinEarth'],
    ]),
    ...outlets.flatMap((n) =>
      terminals(
        [
          [`out${n}L`, 'outletLive'],
          [`out${n}N`, 'outletNeutral'],
          [`out${n}E`, 'outletEarth'],
        ],
        2,
        -5,
        (n - 1) * 7,
      ).map((p) => ({ ...p, optional: true })),
    ),
  ],
  settings: {
    rating: { type: 'number', unit: 'A', default: 13, min: 10, max: 13, allowed: LEAD_RATINGS },
  },
  electrical: [resistor('cable', 'pinL', '#f', SENSE), closedSwitch('fuseLink', '#f', 'out1L')],
  internalShorts: [
    outlets.map((n) => `out${n}L`),
    ['pinN', ...outlets.map((n) => `out${n}N`)],
    ['pinE', ...outlets.map((n) => `out${n}E`)],
  ],
  ratings: {
    maxCurrent: { setting: 'rating' },
    ratedPrimitive: 'cable',
    whenDamaged: 'open',
    rms: true,
  },
  protection: [
    {
      id: 'fuse',
      type: 'fuse',
      sense: 'cable',
      rating: 13,
      opens: ['fuseLink'],
      nameKey: 'protection.plugFuse',
    },
  ],
  mains: { through: [['pinL', 'out1L']] },
};

// ---------------------------------------------------------------------------
// #196: MCB, RCD and the consumer unit
// ---------------------------------------------------------------------------

const mcbProtection = (
  id: string,
  sense: string,
  rating: Param,
  opens: string,
  reset: string,
  nameKey: string,
): ProtectionDefinition => ({ id, type: 'mcb', sense, rating, opens: [opens], reset, nameKey });

const rcdProtection = (reset: string): ProtectionDefinition => ({
  id: 'rcd',
  type: 'rcd',
  sense: ['senseL', 'senseN'],
  threshold: RCD_THRESHOLD,
  opens: ['contactL', 'contactN'],
  reset,
  nameKey: 'protection.rcd',
});

/** An MCB (#196): trips on over-current with a delay that shortens as the current rises. */
export const mcb: ComponentDefinition = {
  id: 'mcb',
  ...names('mcb'),
  category: 'switch',
  group: 'household',
  mount: 'bench',
  geometry: geometry('mcb'),
  stimuli: { reset: { type: 'boolean', default: false } },
  pins: terminals([
    ['in', 'supplySide'],
    ['out', 'loadSide'],
  ]),
  settings: {
    rating: { type: 'number', unit: 'A', default: 16, min: 6, max: 40, allowed: MCB_RATINGS },
  },
  electrical: [resistor('sense', 'in', '#a', SENSE), closedSwitch('contacts', '#a', 'out')],
  protection: [
    mcbProtection('mcb', 'sense', { setting: 'rating' }, 'contacts', 'reset', 'protection.mcb'),
  ],
  mains: { through: [['in', 'out']], singlePole: true },
};

/**
 * An RCD (#196): trips when the live and neutral currents differ by 30 mA or
 * more (current leaking to earth). Its test button leaks a little on purpose.
 */
export const rcd: ComponentDefinition = {
  id: 'rcd',
  ...names('rcd'),
  category: 'switch',
  group: 'household',
  mount: 'bench',
  geometry: geometry('rcd'),
  stimuli: {
    test: { type: 'boolean', default: false },
    reset: { type: 'boolean', default: false },
  },
  pins: terminals([
    ['Lin', 'supplyLive'],
    ['Nin', 'supplyNeutral'],
    ['Lout', 'loadLive'],
    ['Nout', 'loadNeutral'],
  ]),
  settings: {},
  electrical: [
    resistor('senseL', 'Lin', '#l', SENSE),
    closedSwitch('contactL', '#l', 'Lout'),
    resistor('senseN', 'Nin', '#n', SENSE),
    closedSwitch('contactN', '#n', 'Nout'),
    { id: 'testButton', kind: 'switch', terminals: ['Lout', '#t'], closed: 0, stimulus: 'test' },
    resistor('testResistor', '#t', 'Nin', RCD_TEST_RESISTANCE),
  ],
  protection: [rcdProtection('reset')],
  mains: {
    through: [
      ['Lin', 'Lout'],
      ['Nin', 'Nout'],
    ],
  },
};

const WAYS = [1, 2, 3] as const;
const WAY_DEFAULTS: Readonly<Record<(typeof WAYS)[number], number>> = { 1: 6, 2: 16, 3: 32 };

/**
 * A consumer unit (#196): a main switch, an RCD and three MCBs, one per
 * circuit wired out from it (lighting, sockets, cooker by default), with
 * neutral and earth bars.
 */
export const consumerUnit: ComponentDefinition = {
  id: 'consumer-unit',
  ...names('consumerUnit'),
  category: 'switch',
  group: 'household',
  mount: 'bench',
  geometry: geometry('consumerUnit'),
  stimuli: {
    testRcd: { type: 'boolean', default: false },
    resetRcd: { type: 'boolean', default: false },
    ...Object.fromEntries(
      WAYS.map((n) => [`reset${n}`, { type: 'boolean' as const, default: false }]),
    ),
  },
  pins: [
    ...terminals([
      ['L', 'supplyLive'],
      ['N', 'supplyNeutral'],
      ['E', 'earth'],
    ]),
    ...WAYS.flatMap((n) =>
      terminals(
        [
          [`L${n}`, `circuit${n}Live`],
          [`N${n}`, `circuit${n}Neutral`],
          [`E${n}`, `circuit${n}Earth`],
        ],
        2,
        -6,
        (n - 1) * 7,
      ),
    ),
  ],
  settings: {
    mainSwitch: { type: 'boolean', default: true },
    ...Object.fromEntries(
      WAYS.map((n) => [
        `mcb${n}`,
        {
          type: 'number' as const,
          unit: 'A',
          default: WAY_DEFAULTS[n],
          min: 6,
          max: 40,
          allowed: MCB_RATINGS,
        },
      ]),
    ),
  },
  electrical: [
    closedSwitch('mainL', 'L', '#ml', { flag: 'mainSwitch' }),
    closedSwitch('mainN', 'N', '#mn', { flag: 'mainSwitch' }),
    resistor('senseL', '#ml', '#rl0', SENSE),
    closedSwitch('contactL', '#rl0', '#rl'),
    resistor('senseN', '#mn', '#rn0', SENSE),
    closedSwitch('contactN', '#rn0', '#rn'),
    { id: 'testButton', kind: 'switch', terminals: ['#rl', '#t'], closed: 0, stimulus: 'testRcd' },
    resistor('testResistor', '#t', '#mn', RCD_TEST_RESISTANCE),
    ...WAYS.flatMap((n): PrimitiveDefinition[] => [
      resistor(`sense${n}`, '#rl', `#m${n}`, SENSE),
      closedSwitch(`contact${n}`, `#m${n}`, `L${n}`),
      resistor(`neutral${n}`, '#rn', `N${n}`, SENSE),
    ]),
  ],
  internalShorts: [['E', ...WAYS.map((n) => `E${n}`)]],
  protection: [
    rcdProtection('resetRcd'),
    ...WAYS.map((n) =>
      mcbProtection(
        `mcb${n}`,
        `sense${n}`,
        { setting: `mcb${n}` },
        `contact${n}`,
        `reset${n}`,
        `protection.mcb${n}`,
      ),
    ),
  ],
  mains: {
    through: WAYS.flatMap((n): (readonly [string, string])[] => [
      ['L', `L${n}`],
      ['N', `N${n}`],
    ]),
  },
};

// ---------------------------------------------------------------------------
// #198: motors, electromagnets and transformers
// ---------------------------------------------------------------------------

/** Output resistance of the transformer's secondary (Ω), and its current sense (Ω). */
const TRANSFORMER_OUTPUT = 0.1;
const TRANSFORMER_SENSE = 0.01;
/** Resistance between the windings: they are isolated, but the solver needs every Node tied (Ω). */
const TRANSFORMER_ISOLATION = 100e6;

/**
 * A transformer (#198): an ideal one with a turns ratio Setting, built from
 * two voltage-controlled current sources (ADR-0005). The secondary gives
 * Ns/Np of the primary voltage, and the primary draws Ns/Np of the secondary
 * current, so power in equals power out.
 */
export const transformer: ComponentDefinition = {
  id: 'transformer',
  ...names('transformer'),
  category: 'passive',
  group: 'household',
  mount: 'bench',
  geometry: geometry('transformer'),
  pins: [
    ...terminals([
      ['P1', 'primary1'],
      ['P2', 'primary2'],
    ]),
    ...terminals(
      [
        ['S1', 'secondary1'],
        ['S2', 'secondary2'],
      ],
      3,
      -6,
    ),
  ],
  settings: {
    primaryTurns: { type: 'number', unit: '', default: 230, min: 1, max: 10000 },
    secondaryTurns: { type: 'number', unit: '', default: 12, min: 1, max: 10000 },
  },
  electrical: [
    {
      id: 'secondary',
      kind: 'currentSource',
      terminals: ['S2', '#s'],
      current: 0,
      control: {
        terminals: ['P1', 'P2'],
        gain: {
          product: [
            { setting: 'secondaryTurns' },
            { inverse: { setting: 'primaryTurns' } },
            1 / TRANSFORMER_OUTPUT,
          ],
        },
      },
    },
    resistor('output', '#s', 'S2', TRANSFORMER_OUTPUT),
    resistor('sense', '#s', 'S1', TRANSFORMER_SENSE),
    {
      id: 'primary',
      kind: 'currentSource',
      terminals: ['P1', 'P2'],
      current: 0,
      control: {
        terminals: ['#s', 'S1'],
        gain: {
          product: [
            { setting: 'secondaryTurns' },
            { inverse: { setting: 'primaryTurns' } },
            1 / TRANSFORMER_SENSE,
          ],
        },
      },
    },
    resistor('magnetising', 'P1', 'P2', 1e6),
    resistor('isolation', 'S2', 'P2', TRANSFORMER_ISOLATION),
  ],
};

/**
 * An electromagnet (#198): a coil wound on an iron core, with an iron
 * armature it pulls in once enough current flows. The armature's contacts
 * (C1–C2) close while it is pulled in, as a doorbell's striker or a relay's.
 */
export const electromagnet: ComponentDefinition = {
  id: 'electromagnet',
  ...names('electromagnet'),
  category: 'actuator',
  group: 'household',
  mount: 'bench',
  geometry: geometry('electromagnet'),
  pins: [
    ...terminals([
      ['A', 'coil1'],
      ['B', 'coil2'],
    ]),
    ...terminals(
      [
        ['C1', 'contact1'],
        ['C2', 'contact2'],
      ],
      3,
      -5,
    ).map((p) => ({ ...p, optional: true })),
  ],
  settings: {
    resistance: { type: 'number', unit: 'Ω', default: 20, min: 1, max: 10000 },
  },
  electrical: [
    { id: 'coil', kind: 'inductor', terminals: ['A', '#c'], inductance: 0.05 },
    resistor('winding', '#c', 'B', { setting: 'resistance' }),
    {
      id: 'armature',
      kind: 'switch',
      terminals: ['C1', 'C2'],
      closed: 0,
      control: { primitive: 'coil', pullIn: 0.15, dropOut: 0.08 },
    },
    // Unused contacts must still be tied to something for the solver (1 MΩ: far
    // larger leaks leave the matrix too badly conditioned when the contacts close).
    resistor('leak1', 'C1', 'B', 1e6),
    resistor('leak2', 'C2', 'B', 1e6),
  ],
};

/** Fan speeds (#198): a mains fan's speed control switches in more or less of its winding. */
export const FAN_SPEEDS = ['1', '2', '3'] as const;

/** A mains fan motor (#198): a winding (resistance and inductance) whose power sets the fan's speed. */
export const fanMotor: ComponentDefinition = {
  id: 'fan-motor',
  ...names('fanMotor'),
  category: 'actuator',
  group: 'household',
  mount: 'bench',
  geometry: geometry('fanMotor'),
  pins: terminals([
    ['L', 'live'],
    ['N', 'neutral'],
  ]),
  settings: { speed: { type: 'enum', options: FAN_SPEEDS, default: '3' } },
  electrical: [
    resistor('winding', 'L', '#w', { lookup: 'speed', table: { '1': 900, '2': 550, '3': 330 } }),
    { id: 'coil', kind: 'inductor', terminals: ['#w', 'N'], inductance: 0.5 },
  ],
  mains: { load: { live: 'L', neutral: 'N' }, output: { primitive: 'winding', fullPower: 140 } },
};

/**
 * A float switch (#198): closed while the water is low, open once the tank
 * is nearly full, so a pump fills the tank and stops by itself.
 */
export const floatSwitch: ComponentDefinition = {
  id: 'float-switch',
  ...names('floatSwitch'),
  category: 'sensor',
  group: 'household',
  mount: 'bench',
  geometry: geometry('floatSwitch'),
  stimuli: { level: { type: 'number', unit: '%', default: 10, min: 0, max: 100, step: 5 } },
  pins: terminals([
    ['COM', 'common'],
    ['NC', 'normallyClosed'],
  ]),
  settings: {},
  electrical: [
    {
      id: 'contact',
      kind: 'switch',
      terminals: ['COM', 'NC'],
      closed: 1,
      stimulus: 'level',
      threshold: { closeAtOrBelow: 20, openAbove: 80 },
    },
  ],
  mains: { through: [['COM', 'NC']], singlePole: true },
};

// ---------------------------------------------------------------------------
// #202: the electricity meter
// ---------------------------------------------------------------------------

/**
 * An electricity meter (#202): live and neutral in from the supply, out to
 * the consumer unit, counting the energy used in kWh as simulated time
 * passes. Its price per unit (in the reader's currency) gives the cost.
 */
export const electricityMeter: ComponentDefinition = {
  id: 'electricity-meter',
  ...names('electricityMeter'),
  category: 'reference',
  group: 'household',
  mount: 'bench',
  geometry: geometry('electricityMeter'),
  pins: terminals([
    ['Lin', 'supplyLive'],
    ['Nin', 'supplyNeutral'],
    ['Lout', 'loadLive'],
    ['Nout', 'loadNeutral'],
  ]),
  settings: {
    price: { type: 'number', unit: '/kWh', default: 0.25, min: 0, max: 10000 },
  },
  electrical: [resistor('sense', 'Lin', 'Lout', SENSE), resistor('neutral', 'Nin', 'Nout', SENSE)],
  meter: { sense: 'sense', voltage: ['Lout', 'Nout'] },
  mains: {
    through: [
      ['Lin', 'Lout'],
      ['Nin', 'Nout'],
    ],
  },
};

export const householdComponents: readonly ComponentDefinition[] = [
  mainsSupply,
  lampHolder,
  oneWaySwitch,
  twoWaySwitch,
  intermediateSwitch,
  timerSwitch,
  pirSwitch,
  dimmer,
  socket,
  plug,
  appliance,
  extensionLead,
  mcb,
  rcd,
  consumerUnit,
  transformer,
  electromagnet,
  fanMotor,
  floatSwitch,
  electricityMeter,
];

/** How each household Component is drawn on the schematic: a block with its terminals. */
export const HOUSEHOLD_SCHEMATIC: Readonly<
  Record<
    string,
    {
      readonly symbol?: string;
      readonly block?: { readonly name: string; readonly dip: boolean };
      readonly prefix: string;
    }
  >
> = {
  'mains-supply': { block: { name: 'MAINS', dip: false }, prefix: 'MS' },
  'lamp-holder': { block: { name: 'LAMP', dip: false }, prefix: 'LP' },
  'one-way-switch': { block: { name: '1-WAY', dip: false }, prefix: 'S' },
  'two-way-switch': { block: { name: '2-WAY', dip: false }, prefix: 'S' },
  'intermediate-switch': { block: { name: 'INT', dip: false }, prefix: 'S' },
  'timer-switch': { block: { name: 'TIMER', dip: false }, prefix: 'S' },
  'pir-switch': { block: { name: 'PIR', dip: false }, prefix: 'S' },
  dimmer: { block: { name: 'DIM', dip: false }, prefix: 'S' },
  socket: { block: { name: 'SKT', dip: false }, prefix: 'SK' },
  plug: { block: { name: 'PLUG', dip: false }, prefix: 'P' },
  appliance: { block: { name: 'APPL', dip: false }, prefix: 'AP' },
  'extension-lead': { block: { name: 'EXT', dip: false }, prefix: 'EX' },
  mcb: { block: { name: 'MCB', dip: false }, prefix: 'CB' },
  rcd: { block: { name: 'RCD', dip: false }, prefix: 'RCD' },
  'consumer-unit': { block: { name: 'CU', dip: false }, prefix: 'CU' },
  transformer: { block: { name: 'XFMR', dip: false }, prefix: 'T' },
  electromagnet: { block: { name: 'COIL', dip: false }, prefix: 'EM' },
  'fan-motor': { block: { name: 'FAN', dip: false }, prefix: 'M' },
  'float-switch': { block: { name: 'FLOAT', dip: false }, prefix: 'S' },
  'electricity-meter': { block: { name: 'kWh', dip: false }, prefix: 'KWH' },
};
