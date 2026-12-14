import { describe, expect, it } from 'vitest';

import { hasRun, transition, type RunEvent, type RunState } from './run-machine';

const STATES: RunState[] = ['idle', 'running', 'paused'];
const EVENTS: RunEvent[] = ['run', 'pause', 'step', 'reset', 'end', 'halt'];

describe('Run state machine (#35)', () => {
  it.each([
    ['idle', 'run', 'running'],
    ['running', 'pause', 'paused'],
    ['running', 'reset', 'idle'],
    ['running', 'end', 'idle'],
    ['running', 'halt', 'paused'],
    ['paused', 'run', 'running'],
    ['paused', 'step', 'paused'],
    ['paused', 'reset', 'idle'],
    ['paused', 'end', 'idle'],
  ] as const)('%s --%s--> %s', (from, event, to) => {
    expect(transition(from, event)).toBe(to);
  });

  it('ignores every other event', () => {
    const valid = new Set([
      'idle:run',
      'running:pause',
      'running:reset',
      'running:end',
      'running:halt',
      'paused:run',
      'paused:step',
      'paused:reset',
      'paused:end',
    ]);
    for (const state of STATES)
      for (const event of EVENTS)
        if (!valid.has(`${state}:${event}`)) expect(transition(state, event)).toBeNull();
    // For example: no Step while running, no Pause or Reset with nothing to pause or reset.
    expect(transition('running', 'step')).toBeNull();
    expect(transition('idle', 'pause')).toBeNull();
    expect(transition('idle', 'reset')).toBeNull();
  });

  it('a Run exists while running or paused', () => {
    expect(STATES.filter(hasRun)).toEqual(['running', 'paused']);
  });
});
