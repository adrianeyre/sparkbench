# A Pin can move to another Hole; its lead bends there

A Component used to be rigid: every Pin sat where its footprint put it, laid out from the first Pin's Hole. A battery's flying leads, a resistor's legs and an LED's long leg can go anywhere on a real breadboard, so the Bench now lets you drag the end of any Pin (or press M on a focused Pin, then the arrow keys and Enter) to put it in another free Hole on the same Board. The body stays where it is and the lead bends from the body over to the new Hole.

## The model

The layout already records each Pin's Hole or Pad (ADR-0004), so the netlist, the solver, the schematic and every check work unchanged. What was missing is where the body sits once its first Pin has moved. A board placement gets an optional `anchor`: the Hole or Pad the first Pin would sit in, set as soon as any Pin is off its footprint and dropped again when every lead is back. `componentAnchor` and rotation read it, `shiftPlacement` moves it with the leads, and turning a Component puts its leads back on the footprint.

A new `movePin` command carries the whole new placement and checks that only that Pin changed, that its new Hole is on the Board and free, and removes a Solder joint on it (a lead pulled off its Pad leaves its solder behind, as moving a Component does). The save format is version 5 (`anchor`); the 4 → 5 migration changes nothing, and share links write the anchor as a trailing entry of the placement.

We considered storing a list of "bent" Pins instead of an anchor, but the body would be lost the moment every Pin moved, and the anchor is the one fact the scene can't derive.

## The scene

Builders were not changed one by one. After a template is built, `tagPinLeads` finds each Pin's lead: a bent wire (a tube) with one end of its path down in the Pin's Hole, or a thin straight pin reaching into it. It records where the lead leaves the body. For a moved Pin the scene hides that mesh and draws a tube from there, arching up and dropping into the new Hole, in the lead's own material. A unit test checks that every Pin of every built-in Component has a lead, so a new builder that draws a lead some other way fails the build rather than the Bench.

A drag on a lead's end begins within half a Hole of it (never more than the Wire-end grab), so pressing between the ends still picks the Component up whole. Wire ends win over Pin ends when they share a Hole.

## Consequences

- Moving a lead is one undo step, named after the Pin ("Undo move Battery's Positive (+) pin").
- A Component's preview, and its body after a move, never depend on its moved leads.
- New builders must draw each Pin's lead down into its Hole (to `-LEAD_DEPTH`), as they all do now.
