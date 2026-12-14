import { describe, expect, it } from 'vitest';
import type { RunOutputView } from '../../model/checks/types';
import { circuit } from '../../model/testing/builders';
import type { Sample } from '../../sim/transient';
import { ChallengeSession, type OpenChallenge } from './challenge-session.svelte';

/** A Simulation client that the test drives by hand. */
function fakeSimulation() {
  const samples: ((s: readonly Sample[]) => void)[] = [];
  const messages: (() => void)[] = [];
  return {
    simulation: {
      client: {
        onSamples: (fn: (s: readonly Sample[]) => void) => samples.push(fn),
        onMessages: (fn: () => void) => messages.push(fn),
        onCollisions: () => () => {},
      },
    },
    sample: (time: number) => samples.forEach((fn) => fn([{ time } as Sample])),
    message: () => messages.forEach((fn) => fn()),
  };
}

describe('Challenge goals on Run output (#184)', () => {
  it('a serialContains goal passes once a board prints the text, on the message that brings it', () => {
    const empty = circuit({ components: [] });
    const editor = { circuit: empty, apply: () => {} };
    const fake = fakeSimulation();
    let output: RunOutputView = { serial: new Map(), screens: new Map(), requests: [] };
    let completions = 0;
    const session = new ChallengeSession(
      editor as never,
      fake.simulation as never,
      () => completions++,
      () => {},
      () => output,
    );
    const challenge = {
      id: 'say-ok',
      item: { circuit: empty, check: { type: 'serialContains', text: 'OK', reason: 'noOk' } },
      text: {},
    } as unknown as OpenChallenge;
    session.start(challenge);

    fake.sample(0.1);
    expect(session.result?.pass).toBe(false);
    output = { ...output, serial: new Map([['board', 'starting\r\nOK\r\n']]) };
    fake.message();
    expect(session.result?.pass).toBe(true);
    expect(session.completed).toBe(true);
    expect(completions).toBe(1);
  });
});
