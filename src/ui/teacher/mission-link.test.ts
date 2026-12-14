import { describe, expect, it } from 'vitest';
import { missionFragment, missionUrl, parseMissionLink } from './mission-link';

describe('mission links (#118)', () => {
  it('round-trips a Mission id, with and without exam mode', () => {
    for (const link of [
      { id: 'add-a-switch', exam: false },
      { id: 'divider-and-dimmer', exam: true },
    ])
      expect(parseMissionLink(missionFragment(link))).toEqual(link);
  });

  it('builds a link to the Bench', () => {
    expect(missionUrl({ id: 'add-a-switch', exam: true }, 'https://example.org')).toBe(
      'https://example.org/#mission=add-a-switch&exam=1',
    );
  });

  it('ignores other fragments and odd ids', () => {
    expect(parseMissionLink('')).toBeNull();
    expect(parseMissionLink('#c=abc')).toBeNull();
    expect(parseMissionLink('#mission=../etc')).toBeNull();
    expect(parseMissionLink('#mission=')).toBeNull();
  });
});
