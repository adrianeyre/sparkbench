---
status: proposed
---

# Arena Step checks read robot poses from the Run's samples and collisions beside them

Robot Missions and Challenges (#211) need Step checks about driving: the robot reaches a goal zone, it finishes with no collisions, and its head turns. Step checks are data evaluated by one pure function over the Circuit and the current Run ([ADR-0017](0017-mission-validation-by-topology-and-measurement.md)), and judge measurements with tolerance bands only ([ADR-0003](0003-determinism-and-tolerance-bands.md)). The Arena's Run outputs reach them by the same path as voltages and currents:

- **Robot poses** are already in each sample of an Arena Run ([ADR-0073](0073-arena-run-in-the-solver-worker.md)). `MeasurementSample` gains an optional `robots` field, declared structurally in `src/model/checks/types.ts` so the model still does not import `src/sim`. A Bench Run's samples have none, so an Arena check before an Arena Run just asks for a Run.
- **Collisions** are events, not samples, and are few, so they are kept whole beside the samples: `CheckContext.collisions`. The worker sends a batch's contacts with its samples, and the page client now passes them on just before the samples, so a check on a batch sees its contacts. The Run controller (Missions), the Challenge session and the test helper `runCircuit` each collect them for the current Run and clear them when a new Run starts.

Three new checks, each with a `reason` for its hint:

- **`reachGoal`** (optional `goal` id, optional `within` seconds): passes once a robot's middle is on a goal zone in any sample. The goal zones come from the Circuit's own arena ([ADR-0077](0077-goal-zones-in-the-arena-without-a-save-format-step.md)). Until then the Run carries on; after `within` simulated seconds it fails with its reason, so a hint can show.
- **`noCollision`** (optional `duration`): fails as soon as a robot touches an obstacle; with a duration it passes only once the Run has lasted that long without one. "Finishes with no collisions" is `all` of `reachGoal` and `noCollision`.
- **`robotMotion`** (`turn`, `drift` or `headSweep`, a band, `within`): how far the robot has turned all told (degrees, either way), how far its middle has gone from where the Run started (m), or how far its head has turned between its extremes (degrees). Below the band it carries on until `within`; above it fails with `tooHigh`. Spinning on the spot is a `turn` of at least 360° with a `drift` of at most 15 cm.

All three are worked out from the samples kept for the check (the last 5000, about five simulated seconds), like every measurement, so a check that must hold over a longer Run says so with `noCollision`'s duration rather than a long history.

## Considered options

- **Put collisions into the samples.** Rejected: every sample would carry a list that is almost always empty, and the worker's snapshot format would change for one consumer.
- **A general `measure` over pose fields.** Rejected: "turned at least once round" and "reached a zone" are not one reading at one time; named checks say what they judge and keep the content readable.
- **Judge the goal against the arena the Mission started with, not the Circuit's.** Rejected in favour of locking the arena editor while a Mission or Challenge is open: then the arena the robot drives in and the one the check reads are always the same.

## Consequences

- Mission generation and the Mission and Challenge tests play robot content as Arena Runs, loading the physics engine in Node (`runCircuit`'s `createWorld`).
- A Step that only asks the learner to Run in the Arena has no Ghost hint, so it carries a written tip ([ADR-0026](0026-steps-can-check-run-damage.md)).
