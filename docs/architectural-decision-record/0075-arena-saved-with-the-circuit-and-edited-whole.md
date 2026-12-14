---
status: proposed
---

# The arena is saved with the Circuit and edited whole, by one command

The arena a robot drives in (#210) is part of the Circuit: an optional `arena` field holding the floor (size and grip), the obstacles (box, cylinder or ramp, each with an id, position, size and turn) and the robot's start position and heading. It is saved, shared and exported with everything else, so a Share link, a Template or a lesson can set up a challenge. A Circuit with no `arena` field has the default empty arena (`arenaOf` in `src/model/arena.ts`). Adding the field is a save-format step of its own (version 6 to 7, after the Program language's step from 5 to 6). The step changes nothing, because an older Circuit has no arena and that already means the empty one. Share links carry the arena as one more trailing entry, left out when there is none, so older links still open.

**Edited whole.** Every edit, from one arrow-key nudge to choosing a preset, is one `setArena` command holding the whole new arena ([ADR-0007](0007-command-based-model-mutation.md)). Undo puts the previous arena back. The arena is small (at most 100 obstacles), so storing it whole is cheaper to get right than a command per kind of change, and the editor's operations (`src/model/arena-edit.ts`) stay plain functions from one arena to the next. A drag shows a preview and becomes one command when the pointer lets go, so Undo reverses the whole drag. The command checks the arena against `arenaProblem` (sizes, positions, a start within reach), and the save format checks it again on load.

**Locked during a Run.** An Arena Run is built from the arena when it starts ([ADR-0074](0074-arena-view-and-which-runs-are-arena-runs.md)), so the editor is disabled while a Run exists and says to Reset first. Reset puts the robot back at the start it shows.

## Considered options

- **A command per change (move, resize, add, remove).** Rejected: six commands and their inverses for an object the size of a few hundred bytes, with no gain for Undo.
- **Keep the arena outside the Circuit, in its own file or in settings.** Rejected: Share links and Templates would need a second carrier, and a robot's program is written for one arena.
- **Edit the arena during a Run, updating the physics live.** Rejected for now: moving a wall through a driving robot needs rules the physics engine doesn't have, and a Run should be repeatable from its start.

## Consequences

- A goal zone (#211) can be one more optional list in the arena description, with its own handles in the editor, and needs no new command.
- The drawing of the driving robot and the editor share one scene: picking returns an obstacle, one of its handles, or the start marker.
