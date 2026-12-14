import type { Fault } from '../../sim/faults';
import { definitions } from '../../model';
import { m } from '../../paraglide/messages.js';
import { text } from '../componentText';
import { formatSi } from './format';

/** The translated wording for one Fault: a title, a plain-English explanation and a suggested fix. */
export interface FaultText {
  readonly severity: string;
  readonly title: string;
  readonly explanation: string;
  readonly fix: string;
}

const amps = (value = 0) => formatSi(value, 'A');
const volts = (value = 0) => formatSi(value, 'V');
const watts = (value = 0) => formatSi(value, 'W');
const ohms = (value = 0) => formatSi(value, 'Ω');

/** The translated name of a rated channel (e.g. "segment a"), if the Fault is about one. */
export function channelName(fault: Fault): string | undefined {
  if (fault.channel === undefined || fault.definitionId === undefined) return undefined;
  const ratings = definitions.component(fault.definitionId)?.ratings;
  const channel =
    ratings?.ratedChannels?.find((c) => c.primitive === fault.channel) ??
    // A supply Pin rated on its own (#243): "motor supply".
    ratings?.supplies?.find((s) => s.pin === fault.channel);
  return channel ? text(channel.nameKey) : fault.channel;
}

const TRANSISTORS = new Set(['npn-transistor', 'pnp-transistor']);

/**
 * Builds the wording for a Fault. `nameOf` gives the user-facing name of a
 * Component id (its label, or its translated definition name).
 */
export function faultText(fault: Fault, nameOf: (componentId: string) => string): FaultText {
  const names = fault.components.map(nameOf);
  const channel = channelName(fault);
  // "7-segment display, segment a": each channel has its own Fault.
  const name =
    channel !== undefined
      ? m.fault_channel_name({ name: names[0] ?? '', channel })
      : (names[0] ?? '');
  const v = fault.values;
  const severity = {
    warning: m.fault_severity_warning,
    damage: m.fault_severity_damage,
    error: m.fault_severity_error,
  }[fault.severity]();
  const title =
    fault.severity === 'warning'
      ? m.fault_title_getting_hot({ name })
      : m.fault_title_damaged({ name });

  switch (fault.kind) {
    case 'overCurrent':
      if ((fault.led || fault.definitionId === 'led') && v.suggestedResistance !== undefined) {
        return {
          severity,
          title,
          explanation:
            channel !== undefined
              ? m.fault_over_current_led_channel({
                  channel,
                  current: amps(v.current),
                  design: amps(v.designCurrent),
                })
              : m.fault_over_current_led({
                  current: amps(v.current),
                  design: amps(v.designCurrent),
                }),
          fix:
            channel !== undefined
              ? m.fault_over_current_led_channel_fix({
                  channel,
                  resistance: ohms(v.suggestedResistance),
                })
              : m.fault_over_current_led_fix({ resistance: ohms(v.suggestedResistance) }),
        };
      }
      if (fault.definitionId === 'extension-lead')
        // Too many appliances on one lead (#195): in plain words, naming the lead and its rating.
        return {
          severity,
          title: m['fault.leadOverload.title']({ name }),
          explanation: m['fault.leadOverload.explanation']({
            name,
            current: amps(v.current),
            rating: amps(v.rating),
          }),
          fix: m['fault.leadOverload.fix']({ rating: amps(v.rating) }),
        };
      return {
        severity,
        title,
        explanation: m.fault_over_current({
          name,
          current: amps(v.current),
          rating: amps(v.rating),
        }),
        fix: m.fault_over_current_fix(),
      };
    case 'overVoltage':
      if (v.pin !== undefined && v.logicVoltage !== undefined)
        return {
          severity,
          title,
          explanation: m.fault_over_voltage_pin({
            name,
            voltage: volts(v.voltage),
            logic: volts(v.logicVoltage),
            rating: volts(v.rating),
          }),
          fix: m.fault_over_voltage_pin_fix({ logic: volts(v.logicVoltage) }),
        };
      return v.reverse
        ? {
            severity,
            title,
            explanation: m.fault_reverse_voltage({
              name,
              voltage: volts(v.voltage),
              rating: volts(v.rating),
            }),
            fix: m.fault_reverse_voltage_fix(),
          }
        : {
            severity,
            title,
            explanation: m.fault_over_voltage({
              name,
              voltage: volts(v.voltage),
              rating: volts(v.rating),
            }),
            fix: m.fault_over_voltage_fix({ supply: volts(v.supplyVoltage) }),
          };
    case 'overPower':
      return {
        severity,
        title,
        explanation: m.fault_over_power({ name, power: watts(v.power), rating: watts(v.rating) }),
        fix: TRANSISTORS.has(fault.definitionId ?? '')
          ? m.fault_over_power_transistor_fix()
          : fault.definitionId === 'resistor' || fault.definitionId === 'potentiometer'
            ? m.fault_over_power_fix({ resistance: ohms(v.suggestedResistance) })
            : m.fault_over_power_other_fix(),
      };
    case 'shortCircuit':
      return {
        severity,
        title: m.fault_title_short({ name }),
        explanation: m.fault_short({ name, current: amps(v.current) }),
        fix: m.fault_short_fix({ name }),
      };
    case 'singular':
      return {
        severity,
        title: m.fault_title_singular(),
        explanation: m.fault_singular({ names: names.join(', ') }),
        fix: m.fault_singular_fix(),
      };
    case 'couldNotSolve':
      return {
        severity,
        title: m.fault_title_could_not_solve(),
        explanation: m.fault_could_not_solve({ names: names.join(', ') }),
        fix: m.fault_could_not_solve_fix(),
      };
    case 'tripped': {
      const device = v.device !== undefined ? text(v.device) : name;
      const rcd = fault.definitionId === 'rcd' || v.device?.includes('rcd') === true;
      return {
        severity,
        title: m['fault.tripped.title']({ device }),
        explanation: rcd
          ? m['fault.tripped.rcd']({
              device,
              name,
              current: amps(v.current),
              rating: amps(v.rating),
            })
          : m['fault.tripped.mcb']({
              device,
              name,
              current: amps(v.current),
              rating: amps(v.rating),
            }),
        fix: rcd ? m['fault.tripped.rcdFix']() : m['fault.tripped.mcbFix'](),
      };
    }
    case 'fuseBlown':
      return {
        severity,
        title: m['fault.fuseBlown.title']({ name }),
        explanation: m['fault.fuseBlown.explanation']({
          name,
          current: amps(v.current),
          rating: amps(v.rating),
        }),
        fix: m['fault.fuseBlown.fix'](),
      };
    case 'shock':
      return {
        severity,
        title: m['fault.shock.title']({ name }),
        explanation: v.earthed
          ? m['fault.shock.earthed']({ name, current: amps(v.current) })
          : m['fault.shock.live']({ name, voltage: volts(v.voltage) }),
        fix: v.earthed ? m['fault.shock.earthedFix']() : m['fault.shock.liveFix'](),
      };
    case 'noLogicSupply': {
      // Motor power on, logic power off (#243): name the module, not the supply.
      const module = names[0] ?? '';
      // The Pin's printed name (VDD), from its id.
      const logicPin = String(v.pin ?? '').toUpperCase();
      return {
        severity,
        title: m['fault.noLogicSupply.title']({ name: module }),
        explanation: m['fault.noLogicSupply.explanation']({
          name: module,
          voltage: volts(v.voltage),
          pin: logicPin,
        }),
        fix: m['fault.noLogicSupply.fix']({ pin: logicPin }),
      };
    }
  }
}
