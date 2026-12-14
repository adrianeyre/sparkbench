import type { ConnectionFault, ConnectionFaultKind } from '../../model/netlist/check';
import { m } from '../../paraglide/messages.js';
import type { FaultText } from './fault-text';

/** The message for each pre-power check kind (#37), so none is hard-coded. */
export const CHECK_MESSAGES: Readonly<
  Record<
    ConnectionFaultKind,
    {
      readonly title: (i: { name: string; pin: string; names: string }) => string;
      readonly explanation: (i: {
        name: string;
        pin: string;
        pins: string;
        names: string;
      }) => string;
      readonly fix: () => string;
    }
  >
> = {
  unconnectedPin: {
    title: m['check.unconnected.title'],
    explanation: m['check.unconnected.explanation'],
    fix: m['check.unconnected.fix'],
  },
  unsolderedPin: {
    title: m['check.unsoldered.title'],
    explanation: m['check.unsoldered.explanation'],
    fix: m['check.unsoldered.fix'],
  },
  floatingNet: {
    title: m['check.floating.title'],
    explanation: m['check.floating.explanation'],
    fix: m['check.floating.fix'],
  },
  shortedSource: {
    title: m['check.short.title'],
    explanation: m['check.short.explanation'],
    fix: m['check.short.fix'],
  },
  missingGround: {
    title: m['check.ground.title'],
    explanation: m['check.ground.explanation'],
    fix: m['check.ground.fix'],
  },
  unpoweredIc: {
    title: m['check.unpowered.title'],
    explanation: m['check.unpowered.explanation'],
    fix: m['check.unpowered.fix'],
  },
};

/**
 * The wording for one pre-power check result: severity, title, a plain-English
 * explanation and a suggested fix. `nameOf` names a Component; `pinOf` names one
 * of its Pins.
 */
export function checkText(
  fault: ConnectionFault,
  nameOf: (componentId: string) => string,
  pinOf: (componentId: string, pinId: string) => string,
): FaultText {
  const names = fault.components.map(nameOf);
  const name = names[0] ?? '';
  const pins = fault.pins.map((p) => pinOf(p.componentId, p.pinId));
  const inputs = {
    name,
    names: names.join(', '),
    pin: pins[0] ?? '',
    pins: pins.join(', '),
  };
  const messages = CHECK_MESSAGES[fault.kind];
  return {
    severity:
      fault.severity === 'blocking'
        ? m['check.severity.blocking']()
        : m['check.severity.warning'](),
    title: messages.title(inputs),
    explanation: messages.explanation(inputs),
    fix: messages.fix(),
  };
}
