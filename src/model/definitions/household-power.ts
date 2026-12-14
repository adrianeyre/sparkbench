import { MAINS_SUPPLIES } from './household';
import { names, pin } from './extras';
import type { ComponentDefinition, Param, PrimitiveDefinition } from './types';

/**
 * Heat, solar and backup power for household wiring (#200, #201; ADR-0069): a
 * generator, a heating element, a thermostat, a time switch, a solar panel,
 * an inverter, a battery backup unit and a changeover switch. They work with
 * the Mains supply and lamp holder of #192 and #193 (`./household`).
 *
 * They are built from the closed primitive set (ADR-0005). A heating element
 * is a resistor that warms with its power; a thermostat's and a time switch's
 * contacts are switches that follow a temperature or the time of day; a solar
 * panel is a current source that follows the sunlight with diodes across it;
 * and an inverter balances the power on its two sides (all ADR-0069).
 *
 * Like the other household Components they sit on the Bench (`mount:
 * 'bench'`), with screw terminals that Wires connect to. Mains-side parts are
 * rated at 230 V; a 230 V part on a 120 V supply gets a quarter of its power.
 */

/** Sine peaks are √2 times the RMS voltage of each of the Mains supply's choices. */
const MAINS_PEAK: Readonly<Record<string, number>> = {
  '230V50Hz': 230 * Math.SQRT2,
  '120V60Hz': 120 * Math.SQRT2,
};
const MAINS_HZ: Readonly<Record<string, number>> = { '230V50Hz': 50, '120V60Hz': 60 };
/** The voltage mains-side parts are rated at (V RMS). */
export const RATED_MAINS_VOLTS = 230;
/** Nominal voltages of battery systems (V). */
export const BATTERY_SYSTEMS = ['12', '24', '48'] as const;

/** Every live part of an isolated side joins the rest of the Circuit through this (Ω): an inverter's isolation. */
const ISOLATION_RESISTANCE = 1e6;

const mains = (setting = 'supply') => ({
  amplitude: { lookup: setting, table: MAINS_PEAK } as Param,
  frequency: { lookup: setting, table: MAINS_HZ } as Param,
});

/** An AC supply with its own on switch: a generator. */
function acSupply(
  id: string,
  key: string,
  style: string,
  onSetting: string,
  seriesResistance: number,
): ComponentDefinition {
  return {
    id,
    ...names(key),
    category: 'source',
    group: 'household',
    mount: 'bench',
    geometry: { kind: 'householdPower', params: { style, terminals: 'LNE' } },
    pins: [
      pin('live', 'L', 'pin.live', 0),
      pin('neutral', 'N', 'pin.neutral', 3),
      pin('earth', 'E', 'pin.earth', 6, 0, true),
    ],
    settings: {
      supply: { type: 'enum', options: MAINS_SUPPLIES, default: '230V50Hz' },
      [onSetting]: { type: 'boolean', default: true },
    },
    electrical: [
      {
        id: 'source',
        kind: 'voltageSource',
        terminals: ['#l', 'neutral'],
        voltage: 0,
        seriesResistance,
        sine: mains(),
      },
      { id: 'switch', kind: 'switch', terminals: ['#l', 'live'], closed: { flag: onSetting } },
      // Earth is joined to neutral at the supply, as most homes' supplies are.
      { id: 'earthing', kind: 'resistor', terminals: ['earth', 'neutral'], resistance: 0.5 },
    ],
    referencePin: 'neutral',
  };
}

/** A petrol generator: the same AC, from a weaker source, while it runs. */
export const generator = acSupply('generator', 'generator', 'generator', 'running', 1.2);

const RATED: Param = RATED_MAINS_VOLTS;
/** R = V² ÷ P at the rated voltage, for a wattage Setting. */
const ratedResistance = (setting: string): Param => ({
  quotient: [{ product: [RATED, RATED] }, { setting }],
});

/** A heating element (a kettle's, an immersion heater's, a toaster's): it warms with its power. */
export const heatingElement: ComponentDefinition = {
  id: 'heating-element',
  ...names('heatingElement'),
  category: 'actuator',
  group: 'household',
  mount: 'bench',
  geometry: { kind: 'householdPower', params: { style: 'element', terminals: 'LN' } },
  pins: [pin('live', 'L', 'pin.live', 0), pin('neutral', 'N', 'pin.neutral', 3)],
  settings: {
    power: {
      type: 'number',
      unit: 'W',
      default: 1000,
      min: 50,
      max: 3000,
      allowed: [50, 100, 250, 500, 1000, 2000, 3000],
    },
    maxTemperature: { type: 'number', unit: '°C', default: 100, min: 30, max: 400 },
    warmUpTime: { type: 'number', unit: 's', default: 20, min: 1, max: 3600 },
  },
  electrical: [
    {
      id: 'element',
      kind: 'resistor',
      terminals: ['live', 'neutral'],
      resistance: ratedResistance('power'),
      heat: {
        kind: 'element',
        ratedPower: { setting: 'power' },
        ratedTemperature: { setting: 'maxTemperature' },
        timeConstant: { setting: 'warmUpTime' },
      },
    },
  ],
  // Glows dull red as it nears the temperature it would reach if left on.
  lights: [{ primitive: 'element', colour: 'red', fullCurrent: 1, filament: true }],
  // A load: its live and neutral must not be swapped (#195).
  mains: { load: { live: 'live', neutral: 'neutral' } },
};

/** A bimetal thermostat: contacts that open and close at a set temperature. */
export const thermostat: ComponentDefinition = {
  id: 'thermostat',
  ...names('thermostat'),
  category: 'switch',
  group: 'household',
  mount: 'bench',
  geometry: { kind: 'householdPower', params: { style: 'thermostat', terminals: '12' } },
  pins: [pin('1', '1', 'pin.side1', 0), pin('2', '2', 'pin.side2', 3)],
  settings: {
    setTemperature: { type: 'number', unit: '°C', default: 60, min: -30, max: 300 },
    differential: { type: 'number', unit: '°C', default: 1, min: 0.2, max: 20 },
    mode: { type: 'enum', options: ['heating', 'cooling', 'cut-out'], default: 'heating' },
  },
  stimuli: {
    temperature: { type: 'number', unit: '°C', default: 20, min: -30, max: 120, step: 1 },
  },
  electrical: [
    {
      id: 'contacts',
      kind: 'switch',
      terminals: ['1', '2'],
      closed: 1,
      thermostat: {
        setTemperature: { setting: 'setTemperature' },
        differential: { setting: 'differential' },
        modeSetting: 'mode',
        stimulus: 'temperature',
      },
    },
  ],
  // A single-pole switch: it belongs in the live, never the neutral (#196).
  mains: { through: [['1', '2']], singlePole: true },
};

/** A time switch: contacts closed between its on and off times, every day. */
export const timeSwitch: ComponentDefinition = {
  id: 'time-switch',
  ...names('timeSwitch'),
  category: 'switch',
  group: 'household',
  mount: 'bench',
  geometry: { kind: 'householdPower', params: { style: 'clock', terminals: '12' } },
  pins: [pin('1', '1', 'pin.side1', 0), pin('2', '2', 'pin.side2', 3)],
  settings: {
    onTime: { type: 'number', unit: 's', default: 5, min: 0, max: 86_399 },
    offTime: { type: 'number', unit: 's', default: 65, min: 0, max: 86_399 },
  },
  electrical: [
    {
      id: 'contacts',
      kind: 'switch',
      terminals: ['1', '2'],
      closed: 0,
      timer: { on: { setting: 'onTime' }, off: { setting: 'offTime' } },
    },
  ],
  // A single-pole switch: it belongs in the live, never the neutral (#196).
  mains: { through: [['1', '2']], singlePole: true },
};

/** Open-circuit voltage of the solar panel's 60 cells in full sun (V), and its current at maximum power per watt (A/W). */
export const SOLAR_OPEN_CIRCUIT_VOLTS = 37;
const SOLAR_AMPS_PER_WATT = 1 / 31 / 0.94;
/** Full sun (W/m²). */
export const FULL_SUN = 1000;

/**
 * A roof solar panel of 60 cells: a light-driven current source with the
 * cells' diodes across it, so it gives about 37 V open circuit and its rated
 * power at about 31 V in full sun, and nothing in the dark.
 */
export const solarPanel: ComponentDefinition = {
  id: 'solar-panel',
  ...names('solarPanel'),
  category: 'source',
  group: 'household',
  mount: 'bench',
  geometry: { kind: 'householdPower', params: { style: 'solar', terminals: '+-' } },
  pins: [pin('positive', '+', 'pin.positive', 0), pin('negative', '−', 'pin.negative', 3)],
  settings: {
    power: {
      type: 'number',
      unit: 'W',
      default: 300,
      min: 10,
      max: 400,
      allowed: [10, 50, 100, 200, 300, 400],
    },
  },
  stimuli: {
    sunlight: { type: 'number', unit: 'W/m²', default: FULL_SUN, min: 0, max: FULL_SUN, step: 10 },
  },
  electrical: [
    {
      id: 'light',
      kind: 'currentSource',
      terminals: ['negative', 'positive'],
      current: { product: [{ setting: 'power' }, SOLAR_AMPS_PER_WATT] },
      scaleBy: { stimulus: 'sunlight', reference: FULL_SUN },
    },
    {
      id: 'cells',
      kind: 'diode',
      terminals: ['positive', 'negative'],
      // Sixty cells in series: 60 × n = 1.3 each. The saturation current grows with the
      // panel's size, so every size gives the same voltage.
      saturationCurrent: { product: [{ setting: 'power' }, 1.6e-10] },
      emissionCoefficient: 78,
      seriesResistance: 0,
    },
    { id: 'shunt', kind: 'resistor', terminals: ['positive', 'negative'], resistance: 2000 },
  ],
  referencePin: 'negative',
};

const batteryTable = (perVolt: number): Param => ({
  lookup: 'voltage',
  table: Object.fromEntries(BATTERY_SYSTEMS.map((v) => [v, Number(v) * perVolt])),
});

/**
 * An inverter: DC in from a battery or solar panel, mains AC out. It starts
 * when its input reaches 90% of its battery system's voltage and stops below
 * 80%, then tries again after 3 s.
 */
export const inverter: ComponentDefinition = {
  id: 'inverter',
  ...names('inverter'),
  category: 'source',
  group: 'household',
  mount: 'bench',
  geometry: { kind: 'householdPower', params: { style: 'inverter', terminals: '+-LN' } },
  pins: [
    pin('dcPositive', '+', 'pin.dcInPositive', 0),
    pin('dcNegative', '−', 'pin.dcInNegative', 3),
    pin('live', 'L', 'pin.live', 6),
    pin('neutral', 'N', 'pin.neutral', 9),
  ],
  settings: {
    voltage: { type: 'enum', options: BATTERY_SYSTEMS, default: '24' },
    supply: { type: 'enum', options: MAINS_SUPPLIES, default: '230V50Hz' },
  },
  electrical: [
    // The input capacitor that smooths the current it draws.
    {
      id: 'smoothing',
      kind: 'capacitor',
      terminals: ['dcPositive', 'dcNegative'],
      capacitance: 0.01,
    },
    {
      id: 'input',
      kind: 'currentSource',
      terminals: ['dcPositive', 'dcNegative'],
      current: 0,
      converter: {
        output: 'output',
        enable: 'enable',
        efficiency: 0.9,
        idlePower: 10,
        startVoltage: batteryTable(0.9),
        stopVoltage: batteryTable(0.8),
        retryAfter: 3,
      },
    },
    {
      id: 'output',
      kind: 'voltageSource',
      terminals: ['#o', 'neutral'],
      voltage: 0,
      seriesResistance: 0.4,
      sine: mains(),
    },
    { id: 'enable', kind: 'switch', terminals: ['#o', 'live'], closed: 0 },
    {
      id: 'isolation',
      kind: 'resistor',
      terminals: ['dcNegative', 'neutral'],
      resistance: ISOLATION_RESISTANCE,
    },
  ],
};

/**
 * A battery backup unit: a big battery with a charger that runs from the mains
 * while there is any. Its battery is taken as charged; a Run doesn't drain it.
 */
export const batteryBackup: ComponentDefinition = {
  id: 'battery-backup',
  ...names('batteryBackup'),
  category: 'source',
  group: 'household',
  mount: 'bench',
  geometry: { kind: 'householdPower', params: { style: 'backup', terminals: 'LN+-' } },
  pins: [
    pin('live', 'L', 'pin.live', 0),
    pin('neutral', 'N', 'pin.neutral', 3),
    pin('positive', '+', 'pin.positive', 6),
    pin('negative', '−', 'pin.negative', 9),
  ],
  settings: { voltage: { type: 'enum', options: BATTERY_SYSTEMS, default: '24' } },
  electrical: [
    {
      id: 'battery',
      kind: 'voltageSource',
      terminals: ['positive', 'negative'],
      voltage: batteryTable(1.05),
      seriesResistance: 0.02,
    },
    // The charger draws about 50 W while the mains is on; its lamp shows it.
    {
      id: 'charger',
      kind: 'resistor',
      terminals: ['live', 'neutral'],
      resistance: (RATED_MAINS_VOLTS * RATED_MAINS_VOLTS) / 50,
      heat: { kind: 'filament', ratedPower: 50, ratedTemperature: 100, timeConstant: 0.2 },
    },
    {
      id: 'isolation',
      kind: 'resistor',
      terminals: ['negative', 'neutral'],
      resistance: ISOLATION_RESISTANCE,
    },
  ],
  lights: [{ primitive: 'charger', colour: 'green', fullCurrent: 1, filament: true }],
  referencePin: 'negative',
};

const POSITIONS = ['mains', 'off', 'generator'] as const;
const contact = (id: string, from: string, to: string, position: string): PrimitiveDefinition => ({
  id,
  kind: 'switch',
  terminals: [from, to],
  closed: {
    lookup: 'position',
    table: Object.fromEntries(POSITIONS.map((p) => [p, p === position ? 1 : 0])),
  },
});

/** A changeover switch: the house (the load) takes the mains, nothing, or the generator; never both. */
export const changeoverSwitch: ComponentDefinition = {
  id: 'changeover-switch',
  ...names('changeoverSwitch'),
  category: 'switch',
  group: 'household',
  mount: 'bench',
  geometry: { kind: 'householdPower', params: { style: 'changeover', terminals: 'LNLNLN' } },
  pins: [
    pin('mainsLive', 'L1', 'pin.mainsLive', 0),
    pin('mainsNeutral', 'N1', 'pin.mainsNeutral', 3),
    pin('loadLive', 'L', 'pin.loadLive', 6),
    pin('loadNeutral', 'N', 'pin.loadNeutral', 9),
    pin('generatorLive', 'L2', 'pin.generatorLive', 12),
    pin('generatorNeutral', 'N2', 'pin.generatorNeutral', 15),
  ],
  settings: { position: { type: 'enum', options: POSITIONS, default: 'mains' } },
  electrical: [
    contact('mainsL', 'mainsLive', 'loadLive', 'mains'),
    contact('mainsN', 'mainsNeutral', 'loadNeutral', 'mains'),
    contact('generatorL', 'generatorLive', 'loadLive', 'generator'),
    contact('generatorN', 'generatorNeutral', 'loadNeutral', 'generator'),
  ],
};

/** The heat, solar and backup power Components, in parts-drawer order. */
export const householdPowerComponents: readonly ComponentDefinition[] = [
  generator,
  solarPanel,
  inverter,
  batteryBackup,
  heatingElement,
  thermostat,
  timeSwitch,
  changeoverSwitch,
];

/** How each household part is drawn on the schematic (as in `LIBRARY_SCHEMATIC`): a labelled block. */
export const HOUSEHOLD_POWER_SCHEMATIC: Readonly<
  Record<
    string,
    {
      readonly symbol?: string;
      readonly block: { readonly name: string; readonly dip: false };
      readonly prefix: string;
    }
  >
> = {
  generator: { block: { name: 'GEN ~', dip: false }, prefix: 'G' },
  'solar-panel': { block: { name: 'PV', dip: false }, prefix: 'PV' },
  inverter: { block: { name: 'DC/AC', dip: false }, prefix: 'U' },
  'battery-backup': { block: { name: 'UPS', dip: false }, prefix: 'U' },
  'heating-element': { block: { name: 'HEAT', dip: false }, prefix: 'E' },
  thermostat: { block: { name: '°C', dip: false }, prefix: 'TH' },
  'time-switch': { block: { name: 'TIMER', dip: false }, prefix: 'SW' },
  'changeover-switch': { block: { name: '1-0-2', dip: false }, prefix: 'SW' },
};
