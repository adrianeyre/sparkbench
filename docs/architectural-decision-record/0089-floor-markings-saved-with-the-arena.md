---
status: proposed
---

# Floor markings are saved with the arena, in a save-format step of their own

A Floor marking (#236) is tape on the floor of the Arena: the line a line-following robot tracks, or a patch it should stop on. It is one more optional field of the arena description ([ADR-0075](0075-arena-saved-with-the-circuit-and-edited-whole.md)), `markings`, next to an optional floor colour, `floor.colour` (`light` or `dark`; light is the default and is never written). Like a goal zone ([ADR-0077](0077-goal-zones-in-the-arena-without-a-save-format-step.md)) a marking is flat and has no collider: the physics never sees it. What sees it is a line sensor, which reads the surface under it; how is [ADR-0090](0090-line-sensors-read-the-arena-floor.md).

**Four shapes, kept as shapes.** A marking is black or white tape, in one of four kinds:

- `straight`: `from` and `to` points with a width;
- `arc`: a `centre`, `radius`, `start` angle and `sweep` (negative turns clockwise seen from above), with a width;
- `freehand`: a list of 2 to 500 points joined by straight pieces, with a width;
- `patch`: a turned rectangle, `position`, `size` and `rotation`, like a goal zone.

Keeping the shape rather than a picture of the floor means a line is exact at any zoom, a sensor can ask "how far is this point from the middle of the line" in a few arithmetic steps, and a learner can type a line's ends and radius as numbers. Widths run from 5 mm to 10 cm and default to 19 mm, the width of common electrical tape. All the limits are in `MARKING_LIMITS` in `src/model/arena-markings.ts`, which the schema and `arenaProblem` both use; ids (`straight-1`, `arc-1`, `freehand-1`, `patch-1`) are unique across obstacles, goal zones and markings together.

**A version step, 8 to 9.** Version 8 (Programs of several files, ADR-0083) has been released, and its schema is strict. ADR-0077 recorded the rule that follows: a new field in the arena needs a step of its own, or an older app would call a newer file damaged rather than newer. So markings start version 9. The migration from 8 is a no-op, since a version-8 arena simply has no markings, and `fixtures/v9` holds every version-8 fixture again plus one with markings and a dark floor. Templates are rewritten to version 9 the next time they are generated, not by hand.

**Share links.** The packed arena gains two trailing entries after the goal zones: the markings, one row each, starting with the kind, id, colour and width (a patch has no width), then the numbers of its shape, rounded to the millimetre; and the floor colour. Trailing entries that are empty are trimmed, so an arena without markings packs exactly as before and a link made by an older version still opens.

**Editing.** Every edit (add, move, change a field, remove, set the floor colour) is one `setArena` command, so Undo reverses exactly one edit. The operations live in `src/model/arena-marking-edit.ts`; they clamp to the limits and keep every point on the floor, so an edit can't produce an arena `arenaProblem` refuses. Removing the last marking removes the `markings` field.

**Drawing.** Straight lines, arcs and patches are added ahead of the robot's start and then dragged, typed or moved with the arrow keys. "Draw freehand" turns on painting: dragging across the floor paints one line, or clicking adds one point at a time until "Finish line". While painting, the stroke is drawn as it grows but is not yet in the Circuit; on pointer up it is thinned to points about 1 cm apart, rounded to the millimetre, capped at 500 and saved as one command, so a stroke is one Undo. A drag of a selected marking also saves once, on pointer up.

**Drawn so colour is not the only cue.** The markings are drawn as flat meshes just above the floor, one merged mesh per tape colour, rebuilt only when the markings change ([performance](../arena-performance.md)). A selected marking is outlined, and the editor names each marking in words ("Black arc 1").

## Considered options

- **Join version 8, as goal zones joined version 7.** Rejected: version 8 is released, so an older app would refuse a Circuit with markings as damaged.
- **A painted texture for the floor.** Rejected: it costs memory at any useful resolution, blurs at the edge a sensor cares about, and can't be edited as numbers.
- **Every line as freehand points.** Rejected: an exact arc or straight is easier to type, to check and to share, and is the shape real line-following tracks are built from.

## Consequences

- The `oval` and `figureEight` arena presets lay out a track in 19 mm black tape, with the robot's start placed so its front line sensor sits on the line facing along it.
- Missions and Challenges can carry a track in their Circuit; while one is open the arena editor is locked, so the track can't be changed.
- A version-9 Circuit can't be opened by an app that only knows version 8; it says the file is newer.
