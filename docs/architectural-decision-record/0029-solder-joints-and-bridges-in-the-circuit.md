# Solder joints and bridges are part of the Circuit; save format version 2

The perfboard (#104, PRD WB-2) is a grid of copper Pads that are not joined to each other. Following [ADR-0004](0004-layout-first-circuit-model.md), solder is recorded as physical layout and Nets are still derived. The Circuit gains two optional collections:

- `joints`: **Solder joints**, `{ id, componentId, pinId }`. A Pin seated on a Pad joins the Pad's Net only when it has a joint. A Pin in a Hole never needs one.
- `bridges`: **Solder bridges**, `{ id, boardId, from, to }`, between two Pads of one Board that are one pitch apart along a row or a column. A bridge puts both Pads in one Net.

A Wire ending on a Pad counts as soldered to it, so it needs no joint. Clip-on Wires to Pins are unchanged.

We store joints by Pin rather than by Pad because soldering is something done to a Component's leg. A joint is then removed, as part of the same command, when its Component is moved, turned or deleted. A moved Component leaves its solder behind, and one undo puts both back. Removing a Board removes its bridges. Bridges are stored by Pad, since they belong to the Board and stay when a Component is moved.

Both collections are optional and left out when empty. A Circuit without solder keeps exactly the shape it had before, and every command, patch and change notification treats an absent collection as empty.

**Commands** ([ADR-0007](0007-command-based-model-mutation.md)): `solder` (one or more joints, one undo step), `desolder`, `addBridge` and `removeBridge`. The UI solders or desolders every Pad-seated Pin of the selection with one command, so one Undo removes what the last Solder press added. The Solder bridge tool works like the Wire tool: pick two neighbouring Pads to join them, or a bridged pair to split it. `addBridge` checks that the Pads are neighbours using the Board definitions in the model, so the rule is enforced in one place for the UI, for loading and for replayed commands. The Solder, Desolder and Solder bridge buttons show only while a Board with Pads is on the Bench: on a breadboard they would do nothing, and they would push the editing toolbar onto another row.

**Pre-power check** (#37): every Pin on a Pad without a joint is reported as `unsolderedPin`, a warning like `unconnectedPin`. The same Pin is not reported again as unconnected.

**Save format** ([ADR-0009](0009-share-and-save-format.md)): `CURRENT_VERSION` is now **2**. The schema accepts `joints` and `bridges`, and `checkCircuit` checks that every joint is on a Pin seated on a Pad, that no Pin is soldered twice, and that every bridge joins two neighbouring Pads of a known Board, once. The v1 → v2 migration keeps old Nets the same: in version 1 a Pin on a Pad was joined straight away, so the migration adds a joint for every Pin seated on a Pad. No version-1 Board had Pads, so in practice it adds nothing.

**Share links** ([ADR-0023](0023-compact-share-links-and-short-ids.md)): the packed array gains two trailing entries after the seed, `joints` as `[id, componentRef, pinId]` and `bridges` as `[id, boardRef, from, to]`. They are left out when empty, and a missing seed before them is written as `null`. A version-1 link never has them, so the same unpacker reads it and `deserialise` migrates it forward.

The copper-strip (stripboard) variant and any solder physics or heat are out of scope.
