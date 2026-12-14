import type { BoardProfile, Component, ComponentDefinition, PinRef } from '../../model';
import type { Sample } from '../../sim/transient';

/**
 * IR Diagnoses (#234, ADR-0063, ADR-0084): why an IR message is lost. A
 * covered receiver, a receiver with no common ground with its board and an
 * infrared LED wired backwards are found from the Circuit alone; the Pins a
 * Program receives and sends IR on come from the last Run's board reports
 * (`irReceivePin`, `irSendPin`, see `sim/ir-library.ts`).
 */
export type IrDiagnosisRule =
  /** An IR receiver's Covered Setting is on: it hears nothing. */
  | 'irCovered'
  /** A receiver's OUT goes to a board, but their grounds aren't joined. */
  | 'irNoCommonGround'
  /** The Program receives IR on a Pin no receiver's OUT is wired to, while one is wired to another. */
  | 'irWrongPin'
  /** The Program sends IR on a Pin with no infrared LED. */
  | 'irNoLed'
  /** The infrared LED on the sending Pin is the wrong way round. */
  | 'irLedReversed';

export interface IrDiagnosis {
  readonly id: string;
  readonly rule: IrDiagnosisRule;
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

export function irDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
  sample: Sample | null,
): IrDiagnosis[] {
  const out: IrDiagnosis[] = [];
  const boards = known.filter((k): k is Board => k.definition.board?.kind === 'microcontroller');
  const receivers = known.filter((k) => k.definition.id === 'ir-receiver');
  const leds = known.filter((k) => k.definition.id === 'infrared-led');
  const emitters = known.some((k) => k.definition.id === 'ir-remote') || leds.length > 0;
  const groundOf = (k: Known) => netOf(k.component.id, k.definition.referencePin ?? 'gnd');
  /** The board's I/O Pin on a Net, if any. */
  const ioOn = (board: Board, net: string | undefined) =>
    net === undefined
      ? undefined
      : board.definition.board.io.find((io) => netOf(board.component.id, io.pin) === net);
  const ioNumbered = (board: Board, n: number) =>
    board.definition.board.io.find((io) => io.number === n);

  for (const r of receivers) {
    const id = r.component.id;
    if (r.component.settings.covered === true && emitters)
      out.push({
        id: `irCovered:${id}`,
        rule: 'irCovered',
        components: [id],
        pins: [],
        wires: [],
      });
    const outNet = netOf(id, 'out');
    for (const board of boards) {
      if (ioOn(board, outNet) === undefined) continue;
      if (groundOf(r) === groundOf(board)) continue;
      out.push({
        id: `irNoCommonGround:${id}:${board.component.id}`,
        rule: 'irNoCommonGround',
        components: [id, board.component.id],
        pins: [pin(id, 'gnd'), pin(board.component.id, board.definition.referencePin ?? 'gnd')],
        wires: [],
      });
    }
  }

  /** Nets one two-legged part (a resistor) away from `net`, and `net` itself. */
  const near = (net: string | undefined): Set<string> => {
    const nets = new Set<string>();
    if (net === undefined) return nets;
    nets.add(net);
    for (const k of known) {
      if (k.definition.pins.length !== 2 || k.definition.category !== 'passive') continue;
      const [a, b] = k.definition.pins.map((p) => netOf(k.component.id, p.id));
      if (a === net && b !== undefined) nets.add(b);
      if (b === net && a !== undefined) nets.add(a);
    }
    return nets;
  };

  for (const board of boards) {
    const id = board.component.id;
    const report = sample?.digital?.[id];
    const receivePin = report?.irReceivePin;
    if (typeof receivePin === 'number') {
      const io = ioNumbered(board, receivePin);
      const listening = io && netOf(id, io.pin);
      const wired = receivers
        .map((r) => ({ r, io: ioOn(board, netOf(r.component.id, 'out')) }))
        .filter((w) => w.io !== undefined);
      if (wired.length > 0 && !wired.some((w) => netOf(w.r.component.id, 'out') === listening)) {
        const w = wired[0]!;
        out.push({
          id: `irWrongPin:${id}:${receivePin}`,
          rule: 'irWrongPin',
          components: [w.r.component.id, id],
          pins: [pin(w.r.component.id, 'out'), ...(io ? [pin(id, io.pin)] : [])],
          wires: [],
          data: { program: String(receivePin), wired: String(w.io!.number) },
        });
      }
    }
    const sendPin = report?.irSendPin;
    if (typeof sendPin === 'number') {
      const io = ioNumbered(board, sendPin);
      const nets = near(io && netOf(id, io.pin));
      const forwards = leds.filter((l) => nets.has(netOf(l.component.id, 'anode') ?? ''));
      const backwards = leds.filter((l) => nets.has(netOf(l.component.id, 'cathode') ?? ''));
      const pins = io ? [pin(id, io.pin)] : [];
      if (forwards.length === 0 && backwards.length > 0) {
        const led = backwards[0]!.component.id;
        out.push({
          id: `irLedReversed:${led}`,
          rule: 'irLedReversed',
          components: [led, id],
          pins: [...pins, pin(led, 'anode'), pin(led, 'cathode')],
          wires: [],
        });
      } else if (forwards.length === 0) {
        out.push({
          id: `irNoLed:${id}:${sendPin}`,
          rule: 'irNoLed',
          components: [id],
          pins,
          wires: [],
          data: { pin: String(sendPin) },
        });
      }
    }
  }
  return out;
}
