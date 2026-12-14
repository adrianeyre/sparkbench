import { DC_MOTOR, buzzer, motorDriver } from './actuators';
import {
  SCORES,
  SOUND_MODES,
  fixedScore,
  pulledDown,
  soundModule,
  transducer,
  drumModule,
  speaker,
  piezoDisc,
  earphone,
  melodyIc,
} from './audio';
import { battery, led, pushButton, toggleSwitch } from './components';
import { sevenSegmentCommonAnode, sevenSegmentCommonCathode } from './displays';
import { E12_RESISTANCES } from './e12';
import {
  ALL_BUT,
  BCE,
  CBE,
  EBC,
  ECB,
  FUSE_RATINGS,
  axialDiode,
  bjt,
  cd4011,
  cd4069,
  cell,
  cmosGate,
  darlington,
  dualOpAmp,
  dualTimer556,
  fuse,
  limitSwitch,
  names,
  optocoupler,
  pin,
  pot,
  quadComparator,
  quadOpAmp,
  regulator,
  resistiveSensor,
  schmittInverter,
  sensorModule,
  slideSwitch,
  usbSupply,
  vibrationMotor,
} from './extras';
import { comparator, opAmp } from './ics';
import { withLineSensing } from './ir-light-sensors';
import { IR_LED_EMITTER } from './ir';
import {
  LDR_CURVE,
  andGate,
  binaryCounter393,
  dFlipFlop,
  dipPins,
  jkFlipFlop,
  ldr,
  nandGate,
  norGate,
  notGate,
  orGate,
  reedSwitch,
  servo,
  thermistor,
  timer555,
  xorGate,
} from './logic-sensors';
import { bridgeRectifier, DIODE_PARAMETERS, zenerDiode } from './semiconductors';
import type {
  ComponentDefinition,
  DigitalBlockPrimitive,
  DigitalLogic,
  PrimitiveDefinition,
  StimulusSchema,
} from './types';

/**
 * The parts library: two hundred more Components for the parts drawer
 * (ADR-0059). Like every other part they are data built from the closed
 * primitive set (ADR-0005), mostly from the same factories as the parts they
 * resemble: other cells and supplies, regulators, capacitors, inductors and
 * resistors, diodes and zeners, a family of real transistors, op-amps,
 * comparators, drivers and optocouplers, 74HC/HCT/LS and CD4000 logic
 * (3- and 4-input gates are two gate blocks joined inside), LEDs and
 * displays, switches and relays, sensors and sensor modules, motors,
 * solenoids, buzzers and sound parts.
 *
 * Each part also says how it is drawn on the schematic (`LIBRARY_SCHEMATIC`),
 * so the schematic view needs no per-part code.
 */

/** How a library part is drawn on the schematic, and its designator prefix. */
export interface LibrarySchematic {
  /** A symbol kind (see `SymbolKind` in `model/schematic/symbols.ts`), or a block. */
  readonly symbol?: string;
  readonly block?: { readonly name: string; readonly dip: boolean };
  readonly prefix: string;
}

const schematic: Record<string, LibrarySchematic> = {};
const parts: ComponentDefinition[] = [];

function add(def: ComponentDefinition, drawn: LibrarySchematic): ComponentDefinition {
  parts.push(def);
  schematic[def.id] = drawn;
  return def;
}

/** A copy of `base` under a new id and name, with a new marking on its body. */
function relabel(
  base: ComponentDefinition,
  id: string,
  key: string,
  label?: string,
  extra: Partial<ComponentDefinition> = {},
): ComponentDefinition {
  return {
    ...base,
    id,
    ...names(key),
    geometry:
      label === undefined
        ? base.geometry
        : { ...base.geometry, params: { ...base.geometry.params, label } },
    ...extra,
  };
}

const sym = (symbol: string, prefix: string): LibrarySchematic => ({ symbol, prefix });
const chip = (name: string, prefix = 'U', dip = true): LibrarySchematic => ({
  block: { name, dip },
  prefix,
});

// ---------------------------------------------------------------------------
// Power
// ---------------------------------------------------------------------------

const cells: readonly [string, string, number, number, number, number][] = [
  ['aaa-battery', 'aaaBattery', 1.5, 1.2, 1.6, 0.3],
  ['c-cell', 'cCell', 1.5, 1.2, 1.6, 0.15],
  ['d-cell', 'dCell', 1.5, 1.2, 1.6, 0.1],
  ['nimh-cell', 'nimhCell', 1.2, 1, 1.4, 0.05],
  ['battery-pack-2aa', 'batteryPack2aa', 3, 2.4, 3.2, 0.4],
  ['battery-pack-3aa', 'batteryPack3aa', 4.5, 3.6, 4.8, 0.5],
  ['battery-pack-8aa', 'batteryPack8aa', 12, 9.6, 12.8, 1.2],
  ['cell-18650', 'cell18650', 3.7, 3, 4.2, 0.05],
  ['lead-acid-battery', 'leadAcidBattery', 12, 11.5, 13.8, 0.02],
  ['button-cell-lr44', 'buttonCellLr44', 1.5, 1.2, 1.6, 10],
  ['lipo-2s-battery', 'lipo2sBattery', 7.4, 6, 8.4, 0.1],
];
/** Li-ion cells track their charge (#246): their capacity in mAh. */
const LI_ION_CAPACITY: Readonly<Record<string, { default: number; min: number; max: number }>> = {
  'cell-18650': { default: 2500, min: 20, max: 3500 },
};
for (const [id, key, v, min, max, r] of cells)
  add(cell(id, key, { default: v, min, max }, r, LI_ION_CAPACITY[id]), sym('battery', 'BT'));

/** A plug-in mains adapter with a fixed output. */
function adapter(id: string, key: string, volts: number): ComponentDefinition {
  return {
    ...usbSupply,
    id,
    ...names(key),
    electrical: [
      {
        id: 'source',
        kind: 'voltageSource',
        terminals: ['positive', 'negative'],
        voltage: volts,
        seriesResistance: 0.1,
      },
    ],
  };
}
for (const [id, key, v] of [
  ['wall-adapter-6v', 'wallAdapter6v', 6],
  ['wall-adapter-9v', 'wallAdapter9v', 9],
  ['wall-adapter-12v', 'wallAdapter12v', 12],
] as const)
  add(adapter(id, key, v), sym('dcSource', 'V'));

const regulators: readonly [string, string, number, string, number, string?][] = [
  ['regulator-7806', 'regulator7806', 6, '7806', 1.5],
  ['regulator-7808', 'regulator7808', 8, '7808', 1.5],
  ['regulator-7812', 'regulator7812', 12, '7812', 1.5],
  ['regulator-7815', 'regulator7815', 15, '7815', 1.5],
  ['regulator-78l05', 'regulator78l05', 5, '78L05', 0.1, 'to92'],
  ['regulator-ams1117', 'regulatorAms1117', 3.3, 'AMS1117', 1],
  ['regulator-lm2940', 'regulatorLm2940', 5, 'LM2940', 1],
  ['regulator-lp2950', 'regulatorLp2950', 3.3, 'LP2950', 0.1, 'to92'],
];
for (const [id, key, v, label, maxCurrent, kind] of regulators)
  add(regulator(id, key, v, label, maxCurrent, kind), chip(label, 'U', false));

// ---------------------------------------------------------------------------
// Passives
// ---------------------------------------------------------------------------

interface CapSpec {
  id: string;
  key: string;
  polarised: boolean;
  min: number;
  max: number;
  value: number;
  volts: number;
  tolerance: number;
}

function capacitorPart(s: CapSpec): ComponentDefinition {
  const [a, b] = s.polarised ? (['positive', 'negative'] as const) : (['1', '2'] as const);
  return {
    id: s.id,
    ...names(s.key),
    category: 'passive',
    group: 'passives',
    geometry: { kind: 'capacitor' },
    pins: s.polarised
      ? [pin('positive', '+', 'pin.positive', 0), pin('negative', '−', 'pin.negative', 1)]
      : [pin('1', '1', 'pin.lead1', 0), pin('2', '2', 'pin.lead2', 1)],
    settings: {
      capacitance: { type: 'number', unit: 'F', default: s.value, min: s.min, max: s.max },
    },
    electrical: [
      { id: 'c', kind: 'capacitor', terminals: [a, b], capacitance: { setting: 'capacitance' } },
    ],
    ratings: {
      maxVoltage: s.volts,
      maxReverseVoltage: s.polarised ? 1 : s.volts,
      whenDamaged: s.polarised ? 'short' : 'open',
    },
    tolerance: { setting: 'capacitance', fraction: s.tolerance },
  };
}

const capacitors: CapSpec[] = [
  {
    id: 'electrolytic-capacitor-63v',
    key: 'electrolytic63v',
    polarised: true,
    min: 1e-6,
    max: 1000e-6,
    value: 10e-6,
    volts: 63,
    tolerance: 0.2,
  },
  {
    id: 'electrolytic-capacitor-6v3',
    key: 'electrolytic6v3',
    polarised: true,
    min: 10e-6,
    max: 2200e-6,
    value: 470e-6,
    volts: 6.3,
    tolerance: 0.2,
  },
  {
    id: 'low-esr-capacitor',
    key: 'lowEsrCapacitor',
    polarised: true,
    min: 10e-6,
    max: 2200e-6,
    value: 220e-6,
    volts: 25,
    tolerance: 0.2,
  },
  {
    id: 'bipolar-capacitor',
    key: 'bipolarCapacitor',
    polarised: false,
    min: 1e-6,
    max: 100e-6,
    value: 10e-6,
    volts: 50,
    tolerance: 0.2,
  },
  {
    id: 'polyester-capacitor',
    key: 'polyesterCapacitor',
    polarised: false,
    min: 1e-9,
    max: 1e-6,
    value: 100e-9,
    volts: 100,
    tolerance: 0.1,
  },
  {
    id: 'polypropylene-capacitor',
    key: 'polypropyleneCapacitor',
    polarised: false,
    min: 1e-9,
    max: 1e-6,
    value: 47e-9,
    volts: 250,
    tolerance: 0.05,
  },
  {
    id: 'mica-capacitor',
    key: 'micaCapacitor',
    polarised: false,
    min: 10e-12,
    max: 10e-9,
    value: 1e-9,
    volts: 500,
    tolerance: 0.01,
  },
  {
    id: 'mlcc-capacitor',
    key: 'mlccCapacitor',
    polarised: false,
    min: 10e-12,
    max: 10e-6,
    value: 1e-6,
    volts: 25,
    tolerance: 0.1,
  },
  {
    id: 'x2-safety-capacitor',
    key: 'x2Capacitor',
    polarised: false,
    min: 10e-9,
    max: 1e-6,
    value: 100e-9,
    volts: 275,
    tolerance: 0.1,
  },
];
for (const c of capacitors)
  add(capacitorPart(c), sym(c.polarised ? 'capacitor' : 'ceramicCapacitor', 'C'));

function inductorPart(
  id: string,
  key: string,
  inductance: { default: number; min: number; max: number } | number,
  dcr: number,
  maxCurrent: number,
): ComponentDefinition {
  const fixed = typeof inductance === 'number';
  return {
    id,
    ...names(key),
    category: 'passive',
    group: 'passives',
    geometry: { kind: 'inductor' },
    pins: [pin('1', '1', 'pin.lead1', 0), pin('2', '2', 'pin.lead2', 3)],
    settings: fixed ? {} : { inductance: { type: 'number', unit: 'H', ...inductance } },
    electrical: [
      { id: 'dcr', kind: 'resistor', terminals: ['1', '#w'], resistance: dcr },
      {
        id: 'l',
        kind: 'inductor',
        terminals: ['#w', '2'],
        inductance: fixed ? inductance : { setting: 'inductance' },
      },
    ],
    ratings: { maxCurrent, ratedPrimitive: 'dcr', whenDamaged: 'open' },
    ...(!fixed && { tolerance: { setting: 'inductance', fraction: 0.2 } }),
  };
}
add(
  inductorPart(
    'power-inductor',
    'powerInductor',
    { default: 100e-6, min: 10e-6, max: 470e-6 },
    0.05,
    3,
  ),
  sym('inductor', 'L'),
);
add(
  inductorPart(
    'toroidal-inductor',
    'toroidalInductor',
    { default: 1e-3, min: 100e-6, max: 10e-3 },
    0.5,
    1,
  ),
  sym('inductor', 'L'),
);
add(
  inductorPart(
    'axial-inductor',
    'axialInductor',
    { default: 100e-6, min: 1e-6, max: 1e-3 },
    3,
    0.2,
  ),
  sym('inductor', 'L'),
);
add(inductorPart('ferrite-bead', 'ferriteBead', 1e-6, 0.05, 3), sym('inductor', 'FB'));

function resistorPart(
  id: string,
  key: string,
  allowed: readonly number[],
  value: number,
  maxPower: number,
  tolerance: number,
): ComponentDefinition {
  return {
    id,
    ...names(key),
    category: 'passive',
    group: 'passives',
    geometry: { kind: 'axialResistor' },
    pins: [pin('1', '1', 'pin.lead1', 0), pin('2', '2', 'pin.lead2', 4)],
    settings: {
      resistance: {
        type: 'number',
        unit: 'Ω',
        default: value,
        min: Math.min(...allowed),
        max: Math.max(...allowed),
        allowed,
      },
    },
    electrical: [
      { id: 'r', kind: 'resistor', terminals: ['1', '2'], resistance: { setting: 'resistance' } },
    ],
    ratings: { maxPower, whenDamaged: 'open' },
    tolerance: { setting: 'resistance', fraction: tolerance },
  };
}
const LOW_E12 = E12_RESISTANCES.filter((r) => r <= 10e3);
add(
  resistorPart('precision-resistor', 'precisionResistor', E12_RESISTANCES, 1000, 0.25, 0.01),
  sym('resistor', 'R'),
);
add(
  resistorPart('power-resistor-5w', 'powerResistor5w', LOW_E12, 100, 5, 0.05),
  sym('resistor', 'R'),
);
add(
  resistorPart('wirewound-resistor', 'wirewoundResistor', LOW_E12, 10, 10, 0.05),
  sym('resistor', 'R'),
);
add(
  resistorPart('current-sense-resistor', 'currentSenseResistor', [0.1, 0.22, 0.47, 1], 1, 1, 0.01),
  sym('resistor', 'R'),
);
add(
  {
    id: 'zero-ohm-link',
    ...names('zeroOhmLink'),
    category: 'passive',
    group: 'passives',
    geometry: { kind: 'axialResistor', params: { link: true } },
    pins: [pin('1', '1', 'pin.lead1', 0), pin('2', '2', 'pin.lead2', 4)],
    settings: {},
    electrical: [{ id: 'r', kind: 'resistor', terminals: ['1', '2'], resistance: 0.01 }],
    ratings: { maxCurrent: 2, whenDamaged: 'open' },
  },
  sym('resistor', 'R'),
);
add(
  pot('panel-potentiometer', 'panelPotentiometer', [1e3, 4.7e3, 10e3, 47e3, 100e3, 470e3, 1e6]),
  sym('potentiometer', 'RV'),
);
add(
  pot('multiturn-trimmer', 'multiturnTrimmer', [100, 500, 1e3, 5e3, 10e3, 50e3, 100e3]),
  sym('potentiometer', 'RV'),
);
add(
  pot('thumbwheel-potentiometer', 'thumbwheelPotentiometer', [10e3, 100e3]),
  sym('potentiometer', 'RV'),
);
add(
  relabel(fuse, 'resettable-fuse', 'resettableFuse', undefined, {
    electrical: [{ id: 'r', kind: 'resistor', terminals: ['1', '2'], resistance: 0.5 }],
  }),
  sym('fuse', 'F'),
);
add(
  relabel(fuse, 'blade-fuse', 'bladeFuse', undefined, {
    settings: {
      rating: { type: 'number', unit: 'A', default: 2, min: 1, max: 5, allowed: [1, 2, 3, 5] },
    },
  }),
  sym('fuse', 'F'),
);
void FUSE_RATINGS;

// ---------------------------------------------------------------------------
// Diodes
// ---------------------------------------------------------------------------

const RECT = DIODE_PARAMETERS['1N4001'];
const SIGNAL = DIODE_PARAMETERS['1N4148'];
const diodes: readonly [string, string, Parameters<typeof axialDiode>[2], boolean][] = [
  [
    'diode-1n4004',
    'diode1n4004',
    { ...RECT, breakdownVoltage: 440, maxReverseVoltage: 400 },
    false,
  ],
  [
    'diode-1n4007',
    'diode1n4007',
    { ...RECT, breakdownVoltage: 1100, maxReverseVoltage: 1000 },
    false,
  ],
  ['diode-1n914', 'diode1n914', { ...SIGNAL }, true],
  [
    'schottky-diode-1n5822',
    'schottky1n5822',
    {
      saturationCurrent: 4e-5,
      emissionCoefficient: 1.1,
      seriesResistance: 0.02,
      breakdownVoltage: 45,
      maxCurrent: 3,
      maxReverseVoltage: 40,
    },
    false,
  ],
  [
    'schottky-diode-bat85',
    'schottkyBat85',
    {
      saturationCurrent: 2e-7,
      emissionCoefficient: 1.05,
      seriesResistance: 2,
      breakdownVoltage: 35,
      maxCurrent: 0.2,
      maxReverseVoltage: 30,
    },
    true,
  ],
  [
    'fast-diode-uf4007',
    'fastDiodeUf4007',
    {
      saturationCurrent: 5e-9,
      emissionCoefficient: 2,
      seriesResistance: 0.05,
      breakdownVoltage: 1100,
      maxCurrent: 1,
      maxReverseVoltage: 1000,
    },
    false,
  ],
];
for (const [id, key, model, glass] of diodes)
  add(axialDiode(id, key, model, glass), sym('diode', 'D'));

function fixedZener(id: string, key: string, volts: number, maxPower: number): ComponentDefinition {
  return relabel(zenerDiode, id, key, undefined, {
    settings: {},
    electrical: [
      {
        id: 'd',
        kind: 'diode',
        terminals: ['anode', 'cathode'],
        saturationCurrent: 1e-14,
        emissionCoefficient: 1,
        seriesResistance: maxPower > 1 ? 0.5 : 2,
        breakdownVoltage: volts,
        breakdownCurrent: 5e-3,
      },
    ],
    ratings: { maxPower, whenDamaged: 'open' },
  });
}
for (const [id, key, v] of [
  ['zener-3v3', 'zener3v3', 3.3],
  ['zener-4v7', 'zener4v7', 4.7],
  ['zener-5v1', 'zener5v1', 5.1],
  ['zener-6v2', 'zener6v2', 6.2],
  ['zener-9v1', 'zener9v1', 9.1],
  ['zener-12v', 'zener12v', 12],
] as const)
  add(fixedZener(id, key, v, 0.5), sym('zener', 'D'));
add(fixedZener('tvs-diode', 'tvsDiode', 15, 5), sym('zener', 'D'));
add(
  relabel(bridgeRectifier, 'bridge-rectifier-4a', 'bridgeRectifier4a', undefined, {
    ratings: { ...bridgeRectifier.ratings, maxCurrent: 4, maxReverseVoltage: 600 },
  }),
  sym('bridgeRectifier', 'BR'),
);

// ---------------------------------------------------------------------------
// Transistors
// ---------------------------------------------------------------------------

type Legs = typeof CBE | typeof EBC | typeof BCE | typeof ECB;
const transistors: readonly [
  string,
  string,
  'npn' | 'pnp',
  number,
  number,
  number,
  number,
  string,
  'to92' | 'to220',
  Legs,
][] = [
  ['bc337-transistor', 'bc337', 'npn', 250, 0.8, 45, 0.625, 'BC337', 'to92', CBE],
  ['bc548-transistor', 'bc548', 'npn', 300, 0.1, 30, 0.5, 'BC548', 'to92', CBE],
  ['bc549-transistor', 'bc549', 'npn', 500, 0.1, 30, 0.5, 'BC549', 'to92', CBE],
  ['bc550-transistor', 'bc550', 'npn', 500, 0.1, 45, 0.5, 'BC550', 'to92', CBE],
  ['2n4401-transistor', 'transistor2n4401', 'npn', 150, 0.6, 40, 0.625, '2N4401', 'to92', EBC],
  ['s8050-transistor', 's8050', 'npn', 200, 0.5, 25, 0.625, 'S8050', 'to92', EBC],
  ['2n5551-transistor', 'transistor2n5551', 'npn', 100, 0.6, 160, 0.625, '2N5551', 'to92', EBC],
  ['mpsa42-transistor', 'mpsa42', 'npn', 80, 0.5, 300, 0.625, 'MPSA42', 'to92', EBC],
  ['bc327-transistor', 'bc327', 'pnp', 250, 0.8, 45, 0.625, 'BC327', 'to92', CBE],
  ['bc558-transistor', 'bc558', 'pnp', 300, 0.1, 30, 0.5, 'BC558', 'to92', CBE],
  ['2n4403-transistor', 'transistor2n4403', 'pnp', 150, 0.6, 40, 0.625, '2N4403', 'to92', EBC],
  ['s8550-transistor', 's8550', 'pnp', 200, 0.5, 25, 0.625, 'S8550', 'to92', EBC],
  ['2n5401-transistor', 'transistor2n5401', 'pnp', 100, 0.6, 150, 0.625, '2N5401', 'to92', EBC],
  ['2n2907-transistor', 'transistor2n2907', 'pnp', 150, 0.6, 40, 0.5, '2N2907', 'to92', EBC],
  ['tip31c-transistor', 'tip31c', 'npn', 50, 3, 100, 40, 'TIP31C', 'to220', BCE],
  ['tip32c-transistor', 'tip32c', 'pnp', 50, 3, 100, 40, 'TIP32C', 'to220', BCE],
  ['tip41c-transistor', 'tip41c', 'npn', 50, 6, 100, 65, 'TIP41C', 'to220', BCE],
  ['tip42c-transistor', 'tip42c', 'pnp', 50, 6, 100, 65, 'TIP42C', 'to220', BCE],
  ['bd140-transistor', 'bd140', 'pnp', 100, 1.5, 80, 12.5, 'BD140', 'to220', ECB],
  ['mje3055-transistor', 'mje3055', 'npn', 50, 10, 60, 75, 'MJE3055', 'to220', BCE],
];
for (const [
  id,
  key,
  polarity,
  beta,
  maxCurrent,
  maxVoltage,
  maxPower,
  label,
  kind,
  legs,
] of transistors)
  add(
    bjt(
      id,
      key,
      {
        polarity,
        saturationCurrent: maxCurrent > 1 ? 5e-14 : 2e-14,
        beta,
        maxCurrent,
        maxVoltage,
        maxPower,
      },
      { kind, label },
      legs,
    ),
    sym(polarity, 'Q'),
  );
add(darlington('tip122-transistor', 'tip122', 'npn', 'TIP122'), sym('npn', 'Q'));
add(darlington('tip127-transistor', 'tip127', 'pnp', 'TIP127'), sym('pnp', 'Q'));
{
  const base = darlington('mpsa13-transistor', 'mpsa13', 'npn', 'MPSA13', 'to92');
  add(
    {
      ...base,
      pins: EBC.map((leg, i) => pin(leg, leg[0]!.toUpperCase(), `pin.${leg}`, i)),
      // A small-signal Darlington has no internal resistors (unlike the TIP122),
      // so microamps at its base switch it on; its gain is in the thousands.
      electrical: base.electrical
        .filter((p) => p.kind !== 'resistor')
        .map((p) => (p.kind === 'bjt' ? { ...p, forwardBeta: 100 } : p)),
      ratings: {
        maxCurrent: 0.5,
        maxVoltage: 30,
        maxPower: 0.625,
        ratedPrimitive: 'q',
        whenDamaged: 'open',
      },
    },
    sym('npn', 'Q'),
  );
}

// ---------------------------------------------------------------------------
// ICs: op-amps, comparators, drivers and optocouplers
// ---------------------------------------------------------------------------

for (const [id, key, label] of [
  ['tl071-op-amp', 'tl071', 'TL071'],
  ['op07-op-amp', 'op07', 'OP07'],
  ['ca3140-op-amp', 'ca3140', 'CA3140'],
] as const)
  add(relabel(opAmp, id, key, label), sym('opAmp', 'U'));
for (const [id, key, label] of [
  ['tl072-op-amp', 'tl072', 'TL072'],
  ['ne5532-op-amp', 'ne5532', 'NE5532'],
  ['mcp6002-op-amp', 'mcp6002', 'MCP6002'],
  ['lm2904-op-amp', 'lm2904', 'LM2904'],
] as const)
  add(relabel(dualOpAmp, id, key, label), chip(label));
for (const [id, key, label] of [['tl074-op-amp', 'tl074', 'TL074']] as const)
  add(relabel(quadOpAmp, id, key, label), chip(label));
add(relabel(comparator, 'lm2903-comparator', 'lm2903', 'LM2903'), sym('comparator', 'U'));
add(relabel(quadComparator, 'lm2901-comparator', 'lm2901', 'LM2901'), chip('LM2901'));
add(relabel(motorDriver, 'sn754410-driver', 'sn754410', 'SN754410'), chip('SN754410'));

/** ULN2803: eight Darlington drivers in an 18-pin package. */
add(
  {
    id: 'uln2803-driver',
    ...names('uln2803'),
    category: 'ic',
    group: 'ics',
    geometry: { kind: 'dip', params: { pins: 18, label: 'ULN2803' } },
    pins: dipPins(
      [
        '1B',
        '2B',
        '3B',
        '4B',
        '5B',
        '6B',
        '7B',
        '8B',
        'GND',
        'COM',
        '8C',
        '7C',
        '6C',
        '5C',
        '4C',
        '3C',
        '2C',
        '1C',
      ],
      ALL_BUT(18, [9]),
    ),
    settings: {},
    electrical: Array.from({ length: 8 }, (_, i): PrimitiveDefinition[] => {
      const n = i + 1;
      const input = String(n);
      const output = String(19 - n);
      return [
        { id: `rin${n}`, kind: 'resistor', terminals: [input, `#b${n}`], resistance: 2.7e3 },
        { id: `rbe${n}`, kind: 'resistor', terminals: [`#b${n}`, '9'], resistance: 7.2e3 },
        {
          id: `qa${n}`,
          kind: 'bjt',
          terminals: [output, `#b${n}`, `#e${n}`],
          polarity: 'npn',
          saturationCurrent: 1e-14,
          forwardBeta: 50,
          reverseBeta: 1,
        },
        {
          id: `q${n}`,
          kind: 'bjt',
          terminals: [output, `#e${n}`, '9'],
          polarity: 'npn',
          saturationCurrent: 1e-13,
          forwardBeta: 40,
          reverseBeta: 1,
        },
        { id: `rbe2_${n}`, kind: 'resistor', terminals: [`#e${n}`, '9'], resistance: 3e3 },
        {
          id: `clamp${n}`,
          kind: 'diode',
          terminals: [output, '10'],
          saturationCurrent: 1e-9,
          emissionCoefficient: 1.9,
          seriesResistance: 0.5,
        },
      ];
    }).flat(),
    ratings: {
      maxCurrent: 0.5,
      ratedChannels: Array.from({ length: 8 }, (_, i) => ({
        primitive: `q${i + 1}`,
        nameKey: 'channel.output',
      })),
      whenDamaged: 'open',
    },
  },
  chip('ULN2803'),
);

add(relabel(optocoupler, 'tlp521-optocoupler', 'tlp521', 'TLP521'), chip('TLP521'));
add(relabel(optocoupler, 'ltv817-optocoupler', 'ltv817', 'LTV817'), chip('LTV817'));

/** A 6-pin optocoupler (4N25/4N35): LED on 1–2, transistor E 4, C 5, base brought out on 6. */
function sixPinOpto(id: string, key: string, label: string, ctr: number): ComponentDefinition {
  const sense = 10;
  const beta = 200;
  return {
    id,
    ...names(key),
    category: 'ic',
    group: 'ics',
    geometry: { kind: 'dip', params: { pins: 6, label } },
    pins: dipPins(['A', 'K', 'NC', 'E', 'C', 'B'], new Set([3, 6])),
    settings: {},
    electrical: [
      {
        id: 'd',
        kind: 'diode',
        terminals: ['1', '#k'],
        saturationCurrent: 1e-18,
        emissionCoefficient: 1.7,
        seriesResistance: 2,
      },
      { id: 'sense', kind: 'resistor', terminals: ['#k', '2'], resistance: sense },
      {
        id: 'photo',
        kind: 'currentSource',
        terminals: ['5', '6'],
        current: 0,
        control: { terminals: ['#k', '2'], gain: ctr / (sense * beta) },
      },
      { id: 'bleed', kind: 'resistor', terminals: ['6', '4'], resistance: 1e6 },
      {
        id: 'q',
        kind: 'bjt',
        terminals: ['5', '6', '4'],
        polarity: 'npn',
        saturationCurrent: 1e-14,
        forwardBeta: beta,
        reverseBeta: 1,
      },
    ],
    ratings: {
      maxCurrent: 0.05,
      ratedChannels: [
        { primitive: 'd', nameKey: 'channel.input' },
        { primitive: 'q', nameKey: 'channel.output' },
      ],
      whenDamaged: 'open',
    },
  };
}
add(sixPinOpto('4n25-optocoupler', 'opto4n25', '4N25', 0.2), chip('4N25'));
add(sixPinOpto('4n35-optocoupler', 'opto4n35', '4N35', 1), chip('4N35'));

// ---------------------------------------------------------------------------
// Logic
// ---------------------------------------------------------------------------

const LS_DELAY = 15e-9;
const LS_OUTPUT_RESISTANCE = 100;

/** A logic family's speed: 74HC, 74HCT, 74LS or CD4000. */
function family(def: ComponentDefinition, series: 'hct' | 'ls'): ComponentDefinition {
  if (series === 'hct') return def;
  return {
    ...def,
    electrical: def.electrical.map((p) =>
      p.kind === 'digitalBlock'
        ? { ...p, propagationDelay: LS_DELAY, outputResistance: LS_OUTPUT_RESISTANCE }
        : p,
    ),
  };
}

const logicVariants: readonly [ComponentDefinition, string, string, string, 'hct' | 'ls'][] = [
  [andGate, 'and-gate-74hct08', 'and74hct08', '74HCT08', 'hct'],
  [andGate, 'and-gate-74ls08', 'and74ls08', '74LS08', 'ls'],
  [orGate, 'or-gate-74hct32', 'or74hct32', '74HCT32', 'hct'],
  [orGate, 'or-gate-74ls32', 'or74ls32', '74LS32', 'ls'],
  [nandGate, 'nand-gate-74hct00', 'nand74hct00', '74HCT00', 'hct'],
  [nandGate, 'nand-gate-74ls00', 'nand74ls00', '74LS00', 'ls'],
  [nandGate, 'schmitt-nand-74hc132', 'schmittNand74hc132', '74HC132', 'hct'],
  [xorGate, 'xor-gate-74hct86', 'xor74hct86', '74HCT86', 'hct'],
  [norGate, 'nor-gate-74hct02', 'nor74hct02', '74HCT02', 'hct'],
  [notGate, 'not-gate-74hct04', 'not74hct04', '74HCT04', 'hct'],
  [notGate, 'not-gate-74ls04', 'not74ls04', '74LS04', 'ls'],
  [schmittInverter, 'schmitt-inverter-74hct14', 'schmitt74hct14', '74HCT14', 'hct'],
  [schmittInverter, 'schmitt-inverter-74ls14', 'schmitt74ls14', '74LS14', 'ls'],
  [cd4069, 'schmitt-inverter-cd40106', 'cd40106', 'CD40106', 'hct'],
  [cd4011, 'schmitt-nand-cd4093', 'cd4093', 'CD4093', 'hct'],
  [dFlipFlop, 'd-flip-flop-74hct74', 'dFlipFlop74hct74', '74HCT74', 'hct'],
  [dFlipFlop, 'd-flip-flop-74ls74', 'dFlipFlop74ls74', '74LS74', 'ls'],
  [jkFlipFlop, 'jk-flip-flop-74hct112', 'jkFlipFlop74hct112', '74HCT112', 'hct'],
  [jkFlipFlop, 'jk-flip-flop-74ls112', 'jkFlipFlop74ls112', '74LS112', 'ls'],
  [binaryCounter393, 'counter-74hct393', 'counter74hct393', '74HCT393', 'hct'],
  [binaryCounter393, 'counter-74ls393', 'counter74ls393', '74LS393', 'ls'],
];
for (const [base, id, key, label, series] of logicVariants)
  add(family(relabel(base, id, key, label), series), chip(label));

for (const [id, key, label] of [
  ['timer-icm7555', 'icm7555', 'ICM7555'],
  ['timer-tlc555', 'tlc555', 'TLC555'],
  ['timer-lmc555', 'lmc555', 'LMC555'],
] as const)
  add(relabel(timer555, id, key, label), chip(label));
add(relabel(dualTimer556, 'dual-timer-icm7556', 'icm7556', 'ICM7556'), chip('ICM7556'));

/**
 * A gate with three or four inputs, built from two-input blocks joined by
 * internal nodes: AND(AND(a, b), c) and so on. `last` is the output block.
 */
function wideGate(
  prefix: string,
  inputs: readonly string[],
  output: string,
  logic: { inner: DigitalLogic; last: DigitalLogic },
  power: { vcc: string; gnd: string },
  cmos: boolean,
): DigitalBlockPrimitive[] {
  const [a, b, c, d] = inputs as [string, string, string, string?];
  const ab = `#${prefix}ab`;
  if (d === undefined)
    return [
      cmosGate(`${prefix}a`, logic.inner, [a, b], ab, power, cmos),
      cmosGate(`${prefix}`, logic.last, [ab, c], output, power, cmos),
    ];
  const cd = `#${prefix}cd`;
  return [
    cmosGate(`${prefix}a`, logic.inner, [a, b], ab, power, cmos),
    cmosGate(`${prefix}b`, logic.inner, [c, d], cd, power, cmos),
    cmosGate(`${prefix}`, logic.last, [ab, cd], output, power, cmos),
  ];
}

const WIDE: Readonly<Record<string, { inner: DigitalLogic; last: DigitalLogic }>> = {
  nand: { inner: 'and', last: 'nand' },
  and: { inner: 'and', last: 'and' },
  nor: { inner: 'or', last: 'nor' },
  or: { inner: 'or', last: 'or' },
};

/** 74HC10/11/27: three 3-input gates. */
const TRIPLE_LABELS = [
  '1A',
  '1B',
  '2A',
  '2B',
  '2C',
  '2Y',
  'GND',
  '3Y',
  '3A',
  '3B',
  '3C',
  '1Y',
  '1C',
  'VCC',
];
const TRIPLE_GATES = [
  [['1', '2', '13'], '12'],
  [['3', '4', '5'], '6'],
  [['9', '10', '11'], '8'],
] as const;
function tripleGate(id: string, key: string, kind: string, label: string): ComponentDefinition {
  const power = { vcc: '14', gnd: '7' };
  return {
    id,
    ...names(key),
    category: 'ic',
    group: 'logic',
    geometry: { kind: 'dip', params: { pins: 14, label } },
    pins: dipPins(TRIPLE_LABELS, ALL_BUT(14, [7, 14])),
    settings: {},
    electrical: TRIPLE_GATES.flatMap(([ins, y], i) =>
      wideGate(`g${i + 1}`, ins, y, WIDE[kind]!, power, false),
    ),
  };
}
for (const [id, key, kind, label] of [
  ['nand3-gate-74hc10', 'nand3Gate74hc10', 'nand', '74HC10'],
  ['and3-gate-74hc11', 'and3Gate74hc11', 'and', '74HC11'],
  ['nor3-gate-74hc27', 'nor3Gate74hc27', 'nor', '74HC27'],
] as const)
  add(family(tripleGate(id, key, kind, label), label.includes('LS') ? 'ls' : 'hct'), chip(label));

/** 74HC20/21: two 4-input gates (pins 3 and 11 not connected). */
function dualFour74(id: string, key: string, kind: string, label: string): ComponentDefinition {
  const power = { vcc: '14', gnd: '7' };
  return {
    id,
    ...names(key),
    category: 'ic',
    group: 'logic',
    geometry: { kind: 'dip', params: { pins: 14, label } },
    pins: dipPins(
      ['1A', '1B', 'NC', '1C', '1D', '1Y', 'GND', '2Y', '2A', '2B', 'NC', '2C', '2D', 'VCC'],
      ALL_BUT(14, [7, 14]),
    ),
    settings: {},
    electrical: [
      ...wideGate('g1', ['1', '2', '4', '5'], '6', WIDE[kind]!, power, false),
      ...wideGate('g2', ['9', '10', '12', '13'], '8', WIDE[kind]!, power, false),
    ],
  };
}
add(dualFour74('nand4-gate-74hc20', 'nand4Gate74hc20', 'nand', '74HC20'), chip('74HC20'));
add(dualFour74('and4-gate-74hc21', 'and4Gate74hc21', 'and', '74HC21'), chip('74HC21'));

/** CD4012/4082/4072/4002: two 4-input gates, outputs on 1 and 13. */
function dualFourCmos(id: string, key: string, kind: string, label: string): ComponentDefinition {
  const power = { vcc: '14', gnd: '7' };
  return {
    id,
    ...names(key),
    category: 'ic',
    group: 'logic',
    geometry: { kind: 'dip', params: { pins: 14, label } },
    pins: dipPins(
      ['1Y', '1A', '1B', '1C', '1D', 'NC', 'VSS', 'NC', '2D', '2C', '2B', '2A', '2Y', 'VDD'],
      ALL_BUT(14, [7, 14]),
    ),
    settings: {},
    electrical: [
      ...wideGate('g1', ['2', '3', '4', '5'], '1', WIDE[kind]!, power, true),
      ...wideGate('g2', ['12', '11', '10', '9'], '13', WIDE[kind]!, power, true),
    ],
  };
}
for (const [id, key, kind, label] of [
  ['nand4-gate-cd4012', 'cd4012', 'nand', 'CD4012'],
  ['and4-gate-cd4082', 'cd4082', 'and', 'CD4082'],
  ['or4-gate-cd4072', 'cd4072', 'or', 'CD4072'],
  ['nor4-gate-cd4002', 'cd4002', 'nor', 'CD4002'],
] as const)
  add(dualFourCmos(id, key, kind, label), chip(label));

/** CD4050-style hex buffer: six non-inverting buffers (an AND with both inputs joined). */
function hexBuffer(id: string, key: string, label: string): ComponentDefinition {
  const power = { vcc: '1', gnd: '8' };
  const buffers = [
    ['3', '2'],
    ['5', '4'],
    ['7', '6'],
    ['9', '10'],
    ['11', '12'],
    ['14', '15'],
  ] as const;
  return {
    id,
    ...names(key),
    category: 'ic',
    group: 'logic',
    geometry: { kind: 'dip', params: { pins: 16, label } },
    pins: dipPins(
      [
        'VDD',
        '1Y',
        '1A',
        '2Y',
        '2A',
        '3Y',
        '3A',
        'VSS',
        '4A',
        '4Y',
        '5A',
        '5Y',
        'NC',
        '6A',
        '6Y',
        'NC',
      ],
      ALL_BUT(16, [1, 8]),
    ),
    settings: {},
    electrical: buffers.map(([a, y], i) => cmosGate(`g${i + 1}`, 'and', [a, a], y, power, true)),
  };
}
add(hexBuffer('hex-buffer-cd4050', 'cd4050', 'CD4050'), chip('CD4050'));
add(hexBuffer('hex-buffer-74hc4050', 'buffer74hc4050', '74HC4050'), chip('74HC4050'));

// ---------------------------------------------------------------------------
// Indicators
// ---------------------------------------------------------------------------

add(
  relabel(led, 'led-3mm', 'led3mm', undefined, { geometry: { kind: 'led', params: { size: 3 } } }),
  sym('led', 'LED'),
);
add(
  relabel(led, 'led-10mm', 'led10mm', undefined, {
    geometry: { kind: 'led', params: { size: 10 } },
  }),
  sym('led', 'LED'),
);
add(
  relabel(led, 'led-superbright', 'ledSuperbright', undefined, {
    settings: { colour: { type: 'enum', options: ['white', 'blue', 'green'], default: 'white' } },
  }),
  sym('led', 'LED'),
);

/** An LED that gives no visible light (infrared) or almost none (ultraviolet). */
function plainLed(
  id: string,
  key: string,
  saturationCurrent: number,
  colour?: string,
): ComponentDefinition {
  return relabel(led, id, key, undefined, {
    settings: {},
    electrical: [
      {
        id: 'd',
        kind: 'diode',
        terminals: ['anode', 'cathode'],
        saturationCurrent,
        emissionCoefficient: 2,
        seriesResistance: 2,
      },
    ],
    lights: colour ? [{ primitive: 'd', colour, fullCurrent: 0.02 }] : [],
  });
}
// Forward voltage about 1.2 V (infrared) and 3.3 V (ultraviolet) at 20 mA.
// Its light is an IR message while a board's IR sender drives it (#234, ADR-0091).
const infraredLed = plainLed('infrared-led', 'infraredLed', 0.02 / Math.exp(1.2 / (2 * 0.025852)));
add({ ...infraredLed, electrical: [...infraredLed.electrical, IR_LED_EMITTER] }, sym('led', 'LED'));
add(plainLed('uv-led', 'uvLed', 0.02 / Math.exp(3.3 / (2 * 0.025852)), 'blue'), sym('led', 'LED'));

/** A two-lead bicolour LED: red one way, green the other. */
const LED_IS = (vf: number) => 0.02 / Math.exp(vf / (2 * 0.025852));
add(
  {
    ...led,
    id: 'bicolour-led',
    ...names('bicolourLed'),
    pins: [pin('anode', 'R', 'pin.anode', 0), pin('cathode', 'G', 'pin.cathode', 1)],
    settings: {},
    electrical: [
      {
        id: 'red',
        kind: 'diode',
        terminals: ['anode', 'cathode'],
        saturationCurrent: LED_IS(1.8),
        emissionCoefficient: 2,
        seriesResistance: 2,
      },
      {
        id: 'green',
        kind: 'diode',
        terminals: ['cathode', 'anode'],
        saturationCurrent: LED_IS(2.1),
        emissionCoefficient: 2,
        seriesResistance: 2,
      },
    ],
    ratings: {
      maxCurrent: 0.08,
      continuousCurrent: 0.02,
      ratedChannels: [
        { primitive: 'red', nameKey: 'channel.red' },
        { primitive: 'green', nameKey: 'channel.green' },
      ],
      whenDamaged: 'open',
    },
    lights: [
      { primitive: 'red', colour: 'red', fullCurrent: 0.02 },
      { primitive: 'green', colour: 'green', fullCurrent: 0.02 },
    ],
  },
  sym('led', 'LED'),
);

/** A 10-segment LED bar graph: segment n has its anode on Pin n and cathode on Pin 21 − n. */
add(
  {
    id: 'led-bar-graph',
    ...names('ledBarGraph'),
    category: 'semiconductor',
    group: 'indicators',
    geometry: { kind: 'dip', params: { pins: 20, label: 'BAR 10' } },
    pins: dipPins(
      [
        ...Array.from({ length: 10 }, (_, i) => `A${i + 1}`),
        ...Array.from({ length: 10 }, (_, i) => `K${10 - i}`),
      ],
      ALL_BUT(20, []),
    ),
    settings: {},
    electrical: Array.from({ length: 10 }, (_, i) => ({
      id: `d${i + 1}`,
      kind: 'diode' as const,
      terminals: [String(i + 1), String(20 - i)] as const,
      saturationCurrent: LED_IS(2),
      emissionCoefficient: 2,
      seriesResistance: 2,
    })),
    ratings: {
      maxCurrent: 0.05,
      continuousCurrent: 0.02,
      ratedChannels: Array.from({ length: 10 }, (_, i) => ({
        primitive: `d${i + 1}`,
        nameKey: 'channel.output',
      })),
      whenDamaged: 'open',
    },
    lights: Array.from({ length: 10 }, (_, i) => ({
      primitive: `d${i + 1}`,
      colour: 'green',
      fullCurrent: 0.02,
    })),
  },
  chip('BAR10', 'LED'),
);
for (const [base, id, key, colour] of [
  [sevenSegmentCommonCathode, 'seven-segment-green-cc', 'sevenSegmentGreenCc', 'green'],
  [sevenSegmentCommonAnode, 'seven-segment-green-ca', 'sevenSegmentGreenCa', 'green'],
] as const)
  add(
    relabel(base, id, key, undefined, {
      geometry: { ...base.geometry, params: { ...base.geometry.params, colour } },
      lights: base.lights?.map((l) => ({ ...l, colour })),
    }),
    sym('sevenSegment', 'DS'),
  );

// ---------------------------------------------------------------------------
// Switches and relays
// ---------------------------------------------------------------------------

add(
  relabel(pushButton, 'tactile-button-12mm', 'tactileButton12mm', undefined, {
    geometry: { kind: 'pushButton', params: { size: 12 } },
  }),
  sym('pushButton', 'SW'),
);
add(
  relabel(pushButton, 'arcade-button', 'arcadeButton', undefined, {
    geometry: { kind: 'pushButton', params: { size: 12, cap: 'red' } },
  }),
  sym('pushButton', 'SW'),
);
add(
  relabel(pushButton, 'latching-push-button', 'latchingPushButton', undefined, {
    stimuli: undefined,
    settings: { on: { type: 'boolean', default: false } },
    electrical: [{ id: 's', kind: 'switch', terminals: ['1', '2'], closed: { flag: 'on' } }],
  }),
  sym('pushButton', 'SW'),
);
for (const [id, key] of [
  ['rocker-switch', 'rockerSwitch'],
  ['mini-toggle-switch', 'miniToggleSwitch'],
  ['key-switch', 'keySwitch'],
] as const)
  add(relabel(toggleSwitch, id, key), sym('toggleSwitch', 'SW'));
add(relabel(slideSwitch, 'spdt-toggle-switch', 'spdtToggleSwitch'), sym('spdt', 'SW'));
add(relabel(slideSwitch, 'mini-slide-switch', 'miniSlideSwitch'), sym('spdt', 'SW'));
add(relabel(limitSwitch, 'roller-microswitch', 'rollerMicroswitch'), sym('toggleSwitch', 'SW'));
add(relabel(reedSwitch, 'magnetic-door-switch', 'magneticDoorSwitch'), sym('reedSwitch', 'SW'));

function dipSwitchN(id: string, key: string, n: number, label: string): ComponentDefinition {
  const numbers = Array.from({ length: n }, (_, i) => i + 1);
  return {
    id,
    ...names(key),
    category: 'switch',
    group: 'switches',
    geometry: { kind: 'dip', params: { pins: 2 * n, label } },
    pins: dipPins(
      [...numbers.map(String), ...[...numbers].reverse().map(String)],
      ALL_BUT(2 * n, []),
    ),
    settings: Object.fromEntries(
      numbers.map((k) => [`on${k}`, { type: 'boolean', default: false }]),
    ),
    electrical: numbers.map((k) => ({
      id: `s${k}`,
      kind: 'switch' as const,
      terminals: [String(k), String(2 * n + 1 - k)] as const,
      closed: { flag: `on${k}` },
    })),
  };
}
add(dipSwitchN('dip-switch-2', 'dipSwitch2', 2, 'ON 12'), chip('DIP SW2', 'SW'));
add(dipSwitchN('dip-switch-8', 'dipSwitch8', 8, 'ON 12345678'), chip('DIP SW8', 'SW'));

function relayWithCoil(
  id: string,
  key: string,
  coilVolts: number,
  coilResistance: number,
): ComponentDefinition {
  return {
    id,
    ...names(key),
    category: 'switch',
    group: 'switches',
    geometry: { kind: 'relay' },
    pins: [
      pin('coil1', 'C1', 'pin.coil1', 0),
      pin('coil2', 'C2', 'pin.coil2', 4),
      pin('com', 'COM', 'pin.relayCommon', 0, -3),
      pin('nc', 'NC', 'pin.normallyClosed', 2, -3, true),
      pin('no', 'NO', 'pin.normallyOpen', 4, -3, true),
    ],
    settings: {},
    electrical: [
      {
        id: 'coilResistance',
        kind: 'resistor',
        terminals: ['coil1', '#c'],
        resistance: coilResistance,
      },
      {
        id: 'coil',
        kind: 'inductor',
        terminals: ['#c', 'coil2'],
        inductance: coilResistance / 1000,
      },
      {
        id: 'coilLoss',
        kind: 'resistor',
        terminals: ['#c', 'coil2'],
        resistance: coilResistance * 50,
      },
      ...(['no', 'nc'] as const).map((contact): PrimitiveDefinition => ({
        id: contact,
        kind: 'switch',
        terminals: ['com', contact],
        closed: contact === 'nc' ? 1 : 0,
        control: {
          primitive: 'coil',
          pullIn: (0.75 * coilVolts) / coilResistance,
          dropOut: (0.1 * coilVolts) / coilResistance,
          ...(contact === 'nc' && { normallyClosed: true }),
        },
      })),
    ],
    ratings: { maxCurrent: 10, ratedPrimitive: 'no', whenDamaged: 'open' },
  };
}
add(relayWithCoil('relay-3v', 'relay3v', 3, 25), chip('RELAY 3V', 'K', false));
add(relayWithCoil('relay-24v', 'relay24v', 24, 1600), chip('RELAY 24V', 'K', false));

// ---------------------------------------------------------------------------
// Sensors
// ---------------------------------------------------------------------------

for (const [id, key, r0, gamma] of [
  ['ldr-gl5516', 'ldrGl5516', 7e3, 0.6],
  ['ldr-gl5539', 'ldrGl5539', 50e3, 0.8],
] as const)
  add(
    relabel(ldr, id, key, undefined, {
      electrical: [
        {
          id: 'r',
          kind: 'resistor',
          terminals: ['1', '2'],
          resistance: r0,
          response: {
            stimulus: 'light',
            curve: { ...LDR_CURVE, r0, gamma, max: Math.max(LDR_CURVE.max, r0 * 50) },
          },
        },
      ],
    }),
    sym('ldr', 'LDR'),
  );
for (const [id, key, r25, beta] of [
  ['ntc-thermistor-100k', 'ntc100k', 100e3, 4250],
  ['ntc-thermistor-4k7', 'ntc4k7', 4.7e3, 3950],
] as const)
  add(
    relabel(thermistor, id, key, undefined, {
      electrical: [
        {
          id: 'r',
          kind: 'resistor',
          terminals: ['1', '2'],
          resistance: r25,
          response: { stimulus: 'temperature', curve: { type: 'beta', r25, beta } },
        },
      ],
    }),
    sym('thermistor', 'TH'),
  );

add(
  resistiveSensor(
    'flex-sensor-short',
    'flexSensorShort',
    'bend',
    { type: 'number', unit: '°', default: 1, min: 1, max: 90, step: 1 },
    { r0: 10e3, x0: 1, gamma: -0.3, min: 10e3, max: 40e3 },
    'flex',
  ),
  sym('variableResistor', 'R'),
);
add(
  resistiveSensor(
    'force-sensor-large',
    'forceSensorLarge',
    'force',
    { type: 'number', unit: 'N', default: 0.01, min: 0.01, max: 200, step: 0.1, logarithmic: true },
    { r0: 5e3, x0: 1, gamma: 0.8, min: 150, max: 1e7 },
    'pad',
  ),
  sym('variableResistor', 'R'),
);
const MOISTURE: StimulusSchema = {
  type: 'number',
  unit: '%',
  default: 10,
  min: 1,
  max: 100,
  step: 1,
};
add(
  resistiveSensor(
    'water-level-sensor',
    'waterLevelSensor',
    'moisture',
    MOISTURE,
    { r0: 300e3, x0: 1, gamma: 1, min: 3e3, max: 1e6 },
    'fork',
  ),
  sym('variableResistor', 'R'),
);
add(
  resistiveSensor(
    'rain-sensor',
    'rainSensor',
    'moisture',
    MOISTURE,
    { r0: 500e3, x0: 1, gamma: 1.1, min: 2e3, max: 2e6 },
    'pad',
  ),
  sym('variableResistor', 'R'),
);

const DISTANCE_CM = (def: number, max: number): StimulusSchema => ({
  type: 'number',
  unit: 'cm',
  default: def,
  min: 1,
  max,
  step: 1,
});
const modules: readonly [
  string,
  string,
  string,
  string,
  StimulusSchema,
  'activeHigh' | 'activeLow',
  { closeAtOrBelow: number; openAbove: number },
  string,
  string,
][] = [
  [
    'flame-sensor',
    'flameSensor',
    'flame',
    'distance',
    DISTANCE_CM(100, 200),
    'activeLow',
    { closeAtOrBelow: 30, openAbove: 35 },
    'FLAME',
    '#1d5fa8',
  ],
  [
    'line-tracking-sensor',
    'lineTrackingSensor',
    'line',
    'distance',
    DISTANCE_CM(10, 20),
    'activeLow',
    { closeAtOrBelow: 1, openAbove: 2 },
    'TCRT5000',
    '#1d5fa8',
  ],
  [
    'mini-pir-sensor',
    'miniPirSensor',
    'pir',
    'distance',
    { type: 'number', unit: 'cm', default: 500, min: 10, max: 1000, step: 10 },
    'activeHigh',
    { closeAtOrBelow: 300, openAbove: 330 },
    'AM312',
    '#1e7a3a',
  ],
  [
    'big-sound-sensor',
    'bigSoundSensor',
    'mic',
    'quietness',
    { type: 'number', unit: '%', default: 100, min: 0, max: 100, step: 1 },
    'activeHigh',
    { closeAtOrBelow: 60, openAbove: 70 },
    'KY-038',
    '#7a1f1f',
  ],
  [
    'knock-sensor',
    'knockSensor',
    'knock',
    'quietness',
    { type: 'number', unit: '%', default: 100, min: 0, max: 100, step: 1 },
    'activeLow',
    { closeAtOrBelow: 20, openAbove: 30 },
    'KNOCK',
    '#1b1b1b',
  ],
  [
    'dark-sensor-module',
    'darkSensorModule',
    'light',
    'light',
    { type: 'number', unit: 'lx', default: 300, min: 1, max: 10_000, step: 1, logarithmic: true },
    'activeHigh',
    { closeAtOrBelow: 10, openAbove: 15 },
    'LIGHT',
    '#1d5fa8',
  ],
  [
    'heat-switch-module',
    'heatSwitchModule',
    'heat',
    'temperature',
    { type: 'number', unit: '°C', default: 25, min: -20, max: 100, step: 1 },
    'activeLow',
    { closeAtOrBelow: 40, openAbove: 42 },
    'TEMP',
    '#7a1f1f',
  ],
  [
    'water-sensor-module',
    'waterSensorModule',
    'water',
    'moisture',
    MOISTURE,
    'activeLow',
    { closeAtOrBelow: 30, openAbove: 35 },
    'WATER',
    '#7a1f1f',
  ],
  [
    'gas-sensor',
    'gasSensor',
    'gas',
    'gas',
    {
      type: 'number',
      unit: 'ppm',
      default: 100,
      min: 10,
      max: 10_000,
      step: 10,
      logarithmic: true,
    },
    'activeLow',
    { closeAtOrBelow: 300, openAbove: 330 },
    'MQ-2',
    '#3a3d42',
  ],
  [
    'reed-module',
    'reedModule',
    'reed',
    'magnetDistance',
    { type: 'number', unit: 'mm', default: 50, min: 0, max: 100, step: 1 },
    'activeLow',
    { closeAtOrBelow: 10, openAbove: 15 },
    'KY-021',
    '#1b1b1b',
  ],
];
for (const [id, key, style, stimulus, schema, output, threshold, label, pcb] of modules) {
  const module = sensorModule(id, key, style, stimulus, schema, output, threshold, { label, pcb });
  // The line tracking module looks down for a line under a Robot chassis (#236).
  add(id === 'line-tracking-sensor' ? withLineSensing(module) : module, chip(label, 'U', false));
}

add(
  {
    id: 'touch-sensor-module',
    ...names('touchSensorModule'),
    category: 'sensor',
    group: 'sensors',
    geometry: { kind: 'sensorModule', params: { style: 'touch', label: 'TTP223', pcb: '#1e7a3a' } },
    pins: [
      pin('vcc', 'VCC', 'pin.supply', 0),
      pin('gnd', 'GND', 'pin.ground', 1),
      pin('out', 'OUT', 'pin.output', 2),
    ],
    settings: {},
    stimuli: { pressed: { type: 'boolean', default: false } },
    electrical: [
      { id: 'draw', kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: 2e3 },
      { id: 'pull', kind: 'resistor', terminals: ['out', 'gnd'], resistance: 10e3 },
      { id: 's', kind: 'switch', terminals: ['vcc', 'out'], closed: 0, stimulus: 'pressed' },
    ],
  },
  chip('TTP223', 'U', false),
);

// ---------------------------------------------------------------------------
// Actuators
// ---------------------------------------------------------------------------

/** A DC motor with its own armature, inertia and friction (the same circuit as `dcMotor`). */
function motorPart(
  id: string,
  key: string,
  m: {
    armature: number;
    inductance: number;
    inertia: number;
    friction: number;
    maxCurrent: number;
  },
): ComponentDefinition {
  const k = DC_MOTOR.motorConstant;
  return {
    id,
    ...names(key),
    category: 'actuator',
    group: 'actuators',
    geometry: { kind: 'dcMotor' },
    pins: [pin('positive', '+', 'pin.positive', 0), pin('negative', '−', 'pin.negative', 3)],
    settings: {},
    electrical: [
      { id: 'armature', kind: 'resistor', terminals: ['positive', '#a'], resistance: m.armature },
      { id: 'winding', kind: 'inductor', terminals: ['#a', '#b'], inductance: m.inductance },
      { id: 'loss', kind: 'resistor', terminals: ['#a', '#b'], resistance: 2200 },
      {
        id: 'emf',
        kind: 'capacitor',
        terminals: ['#b', 'negative'],
        capacitance: m.inertia / k ** 2,
      },
      {
        id: 'friction',
        kind: 'resistor',
        terminals: ['#b', 'negative'],
        resistance: k ** 2 / m.friction,
      },
    ],
    ratings: { maxCurrent: m.maxCurrent, ratedPrimitive: 'armature', whenDamaged: 'open' },
  };
}
add(
  motorPart('gear-motor', 'gearMotor', {
    armature: 20,
    inductance: 0.01,
    inertia: 2e-6,
    friction: 1e-6,
    maxCurrent: 0.8,
  }),
  sym('motor', 'M'),
);
add(
  motorPart('mini-fan', 'miniFan', {
    armature: 50,
    inductance: 0.01,
    inertia: 1e-6,
    friction: 8e-7,
    maxCurrent: 0.3,
  }),
  sym('motor', 'M'),
);
add(
  motorPart('water-pump', 'waterPump', {
    armature: 25,
    inductance: 0.01,
    inertia: 1e-6,
    friction: 1.5e-6,
    maxCurrent: 0.6,
  }),
  sym('motor', 'M'),
);
add(
  relabel(vibrationMotor, 'vibration-motor-cylinder', 'vibrationMotorCylinder'),
  sym('motor', 'M'),
);
add(
  relabel(servo, 'servo-mg996r', 'servoMg996r', undefined, {
    electrical: servo.electrical.map((p) => (p.id === 'draw' ? { ...p, resistance: 250 } : p)),
  }),
  chip('SERVO', 'M', false),
);
add(relabel(servo, 'micro-servo-mg90s', 'microServoMg90s'), chip('SERVO', 'M', false));

function solenoid(
  id: string,
  key: string,
  resistance: number,
  inductance: number,
): ComponentDefinition {
  return {
    id,
    ...names(key),
    category: 'actuator',
    group: 'actuators',
    geometry: { kind: 'inductor', params: { solenoid: true } },
    pins: [pin('1', '1', 'pin.lead1', 0), pin('2', '2', 'pin.lead2', 3)],
    settings: {},
    electrical: [
      { id: 'coilResistance', kind: 'resistor', terminals: ['1', '#c'], resistance },
      { id: 'coil', kind: 'inductor', terminals: ['#c', '2'], inductance },
      { id: 'coilLoss', kind: 'resistor', terminals: ['#c', '2'], resistance: resistance * 100 },
    ],
    ratings: {
      maxCurrent: (1.5 * (resistance < 40 ? 5 : 12)) / resistance,
      ratedPrimitive: 'coilResistance',
      whenDamaged: 'open',
    },
  };
}
add(solenoid('solenoid-5v', 'solenoid5v', 25, 0.05), sym('inductor', 'L'));
add(solenoid('solenoid-12v', 'solenoid12v', 60, 0.1), sym('inductor', 'L'));

add(buzzer('active-buzzer-12v', 'activeBuzzer12v', 3000, 600, 'active'), sym('buzzer', 'BZ'));
add(buzzer('active-buzzer-3v', 'activeBuzzer3v', 2700, 80, 'active'), sym('buzzer', 'BZ'));
add(buzzer('magnetic-buzzer', 'magneticBuzzer', 0, 16, 'passive'), sym('buzzer', 'BZ'));
add(buzzer('mini-piezo-buzzer', 'miniPiezoBuzzer', 0, 1000, 'passive'), sym('buzzer', 'BZ'));

// ---------------------------------------------------------------------------
// Sound
// ---------------------------------------------------------------------------

add(
  relabel(speaker, 'speaker-4ohm', 'speaker4ohm', undefined, {
    electrical: speaker.electrical.map((p) => (p.id === 'coil' ? { ...p, resistance: 4 } : p)),
  }),
  sym('speaker', 'LS'),
);
add(
  relabel(speaker, 'speaker-16ohm', 'speaker16ohm', undefined, {
    electrical: speaker.electrical.map((p) => (p.id === 'coil' ? { ...p, resistance: 16 } : p)),
  }),
  sym('speaker', 'LS'),
);
add(
  relabel(speaker, 'mini-speaker', 'miniSpeaker', undefined, {
    ratings: { ...speaker.ratings, maxVoltage: 3 },
  }),
  sym('speaker', 'LS'),
);
add(relabel(piezoDisc, 'piezo-tweeter', 'piezoTweeter'), sym('buzzer', 'BZ'));
add(
  relabel(piezoDisc, 'large-piezo-disc', 'largePiezoDisc', undefined, {
    electrical: piezoDisc.electrical.map((p) =>
      p.id === 'plate' ? { ...p, capacitance: 60e-9 } : p,
    ),
  }),
  sym('buzzer', 'BZ'),
);
add(
  relabel(earphone, 'headphones', 'headphones', undefined, {
    electrical: earphone.electrical.map((p) => (p.id === 'coil' ? { ...p, resistance: 16 } : p)),
  }),
  sym('speaker', 'LS'),
);
void transducer;

const looped = (
  id: string,
  key: string,
  style: string,
  label: string,
  score: string,
  tempo: number,
) =>
  relabel(
    soundModule({
      id,
      key,
      style,
      draw: 250,
      maxVoltage: 12,
      block: {
        mode: SOUND_MODES.score,
        params: { ...fixedScore(score, tempo, 'triangle'), volts: 5 },
      },
    }),
    id,
    key,
    label,
  );
add(
  looped('christmas-music-module', 'christmasMusicModule', 'musicBox', 'XMAS', 'jingle', 160),
  chip('XMAS'),
);
add(
  looped('clock-chime-module', 'clockChimeModule', 'chime', 'CLOCK', 'westminster', 90),
  chip('CLOCK'),
);
add(
  relabel(drumModule, 'kick-drum-pad', 'kickDrumPad', 'KICK', {
    settings: {},
    electrical: [
      ...drumModule.electrical.filter((p) => p.kind !== 'digitalBlock'),
      ...drumModule.electrical
        .filter((p): p is DigitalBlockPrimitive => p.kind === 'digitalBlock')
        .map((p) => ({
          ...p,
          params: { ...p.params, score: SCORES.findIndex((s) => s.id === 'kick') },
        })),
    ],
  }),
  chip('KICK'),
);
add(
  relabel(
    soundModule({
      id: 'laser-sound-module',
      key: 'laserSoundModule',
      style: 'effects',
      signals: [pin('trig', 'TRIG', 'pin.trigger', 2)],
      draw: 250,
      maxVoltage: 12,
      extra: [pulledDown('trig')],
      block: {
        mode: SOUND_MODES.score,
        inputs: { trig: { terminal: 'trig' } },
        params: { ...fixedScore('laser', 60, 'square', true), volts: 5 },
      },
    }),
    'laser-sound-module',
    'laserSoundModule',
    'LASER',
  ),
  chip('LASER'),
);
add(
  relabel(melodyIc, 'melody-ic-ode', 'melodyIcOde', 'UM3481', {
    electrical: melodyIc.electrical.map((p) =>
      p.kind === 'digitalBlock'
        ? {
            ...p,
            params: { ...p.params, score: SCORES.findIndex((s) => s.id === 'ode'), tempo: 180 },
          }
        : p,
    ),
  }),
  chip('UM3481', 'U', false),
);
void battery;

/** The two hundred library Components, in parts-drawer order within each group. */
export const libraryComponents: readonly ComponentDefinition[] = parts;

/** How each library Component is drawn on the schematic. */
export const LIBRARY_SCHEMATIC: Readonly<Record<string, LibrarySchematic>> = schematic;
