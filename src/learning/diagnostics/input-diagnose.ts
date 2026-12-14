import type { BoardProfile, Component, ComponentDefinition, PinRef } from '../../model';

/**
 * Input part Diagnoses (#242, ADR-0063): keypad and rotary-encoder wiring
 * mistakes found from the Circuit alone. A part counts as meant for a board
 * once one of its signal lines is on one of that board's I/O Pins. The touch
 * keypad is an I2C device: the bus rules (`bus-diagnose.ts`) cover it.
 */
export type InputDiagnosisRule =
  /**
   * A membrane keypad with some of its lines on the board's I/O Pins and
   * others not: the keys on an unwired row or column never answer.
   */
  | 'keypadLineUnwired'
  /** A rotary encoder whose CLK or DT isn't on an I/O Pin of the board its other lines go to. */
  | 'encoderNotOnPins'
  /** A rotary encoder's CLK or DT on the board, but its GND not joined to the board's. */
  | 'encoderNoCommonGround'
  /**
   * A rotary selector or BCD thumbwheel switch (#289) with a contact on the
   * board's I/O Pins but its common (C) on neither GND nor a supply Pin:
   * closing a contact joins the Pin to nothing.
   */
  | 'switchCommonUnwired'
  /** An emergency stop (#289) with both its terminals on the same net: pressing it stops nothing. */
  | 'emergencyStopBypassed';

export interface InputDiagnosis {
  readonly id: string;
  readonly rule: InputDiagnosisRule;
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

type Board = Known & {
  readonly definition: ComponentDefinition & { readonly board: BoardProfile };
};

const KEYPADS: ReadonlySet<string> = new Set(['keypad-4x4', 'keypad-3x4', 'keypad-1x4']);
/** The 1×4 keypad's common line may go to GND instead of a Pin. */
const COMMON = 'com';

/** The switch parts whose contacts are read against a common line (#289), by their common Pin. */
const COMMON_SWITCHES: Readonly<Record<string, string>> = {
  'rotary-selector-switch': 'com',
  'bcd-thumbwheel': 'c',
};

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

export function inputDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
): InputDiagnosis[] {
  const out: InputDiagnosis[] = [];
  const boards = known.filter((k): k is Board => k.definition.board?.kind === 'microcontroller');
  const groundOf = (k: Known) => netOf(k.component.id, k.definition.referencePin ?? 'gnd');
  /** Whether a Pin of a part is on one of the board's I/O Pins. */
  const onIo = (board: Board, k: Known, pinId: string) => {
    const net = netOf(k.component.id, pinId);
    return (
      net !== undefined &&
      board.definition.board.io.some((io) => netOf(board.component.id, io.pin) === net)
    );
  };

  for (const keypad of known.filter((k) => KEYPADS.has(k.definition.id))) {
    const id = keypad.component.id;
    const lines = keypad.definition.pins.map((p) => p.id);
    for (const board of boards) {
      if (!lines.some((l) => onIo(board, keypad, l))) continue;
      const unwired = lines.filter(
        (l) => !onIo(board, keypad, l) && !(l === COMMON && netOf(id, l) === groundOf(board)),
      );
      if (unwired.length === 0) continue;
      out.push({
        id: `keypadLineUnwired:${id}:${board.component.id}`,
        rule: 'keypadLineUnwired',
        components: [id, board.component.id],
        pins: unwired.map((l) => pin(id, l)),
        wires: [],
      });
    }
  }

  for (const encoder of known.filter((k) => k.definition.id === 'rotary-encoder')) {
    const id = encoder.component.id;
    for (const board of boards) {
      const signals = ['clk', 'dt'].filter((l) => onIo(board, encoder, l));
      if (signals.length === 0 && !onIo(board, encoder, 'sw')) continue;
      const missing = ['clk', 'dt'].filter((l) => !signals.includes(l));
      if (missing.length > 0)
        out.push({
          id: `encoderNotOnPins:${id}:${board.component.id}`,
          rule: 'encoderNotOnPins',
          components: [id, board.component.id],
          pins: missing.map((l) => pin(id, l)),
          wires: [],
        });
      if (signals.length > 0 && groundOf(encoder) !== groundOf(board))
        out.push({
          id: `encoderNoCommonGround:${id}:${board.component.id}`,
          rule: 'encoderNoCommonGround',
          components: [id, board.component.id],
          pins: [pin(id, 'gnd'), pin(board.component.id, board.definition.referencePin ?? 'gnd')],
          wires: [],
        });
    }
  }

  for (const part of known.filter((k) => COMMON_SWITCHES[k.definition.id] !== undefined)) {
    const id = part.component.id;
    const common = COMMON_SWITCHES[part.definition.id]!;
    const contacts = part.definition.pins.map((p) => p.id).filter((p) => p !== common);
    for (const board of boards) {
      if (!contacts.some((c) => onIo(board, part, c))) continue;
      const net = netOf(id, common);
      const io = new Set(board.definition.board.io.map((p) => p.pin));
      // GND, 5V, 3V3: any of the board's Pins that isn't an I/O Pin.
      const powered =
        net !== undefined &&
        board.definition.pins.some((p) => !io.has(p.id) && netOf(board.component.id, p.id) === net);
      if (powered) continue;
      out.push({
        id: `switchCommonUnwired:${id}:${board.component.id}`,
        rule: 'switchCommonUnwired',
        components: [id, board.component.id],
        pins: [pin(id, common)],
        wires: [],
      });
    }
  }

  for (const stop of known.filter((k) => k.definition.id === 'emergency-stop')) {
    const id = stop.component.id;
    const a = netOf(id, '11');
    if (a === undefined || a !== netOf(id, '12')) continue;
    out.push({
      id: `emergencyStopBypassed:${id}`,
      rule: 'emergencyStopBypassed',
      components: [id],
      pins: [pin(id, '11'), pin(id, '12')],
      wires: [],
    });
  }
  return out;
}
