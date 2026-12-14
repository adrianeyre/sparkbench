/**
 * Whether Pin callouts (#252) show, as a pure rule. The learner's own choice
 * is remembered; a Mission Step can switch them on while it is the current
 * Step (`stepKey`), unless the learner turned them off on that Step.
 */
export function calloutsShown(
  chosen: boolean,
  stepKey: string | null,
  dismissedStep: string | null,
): boolean {
  return chosen || (stepKey !== null && stepKey !== dismissedStep);
}

/** The next state after pressing the toggle. */
export function toggleCallouts(
  chosen: boolean,
  stepKey: string | null,
  dismissedStep: string | null,
): { chosen: boolean; dismissedStep: string | null } {
  if (calloutsShown(chosen, stepKey, dismissedStep))
    return { chosen: false, dismissedStep: stepKey ?? dismissedStep };
  return { chosen: true, dismissedStep };
}
