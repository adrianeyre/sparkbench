/**
 * The #246 DC-DC reference circuits: the LM2596 buck and MT3608 boost
 * modules, built from their real Component definitions and run to their
 * operating point by the full simulation, converter control included.
 *
 * The averaged converter (ADR-0005, `src/sim/converters.ts`) is a control
 * loop around ordinary primitives: each step it sets the output source to
 * the setpoint (held within the input less the dropout) and the input
 * current source to the output power over the efficiency. ngspice can't run
 * that loop, so each circuit freezes the loop's settled values (the output
 * source's EMF, the input current, the enable switch closed) into a plain
 * netlist. ngspice solves that netlist (`circuits/dcdc-*.json`), and
 * `reference.test.ts` checks that the full simulation settles within 1% of
 * the ngspice operating point, and that the committed circuits still match
 * the current definitions.
 */
import { builtInDefinitions, type ElectricalElement, type ElectricalNetlist } from '../src/model';
import { Run } from '../src/sim/run';
import { R, V } from '../src/sim/testing/elements';
import { partsNetlist, type Part } from '../src/sim/testing/parts';

export interface DcdcCase {
  readonly description: string;
  readonly netlist: ElectricalNetlist;
}

const module = (
  definitionId: string,
  pins: Record<string, string>,
  settings: Record<string, number> = {},
): Part => ({
  id: 'U1',
  definition: builtInDefinitions.requireComponent(definitionId),
  pins,
  settings,
});

const buck = (outputVoltage: number) =>
  module('lm2596-module', { inp: 'in', inn: '0', outp: 'out', outn: '0' }, { outputVoltage });
const boost = (outputVoltage: number) =>
  module('mt3608-module', { vinp: 'in', vinn: '0', voutp: 'out', voutn: '0' }, { outputVoltage });

/** The cases: the netlist each runs, with its converter live. */
export const DCDC_CASES: Readonly<Record<string, DcdcCase>> = {
  'dcdc-buck-12v-to-5v': {
    description:
      'LM2596 buck module (#246): 12 V in through 0.05 Ω, set to 5 V, into a 5 Ω load (about 1 A); its averaged converter settled and frozen',
    netlist: partsNetlist([buck(5)], [V('V1', 'in', '0', 12, 0.05), R('RL', 'out', '0', 5)]),
  },
  'dcdc-buck-dropout': {
    description:
      'LM2596 buck module (#246) in dropout: 6 V in through 0.05 Ω, set to 5 V, into a 5 Ω load; its output follows its input less the dropout',
    netlist: partsNetlist([buck(5)], [V('V1', 'in', '0', 6, 0.05), R('RL', 'out', '0', 5)]),
  },
  'dcdc-boost-3v7-to-12v': {
    description:
      'MT3608 boost module (#246): a 3.7 V cell through 0.05 Ω, set to 12 V, into a 24 Ω load (0.5 A); its averaged converter settled and frozen',
    netlist: partsNetlist([boost(12)], [V('V1', 'in', '0', 3.7, 0.05), R('RL', 'out', '0', 24)]),
  },
};

/** How long each case runs before its operating point is read (s): well past start-up. */
export const SETTLE_TIME = 0.3;

/** Runs a case's netlist, converter live, to its operating point. */
export function settle(name: string): Run {
  const run = new Run(DCDC_CASES[name]!.netlist, { sampleInterval: 1e-3 });
  run.advance(SETTLE_TIME);
  return run;
}

const round = (x: number) => Number(x.toPrecision(9));

/**
 * The case's netlist with its converter's settled values frozen in, for
 * ngspice: capacitors left out (open at the operating point), the input a
 * fixed current source, the output source at its settled EMF and the enable
 * switch closed.
 */
export function frozenElements(name: string): ElectricalElement[] {
  const values = settle(name).values().elements;
  return DCDC_CASES[name]!.netlist.elements.flatMap((element): ElectricalElement[] => {
    if (element.kind === 'capacitor') return [];
    if (element.kind === 'currentSource' && element.converter) {
      const { converter: _converter, ...rest } = element;
      void _converter;
      return [{ ...rest, current: round(values[element.id]!.current) }];
    }
    if (element.kind === 'voltageSource' && element.id.endsWith('/output')) {
      // Its terminal voltage plus the drop across its series resistance.
      const { voltage, current } = values[element.id]!;
      return [{ ...element, voltage: round(voltage - current * (element.seriesResistance ?? 0)) }];
    }
    if (element.kind === 'switch' && element.id.endsWith('/enable'))
      return [{ ...element, closed: true }];
    return [element];
  });
}
