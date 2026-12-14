import { fixedScore, SOUND_MODES, soundBlock } from './audio';
import {
  LED_EMISSION_COEFFICIENT,
  LED_SATURATION_CURRENT,
  LED_SERIES_RESISTANCE,
} from './components';
import { PLUG_FUSES } from './household';
import type { LibrarySchematic } from './library';
import type {
  ComponentDefinition,
  Param,
  PinDefinition,
  PrimitiveDefinition,
  ResistorPrimitive,
  ThermostatDefinition,
} from './types';

/**
 * More household fittings (#291, ADR-0067): a mains smoke alarm with its test
 * button and interlink, a fused spur, a socket with USB ports, a ceiling
 * rose, a contactor, an immersion heater with its thermostats and a shaver
 * socket. Like the other household Components they sit on the Bench with
 * brass screw terminals, work from the Mains supply and behind its
 * protective devices, and are built from the closed primitive set
 * (ADR-0005). Nothing here is a wiring guide: real mains is for electricians.
 */

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

const geometry = (style: string) => ({ kind: 'household', params: { style } });

/** A screw terminal `x` Holes along, `z` Holes back. */
const terminal = (
  id: string,
  nameKey: string,
  x: number,
  z = 0,
  name = id,
  optional = false,
): PinDefinition => ({
  id,
  name,
  nameKey: `pin.${nameKey}`,
  offset: { x, z },
  ...(optional && { optional: true }),
});
/** A terminal named by its label ("13 pin"). */
const labelled = (id: string, name: string, x: number, z = 0): PinDefinition => ({
  id,
  name,
  nameKey: 'pin.mcu.labelled',
  offset: { x, z },
});

const resistor = (id: string, a: string, b: string, resistance: Param): ResistorPrimitive => ({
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
const diode = (id: string, anode: string, cathode: string): PrimitiveDefinition => ({
  id,
  kind: 'diode',
  terminals: [anode, cathode],
  saturationCurrent: 1e-12,
  emissionCoefficient: 1.8,
  seriesResistance: 0.05,
});

/** A closed contact, or a sense element in series with a load (Ω). */
const SENSE = 0.005;
/** Mains-side parts' rated voltage (V RMS). */
const RATED = 230;
/** An isolated side joins the rest of the Circuit through this (Ω), as a transformer's does. */
const ISOLATION = 100e6;
/** An appliance's insulation between its live parts and its metal (Ω). */
const INSULATION = 10e6;
/** A 230 V fitting burns out at 130% of that (RMS), as a lamp does. */
const OVER_VOLTAGE = 299;

/**
 * An indicator neon (a fused spur's, a socket's): a lamp of a fraction of a
 * watt with a big series resistor, which glows while it has the mains.
 */
const neon = (id: string, a: string, b: string): PrimitiveDefinition => ({
  ...resistor(id, a, b, (RATED * RATED) / 0.1),
  heat: { kind: 'filament', ratedPower: 0.1, ratedTemperature: 100, timeConstant: 0.05 },
});

// ---------------------------------------------------------------------------
// Smoke alarm
// ---------------------------------------------------------------------------

/** The smoke alarm's backup battery (V) and the interlink's drive resistor (Ω). */
export const SMOKE_ALARM_BATTERY = 9;
export const INTERLINK_DRIVE = 100;
/** Interlink current that sets a linked alarm off (A): about 4 V on its IC terminal. */
export const INTERLINK_PULL_IN = 0.0004;
/** The red light's series resistor's power while it sounds (W): its level is 1 then. */
const SOUNDING_POWER = 0.12;

/**
 * A mains smoke alarm (#291): powered from the lighting circuit, with a 9 V
 * backup battery inside, so it still sounds in a power cut. Smoke, or a press
 * of its test button, sounds it and drives its interlink (IC) terminal to
 * 9 V above neutral; every alarm whose IC is wired to that one hears it and
 * sounds too. Only the alarm that sensed the smoke drives the line, so they
 * all go quiet once the smoke clears. Its green light shows it has mains.
 */
export const smokeAlarm: ComponentDefinition = {
  id: 'smoke-alarm',
  ...names('smokeAlarm'),
  category: 'sensor',
  group: 'household',
  mount: 'bench',
  geometry: geometry('smokeAlarm'),
  pins: [terminal('L', 'live', 0), terminal('N', 'neutral', 3), labelled('IC', 'IC', 6)],
  settings: {},
  stimuli: {
    smoke: { type: 'boolean', default: false },
    test: { type: 'boolean', default: false },
  },
  electrical: [
    // About half a watt from the mains: the green light shows it.
    {
      ...resistor('supply', 'L', 'N', (RATED * RATED) / 0.5),
      heat: { kind: 'filament', ratedPower: 0.5, ratedTemperature: 100, timeConstant: 0.05 },
    },
    {
      id: 'battery',
      kind: 'voltageSource',
      terminals: ['#b', 'N'],
      voltage: SMOKE_ALARM_BATTERY,
      seriesResistance: 2,
    },
    // Smoke in its chamber, or the test button, sets it off.
    { id: 'sensor', kind: 'switch', terminals: ['#b', '#a'], closed: 0, stimulus: 'smoke' },
    { id: 'testButton', kind: 'switch', terminals: ['#b', '#t'], closed: 0, stimulus: 'test' },
    resistor('testContact', '#t', '#a', SENSE),
    resistor('alarmHold', '#a', 'N', 100e3),
    // It drives the interlink only when it set itself off.
    diode('drive', '#a', '#i'),
    resistor('driveResistor', '#i', 'IC', INTERLINK_DRIVE),
    resistor('interlinkPull', 'IC', 'N', 100e3),
    // The interlink input: a linked alarm's drive sets it off as well.
    { id: 'listen', kind: 'inductor', terminals: ['IC', '#k'], inductance: 0.001 },
    resistor('listenResistor', '#k', 'N', 10e3),
    {
      id: 'linked',
      kind: 'switch',
      terminals: ['#b', '#s'],
      closed: 0,
      control: { primitive: 'listen', pullIn: INTERLINK_PULL_IN, dropOut: 0.0002 },
    },
    diode('own', '#a', '#s'),
    // The sounder and its red light, on while it sounds.
    resistor('sounderHold', '#s', 'N', 100e3),
    resistor('ledResistor', '#s', '#l', 330),
    {
      id: 'alarmLed',
      kind: 'diode',
      terminals: ['#l', 'N'],
      saturationCurrent: LED_SATURATION_CURRENT.red,
      emissionCoefficient: LED_EMISSION_COEFFICIENT,
      seriesResistance: LED_SERIES_RESISTANCE,
    },
    soundBlock({
      mode: SOUND_MODES.score,
      vcc: '#s',
      gnd: 'N',
      params: { ...fixedScore('sounder', 60, 'square'), volts: SMOKE_ALARM_BATTERY },
    }),
  ],
  lights: [
    { primitive: 'supply', colour: 'green', fullCurrent: 1, filament: true },
    // Its level over a cycle is how a check tells it is sounding (#291).
    { primitive: 'ledResistor', colour: 'red', fullCurrent: 0.02, fullPower: SOUNDING_POWER },
  ],
  // A 230 V alarm: burns out its supply at 130% of that, as a lamp does.
  ratings: { maxVoltage: OVER_VOLTAGE, ratedPrimitive: 'supply', whenDamaged: 'open', rms: true },
  mains: { load: { live: 'L', neutral: 'N' } },
};

// ---------------------------------------------------------------------------
// Fused spur
// ---------------------------------------------------------------------------

/**
 * A switched fused spur (a fused connection unit): it feeds one fixed
 * appliance from a ring through its own fuse (3, 5 or 13 A), with a
 * double-pole switch and a red neon that glows while its output is live.
 */
export const fusedSpur: ComponentDefinition = {
  id: 'fused-spur',
  ...names('fusedSpur'),
  category: 'switch',
  group: 'household',
  mount: 'bench',
  geometry: geometry('fusedSpur'),
  pins: [
    terminal('Lin', 'supplyLive', 0),
    terminal('Nin', 'supplyNeutral', 3),
    terminal('E', 'earth', 6),
    terminal('Lout', 'loadLive', 0, -5),
    terminal('Nout', 'loadNeutral', 3, -5),
    terminal('Eout', 'earth', 6, -5),
  ],
  settings: {
    fuse: { type: 'number', unit: 'A', default: 13, min: 3, max: 13, allowed: PLUG_FUSES },
  },
  stimuli: { on: { type: 'boolean', default: true } },
  electrical: [
    resistor('fuse', 'Lin', '#f', SENSE),
    closedSwitch('fuseLink', '#f', '#s'),
    { id: 'switchL', kind: 'switch', terminals: ['#s', 'Lout'], closed: 1, stimulus: 'on' },
    { id: 'switchN', kind: 'switch', terminals: ['Nin', 'Nout'], closed: 1, stimulus: 'on' },
    neon('neon', 'Lout', 'Nout'),
  ],
  internalShorts: [['E', 'Eout']],
  lights: [{ primitive: 'neon', colour: 'red', fullCurrent: 1, filament: true }],
  // A 230 V fitting: on the wrong voltage (130% of that) it burns out, as a lamp does.
  ratings: { maxVoltage: OVER_VOLTAGE, ratedPrimitive: 'neon', whenDamaged: 'open', rms: true },
  protection: [
    {
      id: 'fuse',
      type: 'fuse',
      sense: 'fuse',
      rating: { setting: 'fuse' },
      opens: ['fuseLink'],
      nameKey: 'protection.spurFuse',
    },
  ],
  mains: {
    through: [
      ['Lin', 'Lout'],
      ['Nin', 'Nout'],
    ],
  },
};

// ---------------------------------------------------------------------------
// USB wall socket
// ---------------------------------------------------------------------------

/** The USB ports' voltage (V) and the most current they share (A). */
export const USB_VOLTS = 5.1;
export const USB_MAX_CURRENT = 3;
/** The supply's own draw from the mains (Ω, about 0.3 W), and its sensing choke (H): a 50 ms lag. */
const USB_STANDBY = 176e3;
const USB_CHOKE = 8800;
/** The sensed mains current (A) that starts the ports, and the current they stop below. */
const USB_START = 0.0008;
const USB_STOP = 0.0004;

/**
 * A socket with two USB charging ports (#291): the socket is wired as any
 * other, and a small isolated supply inside gives the ports a steady 5 V,
 * sharing up to about 2 A, while the socket has the mains. The supply is
 * modelled by what it does, not part by part: it senses the mains through a
 * rectifier and a choke (as a contactor's coil does), and while the mains is
 * there it switches a 5 V source onto the ports. The ports are isolated from
 * the mains, joined to it only through a very high resistance.
 */
export const usbWallSocket: ComponentDefinition = {
  id: 'usb-wall-socket',
  ...names('usbWallSocket'),
  category: 'source',
  group: 'household',
  mount: 'bench',
  geometry: geometry('usbSocket'),
  pins: [
    terminal('L', 'live', 0),
    terminal('N', 'neutral', 3),
    terminal('E', 'earth', 6),
    terminal('outL', 'outletLive', 0, -5, 'outL', true),
    terminal('outN', 'outletNeutral', 3, -5, 'outN', true),
    terminal('outE', 'outletEarth', 6, -5, 'outE', true),
    terminal('usb5v', 'supply', 9, -5, 'usb5v', true),
    terminal('usbGnd', 'ground', 11, -5, 'usbGnd', true),
  ],
  settings: {},
  electrical: [
    // It senses the mains: a rectifier, a choke and its own small draw.
    diode('rectifier1', 'L', '#cp'),
    diode('rectifier2', 'N', '#cp'),
    diode('rectifier3', '#cn', 'L'),
    diode('rectifier4', '#cn', 'N'),
    { id: 'sense', kind: 'inductor', terminals: ['#cp', '#cw'], inductance: USB_CHOKE },
    resistor('standby', '#cw', '#cn', USB_STANDBY),
    // While the mains is there, the ports have a steady 5 V.
    {
      id: 'regulator',
      kind: 'voltageSource',
      terminals: ['#v', 'usbGnd'],
      voltage: USB_VOLTS,
      seriesResistance: 0.05,
    },
    {
      id: 'enable',
      kind: 'switch',
      terminals: ['#v', '#o'],
      closed: 0,
      control: { primitive: 'sense', pullIn: USB_START, dropOut: USB_STOP },
    },
    resistor('output', '#o', 'usb5v', SENSE),
    resistor('bleed', 'usb5v', 'usbGnd', 10e3),
    resistor('isolation', 'usbGnd', 'N', ISOLATION),
  ],
  internalShorts: [
    ['L', 'outL'],
    ['N', 'outN'],
    ['E', 'outE'],
  ],
  // The ports share about 2 A; much more burns out the supply.
  ratings: {
    maxCurrent: USB_MAX_CURRENT,
    continuousCurrent: 2.1,
    ratedPrimitive: 'output',
    whenDamaged: 'open',
    rms: true,
  },
};

// ---------------------------------------------------------------------------
// Ceiling rose
// ---------------------------------------------------------------------------

/**
 * A loop-in ceiling rose: the round fitting a pendant lamp hangs from. Its
 * terminals are in banks joined inside: the loop (live in, live on to the
 * next rose, live down to the switch), the neutrals, the switched live (back
 * from the switch, and down the flex to the lamp) and the earths.
 */
export const ceilingRose: ComponentDefinition = {
  id: 'ceiling-rose',
  ...names('ceilingRose'),
  category: 'reference',
  group: 'household',
  mount: 'bench',
  geometry: geometry('ceilingRose'),
  pins: [
    terminal('L1', 'live', 0, 0, 'L1', true),
    terminal('L2', 'live', 2, 0, 'L2', true),
    terminal('L3', 'live', 4, 0, 'L3', true),
    terminal('N1', 'neutral', 7, 0, 'N1', true),
    terminal('N2', 'neutral', 9, 0, 'N2', true),
    terminal('N3', 'neutral', 11, 0, 'N3', true),
    terminal('SL1', 'switchedLive', 14, 0, 'SL1', true),
    terminal('SL2', 'switchedLive', 16, 0, 'SL2', true),
    terminal('E1', 'earth', 6, -5, 'E1', true),
    terminal('E2', 'earth', 8, -5, 'E2', true),
    terminal('E3', 'earth', 10, -5, 'E3', true),
  ],
  settings: {},
  // The insulation between its live and neutral banks: on the wrong voltage
  // (130% of 230 V) it breaks down and shorts them, so the supply's
  // protection trips.
  electrical: [resistor('insulation', 'L1', 'N1', INSULATION)],
  ratings: {
    maxVoltage: OVER_VOLTAGE,
    ratedPrimitive: 'insulation',
    whenDamaged: 'short',
    rms: true,
  },
  internalShorts: [
    ['L1', 'L2', 'L3'],
    ['N1', 'N2', 'N3'],
    ['SL1', 'SL2'],
    ['E1', 'E2', 'E3'],
  ],
};

// ---------------------------------------------------------------------------
// Contactor
// ---------------------------------------------------------------------------

/** Coil voltages, and each coil's winding resistance (Ω) and inductance (H): both draw about 30 mA. */
export const CONTACTOR_COILS = ['230', '24'] as const;
const COIL_RESISTANCE = { '230': 6900, '24': 673 };
const COIL_INDUCTANCE = { '230': 345, '24': 33.7 };
const COIL_DAMPING = { '230': 69e3, '24': 6730 };
/** The coil current that pulls the contacts in, and the current they drop out below (A). */
export const CONTACTOR_PULL_IN = 0.02;
export const CONTACTOR_DROP_OUT = 0.008;
/** The most current the coil takes without burning out (A). */
export const CONTACTOR_COIL_MAX = 0.06;

const POLES = [1, 2, 3] as const;
/** An open contact's leak, and each pole's tie to the coil (Ω). */
const CONTACT_LEAK = 1e9;
const TIE = 100e6;
const pulled = { primitive: 'coil', pullIn: CONTACTOR_PULL_IN, dropOut: CONTACTOR_DROP_OUT };

/**
 * A contactor: a heavy-duty relay that switches a big load (a motor, a
 * heater) from a small control circuit. Its coil (A1, A2) pulls in three
 * main contacts (1-2, 3-4, 5-6) and an auxiliary contact (13-14). The coil
 * runs from 230 V or 24 V, AC or DC, through a rectifier, as many modern
 * coils do; the wrong voltage won't pull it in, or burns it out.
 */
export const contactor: ComponentDefinition = {
  id: 'contactor',
  ...names('contactor'),
  category: 'switch',
  group: 'household',
  mount: 'bench',
  geometry: geometry('contactor'),
  pins: [
    labelled('A1', 'A1', 12, -6),
    labelled('l1', '1/L1', 0, -6),
    labelled('l2', '3/L2', 3, -6),
    labelled('l3', '5/L3', 6, -6),
    labelled('no13', '13', 9, -6),
    labelled('A2', 'A2', 12),
    labelled('t1', '2/T1', 0),
    labelled('t2', '4/T2', 3),
    labelled('t3', '6/T3', 6),
    labelled('no14', '14', 9),
  ],
  settings: {
    coilVoltage: { type: 'enum', options: CONTACTOR_COILS, default: '230' },
  },
  electrical: [
    diode('rectifier1', 'A1', '#cp'),
    diode('rectifier2', 'A2', '#cp'),
    diode('rectifier3', '#cn', 'A1'),
    diode('rectifier4', '#cn', 'A2'),
    {
      id: 'coil',
      kind: 'inductor',
      terminals: ['#cp', '#cw'],
      inductance: { lookup: 'coilVoltage', table: COIL_INDUCTANCE },
    },
    resistor('winding', '#cw', '#cn', { lookup: 'coilVoltage', table: COIL_RESISTANCE }),
    // Its windings' own damping: the coil's current dies away through it, not
    // into nothing, if the winding burns open.
    resistor('damping', '#cp', '#cw', { lookup: 'coilVoltage', table: COIL_DAMPING }),
    ...POLES.flatMap((n): PrimitiveDefinition[] => [
      resistor(`pole${n}`, `l${n}`, `#p${n}`, SENSE),
      {
        id: `main${n}`,
        kind: 'switch',
        terminals: [`#p${n}`, `t${n}`],
        closed: 0,
        control: pulled,
      },
      // A pole with nothing on it must still be tied to something for the solver:
      // across its contacts, and to the coil, far too weakly to notice.
      resistor(`leak${n}`, `t${n}`, `l${n}`, CONTACT_LEAK),
      resistor(`tie${n}`, `l${n}`, 'A2', TIE),
    ]),
    { id: 'aux', kind: 'switch', terminals: ['no13', 'no14'], closed: 0, control: pulled },
    resistor('leakAux', 'no13', 'no14', CONTACT_LEAK),
    resistor('tieAux', 'no13', 'A2', TIE),
  ],
  // Only the winding burns open: the coil's current then dies away through its damping.
  ratings: {
    ratedChannels: [
      { primitive: 'winding', nameKey: 'channel.input', maxCurrent: CONTACTOR_COIL_MAX },
    ],
    whenDamaged: 'open',
    rms: true,
  },
  mains: {
    through: POLES.map((n) => [`l${n}`, `t${n}`] as const),
  },
};

// ---------------------------------------------------------------------------
// Immersion heater
// ---------------------------------------------------------------------------

/** The immersion heater's sizes (W). */
export const IMMERSION_POWERS = [1000, 2000, 3000] as const;
/** Its safety cut-out's temperature (°C): it opens there and stays open. */
export const IMMERSION_CUT_OUT = 85;
/** The thermostat's switching gap (°C). */
const IMMERSION_DIFFERENTIAL = 4;
/** The water it would reach with no thermostat at all (°C): boiling. */
const IMMERSION_FLAT_OUT = 100;

const stat = (setTemperature: Param, mode: ThermostatDefinition['mode']): ThermostatDefinition => ({
  setTemperature,
  differential: IMMERSION_DIFFERENTIAL,
  mode,
});

/**
 * An immersion heater for a hot water tank, with its rod thermostat: a
 * sheathed heating element (3 kW by default) whose temperature is the
 * water's, a thermostat that keeps the water at its set temperature, and a
 * safety cut-out that opens at 85 °C if the thermostat ever sticks, and
 * stays open. Its metal sheath is bonded to earth.
 */
export const immersionHeater: ComponentDefinition = {
  id: 'immersion-heater',
  ...names('immersionHeater'),
  category: 'actuator',
  group: 'household',
  mount: 'bench',
  geometry: geometry('immersionHeater'),
  pins: [terminal('L', 'live', 0), terminal('N', 'neutral', 3), terminal('E', 'earth', 6)],
  settings: {
    power: {
      type: 'number',
      unit: 'W',
      default: 3000,
      min: 1000,
      max: 3000,
      allowed: IMMERSION_POWERS,
    },
    setTemperature: { type: 'number', unit: '°C', default: 60, min: 10, max: 75 },
    // How fast the tank warms: here seconds stand in for minutes.
    warmUpTime: { type: 'number', unit: 's', default: 60, min: 5, max: 3600 },
  },
  electrical: [
    {
      id: 'thermostat',
      kind: 'switch',
      terminals: ['L', '#t'],
      closed: 1,
      thermostat: stat({ setting: 'setTemperature' }, 'heating'),
    },
    {
      id: 'element',
      kind: 'resistor',
      terminals: ['#t', '#u'],
      resistance: { quotient: [RATED * RATED, { setting: 'power' }] },
      heat: {
        kind: 'element',
        ratedPower: { setting: 'power' },
        ratedTemperature: IMMERSION_FLAT_OUT,
        timeConstant: { setting: 'warmUpTime' },
      },
    },
    // The cut-out breaks the other side of the element (it is double-pole on the real one).
    {
      id: 'cutOut',
      kind: 'switch',
      terminals: ['#u', 'N'],
      closed: 1,
      thermostat: stat(IMMERSION_CUT_OUT, 'cut-out'),
    },
    resistor('bond', '#sheath', 'E', 0.05),
    resistor('insulation', '#sheath', 'N', INSULATION),
  ],
  // On the wrong voltage (130% of 230 V) its element burns out.
  ratings: { maxVoltage: OVER_VOLTAGE, ratedPrimitive: 'element', whenDamaged: 'open', rms: true },
  mains: { load: { live: 'L', neutral: 'N' }, exposedMetal: '#sheath', bond: 'bond' },
};

// ---------------------------------------------------------------------------
// Shaver socket
// ---------------------------------------------------------------------------

/** The shaver socket's two outputs (V), and the current each may give (A): 20 VA. */
export const SHAVER_OUTPUTS = ['230', '115'] as const;
export const SHAVER_RATING: Readonly<Record<(typeof SHAVER_OUTPUTS)[number], number>> = {
  '230': 20 / 230,
  '115': 20 / 115,
};
const SHAVER_WINDING = 2;
const SHAVER_SENSE = 0.01;
const shaverRatio: Param = { lookup: 'voltage', table: { '230': 1, '115': 0.5 } };

/**
 * A shaver socket: the only socket allowed near a bath. Its isolating
 * transformer gives 230 V or 115 V that is not tied to earth, so touching
 * one of its pins and a tap gives no shock. It can give only 20 W: a
 * thermal cut-out opens on more, until it has cooled and is reset.
 */
export const shaverSocket: ComponentDefinition = {
  id: 'shaver-socket',
  ...names('shaverSocket'),
  category: 'source',
  group: 'household',
  mount: 'bench',
  geometry: geometry('shaverSocket'),
  pins: [
    terminal('L', 'live', 0),
    terminal('N', 'neutral', 3),
    terminal('E', 'earth', 6),
    terminal('S1', 'secondary1', 1, -5),
    terminal('S2', 'secondary2', 5, -5),
  ],
  settings: { voltage: { type: 'enum', options: SHAVER_OUTPUTS, default: '230' } },
  stimuli: { reset: { type: 'boolean', default: false } },
  electrical: [
    {
      id: 'secondary',
      kind: 'currentSource',
      terminals: ['#s2', '#sx'],
      current: 0,
      control: {
        terminals: ['L', 'N'],
        gain: { product: [shaverRatio, 1 / SHAVER_WINDING] },
      },
    },
    resistor('winding', '#sx', '#s2', SHAVER_WINDING),
    resistor('sense', '#sx', '#c', SHAVER_SENSE),
    closedSwitch('cutOut', '#c', 'S1'),
    resistor('return', '#s2', 'S2', SENSE),
    {
      id: 'primary',
      kind: 'currentSource',
      terminals: ['L', 'N'],
      current: 0,
      control: {
        terminals: ['#sx', '#c'],
        gain: { product: [shaverRatio, 1 / SHAVER_SENSE] },
      },
    },
    resistor('magnetising', 'L', 'N', 1e6),
    resistor('isolation', 'S2', 'N', ISOLATION),
    // The earthed screen between the windings, and its box.
    resistor('screen', '#screen', 'E', 0.05),
    resistor('screenInsulation', '#screen', 'N', INSULATION),
  ],
  protection: [
    {
      id: 'cutOut',
      type: 'mcb',
      sense: 'sense',
      rating: { lookup: 'voltage', table: SHAVER_RATING },
      opens: ['cutOut'],
      reset: 'reset',
      nameKey: 'protection.shaverCutOut',
    },
  ],
  // On the wrong voltage (130% of 230 V) its transformer burns out.
  ratings: {
    maxVoltage: OVER_VOLTAGE,
    ratedPrimitive: 'magnetising',
    whenDamaged: 'open',
    rms: true,
  },
};

export const householdFittingComponents: readonly ComponentDefinition[] = [
  smokeAlarm,
  fusedSpur,
  usbWallSocket,
  ceilingRose,
  contactor,
  immersionHeater,
  shaverSocket,
];

/** How each fitting is drawn on the schematic: a labelled block, as the other household parts. */
export const HOUSEHOLD_FITTING_SCHEMATIC: Readonly<Record<string, LibrarySchematic>> = {
  'smoke-alarm': { block: { name: 'SMOKE', dip: false }, prefix: 'SD' },
  'fused-spur': { block: { name: 'FCU', dip: false }, prefix: 'FCU' },
  'usb-wall-socket': { block: { name: 'SKT USB', dip: false }, prefix: 'SK' },
  'ceiling-rose': { block: { name: 'ROSE', dip: false }, prefix: 'CR' },
  contactor: { block: { name: 'KM', dip: false }, prefix: 'KM' },
  'immersion-heater': { block: { name: 'IMM', dip: false }, prefix: 'E' },
  'shaver-socket': { block: { name: 'SHAVER', dip: false }, prefix: 'SK' },
};
