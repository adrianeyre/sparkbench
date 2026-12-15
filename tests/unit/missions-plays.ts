import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import type { MissionPlay } from '../../scripts/missions/build.ts';
import { folders, open } from './missions-bench';

/**
 * Every Mission without a bespoke test in `missions-content.test.ts`, played from
 * its Ghost hints: each Step must fail before its hint and pass after it. Split into
 * parts (`missions-plays-<part>.test.ts`), each a share of the Missions, so they can
 * run on separate machines in CI.
 */
export function describeMissionPlays(part: number, parts: number): void {
  describe(`Missions without a bespoke test, played from their Ghost hints (part ${part} of ${parts})`, () => {
    const BESPOKE = new Set([
      'light-an-led',
      'add-a-switch',
      'why-resistors-matter',
      'divider-and-dimmer',
      'charge-a-capacitor',
      'build-a-night-light',
      '555-blinker',
      'traffic-light',
      'motor-and-flyback-diode',
      'program-a-microcontroller',
      'solder-a-perfboard-light',
    ]);
    // The Microcontroller boards Missions (#185) come from scripts/generate-board-content.ts.
    const read = (file: string) =>
      JSON.parse(readFileSync(resolve(import.meta.dirname, '../..', file), 'utf8')) as Record<
        string,
        MissionPlay
      >;
    const plays = { ...read('scripts/missions/plays.json'), ...read('scripts/boards/plays.json') };
    // Household wiring Missions (#197) have no Ghost hints: `household-content.test.ts` plays them.
    const generic = folders.filter(
      (f) =>
        f.kind === 'missions' &&
        !BESPOKE.has(f.id) &&
        (f.json as { topic?: string }).topic !== 'household-wiring',
    );

    if (part === 1)
      it('every Mission has a bespoke test or a play', () => {
        expect(generic.length).toBeGreaterThan(0);
        for (const f of generic) expect(plays[f.id], `${f.id} has a play`).toBeDefined();
      });

    // Dealt like cards: the robot Missions first, as they are the slowest, then the rest,
    // so each part gets a fair share of both.
    const isRobot = (json: unknown) => JSON.stringify(json).includes('"robot-chassis"');
    const dealt = [
      ...generic.filter((f) => isRobot(f.json)),
      ...generic.filter((f) => !isRobot(f.json)),
    ];
    for (const { id, json } of dealt.filter((_, i) => i % parts === part - 1)) {
      // A robot Mission drives in the Arena for a few simulated seconds per Run (#211).
      const robot = isRobot(json);
      // The rest still simulate every Step twice, and a shared CI runner can take well
      // over the 30 s default (a motor with an encoder did): this checks the plays, not speed.
      it(
        `${id}: each Step fails before and passes after its Ghost hint`,
        { timeout: robot ? 180_000 : 120_000 },
        () => {
          const play = plays[id]!;
          const b = open(id);
          expect(play.steps.map((s) => s.id)).toEqual(b.mission.steps.map((s) => s.id));
          // Spec ids of parts the learner placed → their ids on the Bench.
          const ids = new Map<string, string>();
          const at = (part: string) => ids.get(part) ?? part;
          for (const step of play.steps) {
            b.completeStep(step.id, () => {
              // A Step with nothing to place (Run it in the Arena) has a tip, not a Ghost hint.
              const added = step.ghosts.length > 0 ? b.followHint() : [];
              expect(added).toHaveLength(step.ghosts.length);
              step.ghosts.forEach((part, i) => {
                if (part) ids.set(part, added[i]!);
              });
              for (const action of step.play) {
                if ('set' in action) b.set(at(action.set[0]), action.set[1], action.set[2]);
                else if ('stimulus' in action)
                  b.stimulus(at(action.stimulus[0]), action.stimulus[1], action.stimulus[2]);
                else if ('solder' in action) b.solder(at(action.solder));
                else if ('cut' in action) b.cut(action.cut[0], action.cut[1]);
                else b.runFor(action.run);
              }
            });
          }
          expect(b.step).toBe('complete');
          if (!play.damage) expect([...b.damaged]).toEqual([]);
        },
      );
    }
  });
}
