import type { ComponentDefinition, PinDefinition, PrimitiveDefinition } from './types';

/**
 * The cheap radio modules and LoRa (#285, ADR-0084), each as the common
 * module, all on the Run's Radio link (`src/sim/radio.ts`):
 *
 * - **433 MHz ASK transmitter** (the FS1000A look-alike): its DATA Pin keys
 *   the carrier on and off. A board's RadioHead `RH_ASK` library sends a
 *   packet as a train of bits on DATA; the module puts it on the air.
 * - **433 MHz receiver** (the XY-MK-5V look-alike): its DATA Pins follow the
 *   carrier it hears, and are noise when nothing is sending, as a real
 *   super-regenerative receiver's are. 5 V only.
 * - **HC-06**: the HC-05's four-pin, slave-only sibling: no EN and no STATE,
 *   and AT commands are taken whenever nothing is connected (no line ending).
 * - **HM-10**: a Bluetooth Low Energy (BLE) serial module. BLE doesn't talk
 *   to the HC-05 or HC-06 (Bluetooth Classic), only to the pretend phone or
 *   another HM-10. BRK held LOW drops the link.
 * - **LoRa module** (an SX1278 / RFM95-style breakout): a long-range radio on
 *   SPI, programmed register by register by the `LoRa` library. Its
 *   frequency, spreading factor, bandwidth and sync word are the Program's.
 *
 * The two 433 MHz modules match by their frequency Setting (433.92 or 315
 * MHz), the Bluetooth ones by pair name and role, LoRa by frequency, spreading
 * factor, bandwidth and sync word; range is ignored (ADR-0084).
 */

const pin = (
  id: string,
  name: string,
  x: number,
  nameKey = 'pin.mcu.labelled',
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z: 0 }, ...(optional && { optional }) });

const resistor = (id: string, a: string, b: string, resistance: number): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

/** A 3.3 V regulator on a carrier board, its output on `#v33` (as the HC-05's). */
function regulator3v3(vin: string, gnd: string): PrimitiveDefinition[] {
  return [
    resistor('regBias', vin, '#ref', 4_700),
    {
      id: 'regZener',
      kind: 'diode',
      terminals: [gnd, '#ref'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
      breakdownVoltage: 3.3 + 0.62,
      breakdownCurrent: 1e-4,
    },
    {
      id: 'regPass',
      kind: 'bjt',
      terminals: [vin, '#ref', '#v33'],
      polarity: 'npn',
      saturationCurrent: 1e-13,
      forwardBeta: 400,
      reverseBeta: 1,
    },
    resistor('regBleed', '#v33', gnd, 10_000),
  ];
}

// ---------------------------------------------------------------------------
// 433 MHz ASK transmitter and receiver
// ---------------------------------------------------------------------------

/** The two bands the modules are sold for, in MHz (a Setting: they must match). */
export const ASK_FREQUENCIES = ['433', '315'] as const;
/** RadioHead's RH_ASK bit rates a transmitter recognises (bit/s). */
export const ASK_SPEEDS = [500, 1000, 2000, 4000, 8000] as const;
/** Below this supply (V) the 5 V receiver hears nothing. */
export const ASK_RX_MIN_SUPPLY = 4.5;

const frequencySetting = { type: 'enum', options: ASK_FREQUENCIES, default: '433' } as const;
const frequencyParam = {
  lookup: 'frequency',
  table: Object.fromEntries(ASK_FREQUENCIES.map((f) => [f, Number(f)])),
};

/**
 * A 433 MHz ASK (OOK) transmitter: DATA HIGH turns the carrier on. DATA drives
 * the oscillator transistor's base, so 3.3 V and 5 V boards both key it at any
 * supply from 3 to 12 V. Three Pins, DATA, VCC and GND, as printed.
 */
export const ask433Transmitter: ComponentDefinition = {
  id: 'ask433-transmitter',
  nameKey: 'component.ask433Transmitter.name',
  descriptionKey: 'component.ask433Transmitter.description',
  category: 'ic',
  group: 'microcontrollers',
  geometry: { kind: 'wirelessModule', params: { style: 'askTx' } },
  pins: [
    pin('data', 'DATA', 0, 'pin.data'),
    pin('vcc', 'VCC', 1, 'pin.supply'),
    pin('gnd', 'GND', 2, 'pin.ground'),
  ],
  settings: { frequency: frequencySetting },
  electrical: [
    // About 10 mA while sending; a few µA idle is modelled as a light load.
    resistor('draw', 'vcc', 'gnd', 1_000),
    // The base resistor and the transistor's base-emitter junction: DATA reads HIGH above about 0.6 V.
    resistor('baseIn', 'data', '#base', 10_000),
    {
      id: 'vbe',
      kind: 'diode',
      terminals: ['#base', 'gnd'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
    },
    resistor('vrefTop', 'vcc', '#vref', 100_000),
    {
      id: 'vrefDiode',
      kind: 'diode',
      terminals: ['#vref', 'gnd'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
    },
    {
      id: 'carrier',
      kind: 'digitalBlock',
      logic: 'ask433Tx',
      inputs: { data: { terminal: 'data', against: '#vref' } },
      outputs: {},
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 100,
      params: { frequency: frequencyParam },
    },
  ],
  // 3–12 V; above 12 V, or reversed, it is damaged.
  ratings: { maxVoltage: 13, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

/**
 * A 433 MHz super-regenerative receiver: both DATA Pins (one track) carry what
 * it hears, as 5 V logic, and random noise while nothing is sending. Needs
 * 5 V: below 4.5 V it hears nothing. Four Pins: VCC, DATA, DATA, GND.
 */
export const ask433Receiver: ComponentDefinition = {
  id: 'ask433-receiver',
  nameKey: 'component.ask433Receiver.name',
  descriptionKey: 'component.ask433Receiver.description',
  category: 'ic',
  group: 'microcontrollers',
  geometry: { kind: 'wirelessModule', params: { style: 'askRx' } },
  pins: [
    pin('vcc', 'VCC', 0, 'pin.supply'),
    pin('data', 'DATA', 1, 'pin.data'),
    pin('data2', 'DATA', 2, 'pin.data', true),
    pin('gnd', 'GND', 3, 'pin.ground'),
  ],
  // The two DATA Pins are one track on the board.
  internalShorts: [['data', 'data2']],
  settings: { frequency: frequencySetting },
  electrical: [
    // About 4 mA.
    resistor('draw', 'vcc', 'gnd', 1_250),
    {
      id: 'receiver',
      kind: 'digitalBlock',
      logic: 'ask433Rx',
      inputs: {},
      outputs: { data: { terminal: 'data' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      // The LM358 comparator's output.
      outputResistance: 300,
      params: { frequency: frequencyParam },
    },
  ],
  // 5 V ± 0.5 V; well above (7 V), or reversed, it is damaged.
  ratings: { maxVoltage: 7, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// HC-06 and HM-10 serial Bluetooth modules
// ---------------------------------------------------------------------------

/** HC-06 pair names (as the HC-05's: the factory name first, stored lower case). */
export const HC06_PAIR_NAMES = ['hc-06', 'robot', 'doorbell', 'bench'] as const;
/** HM-10 names: its factory name HMSoft first. */
export const HM10_PAIR_NAMES = ['hmsoft', 'robot', 'doorbell', 'bench'] as const;
/** Both run at 9600 baud, for data and AT commands alike. */
export const SERIAL_BT_BAUD = 9600;

/**
 * An HC-06 Bluetooth serial module: the HC-05's slave-only sibling on a
 * four-pin carrier (VCC, GND, TXD, RXD). There is no EN Pin: while nothing is
 * connected it takes AT commands sent as one burst with no line ending
 * (`AT+NAMEROBOT`). 3.6–6 V on VCC; its RXD and TXD are 3.3 V.
 */
export const hc06Bluetooth: ComponentDefinition = {
  id: 'hc06-bluetooth',
  nameKey: 'component.hc06Bluetooth.name',
  descriptionKey: 'component.hc06Bluetooth.description',
  category: 'ic',
  group: 'microcontrollers',
  geometry: { kind: 'wirelessModule', params: { style: 'hc06' } },
  pins: [
    pin('vcc', 'VCC', 0, 'pin.supply'),
    pin('gnd', 'GND', 1, 'pin.ground'),
    pin('txd', 'TXD', 2),
    pin('rxd', 'RXD', 3),
  ],
  settings: {
    pairName: { type: 'enum', options: HC06_PAIR_NAMES, default: 'hc-06' },
    // Linked to the pretend phone's terminal instead of an HC-05 master.
    phone: { type: 'boolean', default: false },
  },
  electrical: [
    resistor('draw', 'vcc', 'gnd', 620),
    ...regulator3v3('vcc', 'gnd'),
    {
      id: 'module',
      kind: 'digitalBlock',
      logic: 'hc06',
      inputs: { rxd: { terminal: 'rxd' }, txd: { terminal: 'txd' } },
      outputs: { txd: { terminal: 'txd' } },
      power: { vcc: '#v33', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 100,
      // The board's serial port reaches the module's machinery (`ModuleUart`), as an HC-05's does.
      serial: [{ port: 'Serial', tx: 'txd', rx: 'rxd' }],
      params: {
        pairName: {
          lookup: 'pairName',
          table: Object.fromEntries(HC06_PAIR_NAMES.map((n, i) => [n, i])),
        },
        phone: { flag: 'phone' },
      },
    },
  ],
  ratings: { maxVoltage: 7, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

/**
 * An HM-10 Bluetooth Low Energy serial module on its carrier (STATE, VCC,
 * GND, TXD, RXD, BRK). Bytes on RXD go to whatever it is connected to: the
 * pretend phone (as a peripheral) or another HM-10 with the same name in the
 * central role. STATE is HIGH while connected; BRK pulled LOW drops the link.
 * While unconnected it takes AT commands with no line ending (`AT+NAME?`).
 * 3.6–6 V on VCC; 3.3 V logic.
 */
export const hm10Ble: ComponentDefinition = {
  id: 'hm10-ble',
  nameKey: 'component.hm10Ble.name',
  descriptionKey: 'component.hm10Ble.description',
  category: 'ic',
  group: 'microcontrollers',
  geometry: { kind: 'wirelessModule', params: { style: 'hm10' } },
  pins: [
    pin('state', 'STATE', 0, 'pin.mcu.labelled', true),
    pin('vcc', 'VCC', 1, 'pin.supply'),
    pin('gnd', 'GND', 2, 'pin.ground'),
    pin('txd', 'TXD', 3),
    pin('rxd', 'RXD', 4),
    pin('brk', 'BRK', 5, 'pin.mcu.labelled', true),
  ],
  settings: {
    pairName: { type: 'enum', options: HM10_PAIR_NAMES, default: 'hmsoft' },
    role: { type: 'enum', options: ['slave', 'master'], default: 'slave' },
    // A slave linked to the pretend phone's terminal instead of another HM-10.
    phone: { type: 'boolean', default: false },
  },
  electrical: [
    // BLE sips power: about 8 mA while connected.
    resistor('draw', 'vcc', 'gnd', 620),
    ...regulator3v3('vcc', 'gnd'),
    // BRK is pulled up on the carrier: left open, nothing breaks the link.
    resistor('pullupBrk', '#v33', 'brk', 100_000),
    {
      id: 'module',
      kind: 'digitalBlock',
      logic: 'hm10',
      inputs: { rxd: { terminal: 'rxd' }, txd: { terminal: 'txd' }, brk: { terminal: 'brk' } },
      outputs: { txd: { terminal: 'txd' }, state: { terminal: 'state' } },
      power: { vcc: '#v33', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 100,
      // The board's serial port reaches the module's machinery (`ModuleUart`), as an HC-05's does.
      serial: [{ port: 'Serial', tx: 'txd', rx: 'rxd' }],
      params: {
        pairName: {
          lookup: 'pairName',
          table: Object.fromEntries(HM10_PAIR_NAMES.map((n, i) => [n, i])),
        },
        role: { lookup: 'role', table: { slave: 0, master: 1 } },
        phone: { flag: 'phone' },
      },
    },
  ],
  ratings: { maxVoltage: 7, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// LoRa module (SX1278 / RFM95)
// ---------------------------------------------------------------------------

/**
 * An SX127x LoRa radio on a breakout with a spring antenna: SPI (NSS, SCK,
 * MOSI, MISO), RST, and DIO0, which goes HIGH when a packet has been sent or
 * has arrived. 3.3 V only: 5 V on VCC damages it. The same breakout is sold
 * with the 433 MHz SX1278 and the 868/915 MHz SX1276 (RFM95); the Program's
 * `LoRa.begin(433E6)` picks the frequency.
 */
export const loraModule: ComponentDefinition = {
  id: 'lora-module',
  nameKey: 'component.loraModule.name',
  descriptionKey: 'component.loraModule.description',
  category: 'ic',
  group: 'microcontrollers',
  geometry: { kind: 'wirelessModule', params: { style: 'lora' } },
  pins: [
    pin('gnd', 'GND', 0, 'pin.ground'),
    pin('vcc', '3.3V', 1, 'pin.supply'),
    pin('miso', 'MISO', 2),
    pin('mosi', 'MOSI', 3),
    pin('sck', 'SCK', 4),
    pin('nss', 'NSS', 5),
    pin('rst', 'RST', 6, 'pin.mcu.reset', true),
    pin('dio0', 'DIO0', 7, 'pin.interrupt', true),
  ],
  settings: {},
  electrical: [
    // About 11 mA listening (120 mA bursts while sending at full power).
    resistor('draw', 'vcc', 'gnd', 300),
    // RST has a pull-up inside the chip: left open, it runs.
    resistor('pullupRst', 'vcc', 'rst', 47_000),
    {
      id: 'radio',
      kind: 'digitalBlock',
      logic: 'lora',
      inputs: {
        nss: { terminal: 'nss' },
        sck: { terminal: 'sck' },
        mosi: { terminal: 'mosi' },
        miso: { terminal: 'miso' },
        rst: { terminal: 'rst' },
      },
      outputs: { dio0: { terminal: 'dio0' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {},
    },
  ],
  // 1.8–3.7 V: 5 V damages it (above 4.2 V, as the nRF24L01); reversed, too.
  ratings: { maxVoltage: 4.2, maxReverseVoltage: 0.3, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

/** The digital logics of these modules that are radios (added to `RADIO_LOGICS`). */
export const WIRELESS_RADIO_LOGICS = ['ask433Tx', 'ask433Rx', 'hc06', 'hm10', 'lora'] as const;
/** The ones the pretend phone talks to (added to `PHONE_LOGICS`). */
export const WIRELESS_PHONE_LOGICS = ['hc06', 'hm10'] as const;

/**
 * Catalogue entries that hear each other though they differ (a 433 MHz
 * transmitter's message is for the receivers): a lost message's Diagnosis
 * names these as the other end.
 */
export const RADIO_PARTNERS: Readonly<Record<string, readonly string[]>> = {
  'ask433-transmitter': ['ask433-receiver'],
  'ask433-receiver': ['ask433-transmitter'],
  'hc06-bluetooth': ['hc05'],
  hc05: ['hc06-bluetooth'],
};

export const wirelessModuleComponents: readonly ComponentDefinition[] = [
  ask433Transmitter,
  ask433Receiver,
  hc06Bluetooth,
  hm10Ble,
  loraModule,
];
