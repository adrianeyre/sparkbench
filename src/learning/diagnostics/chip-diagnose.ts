import {
  analyseClocks,
  pinKey,
  type Circuit,
  type Component,
  type ComponentDefinition,
  type DefinitionRegistry,
  type Netlist,
  type PinRef,
} from '../../model';
import type { Sample } from '../../sim/transient';

/**
 * Microcontroller chip Diagnoses (#269, ADR-0098) and Pierce oscillator ones
 * (#274, ADR-0100): a bare chip on a breadboard needs what a board gives it
 * for free, and these say which of those things is missing.
 */
export type ChipDiagnosisRule =
  /** A chip whose VCC or GND goes nowhere, or that had under 1.8 V in the last Run. */
  | 'chipUnpowered'
  /** An ATmega328P whose AVCC (the analogue supply) isn't joined to VCC. */
  | 'chipNoAvcc'
  /** A chip whose RESET Pin has nothing on it: no pull-up to VCC. */
  | 'chipResetFloating'
  /** Clock Setting `crystal`, but no crystal, resonator or oscillator module on XTAL1/XTAL2. */
  | 'chipNoCrystal'
  /** A crystal across XTAL1 and XTAL2 without a load capacitor from each to GND. */
  | 'chipNoLoadCaps'
  /** A crystal outside the chip's oscillator range (a 32.768 kHz watch crystal). */
  | 'chipCrystalOutOfRange'
  /** A crystal across an inverter with no feedback resistor across it as well. */
  | 'pierceNoFeedback'
  /** A crystal across an inverter without a load capacitor from each side to GND. */
  | 'pierceNoLoadCaps';

export interface ChipDiagnosis {
  readonly id: string;
  readonly rule: ChipDiagnosisRule;
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

/** Below this a chip does not run (V). */
const MIN_SUPPLY = 1.8;

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

export function chipDiagnoses(
  circuit: Circuit,
  definitions: DefinitionRegistry,
  netlist: Netlist,
  known: readonly Known[],
  sample: Sample | null,
): ChipDiagnosis[] {
  const out: ChipDiagnosis[] = [];
  const netOf = (componentId: string, pinId: string) =>
    netlist.pinNet.get(pinKey(componentId, pinId));
  /** Whether another Component's Pin shares the Pin's Net. */
  const joined = (componentId: string, pinId: string) => {
    const net = netlist.nets.find((n) => n.id === netOf(componentId, pinId));
    return net?.pins.some((p) => p.componentId !== componentId) ?? false;
  };
  const volts = (componentId: string, pinId: string) => {
    const net = netOf(componentId, pinId);
    return net === undefined ? undefined : sample?.nodeVoltages[net];
  };

  const chips = known.filter((k) => k.definition.board?.bareChip !== undefined);
  for (const { component, definition } of chips) {
    const chip = definition.board!.bareChip!;
    const id = component.id;
    const vcc = volts(id, chip.vcc);
    const gnd = volts(id, chip.gnd);
    const lowInRun = vcc !== undefined && gnd !== undefined && vcc - gnd < MIN_SUPPLY;
    if (!joined(id, chip.vcc) || !joined(id, chip.gnd) || lowInRun) {
      out.push({
        id: `chipUnpowered:${id}`,
        rule: 'chipUnpowered',
        components: [id],
        pins: [pin(id, chip.vcc), pin(id, chip.gnd)],
        wires: [],
      });
      continue;
    }
    if (chip.avcc !== undefined && netOf(id, chip.avcc) !== netOf(id, chip.vcc))
      out.push({
        id: `chipNoAvcc:${id}`,
        rule: 'chipNoAvcc',
        components: [id],
        pins: [pin(id, chip.avcc), pin(id, chip.vcc)],
        wires: [],
      });
    if (!joined(id, chip.reset))
      out.push({
        id: `chipResetFloating:${id}`,
        rule: 'chipResetFloating',
        components: [id],
        pins: [pin(id, chip.reset)],
        wires: [],
      });
  }

  const clocks = analyseClocks(circuit, definitions, netlist);
  const chipRule = {
    noCrystal: 'chipNoCrystal',
    noLoadCaps: 'chipNoLoadCaps',
    outOfRange: 'chipCrystalOutOfRange',
  } as const;
  for (const info of clocks.chips) {
    if (info.state === 'internal' || info.state === 'running') continue;
    const chip = known.find((k) => k.component.id === info.component)?.definition.board?.bareChip;
    if (!chip) continue;
    const rule = chipRule[info.state];
    out.push({
      id: `${rule}:${info.component}`,
      rule,
      components: [info.component, ...(info.source ? [info.source] : [])],
      pins: [pin(info.component, chip.xtal1), pin(info.component, chip.xtal2)],
      wires: [],
    });
  }
  for (const p of clocks.pierce) {
    if (!p.missing) continue;
    const rule = p.missing === 'feedback' ? 'pierceNoFeedback' : 'pierceNoLoadCaps';
    out.push({
      id: `${rule}:${p.crystal}:${p.inverter}`,
      rule,
      components: [p.crystal, p.inverter],
      pins: [],
      wires: [],
    });
  }
  return out;
}
