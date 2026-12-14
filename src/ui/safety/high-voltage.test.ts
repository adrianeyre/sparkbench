import { describe, expect, it } from 'vitest';
import { definitions } from '../../model';
import { needsHighVoltageSafetyNote, needsMainsSafetyNote } from '../library/datasheets';
import { missionUsesHighVoltage } from './high-voltage';
import type { Mission } from '../../learning/content/types';

const def = (id: string) => definitions.component(id)!;

describe('high-voltage safety note (#284)', () => {
  it('is on the nixie tube and its supply, and not on other displays or mains parts', () => {
    expect(needsHighVoltageSafetyNote(def('nixie-in14'))).toBe(true);
    expect(needsHighVoltageSafetyNote(def('nixie-hv-supply'))).toBe(true);
    expect(needsHighVoltageSafetyNote(def('vfd-tube'))).toBe(false);
    expect(needsHighVoltageSafetyNote(def('tft-st7789'))).toBe(false);
    expect(needsMainsSafetyNote(def('nixie-in14'))).toBe(false);
  });

  it('is on a Mission whose start Circuit or Steps use a high-voltage part', () => {
    const empty = { components: [] } as unknown as Mission['circuit'];
    const withTube = {
      components: [{ definitionId: 'nixie-in14' }],
    } as unknown as Mission['circuit'];
    const ghostStep = {
      id: 's',
      check: { type: 'noShort', reason: 'x' },
      ghost: [
        { type: 'component', definitionId: 'nixie-hv-supply', boardId: 'b', pins: {}, rotation: 0 },
      ],
    } as unknown as Mission['steps'][number];
    expect(missionUsesHighVoltage({ circuit: empty, steps: [] })).toBe(false);
    expect(missionUsesHighVoltage({ circuit: withTube, steps: [] })).toBe(true);
    expect(missionUsesHighVoltage({ circuit: empty, steps: [ghostStep] })).toBe(true);
  });
});
