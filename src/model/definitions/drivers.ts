import {
  LED_EMISSION_COEFFICIENT,
  LED_SATURATION_CURRENT,
  LED_SERIES_RESISTANCE,
} from './components';
import { dipPins } from './logic-sensors';
import { CURRENT_LIMIT_VOLTS } from './motors';
import type {
  ComponentDefinition,
  LightDefinition,
  Param,
  PinDefinition,
  PrimitiveDefinition,
} from './types';

/**
 * Interface and motor driver chips (#278), each from the closed primitive set
 * (ADR-0005), their behaviour in digital blocks (ADR-0014, ADR-0095):
 *
 * - **MAX232**: two TTL-to-RS-232 drivers and two RS-232-to-TTL receivers,
 *   each inverting. Its charge pump makes about ±8.5 V from 5 V on V+ and V−.
 * - **CH340 and FT232 USB-serial modules**: plugged into the Bench's
 *   computer, they give a Serial monitor for whatever UART is wired to them
 *   (a `usbSerial` block), and 5 V and 3.3 V from USB. A jumper Setting picks
 *   the logic level.
 * - **DRV8833, L9110S and BTS7960**: H-bridges for DC motors (`motorBridge`
 *   blocks in their chip's mode). The BTS7960 has a separate 5 V logic
 *   supply, so motor power without it is the `noLogicSupply` Fault.
 * - **TMC2208**: a STEP/DIR stepper driver in the step-stick format, as the
 *   A4988 (ADR-0095), with its own microstep table; VIO is its logic supply.
 */

const pin = (
  id: string,
  name: string,
  nameKey: string,
  x: number,
  z = 0,
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z }, ...(optional && { optional }) });

const labelled = (id: string, name: string, x: number, z = 0, optional = false) =>
  pin(id, name, 'pin.mcu.labelled', x, z, optional);

const resistor = (id: string, a: string, b: string, resistance: Param): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

const source = (id: string, plus: string, minus: string, voltage: Param): PrimitiveDefinition => ({
  id,
  kind: 'voltageSource',
  terminals: [plus, minus],
  voltage,
});

/** A clamp (body) diode from `anode` to `cathode`. */
const clamp = (id: string, anode: string, cathode: string): PrimitiveDefinition => ({
  id,
  kind: 'diode',
  terminals: [anode, cathode],
  saturationCurrent: 1e-9,
  emissionCoefficient: 1.9,
  seriesResistance: 0.5,
});

/** A small indicator LED. */
const led = (
  id: string,
  anode: string,
  cathode: string,
  colour: keyof typeof LED_SATURATION_CURRENT = 'red',
): PrimitiveDefinition => ({
  id,
  kind: 'diode',
  terminals: [anode, cathode],
  saturationCurrent: LED_SATURATION_CURRENT[colour],
  emissionCoefficient: LED_EMISSION_COEFFICIENT,
  seriesResistance: LED_SERIES_RESISTANCE,
});

// ---------------------------------------------------------------------------
// MAX232 RS-232 transceiver
// ---------------------------------------------------------------------------

/** The MAX232's pins, 1–16, as on its datasheet. */
export const MAX232_LABELS = [
  'C1+',
  'V+',
  'C1−',
  'C2+',
  'C2−',
  'V−',
  'T2OUT',
  'R2IN',
  'R2OUT',
  'T2IN',
  'T1IN',
  'R1OUT',
  'R1IN',
  'T1OUT',
  'GND',
  'VCC',
];

/** The MAX232's numbers: its charge pump's rails and its thresholds (V), inputs (Ω). */
export const MAX232 = {
  /** V+ and V− with 5 V in and the four 1 µF capacitors fitted, lightly loaded. */
  pumpVolts: 8.5,
  /** TTL inputs switch at about 1.4 V; RS-232 inputs at about 1.3 V. */
  ttlThreshold: 1.4,
  receiverThreshold: 1.3,
  /** Below about 4 V on VCC the chip doesn't work. */
  minSupply: 4,
  /** Each receiver input's resistance to ground. */
  receiverInput: 5e3,
  /** A driver output's resistance (it gives about ±5 V into 3 kΩ). */
  driverOutput: 300,
} as const;

export const max232: ComponentDefinition = {
  id: 'max232',
  nameKey: 'component.max232.name',
  descriptionKey: 'component.max232.description',
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'dip', params: { pins: 16, label: 'MAX232' } },
  // The second driver and receiver may go unused.
  pins: dipPins(MAX232_LABELS, new Set([7, 8, 9, 10])),
  settings: {},
  electrical: [
    source('ttl', '#tt', '15', MAX232.ttlThreshold),
    source('receive', '#rt', '15', MAX232.receiverThreshold),
    source('present', '#lt', '15', MAX232.minSupply),
    // About 5 mA from VCC.
    resistor('draw', '16', '15', 1e3),
    // The charge pump's rails, measured on V+ and V−.
    source('pumpPlus', '#vp', '15', MAX232.pumpVolts),
    source('pumpMinus', '15', '#vn', MAX232.pumpVolts),
    resistor('railPlus', '#vp', '2', 200),
    resistor('railMinus', '#vn', '6', 200),
    // The pump capacitors' Pins: each leaks to ground so it is never left floating.
    ...['1', '3', '4', '5'].map((p) => resistor(`pumpLeak${p}`, p, '15', 1e6)),
    // TTL inputs have pull-ups; RS-232 inputs 5 kΩ to ground.
    resistor('pullT1', '11', '16', 400e3),
    resistor('pullT2', '10', '16', 400e3),
    resistor('loadR1', '13', '15', MAX232.receiverInput),
    resistor('loadR2', '8', '15', MAX232.receiverInput),
    {
      id: 'drivers',
      kind: 'digitalBlock',
      logic: 'rs232',
      inputs: {
        a1: { terminal: '11', against: '#tt' },
        a2: { terminal: '10', against: '#tt' },
        logic: { terminal: '16', against: '#lt' },
      },
      outputs: { y1: { terminal: '14' }, y2: { terminal: '7' } },
      power: { vcc: '#vp', gnd: '#vn' },
      propagationDelay: 1e-6,
      outputResistance: MAX232.driverOutput,
    },
    {
      id: 'receivers',
      kind: 'digitalBlock',
      logic: 'rs232',
      inputs: {
        a1: { terminal: '13', against: '#rt' },
        a2: { terminal: '8', against: '#rt' },
        logic: { terminal: '16', against: '#lt' },
      },
      outputs: { y1: { terminal: '12' }, y2: { terminal: '9' } },
      power: { vcc: '16', gnd: '15' },
      propagationDelay: 0.5e-6,
      outputResistance: 100,
    },
  ],
  ratings: {
    supplies: [{ pin: '16', reference: '15', max: 6, maxReverse: 0.3, nameKey: 'channel.supply' }],
  },
};

// ---------------------------------------------------------------------------
// CH340 and FT232 USB-serial modules
// ---------------------------------------------------------------------------

/** The baud rates the module's Serial monitor can use. */
export const USB_SERIAL_BAUDS = [
  '300',
  '1200',
  '2400',
  '4800',
  '9600',
  '19200',
  '38400',
  '57600',
  '115200',
];
/** The logic levels its jumper picks. */
export const USB_SERIAL_LEVELS = ['5V', '3.3V'];
/** The module's port name, as its block's serial link has it. */
export const USB_SERIAL_PORT_NAME = 'UART';
/** USB's 5 V reaches the module through a 500 mA resettable fuse. */
export const USB_SERIAL_FUSE = 0.5;

function usbSerialModule(chip: 'ch340' | 'ft232'): ComponentDefinition {
  const ch340 = chip === 'ch340';
  const key = ch340 ? 'ch340UsbSerial' : 'ft232UsbSerial';
  // CH340 boards: 5V, VCC, 3V3, TXD, RXD, GND. FT232 boards: the six-pin FTDI header.
  const pins: PinDefinition[] = ch340
    ? [
        labelled('5v', '5V', 0, 0, true),
        labelled('vcc', 'VCC', 1, 0, true),
        labelled('3v3', '3V3', 2, 0, true),
        labelled('txd', 'TXD', 3),
        labelled('rxd', 'RXD', 4),
        pin('gnd', 'GND', 'pin.ground', 5),
      ]
    : [
        pin('gnd', 'GND', 'pin.ground', 0),
        labelled('cts', 'CTS', 1, 0, true),
        labelled('vcc', 'VCC', 2, 0, true),
        labelled('txd', 'TXD', 3),
        labelled('rxd', 'RXD', 4),
        labelled('dtr', 'DTR', 5, 0, true),
      ];
  const five = ch340 ? '5v' : '#5v';
  const three = ch340 ? '3v3' : '#3v';
  const jumper = (level: string) => ({
    lookup: 'voltage',
    table: Object.fromEntries(USB_SERIAL_LEVELS.map((l) => [l, l === level ? 1 : 0])),
  });
  const electrical: PrimitiveDefinition[] = [
    // The computer's USB port: 5 V through the module's resettable fuse.
    source('usb', '#usb', 'gnd', 5),
    resistor('fuse', '#usb', five, 0.3),
    // The 3.3 V regulator (the chip's own on an FT232).
    source('regulator', '#reg', 'gnd', 3.3),
    resistor('regulatorOut', '#reg', three, 2),
    // The jumper joins VCC (the logic level) to 5 V or to 3.3 V.
    { id: 'jumper5v', kind: 'switch', terminals: [five, 'vcc'], closed: jumper('5V') },
    { id: 'jumper3v3', kind: 'switch', terminals: [three, 'vcc'], closed: jumper('3.3V') },
    // RXD idles high through the chip's pull-up, so a loose wire reads no bytes.
    resistor('pullRxd', 'rxd', 'vcc', 47e3),
    ...(ch340 ? [] : [resistor('pullCts', 'cts', 'vcc', 47e3)]),
    // The power LED, and the TX and RX LEDs the chip flashes with traffic.
    resistor('powerResistor', five, '#pwr', 1e3),
    led('powerLed', '#pwr', 'gnd', ch340 ? 'red' : 'red'),
    resistor('txResistor', 'vcc', '#txa', 1e3),
    led('txLed', '#txa', '#txl', 'green'),
    resistor('rxResistor', 'vcc', '#rxa', 1e3),
    led('rxLed', '#rxa', '#rxl', ch340 ? 'blue' : 'green'),
    {
      id: 'bridge',
      kind: 'digitalBlock',
      logic: 'usbSerial',
      inputs: { rxd: { terminal: 'rxd' } },
      outputs: {
        txd: { terminal: 'txd' },
        dtr: { terminal: ch340 ? '#dtr' : 'dtr' },
        txLed: { terminal: '#txl', type: 'openDrain' },
        rxLed: { terminal: '#rxl', type: 'openDrain' },
      },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: {
        baud: {
          lookup: 'baud',
          table: Object.fromEntries(USB_SERIAL_BAUDS.map((b) => [b, Number(b)])),
        },
      },
      serial: [{ port: USB_SERIAL_PORT_NAME, tx: 'txd', rx: 'rxd' }],
    },
  ];
  const lights: LightDefinition[] = [
    { primitive: 'powerLed', colour: 'red', fullCurrent: 0.003 },
    { primitive: 'txLed', colour: 'green', fullCurrent: 0.002 },
    { primitive: 'rxLed', colour: ch340 ? 'blue' : 'green', fullCurrent: 0.002 },
  ];
  return {
    id: ch340 ? 'ch340-usb-serial' : 'ft232-usb-serial',
    nameKey: `component.${key}.name`,
    descriptionKey: `component.${key}.description`,
    category: 'ic',
    group: 'microcontrollers',
    geometry: { kind: 'usbSerialModule', params: { chip: ch340 ? 'CH340G' : 'FT232RL' } },
    pins,
    settings: {
      voltage: { type: 'enum', options: USB_SERIAL_LEVELS, default: '5V' },
      baud: { type: 'enum', options: USB_SERIAL_BAUDS, default: '9600' },
    },
    electrical,
    referencePin: 'gnd',
    // Another supply wired onto the module's power Pins fights USB's 5 V: too
    // much current trips (here, damages) the fuse; a reversed one too.
    ratings: {
      maxCurrent: USB_SERIAL_FUSE,
      ratedChannels: [{ primitive: 'fuse', nameKey: 'channel.supply' }],
      whenDamaged: 'open',
      supplies: [
        { pin: 'vcc', reference: 'gnd', max: 5.5, maxReverse: 0.5, nameKey: 'channel.supply' },
      ],
    },
    lights,
  };
}

/**
 * True for a USB-serial module (#278) or adapter (#279): the Serial monitor
 * shows what it receives and sends from it.
 */
export function isUsbSerialModule(definition: ComponentDefinition | undefined): boolean {
  return (
    definition?.electrical.some(
      (p) =>
        p.kind === 'digitalBlock' && (p.logic === 'usbSerial' || p.logic === 'usbSerialAdapter'),
    ) ?? false
  );
}

/** A CH340G USB-serial module: 5V, VCC, 3V3, TXD, RXD, GND, with a 5 V / 3.3 V jumper. */
export const ch340UsbSerial = usbSerialModule('ch340');
/** An FT232RL USB-serial module on the six-pin FTDI header, with a 5 V / 3.3 V jumper. */
export const ft232UsbSerial = usbSerialModule('ft232');

// ---------------------------------------------------------------------------
// DC motor H-bridges: DRV8833, L9110S, BTS7960
// ---------------------------------------------------------------------------

/** The modes `motorBridge` reads its inputs in (as `BRIDGE_MODES` in the simulator). */
export const BRIDGE_MODE = { tb6612: 0, drv8833: 1, l9110: 2, bts7960: 3 } as const;

/** Each driver's output resistance a switch (Ω), most current a channel (A) and supply range (V). */
export const DRV8833 = { outputResistance: 0.18, maxCurrent: 1.5, maxSupply: 10.8 } as const;
export const L9110S = { outputResistance: 0.6, maxCurrent: 0.8, maxSupply: 12 } as const;
export const BTS7960 = { outputResistance: 0.008, maxCurrent: 43, maxSupply: 27 } as const;

/** One H-bridge channel: a `motorBridge` block, its output switches' resistance and clamps. */
function hBridge(
  id: string,
  mode: number,
  inputs: Readonly<Record<string, string>>,
  outputs: readonly [string, string],
  supply: string,
  logic: string,
  ground: string,
  outputResistance: number,
): PrimitiveDefinition[] {
  return [
    {
      id,
      kind: 'digitalBlock',
      logic: 'motorBridge',
      inputs: {
        ...Object.fromEntries(
          Object.entries(inputs).map(([name, terminal]) => [name, { terminal, against: '#ith' }]),
        ),
        logic: { terminal: logic, against: '#lt' },
      },
      outputs: { o1: { terminal: `#${id}1` }, o2: { terminal: `#${id}2` } },
      power: { vcc: supply, gnd: ground },
      propagationDelay: 1e-6,
      outputResistance,
      params: { mode },
    },
    ...outputs.flatMap((out, i): PrimitiveDefinition[] => [
      resistor(`${id}Out${i + 1}`, `#${id}${i + 1}`, out, outputResistance),
      // Off-state leaks keep a coasting motor tied to the Circuit.
      resistor(`${id}Leak${i + 1}`, out, ground, 100e3),
      clamp(`${id}ClampHigh${i + 1}`, out, supply),
      clamp(`${id}ClampLow${i + 1}`, ground, out),
    ]),
  ];
}

/** A DRV8833 breakout: IN1–IN4, EEP (nSLEEP), ULT (nFAULT); VCC (VM), GND and OUT1–OUT4. */
export const drv8833Driver: ComponentDefinition = {
  id: 'drv8833-driver',
  nameKey: 'component.drv8833Driver.name',
  descriptionKey: 'component.drv8833Driver.description',
  category: 'ic',
  group: 'actuators',
  geometry: { kind: 'drv8833Board' },
  pins: [
    labelled('in1', 'IN1', 0),
    labelled('in2', 'IN2', 1),
    labelled('in3', 'IN3', 2, 0, true),
    labelled('in4', 'IN4', 3, 0, true),
    labelled('eep', 'EEP', 4, 0, true),
    labelled('ult', 'ULT', 5, 0, true),
    labelled('vcc', 'VCC', 0, -5),
    pin('gnd', 'GND', 'pin.ground', 1, -5),
    labelled('out1', 'OUT1', 2, -5, true),
    labelled('out2', 'OUT2', 3, -5, true),
    labelled('out3', 'OUT3', 4, -5, true),
    labelled('out4', 'OUT4', 5, -5, true),
  ],
  settings: {},
  electrical: [
    // Inputs switch at about 1.3 V; below 2.7 V on VM the chip locks itself out.
    source('inputThreshold', '#ith', 'gnd', 1.3),
    source('undervoltage', '#lt', 'gnd', 2.7),
    // About 1.7 mA running; the inputs' pull-downs inside the chip.
    resistor('logicDraw', 'vcc', 'gnd', 3.3e3),
    ...['in1', 'in2', 'in3', 'in4'].map((id) => resistor(`pull_${id}`, id, 'gnd', 100e3)),
    // EEP (nSLEEP) pulled up on the board, so the chip is awake until it is pulled low.
    resistor('pullEep', 'eep', 'vcc', 10e3),
    // ULT (nFAULT) is open drain and never pulls low here: a leak keeps it defined.
    resistor('leakUlt', 'ult', 'gnd', 1e6),
    ...hBridge(
      'bridgeA',
      BRIDGE_MODE.drv8833,
      { in1: 'in1', in2: 'in2', stby: 'eep' },
      ['out1', 'out2'],
      'vcc',
      'vcc',
      'gnd',
      DRV8833.outputResistance,
    ),
    ...hBridge(
      'bridgeB',
      BRIDGE_MODE.drv8833,
      { in1: 'in3', in2: 'in4', stby: 'eep' },
      ['out3', 'out4'],
      'vcc',
      'vcc',
      'gnd',
      DRV8833.outputResistance,
    ),
  ],
  ratings: {
    maxCurrent: DRV8833.maxCurrent,
    ratedChannels: ['bridgeAOut1', 'bridgeAOut2', 'bridgeBOut1', 'bridgeBOut2'].map(
      (primitive) => ({ primitive, nameKey: 'channel.output' }),
    ),
    whenDamaged: 'open',
    supplies: [
      {
        pin: 'vcc',
        reference: 'gnd',
        max: DRV8833.maxSupply,
        maxReverse: 0.3,
        nameKey: 'channel.motorSupply',
      },
    ],
  },
};

/**
 * An L9110S module: a six-pin header (B-IA, B-IB, GND, VCC, A-IA, A-IB) and
 * two screw terminals for motors B and A, brought to the breadboard as a
 * four-way plug beside the header (the board itself lies on the Bench).
 */
export const l9110sDriver: ComponentDefinition = {
  id: 'l9110s-driver',
  nameKey: 'component.l9110sDriver.name',
  descriptionKey: 'component.l9110sDriver.description',
  category: 'ic',
  group: 'actuators',
  geometry: { kind: 'l9110sBoard' },
  pins: [
    labelled('bia', 'B-IA', 0, 0, true),
    labelled('bib', 'B-IB', 1, 0, true),
    pin('gnd', 'GND', 'pin.ground', 2),
    labelled('vcc', 'VCC', 3),
    labelled('aia', 'A-IA', 4),
    labelled('aib', 'A-IB', 5),
    labelled('ob1', 'B1', 7, 0, true),
    labelled('ob2', 'B2', 8, 0, true),
    labelled('oa1', 'A1', 9, 0, true),
    labelled('oa2', 'A2', 10, 0, true),
  ],
  settings: {},
  electrical: [
    source('inputThreshold', '#ith', 'gnd', 1.6),
    source('undervoltage', '#lt', 'gnd', 2.2),
    resistor('logicDraw', 'vcc', 'gnd', 10e3),
    // The inputs' pull-downs: an input with nothing on it reads low, so the motor stays still.
    ...['aia', 'aib', 'bia', 'bib'].map((id) => resistor(`pull_${id}`, id, 'gnd', 10e3)),
    // The power LED.
    resistor('powerResistor', 'vcc', '#pwr', 2.2e3),
    led('powerLed', '#pwr', 'gnd'),
    ...hBridge(
      'bridgeA',
      BRIDGE_MODE.l9110,
      { in1: 'aia', in2: 'aib' },
      ['oa1', 'oa2'],
      'vcc',
      'vcc',
      'gnd',
      L9110S.outputResistance,
    ),
    ...hBridge(
      'bridgeB',
      BRIDGE_MODE.l9110,
      { in1: 'bia', in2: 'bib' },
      ['ob1', 'ob2'],
      'vcc',
      'vcc',
      'gnd',
      L9110S.outputResistance,
    ),
  ],
  ratings: {
    maxCurrent: L9110S.maxCurrent,
    ratedChannels: ['bridgeAOut1', 'bridgeAOut2', 'bridgeBOut1', 'bridgeBOut2'].map(
      (primitive) => ({ primitive, nameKey: 'channel.output' }),
    ),
    whenDamaged: 'open',
    supplies: [
      {
        pin: 'vcc',
        reference: 'gnd',
        max: L9110S.maxSupply,
        maxReverse: 0.3,
        nameKey: 'channel.motorSupply',
      },
    ],
  },
  lights: [{ primitive: 'powerLed', colour: 'red', fullCurrent: 0.002 }],
};

/**
 * A BTS7960 43 A H-bridge module (IBT-2 style): the eight-pin logic header
 * (RPWM, LPWM, R_EN, L_EN, R_IS, L_IS, VCC, GND), then its screw terminals
 * for the motor (M+, M−) and the battery (B+, B−).
 */
export const bts7960Driver: ComponentDefinition = {
  id: 'bts7960-driver',
  nameKey: 'component.bts7960Driver.name',
  descriptionKey: 'component.bts7960Driver.description',
  category: 'ic',
  group: 'actuators',
  geometry: { kind: 'bts7960Board' },
  pins: [
    labelled('rpwm', 'RPWM', 0),
    labelled('lpwm', 'LPWM', 1),
    labelled('ren', 'R_EN', 2),
    labelled('len', 'L_EN', 3),
    labelled('ris', 'R_IS', 4, 0, true),
    labelled('lis', 'L_IS', 5, 0, true),
    labelled('vcc', 'VCC', 6),
    pin('gnd', 'GND', 'pin.ground', 7),
    labelled('mplus', 'M+', 9, 0, true),
    labelled('mminus', 'M−', 10, 0, true),
    labelled('bplus', 'B+', 11),
    labelled('bminus', 'B−', 12),
  ],
  // The logic ground and the battery's − are one on the board.
  internalShorts: [['gnd', 'bminus']],
  settings: {},
  electrical: [
    source('inputThreshold', '#ith', 'gnd', 1.4),
    source('logicThreshold', '#lt', 'gnd', 3),
    // The buffer chip and its LED: about 5 mA from VCC.
    resistor('logicDraw', 'vcc', 'gnd', 1e3),
    ...['rpwm', 'lpwm', 'ren', 'len'].map((id) => resistor(`pull_${id}`, id, 'gnd', 100e3)),
    // Each half-bridge's current-sense output has 1 kΩ to ground on the board.
    resistor('senseR', 'ris', 'gnd', 1e3),
    resistor('senseL', 'lis', 'gnd', 1e3),
    ...hBridge(
      'bridge',
      BRIDGE_MODE.bts7960,
      { in1: 'rpwm', in2: 'lpwm', en1: 'ren', en2: 'len' },
      ['mplus', 'mminus'],
      'bplus',
      'vcc',
      'gnd',
      BTS7960.outputResistance,
    ),
  ],
  ratings: {
    maxCurrent: BTS7960.maxCurrent,
    ratedChannels: ['bridgeOut1', 'bridgeOut2'].map((primitive) => ({
      primitive,
      nameKey: 'channel.output',
    })),
    whenDamaged: 'open',
    supplies: [
      {
        pin: 'bplus',
        reference: 'bminus',
        max: BTS7960.maxSupply,
        maxReverse: 0.5,
        nameKey: 'channel.motorSupply',
        needs: { pin: 'vcc', min: 3, above: 4 },
      },
      { pin: 'vcc', reference: 'gnd', max: 5.5, maxReverse: 0.5, nameKey: 'channel.logicSupply' },
    ],
  },
};

// ---------------------------------------------------------------------------
// TMC2208 silent stepper driver
// ---------------------------------------------------------------------------

/** What tells the step-stick drivers apart in their block (`params.chip`, as `STEP_DRIVER_CHIPS`). */
export const TMC2208_CHIP = 2;

/**
 * A TMC2208 step-stick: EN, MS1, MS2, PDN, CLK, STEP and DIR on one side
 * (one place empty), and VM, GND, B2, B1, A1, A2, VIO and GND on the other,
 * as on the A4988's carrier. STEP/DIR as the A4988 (ADR-0095), its own
 * microstep table (MS1 and MS2 low is 1/8), no SLEEP or RESET Pins, and its
 * logic supply on VIO. Its StealthChop chopper makes it silent; the chopper
 * isn't simulated (ADR-0095).
 */
export const tmc2208Driver: ComponentDefinition = {
  id: 'tmc2208-driver',
  nameKey: 'component.tmc2208Driver.name',
  descriptionKey: 'component.tmc2208Driver.description',
  category: 'ic',
  group: 'actuators',
  geometry: { kind: 'stepStick', params: { chip: 'TMC2208', style: 'tmc' } },
  pins: [
    labelled('en', 'EN', 0, 0, true),
    labelled('ms1', 'MS1', 1, 0, true),
    labelled('ms2', 'MS2', 2, 0, true),
    labelled('pdn', 'PDN', 3, 0, true),
    labelled('clk', 'CLK', 5, 0, true),
    labelled('step', 'STEP', 6),
    labelled('dir', 'DIR', 7),
    labelled('vm', 'VM', 0, -5),
    pin('gnd', 'GND', 'pin.ground', 1, -5),
    labelled('b2', 'B2', 2, -5, true),
    labelled('b1', 'B1', 3, -5, true),
    labelled('a1', 'A1', 4, -5, true),
    labelled('a2', 'A2', 5, -5, true),
    labelled('vio', 'VIO', 6, -5),
    pin('gnd2', 'GND', 'pin.ground', 7, -5, true),
  ],
  internalShorts: [['gnd', 'gnd2']],
  settings: {
    currentLimit: { type: 'number', unit: 'A', default: 1, min: 0.1, max: 2 },
  },
  electrical: [
    resistor('refHigh', 'vio', '#ref', 100e3),
    resistor('refLow', '#ref', 'gnd', 100e3),
    source('logicThreshold', '#lt', 'gnd', 2.5),
    resistor('logicDraw', 'vio', 'gnd', 2.2e3),
    // EN, MS1 and MS2 pulled low on the board: enabled, 1/8 steps.
    resistor('pullEn', 'en', 'gnd', 100e3),
    resistor('pull_ms1', 'ms1', 'gnd', 100e3),
    resistor('pull_ms2', 'ms2', 'gnd', 100e3),
    resistor('leakPdn', 'pdn', 'gnd', 1e6),
    resistor('leakClk', 'clk', 'gnd', 1e6),
    resistor('leakStep', 'step', 'gnd', 1e6),
    resistor('leakDir', 'dir', 'gnd', 1e6),
    {
      id: 'translator',
      kind: 'digitalBlock',
      logic: 'stepDriver',
      inputs: {
        step: { terminal: 'step', against: '#ref' },
        dir: { terminal: 'dir', against: '#ref' },
        en: { terminal: 'en', against: '#ref' },
        ms1: { terminal: 'ms1', against: '#ref' },
        ms2: { terminal: 'ms2', against: '#ref' },
        ms3: { terminal: 'gnd', against: '#ref' },
        // No RESET or SLEEP Pins: awake whenever VIO is up.
        rst: { terminal: 'vio', against: '#lt' },
        slp: { terminal: 'vio', against: '#lt' },
        logic: { terminal: 'vio', against: '#lt' },
      },
      outputs: {
        a1: { terminal: '#o1' },
        a2: { terminal: '#o2' },
        b1: { terminal: '#o3' },
        b2: { terminal: '#o4' },
      },
      power: { vcc: 'vm', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 0.2,
      params: { chip: TMC2208_CHIP },
    },
    ...['a1', 'a2', 'b1', 'b2'].flatMap((id, i): PrimitiveDefinition[] => [
      resistor(`limit${i + 1}`, `#o${i + 1}`, id, {
        quotient: [CURRENT_LIMIT_VOLTS / 2, { setting: 'currentLimit' }],
      }),
      resistor(`leak${i + 1}`, id, 'gnd', 100e3),
      clamp(`clampHigh${i + 1}`, id, 'vm'),
      clamp(`clampLow${i + 1}`, 'gnd', id),
    ]),
  ],
  ratings: {
    supplies: [
      {
        pin: 'vm',
        reference: 'gnd',
        max: 36,
        maxReverse: 0.5,
        nameKey: 'channel.motorSupply',
        needs: { pin: 'vio', min: 2.5, above: 4 },
      },
      { pin: 'vio', reference: 'gnd', max: 5.5, maxReverse: 0.5, nameKey: 'channel.logicSupply' },
    ],
  },
};

// ---------------------------------------------------------------------------

/** How each one is drawn on the schematic, and its designator prefix (as `MOTOR_SCHEMATIC`). */
export const DRIVER_SCHEMATIC: Readonly<
  Record<
    string,
    { readonly block: { readonly name: string; readonly dip: boolean }; readonly prefix: string }
  >
> = {
  max232: { block: { name: 'MAX232', dip: true }, prefix: 'U' },
  'ch340-usb-serial': { block: { name: 'CH340', dip: false }, prefix: 'U' },
  'ft232-usb-serial': { block: { name: 'FT232', dip: false }, prefix: 'U' },
  'drv8833-driver': { block: { name: 'DRV8833', dip: false }, prefix: 'U' },
  'l9110s-driver': { block: { name: 'L9110S', dip: false }, prefix: 'U' },
  'bts7960-driver': { block: { name: 'BTS7960', dip: false }, prefix: 'U' },
  'tmc2208-driver': { block: { name: 'TMC2208', dip: false }, prefix: 'U' },
};

/** The #278 interface and driver chips, in parts-drawer order. */
export const driverComponents: readonly ComponentDefinition[] = [
  max232,
  ch340UsbSerial,
  ft232UsbSerial,
  drv8833Driver,
  l9110sDriver,
  bts7960Driver,
  tmc2208Driver,
];
