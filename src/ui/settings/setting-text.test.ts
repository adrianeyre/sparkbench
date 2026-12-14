import { describe, expect, it } from 'vitest';

import { builtInComponents } from '../../model/definitions';
import { settingNameIds, stimulusNameIds } from './setting-text';

/** Every Setting and Stimulus a built-in part has shows a translated name, never its id. */
describe('setting and stimulus names', () => {
  it('names every built-in Setting', () => {
    const missing = builtInComponents.flatMap((d) =>
      Object.keys(d.settings)
        .filter((id) => !settingNameIds.includes(id))
        .map((id) => `${d.id}.${id}`),
    );
    expect(missing).toEqual([]);
  });

  it('names every built-in Stimulus', () => {
    const missing = builtInComponents.flatMap((d) =>
      Object.keys(d.stimuli ?? {})
        .filter((id) => !stimulusNameIds.includes(id))
        .map((id) => `${d.id}.${id}`),
    );
    expect(missing).toEqual([]);
  });
});
