/** Builds solver netlists from real Component definitions, for tests. Not used by app code. */
import {
  addDigitalLeaks,
  addJunctionLeaks,
  componentElements,
  evaluateParam,
  ratingInfo,
  withDefaults,
  type ComponentRatingInfo,
  type ComponentDefinition,
  type DigitalBlockElement,
  type ElectricalElement,
  type ElectricalNetlist,
  type ProgramSource,
  type Settings,
  type StimulusValue,
} from '../../model';

export interface Part {
  readonly id: string;
  readonly definition: ComponentDefinition;
  /** Pin id → Node. Pins left out get a Node of their own (unconnected). */
  readonly pins: Readonly<Record<string, string>>;
  readonly settings?: Settings;
  readonly stimuli?: Readonly<Record<string, StimulusValue>>;
  /** A microcontroller's program (#99): its text, or its files (ADR-0083). */
  readonly program?: ProgramSource;
  /** Its language, on a board that takes more than one (ADR-0061). */
  readonly programLanguage?: 'c' | 'python';
}

/** A netlist of Components wired by Node name, plus any extra elements, with reference Node '0'. */
export function partsNetlist(
  parts: readonly Part[],
  extra: readonly ElectricalElement[] = [],
  ground = '0',
): ElectricalNetlist {
  const elements: ElectricalElement[] = [...extra];
  const digital: DigitalBlockElement[] = [];
  const leaks: Parameters<typeof addDigitalLeaks>[1][number][] = [];
  const components: ComponentRatingInfo[] = [];
  for (const part of parts) {
    const nodeOf = (terminal: string) =>
      terminal.startsWith('#')
        ? `${part.id}${terminal}`
        : (part.pins[terminal] ?? `${part.id}:${terminal}`);
    const built = componentElements(
      part.id,
      part.definition,
      withDefaults(part.definition, part.settings),
      nodeOf,
      part.stimuli,
      part.program,
      part.programLanguage,
    );
    elements.push(...built.elements);
    digital.push(...built.digital);
    leaks.push(...built.leaks);
    const settings = withDefaults(part.definition, part.settings);
    const rating = ratingInfo(
      part.id,
      part.definition,
      (p) => evaluateParam(p, part.definition, settings),
      nodeOf,
    );
    if (rating) components.push(rating);
  }
  addDigitalLeaks(elements, leaks, ground);
  addJunctionLeaks(elements, ground);
  return {
    ground,
    elements,
    ...(digital.length > 0 && { digital }),
    ...(components.length > 0 && { components }),
  };
}
