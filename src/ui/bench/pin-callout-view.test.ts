import { describe, expect, it } from 'vitest';
import { calloutsShown, toggleCallouts } from './pin-callout-view';

describe('Pin callouts toggle and Mission Steps (#252)', () => {
  it("follows the learner's choice outside a Step that switches them on", () => {
    expect(calloutsShown(false, null, null)).toBe(false);
    expect(calloutsShown(true, null, null)).toBe(true);
    expect(toggleCallouts(false, null, null)).toEqual({ chosen: true, dismissedStep: null });
    expect(toggleCallouts(true, null, null)).toEqual({ chosen: false, dismissedStep: null });
  });

  it('a Step switches them on until the learner turns them off on that Step', () => {
    expect(calloutsShown(false, 'm:wire', null)).toBe(true);
    const off = toggleCallouts(false, 'm:wire', null);
    expect(off).toEqual({ chosen: false, dismissedStep: 'm:wire' });
    expect(calloutsShown(off.chosen, 'm:wire', off.dismissedStep)).toBe(false);
    // The next Step that switches them on shows them again.
    expect(calloutsShown(off.chosen, 'm:next', off.dismissedStep)).toBe(true);
    // Pressing again on the same Step turns them back on, as the learner's choice.
    expect(toggleCallouts(off.chosen, 'm:wire', off.dismissedStep).chosen).toBe(true);
  });
});
