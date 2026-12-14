import type { ElectricalElement, ElectricalNetlist } from '../../model';
import { solveDc } from '../dc';

/**
 * The multimeter's ohms and continuity ranges (PRD §6.5, #41): a separate DC
 * solve of the probed sub-circuit with every source removed, driven by a small
 * test current from the red probe to the black one, as a real meter does.
 * Only used while no Run exists; the page loads this module lazily.
 */

/** The test current the meter pushes out of its red probe (A). */
export const OHMS_TEST_CURRENT = 1e-3;

export type ResistanceResult =
  | { readonly status: 'ok'; readonly ohms: number }
  /** No DC path between the probes (or the solve failed): the meter shows OL. */
  | { readonly status: 'open' };

/**
 * Resistance between two Nodes of a netlist, with voltage and current sources
 * removed (left open). Only the elements connected to the red probe take part,
 * so loose parts elsewhere on the Bench can't upset the solve.
 */
export function measureResistance(
  netlist: ElectricalNetlist,
  red: string,
  black: string,
): ResistanceResult {
  if (red === black) return { status: 'ok', ohms: 0 };
  const passive = netlist.elements.filter(
    (e) => e.kind !== 'voltageSource' && e.kind !== 'currentSource',
  );

  // Everything reachable from the red probe through passive elements.
  const reached = new Set([red]);
  const queue = [red];
  for (let node = queue.pop(); node !== undefined; node = queue.pop()) {
    for (const element of passive) {
      if (!conducts(element)) continue;
      const [a, b] = element.nodes;
      const other = a === node ? b : b === node ? a : undefined;
      if (other !== undefined && !reached.has(other)) {
        reached.add(other);
        queue.push(other);
      }
    }
  }
  if (!reached.has(black)) return { status: 'open' };

  const elements: ElectricalElement[] = passive.filter((e) => e.nodes.every((n) => reached.has(n)));
  elements.push({
    id: 'multimeter/test-current',
    kind: 'currentSource',
    // Out of the red probe into the circuit, back in at the black probe.
    nodes: [black, red],
    current: OHMS_TEST_CURRENT,
  });
  const result = solveDc({ ground: black, elements });
  if (result.status !== 'ok') return { status: 'open' };
  const volts = (result.nodeVoltages[red] ?? 0) - (result.nodeVoltages[black] ?? 0);
  return { status: 'ok', ohms: volts / OHMS_TEST_CURRENT };
}

/** Capacitors block DC, and an open switch is open, so neither joins the probed sub-circuit. */
function conducts(element: ElectricalElement): boolean {
  if (element.kind === 'capacitor') return false;
  if (element.kind === 'switch') return element.closed;
  return true;
}
