import type { Component, ComponentDefinition, PinRef } from '../../model';

/**
 * An analog sensor wired straight to a board with no analog inputs (#227): the
 * Pi-style board's GPIO Pins only read on or off, so a light-dependent
 * resistor's or a potentiometer's voltage in between is lost. The fix is an
 * ADC chip such as the MCP3008. Found from the Circuit alone.
 *
 * An analog sensor here is a resistive sensor (a resistance that follows a
 * Stimulus: LDR, thermistor, force or moisture sensor) on any of its Pins, or
 * a potentiometer's wiper. A Net that also has a capacitor is left alone: that
 * is gpiozero's `LightSensor`, which times the capacitor charging through the
 * LDR on a digital Pin, as it should.
 */
export interface AnalogDiagnosis {
  readonly id: string;
  readonly rule: 'noAnalogInputs';
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });

/** The sensor's Pins that carry its analog signal, or none if it isn't an analog sensor. */
function analogPins(definition: ComponentDefinition): readonly string[] {
  const resistive =
    definition.category === 'sensor' &&
    definition.electrical.some((p) => p.kind === 'resistor' && p.response !== undefined);
  // A module with an analog output (AO) and a comparator's DO (the MQ gas
  // sensors, #238): only AO is analog; DO on a GPIO Pin is right.
  if (resistive && definition.pins.some((p) => p.id === 'ao')) return ['ao'];
  if (resistive) return definition.pins.map((p) => p.id);
  // A sensor whose output is a current that follows a Stimulus (the LM35, #238).
  const sourced =
    definition.category === 'sensor' &&
    definition.electrical.some((p) => p.kind === 'currentSource' && p.scaleBy !== undefined);
  if (sourced && definition.pins.some((p) => p.id === 'out')) return ['out'];
  return definition.pins.some((p) => p.id === 'wiper') ? ['wiper'] : [];
}

export function analogDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
  wiresOn: (nets: ReadonlySet<string>) => readonly string[],
): AnalogDiagnosis[] {
  const boards = known.filter(
    (k) => k.definition.board !== undefined && k.definition.board.adcBits === 0,
  );
  if (boards.length === 0) return [];
  const withCapacitor = new Set<string>();
  for (const { component, definition } of known)
    for (const part of definition.electrical)
      if (part.kind === 'capacitor')
        for (const terminal of part.terminals) {
          const net = netOf(component.id, terminal);
          if (net !== undefined) withCapacitor.add(net);
        }
  const out: AnalogDiagnosis[] = [];
  for (const board of boards) {
    const gpio = new Map<string, string>();
    for (const io of board.definition.board!.io) {
      const net = netOf(board.component.id, io.pin);
      if (net !== undefined) gpio.set(net, io.pin);
    }
    for (const sensor of known) {
      if (sensor === board) continue;
      for (const pinId of analogPins(sensor.definition)) {
        const net = netOf(sensor.component.id, pinId);
        const boardPin = net === undefined ? undefined : gpio.get(net);
        if (net === undefined || boardPin === undefined || withCapacitor.has(net)) continue;
        out.push({
          id: `noAnalogInputs:${board.component.id}:${boardPin}:${sensor.component.id}`,
          rule: 'noAnalogInputs',
          components: [board.component.id, sensor.component.id],
          pins: [pin(board.component.id, boardPin), pin(sensor.component.id, pinId)],
          wires: wiresOn(new Set([net])),
        });
        break;
      }
    }
  }
  return out;
}
