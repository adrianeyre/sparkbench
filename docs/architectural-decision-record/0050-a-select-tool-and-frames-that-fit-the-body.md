# A Select tool, and selection frames that fit the Component's body

A click on the Bench can mean several things. A Component tapped in the Parts drawer waits for the next tap, wherever it lands. With nothing selected, a click on a free Hole starts a Wire. Someone who only wanted to pick up a placed Component to move or change it could find a new Component or a Wire started instead.

The build cluster of the tools bar now starts with a **Select** tool (a pointer icon). Pressing it:

- stops anything waiting for a Hole: a placement, the Wire or Solder bridge tool, a copy, or a probe;
- keeps clicks to selecting while it is on. A click on a Component selects it, and dragging moves it, as before. A click on a free Hole no longer starts a Wire.
- if a Component from the drawer is still waiting while Select is on, a click on a placed Component selects that one instead of putting the new one there.

Select stays on until it is pressed again, so Add wire, a drawer placement or a copy still work while it is on, and clicks go back to selecting when they finish. The button shows pressed (`aria-pressed`, tinted and underlined, ADR-0046) only while it is what a click does. The status bar says "Select is on" when nothing is selected. The controller holds this as `selectOnly` beside the existing `tool`, rather than as a new `BenchTool`, because it changes what a click does when no tool is on and doesn't start anything of its own.

To keep the build cluster on one row at 1280 px, the Cancel button is now an icon (a cross) with the same accessible name, tooltip and test id. It is still laid out while hidden, so the Bench doesn't move when something starts waiting.

**Selection frames fit the body.** A frame used to wrap a Component's whole model: its leads down into the Holes and, for a battery, its flying leads all the way to the Board. Frames are drawn on top of everything (no depth test), so the hidden parts made the box look far bigger than the Component. Selection, refusal and Fault frames now wrap only the body (`bodyBoundsOf`, which leaves out meshes tagged as Pin leads or bent leads), with a 0.5 mm gap instead of 0.8 mm. A Component made only of leads falls back to its whole bounds. Wire frames are unchanged.
