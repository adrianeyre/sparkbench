import type { ComponentDefinition, PinDefinition, PrimitiveDefinition } from './types';

/**
 * I2C expanders, converters and memory (#245, ADR-0105): a PCF8574 8-bit and
 * an MCP23017 16-bit I/O expander, an ADS1115 16-bit ADC module, an MCP4725
 * 12-bit DAC module and a 24LC256 32 KB EEPROM.
 *
 * Each is one `i2cDevice` digital block (ADR-0063) whose registers a Program
 * reads and writes over the bus; what it measures or drives is real Circuit:
 *
 * - The expanders' I/O Pins are both an input (the level the chip reads) and
 *   an output (its drive), as on the chip. A PCF8574 Pin set to 1 is only a
 *   weak pull-up (about 100 µA), set to 0 a strong low; an MCP23017 Pin is a
 *   push-pull output, an input, or an input with its 100 kΩ pull-up.
 * - The ADS1115 reads its inputs' voltages from the solved Circuit.
 * - The MCP4725's output is a real voltage: twelve of the block's outputs
 *   drive an R-2R ladder, buffered by a follower supplied from VCC, so it is
 *   proportional to the supply, as the chip's is.
 * - The 24LC256 keeps its 32 KB for the whole Run, power cycles included.
 *
 * The bare chips (PCF8574, MCP23017, 24LC256) come in DIP packages with no
 * pull-ups on SDA and SCL, so a Circuit needs its own; the ADC and DAC
 * modules carry theirs.
 */

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

const pin = (id: string, name: string, nameKey: string, x: number, z = 0, optional = false) =>
  ({ id, name, nameKey, offset: { x, z }, ...(optional && { optional }) }) as PinDefinition;

const labelled = (id: string, name: string, x: number, z = 0, optional = false) =>
  pin(id, name, 'pin.mcu.labelled', x, z, optional);

const resistor = (id: string, a: string, b: string, resistance: number): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

/** What each DIP Pin is: [id, name, name key, optional]. */
type DipPin = readonly [id: string, name: string, nameKey: string, optional?: boolean];

/** DIP Pin offsets: 1…n/2 left to right along the near row, the rest back along the far row. */
function dip(pins: readonly DipPin[]): PinDefinition[] {
  const half = pins.length / 2;
  return pins.map(([id, name, nameKey, optional], i) =>
    pin(id, name, nameKey, i < half ? i : pins.length - 1 - i, i < half ? 0 : -3, optional),
  );
}

/**
 * Damaged above `max` volts on VCC (a 9 V battery, say) or with the supply
 * reversed (ADR-0016). The supply draw is the rated primitive.
 */
const supplyRatings = (max: number) =>
  ({
    maxVoltage: max,
    maxReverseVoltage: 0.5,
    ratedPrimitive: 'draw',
    whenDamaged: 'open',
  }) as const;

/** `I2C_DEVICE_KINDS` in `sim/devices.ts`: the device each block is. */
export const EXPANDER_DEVICE = {
  pcf8574: 85740,
  mcp23017: 23017,
  ads1115: 1115,
  mcp4725: 4725,
  eeprom24lc256: 24256,
} as const;

/** A GPIO Pin's drive: the block's output on an inner node, then a small resistor to the Pin. */
const gpio = (pinId: string, output: string, resistance = 20): PrimitiveDefinition =>
  resistor(`r${pinId}`, `#${output}`, pinId, resistance);

// ---------------------------------------------------------------------------
// PCF8574 8-bit I/O expander (DIP-16)
// ---------------------------------------------------------------------------

export const PCF8574 = {
  /** The address with A2, A1 and A0 all low; they add 0–7. */
  baseAddress: 0x20,
  /** A Pin written 1 is held up by about 100 µA: about 50 kΩ at 5 V. */
  pullUp: 50_000,
  /** A Pin written 0 sinks 25 mA at about 0.5 V. */
  outputResistance: 15,
} as const;

/**
 * A PCF8574 in a 16-pin DIP: A0–A2 set its address (0x20–0x27), P0–P7 are
 * quasi-bidirectional (1 is a weak pull-up the Pin can be pulled down
 * against, so it is also an input; 0 is a strong low), and INT goes low
 * (open drain) when an input changes until the port is read or written.
 */
export const pcf8574: ComponentDefinition = {
  id: 'pcf8574',
  ...names('pcf8574'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 16, label: 'PCF8574' } },
  pins: dip([
    ['a0', 'A0', 'pin.address'],
    ['a1', 'A1', 'pin.address'],
    ['a2', 'A2', 'pin.address'],
    ['p0', 'P0', 'pin.mcu.labelled', true],
    ['p1', 'P1', 'pin.mcu.labelled', true],
    ['p2', 'P2', 'pin.mcu.labelled', true],
    ['p3', 'P3', 'pin.mcu.labelled', true],
    ['gnd', 'VSS', 'pin.ground'],
    ['p4', 'P4', 'pin.mcu.labelled', true],
    ['p5', 'P5', 'pin.mcu.labelled', true],
    ['p6', 'P6', 'pin.mcu.labelled', true],
    ['p7', 'P7', 'pin.mcu.labelled', true],
    ['int', 'INT', 'pin.interrupt', true],
    ['scl', 'SCL', 'pin.i2c.scl'],
    ['sda', 'SDA', 'pin.i2c.sda'],
    ['vcc', 'VDD', 'pin.supply'],
  ]),
  settings: {},
  electrical: [
    resistor('draw', 'vcc', 'gnd', 50_000),
    {
      id: 'controller',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: {
        sda: { terminal: 'sda' },
        scl: { terminal: 'scl' },
        a0: { terminal: 'a0' },
        a1: { terminal: 'a1' },
        a2: { terminal: 'a2' },
        ...Object.fromEntries(
          Array.from({ length: 8 }, (_, n) => [`p${n}`, { terminal: `p${n}` }]),
        ),
      },
      outputs: {
        ...Object.fromEntries(
          Array.from({ length: 8 }, (_, n) => [`q${n}`, { terminal: `#q${n}` }]),
        ),
        int: { terminal: 'int', type: 'openDrain' },
      },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 4e-6,
      outputResistance: PCF8574.outputResistance,
      params: {
        address: PCF8574.baseAddress,
        pullupResistance: PCF8574.pullUp,
        device: EXPANDER_DEVICE.pcf8574,
      },
    },
    ...Array.from({ length: 8 }, (_, n) => gpio(`p${n}`, `q${n}`)),
  ],
  ratings: supplyRatings(7),
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// MCP23017 16-bit I/O expander (DIP-28)
// ---------------------------------------------------------------------------

export const MCP23017 = {
  baseAddress: 0x20,
  /** The weak pull-up GPPU turns on (Ω). */
  pullUp: 100_000,
  /** Push-pull outputs: 25 mA at about 0.7 V from the rail. */
  outputResistance: 25,
} as const;

const port = (letter: 'a' | 'b'): DipPin[] =>
  Array.from(
    { length: 8 },
    (_, n) =>
      [`gp${letter}${n}`, `GP${letter.toUpperCase()}${n}`, 'pin.mcu.labelled', true] as const,
  );

/**
 * An MCP23017 in a 28-pin DIP: GPB0–GPB7 along one side with VDD, VSS, SCK
 * and SDA; A0–A2, RESET (active low: tie it to VDD), INTB, INTA and GPA0–GPA7
 * along the other. Every register of the real chip in its default (BANK 0)
 * map: direction, polarity, pull-ups, interrupt on change or against a
 * default value, captured port values, and INTA/INTB push-pull or open drain,
 * mirrored or not.
 */
export const mcp23017: ComponentDefinition = {
  id: 'mcp23017',
  ...names('mcp23017'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 28, label: 'MCP23017' } },
  pins: dip([
    ...port('b'),
    ['vcc', 'VDD', 'pin.supply'],
    ['gnd', 'VSS', 'pin.ground'],
    ['nc1', 'NC', 'pin.notConnected', true],
    ['scl', 'SCK', 'pin.i2c.scl'],
    ['sda', 'SDA', 'pin.i2c.sda'],
    ['nc2', 'NC', 'pin.notConnected', true],
    ['a0', 'A0', 'pin.address'],
    ['a1', 'A1', 'pin.address'],
    ['a2', 'A2', 'pin.address'],
    ['reset', 'RESET', 'pin.mcu.labelled'],
    ['intb', 'INTB', 'pin.interrupt', true],
    ['inta', 'INTA', 'pin.interrupt', true],
    ...port('a'),
  ]),
  settings: {},
  electrical: [
    resistor('draw', 'vcc', 'gnd', 50_000),
    {
      id: 'controller',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: {
        sda: { terminal: 'sda' },
        scl: { terminal: 'scl' },
        a0: { terminal: 'a0' },
        a1: { terminal: 'a1' },
        a2: { terminal: 'a2' },
        reset: { terminal: 'reset' },
        ...Object.fromEntries(
          (['a', 'b'] as const).flatMap((l) =>
            Array.from({ length: 8 }, (_, n) => [`gp${l}${n}`, { terminal: `gp${l}${n}` }]),
          ),
        ),
      },
      outputs: {
        ...Object.fromEntries(
          (['a', 'b'] as const).flatMap((l) =>
            Array.from({ length: 8 }, (_, n) => [`o${l}${n}`, { terminal: `#o${l}${n}` }]),
          ),
        ),
        inta: { terminal: 'inta' },
        intb: { terminal: 'intb' },
      },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: MCP23017.outputResistance,
      params: {
        address: MCP23017.baseAddress,
        pullupResistance: MCP23017.pullUp,
        device: EXPANDER_DEVICE.mcp23017,
      },
    },
    ...(['a', 'b'] as const).flatMap((l) =>
      Array.from({ length: 8 }, (_, n) => gpio(`gp${l}${n}`, `o${l}${n}`)),
    ),
  ],
  ratings: supplyRatings(7),
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// ADS1115 16-bit ADC module
// ---------------------------------------------------------------------------

export const ADS1115 = {
  /** ADDR to GND, VDD, SDA or SCL. */
  addresses: [0x48, 0x49, 0x4a, 0x4b],
  /** Each analog input's resistance to ground (Ω): the switched-capacitor input, roughly. */
  inputResistance: 10e6,
} as const;

/**
 * An ADS1115 module: VDD, GND, SCL, SDA, ADDR, ALRT and the four inputs
 * A0–A3 on one header. The board has 10 kΩ pull-ups on SDA, SCL and ALRT and
 * a 10 kΩ pull-down on ADDR (0x48 when it is left open); ADDR joined to VDD,
 * SDA or SCL gives 0x49, 0x4A or 0x4B, as on the chip. Each conversion reads
 * one input against GND or two against each other, at a gain of ±6.144 V
 * down to ±0.256 V full scale, 8 to 860 times a second.
 */
export const ads1115Module: ComponentDefinition = {
  id: 'ads1115-module',
  ...names('ads1115Module'),
  category: 'sensor',
  group: 'ics',
  geometry: { kind: 'expanderModule', params: { style: 'ads1115' } },
  pins: [
    pin('vcc', 'VDD', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    pin('addr', 'ADDR', 'pin.address', 4, 0, true),
    pin('alrt', 'ALRT', 'pin.interrupt', 5, 0, true),
    labelled('a0', 'A0', 6, 0, true),
    labelled('a1', 'A1', 7, 0, true),
    labelled('a2', 'A2', 8, 0, true),
    labelled('a3', 'A3', 9, 0, true),
  ],
  settings: {},
  electrical: [
    resistor('draw', 'vcc', 'gnd', 20_000),
    resistor('pullupSda', 'vcc', 'sda', 10_000),
    resistor('pullupScl', 'vcc', 'scl', 10_000),
    resistor('pullupAlrt', 'vcc', 'alrt', 10_000),
    resistor('pulldownAddr', 'addr', 'gnd', 10_000),
    ...[0, 1, 2, 3].map((n) => resistor(`input${n}`, `a${n}`, 'gnd', ADS1115.inputResistance)),
    {
      id: 'controller',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: {
        sda: { terminal: 'sda' },
        scl: { terminal: 'scl' },
        addr: { terminal: 'addr' },
        a0: { terminal: 'a0' },
        a1: { terminal: 'a1' },
        a2: { terminal: 'a2' },
        a3: { terminal: 'a3' },
      },
      outputs: { alrt: { terminal: 'alrt', type: 'openDrain' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: ADS1115.addresses[0], device: EXPANDER_DEVICE.ads1115 },
    },
  ],
  ratings: supplyRatings(7),
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// MCP4725 12-bit DAC module
// ---------------------------------------------------------------------------

export const MCP4725 = {
  /** A0 low; A0 high is 0x63. */
  baseAddress: 0x62,
  /** The R-2R ladder's R (Ω): small next to nothing, as the follower reads it. */
  ladder: 100_000,
  /** The output buffer's resistance (Ω). */
  outputResistance: 1,
  bits: 12,
} as const;

/**
 * The R-2R ladder (ADR-0105): bit n's output (`#bn`) through 2R into node
 * `#ln`, R between neighbouring nodes, 2R from the least significant node to
 * ground. The most significant node is `vcc × code ÷ 4096`.
 */
function r2rLadder(): PrimitiveDefinition[] {
  const r = MCP4725.ladder;
  const out: PrimitiveDefinition[] = [resistor('ladderEnd', '#l0', 'gnd', 2 * r)];
  for (let n = 0; n < MCP4725.bits; n++) {
    out.push(resistor(`ladderBit${n}`, `#b${n}`, `#l${n}`, 2 * r));
    if (n > 0) out.push(resistor(`ladder${n}`, `#l${n - 1}`, `#l${n}`, r));
  }
  return out;
}

/**
 * An MCP4725 module: VCC, GND, SCL, SDA, A0 and OUT. 4.7 kΩ pull-ups on SDA
 * and SCL and a 10 kΩ pull-down on A0 (address 0x62; A0 to VCC for 0x63).
 * OUT is VCC × code ÷ 4096 through about 1 Ω; the code it starts with at
 * power-up is the one in its EEPROM, which a Program can write.
 */
export const mcp4725Module: ComponentDefinition = {
  id: 'mcp4725-module',
  ...names('mcp4725Module'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'expanderModule', params: { style: 'mcp4725' } },
  pins: [
    pin('vcc', 'VCC', 'pin.supply', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('scl', 'SCL', 'pin.i2c.scl', 2),
    pin('sda', 'SDA', 'pin.i2c.sda', 3),
    pin('a0', 'A0', 'pin.address', 4, 0, true),
    pin('out', 'OUT', 'pin.output', 5, 0, true),
  ],
  settings: {},
  electrical: [
    resistor('draw', 'vcc', 'gnd', 20_000),
    resistor('pullupSda', 'vcc', 'sda', 4700),
    resistor('pullupScl', 'vcc', 'scl', 4700),
    resistor('pulldownA0', 'a0', 'gnd', 10_000),
    {
      id: 'controller',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' }, a0: { terminal: 'a0' } },
      outputs: Object.fromEntries(
        Array.from({ length: MCP4725.bits }, (_, n) => [`b${n}`, { terminal: `#b${n}` }]),
      ),
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 6e-6,
      // Stiff, so the ladder sees the rails.
      outputResistance: 1,
      params: { address: MCP4725.baseAddress, device: EXPANDER_DEVICE.mcp4725 },
    },
    ...r2rLadder(),
    // The output buffer: OUT follows the ladder, its current drawn from VCC.
    {
      id: 'buffer',
      kind: 'currentSource',
      terminals: ['vcc', 'out'],
      current: 0,
      control: { terminals: [`#l${MCP4725.bits - 1}`, 'out'], gain: 1 / MCP4725.outputResistance },
    },
  ],
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// 24LC256 32 KB EEPROM (DIP-8)
// ---------------------------------------------------------------------------

export const EEPROM_24LC256 = {
  baseAddress: 0x50,
  size: 32_768,
  page: 64,
  /** The longest a write cycle takes (s): the chip answers nothing until it ends. */
  writeTime: 5e-3,
  /** A0–A2 and WP are pulled down inside the chip when left open. */
  pullDown: 1e6,
} as const;

/**
 * A 24LC256 in an 8-pin DIP: A0, A1, A2, VSS along one side, SDA, SCL, WP and
 * VCC back along the other. 32 768 bytes, written up to 64 at a time within a
 * page; each write takes up to 5 ms, during which it doesn't answer its
 * address. WP high stops writes. Left open, A0–A2 and WP read low.
 */
export const eeprom24lc256: ComponentDefinition = {
  id: 'eeprom-24lc256',
  ...names('eeprom24lc256'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 8, label: '24LC256' } },
  pins: dip([
    ['a0', 'A0', 'pin.address', true],
    ['a1', 'A1', 'pin.address', true],
    ['a2', 'A2', 'pin.address', true],
    ['gnd', 'VSS', 'pin.ground'],
    ['sda', 'SDA', 'pin.i2c.sda'],
    ['scl', 'SCL', 'pin.i2c.scl'],
    ['wp', 'WP', 'pin.mcu.labelled', true],
    ['vcc', 'VCC', 'pin.supply'],
  ]),
  settings: {},
  electrical: [
    resistor('draw', 'vcc', 'gnd', 100_000),
    ...['a0', 'a1', 'a2', 'wp'].map((p) =>
      resistor(`pulldown${p}`, p, 'gnd', EEPROM_24LC256.pullDown),
    ),
    {
      id: 'controller',
      kind: 'digitalBlock',
      logic: 'i2cDevice',
      inputs: {
        sda: { terminal: 'sda' },
        scl: { terminal: 'scl' },
        a0: { terminal: 'a0' },
        a1: { terminal: 'a1' },
        a2: { terminal: 'a2' },
        wp: { terminal: 'wp' },
      },
      outputs: {},
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: EEPROM_24LC256.baseAddress, device: EXPANDER_DEVICE.eeprom24lc256 },
    },
  ],
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

/** The #245 I2C Components, in parts-drawer order. */
export const expanderComponents: readonly ComponentDefinition[] = [
  pcf8574,
  mcp23017,
  ads1115Module,
  mcp4725Module,
  eeprom24lc256,
];

/** How each is drawn on the schematic (as in `LIBRARY_SCHEMATIC`): a labelled block. */
export const EXPANDER_SCHEMATIC: Readonly<
  Record<
    string,
    {
      readonly symbol?: string;
      readonly block: { readonly name: string; readonly dip: boolean };
      readonly prefix: string;
    }
  >
> = {
  pcf8574: { block: { name: 'PCF8574', dip: true }, prefix: 'U' },
  mcp23017: { block: { name: 'MCP23017', dip: true }, prefix: 'U' },
  'ads1115-module': { block: { name: 'ADS1115', dip: false }, prefix: 'U' },
  'mcp4725-module': { block: { name: 'MCP4725', dip: false }, prefix: 'U' },
  'eeprom-24lc256': { block: { name: '24LC256', dip: true }, prefix: 'U' },
};
