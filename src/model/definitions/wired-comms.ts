import { RFID_TAGS } from './clock-gps-rfid';
import type {
  ComponentDefinition,
  Param,
  PinDefinition,
  PrimitiveDefinition,
  SettingSchema,
} from './types';

/**
 * Wired and network comms (#286): industrial buses, Ethernet, mobile and
 * short-range ID, each as the common breakout module.
 *
 * - **MAX485** RS-485 module: the `rs485Transceiver` block of #270 (ADR-0100)
 *   with the module's 10 kΩ pull-ups on RO, /RE, DE and DI and its 120 Ω
 *   terminator across A and B (a Setting: take it off on a node in the middle
 *   of a bus).
 * - **MCP2515** CAN module: the controller on SPI with a TJA1050 transceiver
 *   onto CANH and CANL, its crystal (8 or 16 MHz, a Setting the Program must
 *   match) and the J1 terminator jumper.
 * - **W5500** Ethernet module on SPI, reaching the Pretend network
 *   (ADR-0064) through its cable (a Stimulus: plugged in or not).
 * - **SIM800L** GSM module: AT commands on its UART; texts and calls go to
 *   the pretend phone, and HTTP over GPRS to the Pretend network. It draws
 *   2 A bursts when it transmits, so its supply must hold 3.4–4.4 V under
 *   that load, or it browns out and restarts.
 * - **PN532** NFC module on I2C, SPI or UART (its DIP switches, a Setting),
 *   reading the same MIFARE tags as the RC522 (the `tag` Stimulus).
 * - **RDM6300** 125 kHz RFID reader: it sends each EM4100 tag's ID out of
 *   TX at 9600 baud.
 * - **TEA5767** FM radio on I2C, tuned to pretend stations.
 *
 * Their logic is in `src/sim/wired-comms.ts`.
 */

const pin = (
  id: string,
  name: string,
  x: number,
  z = 0,
  nameKey = 'pin.mcu.labelled',
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z }, ...(optional && { optional }) });

const resistor = (id: string, a: string, b: string, resistance: Param): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

/** A resistor a Setting (`flag`) takes off the board: about 3.3 TΩ when it is off. */
const removable = (ohms: number, flag: string): Param => ({
  quotient: [ohms, { complement: { product: [1 - 1e-9, { complement: { flag } }] } }],
});

/**
 * A low-dropout regulator on a module, its output on `out`: a zener
 * reference and a pass transistor, as the HC-05 carrier's.
 */
function regulator(vin: string, gnd: string, out: string, volts: number): PrimitiveDefinition[] {
  return [
    resistor('regBias', vin, '#ref', 4_700),
    {
      id: 'regZener',
      kind: 'diode',
      terminals: [gnd, '#ref'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
      breakdownVoltage: volts + 0.62,
      breakdownCurrent: 1e-4,
    },
    {
      id: 'regPass',
      kind: 'bjt',
      terminals: [vin, '#ref', out],
      polarity: 'npn',
      saturationCurrent: 1e-13,
      forwardBeta: 400,
      reverseBeta: 1,
    },
    resistor('regBleed', out, gnd, 10_000),
  ];
}

const TERMINATOR: Readonly<Record<string, SettingSchema>> = {
  terminator: { type: 'boolean', default: true },
};

// ---------------------------------------------------------------------------
// MAX485 RS-485 module
// ---------------------------------------------------------------------------

/**
 * The blue MAX485 module: RO, /RE, DE and DI on one end's header, VCC, B, A
 * and GND on the other's (A and B on a screw terminal too). 5 V; its DI reads
 * a 3.3 V board's TX as HIGH. It stands on the Bench: each header's four pins
 * in one breadboard strip would short.
 */
export const max485Module: ComponentDefinition = {
  id: 'max485-module',
  nameKey: 'component.max485Module.name',
  descriptionKey: 'component.max485Module.description',
  category: 'ic',
  group: 'microcontrollers',
  mount: 'bench',
  geometry: { kind: 'wiredCommsModule', params: { style: 'max485' } },
  pins: [
    pin('ro', 'RO', 0, 0),
    pin('re', 'RE', 0, -1),
    pin('de', 'DE', 0, -2),
    pin('di', 'DI', 0, -3),
    pin('vcc', 'VCC', 16, 0, 'pin.supply'),
    pin('b', 'B', 16, -1),
    pin('a', 'A', 16, -2),
    pin('gnd', 'GND', 16, -3, 'pin.ground'),
  ],
  settings: TERMINATOR,
  electrical: [
    // About 0.5 mA for the chip and 2.5 mA for the power LED.
    resistor('draw', 'vcc', 'gnd', 1_700),
    // R1–R4: 10 kΩ pull-ups on RO, /RE, DE and DI.
    resistor('pullupRo', 'vcc', 'ro', 10_000),
    resistor('pullupRe', 'vcc', 're', 10_000),
    resistor('pullupDe', 'vcc', 'de', 10_000),
    resistor('pullupDi', 'vcc', 'di', 10_000),
    // Fail-safe bias: A pulled up and B down, so an idle pair reads as a stop bit.
    resistor('biasA', 'vcc', 'a', 20_000),
    resistor('biasB', 'b', 'gnd', 20_000),
    // R7: the 120 Ω terminator across A and B.
    resistor('terminator', 'a', 'b', removable(120, 'terminator')),
    {
      id: 'chip',
      kind: 'digitalBlock',
      logic: 'rs485Transceiver',
      inputs: {
        di: { terminal: 'di' },
        de: { terminal: 'de' },
        re: { terminal: 're' },
        ro: { terminal: 'ro' },
        a: { terminal: 'a' },
        b: { terminal: 'b' },
      },
      outputs: { ro: { terminal: 'ro' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-7,
      outputResistance: 50,
      params: {},
    },
  ],
  // 4.75–5.25 V (absolute maximum 12 V); 7 V here, as the other 5 V modules. Reversed, damaged.
  ratings: { maxVoltage: 7, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// MCP2515 CAN module
// ---------------------------------------------------------------------------

/** The crystals an MCP2515 module comes with (Hz, by Setting option). */
export const MCP2515_CRYSTALS = { '8MHz': 8_000_000, '16MHz': 16_000_000 } as const;

/**
 * The blue MCP2515 CAN module: the MCP2515 controller on SPI and a TJA1050
 * transceiver, an 8 MHz crystal (16 MHz on some), the J1 jumper that puts
 * 120 Ω across CANH and CANL, and a screw terminal for the bus. 5 V: the
 * TJA1050 needs it.
 */
export const mcp2515Can: ComponentDefinition = {
  id: 'mcp2515-can',
  nameKey: 'component.mcp2515Can.name',
  descriptionKey: 'component.mcp2515Can.description',
  category: 'ic',
  group: 'microcontrollers',
  mount: 'bench',
  geometry: { kind: 'wiredCommsModule', params: { style: 'mcp2515' } },
  pins: [
    pin('int', 'INT', 0, 0, 'pin.interrupt', true),
    pin('sck', 'SCK', 0, -1),
    pin('si', 'SI', 0, -2),
    pin('so', 'SO', 0, -3),
    pin('cs', 'CS', 0, -4, 'pin.chipSelect'),
    pin('gnd', 'GND', 0, -5, 'pin.ground'),
    pin('vcc', 'VCC', 0, -6, 'pin.supply'),
    pin('canh', 'H', 16, -2),
    pin('canl', 'L', 16, -4),
  ],
  settings: {
    crystal: { type: 'enum', options: Object.keys(MCP2515_CRYSTALS), default: '8MHz' },
    ...TERMINATOR,
  },
  electrical: [
    // About 5 mA for the controller and 10 mA for the transceiver (recessive), and the LED.
    resistor('draw', 'vcc', 'gnd', 280),
    // The transceiver holds an idle bus at about 2.5 V.
    resistor('biasH', 'vcc', 'canh', 25_000),
    resistor('biasL', 'canl', 'gnd', 25_000),
    resistor('terminator', 'canh', 'canl', removable(120, 'terminator')),
    {
      id: 'controller',
      kind: 'digitalBlock',
      logic: 'mcp2515',
      inputs: {
        sck: { terminal: 'sck' },
        mosi: { terminal: 'si' },
        miso: { terminal: 'so' },
        cs: { terminal: 'cs' },
        canh: { terminal: 'canh' },
        canl: { terminal: 'canl' },
      },
      outputs: { int: { terminal: 'int' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { crystal: { lookup: 'crystal', table: MCP2515_CRYSTALS } },
    },
  ],
  // 4.75–5.25 V for the TJA1050; 7 V here, as the other 5 V modules. Reversed, damaged.
  ratings: { maxVoltage: 7, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// W5500 Ethernet module
// ---------------------------------------------------------------------------

/**
 * A W5500 Ethernet module with its RJ45 jack (magnetics inside) and a 2×5
 * header: SPI, reset and interrupt, and 3.3 V or 5 V in (an LDO makes 3.3 V
 * from 5 V). Its pins take 5 V logic. The cable to the router is a
 * Stimulus: unplugged, there is no link.
 */
export const w5500Ethernet: ComponentDefinition = {
  id: 'w5500-ethernet',
  nameKey: 'component.w5500Ethernet.name',
  descriptionKey: 'component.w5500Ethernet.description',
  category: 'ic',
  group: 'microcontrollers',
  mount: 'bench',
  geometry: { kind: 'wiredCommsModule', params: { style: 'w5500' } },
  pins: [
    pin('gnd', 'GND', 0, 0, 'pin.ground'),
    pin('v5', '5V', 0, -1, 'pin.supply', true),
    pin('rst', 'RST', 1, 0, 'pin.mcu.reset', true),
    pin('v33', '3.3V', 1, -1, 'pin.supply', true),
    pin('miso', 'MISO', 2, 0),
    pin('int', 'INT', 2, -1, 'pin.interrupt', true),
    pin('mosi', 'MOSI', 3, 0),
    pin('cs', 'SCS', 3, -1, 'pin.chipSelect'),
    pin('sck', 'SCLK', 4, 0),
    pin('nc', 'NC', 4, -1, 'pin.notConnected', true),
  ],
  settings: {},
  stimuli: { cable: { type: 'boolean', default: true } },
  electrical: [
    ...regulator('v5', 'gnd', 'v33', 3.3),
    // About 100 mA with the link up: the W5500 is a hungry chip.
    resistor('draw', 'v33', 'gnd', 33),
    resistor('pullupRst', 'v33', 'rst', 10_000),
    resistor('pullupInt', 'v33', 'int', 10_000),
    resistor('nc', 'nc', 'gnd', 1e9),
    {
      id: 'chip',
      kind: 'digitalBlock',
      logic: 'w5500',
      inputs: {
        sck: { terminal: 'sck' },
        mosi: { terminal: 'mosi' },
        miso: { terminal: 'miso' },
        cs: { terminal: 'cs' },
        rst: { terminal: 'rst' },
      },
      outputs: { int: { terminal: 'int', type: 'openDrain' } },
      power: { vcc: 'v33', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {},
    },
  ],
  // The chip runs on 2.97–3.63 V: 5 V on the 3.3 V pin damages it (4.2 V, as the other 3.3 V parts).
  ratings: { maxVoltage: 4.2, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// SIM800L GSM module
// ---------------------------------------------------------------------------

/** The SIM800L's supply range (V): below the low end under its 2 A bursts it browns out. */
export const SIM800L_MIN_VOLTS = 3.4;
export const SIM800L_MAX_VOLTS = 4.4;
/** The current a SIM800L draws while it transmits (A). */
export const SIM800L_BURST = 2;
/** The SIM800L's UART speed as these come set (it also auto-bauds to the first AT). */
export const SIM800L_BAUD = 9600;
/** The pretend phone's number: SIM800L texts and calls reach it (UK drama numbers, never real). */
export const PRETEND_PHONE_NUMBER = '+447700900123';
/** The SIM card's own number, as the pretend phone sees texts come from it. */
export const SIM_CARD_NUMBER = '+447700900456';

/**
 * A SIM800L quad-band GSM module on its small red board: a SIM holder under
 * it, a helical antenna and 2.8 V UART pins. VCC takes 3.4–4.4 V straight
 * from a Li-ion cell or a buck converter, never 5 V, and must give 2 A bursts.
 */
export const sim800lGsm: ComponentDefinition = {
  id: 'sim800l-gsm',
  nameKey: 'component.sim800lGsm.name',
  descriptionKey: 'component.sim800lGsm.description',
  category: 'ic',
  group: 'microcontrollers',
  mount: 'bench',
  geometry: { kind: 'wiredCommsModule', params: { style: 'sim800l' } },
  pins: [
    pin('net', 'NET', 0, 0, 'pin.mcu.labelled', true),
    pin('vcc', 'VCC', 0, -1, 'pin.supply'),
    pin('rst', 'RST', 0, -2, 'pin.mcu.reset', true),
    pin('rxd', 'RXD', 0, -3),
    pin('txd', 'TXD', 0, -4),
    pin('gnd', 'GND', 0, -5, 'pin.ground'),
    pin('ring', 'RING', 8, 0, 'pin.mcu.labelled', true),
    pin('dtr', 'DTR', 8, -1, 'pin.mcu.labelled', true),
    pin('micp', 'MIC+', 8, -2, 'pin.mcu.labelled', true),
    pin('micn', 'MIC−', 8, -3, 'pin.mcu.labelled', true),
    pin('spkp', 'SPK+', 8, -4, 'pin.mcu.labelled', true),
    pin('spkn', 'SPK−', 8, -5, 'pin.mcu.labelled', true),
  ],
  settings: {},
  stimuli: { signal: { type: 'number', unit: '', default: 20, min: 0, max: 31, step: 1 } },
  electrical: [
    // About 20 mA between bursts, waiting for calls.
    resistor('draw', 'vcc', 'gnd', 200),
    // The module's own 2.8 V for its UART pins.
    ...regulator('vcc', 'gnd', '#v28', 2.8),
    resistor('pullupRst', '#v28', 'rst', 47_000),
    resistor('pullupDtr', '#v28', 'dtr', 47_000),
    resistor('pullupRing', '#v28', 'ring', 47_000),
    // The antenna pad, and the microphone and speaker pins (calls are pretend: no audio).
    resistor('antenna', 'net', 'gnd', 1e6),
    // Each audio pin is biased to ground inside the module, so an unwired one doesn't float.
    resistor('micBiasP', 'micp', 'gnd', 2_200),
    resistor('micBiasN', 'micn', 'gnd', 2_200),
    resistor('speakerP', 'spkp', 'gnd', 1e6),
    resistor('speakerN', 'spkn', 'gnd', 1e6),
    {
      id: 'modem',
      kind: 'digitalBlock',
      logic: 'sim800l',
      // TXD is read too, so the bus hub knows its Net; VBAT is read for brown-out.
      inputs: {
        rxd: { terminal: 'rxd' },
        txd: { terminal: 'txd' },
        rst: { terminal: 'rst' },
        vbat: { terminal: 'vcc' },
      },
      outputs: {
        txd: { terminal: 'txd' },
        ring: { terminal: 'ring', type: 'openDrain' },
        // The transmitter's 2 A bursts, from VCC to GND.
        burst: { terminal: 'vcc', type: 'current' },
      },
      power: { vcc: '#v28', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 100,
      params: { minVolts: SIM800L_MIN_VOLTS },
    },
  ],
  // 3.4–4.4 V (a full 4.2 V cell is fine; above 4.8 V it is damaged): 5 V damages it. Reversed, too.
  ratings: { maxVoltage: 4.8, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// PN532 NFC module
// ---------------------------------------------------------------------------

/** The PN532's interfaces, as its two DIP switches pick them. */
export const PN532_INTERFACES = ['I2C', 'SPI', 'UART'] as const;
/** The PN532's I2C address (0x48 as an 8-bit write address). */
export const PN532_ADDRESS = 0x24;
/** The PN532's UART (HSU) speed. */
export const PN532_BAUD = 115_200;

/**
 * A red PN532 NFC module with its printed antenna: I2C (or UART: TXD on SDA,
 * RXD on SCL) on the 4-pin header, SPI on the 8-pin one, picked with its DIP
 * switches. Its 3.3 V regulator and level shifting take 3.3 V or 5 V.
 */
export const pn532Nfc: ComponentDefinition = {
  id: 'pn532-nfc',
  nameKey: 'component.pn532Nfc.name',
  descriptionKey: 'component.pn532Nfc.description',
  category: 'sensor',
  group: 'sensors',
  mount: 'bench',
  geometry: { kind: 'wiredCommsModule', params: { style: 'pn532' } },
  pins: [
    pin('sck', 'SCK', 0, 0),
    pin('miso', 'MISO', 1, 0),
    pin('mosi', 'MOSI', 2, 0),
    pin('ss', 'SS', 3, 0, 'pin.chipSelect'),
    pin('vcc2', 'VCC', 4, 0, 'pin.supply', true),
    pin('gnd2', 'GND', 5, 0, 'pin.ground', true),
    pin('irq', 'IRQ', 6, 0, 'pin.interrupt', true),
    pin('rsto', 'RSTO', 7, 0, 'pin.mcu.reset', true),
    pin('gnd', 'GND', 14, -2, 'pin.ground'),
    pin('vcc', 'VCC', 14, -3, 'pin.supply'),
    pin('sda', 'SDA', 14, -4),
    pin('scl', 'SCL', 14, -5),
  ],
  settings: { interface: { type: 'enum', options: PN532_INTERFACES, default: 'I2C' } },
  stimuli: { tag: { type: 'choice', options: RFID_TAGS, default: 0 } },
  electrical: [
    // The two headers' supply and ground pins are joined on the board.
    resistor('vccLink', 'vcc', 'vcc2', 0.05),
    resistor('gndLink', 'gnd', 'gnd2', 0.05),
    ...regulator('vcc', 'gnd', '#v33', 3.3),
    // About 50 mA with the antenna's field on.
    resistor('draw', 'vcc', 'gnd', 100),
    // The I2C lines' 4.7 kΩ pull-ups (to the 3.3 V rail), and IRQ's.
    resistor('pullupSda', '#v33', 'sda', 4_700),
    resistor('pullupScl', '#v33', 'scl', 4_700),
    resistor('pullupIrq', '#v33', 'irq', 10_000),
    resistor('pullupRsto', '#v33', 'rsto', 10_000),
    {
      id: 'chip',
      kind: 'digitalBlock',
      logic: 'pn532',
      inputs: {
        sda: { terminal: 'sda' },
        scl: { terminal: 'scl' },
        sck: { terminal: 'sck' },
        mosi: { terminal: 'mosi' },
        miso: { terminal: 'miso' },
        cs: { terminal: 'ss' },
      },
      outputs: { irq: { terminal: 'irq', type: 'openDrain' } },
      power: { vcc: '#v33', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {
        interface: { lookup: 'interface', table: { I2C: 0, SPI: 1, UART: 2 } },
        address: PN532_ADDRESS,
      },
    },
  ],
  // 3.3–5 V in (absolute maximum about 6 V); 7 V here, as the other modules with regulators.
  ratings: { maxVoltage: 7, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// RDM6300 125 kHz RFID reader
// ---------------------------------------------------------------------------

/** The RDM6300's fixed UART speed. */
export const RDM6300_BAUD = 9600;

/**
 * Each 125 kHz tag's EM4100 ID: a version byte and four ID bytes, as the
 * RDM6300 sends them. Different tags from the RC522's: 125 kHz cards and fobs
 * are a different kind of tag.
 */
export const EM4100_IDS: Readonly<Record<'card' | 'fob' | 'unknown', readonly number[]>> = {
  card: [0x1f, 0x00, 0x7a, 0x3c, 0x51],
  fob: [0x1f, 0x00, 0xb4, 0x22, 0x9e],
  unknown: [0x05, 0x00, 0x12, 0x88, 0xe7],
};

/**
 * An RDM6300 125 kHz RFID reader with its flat antenna coil: when an EM4100
 * tag comes near it sends the tag's ID out of TX as 14 bytes at 9600 baud,
 * again and again while the tag stays. 5 V only.
 */
export const rdm6300Rfid: ComponentDefinition = {
  id: 'rdm6300-rfid',
  nameKey: 'component.rdm6300Rfid.name',
  descriptionKey: 'component.rdm6300Rfid.description',
  category: 'sensor',
  group: 'sensors',
  mount: 'bench',
  geometry: { kind: 'wiredCommsModule', params: { style: 'rdm6300' } },
  pins: [
    pin('tx', 'TX', 0, 0),
    pin('rx', 'RX', 1, 0, 'pin.mcu.labelled', true),
    pin('nc', 'NC', 2, 0, 'pin.notConnected', true),
    pin('gnd', 'GND', 3, 0, 'pin.ground'),
    pin('vcc', '+5V', 4, 0, 'pin.supply'),
    pin('led', 'LED', 0, -6, 'pin.mcu.labelled', true),
    pin('vcc2', '+5V', 1, -6, 'pin.supply', true),
    pin('gnd2', 'GND', 2, -6, 'pin.ground', true),
  ],
  settings: {},
  stimuli: { tag: { type: 'choice', options: RFID_TAGS, default: 0 } },
  electrical: [
    resistor('vccLink', 'vcc', 'vcc2', 0.05),
    resistor('gndLink', 'gnd', 'gnd2', 0.05),
    // About 50 mA to drive the antenna coil.
    resistor('draw', 'vcc', 'gnd', 100),
    resistor('nc', 'nc', 'gnd', 1e9),
    resistor('rxLoad', 'rx', 'gnd', 1e6),
    {
      id: 'reader',
      kind: 'digitalBlock',
      logic: 'rdm6300',
      inputs: { tx: { terminal: 'tx' } },
      // LED goes HIGH while a tag is near (an LED to GND through a resistor shows it).
      outputs: { tx: { terminal: 'tx' }, led: { terminal: 'led' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 100,
      params: { baud: RDM6300_BAUD },
    },
  ],
  // 5 V ±5 %; 7 V here, as the other 5 V modules. Reversed, damaged.
  ratings: { maxVoltage: 7, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// TEA5767 FM radio
// ---------------------------------------------------------------------------

/** The TEA5767's I2C address. */
export const TEA5767_ADDRESS = 0x60;

/**
 * The pretend FM stations (MHz), in the European band 87.5–108 MHz: each with
 * its signal strength (the chip's 4-bit level) and whether it is in stereo.
 * Tuned within 0.1 MHz of one, the radio hears it.
 */
export const PRETEND_STATIONS: readonly {
  readonly mhz: number;
  readonly level: number;
  readonly stereo: boolean;
}[] = [
  { mhz: 88.6, level: 11, stereo: true },
  { mhz: 93.2, level: 13, stereo: true },
  { mhz: 97.4, level: 8, stereo: false },
  { mhz: 101.1, level: 14, stereo: true },
  { mhz: 105.8, level: 10, stereo: true },
];

/**
 * A TEA5767 FM radio module on I2C: the radio chip in its can, a headphone
 * amplifier with a 3.5 mm jack, and an aerial socket. A Program tunes it by
 * frequency and reads back the signal level and stereo flag.
 */
export const tea5767Radio: ComponentDefinition = {
  id: 'tea5767-radio',
  nameKey: 'component.tea5767Radio.name',
  descriptionKey: 'component.tea5767Radio.description',
  category: 'ic',
  group: 'microcontrollers',
  geometry: { kind: 'wiredCommsModule', params: { style: 'tea5767' } },
  pins: [
    pin('vcc', '+5V', 0, 0, 'pin.supply'),
    pin('sda', 'SDA', 1, 0, 'pin.i2c.sda'),
    pin('scl', 'SCL', 2, 0, 'pin.i2c.scl'),
    pin('gnd', 'GND', 3, 0, 'pin.ground'),
  ],
  settings: {},
  electrical: [
    // About 13 mA for the radio and the headphone amplifier.
    resistor('draw', 'vcc', 'gnd', 380),
    resistor('pullupSda', 'vcc', 'sda', 10_000),
    resistor('pullupScl', 'vcc', 'scl', 10_000),
    {
      id: 'radio',
      kind: 'digitalBlock',
      logic: 'tea5767',
      inputs: { sda: { terminal: 'sda' }, scl: { terminal: 'scl' } },
      outputs: {},
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: TEA5767_ADDRESS },
    },
  ],
  // 2.5–5 V (absolute maximum 7 V); 7 V here. Reversed, damaged.
  ratings: { maxVoltage: 7, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

export const wiredCommsComponents: readonly ComponentDefinition[] = [
  max485Module,
  mcp2515Can,
  w5500Ethernet,
  sim800lGsm,
  pn532Nfc,
  rdm6300Rfid,
  tea5767Radio,
];
