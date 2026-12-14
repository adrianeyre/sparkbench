import type { BoardProfile, Component, ComponentDefinition, Param, PinRef } from '../../model';
import { DFPLAYER_BAUD, HC05_AT_BAUD, HC05_DATA_BAUD } from '../../model';
import { RADIO_LOSS_CODES, type RadioLoss } from '../../model';
import type { Sample } from '../../sim/transient';

/**
 * Radio and sound-module Diagnoses (#223, #245, #247, ADR-0063, ADR-0084):
 * why a radio message or a player command is lost. A missing supply
 * capacitor, wiring the Program doesn't use and a 5 V signal into a 3.3 V
 * input are found from the Circuit; why a message was lost comes from the
 * last Run's module reports (`radioLost`, see `sim/radio.ts`) and the Pins
 * and baud rates the Program used (`rf24Ce`, `rf24Csn`, `baudN`).
 */
export type RadioDiagnosisRule =
  /** No capacitor across the nRF24L01's 3.3 V supply: it resets when it sends. */
  | 'nrf24NoCapacitor'
  /** The Program's RF24 CE or CSN Pin isn't the one wired to the module. */
  | 'nrf24WrongPin'
  /** The last message found no listening module of the kind on the Bench. */
  | 'radioNoReceiver'
  /** The module that would have taken it has no power. */
  | 'radioUnpowered'
  /** A receiver listens, but on another channel. */
  | 'radioChannel'
  /** A receiver on the channel has no pipe open on the address it was sent to. */
  | 'radioAddress'
  /** The two ends use different data rates. */
  | 'radioDataRate'
  /** The two ends use different (fixed) payload sizes. */
  | 'radioPayloadSize'
  /** The other module isn't listening (it never called startListening). */
  | 'radioNotListening'
  /** The receiving board never reads, so its module's three-message store is full. */
  | 'radioRxFull'
  /** No other HC-05 has this one's pair name. */
  | 'bluetoothPairName'
  /** Both HC-05s with this pair name have the same role. */
  | 'bluetoothRole'
  /** An HC-05 is in AT command mode (EN HIGH at power-up), not sending data. */
  | 'bluetoothAtMode'
  /** The board's serial port runs at a different baud rate from the module's. */
  | 'moduleBaud'
  /** The board's TX is on the module's TX (and RX on RX): nothing arrives. */
  | 'moduleTxToTx'
  /** A 5 V board's TX straight into the HC-05's 3.3 V RXD, with no divider. */
  | 'hc05RxdVoltage'
  /** Gentle: no 1 kΩ resistor in the DFPlayer's RX line from a 5 V board. */
  | 'dfplayerNoResistor'
  /** The DFPlayer has no microSD card in it. */
  | 'dfplayerNoCard';

export interface RadioDiagnosis {
  readonly id: string;
  readonly rule: RadioDiagnosisRule;
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
  readonly data?: Readonly<Record<string, string>>;
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

type Board = Known & {
  readonly definition: ComponentDefinition & { readonly board: BoardProfile };
};

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

/** A capacitor this large or larger steadies the nRF24L01's supply (the usual fix is 10 µF). */
export const NRF24_MIN_CAPACITANCE = 1e-6;

/** Which rule each lost-message reason gives. */
const LOSS_RULES: Partial<Record<RadioLoss, RadioDiagnosisRule>> = {
  noReceiver: 'radioNoReceiver',
  unpowered: 'radioUnpowered',
  channel: 'radioChannel',
  address: 'radioAddress',
  dataRate: 'radioDataRate',
  payloadSize: 'radioPayloadSize',
  notListening: 'radioNotListening',
  rxFull: 'radioRxFull',
  pairName: 'bluetoothPairName',
  role: 'bluetoothRole',
  atMode: 'bluetoothAtMode',
};
const LOSS_BY_CODE = new Map(
  Object.entries(RADIO_LOSS_CODES).map(([loss, code]) => [code, loss as RadioLoss]),
);

/** A number Param's value: given, or the Setting's (its default when it isn't set). */
const paramValue = (p: Param, k: Known): number => {
  if (typeof p === 'number') return p;
  if (!('setting' in p)) return 0;
  const schema = k.definition.settings[p.setting];
  const fallback = schema?.type === 'number' ? schema.default : 0;
  return Number(k.component.settings[p.setting] ?? fallback);
};

export function radioDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
  sample: Sample | null,
): RadioDiagnosis[] {
  const out: RadioDiagnosis[] = [];
  const boards = known.filter((k): k is Board => k.definition.board?.kind === 'microcontroller');
  const radios = known.filter((k) => k.definition.id === 'nrf24l01');
  const serialModules = known.filter(
    (k) => k.definition.id === 'hc05' || k.definition.id === 'dfplayer-mini',
  );

  /** Capacitors by the Nets of their two leads, with their capacitance. */
  const capacitors = known.flatMap((k) =>
    k.definition.electrical.flatMap((p) =>
      p.kind === 'capacitor'
        ? [
            {
              nets: new Set(p.terminals.map((t) => netOf(k.component.id, t))),
              farads: paramValue(p.capacitance, k),
            },
          ]
        : [],
    ),
  );
  /** The board whose I/O Pin is on a Net, and that Pin. */
  const boardOn = (net: string | undefined) => {
    if (net === undefined) return undefined;
    for (const b of boards) {
      const io = b.definition.board.io.find((i) => netOf(b.component.id, i.pin) === net);
      if (io) return { board: b, io };
    }
    return undefined;
  };
  /** The board's serial port whose TX or RX is on a Net. */
  const uartOn = (net: string | undefined, end: 'tx' | 'rx') => {
    if (net === undefined) return undefined;
    for (const b of boards) {
      const index = b.definition.board.uarts.findIndex(
        (u) => netOf(b.component.id, u[end]) === net,
      );
      if (index >= 0) return { board: b, index, uart: b.definition.board.uarts[index]! };
    }
    return undefined;
  };
  /** Nets one resistor away from `net`. */
  const throughResistor = (net: string | undefined): Set<string> => {
    const nets = new Set<string>();
    if (net === undefined) return nets;
    for (const k of known) {
      if (k.definition.pins.length !== 2 || k.definition.category !== 'passive') continue;
      if (!k.definition.electrical.some((p) => p.kind === 'resistor')) continue;
      const [a, b] = k.definition.pins.map((p) => netOf(k.component.id, p.id));
      if (a === net && b !== undefined) nets.add(b);
      if (b === net && a !== undefined) nets.add(a);
    }
    return nets;
  };

  for (const r of radios) {
    const id = r.component.id;
    const vcc = netOf(id, 'vcc');
    const gnd = netOf(id, 'gnd');
    const fed = vcc !== undefined && boardOn(netOf(id, 'csn')) !== undefined;
    if (
      fed &&
      !capacitors.some(
        (c) => c.nets.has(vcc) && c.nets.has(gnd) && c.farads >= NRF24_MIN_CAPACITANCE,
      )
    )
      out.push({
        id: `nrf24NoCapacitor:${id}`,
        rule: 'nrf24NoCapacitor',
        components: [id],
        pins: [pin(id, 'vcc'), pin(id, 'gnd')],
        wires: [],
      });
  }

  // The Pins the Program gave RF24, against the module's CE and CSN.
  for (const board of boards) {
    const bid = board.component.id;
    const report = sample?.digital?.[bid];
    for (const [key, pinId, label] of [
      ['rf24Ce', 'ce', 'CE'],
      ['rf24Csn', 'csn', 'CSN'],
    ] as const) {
      const n = report?.[key];
      if (typeof n !== 'number') continue;
      const io = board.definition.board.io.find((i) => i.number === n);
      const programNet = io && netOf(bid, io.pin);
      const wired = radios.find((r) => boardOn(netOf(r.component.id, pinId))?.board === board);
      if (!wired) continue;
      const wiredNet = netOf(wired.component.id, pinId);
      if (programNet === wiredNet) continue;
      const at = boardOn(wiredNet)!.io;
      out.push({
        id: `nrf24WrongPin:${bid}:${pinId}`,
        rule: 'nrf24WrongPin',
        components: [wired.component.id, bid],
        pins: [pin(wired.component.id, pinId), ...(io ? [pin(bid, io.pin)] : [])],
        wires: [],
        data: { line: label, program: String(n), wired: String(at.number) },
      });
    }
  }

  // Why the last message was lost, as each module reported it.
  for (const k of [...radios, ...serialModules]) {
    const id = k.component.id;
    const report = sample?.digital?.[id];
    const code = report?.radioLost;
    if (typeof code !== 'number') continue;
    const loss = LOSS_BY_CODE.get(code);
    const rule = loss && LOSS_RULES[loss];
    if (!rule) continue;
    out.push({ id: `${rule}:${id}`, rule, components: [id], pins: [], wires: [] });
  }

  for (const k of serialModules) {
    const id = k.component.id;
    const hc05 = k.definition.id === 'hc05';
    const rx = hc05 ? 'rxd' : 'rx';
    const tx = hc05 ? 'txd' : 'tx';
    const rxNet = netOf(id, rx);
    const swapped = uartOn(rxNet, 'rx');
    if (swapped && uartOn(netOf(id, tx), 'tx')?.board === swapped.board)
      out.push({
        id: `moduleTxToTx:${id}`,
        rule: 'moduleTxToTx',
        components: [id, swapped.board.component.id],
        pins: [pin(id, rx), pin(id, tx)],
        wires: [],
      });
    const direct = uartOn(rxNet, 'tx');
    const viaResistor = [...throughResistor(rxNet)].map((n) => uartOn(n, 'tx')).find(Boolean);
    const link = direct ?? viaResistor;
    const fiveVolt = (link?.board.definition.board.logicVoltage ?? 0) > 4;
    if (hc05 && direct && fiveVolt)
      out.push({
        id: `hc05RxdVoltage:${id}`,
        rule: 'hc05RxdVoltage',
        components: [id, direct.board.component.id],
        pins: [pin(id, 'rxd')],
        wires: [],
      });
    if (!hc05 && direct && fiveVolt)
      out.push({
        id: `dfplayerNoResistor:${id}`,
        rule: 'dfplayerNoResistor',
        components: [id, direct.board.component.id],
        pins: [pin(id, 'rx')],
        wires: [],
      });
    if (!hc05 && link && k.component.settings.card === false)
      out.push({
        id: `dfplayerNoCard:${id}`,
        rule: 'dfplayerNoCard',
        components: [id],
        pins: [],
        wires: [],
      });
    // The board's baud rate on that port against the module's.
    if (link) {
      const baud = sample?.digital?.[link.board.component.id]?.[`baud${link.index}`];
      const at = hc05 && sample?.digital?.[id]?.atMode === true;
      const expected = hc05 ? (at ? HC05_AT_BAUD : HC05_DATA_BAUD) : DFPLAYER_BAUD;
      if (typeof baud === 'number' && baud > 0 && baud !== expected)
        out.push({
          id: `moduleBaud:${id}`,
          rule: 'moduleBaud',
          components: [id, link.board.component.id],
          pins: [pin(id, rx)],
          wires: [],
          data: { baud: String(baud), expected: String(expected) },
        });
    }
  }
  return out;
}
