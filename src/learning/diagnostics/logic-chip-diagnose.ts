import {
  LOGIC_CHIP_PINS,
  type Component,
  type ComponentDefinition,
  type Netlist,
  type PinRef,
} from '../../model';
import type { Sample } from '../../sim/transient';

/**
 * Logic chip Diagnoses (#275): a chip with no power, and a chip input left
 * floating. A CMOS input joined to nothing reads high or low at random, so a
 * counter counts by itself or a decoder flickers; the real chip may even get
 * warm. Which Pins are inputs comes from `LOGIC_CHIP_PINS`.
 */
export type LogicChipDiagnosisRule =
  /** A supply Pin joined to nothing, or the supply below the chip's working range in the last Run. */
  | 'logicChipUnpowered'
  /** An input Pin joined to nothing but other inputs of the same chip. */
  | 'logicInputFloating';

export interface LogicChipDiagnosis {
  readonly id: string;
  readonly rule: LogicChipDiagnosisRule;
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

/** The lowest supply a chip works from: its digital blocks' power-on voltage. */
function powerOn(definition: ComponentDefinition): number {
  for (const p of definition.electrical) {
    const on = p.kind === 'digitalBlock' ? p.params?.powerOn : undefined;
    if (typeof on === 'number') return on;
  }
  return 2;
}

export function logicChipDiagnoses(
  known: readonly Known[],
  netlist: Pick<Netlist, 'nets'>,
  netOf: (componentId: string, pinId: string) => string | undefined,
  sample: Sample | null,
): LogicChipDiagnosis[] {
  const out: LogicChipDiagnosis[] = [];
  const nets = new Map(netlist.nets.map((n) => [n.id, n]));
  /** Pins on a Pin's Net other than itself. */
  const others = (componentId: string, pinId: string) => {
    const net = nets.get(netOf(componentId, pinId) ?? '');
    return (net?.pins ?? []).filter((p) => !(p.componentId === componentId && p.pinId === pinId));
  };

  for (const { component, definition } of known) {
    const chip = LOGIC_CHIP_PINS[definition.id];
    if (!chip) continue;
    const id = component.id;

    const loose = [chip.vdd, chip.vss].filter((p) => others(id, p).length === 0);
    const vdd = netOf(id, chip.vdd);
    const vss = netOf(id, chip.vss);
    const supply =
      sample && vdd !== undefined && vss !== undefined
        ? (sample.nodeVoltages[vdd] ?? 0) - (sample.nodeVoltages[vss] ?? 0)
        : undefined;
    const low = loose.length === 0 && supply !== undefined && supply < powerOn(definition);
    if (loose.length > 0 || low)
      out.push({
        id: `logicChipUnpowered:${id}`,
        rule: 'logicChipUnpowered',
        components: [id],
        pins: (low ? [chip.vdd, chip.vss] : loose).map((p) => pin(id, p)),
        wires: [],
      });

    const inputs = new Set(chip.inputs);
    const floating = chip.inputs.filter((p) =>
      others(id, p).every((o) => o.componentId === id && inputs.has(o.pinId)),
    );
    if (floating.length > 0)
      out.push({
        id: `logicInputFloating:${id}`,
        rule: 'logicInputFloating',
        components: [id],
        pins: floating.map((p) => pin(id, p)),
        wires: [],
      });
  }
  return out;
}
