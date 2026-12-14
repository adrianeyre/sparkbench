import {
  checkConnections,
  deriveNetlist,
  pinKey,
  primitiveTerminals,
  type Circuit,
  type ComponentDefinition,
  type DefinitionRegistry,
  type PinRef,
} from '../../model';
import type { Fault } from '../../sim/faults';
import type { Sample } from '../../sim/transient';
import { analogDiagnoses } from './analog-diagnose';
import { boardDiagnoses, type BoardDiagnosisRule } from './board-diagnose';
import { busDiagnoses, type BusDiagnosisRule } from './bus-diagnose';
import { clockGpsRfidDiagnoses, type ClockGpsRfidDiagnosisRule } from './clock-gps-rfid-diagnose';
import { chipDiagnoses, type ChipDiagnosisRule } from './chip-diagnose';
import { fetDiagnoses } from './fet-diagnose';
import { inputDiagnoses, type InputDiagnosisRule } from './input-diagnose';
import { expanderDiagnoses, type ExpanderDiagnosisRule } from './expander-diagnose';
import { irDiagnoses, type IrDiagnosisRule } from './ir-diagnose';
import { sdCardDiagnoses, type SdCardDiagnosisRule } from './sd-card-diagnose';
import { motorDiagnoses, type MotorDiagnosisRule } from './motor-diagnose';
import { shiftMuxDiagnoses, type ShiftMuxDiagnosisRule } from './shift-mux-diagnose';
import { radioDiagnoses, type RadioDiagnosisRule } from './radio-diagnose';
import { temperatureDiagnoses, type TemperatureDiagnosisRule } from './temperature-diagnose';
import { fieldBusDiagnoses, type FieldBusDiagnosisRule } from './field-bus-diagnose';
// #279 microcontroller boards
import { usbSerialDiagnoses, type UsbSerialDiagnosisRule } from './usb-serial-diagnose';
import { shieldDiagnoses, type ShieldDiagnosisRule } from './shield-diagnose';
// #281 body, temperature and air sensors
import { bodyAirDiagnoses, type BodyAirDiagnosisRule } from './body-air-diagnose';
// #285 wireless modules
import {
  WIRELESS_DIAGNOSIS_RULES,
  wirelessDiagnoses,
  type WirelessDiagnosisRule,
} from './wireless-diagnose';
// #283 liquid, weather, sound and other sensors
import { moreSensorDiagnoses, type MoreSensorDiagnosisRule } from './more-sensors-diagnose';
// #286 wired and network comms modules
import { wiredCommsDiagnoses, type WiredCommsDiagnosisRule } from './wired-comms-diagnose';
import { logicChipDiagnoses, type LogicChipDiagnosisRule } from './logic-chip-diagnose';

/**
 * "Why isn't it working?" (#86, PRD §6.4): rule-based diagnostics over the
 * Circuit and the last Run. Each rule names its likely cause and the
 * Components, Pins and Wires to highlight; the UI turns the rule into a
 * plain-English explanation and fix (no wording here). Not AI: the same
 * Circuit always gives the same diagnoses.
 */
export type DiagnosisRule =
  /** A polarised Component (LED, diode, electrolytic capacitor) is the wrong way round. */
  | 'reversedPolarity'
  /** An LED straight across a supply, with nothing to limit its current. */
  | 'ledWithoutResistor'
  /** Two Pins of one Component in the same breadboard strip: it is shorted out. */
  | 'sameStrip'
  /** A toggle switch is off, so the path through it is open. */
  | 'openSwitch'
  /** A Pin that isn't joined to any other Component. */
  | 'unconnectedPin'
  /** Nothing marks 0 V. */
  | 'missingGround'
  /**
   * A Robot chassis powered from a bench supply or mains adapter (#206): a
   * robot has to carry its own battery.
   */
  | 'robotNeedsBattery'
  /**
   * A switch or fuse is in the neutral instead of the live (#196): it works,
   * but the lamp or appliance stays live when switched off.
   */
  | 'switchedNeutral'
  /** A load's live and neutral are swapped, e.g. in a plug (#195). */
  | 'swappedLiveNeutral'
  /**
   * An analog sensor wired straight to a board with no analog inputs (the
   * Pi-style board, #227); see `analog-diagnose.ts`.
   */
  | 'noAnalogInputs'
  /** Serial and I2C wiring and settings (#171, #172); see `bus-diagnose.ts`. */
  | BusDiagnosisRule
  /** IR messages lost (#234); see `ir-diagnose.ts`. */
  | IrDiagnosisRule
  /** Stepper, servo-driver and motor-driver wiring (#243); see `motor-diagnose.ts`. */
  | MotorDiagnosisRule
  | ShieldDiagnosisRule
  /** PMS5003, MH-Z19 and MAX31865 wiring (#281); see `body-air-diagnose.ts`. */
  | BodyAirDiagnosisRule
  /** Keypad and rotary-encoder wiring (#242); see `input-diagnose.ts`. */
  | InputDiagnosisRule
  /** Shift register, multiplexer and level shifter wiring (#245); see `shift-mux-diagnose.ts`. */
  | ShiftMuxDiagnosisRule
  /** An I/O expander held in reset (#245); see `expander-diagnose.ts`. */
  | ExpanderDiagnosisRule
  /** The microSD card module's supply and MISO (#248); see `sd-card-diagnose.ts`. */
  | SdCardDiagnosisRule
  /** The GPS's serial line and a DS1307 on its cell (#241); see `clock-gps-rfid-diagnose.ts`. */
  | ClockGpsRfidDiagnosisRule
  /** Radio messages and player commands lost (#223, #245, #247); see `radio-diagnose.ts`. */
  | RadioDiagnosisRule
  /** DS18B20 1-Wire and MAX6675 wiring (#238); see `temperature-diagnose.ts`. */
  | TemperatureDiagnosisRule
  /** RS-485, CAN and I2S (#270); see `field-bus-diagnose.ts`. */
  | FieldBusDiagnosisRule
  /** A board with no USB and no USB-serial adapter (#279); see `usb-serial-diagnose.ts`. */
  | UsbSerialDiagnosisRule
  /** #285: 433 MHz, LoRa and their libraries; see `wireless-diagnose.ts`. */
  | WirelessDiagnosisRule
  /** #283: the fingerprint reader and the OV7670 camera; see `more-sensors-diagnose.ts`. */
  | MoreSensorDiagnosisRule
  /** #279: a bare board that can't run or wake; see `board-diagnose.ts`. */
  | BoardDiagnosisRule
  /** #286: a SIM800L's supply, a PN532's switches, a W5500's cable; see `wired-comms-diagnose.ts`. */
  | WiredCommsDiagnosisRule
  /** A logic chip with no power or a floating input (#275); see `logic-chip-diagnose.ts`. */
  | LogicChipDiagnosisRule
  /** Microcontroller chips and crystal oscillators (#269, #274); see `chip-diagnose.ts`. */
  | ChipDiagnosisRule
  /** A MOSFET's gate with nothing to hold it (#271); see `fet-diagnose.ts`. */
  | 'gateFloating';

/** Ordered by how likely each is to be the reason nothing works. */
export const DIAGNOSIS_RULES: readonly DiagnosisRule[] = [
  'robotNeedsBattery',
  // #279
  'chipEnableFloating',
  'deepSleepNoWake',
  'swappedLiveNeutral',
  'switchedNeutral',
  'ledWithoutResistor',
  'sameStrip',
  'reversedPolarity',
  'openSwitch',
  'missingGround',
  'uartTxToTx',
  'uartNoCommonGround',
  'uartVoltage',
  'uartBaudMismatch',
  'gpsTxToTx',
  'gpsNoCommonGround',
  'gpsBaudMismatch',
  'rtcOnBattery',
  // #279 microcontroller boards
  'noUsbNeedsAdapter',
  'i2cSwapped',
  'i2cNoCommonGround',
  'i2cNoPullups',
  'i2cDuplicateAddress',
  'i2cWrongAddress',
  'expanderInReset',
  'spiMosiMisoSwapped',
  'spiNoSck',
  'spiNoCommonGround',
  'spiCsNotDriven',
  'spiModeMismatch',
  'sdLowSupply',
  'sdNoMiso',
  // #284 displays and meters
  'spiClockDataSwapped',
  'st7920SerialModeOff',
  // #277: a 23LC1024's HOLD pin.
  'spiHoldNotHigh',
  'ledNoCommonGround',
  'ledDataLevel',
  'ledDataMarginal',
  'ledNoSeriesResistor',
  'ledNoCapacitor',
  'twoWireSwapped',
  'twoWireNoCommonGround',
  // #270 RS-485, CAN and I2S buses
  'rs485Swapped',
  'rs485DriverOff',
  'rs485Collision',
  'canSwapped',
  'canNoTermination',
  'canBitrateMismatch',
  'canNoAck',
  'i2sClocksSwapped',
  'i2sDirection',
  'i2sChannel',
  // #287 audio modules
  'i2sNoCommonGround',
  'rs485NoTermination',
  'irNoCommonGround',
  'irLedReversed',
  'irNoLed',
  'irWrongPin',
  'irCovered',
  'moduleTxToTx',
  'radioUnpowered',
  'nrf24WrongPin',
  'hc05RxdVoltage',
  'bluetoothAtMode',
  'moduleBaud',
  'radioChannel',
  'radioAddress',
  'radioDataRate',
  'radioPayloadSize',
  'radioNotListening',
  'bluetoothPairName',
  'bluetoothRole',
  'radioNoReceiver',
  'radioRxFull',
  'dfplayerNoCard',
  'nrf24NoCapacitor',
  'dfplayerNoResistor',
  // #283 liquid, weather, sound and other sensors
  'fingerprintNoReply',
  'ov7670NotFound',
  'ov7670Pins',
  'nrf24NoCapacitor',
  // #285 wireless modules
  ...WIRELESS_DIAGNOSIS_RULES,
  'hx711Swapped',
  'hx711NoCommonGround',
  'hx711NotFound',
  'loadCellMiswired',
  'oneWireNoCommonGround',
  'oneWireNoPullup',
  'oneWireNotFound',
  'max6675NoCommonGround',
  'max6675NotFound',
  // #281 body, temperature and air sensors
  'uartSensorTxToTx',
  'uartSensorNoCommonGround',
  'uartSensorNoAnswer',
  'max31865NotFound',
  // #286 wired and network comms modules
  'simBrownOut',
  'pn532InterfaceMismatch',
  'ethernetNoCable',
  'motorNoCommonGround',
  'servoDriverNoPower',
  // #280 Shields
  'motorDriverNoSupply',
  'stepperCoilSplit',
  'keypadLineUnwired',
  'encoderNoCommonGround',
  'encoderNotOnPins',
  'switchCommonUnwired',
  'emergencyStopBypassed',
  'stepperPhaseOrder',
  'levelShifterSidesSwapped',
  'chipNoCommonGround',
  'chipSwitchedOff',
  'shiftRegisterHeldClear',
  'shiftChainWrongPin',
  'noAnalogInputs',
  'inductiveNoFlyback',
  'logicChipUnpowered',
  'logicInputFloating',
  'chipUnpowered',
  'chipNoCrystal',
  'chipNoLoadCaps',
  'chipCrystalOutOfRange',
  'chipNoAvcc',
  'chipResetFloating',
  'pierceNoFeedback',
  'pierceNoLoadCaps',
  'gateFloating',
  'unconnectedPin',
];

export interface Diagnosis {
  /** Stable for the same cause in the same Circuit. */
  readonly id: string;
  readonly rule: DiagnosisRule;
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
  /** Extra words for the message (an address, two baud rates); `components[1]` is the other part. */
  readonly data?: Readonly<Record<string, string>>;
}

/** The last Run, if there was one: its latest sample and its Faults. */
export interface LastRun {
  readonly sample: Sample | null;
  readonly faults: readonly Fault[];
}

/** Pin pairs where current should go in the first and out of the second. */
const POLARISED: readonly (readonly [string, string])[] = [
  ['anode', 'cathode'],
  ['positive', 'negative'],
];
/** A Zener diode is meant to be used reverse-biased. */
const REVERSE_BY_DESIGN = new Set(['zener-diode']);
/** Reverse bias (V) that counts as the wrong way round during a Run. */
const REVERSE_VOLTS = 0.5;

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

/**
 * A supply that stays on the bench: a bench power supply or a mains (wall or
 * USB) adapter. Batteries and battery packs are what a robot can carry.
 */
export function isTetheredSupply(definition: ComponentDefinition): boolean {
  return definition.category === 'source' && definition.geometry.kind === 'dcSupply';
}

export function diagnose(
  circuit: Circuit,
  definitions: DefinitionRegistry,
  lastRun: LastRun | null = null,
): Diagnosis[] {
  const netlist = deriveNetlist(circuit, definitions);
  const netOf = (componentId: string, pinId: string) =>
    netlist.pinNet.get(pinKey(componentId, pinId));
  const out: Diagnosis[] = [];
  const known = circuit.components.flatMap((component) => {
    const definition = definitions.component(component.definitionId);
    return definition ? [{ component, definition }] : [];
  });

  // Supply terminals: each voltage source's + and − Nets.
  const plusNets = new Set<string>();
  const minusNets = new Set<string>();
  const sourceIds = new Set<string>();
  for (const { component, definition } of known) {
    for (const primitive of definition.electrical) {
      if (primitive.kind !== 'voltageSource') continue;
      const [plus, minus] = primitiveTerminals(primitive);
      if (!plus || !minus || plus.startsWith('#') || minus.startsWith('#')) continue;
      sourceIds.add(component.id);
      const p = netOf(component.id, plus);
      const n = netOf(component.id, minus);
      if (p) plusNets.add(p);
      if (n) minusNets.add(n);
    }
  }
  const wiresOn = (nets: ReadonlySet<string>) =>
    circuit.wires
      .filter((w) =>
        [w.from, w.to].some((end) => {
          const key =
            end.type === 'pin'
              ? pinKey(end.componentId, end.pinId)
              : end.type === 'hole'
                ? `hole:${end.boardId}:${end.holeId}`
                : `pad:${end.boardId}:${end.padId}`;
          return nets.has(netlist.netOf.get(key) ?? '');
        }),
      )
      .map((w) => w.id);

  // An LED straight across a supply: its anode on + and its cathode on −, nothing in between.
  const burnt = new Set(
    (lastRun?.faults ?? [])
      .filter((f) => f.led && (f.severity === 'damage' || f.kind === 'overCurrent'))
      .flatMap((f) => f.components),
  );
  for (const { component, definition } of known) {
    if (!definition.pins.some((p) => p.id === 'anode') || definition.id !== 'led') continue;
    const anode = netOf(component.id, 'anode');
    const cathode = netOf(component.id, 'cathode');
    const across = anode !== undefined && plusNets.has(anode) && minusNets.has(cathode ?? '');
    if (!across && !burnt.has(component.id)) continue;
    out.push({
      id: `ledWithoutResistor:${component.id}`,
      rule: 'ledWithoutResistor',
      components: [component.id],
      pins: [pin(component.id, 'anode'), pin(component.id, 'cathode')],
      wires: across ? wiresOn(new Set([anode, cathode!])) : [],
    });
  }

  // Two Pins in one strip: the Board joins them, so the Component is bypassed.
  for (const { component, definition } of known) {
    if (component.placement.type !== 'board' || sourceIds.has(component.id)) continue;
    const board = circuit.boards.find(
      (b) => component.placement.type === 'board' && b.id === component.placement.boardId,
    );
    const boardDef = board && definitions.board(board.kind);
    if (!boardDef) continue;
    const stripOf = new Map<string, number>();
    boardDef.connectionGroups.forEach((group, i) => {
      for (const id of group) stripOf.set(id, i);
    });
    const byStrip = new Map<number, string[]>();
    for (const p of definition.pins) {
      const seat = component.placement.pins[p.id];
      const strip = seat && stripOf.get(seat.type === 'hole' ? seat.holeId : seat.padId);
      if (strip === undefined) continue;
      byStrip.set(strip, [...(byStrip.get(strip) ?? []), p.id]);
    }
    const shared = [...byStrip.values()].find((pins) => pins.length > 1);
    if (!shared) continue;
    out.push({
      id: `sameStrip:${component.id}`,
      rule: 'sameStrip',
      components: [component.id],
      pins: shared.map((p) => pin(component.id, p)),
      wires: [],
    });
  }

  // The wrong way round: reverse-biased during the last Run, or wired backwards to the supply.
  const volts = (net: string | undefined) =>
    net === undefined ? undefined : lastRun?.sample?.nodeVoltages[net];
  for (const { component, definition } of known) {
    if (sourceIds.has(component.id) || REVERSE_BY_DESIGN.has(definition.id)) continue;
    const ids = definition.pins.map((p) => p.id);
    const pair = POLARISED.find(([a, b]) => ids.includes(a) && ids.includes(b));
    if (!pair || ids.length !== 2) continue;
    const [a, b] = pair;
    const into = netOf(component.id, a);
    const outOf = netOf(component.id, b);
    if (into === undefined || outOf === undefined || into === outOf) continue;
    const va = volts(into);
    const vb = volts(outOf);
    const reverseBiased = va !== undefined && vb !== undefined && vb - va > REVERSE_VOLTS;
    const backwards = minusNets.has(into) || plusNets.has(outOf);
    if (!reverseBiased && !backwards) continue;
    out.push({
      id: `reversedPolarity:${component.id}`,
      rule: 'reversedPolarity',
      components: [component.id],
      pins: [pin(component.id, a), pin(component.id, b)],
      wires: [],
    });
  }

  // A toggle switch left off, with something on both sides of it.
  for (const { component, definition } of known) {
    if (definition.id !== 'toggle-switch' || component.settings.on === true) continue;
    const joined = definition.pins.every((p) => {
      const net = netlist.nets.find((n) => n.id === netOf(component.id, p.id));
      return net?.pins.some((x) => x.componentId !== component.id) ?? false;
    });
    if (!joined) continue;
    out.push({
      id: `openSwitch:${component.id}`,
      rule: 'openSwitch',
      components: [component.id],
      pins: definition.pins.map((p) => pin(component.id, p.id)),
      wires: [],
    });
  }

  // A robot on a lead: a Robot chassis in a Circuit powered from something that stays on the bench.
  const robots = known.filter(({ definition }) => definition.robot !== undefined);
  if (robots.length > 0) {
    for (const { component, definition } of known) {
      if (!isTetheredSupply(definition)) continue;
      const plus = netOf(component.id, 'positive');
      const net = netlist.nets.find((n) => n.id === plus);
      if (!net?.pins.some((p) => p.componentId !== component.id)) continue;
      const robot = robots[0]!.component;
      out.push({
        id: `robotNeedsBattery:${component.id}`,
        rule: 'robotNeedsBattery',
        components: [robot.id, component.id],
        pins: [pin(component.id, 'positive'), pin(component.id, 'negative')],
        wires: wiresOn(new Set([plus!])),
      });
    }
  }

  out.push(...busDiagnoses(known, netOf, lastRun?.sample ?? null));
  out.push(...irDiagnoses(known, netOf, lastRun?.sample ?? null));
  out.push(...radioDiagnoses(known, netOf, lastRun?.sample ?? null));
  out.push(...motorDiagnoses(known, netOf));
  out.push(...expanderDiagnoses(known, netOf, lastRun?.sample ?? null));
  out.push(...inputDiagnoses(known, netOf));
  out.push(...shiftMuxDiagnoses(known, netOf, lastRun?.sample ?? null));
  out.push(...sdCardDiagnoses(known, netOf, lastRun?.sample ?? null));
  out.push(...clockGpsRfidDiagnoses(known, netOf, lastRun?.sample ?? null));
  out.push(...temperatureDiagnoses(known, netOf, lastRun?.sample ?? null));
  out.push(...fieldBusDiagnoses(known, lastRun?.sample ?? null));
  // #279 microcontroller boards
  out.push(...usbSerialDiagnoses(known, netOf));
  // #285
  out.push(...wirelessDiagnoses(known, netOf, lastRun?.sample ?? null));
  // #283
  out.push(...moreSensorDiagnoses(known, lastRun?.sample ?? null));
  // #286
  out.push(...wiredCommsDiagnoses(known, netOf, lastRun?.sample ?? null));
  out.push(...motorDiagnoses(known, netOf));
  // #280 Shields
  out.push(...shieldDiagnoses(known, netOf));
  // #281 body, temperature and air sensors
  out.push(...bodyAirDiagnoses(known, netOf, lastRun?.sample ?? null));
  out.push(...inputDiagnoses(known, netOf));
  // #279
  out.push(...boardDiagnoses(known, netOf));
  out.push(...mainsDiagnoses(known, netOf, wiresOn));
  out.push(...analogDiagnoses(known, netOf, wiresOn));
  out.push(...logicChipDiagnoses(known, netlist, netOf, lastRun?.sample ?? null));
  out.push(...chipDiagnoses(circuit, definitions, netlist, known, lastRun?.sample ?? null));
  out.push(...fetDiagnoses(known, netOf, wiresOn));

  // From the pre-power check: no 0 V reference, and loose Pins.
  for (const fault of checkConnections(circuit, definitions, netlist)) {
    if (fault.kind !== 'missingGround' && fault.kind !== 'unconnectedPin') continue;
    // A Component already explained above (in one strip, say) needn't be listed twice.
    if (
      fault.kind === 'unconnectedPin' &&
      out.some(
        (d) =>
          (d.rule === 'sameStrip' || d.rule === 'logicChipUnpowered') &&
          d.components.includes(fault.components[0]!),
      )
    )
      continue;
    out.push({
      id: fault.id,
      rule: fault.kind,
      components: fault.components,
      pins: fault.pins,
      wires: fault.wires,
    });
  }

  const rank = (d: Diagnosis) => DIAGNOSIS_RULES.indexOf(d.rule);
  return out.sort((x, y) => rank(x) - rank(y));
}

type Known = { component: Circuit['components'][number]; definition: ComponentDefinition }[];

/**
 * Household wiring (#195, #196): which Nets are on the live side and which on
 * the neutral side of each Mains supply, following conductors straight
 * through Components (a fuse, a switch, a plug's pins to its terminals, an
 * RCD's poles) but never through a load. Then:
 *
 * - a single-pole switch or fuse with a Pin on the neutral side (and none on
 *   the live side) is in the neutral;
 * - a load whose live Pin is on the neutral side and whose neutral Pin is on
 *   the live side has them swapped.
 */
function mainsDiagnoses(
  known: Known,
  netOf: (componentId: string, pinId: string) => string | undefined,
  wiresOn: (nets: ReadonlySet<string>) => string[],
): Diagnosis[] {
  const supplies = known.filter(({ definition }) => definition.mains?.supply);
  if (supplies.length === 0) return [];
  const spread = (start: Iterable<string>): Set<string> => {
    const reached = new Set(start);
    for (let grew = true; grew;) {
      grew = false;
      for (const { component, definition } of known) {
        for (const [a, b] of definition.mains?.through ?? []) {
          const na = netOf(component.id, a);
          const nb = netOf(component.id, b);
          if (na === undefined || nb === undefined) continue;
          if (reached.has(na) && !reached.has(nb)) reached.add(nb);
          else if (reached.has(nb) && !reached.has(na)) reached.add(na);
          else continue;
          grew = true;
        }
      }
    }
    return reached;
  };
  const supplyNets = (role: 'live' | 'neutral') =>
    supplies.flatMap(({ component, definition }) => {
      const net = netOf(component.id, definition.mains!.supply![role]);
      return net === undefined ? [] : [net];
    });
  const live = spread(supplyNets('live'));
  const neutral = spread(supplyNets('neutral'));
  const out: Diagnosis[] = [];
  for (const { component, definition } of known) {
    const role = definition.mains;
    if (!role || role.supply) continue;
    const nets = definition.pins.flatMap((p) => {
      const net = netOf(component.id, p.id);
      return net === undefined ? [] : [{ pin: p.id, net }];
    });
    if (role.singlePole) {
      const onNeutral = nets.filter((n) => neutral.has(n.net) && !live.has(n.net));
      if (onNeutral.length > 0 && !nets.some((n) => live.has(n.net)))
        out.push({
          id: `switchedNeutral:${component.id}`,
          rule: 'switchedNeutral',
          components: [component.id],
          pins: onNeutral.map((n) => pin(component.id, n.pin)),
          wires: wiresOn(new Set(onNeutral.map((n) => n.net))),
        });
    }
    if (role.load) {
      const l = netOf(component.id, role.load.live);
      const n = netOf(component.id, role.load.neutral);
      if (l === undefined || n === undefined) continue;
      if (neutral.has(l) && !live.has(l) && live.has(n) && !neutral.has(n))
        out.push({
          id: `swappedLiveNeutral:${component.id}`,
          rule: 'swappedLiveNeutral',
          components: [component.id],
          pins: [pin(component.id, role.load.live), pin(component.id, role.load.neutral)],
          wires: wiresOn(new Set([l, n])),
        });
    }
  }
  return out;
}
