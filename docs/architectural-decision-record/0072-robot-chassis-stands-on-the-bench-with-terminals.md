---
status: proposed
---

# The Robot chassis stands on the Bench and is wired through terminals

The Robot chassis (#206) is one Component definition, `robot-chassis`, with Board features: two driven wheels, a castor, a head (an ultrasonic sensor on a servo) and two front bump switches. Each wheel's motor is the `dc-motor` model, built in twice with ids by side (`leftArmature`, `leftEmf`, …), behind a fixed 48:1 gearbox. On the Bench the wheels spin freely, as if the robot were propped up: a wheel turns at its motor's speed ÷ the gear ratio. The head's servo and sensor are the `servo` and `ultrasonic-sensor` blocks, and the bump switches are switches worked by two Stimuli (`bumpLeft`, `bumpRight`) that the Properties panel shows as toggle buttons. The facts the datasheet shows (the features and which terminals belong to each) live in the definition's `robot` profile, so nothing is written twice ([ADR-0027](0027-datasheets-derived-from-definitions.md)).

A real robot base is far too big for a breadboard, so the chassis stands on the Bench beside it, as the bigger boards of [ADR-0065](0065-generic-board-family-and-boards-on-the-bench.md) do. A definition with `mount: 'bench'` is placed with `{ type: 'bench', position }` (the save format already had it), `position` on the Bench top under its first terminal; `terminalHeight` says how high its terminals stand (36 mm on the chassis, against the household terminals' 6 mm). Its 15 terminals sit in one row on a terminal block at the back, and Wires clip onto them with `{ type: 'pin' }` ends. The pointer places it where it is dropped; the keyboard starts it beside the Boards, moves it 10 mm per arrow key, and the Bench says whether it is free or would overlap a Board. The Wire tool and the Hole cursor reach its terminals as they do Holes: by pointer, by Tab from Pin to Pin, and by the arrow keys along the row.

Every terminal is optional: an unused head or bump switch is no mistake. A terminal with nothing on it leaks to 0 V through 1 GΩ (the size of the junction leak), so the solver never sees a floating Node. The leak is far too small to notice in any reading.

A robot must carry its supply. A Robot chassis in a Circuit powered from a bench supply or a mains adapter gets the "A robot needs its own battery" Diagnosis, which names both Components; batteries and battery packs do not.

## Considered options

- **The chassis as a Board kind, with Holes.** Rejected: a Board kind has no Settings, Stimuli or electrical model, and the robot needs all three.
- **Separate wheel, motor and head Components placed on it.** Rejected: a learner would have to build the base before any robot work, and real chassis kits come with the motors fitted.
- **Free-standing terminals with no leak.** Rejected: an unused bump switch would stop every Run with a floating-Node Fault.

## Consequences

- One Template wires a Nano-style board, an L293D and a 4 × AA pack to the chassis; the Template generator learned to wire Components that stand on the Bench.
- The Arena ([ADR-0066](0066-rigid-body-engine-coupled-to-the-solver.md)) replaces each motor's rotor model with the physics, keyed by the same primitive ids.
