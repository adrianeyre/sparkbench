/** Shorthand element constructors for solver tests. Not used by app code. */
import type {
  CapacitorElement,
  CurrentSourceElement,
  DiodeElement,
  ElectricalElement,
  ElectricalNetlist,
  ResistorElement,
  SwitchElement,
  VoltageSourceElement,
} from '../../model';
import {
  LED_EMISSION_COEFFICIENT,
  LED_SATURATION_CURRENT,
  LED_SERIES_RESISTANCE,
  type LedColour,
} from '../../model';

export const R = (id: string, a: string, b: string, resistance: number): ResistorElement => ({
  id,
  kind: 'resistor',
  nodes: [a, b],
  resistance,
});

export const V = (
  id: string,
  p: string,
  n: string,
  voltage: number,
  seriesResistance?: number,
): VoltageSourceElement => ({
  id,
  kind: 'voltageSource',
  nodes: [p, n],
  voltage,
  ...(seriesResistance !== undefined && { seriesResistance }),
});

export const I = (id: string, from: string, to: string, current: number): CurrentSourceElement => ({
  id,
  kind: 'currentSource',
  nodes: [from, to],
  current,
});

export const S = (id: string, a: string, b: string, closed: boolean): SwitchElement => ({
  id,
  kind: 'switch',
  nodes: [a, b],
  closed,
});

export const C = (
  id: string,
  a: string,
  b: string,
  capacitance: number,
  initialVoltage?: number,
): CapacitorElement => ({
  id,
  kind: 'capacitor',
  nodes: [a, b],
  capacitance,
  ...(initialVoltage !== undefined && { initialVoltage }),
});

export const LED = (
  id: string,
  anode: string,
  cathode: string,
  colour: LedColour = 'red',
): DiodeElement => ({
  id,
  kind: 'diode',
  nodes: [anode, cathode],
  saturationCurrent: LED_SATURATION_CURRENT[colour],
  emissionCoefficient: LED_EMISSION_COEFFICIENT,
  seriesResistance: LED_SERIES_RESISTANCE,
});

export const netlist = (...elements: ElectricalElement[]): ElectricalNetlist => ({
  ground: '0',
  elements,
});
