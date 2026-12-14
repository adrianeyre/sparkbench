/**
 * The #271 and #272 reference circuits, built from the real Component
 * definitions (MOSFETs, JFETs, SCR, TRIAC, DIAC, opto-TRIAC, UJT) so the
 * committed circuits in `circuits/` can be checked against them: if a
 * definition's model changes, `reference.test.ts` fails until the circuit
 * JSON (and its ngspice fixture) is regenerated.
 */
import { builtInDefinitions, type ElectricalElement } from '../src/model';
import { partsNetlist, type Part } from '../src/sim/testing/parts';
import { C, R, V } from '../src/sim/testing/elements';

const part = (id: string, definitionId: string, pins: Record<string, string>): Part => ({
  id,
  definition: builtInDefinitions.requireComponent(definitionId),
  pins,
});

/**
 * The Component elements only: the test helper's junction leaks are left out,
 * as is the MOC3021's 1 GΩ isolation leak (its two sides share 0 V here).
 */
const elementsOf = (parts: readonly Part[], extra: readonly ElectricalElement[]) =>
  partsNetlist(parts, extra).elements.filter(
    (e) => !e.id.includes(':leak:') && !e.id.startsWith('leak') && !e.id.endsWith('/isolation'),
  );

const sine = (id: string, p: string, n: string, amplitude: number, frequency: number) =>
  ({
    id,
    kind: 'voltageSource',
    nodes: [p, n],
    voltage: 0,
    sine: { amplitude, frequency },
  }) as const satisfies ElectricalElement;

/** Element lists by reference circuit name. */
export const POWER_SWITCHING_CIRCUITS: Readonly<Record<string, readonly ElectricalElement[]>> = {
  'mosfet-gate-drive': elementsOf(
    [
      part('Q1', 'irlz44n-mosfet', { drain: 'd1', gate: 'g5', source: '0' }),
      part('Q2', 'irf540n-mosfet', { drain: 'd2', gate: 'g5', source: '0' }),
      part('Q3', 'irf540n-mosfet', { drain: 'd3', gate: 'g33', source: '0' }),
      part('Q4', 'ao3400-breakout', { drain: 'd4', gate: 'g25', source: '0' }),
      part('Q5', '2n7000-mosfet', { drain: 'd5', gate: 'g5', source: '0' }),
      part('Q6', 'bs170-mosfet', { drain: 'd6', gate: 'g10', source: '0' }),
      part('Q7', 'irf9540-mosfet', { source: 'vdd', gate: 'g2', drain: 'd7' }),
    ],
    [
      V('VDD', 'vdd', '0', 12),
      V('VG5', 'g5', '0', 5),
      V('VG33', 'g33', '0', 3.3),
      V('VG25', 'g25', '0', 2.5),
      V('VG10', 'g10', '0', 10),
      V('VG2', 'g2', '0', 2),
      R('RL1', 'vdd', 'd1', 2),
      R('RL2', 'vdd', 'd2', 2),
      R('RL3', 'vdd', 'd3', 2),
      R('RL4', 'vdd', 'd4', 10),
      R('RL5', 'vdd', 'd5', 100),
      R('RL6', 'vdd', 'd6', 100),
      R('RL7', 'd7', '0', 12),
    ],
  ),
  'mosfet-gate-charge': elementsOf(
    [part('Q', 'irlz44n-mosfet', { drain: 'd', gate: 'g', source: '0' })],
    [
      V('VDD', 'vdd', '0', 12),
      R('RL', 'vdd', 'd', 12),
      {
        id: 'VG',
        kind: 'voltageSource',
        nodes: ['gin', '0'],
        voltage: 5,
        waveform: { shape: 'square', frequency: 10e3, amplitude: 2.5, offset: 2.5 },
      },
      R('RG', 'gin', 'g', 1000),
    ],
  ),
  'jfet-characteristics': elementsOf(
    [
      part('Q1', '2n5457-jfet', { drain: 'd1', gate: '0', source: '0' }),
      part('Q2', 'j201-jfet', { drain: 'd2', gate: '0', source: '0' }),
      part('Q3', '2n5457-jfet', { drain: 'd3', gate: 'gn', source: '0' }),
      part('Q4', '2n5457-jfet', { drain: 'd4', gate: '0', source: 's4' }),
    ],
    [
      V('VDD', 'vdd', '0', 9),
      V('VGN', 'gn', '0', -0.9),
      R('RD1', 'vdd', 'd1', 100),
      R('RD2', 'vdd', 'd2', 100),
      R('RD3', 'vdd', 'd3', 100),
      R('RD4', 'vdd', 'd4', 1000),
      R('RS4', 's4', '0', 470),
    ],
  ),
  'scr-latch-triangle': elementsOf(
    [part('S', 'c106-scr', { anode: 'a', cathode: '0', gate: 'g' })],
    [
      {
        id: 'VA',
        kind: 'voltageSource',
        nodes: ['va', '0'],
        voltage: 12,
        waveform: { shape: 'triangle', frequency: 5, amplitude: -6, offset: 6 },
      },
      R('RL', 'va', 'a', 470),
      {
        id: 'VG',
        kind: 'voltageSource',
        nodes: ['gin', '0'],
        voltage: 0,
        waveform: { shape: 'square', frequency: 5, amplitude: -2.5, offset: 2.5, duty: 0.6 },
      },
      R('RG', 'gin', 'g', 10000),
    ],
  ),
  'triac-diac-dimmer': elementsOf(
    [
      part('T', 'bt136-triac', { mt2: 'm2', mt1: '0', gate: 'g' }),
      part('D', 'db3-diac', { a1: 'c', a2: 'g' }),
    ],
    [
      sine('VM', 'l', '0', 325, 50),
      R('LAMP', 'l', 'm2', 880),
      R('RP', 'm2', 'c', 150000),
      C('CT', 'c', '0', 1e-7),
    ],
  ),
  'diac-breakover': elementsOf(
    [part('D', 'db3-diac', { a1: 'x', a2: '0' })],
    [sine('V1', 'v', '0', 40, 10), R('R1', 'v', 'x', 10000)],
  ),
  'opto-triac-ac': elementsOf(
    [part('O', 'moc3021-opto-triac', { '1': 'ia', '2': '0', '4': '0', '6': 'm2' })],
    [
      sine('VM', 'l', '0', 34, 50),
      R('RL', 'l', 'm2', 1000),
      {
        id: 'VI',
        kind: 'voltageSource',
        nodes: ['vi', '0'],
        voltage: 0,
        waveform: { shape: 'square', frequency: 10, amplitude: -2.5, offset: 2.5 },
      },
      R('RI', 'vi', 'ia', 220),
    ],
  ),
  'ujt-relaxation': elementsOf(
    [part('U', '2n2646-ujt', { emitter: 'e', b1: 'b1', b2: 'b2' })],
    [
      V('V1', 'v', '0', 12),
      R('R2', 'v', 'b2', 470),
      R('R1', 'b1', '0', 47),
      R('RE', 'v', 'e', 47000),
      C('CE', 'e', '0', 1e-7),
    ],
  ),
};
