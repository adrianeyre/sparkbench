import {
  radioLossOf,
  RADIO_PARTNERS,
  isRadio,
  type BoardProfile,
  type Component,
  type ComponentDefinition,
  type PinRef,
  type RadioLoss,
} from '../../model';
import type { Sample } from '../../sim/transient';

/**
 * The #285 wireless modules' Diagnoses (ADR-0063, ADR-0084):
 *
 * - A message lost to another frequency (433 MHz modules, LoRa), another
 *   LoRa spreading factor, bandwidth or sync word: the sender reports why
 *   (`radioLost`, with the values that differed), as the nRF24L01 does.
 * - A 433 MHz receiver on less than 4.5 V, which hears nothing.
 * - A Program whose `RH_ASK` sends (or listens) on a Pin no transmitter's
 *   (receiver's) DATA is on, while one is wired to the board elsewhere.
 * - A receiving board that heard good packets at another speed than its own.
 * - A 433 MHz module whose DATA reaches a board, but whose GND doesn't.
 *
 * A miswired SPI bus to a LoRa module is the bus Diagnoses' (`bus-diagnose.ts`).
 */
export type WirelessDiagnosisRule =
  /** 433 MHz or LoRa: the receiver is on another frequency. */
  | 'radioFrequencyMismatch'
  /** LoRa: another spreading factor. */
  | 'loraSpreadingFactorMismatch'
  /** LoRa: another bandwidth. */
  | 'loraBandwidthMismatch'
  /** LoRa: another sync word. */
  | 'loraSyncWordMismatch'
  /** A 433 MHz receiver below 4.5 V. */
  | 'ask433LowSupply'
  /** RH_ASK sends or listens on a Pin that isn't the module's DATA. */
  | 'ask433DataPin'
  /** RH_ASK heard packets sent at another speed. */
  | 'ask433SpeedMismatch'
  /** A 433 MHz module's DATA reaches the board but its GND doesn't. */
  | 'ask433NoCommonGround';

export const WIRELESS_DIAGNOSIS_RULES: readonly WirelessDiagnosisRule[] = [
  'ask433NoCommonGround',
  'ask433LowSupply',
  'ask433DataPin',
  'radioFrequencyMismatch',
  'ask433SpeedMismatch',
  'loraSpreadingFactorMismatch',
  'loraBandwidthMismatch',
  'loraSyncWordMismatch',
];

export interface WirelessDiagnosis {
  readonly id: string;
  readonly rule: WirelessDiagnosisRule;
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

const LOSS_RULES: Readonly<Partial<Record<RadioLoss, WirelessDiagnosisRule>>> = {
  frequency: 'radioFrequencyMismatch',
  spreadingFactor: 'loraSpreadingFactorMismatch',
  bandwidth: 'loraBandwidthMismatch',
  syncWord: 'loraSyncWordMismatch',
};

const TX = 'ask433-transmitter';
const RX = 'ask433-receiver';

export function wirelessDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
  sample: Sample | null,
): WirelessDiagnosis[] {
  const out: WirelessDiagnosis[] = [];
  const radios = known.filter((k) => isRadio(k.definition));

  // Lost to another frequency, spreading factor, bandwidth or sync word.
  for (const r of radios) {
    const id = r.component.id;
    const report = sample?.digital?.[id];
    const code = report?.radioLost;
    if (typeof code !== 'number') continue;
    const loss = radioLossOf(code);
    const rule = loss && LOSS_RULES[loss];
    if (!rule) continue;
    const partners = new Set([r.definition.id, ...(RADIO_PARTNERS[r.definition.id] ?? [])]);
    const others = radios
      .filter((o) => partners.has(o.definition.id) && o.component.id !== id)
      .map((o) => o.component.id);
    const sent = report?.radioSent;
    const heard = report?.radioHeard;
    out.push({
      id: `${rule}:${id}`,
      rule,
      components: [id, ...others],
      pins: [],
      wires: [],
      ...(sent !== undefined &&
        heard !== undefined && { data: { sent: String(sent), heard: String(heard) } }),
    });
  }

  const transmitters = known.filter((k) => k.definition.id === TX);
  const receivers = known.filter((k) => k.definition.id === RX);

  for (const r of receivers) {
    const id = r.component.id;
    if (sample?.digital?.[id]?.lowSupply !== true) continue;
    out.push({
      id: `ask433LowSupply:${id}`,
      rule: 'ask433LowSupply',
      components: [id],
      pins: [pin(id, 'vcc'), pin(id, 'gnd')],
      wires: [],
    });
  }

  const boards = known.filter((k): k is Board => k.definition.board?.kind === 'microcontroller');
  const groundOf = (k: Known) => netOf(k.component.id, k.definition.referencePin ?? 'gnd');
  const ioOn = (board: Board, net: string | undefined) =>
    net === undefined
      ? undefined
      : board.definition.board.io.find((io) => netOf(board.component.id, io.pin) === net);
  const ioNumbered = (board: Board, n: number) =>
    board.definition.board.io.find((io) => io.number === n);

  for (const board of boards) {
    const id = board.component.id;
    // Modules whose DATA reaches this board, but whose ground doesn't.
    for (const m of [...transmitters, ...receivers]) {
      const io = ioOn(board, netOf(m.component.id, 'data'));
      if (io === undefined || groundOf(m) === groundOf(board)) continue;
      out.push({
        id: `ask433NoCommonGround:${m.component.id}:${id}`,
        rule: 'ask433NoCommonGround',
        components: [m.component.id, id],
        pins: [pin(m.component.id, 'gnd'), pin(id, io.pin)],
        wires: [],
      });
    }
    const report = sample?.digital?.[id];
    // The Program's RH_ASK Pins, against where the modules' DATA is wired.
    for (const [key, modules] of [
      ['askTxPin', transmitters],
      ['askRxPin', receivers],
    ] as const) {
      const n = report?.[key];
      if (typeof n !== 'number') continue;
      const wired = modules.filter((m) => ioOn(board, netOf(m.component.id, 'data')) !== undefined);
      if (wired.length === 0) continue;
      const io = ioNumbered(board, n);
      const net = io && netOf(id, io.pin);
      if (wired.some((m) => netOf(m.component.id, 'data') === net)) continue;
      const m = wired[0]!;
      const at = ioOn(board, netOf(m.component.id, 'data'))!;
      out.push({
        id: `ask433DataPin:${id}:${key}`,
        rule: 'ask433DataPin',
        components: [m.component.id, id],
        pins: [pin(m.component.id, 'data'), pin(id, at.pin)],
        wires: [],
        data: { pin: String(n), wired: String(at.number) },
      });
    }
    const other = report?.askOtherSpeed;
    const own = report?.askSpeed;
    if (typeof other === 'number' && typeof own === 'number')
      out.push({
        id: `ask433SpeedMismatch:${id}`,
        rule: 'ask433SpeedMismatch',
        components: [id, ...transmitters.map((t) => t.component.id)],
        pins: [],
        wires: [],
        data: { sent: String(other), heard: String(own) },
      });
  }
  return out;
}
