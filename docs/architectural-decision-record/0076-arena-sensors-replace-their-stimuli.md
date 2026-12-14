---
status: proposed
---

# In an Arena Run the robot's sensors are read from the physics, in place of their Stimuli

Implements the sensors of [ADR-0066](0066-rigid-body-engine-coupled-to-the-solver.md) and [ADR-0073](0073-arena-run-in-the-solver-worker.md) (#209). On the Bench a Robot chassis' head measures the distance Stimulus and its bump switches follow the `bumpLeft` and `bumpRight` Stimuli ([ADR-0072](0072-robot-chassis-stands-on-the-bench-with-terminals.md)). In an Arena Run the coupling sets all three itself after every 1 ms physics step (`src/sim/arena/sensors.ts`), and a Stimulus sent from the page for them is ignored.

- **Ultrasonic sensor:** one ray, cast with `ArenaPhysicsWorld.castRay` from the transducers' faces (54 mm above the floor, 19 mm ahead of the servo's shaft) the way the head points: the chassis' rotation, tilt included, turned by the servo's angle at that moment. So ramps count and an obstacle lower than the sensor is not seen. A hit closer than 2 cm reads as 2 cm. Nothing within 400 cm sets the distance past the sensor's range, so its echo times out (38 ms) exactly as it does for an out-of-range Stimulus.
- **Bump switches:** each is closed while its lever (the sensor box at the front corner, reaching about 18 mm ahead of the body) touches at least one obstacle, from the physics' collision events. The floor never counts.

The distance changes almost every step, so it is not applied as a Stimulus change, which is a breakpoint that restarts integration and logs an event. `TransientSimulation.sense` stores it on the digital blocks quietly; the sensor reads it only when it pings, at most 1 ms stale. A bump switch opening or closing is a real switch change, so it is applied as a Stimulus change. Each sample's robot pose carries what the sensors read, `distance` (cm, or null for no echo) and `bumps: {left, right}`, for the Arena's readout. Rapier finds colliders for ray casts only after a step, so the world takes one step of no time when it is built, and the sensor measures from t = 0.

## Considered options

- **A cone of rays, like the real sensor's 15° beam.** Rejected for now: one ray is easy to predict and explain, and the Step checks (#211) judge with tolerance bands ([ADR-0003](0003-determinism-and-tolerance-bands.md)).
- **Apply the distance as an ordinary Stimulus change every step.** Rejected: a breakpoint every millisecond slows the solver and fills the event log.
- **Cast the ray only when the sensor pings.** Rejected: the logic block would have to call into the physics, and the readout would have no distance between pings.

## Consequences

- An Arena Run's samples are slightly bigger: two more fields per robot.
- The obstacle-avoider Template's Program works on the Bench with the Stimuli and in the Arena with the walls. Templates carry no Arena until #210, so its unit test gives it one: a wall 80 cm ahead.
