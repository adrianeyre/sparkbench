---
status: accepted
---

# The old microwave radar sensor is retired for the RCWL-0516

The Catalogue had two entries for one real part, the RCWL-0516 microwave radar module. `microwave-radar-sensor` was one of the early three-pin threshold modules: VCC, GND and OUT, with an Obstacle distance Stimulus and a fixed 7 m range. `rcwl0516` (#239) has the real module's five Pins (3V3, GND, OUT, VIN and CDS), its 3.3 V output, its hold time and a Movement Stimulus. Under ADR-0099's rule for Catalogue entries, a new entry needs different pins, pinout, behaviour or look. These two differ only in that the old one is less accurate.

**`microwave-radar-sensor` is retired.** Its definition, messages, datasheet card and drawer alias are removed, and so is its sensor-module model style. The RCWL-0516's aliases already include "microwave radar", so a drawer search still finds the part.

**Old saves open with an RCWL-0516 in its place (save format version 13).** The v12 → v13 step (`migrateV12ToV13`) keeps each radar's id, rotation and place, and every connection it had:

- VCC becomes VIN, and GND and OUT stay GND and OUT, in the same Holes or Pads.
- GND and OUT are where the RCWL-0516's footprint puts them. VIN's lead is moved to the old VCC Hole (the same move a person makes by dragging a lead), and an `anchor` there keeps the body where the old one was.
- 3V3 and CDS, which are optional Pins, are left unseated. Seating them would join new strips, and 3V3 is an output.
- Wires, Solder joints and probes that name one of the radar's Pins are renamed the same way.

The old entry's Obstacle distance was a Stimulus, which is never saved, so no value is lost.

**Content moves to the RCWL-0516.** The intruder-alarm Template uses an `rcwl0516`. The old entry leaves the `motion-sensor-modules` Family and the motion-and-sound find-the-part Quiz. The RCWL-0516 has its own Missions and Quiz questions, and its Pins and Stimulus don't fit that Family's Steps.

## Considered options

- **Keep both, made clearly different in the drawer.** Rejected: they would still be one real part, and learners would meet two models of the same board with different pins.
- **Map the old Pins onto the RCWL-0516's footprint by position.** Rejected: the old VCC Hole is where the RCWL-0516's 3V3 output sits, so the supply would drive the regulator's output.
