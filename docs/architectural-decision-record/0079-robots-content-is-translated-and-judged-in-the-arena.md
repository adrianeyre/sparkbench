---
status: proposed
---

# The Robots content ships in all 14 languages, and its Runs are Arena Runs everywhere

The Robots topic (#211) adds four Missions (Drive forward, Spin on the spot, Drive a square, Obstacle avoider), three Challenges (Reach the goal, Get out of the maze, Climb the ramp) and a Lesson on differential drive. Two choices about them differ from the content before them.

**Translated from the start.** [ADR-0051](0051-french-and-complete-translations.md) and [ADR-0057](0057-fourteen-languages-modes-themes-and-one-dropdown.md) kept learning content English-only and left per-language Markdown (ADR-0018) for later. The Robots items ship with a `<lang>.md` for every language beside each `en.md`: the loader already prefers them and falls back to English section by section, and `pnpm content:check` already requires a translation to have every section the English file has. UI words in them (Run, Arena, goal zone, Bench) are the language's own message strings, so the text names the buttons the learner sees. Older content stays English-only until it is translated in the same way; nothing about it changes.

**Judged in the Arena.** Their checks are the Arena checks of [ADR-0078](0078-arena-step-checks-read-robot-poses-and-collisions.md), so a Run that counts is an Arena Run. The generators (`scripts/generate-missions.ts`, `scripts/generate-challenges.ts`), the Mission plays and the unit tests all Run them with the real physics engine and `now: () => 0`, the same in every run. Each Challenge has a reference solution (a new Program, or a lighter robot) that `tests/unit/robot-challenges.test.ts` Runs three times, expecting a pass and the same final pose each time. A robot Mission's Run Step has no Ghost hint, so it has a written `## tip:` instead.

**Built from one robot.** Every item starts from the obstacle-avoider Template's wiring (ADR-0072) with the existing L293D-style motor driver, through `scripts/robots/programs.ts`, and changes only what its Step or Challenge is about: one Wire, the echo resistor, the Program or the robot's mass. Programs switch the motors fully on or off with `digitalWrite`, never `analogWrite`, which keeps the Runs fast enough to check.

## Consequences

- Words not in the message files ("Ghost hint", "Sandbox") were chosen per language by the translators, and may differ in wording from language to language until the app has strings for them.
- A change to the robot's physics that moves where it stops or how far it turns can fail these Missions' plays and the Challenge tests; their bands are wide enough for small changes, and the generators report each reading.
