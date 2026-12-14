import { describe, expect, it, vi } from 'vitest';

import {
  COLOUR_PRESETS,
  colourStimulus,
  colourValue,
  hallSensor,
  type ComponentDefinition,
  type StimulusValue,
} from '../model';
import { R, V } from './testing/elements';
import type * as Logic from './logic';
import { partsNetlist } from './testing/parts';
import { TransientSimulation } from './transient';

/** What each digital block's logic saw in `ctx.stimuli`, by block id, on every update. */
const seen = vi.hoisted(() => new Map<string, Readonly<Record<string, unknown>>[]>());

// Watch the logic's context: a later colour sensor reads `ctx.stimuli` the same way.
vi.mock('./logic', async (importOriginal) => {
  const actual = await importOriginal<typeof Logic>();
  return {
    ...actual,
    createLogic: (...args: Parameters<typeof actual.createLogic>) => {
      const model = actual.createLogic(...args);
      const id = args[2]?.id ?? '?';
      return {
        ...model,
        update(...update: Parameters<typeof model.update>) {
          seen.set(id, [...(seen.get(id) ?? []), { ...update[0].stimuli }]);
          model.update(...update);
        },
      };
    },
  };
});

const preset = (id: string) => COLOUR_PRESETS.find((p) => p.id === id)!.value;

/** Test only: a Hall sensor's block that also has a colour in front of it (ADR-0088). */
const colourTestPart: ComponentDefinition = {
  ...hallSensor,
  id: 'colour-test',
  stimuli: {
    ...hallSensor.stimuli,
    colour: { type: 'colour', default: colourValue(255, 255, 255, 0.5) },
  },
};

function run(stimuli?: Readonly<Record<string, StimulusValue>>) {
  seen.clear();
  return new TransientSimulation(
    partsNetlist(
      [
        {
          id: 'S1',
          definition: colourTestPart,
          pins: { vcc: 'vcc', gnd: '0', out: 'out' },
          ...(stimuli && { stimuli }),
        },
      ],
      [V('Vcc', 'vcc', '0', 5), R('R1', 'out', '0', 10e3)],
    ),
    { sampleInterval: 1e-4 },
  );
}

const lastSeen = () => seen.get('S1/sensor')?.at(-1);

describe('a colour Stimulus reaches the sim (#222)', () => {
  it('starts from its default when the Run sets none', () => {
    run().advance(1e-3);
    const reading = colourStimulus(lastSeen() as Record<string, StimulusValue>);
    expect(reading).toMatchObject({ r: 255, g: 255, b: 255, brightness: 0.5 });
    expect(reading.red).toBeCloseTo(0.5);
    expect(reading.clear).toBeCloseTo(0.5);
  });

  it("starts from the Run's value, and follows a change during the Run", () => {
    const sim = run({ colour: preset('ripeTomato') });
    sim.advance(1e-3);
    const ripe = colourStimulus(lastSeen() as Record<string, StimulusValue>);
    expect(ripe).toMatchObject({ r: 0xd8, g: 0x34, b: 0x1f, brightness: 1 });
    // A ripe tomato is far redder than it is green, in linear light.
    expect(ripe.red / ripe.green).toBeGreaterThan(10);

    const unripe = colourValue(0x7f, 0xa8, 0x3a, 0.8);
    sim.apply({ type: 'stimulus', component: 'S1', stimulus: 'colour', value: unripe });
    sim.advance(2e-3);
    const reading = colourStimulus(lastSeen() as Record<string, StimulusValue>);
    expect(reading).toMatchObject({ r: 0x7f, g: 0xa8, b: 0x3a, brightness: 0.8 });
    expect(reading.green).toBeGreaterThan(reading.red);
    // The engine logs it as text, like any other Stimulus change.
    expect(sim.digitalEvents).toContainEqual(
      expect.objectContaining({ signal: 'stimulus:colour', value: '#7fa83a@0.8' }),
    );
    // The Hall sensor's own numeric Stimulus is untouched.
    expect(lastSeen()?.magnetDistance).toBe(hallSensor.stimuli!.magnetDistance!.default);
  });
});
