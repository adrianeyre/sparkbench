---
status: accepted
---

# Stripboard Track cuts are saved with the Circuit

A stripboard is a Board whose Holes are joined in rows by copper strips. A learner breaks a strip by making a Track cut at a Hole. Track cuts are saved in the Circuit as `{ id, boardId, hole }`, like Solder joints, and the netlist splits a strip into separate Nets at each cut. Pins on a stripboard join the strip only once soldered, as on the perfboard. A cut is an editing action (a "cut track" tool), not a Component, so it isn't in the parts drawer and is never offered as a Catalogue entry.

Considered: modelling a cut as a zero-width Component (it would show in the drawer, the Schematic and Assembly where it makes no sense).
