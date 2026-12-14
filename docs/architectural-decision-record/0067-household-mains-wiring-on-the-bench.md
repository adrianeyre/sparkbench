---
status: accepted
---

# Household mains wiring: Bench-mount parts, a true sine and protection judged per cycle

The household wiring Topic (#192–#198, #202) adds a Mains supply, lamps, wall switches, sockets, plugs, appliances, MCBs, an RCD, a consumer unit, a transformer, an electromagnet, a fan, a float switch and an electricity meter. These are not breadboard parts. Each one sets `mount: 'bench'`: it is placed straight onto the Bench, snapped to the breadboard's 2.54 mm grid, and has screw terminals 6 mm above the Bench top where Wire ends land. The wiring code treats those terminals as Holes of a pretend Board (`@bench`, with Hole ids `componentId:pinId`), so wiring, the keyboard cursor, focus and the Wire-end markers work as they do for Holes. Pins on Bench parts are ordinary Pins in the Circuit, so nothing new is saved. Boards on the Bench (#166) can use the same mount later.

The supply is a **true sine**: a `voltageSource` with `sine` at 230 √2 V 50 Hz (or 120 √2 V 60 Hz), with 0.35 Ω of source impedance. Its neutral is joined to earth by 0.5 Ω, as at a substation, and that earth Net becomes the solver's reference when there is no Ground Component. Sine sources limit the step to 1/200 of a cycle ([ADR-0013](0013-variable-timestep-transient-solver.md)), so a lighting circuit runs well above real time.

A `MainsMonitor` in the Run, beside the `FaultMonitor`, works out the RMS of every element over each **whole cycle**. These per-cycle values drive:

- **ratings with `rms: true`**, checked once a cycle, so a lamp at 325 V peak is not "over-voltage";
- **fuses and MCBs**, with a thermal model: heat grows as ((I/In)² − 1)·dt, and the device trips at a set heat (20 for an MCB, 2 for a fuse). An MCB also trips at once at 5 × In or more, and never below its rating;
- **the RCD**: it trips on a residual (live minus neutral) RMS of 30 mA or more;
- **shock**: an exposed metal case above 50 V RMS, or an earthed case with 30 mA or more in its bond, held for 0.4 s, raises a `shock` Fault;
- **the electricity meter**, which adds up v·i·dt in simulated time;
- **lamp brightness and fan speed** (power over full power);
- **Explain and the multimeter**, which show RMS on AC (the meter over its last 100 ms of samples: 5 cycles at 50 Hz, 6 at 60 Hz).

A tripped device opens its switch primitives until its reset Stimulus is pressed. A fuse can't be reset, only a Run's Reset restores it. Faults are `tripped` (a warning: the device did its job), `fuseBlown` (damage) and `shock` (an error). All of them name the device and its rating in plain words.

The **transformer** is made from existing primitives: two voltage-controlled current sources coupled by the turns ratio, with magnetising and isolation resistors, so the secondary is isolated and gives Vp × Ns/Np. The **dimmer** is a digital block that learns the half-cycle from zero crossings and fires an open-drain switch at the phase angle that gives the set power.

## Considered options

- **DC "mains" with RMS values.** Rejected: it gives no waveform for the dimmer and the oscilloscope, and no zero crossings to switch on.
- **Instantaneous rating checks.** Rejected: a 230 V lamp would read "over-voltage" at every peak.
- **A new magnetic-coupling primitive for the transformer.** Not needed: controlled sources give the turns ratio and isolation with no solver change.
- **Putting mains parts on a Board.** Rejected: real mains parts aren't breadboarded, and a breadboard's rating would mislead about safety.

## Consequences

- Each household Lesson, and each mains part's datasheet, shows a safety note: the simulation is for learning, and real mains is for electricians.
- The Diagnoses gain "switch in the neutral" and "live and neutral swapped" (spot-the-fault Quizzes use them).
- Brown, blue and green-and-yellow are offered as Wire colours for mains terminals and chosen by default from the terminal's role, with patterns so they never rely on colour alone.
