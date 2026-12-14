import {
  LED_COLOURS,
  LED_EMISSION_COEFFICIENT,
  LED_SATURATION_CURRENT,
  LED_SERIES_RESISTANCE,
} from './components';
import { DIODE_PARAMETERS } from './semiconductors';
import { names, pin } from './extras';
import { PITCH_MM, type ComponentDefinition, type PinDefinition } from './types';
import type { DigitalBlockPrimitive, PrimitiveDefinition, StimulusSchema } from './types';
import { THERMAL_VOLTAGE, fitSaturationCurrent } from './physics';

/**
 * Diodes, lamps and light parts (#273) and power control and output modules
 * (#244), each built from the closed primitive set (ADR-0005):
 *
 * - **BPW34 photodiode**: a diode with a photocurrent source across it that
 *   follows the light Stimulus. Reverse biased its current follows the light;
 *   on its own (photovoltaic) it makes a few hundred millivolts.
 * - **650 nm laser diode** (5 mW, 5.6 mm can): the laser diode, its monitor
 *   photodiode, and a block that lights the beam once the diode passes its
 *   threshold current (`laserEmitter`).
 * - **BB910 varactor**: a diode with a junction capacitance that falls as the
 *   reverse voltage rises (a capacitor with `junction`).
 * - **NE-2 neon lamp**: open until about 90 V strikes it, then it holds about
 *   60 V; it goes out when the voltage falls below about 55 V. A sense branch
 *   (100 MΩ and a 0 V source) works its strike contact like a relay coil.
 *   Back-to-back diodes give the glow on whichever electrode is negative.
 * - **Grain-of-wheat bulb** (12 V, 60 mA): a tungsten filament whose cold
 *   resistance is a tenth of its hot one, so it draws a surge when switched on.
 * - **Flashing LED**: an LED with a tiny oscillator chip (`flasher`) that
 *   switches it on and off about twice a second.
 * - **1 W / 3 W star power LED**: one entry; its **Power** Setting picks the
 *   die. Without a current limit it burns out.
 * - **Slotted optical switch**: an IR LED and a phototransistor facing each
 *   other across a slot; its `blocked` Stimulus puts something in the slot.
 * - **4-channel relay module**: opto-isolated, active-low inputs; a JD-VCC
 *   jumper Setting joins the relay supply to VCC.
 * - **Solid-state relay** (DC control, AC load): an optocoupled TRIAC with
 *   zero-cross switching. It turns on only near a zero crossing of the voltage
 *   across it, and once on it stays on until the load current next falls to
 *   zero, as a TRIAC does.
 * - **IRF520 MOSFET module**: an IRF520 (threshold about 3 V) with its gate
 *   resistor, pull-down and an indicator LED. From a 3.3 V Pin it barely turns on.
 * - **KY-008-style laser module**: a laser head with its own current-limiting
 *   resistor on a small board.
 * - **Laser receiver module**: OUT is HIGH while a lit laser is aimed at it
 *   and the beam is not blocked (`laserReceiver`).
 * - **Electromagnet module** (5 V): a holding magnet driven by an on-board
 *   transistor, with a flyback diode across the coil. A steel puck Stimulus
 *   sticks to its face while the coil is on.
 */

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

/** A diode's forward voltage (V) at current `i` (A). */
export function diodeVoltage(
  i: number,
  saturationCurrent: number,
  emissionCoefficient: number,
  seriesResistance: number,
): number {
  return (
    emissionCoefficient * THERMAL_VOLTAGE * Math.log1p(i / saturationCurrent) + i * seriesResistance
  );
}

/** The "blocked" Stimulus (#273, #244): something in a slot or across a beam. */
export const BLOCKED_STIMULUS: StimulusSchema = { type: 'boolean', default: false };

/** The light level Stimulus (lx), as the LDR's. */
const LIGHT_STIMULUS: StimulusSchema = {
  type: 'number',
  unit: 'lx',
  default: 300,
  min: 1,
  max: 10_000,
  step: 1,
  logarithmic: true,
};

/** A Pin named by its label on the part ("{name} pin"). */
const labelled = (id: string, name: string, x: number, z = 0, optional = false): PinDefinition =>
  pin(id, name, 'pin.mcu.labelled', x, z, optional);

/**
 * A Pin near a spot given in millimetres (a Bench-mount module's terminals),
 * snapped to the nearest 2.54 mm grid point as every Pin must be.
 */
const at = (p: PinDefinition, xMm: number, zMm: number): PinDefinition => ({
  ...p,
  offset: { x: Math.round(xMm / PITCH_MM), z: Math.round(zMm / PITCH_MM) },
});

const resistor = (id: string, a: string, b: string, resistance: number): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

/** Insulation across an isolation barrier (Ω): an opto-isolator's or a relay's contacts. */
const ISOLATION_RESISTANCE = 1e11;

/** A 0 V source: an ammeter whose current a contact can follow, as a relay contact follows its coil. */
const ammeter = (id: string, a: string, b: string): PrimitiveDefinition => ({
  id,
  kind: 'voltageSource',
  terminals: [a, b],
  voltage: 0,
});

/** A red indicator LED (diode) between two terminals. */
const indicator = (id: string, anode: string, cathode: string): PrimitiveDefinition => ({
  id,
  kind: 'diode',
  terminals: [anode, cathode],
  saturationCurrent: LED_SATURATION_CURRENT.red,
  emissionCoefficient: LED_EMISSION_COEFFICIENT,
  seriesResistance: LED_SERIES_RESISTANCE,
});

/** A 1N4148-style flyback diode's model. */
const FLYBACK = {
  saturationCurrent: DIODE_PARAMETERS['1N4148'].saturationCurrent,
  emissionCoefficient: DIODE_PARAMETERS['1N4148'].emissionCoefficient,
  seriesResistance: DIODE_PARAMETERS['1N4148'].seriesResistance,
} as const;

/** An optocoupler's or SSR's infrared LED: about 1.2 V at 10 mA. */
const IR_EMITTER = {
  saturationCurrent: fitSaturationCurrent(1.2, 0.01, 1.7, 2),
  emissionCoefficient: 1.7,
  seriesResistance: 2,
} as const;

// ---------------------------------------------------------------------------
// BPW34 photodiode
// ---------------------------------------------------------------------------

/** The BPW34's datasheet figures. */
export const BPW34 = {
  /** Reverse light current (A) at 1000 lx (standard illuminant A), VR = 5 V. */
  lightCurrent: 70e-6,
  /** Light level (lx) of that figure. */
  reference: 1000,
  /** Open-circuit voltage (V) at 1000 lx: sets the saturation current with n = 1. */
  openCircuitVoltage: 0.35,
  /** Reverse voltage (V) and forward current (A) limits. */
  maxReverseVoltage: 60,
  maxCurrent: 0.1,
} as const;

const BPW34_SATURATION =
  BPW34.lightCurrent / Math.expm1(BPW34.openCircuitVoltage / THERMAL_VOLTAGE);

export const bpw34: ComponentDefinition = {
  id: 'bpw34-photodiode',
  ...names('bpw34'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'bpw34' },
  // The flat side's lead with the small tab is the cathode.
  pins: [pin('anode', 'A', 'pin.anode', 0), pin('cathode', 'K', 'pin.cathode', 2)],
  settings: {},
  stimuli: { light: LIGHT_STIMULUS },
  electrical: [
    {
      id: 'd',
      kind: 'diode',
      terminals: ['anode', 'cathode'],
      saturationCurrent: BPW34_SATURATION,
      emissionCoefficient: 1,
      seriesResistance: 1,
      breakdownVoltage: 65,
      breakdownCurrent: 1e-4,
    },
    // The photocurrent flows inside from cathode to anode, out of the anode.
    {
      id: 'photo',
      kind: 'currentSource',
      terminals: ['cathode', 'anode'],
      current: BPW34.lightCurrent,
      scaleBy: { stimulus: 'light', reference: BPW34.reference },
    },
  ],
  ratings: {
    maxCurrent: BPW34.maxCurrent,
    maxReverseVoltage: BPW34.maxReverseVoltage,
    ratedPrimitive: 'd',
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// Lasers: the bare 650 nm diode and the KY-008-style module
// ---------------------------------------------------------------------------

/** A 5 mW 650 nm laser diode in a 5.6 mm can. */
export const LASER_DIODE = {
  /** Operating point: 2.2 V at 30 mA gives about 5 mW. */
  forwardVoltage: 2.2,
  operatingCurrent: 0.03,
  /** Below this current (A) it only glows; above it, it lases. */
  thresholdCurrent: 0.02,
  /** Absolute maximum current (A) and reverse voltage (V): laser diodes take very little. */
  maxCurrent: 0.04,
  maxReverseVoltage: 2,
  emissionCoefficient: 2,
  seriesResistance: 5,
  /** Monitor photodiode current per amp of laser current. */
  monitorRatio: 0.006,
} as const;

export const LASER_DIODE_SATURATION = fitSaturationCurrent(
  LASER_DIODE.forwardVoltage,
  LASER_DIODE.operatingCurrent,
  LASER_DIODE.emissionCoefficient,
  LASER_DIODE.seriesResistance,
);

/** The laser diode's voltage at its threshold current: where its beam lights. */
export const LASER_THRESHOLD_VOLTAGE = diodeVoltage(
  LASER_DIODE.thresholdCurrent,
  LASER_DIODE_SATURATION,
  LASER_DIODE.emissionCoefficient,
  LASER_DIODE.seriesResistance,
);

/** The block across a laser diode that lights its beam above threshold. */
function beam(anode: string, cathode: string, threshold: number): DigitalBlockPrimitive {
  return {
    id: 'beam',
    kind: 'digitalBlock',
    logic: 'laserEmitter',
    inputs: {},
    outputs: {},
    power: { vcc: anode, gnd: cathode },
    propagationDelay: 1e-6,
    outputResistance: 50,
    params: { powerOn: threshold, powerOff: threshold - 0.01 },
  };
}

const laserDiodePrimitive = (anode: string, cathode: string): PrimitiveDefinition => ({
  id: 'd',
  kind: 'diode',
  terminals: [anode, cathode],
  saturationCurrent: LASER_DIODE_SATURATION,
  emissionCoefficient: LASER_DIODE.emissionCoefficient,
  seriesResistance: LASER_DIODE.seriesResistance,
});

/**
 * A 5 mW 650 nm laser diode in a 5.6 mm can, common-anode (M type): pin 1
 * the laser's cathode, pin 2 the case (laser anode and monitor photodiode
 * cathode), pin 3 the monitor photodiode's anode.
 */
export const laserDiode: ComponentDefinition = {
  id: 'laser-diode',
  ...names('laserDiode'),
  category: 'semiconductor',
  group: 'indicators',
  geometry: { kind: 'laserDiode' },
  pins: [
    labelled('ld', 'LD', 0),
    labelled('common', 'COM', 1),
    { ...labelled('pd', 'PD', 2), optional: true },
  ],
  settings: {},
  electrical: [
    laserDiodePrimitive('common', '#k'),
    // A 1 Ω sense in the cathode lead, so the monitor current can follow the laser's.
    resistor('sense', '#k', 'ld', 1),
    beam('common', '#k', LASER_THRESHOLD_VOLTAGE),
    // The monitor photodiode: reverse biased from PD to COM, it passes a current that follows the light.
    {
      id: 'monitor',
      kind: 'diode',
      terminals: ['pd', 'common'],
      saturationCurrent: 1e-12,
      emissionCoefficient: 1,
      seriesResistance: 10,
      breakdownVoltage: 30,
      breakdownCurrent: 1e-4,
    },
    {
      id: 'monitorLight',
      kind: 'currentSource',
      terminals: ['common', 'pd'],
      current: 0,
      control: { terminals: ['#k', 'ld'], gain: LASER_DIODE.monitorRatio },
    },
  ],
  ratings: {
    maxCurrent: LASER_DIODE.maxCurrent,
    continuousCurrent: LASER_DIODE.operatingCurrent,
    maxReverseVoltage: LASER_DIODE.maxReverseVoltage,
    ratedPrimitive: 'd',
    whenDamaged: 'open',
  },
  lights: [{ primitive: 'd', colour: 'red', fullCurrent: LASER_DIODE.operatingCurrent }],
};

/** The KY-008-style module's laser head: a low-threshold diode behind its own resistor. */
export const LASER_MODULE = {
  /** The head's built-in resistor (Ω): about 29 mA from 5 V and 12 mA from 3.3 V. */
  resistor: 100,
  /** The head's diode lases from about 8 mA, so a 3.3 V Pin lights it dimly. */
  thresholdCurrent: 0.008,
  /** Highest S voltage (V): 6 V and up overdrives the head. */
  maxVoltage: 6,
  maxReverseVoltage: 2,
} as const;

export const LASER_MODULE_THRESHOLD_VOLTAGE = diodeVoltage(
  LASER_MODULE.thresholdCurrent,
  LASER_DIODE_SATURATION,
  LASER_DIODE.emissionCoefficient,
  LASER_DIODE.seriesResistance,
);

/** KY-008-style laser module: S, the middle Pin (not connected), and −. */
export const ky008: ComponentDefinition = {
  id: 'ky008-laser-module',
  ...names('ky008'),
  category: 'actuator',
  group: 'indicators',
  geometry: { kind: 'ky008' },
  pins: [
    pin('s', 'S', 'pin.signal', 0),
    pin('nc', '+', 'pin.notConnected', 1, 0, true),
    pin('gnd', '−', 'pin.ground', 2),
  ],
  settings: {},
  electrical: [
    resistor('head', 's', '#a', LASER_MODULE.resistor),
    laserDiodePrimitive('#a', 'gnd'),
    beam('#a', 'gnd', LASER_MODULE_THRESHOLD_VOLTAGE),
  ],
  ratings: {
    maxCurrent: LASER_DIODE.maxCurrent,
    continuousCurrent: LASER_DIODE.operatingCurrent,
    ratedPrimitive: 'd',
    whenDamaged: 'open',
    supplies: [
      {
        pin: 's',
        reference: 'gnd',
        max: LASER_MODULE.maxVoltage,
        maxReverse: LASER_MODULE.maxReverseVoltage,
        nameKey: 'channel.supply',
      },
    ],
  },
  lights: [{ primitive: 'd', colour: 'red', fullCurrent: LASER_DIODE.operatingCurrent }],
  referencePin: 'gnd',
};

/** The laser receiver module: OUT, VCC, GND. */
export const laserReceiver: ComponentDefinition = {
  id: 'laser-receiver-module',
  ...names('laserReceiver'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'laserReceiver' },
  pins: [
    pin('out', 'OUT', 'pin.output', 0),
    pin('vcc', 'VCC', 'pin.supply', 1),
    pin('gnd', 'GND', 'pin.ground', 2),
  ],
  settings: { aimed: { type: 'boolean', default: true } },
  stimuli: { blocked: BLOCKED_STIMULUS },
  electrical: [
    // About 2 mA at 5 V.
    resistor('draw', 'vcc', 'gnd', 2200),
    {
      id: 'receiver',
      kind: 'digitalBlock',
      logic: 'laserReceiver',
      inputs: {},
      outputs: { out: { terminal: 'out' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 20e-6,
      // OUT has a 10 kΩ pull-up and a transistor to ground on the board; about 1 kΩ either way.
      outputResistance: 1000,
      params: { aimed: { flag: 'aimed' } },
    },
  ],
  ratings: {
    maxVoltage: 6.5,
    maxReverseVoltage: 0.5,
    ratedPrimitive: 'draw',
    whenDamaged: 'open',
  },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// BB910 varactor
// ---------------------------------------------------------------------------

/**
 * The BB910's junction, fitted to its datasheet: about 38 pF at 1 V reverse
 * and 2.6 pF at 28 V.
 */
export const BB910 = {
  cjo: 88e-12,
  potential: 0.7,
  grading: 0.95,
  maxReverseVoltage: 30,
  maxCurrent: 0.02,
} as const;

export const bb910: ComponentDefinition = {
  id: 'bb910-varactor',
  ...names('bb910'),
  category: 'semiconductor',
  group: 'semiconductors',
  geometry: { kind: 'bb910' },
  pins: [pin('anode', 'A', 'pin.anode', 0), pin('cathode', 'K', 'pin.cathode', 3)],
  settings: {},
  electrical: [
    {
      id: 'd',
      kind: 'diode',
      terminals: ['anode', 'cathode'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 0.5,
      breakdownVoltage: 34,
      breakdownCurrent: 1e-5,
    },
    {
      id: 'cj',
      kind: 'capacitor',
      terminals: ['anode', 'cathode'],
      capacitance: BB910.cjo,
      junction: { potential: BB910.potential, grading: BB910.grading },
    },
  ],
  ratings: {
    maxCurrent: BB910.maxCurrent,
    maxReverseVoltage: BB910.maxReverseVoltage,
    ratedPrimitive: 'd',
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// NE-2 neon lamp
// ---------------------------------------------------------------------------

export const NEON = {
  /** It strikes (lights) once the voltage across it reaches this (V). */
  strikeVoltage: 90,
  /**
   * The strike lets go once the voltage falls below this (V); from then on the
   * glow holds itself only while its current is at least `holdCurrent`.
   */
  strikeRelease: 70,
  /** The glow goes out once its current falls below `releaseCurrent` (A). */
  holdCurrent: 20e-6,
  releaseCurrent: 15e-6,
  /** Each electrode's glow holds about this voltage: about 60 V across the lit lamp. */
  maintainVoltage: 58.5,
  /** The glow's own resistance (Ω). */
  arcResistance: 2000,
  /** The sense branch (Ω): 0.9 µA at the strike voltage. */
  sense: 100e6,
  /** Rated 0.5 mA; burnt out above about 3 mA. */
  ratedCurrent: 0.0005,
  maxCurrent: 0.003,
} as const;

/** One electrode's glow: a junction that holds the lamp's maintaining voltage in breakdown. */
const glowDiode = (id: string, a: string, b: string): PrimitiveDefinition => ({
  id,
  kind: 'diode',
  terminals: [a, b],
  saturationCurrent: 1e-12,
  emissionCoefficient: 1,
  seriesResistance: 0,
  breakdownVoltage: NEON.maintainVoltage,
  breakdownCurrent: 1e-4,
});

export const ne2: ComponentDefinition = {
  id: 'ne2-neon-lamp',
  ...names('ne2'),
  category: 'actuator',
  group: 'indicators',
  geometry: { kind: 'neonLamp' },
  pins: [pin('a', '1', 'pin.lead1', 0), pin('b', '2', 'pin.lead2', 1)],
  settings: {},
  electrical: [
    // Striking: a sense branch across the lamp closes the gas once the voltage reaches 90 V …
    resistor('sense', 'a', '#s', NEON.sense),
    ammeter('senseAmp', '#s', 'b'),
    {
      id: 'gas',
      kind: 'switch',
      terminals: ['a', '#g'],
      closed: 0,
      control: {
        primitive: 'senseAmp',
        pullIn: NEON.strikeVoltage / NEON.sense,
        dropOut: NEON.strikeRelease / NEON.sense,
      },
    },
    // … and the glow then keeps itself going while enough current flows through it.
    {
      id: 'hold',
      kind: 'switch',
      terminals: ['a', '#g'],
      closed: 0,
      control: {
        primitive: 'arcAmp',
        pullIn: NEON.holdCurrent,
        dropOut: NEON.releaseCurrent,
      },
    },
    // Current from a to b glows on electrode b (then the negative one), and back the other way.
    glowDiode('glowB', '#g', '#m'),
    glowDiode('glowA', '#r', '#m'),
    resistor('arc', '#r', '#q', NEON.arcResistance),
    ammeter('arcAmp', '#q', 'b'),
  ],
  ratings: {
    continuousCurrent: NEON.ratedCurrent,
    ratedPrimitive: 'arc',
    // Averaged over a moment, so a capacitor's flash through it (a relaxation oscillator) is fine.
    ratedChannels: [
      { primitive: 'arc', nameKey: 'channel.glow', maxCurrent: NEON.maxCurrent, surgeTime: 0.05 },
    ],
    whenDamaged: 'open',
  },
  lights: [
    { primitive: 'glowB', colour: 'orange', fullCurrent: NEON.ratedCurrent },
    { primitive: 'glowA', colour: 'orange', fullCurrent: NEON.ratedCurrent },
  ],
};

// ---------------------------------------------------------------------------
// Grain-of-wheat filament bulb
// ---------------------------------------------------------------------------

export const GRAIN_OF_WHEAT = {
  voltage: 12,
  current: 0.06,
  /** Hot resistance (Ω): 12 V ÷ 60 mA. */
  hot: 200,
  /** Cold tungsten is about a tenth: a surge of over half an amp at switch-on. */
  cold: 18,
  /** The tiny filament heats in about 40 ms. */
  timeConstant: 0.04,
  temperature: 2400,
  /** Burns out at 130 % of its rated voltage. */
  maxVoltage: 15.6,
} as const;

export const grainOfWheat: ComponentDefinition = {
  id: 'grain-of-wheat-bulb',
  ...names('grainOfWheat'),
  category: 'actuator',
  group: 'indicators',
  geometry: { kind: 'grainOfWheat' },
  pins: [pin('1', '1', 'pin.lead1', 0), pin('2', '2', 'pin.lead2', 2)],
  settings: {},
  electrical: [
    {
      id: 'filament',
      kind: 'resistor',
      terminals: ['1', '2'],
      resistance: GRAIN_OF_WHEAT.hot,
      heat: {
        kind: 'filament',
        ratedPower: GRAIN_OF_WHEAT.voltage * GRAIN_OF_WHEAT.current,
        ratedTemperature: GRAIN_OF_WHEAT.temperature,
        timeConstant: GRAIN_OF_WHEAT.timeConstant,
        coldResistance: GRAIN_OF_WHEAT.cold,
      },
    },
  ],
  ratings: {
    maxVoltage: GRAIN_OF_WHEAT.maxVoltage,
    ratedPrimitive: 'filament',
    whenDamaged: 'open',
  },
  lights: [
    {
      primitive: 'filament',
      colour: 'warmWhite',
      fullCurrent: GRAIN_OF_WHEAT.current,
      filament: true,
    },
  ],
};

// ---------------------------------------------------------------------------
// Flashing LED
// ---------------------------------------------------------------------------

export const FLASHING_LED = {
  /** Half of one flash (s): about 2 flashes a second. */
  halfPeriod: 0.25,
  /** The chip's switch (Ω): about 20 mA from 5 V with no resistor. */
  switchResistance: 120,
  /**
   * The chip starts once it has this much (V) and keeps running down to
   * `powerOff`, below the LED's own forward voltage while it is lit.
   */
  powerOn: 2.2,
  powerOff: 1.2,
  maxReverseVoltage: 5,
} as const;

export const flashingLed: ComponentDefinition = {
  id: 'flashing-led',
  ...names('flashingLed'),
  category: 'semiconductor',
  group: 'indicators',
  geometry: { kind: 'led', params: { flashing: true } },
  pins: [
    { id: 'anode', name: 'anode', nameKey: 'pin.anode', offset: { x: 0, z: 0 } },
    { id: 'cathode', name: 'cathode', nameKey: 'pin.cathode', offset: { x: 1, z: 0 } },
  ],
  settings: { colour: { type: 'enum', options: LED_COLOURS, default: 'red' } },
  electrical: [
    {
      id: 'd',
      kind: 'diode',
      terminals: ['anode', '#k'],
      saturationCurrent: { lookup: 'colour', table: LED_SATURATION_CURRENT },
      emissionCoefficient: LED_EMISSION_COEFFICIENT,
      seriesResistance: LED_SERIES_RESISTANCE,
    },
    // The chip's own small draw, so it powers up before the LED conducts.
    resistor('chipDraw', 'anode', 'cathode', 100e3),
    {
      id: 'chip',
      kind: 'digitalBlock',
      logic: 'flasher',
      inputs: {},
      outputs: { out: { terminal: '#k', type: 'openDrain' } },
      power: { vcc: 'anode', gnd: 'cathode' },
      propagationDelay: 1e-6,
      outputResistance: FLASHING_LED.switchResistance,
      params: {
        halfPeriod: FLASHING_LED.halfPeriod,
        powerOn: FLASHING_LED.powerOn,
        powerOff: FLASHING_LED.powerOff,
      },
    },
  ],
  ratings: {
    maxCurrent: 0.05,
    continuousCurrent: 0.02,
    maxReverseVoltage: FLASHING_LED.maxReverseVoltage,
    ratedPrimitive: 'd',
    whenDamaged: 'open',
  },
  lights: [{ primitive: 'd', colour: { setting: 'colour' }, fullCurrent: 0.02 }],
};

// ---------------------------------------------------------------------------
// 1 W / 3 W star power LED
// ---------------------------------------------------------------------------

export const POWER_LED_RATINGS = ['1W', '3W'] as const;

/** Forward voltage at the rated current, by colour. */
const POWER_LED_VF: Readonly<Record<string, number>> = {
  red: 2.3,
  yellow: 2.3,
  green: 3.3,
  blue: 3.2,
  white: 3.2,
};

export const POWER_LED = {
  /** Rated current (A) by power: 350 mA for 1 W, 700 mA for 3 W. */
  current: { '1W': 0.35, '3W': 0.7 },
  /** Burnt out above this (A). */
  maxCurrent: { '1W': 0.5, '3W': 1 },
  seriesResistance: { '1W': 0.6, '3W': 0.3 },
  emissionCoefficient: 2,
} as const;

/** A 3 W die is twice a 1 W die: twice the saturation current. */
const POWER_LED_SATURATION: Readonly<Record<string, number>> = Object.fromEntries(
  LED_COLOURS.map((c) => [
    c,
    fitSaturationCurrent(
      POWER_LED_VF[c]!,
      POWER_LED.current['1W'],
      POWER_LED.emissionCoefficient,
      POWER_LED.seriesResistance['1W'],
    ),
  ]),
);

export const starPowerLed: ComponentDefinition = {
  id: 'star-power-led',
  ...names('starPowerLed'),
  category: 'semiconductor',
  group: 'indicators',
  geometry: { kind: 'starLed' },
  pins: [pin('anode', '+', 'pin.anode', 0), pin('cathode', '−', 'pin.cathode', 4)],
  settings: {
    power: { type: 'enum', options: POWER_LED_RATINGS, default: '1W' },
    colour: { type: 'enum', options: LED_COLOURS, default: 'white' },
  },
  electrical: [
    {
      id: 'd',
      kind: 'diode',
      terminals: ['anode', 'cathode'],
      saturationCurrent: {
        product: [
          { lookup: 'colour', table: POWER_LED_SATURATION },
          { lookup: 'power', table: { '1W': 1, '3W': 2 } },
        ],
      },
      emissionCoefficient: POWER_LED.emissionCoefficient,
      seriesResistance: { lookup: 'power', table: POWER_LED.seriesResistance },
    },
  ],
  ratings: {
    maxCurrent: { lookup: 'power', table: POWER_LED.maxCurrent },
    continuousCurrent: { lookup: 'power', table: POWER_LED.current },
    maxReverseVoltage: 5,
    ratedPrimitive: 'd',
    whenDamaged: 'open',
  },
  lights: [{ primitive: 'd', colour: { setting: 'colour' }, fullCurrent: POWER_LED.current['1W'] }],
};

// ---------------------------------------------------------------------------
// Slotted optical switch
// ---------------------------------------------------------------------------

export const SLOTTED_SWITCH = {
  beta: 300,
  /** Collector current ÷ LED current with the slot clear: about 1 mA for 20 mA. */
  ctr: 0.05,
  maxLedCurrent: 0.06,
  maxVoltage: 30,
  maxReverseVoltage: 5,
} as const;

/** The LED's sense resistor (Ω). */
const SLOT_SENSE = 10;

export const slottedSwitch: ComponentDefinition = {
  id: 'slotted-optical-switch',
  ...names('slottedSwitch'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'slottedSwitch' },
  // Pins 1–4: the emitter's anode and cathode on one side of the slot, the detector's collector and emitter on the other.
  pins: [
    pin('a', 'A', 'pin.diodeAnode', 0),
    pin('k', 'K', 'pin.diodeCathode', 0, -3),
    pin('c', 'C', 'pin.collector', 3),
    pin('e', 'E', 'pin.emitter', 3, -3),
  ],
  settings: {},
  stimuli: { blocked: BLOCKED_STIMULUS },
  electrical: [
    {
      id: 'd',
      kind: 'diode',
      terminals: ['a', '#k'],
      ...IR_EMITTER,
    },
    resistor('sense', '#k', 'k', SLOT_SENSE),
    // The light across the slot: a current equal to the LED's into 1 Ω, shorted while blocked.
    {
      id: 'beamFeed',
      kind: 'currentSource',
      terminals: ['e', '#s'],
      current: 0,
      control: { terminals: ['#k', 'k'], gain: 1 / SLOT_SENSE },
    },
    resistor('beamLoad', '#s', 'e', 1),
    { id: 'shutter', kind: 'switch', terminals: ['#s', 'e'], closed: 0, stimulus: 'blocked' },
    {
      id: 'photo',
      kind: 'currentSource',
      terminals: ['c', '#b'],
      current: 0,
      control: { terminals: ['#s', 'e'], gain: SLOTTED_SWITCH.ctr / SLOTTED_SWITCH.beta },
    },
    resistor('bleed', '#b', 'e', 10e6),
    {
      id: 'q',
      kind: 'bjt',
      terminals: ['c', '#b', 'e'],
      polarity: 'npn',
      saturationCurrent: 1e-14,
      forwardBeta: SLOTTED_SWITCH.beta,
      reverseBeta: 1,
    },
  ],
  ratings: {
    maxCurrent: SLOTTED_SWITCH.maxLedCurrent,
    maxVoltage: SLOTTED_SWITCH.maxVoltage,
    maxReverseVoltage: SLOTTED_SWITCH.maxReverseVoltage,
    ratedChannels: [
      { primitive: 'd', nameKey: 'channel.input' },
      { primitive: 'q', nameKey: 'channel.output' },
    ],
    whenDamaged: 'open',
  },
};

// ---------------------------------------------------------------------------
// Bench-mount modules: where Wire ends land
// ---------------------------------------------------------------------------

/**
 * A Bench-mount module's terminals stand this high (mm): the tops of its male
 * header pins (3 mm feet, a 1.6 mm board and 8.4 mm pins) and of the screws
 * in its terminal blocks.
 */
export const MODULE_TERMINAL_HEIGHT = 13;

/** The common relay coil (SRD-05VDC-style): as the `relay` Component's. */
const RELAY_COIL = { resistance: 70, inductance: 0.1, loss: 4700, pullIn: 3.75, dropOut: 0.5 };

// ---------------------------------------------------------------------------
// 4-channel relay module
// ---------------------------------------------------------------------------

export const RELAY_MODULE = {
  channels: 4,
  /** Each input's resistor in series with its indicator LED and the opto's LED (Ω). */
  inputResistor: 1000,
  /** Opto LED current (A) that turns the relay's transistor on, and off again. */
  pullIn: 0.0008,
  dropOut: 0.0003,
  contactCurrent: 10,
  maxVoltage: 6,
  maxReverseVoltage: 0.5,
  /**
   * JD-VCC may sit a diode drop below GND: pull the jumper while a relay is on
   * and its coil's current carries on round the flyback diode for a moment.
   */
  coilSupplyMaxReverse: 1,
  /** Where each relay's terminals sit (2.54 mm grid steps from the GND pin). */
  relayPitch: 7,
  terminalPitch: 2,
  terminalZ: -18,
} as const;

export const RELAY_MODULE_CHANNELS = [1, 2, 3, 4] as const;

/** The x (2.54 mm grid steps) of relay `n`'s COM terminal: −9, −2, 5 and 12. */
export const relayModuleX = (n: number) => -9 + (n - 1) * RELAY_MODULE.relayPitch;

function relayModuleChannel(n: number): PrimitiveDefinition[] {
  const coil = `coil${n}`;
  const contact = (id: string, to: string, normallyClosed: boolean): PrimitiveDefinition => ({
    id,
    kind: 'switch',
    terminals: [`com${n}`, to],
    closed: normallyClosed ? 1 : 0,
    control: {
      primitive: coil,
      pullIn: RELAY_COIL.pullIn / RELAY_COIL.resistance,
      dropOut: RELAY_COIL.dropOut / RELAY_COIL.resistance,
      ...(normallyClosed && { normallyClosed: true }),
    },
  });
  return [
    // Input side: VCC → 1 kΩ → indicator LED → opto LED → IN (active low).
    resistor(`inR${n}`, 'vcc', `#i${n}`, RELAY_MODULE.inputResistor),
    indicator(`ind${n}`, `#i${n}`, `#o${n}`),
    { id: `opto${n}`, kind: 'diode', terminals: [`#o${n}`, `#p${n}`], ...IR_EMITTER },
    ammeter(`optoSense${n}`, `#p${n}`, `in${n}`),
    // An IN Pin left unwired floats up to VCC through the LEDs' leakage: its relay stays off.
    resistor(`inLeak${n}`, 'vcc', `in${n}`, 1e6),
    // Relay side, from JD-VCC: the opto turns the driver transistor on (a switch here).
    resistor(`coilR${n}`, 'jdvcc', `#c${n}`, RELAY_COIL.resistance),
    {
      id: coil,
      kind: 'inductor',
      terminals: [`#c${n}`, `#d${n}`],
      inductance: RELAY_COIL.inductance,
    },
    resistor(`coilLoss${n}`, `#c${n}`, `#d${n}`, RELAY_COIL.loss),
    {
      id: `driver${n}`,
      kind: 'switch',
      terminals: [`#d${n}`, 'gnd'],
      closed: 0,
      control: {
        primitive: `optoSense${n}`,
        pullIn: RELAY_MODULE.pullIn,
        dropOut: RELAY_MODULE.dropOut,
      },
    },
    // The flyback diode across each coil.
    {
      id: `flyback${n}`,
      kind: 'diode',
      terminals: [`#d${n}`, 'jdvcc'],
      ...FLYBACK,
    },
    contact(`no${n}`, `no${n}`, false),
    contact(`nc${n}`, `nc${n}`, true),
    // The insulation between the contacts and the coil side, so unwired contacts never float.
    resistor(`isolation${n}`, `com${n}`, 'gnd', ISOLATION_RESISTANCE),
  ];
}

export const relayModule4: ComponentDefinition = {
  id: 'relay-module-4ch',
  ...names('relayModule4'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'relayModule' },
  mount: 'bench',
  terminalHeight: MODULE_TERMINAL_HEIGHT,
  pins: [
    labelled('gnd', 'GND', 0),
    labelled('in1', 'IN1', 1),
    labelled('in2', 'IN2', 2, 0, true),
    labelled('in3', 'IN3', 3, 0, true),
    labelled('in4', 'IN4', 4, 0, true),
    labelled('vcc', 'VCC', 5),
    // The relay supply header: GND, VCC and JD-VCC, the jumper across VCC and JD-VCC.
    labelled('gnd2', 'GND', -5, 0, true),
    labelled('vcc2', 'VCC', -4, 0, true),
    labelled('jdvcc', 'JD-VCC', -3, 0, true),
    ...RELAY_MODULE_CHANNELS.flatMap((n) =>
      (
        [
          ['no', 'NO', -1],
          ['com', 'COM', 0],
          ['nc', 'NC', 1],
        ] as const
      ).map(([id, name, k]) =>
        labelled(
          `${id}${n}`,
          `${name}${n}`,
          relayModuleX(n) + k * RELAY_MODULE.terminalPitch,
          RELAY_MODULE.terminalZ,
          true,
        ),
      ),
    ),
  ],
  settings: { jdVccJumper: { type: 'boolean', default: true } },
  internalShorts: [
    ['gnd', 'gnd2'],
    ['vcc', 'vcc2'],
  ],
  electrical: [
    { id: 'jumper', kind: 'switch', terminals: ['vcc', 'jdvcc'], closed: { flag: 'jdVccJumper' } },
    // The power LED and its resistor.
    resistor('powerR', 'vcc', '#pw', 1000),
    indicator('power', '#pw', 'gnd'),
    // Holds JD-VCC to a level when the jumper is off and nothing is wired to it.
    resistor('jdLeak', 'jdvcc', 'gnd', 1e6),
    ...RELAY_MODULE_CHANNELS.flatMap(relayModuleChannel),
  ],
  ratings: {
    maxCurrent: RELAY_MODULE.contactCurrent,
    ratedPrimitive: 'no1',
    whenDamaged: 'open',
    supplies: [
      {
        pin: 'vcc',
        reference: 'gnd',
        max: RELAY_MODULE.maxVoltage,
        maxReverse: RELAY_MODULE.maxReverseVoltage,
        nameKey: 'channel.logicSupply',
      },
      {
        pin: 'jdvcc',
        reference: 'gnd',
        max: RELAY_MODULE.maxVoltage,
        maxReverse: RELAY_MODULE.coilSupplyMaxReverse,
        nameKey: 'channel.coilSupply',
      },
    ],
  },
  lights: [
    { primitive: 'power', colour: 'red', fullCurrent: 0.003 },
    ...RELAY_MODULE_CHANNELS.map((n) => ({
      primitive: `ind${n}`,
      colour: 'red',
      fullCurrent: 0.002,
    })),
  ],
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// Solid-state relay (DC control, AC load)
// ---------------------------------------------------------------------------

export const SSR = {
  /** Input: 3–32 V DC. Its LED's resistor (Ω) and the current (A) that turns it on and off. */
  inputResistor: 1200,
  pullIn: 0.001,
  dropOut: 0.0005,
  maxInput: 32,
  maxReverseInput: 5,
  /** It only turns on while the voltage across its output is below about 10 V (zero cross). */
  zeroCrossOn: 10,
  zeroCrossOff: 15,
  zeroCrossSense: 10e6,
  /** A TRIAC's holding current (A): below it the output turns off. */
  holdingCurrent: 0.02,
  releaseCurrent: 0.015,
  /** On-resistance of the output (Ω) and its 25 A rating. */
  onResistance: 0.05,
  maxCurrent: 25,
  /** Where its terminals sit (mm from terminal 1): load 1 and 2 above, input 3 (+) and 4 (−) below. */
  across: 47,
  rows: 20,
} as const;

export const solidStateRelay: ComponentDefinition = {
  id: 'solid-state-relay',
  ...names('solidStateRelay'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'solidStateRelay' },
  mount: 'bench',
  terminalHeight: 24,
  pins: [
    at(pin('load1', '1', 'pin.ac1', 0), 0, 0),
    at(pin('load2', '2', 'pin.ac2', 0), SSR.across, 0),
    at(pin('plus', '3 +', 'pin.dcInPositive', 0), 0, SSR.rows),
    at(pin('minus', '4 −', 'pin.dcInNegative', 0), SSR.across, SSR.rows),
  ],
  settings: {},
  electrical: [
    // Input: the opto's LED through its resistor, and the indicator LED beside it.
    resistor('inR', 'plus', '#i', SSR.inputResistor),
    { id: 'opto', kind: 'diode', terminals: ['#i', '#j'], ...IR_EMITTER },
    ammeter('inputSense', '#j', 'minus'),
    resistor('ledR', 'plus', '#l', 2200),
    indicator('led', '#l', 'minus'),
    // Output: the gate path closes while the input is on and the voltage is near zero …
    {
      id: 'gate',
      kind: 'switch',
      terminals: ['load1', '#t'],
      closed: 0,
      control: { primitive: 'inputSense', pullIn: SSR.pullIn, dropOut: SSR.dropOut },
    },
    {
      id: 'zeroCross',
      kind: 'switch',
      terminals: ['#t', '#u'],
      closed: 1,
      control: {
        primitive: 'zeroSense',
        pullIn: SSR.zeroCrossOff / SSR.zeroCrossSense,
        dropOut: SSR.zeroCrossOn / SSR.zeroCrossSense,
        normallyClosed: true,
      },
    },
    resistor('zeroR', 'load1', '#z', SSR.zeroCrossSense),
    ammeter('zeroSense', '#z', 'load2'),
    // … and, like a TRIAC, it holds itself on until the load current falls to zero.
    {
      id: 'latch',
      kind: 'switch',
      terminals: ['load1', '#u'],
      closed: 0,
      control: {
        primitive: 'loadSense',
        pullIn: SSR.holdingCurrent,
        dropOut: SSR.releaseCurrent,
      },
    },
    ammeter('loadSense', '#u', '#v'),
    resistor('output', '#v', 'load2', SSR.onResistance),
    // The opto-isolator's insulation: the input side is not left floating on its own.
    resistor('isolation', 'minus', 'load2', ISOLATION_RESISTANCE),
  ],
  ratings: {
    maxCurrent: SSR.maxCurrent,
    ratedPrimitive: 'output',
    whenDamaged: 'short',
    rms: true,
    supplies: [
      {
        pin: 'plus',
        reference: 'minus',
        max: SSR.maxInput,
        maxReverse: SSR.maxReverseInput,
        nameKey: 'channel.input',
      },
    ],
  },
  lights: [{ primitive: 'led', colour: 'red', fullCurrent: 0.003 }],
  mains: { through: [['load1', 'load2']], singlePole: true },
};

// ---------------------------------------------------------------------------
// IRF520 MOSFET module
// ---------------------------------------------------------------------------

/** The IRF520: threshold about 3 V; 0.27 Ω at 10 V on its gate (Level 1 fit). */
export const IRF520 = {
  thresholdVoltage: 2.8,
  transconductance: 0.53,
  maxCurrent: 9.2,
  maxVoltage: 100,
  /** The module's terminals take up to 24 V on VIN. */
  maxSupply: 24,
  maxSignal: 20,
} as const;

export const irf520Module: ComponentDefinition = {
  id: 'irf520-module',
  ...names('irf520Module'),
  category: 'switch',
  group: 'switches',
  geometry: { kind: 'irf520Module' },
  mount: 'bench',
  terminalHeight: MODULE_TERMINAL_HEIGHT,
  pins: [
    labelled('sig', 'SIG', 0),
    { ...labelled('vcc', 'VCC', 1), nameKey: 'pin.notConnected', optional: true },
    labelled('gnd', 'GND', 2),
    // Terminal blocks along the back edge: V+ and V− to the load, VIN and GND from its supply.
    at(labelled('vplus', 'V+', 0, 0, true), -10, -17),
    at(labelled('vminus', 'V−', 0), -5, -17),
    at(labelled('vin', 'VIN', 0, 0, true), 10, -17),
    at(labelled('gndIn', 'GND', 0, 0, true), 15, -17),
  ],
  settings: {},
  internalShorts: [
    ['vin', 'vplus'],
    ['gnd', 'gndIn'],
  ],
  electrical: [
    // SIG lights the indicator LED through 1 kΩ, and drives the gate through 1 kΩ with a 10 kΩ pull-down.
    resistor('ledR', 'sig', '#l', 1000),
    indicator('led', '#l', 'gnd'),
    resistor('gateR', 'sig', '#g', 1000),
    resistor('pullDown', '#g', 'gnd', 10e3),
    {
      id: 'q',
      kind: 'mosfet',
      terminals: ['vminus', '#g', 'gnd'],
      polarity: 'nmos',
      thresholdVoltage: IRF520.thresholdVoltage,
      transconductance: IRF520.transconductance,
      channelLengthModulation: 0.01,
      bodyDiode: 1e-12,
    },
    // Holds VIN to a level when nothing is wired to it.
    resistor('vinLeak', 'vin', 'gnd', 1e6),
  ],
  ratings: {
    maxCurrent: IRF520.maxCurrent,
    maxVoltage: IRF520.maxVoltage,
    ratedPrimitive: 'q',
    whenDamaged: 'short',
    supplies: [
      {
        pin: 'vin',
        reference: 'gnd',
        max: IRF520.maxSupply,
        maxReverse: 0.5,
        nameKey: 'channel.motorSupply',
      },
      {
        pin: 'sig',
        reference: 'gnd',
        max: IRF520.maxSignal,
        maxReverse: 0.5,
        nameKey: 'channel.input',
      },
    ],
  },
  lights: [{ primitive: 'led', colour: 'red', fullCurrent: 0.003 }],
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// Electromagnet module
// ---------------------------------------------------------------------------

export const ELECTROMAGNET_MODULE = {
  /** The 20 mm holding magnet's coil: about 200 mA at 5 V. */
  coilResistance: 24,
  coilInductance: 0.02,
  /** Coil current (A) that holds a steel puck, and below which it lets go. */
  holdCurrent: 0.12,
  releaseCurrent: 0.05,
  maxVoltage: 6,
  maxReverseVoltage: 0.5,
} as const;

export const electromagnetModule: ComponentDefinition = {
  id: 'electromagnet-module',
  ...names('electromagnetModule'),
  category: 'actuator',
  group: 'actuators',
  geometry: { kind: 'electromagnetModule' },
  pins: [
    pin('s', 'S', 'pin.signal', 0),
    pin('vcc', 'VCC', 'pin.supply', 1),
    pin('gnd', 'GND', 'pin.ground', 2),
  ],
  settings: {},
  stimuli: { puck: { type: 'boolean', default: true } },
  electrical: [
    // S drives the transistor's base through 1 kΩ and lights the indicator LED.
    resistor('baseR', 's', '#b', 1000),
    {
      id: 'q',
      kind: 'bjt',
      terminals: ['#c', '#b', 'gnd'],
      polarity: 'npn',
      saturationCurrent: 1e-14,
      forwardBeta: 200,
      reverseBeta: 2,
    },
    resistor('ledR', 's', '#l', 1000),
    indicator('led', '#l', 'gnd'),
    // The coil from VCC to the collector, with the flyback diode across it.
    resistor('winding', 'vcc', '#w', ELECTROMAGNET_MODULE.coilResistance),
    {
      id: 'coil',
      kind: 'inductor',
      terminals: ['#w', '#c'],
      inductance: ELECTROMAGNET_MODULE.coilInductance,
    },
    { id: 'flyback', kind: 'diode', terminals: ['#c', 'vcc'], ...FLYBACK },
    // The puck's hold: pulled in while the coil carries enough current.
    {
      id: 'hold',
      kind: 'switch',
      terminals: ['#h', 'gnd'],
      closed: 0,
      control: {
        primitive: 'coil',
        pullIn: ELECTROMAGNET_MODULE.holdCurrent,
        dropOut: ELECTROMAGNET_MODULE.releaseCurrent,
      },
    },
    resistor('holdLeak', '#h', 'gnd', 1e6),
  ],
  ratings: {
    maxCurrent: 0.5,
    ratedPrimitive: 'q',
    whenDamaged: 'open',
    supplies: [
      {
        pin: 'vcc',
        reference: 'gnd',
        max: ELECTROMAGNET_MODULE.maxVoltage,
        maxReverse: ELECTROMAGNET_MODULE.maxReverseVoltage,
        nameKey: 'channel.supply',
      },
    ],
  },
  lights: [{ primitive: 'led', colour: 'red', fullCurrent: 0.003 }],
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// Schematic symbols and the drawer list
// ---------------------------------------------------------------------------

/** How each is drawn on the schematic, and its designator prefix. */
export const LIGHT_POWER_SCHEMATIC: Readonly<
  Record<
    string,
    {
      readonly symbol?: string;
      readonly block?: { readonly name: string; readonly dip: boolean };
      readonly prefix: string;
    }
  >
> = {
  'bpw34-photodiode': { symbol: 'photodiode', prefix: 'D' },
  'laser-diode': { symbol: 'laserDiode', prefix: 'LD' },
  'bb910-varactor': { symbol: 'varactor', prefix: 'D' },
  'ne2-neon-lamp': { symbol: 'neonLamp', prefix: 'NE' },
  'grain-of-wheat-bulb': { symbol: 'lamp', prefix: 'LP' },
  'flashing-led': { symbol: 'led', prefix: 'LED' },
  'star-power-led': { symbol: 'led', prefix: 'LED' },
  'slotted-optical-switch': { symbol: 'slottedSwitch', prefix: 'U' },
  'relay-module-4ch': { block: { name: 'RELAY ×4', dip: false }, prefix: 'K' },
  'solid-state-relay': { block: { name: 'SSR', dip: false }, prefix: 'K' },
  'irf520-module': { block: { name: 'IRF520', dip: false }, prefix: 'Q' },
  'ky008-laser-module': { block: { name: 'LASER', dip: false }, prefix: 'U' },
  'laser-receiver-module': { block: { name: 'LASER RX', dip: false }, prefix: 'U' },
  'electromagnet-module': { block: { name: 'MAGNET', dip: false }, prefix: 'EM' },
};

/** The #273 and #244 Components, in parts-drawer order within each group. */
export const lightPowerComponents: readonly ComponentDefinition[] = [
  bpw34,
  laserDiode,
  bb910,
  ne2,
  grainOfWheat,
  flashingLed,
  starPowerLed,
  slottedSwitch,
  relayModule4,
  solidStateRelay,
  irf520Module,
  ky008,
  laserReceiver,
  electromagnetModule,
];
