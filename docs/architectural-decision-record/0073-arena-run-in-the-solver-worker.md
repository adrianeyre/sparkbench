---
status: proposed
---

# An Arena Run is a Run with an Arena, coupled to the motors in the solver worker

Implements [ADR-0066](0066-rigid-body-engine-coupled-to-the-solver.md) (#207). An Arena Run is an ordinary Run made with an `arena` option: the worker's `load` message carries an `ArenaRunSpec` (the `ArenaDescription` from `src/model/arena.ts` and, per Robot chassis, its id and mass). The Arena description is plain data in SI units (metres, degrees) with no three.js in it, so the Arena editor can save it with the Circuit later without the solver changing. Without `arena`, a Run is a Bench Run and nothing below happens.

The coupling (`src/sim/arena/coupling.ts`) changes only the netlist the solver gets, never the Circuit. Each chassis motor's rotor model (the capacitor J/k² and resistor k²/b) becomes a voltage source for the back-EMF and an open circuit. The solver lands on every 1 ms boundary. At each boundary, the motor current averaged over the millisecond gives the wheel torque, G·k·ī minus the rotor's friction (b·G²·ω), and Rapier steps once. The source is then ramped to k·G·ω over the next millisecond, so the solver never sees a jump. The rotor's inertia, J·G², is added to the wheel's spin inertia, so a wheel lifted off the floor reaches the same speed as on the Bench. `TransientSimulation` gained `branchCurrent` and `rampVoltage` for this; a ramped source is linear in time, so the trapezoidal step stays exact.

The physics world (`src/sim/arena/physics-world.ts`) behind the `ArenaPhysicsWorld` interface has a floor slab with the Arena's grip, fixed boxes, cylinders and ramps, and one chassis per robot. Each chassis is a dynamic body (its mass Setting less the wheels), two wheels on revolute joints, a frictionless castor ball and two bump-switch sensors. Rapier is loaded with a dynamic `import()` the first time an Arena Run starts (`loader.ts`). The worker posts `physics: 'loading'`, then `'ready'`, or `'failed'` with the reason, and the Run starts once the engine is ready. The page shows "Loading the physics engine…" or the failure, never a blank Arena. The solver worker is now built as an ES module worker so that Rapier stays a chunk of its own. The service worker does not precache that chunk but caches it the first time it is fetched.

The worker sends the results as plain data. Every sample of an Arena Run has `robots`: each chassis's position, rotation, heading, speed, wheel speeds and angles, and head angle. Snapshots carry `collisions`, events for a body or bump switch starting or stopping touching an obstacle. Time scale, Step, Pause and Reset work as they do for any Run. Reset rebuilds the world at the start pose, and a change to the mass Setting reaches the physics live. The same Circuit and Arena give the same poses step for step.

## Considered options

- **Keep the rotor capacitor and drive it with a current source from the physics.** Rejected: the rotor's inertia would then be counted twice, once in the capacitor and once in the wheel.
- **Physics in its own worker.** Rejected: the two would have to agree on time through messages, and Step and Time scale would drift.
- **Precache Rapier with the app shell.** Rejected: 1.6 MB gzipped for every visitor, most of whom never open the Arena.

## Consequences

- PWM faster than 1 kHz is averaged over each millisecond. A slower PWM shows in the wheel torque.
- A Run's samples and snapshots grow only in an Arena Run.
- Sensors (#209) cast rays with `ArenaPhysicsWorld.castRay`. They read the world between steps, with no second engine.
