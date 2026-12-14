import {
  primitiveTerminals,
  type Component,
  type ComponentDefinition,
  type PinRef,
} from '../../model';

/**
 * A MOSFET whose gate floats (#271): nothing holds its gate at a known
 * voltage. A MOSFET's gate is a small capacitor with almost no leakage, so
 * stray charge creeps onto it and the MOSFET turns on, or half on, by itself
 * (on the Bench it drifts on over a couple of seconds). Found from the Circuit
 * alone.
 *
 * The gate floats when no other Component on its Net could drive it: only
 * switches (a push button or a toggle switch to + is open half the time, so it
 * needs a pull-down too), capacitors and other MOSFETs' gates, or nothing at all.
 * A resistor, a board's Pin, a supply or any other part counts as a driver.
 */
export interface FetDiagnosis {
  readonly id: string;
  readonly rule: 'gateFloating';
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

/** A discrete MOSFET whose gate drifts when floating: its gate Pin, or null. */
function driftingGate(definition: ComponentDefinition): string | null {
  for (const p of definition.electrical)
    if (p.kind === 'mosfet' && p.gateDriftTime !== undefined) return p.terminals[1];
  return null;
}

/** Whether this Pin of a Component can hold a Net at a voltage. */
function drives(definition: ComponentDefinition, pinId: string): boolean {
  if (definition.category === 'switch') return false;
  if (driftingGate(definition) === pinId) return false;
  const touching = definition.electrical.filter((p) => primitiveTerminals(p).includes(pinId));
  // A Pin with no primitive (a board's header, a breadboard link) is left to the other checks.
  if (touching.length === 0) return definition.board !== undefined;
  return touching.some((p) => p.kind !== 'capacitor' && p.kind !== 'switch');
}

export function fetDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
  wiresOn: (nets: ReadonlySet<string>) => readonly string[],
): FetDiagnosis[] {
  const out: FetDiagnosis[] = [];
  for (const fet of known) {
    const gate = driftingGate(fet.definition);
    if (gate === null) continue;
    const net = netOf(fet.component.id, gate);
    if (net === undefined) continue;
    const driven = known.some(
      (other) =>
        other !== fet &&
        other.definition.pins.some(
          (p) => netOf(other.component.id, p.id) === net && drives(other.definition, p.id),
        ),
    );
    // Its own source or drain on the gate Net (a diode-connected MOSFET) holds it too.
    const selfHeld = fet.definition.pins.some(
      (p) => p.id !== gate && netOf(fet.component.id, p.id) === net,
    );
    if (driven || selfHeld) continue;
    out.push({
      id: `gateFloating:${fet.component.id}`,
      rule: 'gateFloating',
      components: [fet.component.id],
      pins: [{ type: 'pin', componentId: fet.component.id, pinId: gate }],
      wires: wiresOn(new Set([net])),
    });
  }
  return out;
}
