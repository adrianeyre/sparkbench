import type { BoardProfile, Component, ComponentDefinition, PinRef } from '../../model';
import type { Sample } from '../../sim/transient';

/**
 * Shift register, multiplexer and level shifter Diagnoses (#245, ADR-0063):
 * wiring that makes the board's edges or levels go nowhere.
 *
 * - `chipSwitchedOff`: the enable Pin tied the wrong way, so nothing comes
 *   out: a 74HC595's OĒ on VCC, a CD4051's INH or a 74HC4067's EN on VCC, or
 *   a TXS0108's OE on GND.
 * - `shiftRegisterHeldClear`: a 74HC595's SRCLR̄ on GND clears it all the time.
 * - `shiftChainWrongPin`: a chain fed from the wrong Pin: a 74HC595's SER from
 *   the last chip's QH (the latched output, a whole latch behind) rather than
 *   QH', or a 74HC165's SER from Q̄H (every bit inverted) rather than QH.
 * - `chipNoCommonGround`: a control line on a board's Pin but the chip's
 *   ground not joined to the board's, so the board's levels mean nothing to it.
 * - `levelShifterSidesSwapped`: in the last Run a TXS0108's VA (the low side)
 *   was above VB.
 */
export type ShiftMuxDiagnosisRule =
  | 'chipSwitchedOff'
  | 'shiftRegisterHeldClear'
  | 'shiftChainWrongPin'
  | 'chipNoCommonGround'
  | 'levelShifterSidesSwapped';

export interface ShiftMuxDiagnosis {
  readonly id: string;
  readonly rule: ShiftMuxDiagnosisRule;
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

/** Each chip's supply and ground, its control Pins and its enable Pin (and the rail that turns it off). */
interface Chip {
  readonly vcc: string;
  readonly gnd: string;
  readonly controls: readonly string[];
  readonly enable: { readonly pin: string; readonly off: 'vcc' | 'gnd'; readonly on: string };
}

const CHIPS: Readonly<Record<string, Chip>> = {
  'shift-register-74hc595': {
    vcc: '16',
    gnd: '8',
    controls: ['14', '11', '12'],
    enable: { pin: '13', off: 'vcc', on: 'GND' },
  },
  'shift-register-74hc165': {
    vcc: '16',
    gnd: '8',
    controls: ['1', '2', '9'],
    enable: { pin: '15', off: 'vcc', on: 'GND' },
  },
  'mux-cd4051': {
    vcc: '16',
    gnd: '8',
    controls: ['11', '10', '9', '3'],
    enable: { pin: '6', off: 'vcc', on: 'VSS' },
  },
  'mux-74hc4067': {
    vcc: 'vcc',
    gnd: 'gnd',
    controls: ['s0', 's1', 's2', 's3', 'sig'],
    enable: { pin: 'en', off: 'vcc', on: 'GND' },
  },
  'level-shifter-txs0108': {
    vcc: 'va',
    gnd: 'gnd',
    controls: ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8'],
    enable: { pin: 'oe', off: 'gnd', on: 'VA' },
  },
};

/** Where a chain's SER should come from on the chip before it, and the Pin often used by mistake. */
const CHAINS: Readonly<Record<string, { readonly wrong: string; readonly right: string }>> = {
  'shift-register-74hc595': { wrong: '7', right: "QH'" },
  'shift-register-74hc165': { wrong: '7', right: 'QH' },
};
const SER = '10';
const SER_595 = '14';

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

export function shiftMuxDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
  sample: Sample | null,
): ShiftMuxDiagnosis[] {
  const out: ShiftMuxDiagnosis[] = [];
  const boards = known.filter((k): k is Board => k.definition.board?.kind === 'microcontroller');
  const chips = known.filter((k) => CHIPS[k.definition.id] !== undefined);
  const pinName = (k: Known, id: string) => k.definition.pins.find((p) => p.id === id)?.name ?? id;

  for (const chip of chips) {
    const spec = CHIPS[chip.definition.id]!;
    const id = chip.component.id;
    const net = (p: string) => netOf(id, p);

    // The enable Pin on the rail that turns the chip off.
    const enable = net(spec.enable.pin);
    const offRail = net(spec.enable.off === 'vcc' ? spec.vcc : spec.gnd);
    if (enable !== undefined && enable === offRail)
      out.push({
        id: `chipSwitchedOff:${id}`,
        rule: 'chipSwitchedOff',
        components: [id],
        pins: [pin(id, spec.enable.pin)],
        wires: [],
        data: { to: spec.enable.on },
      });

    if (chip.definition.id === 'shift-register-74hc595') {
      const clear = net('10');
      if (clear !== undefined && clear === net(spec.gnd))
        out.push({
          id: `shiftRegisterHeldClear:${id}`,
          rule: 'shiftRegisterHeldClear',
          components: [id],
          pins: [pin(id, '10')],
          wires: [],
        });
    }

    // A chain fed from the wrong Pin of another chip of the same kind.
    const chain = CHAINS[chip.definition.id];
    if (chain) {
      const ser = net(chip.definition.id === 'shift-register-74hc595' ? SER_595 : SER);
      for (const other of chips) {
        if (other === chip || other.definition.id !== chip.definition.id) continue;
        if (ser === undefined || ser !== netOf(other.component.id, chain.wrong)) continue;
        out.push({
          id: `shiftChainWrongPin:${id}:${other.component.id}`,
          rule: 'shiftChainWrongPin',
          components: [id, other.component.id],
          pins: [
            pin(id, chip.definition.id === 'shift-register-74hc595' ? SER_595 : SER),
            pin(other.component.id, chain.wrong),
          ],
          wires: [],
          data: { from: pinName(other, chain.wrong), right: chain.right },
        });
      }
    }

    // Control lines on a board, but no common ground.
    for (const board of boards) {
      const onBoard = spec.controls.some((c) => {
        const n = net(c);
        return (
          n !== undefined &&
          board.definition.board.io.some((io) => netOf(board.component.id, io.pin) === n)
        );
      });
      if (!onBoard) continue;
      const boardGround = netOf(board.component.id, board.definition.referencePin ?? 'gnd');
      if (net(spec.gnd) === boardGround) continue;
      out.push({
        id: `chipNoCommonGround:${id}:${board.component.id}`,
        rule: 'chipNoCommonGround',
        components: [id, board.component.id],
        pins: [pin(id, spec.gnd), pin(board.component.id, board.definition.referencePin ?? 'gnd')],
        wires: [],
      });
    }

    // The level shifter's low side above its high side in the last Run.
    if (chip.definition.id === 'level-shifter-txs0108' && sample) {
      const v = (p: string) => {
        const n = net(p);
        return n === undefined ? undefined : sample.nodeVoltages[n];
      };
      const ground = v('gnd') ?? 0;
      const va = v('va');
      const vb = v('vb');
      if (
        va !== undefined &&
        vb !== undefined &&
        va - ground > vb - ground + 0.2 &&
        va - ground > 1
      )
        out.push({
          id: `levelShifterSidesSwapped:${id}`,
          rule: 'levelShifterSidesSwapped',
          components: [id],
          pins: [pin(id, 'va'), pin(id, 'vb')],
          wires: [],
          data: { va: (va - ground).toFixed(1), vb: (vb - ground).toFixed(1) },
        });
    }
  }
  return out;
}
