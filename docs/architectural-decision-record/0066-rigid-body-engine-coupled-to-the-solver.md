---
status: accepted
---

# A rigid-body engine, coupled to the solver, drives the Arena

The Arena shows a Robot chassis driving in a 3D world where it can climb ramps, tip over and push against walls. So the robot has mass, and its wheels no longer turn at the motors' free speed. We use the Rapier physics engine (WebAssembly), coupled to the circuit solver in both directions. When a DC motor belongs to a Robot chassis in the Arena, the physics takes the place of the rotor's mechanical model (its inertia and friction). At each physics step, the solver's average motor current sets the wheel torque through the gearbox, and the wheel speed the physics returns sets that motor's back-EMF for the next step.

The physics runs in the solver worker with a fixed 1 ms simulated step, and the solver forces a step point at every step boundary ([ADR-0013](0013-variable-timestep-transient-solver.md)). PWM faster than 1 kHz is averaged over each step. Because the two run in lockstep, Time scale, Step, Reset and "Running at N×" ([ADR-0015](0015-simulation-decoupled-from-rendering.md)) all apply to the robot. The page only draws robot poses sampled from the Run. The same Circuit, Arena and seed give the same path within one browser engine, and Arena Step checks are judged with tolerance bands ([ADR-0003](0003-determinism-and-tolerance-bands.md)).

Rapier is about 1.6 MB gzipped. It is downloaded the first time the Arena is opened and cached for offline use only after that, so it never counts towards the first-download budget.

## Considered options

- **A 2D top-down world with no mass, where wheel speed is the motor's free speed.** Rejected: no ramps, tipping or real stalls, and a robot that stops dead at a wall teaches nothing about stall current.
- **cannon-es.** About 75 kB gzipped and plain JavaScript, but it has had no release since 2022.
- **Our own wheeled-robot physics.** Rejected: 3D contact physics is a project of its own.
- **Physics on the main thread.** Rejected: it would drift from the solver's simulated time and break Step and Time scale.

## Consequences

- The DC motor model has two mechanical sides: its own rotor model on the Bench, and the coupled physics in the Arena.
- Stall current, a reversed motor and mismatched motors show up as they would on a real robot.
- The Arena needs a "loading the physics engine…" state on first use.
