import type {
  ComponentDefinition,
  DigitalBlockPrimitive,
  PinDefinition,
  PrimitiveDefinition,
} from './types';

/**
 * Radio and audio modules (#223, #245, #247, ADR-0084): the nRF24L01 2.4 GHz
 * radio on SPI, the HC-05 Bluetooth serial module and the DFPlayer Mini MP3
 * player on a UART. The two radios make a Radio link with another module on
 * the Bench whose Settings (or registers) match; the link lives in the Run
 * (`src/sim/radio.ts`). Each is its supply draw (which carries its voltage
 * Faults) around a digital block that talks on its bus.
 */

const pin = (
  id: string,
  name: string,
  x: number,
  z = 0,
  nameKey = 'pin.mcu.labelled',
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z }, ...(optional && { optional: true }) });

const resistor = (id: string, a: string, b: string, resistance: number): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

// ---------------------------------------------------------------------------
// nRF24L01 (#245)
// ---------------------------------------------------------------------------

/** The nRF24L01's absolute maximum supply (V): 5 V on VCC destroys it. */
export const NRF24_MAX_SUPPLY = 3.6;
/** The capacitor across VCC and GND the module needs to send reliably (F). */
export const NRF24_CAPACITOR = 10e-6;

/**
 * An nRF24L01 2.4 GHz radio module with its PCB antenna, on a 2×4 header:
 * GND, VCC, CE, CSN, SCK, MOSI, MISO, IRQ. 1.9–3.6 V supply (5 V-tolerant
 * logic). Not breadboard friendly, so it lies on the Bench wired with jumpers.
 */
export const nrf24l01: ComponentDefinition = {
  id: 'nrf24l01',
  ...names('nrf24l01'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'commsModule', params: { style: 'nrf24l01' } },
  mount: 'bench',
  headers: 'pins',
  pins: [
    pin('gnd', 'GND', 0, 0, 'pin.ground'),
    pin('vcc', 'VCC', 0, -1, 'pin.supply'),
    pin('ce', 'CE', 1, 0),
    pin('csn', 'CSN', 1, -1),
    pin('sck', 'SCK', 2, 0),
    pin('mosi', 'MOSI', 2, -1),
    pin('miso', 'MISO', 3, 0),
    pin('irq', 'IRQ', 3, -1, 'pin.interrupt', true),
  ],
  settings: {},
  electrical: [
    // About 12 mA while listening, through the chip's 3.3 V supply.
    resistor('draw', 'vcc', 'gnd', 270),
    // The IRQ line is open drain: the board pulls it up (INPUT_PULLUP) to read it.
    {
      id: 'radio',
      kind: 'digitalBlock',
      logic: 'nrf24',
      inputs: {
        ce: { terminal: 'ce' },
        csn: { terminal: 'csn' },
        sck: { terminal: 'sck' },
        mosi: { terminal: 'mosi' },
        // MISO's Net, for the SPI bus: its reply comes back by message (ADR-0082).
        miso: { terminal: 'miso' },
      },
      outputs: { irq: { terminal: 'irq', type: 'openDrain' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {},
    },
  ],
  // Above 3.6 V (a 5 V pin) or reversed, the chip is damaged.
  ratings: {
    supplies: [
      {
        pin: 'vcc',
        reference: 'gnd',
        max: NRF24_MAX_SUPPLY,
        maxReverse: 0.3,
        nameKey: 'channel.supply',
      },
    ],
  },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// HC-05 Bluetooth serial module (#247)
// ---------------------------------------------------------------------------

/** The names an HC-05 can be given in its Settings (`AT+NAME=` can set any during a Run). */
export const HC05_PAIR_NAMES = ['HC-05', 'ROBOT', 'DOORBELL', 'LAMP', 'WEATHER'] as const;
/** Slave waits to be connected to; master connects to the slave of its pair name. */
export const HC05_ROLES = ['slave', 'master'] as const;
/** The HC-05's baud rates: data mode (9600) and AT command mode (38400). */
export const HC05_DATA_BAUD = 9600;
export const HC05_AT_BAUD = 38400;

/** The HC-05's role Setting as the block's `role` param: 0 slave, 1 master. */
const role = { lookup: 'role', table: { slave: 0, master: 1 } };
const pairName = {
  lookup: 'pairName',
  table: Object.fromEntries(HC05_PAIR_NAMES.map((n, i) => [n, i])),
};

/**
 * An HC-05 Bluetooth serial module on its 6-pin breakout: STATE, RXD, TXD,
 * GND, VCC, EN. 3.6–6 V on VCC through its own 3.3 V regulator; 3.3 V logic.
 * Two modules with the same pair name, one master, make a Radio link; a
 * slave can instead be connected to the pretend phone. EN held HIGH at
 * power-up starts it in AT command mode (38400 baud).
 */
export const hc05: ComponentDefinition = {
  id: 'hc05',
  ...names('hc05'),
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'commsModule', params: { style: 'hc05' } },
  pins: [
    pin('state', 'STATE', 0, 0, 'pin.mcu.labelled', true),
    pin('rxd', 'RXD', 1),
    pin('txd', 'TXD', 2),
    pin('gnd', 'GND', 3, 0, 'pin.ground'),
    pin('vcc', 'VCC', 4, 0, 'pin.supply'),
    pin('en', 'EN', 5, 0, 'pin.mcu.enable', true),
  ],
  settings: {
    role: { type: 'enum', options: HC05_ROLES, default: 'slave' },
    pairName: { type: 'enum', options: HC05_PAIR_NAMES, default: 'HC-05' },
    phone: { type: 'boolean', default: false },
  },
  electrical: [
    // About 30 mA while pairing, 8 mA once connected: about 20 mA here.
    resistor('draw', 'vcc', 'gnd', 250),
    // EN is pulled down on the breakout: left open, the module starts in data mode.
    resistor('pulldownEn', 'en', 'gnd', 100_000),
    // The breakout's 3.3 V regulator, as `regulator()` in extras.ts.
    resistor('regBias', 'vcc', '#ref', 4_700),
    {
      id: 'regZener',
      kind: 'diode',
      terminals: ['gnd', '#ref'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
      breakdownVoltage: 3.3 + 0.62,
      breakdownCurrent: 1e-4,
    },
    {
      id: 'regPass',
      kind: 'bjt',
      terminals: ['vcc', '#ref', '#v3'],
      polarity: 'npn',
      saturationCurrent: 1e-13,
      forwardBeta: 400,
      reverseBeta: 1,
    },
    resistor('regBleed', '#v3', 'gnd', 100_000),
    {
      id: 'bluetooth',
      kind: 'digitalBlock',
      logic: 'hc05',
      inputs: { rxd: { terminal: 'rxd' }, en: { terminal: 'en' } },
      outputs: { txd: { terminal: 'txd' }, state: { terminal: 'state' } },
      power: { vcc: '#v3', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 100,
      params: { role, pairName, phone: { flag: 'phone' } },
      serial: [{ port: 'Serial', tx: 'txd', rx: 'rxd' }],
    } satisfies DigitalBlockPrimitive,
  ],
  // The regulator takes up to 6 V; reversed, the module is damaged.
  ratings: {
    supplies: [
      { pin: 'vcc', reference: 'gnd', max: 6, maxReverse: 0.3, nameKey: 'channel.supply' },
    ],
  },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// DFPlayer Mini MP3 player (#247)
// ---------------------------------------------------------------------------

/** The DFPlayer's UART speed. */
export const DFPLAYER_BAUD = 9600;

/**
 * A DFPlayer Mini MP3 player with a microSD card slot, as a 16-pin module that
 * straddles the breadboard: VCC, RX, TX, DAC_R, DAC_L, SPK_1, GND, SPK_2 on
 * one side and BUSY, USB−, USB+, ADKEY_2, ADKEY_1, IO_2, GND, IO_1 on the
 * other. 3.2–5 V. The card holds the sound library's tunes as tracks 1, 2 …
 * (ADR-0058); its built-in amplifier drives a speaker on SPK_1 and SPK_2, and
 * BUSY is LOW while a track plays.
 */
export const dfplayerMini: ComponentDefinition = {
  id: 'dfplayer-mini',
  ...names('dfplayerMini'),
  category: 'ic',
  group: 'audio',
  geometry: { kind: 'commsModule', params: { style: 'dfplayer' } },
  pins: [
    pin('vcc', 'VCC', 0, 0, 'pin.supply'),
    pin('rx', 'RX', 1),
    pin('tx', 'TX', 2),
    pin('dacR', 'DAC_R', 3, 0, 'pin.mcu.labelled', true),
    pin('dacL', 'DAC_L', 4, 0, 'pin.mcu.labelled', true),
    pin('spk1', 'SPK_1', 5),
    pin('gnd', 'GND', 6, 0, 'pin.ground'),
    pin('spk2', 'SPK_2', 7),
    pin('busy', 'BUSY', 7, -7, 'pin.mcu.labelled', true),
    pin('usbMinus', 'USB-', 6, -7, 'pin.mcu.labelled', true),
    pin('usbPlus', 'USB+', 5, -7, 'pin.mcu.labelled', true),
    pin('adkey2', 'ADKEY_2', 4, -7, 'pin.mcu.labelled', true),
    pin('adkey1', 'ADKEY_1', 3, -7, 'pin.mcu.labelled', true),
    pin('io2', 'IO_2', 2, -7, 'pin.mcu.labelled', true),
    pin('gnd2', 'GND', 1, -7, 'pin.ground', true),
    pin('io1', 'IO_1', 0, -7, 'pin.mcu.labelled', true),
  ],
  settings: {
    // A microSD card with the tracks on it is in the slot.
    card: { type: 'boolean', default: true },
  },
  internalShorts: [['gnd', 'gnd2']],
  electrical: [
    // About 20 mA idle, through the decoder chip.
    resistor('draw', 'vcc', 'gnd', 250),
    // IO_1 and IO_2 are pulled up: a button to GND plays the previous or next track.
    resistor('pullupIo1', 'vcc', 'io1', 10_000),
    resistor('pullupIo2', 'vcc', 'io2', 10_000),
    // The decoder's 3.3 V supply: its serial TX and BUSY are 3.3 V signals.
    resistor('regBias', 'vcc', '#ref', 4_700),
    {
      id: 'regZener',
      kind: 'diode',
      terminals: ['gnd', '#ref'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
      breakdownVoltage: 3.3 + 0.62,
      breakdownCurrent: 1e-4,
    },
    {
      id: 'regPass',
      kind: 'bjt',
      terminals: ['vcc', '#ref', '#v3'],
      polarity: 'npn',
      saturationCurrent: 1e-13,
      forwardBeta: 400,
      reverseBeta: 1,
    },
    resistor('regBleed', '#v3', 'gnd', 100_000),
    // TX and BUSY swing between GND and the 3.3 V supply, safe for a 3.3 V board.
    resistor('txPullup', '#v3', 'tx', 1_000),
    resistor('busyPullup', '#v3', 'busy', 10_000),
    {
      id: 'player',
      kind: 'digitalBlock',
      logic: 'dfplayer',
      inputs: { rx: { terminal: 'rx' }, io1: { terminal: 'io1' }, io2: { terminal: 'io2' } },
      outputs: {
        tx: { terminal: 'tx', type: 'openDrain' },
        busy: { terminal: 'busy', type: 'openDrain' },
        spk1: { terminal: 'spk1' },
        spk2: { terminal: 'spk2' },
        dacR: { terminal: 'dacR' },
        dacL: { terminal: 'dacL' },
      },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      // The 3 W amplifier's output stage.
      outputResistance: 4,
      params: { card: { flag: 'card' } },
      serial: [{ port: 'Serial', tx: 'tx', rx: 'rx' }],
    },
  ],
  // 5.5 V at most; reversed, the module is damaged.
  ratings: {
    supplies: [
      { pin: 'vcc', reference: 'gnd', max: 5.5, maxReverse: 0.3, nameKey: 'channel.supply' },
    ],
  },
  referencePin: 'gnd',
};

export const commsModules: readonly ComponentDefinition[] = [nrf24l01, hc05, dfplayerMini];

/** The modules on the Radio link (ADR-0084): with one in the Circuit, the Network monitor lists radio messages. */
export const RADIO_MODULE_IDS: readonly string[] = [
  nrf24l01.id,
  hc05.id,
  // #285 wireless modules (`wireless-modules.ts`)
  'ask433-transmitter',
  'ask433-receiver',
  'hc06-bluetooth',
  'hm10-ble',
  'lora-module',
  // #286: the SIM800L's texts and calls go over the air to the pretend phone.
  'sim800l-gsm',
];

/**
 * The modules the pretend phone's terminal talks to: Bluetooth serial modules
 * with their "pretend phone" Setting on, and the GSM modem (#285, #286).
 */
export const PHONE_MODULE_IDS: readonly string[] = [
  hc05.id,
  'hc06-bluetooth',
  'hm10-ble',
  'sim800l-gsm',
];

/** Whether a Component is a radio on a Radio link. */
export const isRadio = (definition: ComponentDefinition) =>
  RADIO_MODULE_IDS.includes(definition.id);
/** Whether the pretend phone terminal can talk to a Component. */
export const talksToPhone = (definition: ComponentDefinition) =>
  PHONE_MODULE_IDS.includes(definition.id);

// ---------------------------------------------------------------------------
// Radio link losses (ADR-0084): the Run reports them, the Diagnoses explain them
// ---------------------------------------------------------------------------

/** Why a radio message was lost. */
export type RadioLoss =
  /** No other module of the kind on the Bench. */
  | 'noReceiver'
  /** The only modules that would have taken it are unpowered. */
  | 'unpowered'
  /** A receiver is listening, but on another channel. */
  | 'channel'
  /** A receiver on the channel has no pipe open on the address. */
  | 'address'
  /** A receiver on the channel and address reads at another data rate. */
  | 'dataRate'
  /** A receiver expects a different (static) payload size: the packet fails its check. */
  | 'payloadSize'
  /** A matching module is in transmit mode, not listening. */
  | 'notListening'
  /** The receiver's three-payload FIFO is full: the board isn't reading. */
  | 'rxFull'
  /** No other HC-05 has this pair name. */
  | 'pairName'
  /** The other module with this pair name has the same role: one must be master. */
  | 'role'
  /** A module is in AT command mode (EN HIGH at power-up), not data mode. */
  | 'atMode'
  /** The slave is connected to the pretend phone, not to this master. */
  | 'pairedElsewhere'
  // #285: 433 MHz and LoRa radios.
  /** The receiver is tuned to another frequency. */
  | 'frequency'
  /** A LoRa receiver uses another spreading factor. */
  | 'spreadingFactor'
  /** A LoRa receiver uses another bandwidth. */
  | 'bandwidth'
  /** A LoRa receiver listens for another sync word. */
  | 'syncWord';

/** Numbers for the losses, as a module reports its last one (`radioLost`) with each sample. */
export const RADIO_LOSS_CODES: Readonly<Record<RadioLoss, number>> = {
  noReceiver: 1,
  unpowered: 2,
  channel: 3,
  address: 4,
  dataRate: 5,
  payloadSize: 6,
  notListening: 7,
  rxFull: 8,
  pairName: 9,
  role: 10,
  atMode: 11,
  pairedElsewhere: 12,
  frequency: 13,
  spreadingFactor: 14,
  bandwidth: 15,
  syncWord: 16,
};

export const radioLossOf = (code: number): RadioLoss | undefined =>
  (Object.keys(RADIO_LOSS_CODES) as RadioLoss[]).find((k) => RADIO_LOSS_CODES[k] === code);
