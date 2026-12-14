import { describe, expect, it } from 'vitest';

import { builtInComponents } from '../model/definitions/builtins';
import { robotFacts } from './library/datasheets';
import { text } from './componentText';

/**
 * Every key the datasheet looks up through `text` must have text, or opening
 * the datasheet throws "No message for …" (the Robot chassis's encoder
 * terminals once did, #243).
 */
describe('component text', () => {
  const keys = builtInComponents.flatMap((d) => [
    d.nameKey,
    ...(d.ratings?.ratedChannels ?? []).map((c) => c.nameKey),
    ...(robotFacts(d)?.features ?? []).flatMap((f) => [
      f.nameKey,
      ...f.pins.flatMap((p) => (p.nameKey ? [p.nameKey] : [])),
    ]),
  ]);

  it.each([...new Set(keys)])('has text for %s', (key) => {
    expect(text(key)).not.toBe('');
  });
});
