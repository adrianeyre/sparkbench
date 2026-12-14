import { familyMembers, isFamily } from '../families';
import type { PartSelector } from './types';

/**
 * The Component definition ids a part selector names: its one kind, or every
 * member of its Family (ADR-0099). An unknown Family names nothing.
 */
export function selectorKinds(selector: PartSelector): readonly string[] {
  if ('kind' in selector) return [selector.kind];
  return isFamily(selector.family) ? familyMembers(selector.family) : [];
}

/** Whether a selector accepts Components of this definition (ignoring Settings). */
export function selectsKind(selector: PartSelector, definitionId: string): boolean {
  return 'kind' in selector
    ? selector.kind === definitionId
    : selectorKinds(selector).includes(definitionId);
}

/** How a selector reads in a problem report: `led`, or `family:leds`. */
export function selectorLabel(selector: PartSelector): string {
  return 'kind' in selector ? selector.kind : `family:${selector.family}`;
}
