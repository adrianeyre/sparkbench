---
status: proposed
---

# Goal zones are an optional list in the arena, with no save-format step of their own

A goal zone (#211) is a flat area of the Arena the robot should reach: a Mission Step or a Challenge passes when the robot gets there. It is one more optional field of the arena description ([ADR-0075](0075-arena-saved-with-the-circuit-and-edited-whole.md)), `goals`, a list of `{ id, position, size, rotation }`: its middle (x, z, and y for the height of the surface it lies on, so a goal can sit on a platform), its length and width, and its turn about the vertical. It has no height of its own and no collider: the physics never sees it. An arena with no goal zones has no `goals` field, exactly as before.

**Ids shared with obstacles.** Goal zone ids (`goal-1`, `goal-2`, …) are unique across obstacles and goal zones together, which `arenaProblem` checks. So the editor's operations in `src/model/arena-edit.ts` (move, resize, turn, remove, drag a handle) take an id and work on either: a goal zone has length, width and rotate handles, and Page Up and Page Down raise it by 5 cm instead of changing a height. Every edit is still one `setArena` command, so Undo reverses it.

**Drawn so colour is not the only cue.** It is drawn as a see-through green patch with white diagonal stripes, a dashed edge and its name ("Goal 1") written on it, and the Arena's readout says in words whether the robot is on one.

**When the robot is on it.** `inGoal` counts a robot on a goal zone when the middle of its chassis is inside the zone's turned rectangle and within 5 cm of its height. A goal on a platform therefore counts only once the robot has climbed up, never while it is underneath or beside it.

**No save-format step.** Version 7, which added the arena ([ADR-0075](0075-arena-saved-with-the-circuit-and-edited-whole.md)), has never been released: `main` still writes version 5, and versions 6 and 7 exist only on the Arena branch. No app in use reads version 7, so none can reject a version-7 Circuit for having goal zones, and every version-7 Circuit already written (the robot Templates) is still valid, since the list is optional. Goal zones therefore join version 7 rather than starting version 8, which would mean another migration, another fixture folder and rewriting every Template for no reader's benefit. Once version 7 has been released, a new field in the arena must take a version step of its own, because the strict schema of an older app would refuse a file that has it, calling it damaged rather than newer.

**Share links.** The packed arena takes the goal zones as one more trailing entry, `[id, x, y, z, length, width, rotation]` each, left out when there are none, so a link made before goal zones still opens.

## Considered options

- **A save-format step to version 8.** Rejected while version 7 is unreleased, as above.
- **Goal zones as an obstacle kind.** Rejected: an obstacle is solid, has a height and a collider, and is drawn as a block; making every obstacle path skip one kind would be easy to get wrong.
- **A circle with a radius.** Rejected: a rectangle fits a corridor, a doorway or the top of a platform, and is resized with the same handles as a box.

## Consequences

- Missions and Challenges can put a goal in the arena their Circuit carries; Step checks read it from the Circuit ([ADR-0078](0078-arena-step-checks-read-robot-poses-and-collisions.md)).
- While a Mission or Challenge is open the arena editor is locked, so its goal zones and walls can't be moved to make the goal easier.
