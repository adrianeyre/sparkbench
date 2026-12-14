import {
  evaluateParam,
  type BoardProfile,
  type Component,
  type ComponentDefinition,
  type PinRef,
  type ProgramSource,
} from '../../model';

/**
 * USB-serial Diagnoses (#279). A board with no USB of its own (the Pro
 * Mini-style board) reaches the Serial Monitor only through a USB-serial
 * adapter. The adapter is one end of a serial link like a board's UART, so
 * the UART rules (TX to TX, no common ground, 5 V into 3.3 V) see it through
 * `usbSerialEnds`; `usbSerialDiagnoses` adds the one mistake only it has:
 * no adapter at all.
 */
export type UsbSerialDiagnosisRule =
  /** A board with no USB uses Serial, but no USB-serial adapter is on its TX and RX. */
  'noUsbNeedsAdapter';

export interface UsbSerialDiagnosis {
  readonly id: string;
  readonly rule: UsbSerialDiagnosisRule;
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

type UartEnd = Known & {
  readonly definition: ComponentDefinition & { readonly board: BoardProfile };
};

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

/** The serial ports a Component's own digital block has (the adapter's). */
function serialPorts(definition: ComponentDefinition) {
  return definition.electrical.flatMap((p) =>
    p.kind === 'digitalBlock' && !definition.board ? (p.serial ?? []) : [],
  );
}

/** A USB-serial adapter's signal level: its supply's voltage, by its jumper Setting. */
function adapterVoltage(known: Known): number {
  const supply = known.definition.electrical.find((p) => p.kind === 'voltageSource');
  if (!supply || supply.kind !== 'voltageSource') return 5;
  return evaluateParam(supply.voltage, known.definition, known.component.settings);
}

/**
 * Each USB-serial adapter as a UART end for the UART Diagnoses: its TXD
 * and RXD as a serial port, at its jumper's logic voltage.
 */
export function usbSerialEnds(known: readonly Known[]): UartEnd[] {
  return known.flatMap((k) => {
    const ports = serialPorts(k.definition);
    if (ports.length === 0) return [];
    const logicVoltage = adapterVoltage(k);
    const board: BoardProfile = {
      kind: 'microcontroller',
      chip: 'USB-serial',
      clockMHz: 0,
      flashKB: 0,
      ramKB: 0,
      logicVoltage,
      inputThreshold: { low: logicVoltage * 0.3, high: logicVoltage * 0.7 },
      adcBits: 0,
      io: [],
      constants: {},
      ledBuiltin: -1,
      pwmFrequency: 0,
      uarts: ports.map((s) => ({ port: s.port, tx: s.tx, rx: s.rx })),
      languages: [],
      wifi: false,
      bluetooth: false,
    };
    return [{ ...k, definition: { ...k.definition, board } }];
  });
}

/** Whether a C or Python Program uses the board's Serial port. */
const usesSerial = (program: ProgramSource | undefined) =>
  program !== undefined &&
  (typeof program === 'string' ? [program] : program.map((f) => f.text)).some((t) =>
    /\bSerial\s*\.|\bprint\s*\(/.test(t),
  );

export function usbSerialDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
): UsbSerialDiagnosis[] {
  const out: UsbSerialDiagnosis[] = [];
  const adapters = usbSerialEnds(known);
  for (const k of known) {
    const board = k.definition.board;
    if (!board?.noUsb || !usesSerial(k.component.program)) continue;
    const uart = board.uarts.find((u) => u.port === 'Serial') ?? board.uarts[0];
    if (!uart) continue;
    const tx = netOf(k.component.id, uart.tx);
    const rx = netOf(k.component.id, uart.rx);
    const linked = adapters.some((a) =>
      a.definition.board.uarts.some((u) => {
        const aTx = netOf(a.component.id, u.tx);
        const aRx = netOf(a.component.id, u.rx);
        return (tx !== undefined && (tx === aRx || tx === aTx)) || (rx !== undefined && rx === aTx);
      }),
    );
    if (linked) continue;
    out.push({
      id: `noUsbNeedsAdapter:${k.component.id}`,
      rule: 'noUsbNeedsAdapter',
      components: [k.component.id],
      pins: [pin(k.component.id, uart.tx), pin(k.component.id, uart.rx)],
      wires: [],
    });
  }
  return out;
}
