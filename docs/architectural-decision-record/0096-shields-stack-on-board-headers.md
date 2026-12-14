---
status: accepted
---

# Shields stack on a Microcontroller board's headers

Every Catalogue entry a learner could buy should be on the Bench, and shields (motor shield, LCD keypad shield, sensor shield, prototyping shield) are starter-kit staples. A Shield is a Board that stacks onto a Microcontroller board's headers: the Circuit saves it with the id of the board it sits on, and each of its header Pins joins the board Pin under it in the netlist with no Wire. Components can be fitted to a Shield as to any Board, and its prototyping area works like the perfboard (Solder joints). A Shield fits only boards whose header layout it matches (Uno-style and Mega-style), so moving the board moves the Shield with it.

Considered: leaving shields out, since anything on one can be wired by hand. That was rejected because shields are how people actually build, and a learner who owns an LCD keypad shield should find it.

## Consequences

- The save format gains a "stacked on" reference from Board to Board, with a version step and a migration that does nothing.
- Assembly takes a Shield off before its board and puts it back after.

## How it is built (#267)

- **The Circuit.** `Board.stackedOn` (save format version 12, a step whose migration does nothing; versions 10 and 11 were taken by #268's Track cuts and #249's logic probes) names the Microcontroller board Component a Shield sits on. Its position and rotation are kept equal to the board's (`shieldPose` in `src/model/shields.ts`): over the board's origin, turned as the board is, its underside on top of the board's header sockets (`SHIELD_STACK_HEIGHT`). Share links pack it as a seventh board entry, a reference to the board.
- **The definition.** A Shield is a `BoardDefinition` with a `shield` profile (`src/model/definitions/shields.ts`): its header layout (`uno` or `mega`) and its joins, stacking-header Hole → board Pin. Its Holes and Pads are laid out in the board's own frame, so each header Hole is right over its Pin. A Hole may stand above the Shield's surface (`HolePosition.y`): a header socket's mouth, a stuck-on mini breadboard.
- **Fitting.** A Shield fits a board on the Bench with header sockets that has every joined Pin right under its Hole (`shieldFits`), so an Uno-style Shield fits Uno- and Mega-style boards and a Mega-style one only a Mega. The save format and the commands check the Pin ids (`shieldFitsPins`); one Shield per board.
- **The netlist.** `deriveNetlist` joins each stacked Shield's header Holes to the board Pins under them, with no Wire. Everything else about a Shield is any Board's: Components and Wires go in its Holes, its prototyping Pads take Solder joints and bridges as the perfboard's do, and its own tracks are connection groups. The Schematic and the solver read the joined Nets like any other.
- **Commands.** `addBoard` with `stackedOn` checks the fit and snaps the Shield into place; `stackShield` stacks one on or takes it off (to lie on the Bench in front of its board). Moving or turning a board moves its Shield in the same undo step. Deleting a board deletes its Shield with everything on it, or with `shields: 'keep'` takes it off first; the UI asks which (`ShieldDeleteDialog.svelte`).
- **The Bench.** Choosing a Shield in the Board list stacks it onto the selected board it fits, else the first free one; with none, a notice says what it needs. A stacked Shield covers its board's headers, so Wire ends land in the Shield's sockets instead. Its 3D model is built in the board's frame (`src/scene/geometry/shields.ts`).
- **Assembly** takes each Shield off its board before anything else and lies it on the Bench; it is checked against the Nets with the Shield on, and is complete only once each Shield is stacked back on its board.

