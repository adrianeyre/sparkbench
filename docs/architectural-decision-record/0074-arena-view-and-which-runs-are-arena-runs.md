---
status: proposed
---

# The Arena is a fourth view, and once it has been opened a robot's Runs drive in it

The Arena (#208) is a fourth choice in the view toggle, beside Bench, Schematic and PCB ([ADR-0036](0036-schematic-and-pcb-are-derived-views.md)). It is offered only while the Circuit has a Robot chassis. If the last chassis is deleted while the Arena is shown, the Bench comes back. The view is a Svelte component and a three.js scene of its own (`src/ui/arena/ArenaView.svelte`, `src/scene/arena/arena-scene.ts`). Both are loaded with `import()` the first time the Arena is chosen, so they stay out of the first download. Like the Bench, the view stays mounted once opened. Its render loop runs only while it is shown, so only one 3D view draws at a time.

**Which Runs are Arena Runs.** Once the Arena has been opened in a session, every Run of a Circuit with a Robot chassis is an Arena Run ([ADR-0073](0073-arena-run-in-the-solver-worker.md)), whichever view is showing. The Run carries on when the learner switches to the Bench, so the multimeter, the oscilloscope and Explain mode measure the Circuit while the robot drives. On the Bench the chassis stays where it was placed, and its wheels turn at the speeds the physics gives. Before the Arena has been opened, a Run is a Bench Run with the robot propped up, as [ADR-0072](0072-robot-chassis-stands-on-the-bench-with-terminals.md) describes. The physics engine is then still downloaded only when the Arena is first used ([ADR-0066](0066-rigid-body-engine-coupled-to-the-solver.md)), and a learner who is offline can still Run a robot on the Bench. If the Arena is opened during a Bench Run, it shows the robot at its start position and says that this Run has the robot propped up. A "Run in the Arena" button resets the Run and starts it again as an Arena Run. A Run is never changed into the other kind while it is going, because simulated time is never rewritten ([ADR-0015](0015-simulation-decoupled-from-rendering.md)).

**Drawing.** The page never runs physics. Each frame the scene draws the poses from the latest sample (`Sample.robots`), or each robot at its start position when there is no Arena Run. So Reset puts the robot back at its start. The robot is the Bench's own procedural model, scaled from millimetres to metres, with its wheels turned to the sampled wheel angles and its head to the servo angle. The scene renders only when a pose, the camera or the arena changed. It follows the Theme's background and lights and the Quality level's shadows and pixel ratio ([ADR-0044](0044-quality-levels-batching-and-level-of-detail.md)).

**Cameras.** There is a fixed camera above the arena, tipped 32° so heights read, and a chase camera that eases after the first robot. The chase camera moves by itself, so it is unavailable with reduced motion, and the view says so.

**Readout.** A list in words gives the robot's position, heading, speed, head angle, measured distance and latest collision, updated four times a second. A separate polite live region says where the robot is every 10 s while it drives and when the Run pauses, and announces a collision as it happens, at most one every 2 s. Reading every update aloud would drown everything else.

## Considered options

- **Every Run of a robot is an Arena Run, from the start.** Rejected: the first Run of the robot Template would wait for a 1.6 MB download the learner may never use, and it would fail offline.
- **Only Runs started from the Arena are Arena Runs.** Rejected: switching to the Bench to measure something would either end the Run or leave the Bench showing a robot that wasn't driving.
- **Switch a running Bench Run to an Arena Run when the Arena opens.** Rejected: the Run would silently start again from zero.
- **Draw the Arena in the Bench's scene.** Rejected: the Bench works in millimetres around a breadboard and its controller is already large. A separate scene in metres keeps picking, cameras and Quality simple.

## Consequences

- `RunController` takes an `arena` option, asked as each Run starts, and reports `arenaRun`.
- An Arena Run's wheels on the Bench show the physics' speeds, so a robot pressed against a wall shows stalled wheels there too.
- The ultrasonic sensor's distance (#209) reaches the readout through one function, `measuredDistance` in `src/ui/arena/sensors.ts`.
