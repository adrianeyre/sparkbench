---
status: proposed
---

# In an Arena Run, line sensors read the floor under their mount by a downward ray cast

Extends [ADR-0076](0076-arena-sensors-replace-their-stimuli.md) to line sensors (#236). On the Bench, a line sensor follows Stimuli a learner sets: the line tracking module's `distance`, the bare TCRT5000's `reflectance` and `surfaceDistance`, and the 5-channel array's `reflectance1` to `reflectance5`. In an Arena Run, the coupling (`src/sim/arena/line-sensing.ts`) sets those Stimuli from the floor and its Floor markings ([ADR-0089](0089-floor-markings-saved-with-the-arena.md)), and a Stimulus sent from the page for them is ignored.

**Which sensors, and where.** A Component definition says it is a line sensor with a `lineSensor` profile: one entry per channel, each with its sideways offset (mm, + right), the Stimulus it sets, and whether it reads `proximity` (a module that says "something close") or `reflectance` (a bare sensor, with an optional distance Stimulus). Every line sensor in a Circuit that has a Robot chassis is mounted under the front of the first chassis: 72 mm ahead of its middle and 8 mm above the floor. A `mount` Setting picks the place across the front: middle, left or right of middle (15 mm), or far left or far right (40 mm). `mountedLineSensors` (`src/model/line-sensors.ts`) turns these into plain data for the Arena Run spec, so the worker never needs the definitions. The Template layout keeps the sensor on the breadboard: the mount is a Setting, not a position on the chassis's 3D model. That keeps the save format and the Wires the same, and a learner can move a sensor with one dropdown.

**One ray per channel, after every physics step.** Each channel casts a ray from its point on the mount, straight down in the chassis frame, so a tilted chassis tilts it, as with the ultrasonic sensor. It looks 5 cm at most.

- If it hits the floor, the reflectance is that of the marking on top at the hit point, or of the bare floor (`surfaceAt`): white tape 0.9, black tape 0.05, a light floor 0.8, a dark floor 0.12.
- An obstacle such as a ramp reflects 0.5.
- If nothing is in reach, for example past the floor's edge, there is no reflection.

A `reflectance` channel sets its Stimulus to that reflectance as a percentage. Its distance Stimulus is set to the gap in mm. A `proximity` channel sets its distance to the gap in cm when the surface is bright (0.5 or more), and to the top of its range when it is not, because a module like that sees "nothing close" over black.

**Cheap models.** The 5-channel array's sensors are each a resistor that follows its reflectance Stimulus (a power curve, like a light-dependent resistor's), feeding a comparator block. That is linear between Stimulus changes, so an array on a robot adds little to the cost of each 1 ms step. The bare TCRT5000 keeps its full LED and phototransistor model, since a learner builds its circuit.

**As Stimulus changes, only when they move.** The ultrasonic distance is stored quietly, because only a digital block reads it. Line sensors, though, are analog primitives (a photocurrent scaled by reflectance and distance, [ADR-0005](0005-components-from-closed-primitive-set.md)), so a reading has to be a real Stimulus change. Each value is rounded (1 % for reflectance, 0.1 cm for proximity, 0.5 mm for distance) and applied only when it changes. A robot crossing a line edge costs one breakpoint per channel, and a robot standing still costs none.

**Step checks.** [ADR-0078](0078-arena-step-checks-read-robot-poses-and-collisions.md) gains two checks that read the poses:

- `onLine` passes while the point under the middle of every robot's mount (`lineSensorPoint`) is within `tolerance` (default 2 cm) of a contrasting line. `lineGap` measures this: black tape on a light floor, or white tape on a dark one. A `grace` period lets a robot find the line first. A `duration` makes it pass only after the Run has lasted that long. Like every Arena check, it judges the samples the app keeps, the last five seconds or so.
- `lapTime` measures the first lap. A lap starts when the robot's middle goes `leave` (default 30 cm) from its start in the Arena (not its first sample: the app keeps only the last five seconds of a Run for checks, so a lap counts once both its far point and its return are in them). It ends when the robot comes back within half that distance, facing within 45° of its starting direction, so passing through the middle of a figure of eight doesn't count. The lap time must fall within a band. Content validation refuses an `onLine` check when the arena has no line to follow.

## Considered options

- **A downward camera or a texture lookup.** Rejected: rendering is not available in the worker, and the floor is not a texture (ADR-0089).
- **The sensor placed on the 3D chassis by dragging.** Rejected for now: it would need a new kind of mounting point and save-format data. A Setting gives the same five useful positions.
- **Quiet `sense` for the line sensors too.** Rejected: their output is analog, so the solver must see the change.

## Consequences

- The line tracking module, the bare TCRT5000 and the 5-channel array all follow tape in the Arena with no change to their models.
- Performance: five rays per array, cast once per 1 ms step, is well within the budget in [arena performance](../arena-performance.md). Breakpoints happen only at line edges.
- New line sensors only need a `lineSensor` profile and the `mount` Setting (`withLineSensing`).
