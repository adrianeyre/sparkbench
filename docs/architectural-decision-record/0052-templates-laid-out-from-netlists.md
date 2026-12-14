# Templates are laid out by a generator from netlists, 100 of them by topic

There were six Templates, each placed hole by hole by hand. By eye they looked fine, but several had bodies on top of other parts: the flasher's timing capacitor sat over a resistor's lead, and each LED covered the end of its own resistor. Wires ran flat across the Board and through Components. Hand-placing 100 Circuits would repeat those mistakes a hundred times.

Each Template is now written as a **spec**: its words (title, summary, run), its topic, its supply, and each Component with the **net** every Pin joins (`+` and `-` are the supply rails). `scripts/generate-templates.ts` turns the specs in `scripts/templates/specs/` into `content/templates/<id>/`:

- **Placement.** Components go on one at a time, chips first in the order written, then the largest bodies. A spot is allowed only if every Pin lands in a free Hole, no strip ends up with two nets, the body (measured from the real 3D model with `bodyBoundsOf`, as the scene draws it) clears every other body by 1.2 mm and covers no other Component's Pins, and every strip keeps a free Hole for a Wire. Chips keep four columns apart so their resistors and LEDs can sit beside them. Of the allowed spots the generator picks the one that shares the most strips with the same net and sits nearest the rest of that net. The finished Circuit is then slid to the middle of the Board.
- **Wires.** Power nets go to the nearest rail. Other nets are joined by a minimum spanning tree between their strips. Each Wire's ends are scored by length, by slant (a tidy breadboard runs Wires along a column or a row), and by what it would pass over: used Holes, other Wires and bodies. Top and bottom rails are linked when both are used.
- **Checks.** The generator Runs every Template for a second and refuses to write any that Faults.

`tests/unit/templates-content.test.ts` checks all 100 load, round-trip, Run without a Fault, and lay out with no body over another body or another Component's Pins. The same check fails on the old hand-made six.

There are **100 Templates** across the 11 Lesson topics, numbered so each topic's Templates are together. The picker groups them under collapsible topic headings (native `<details>`: the first is open, the rest closed) and has a text search over name, topic and summary that opens every group with a match. The words stay English-only, as ADR-0051 says for learning content.

A two-transistor flasher (astable multivibrator) was left out: the solver cannot follow its switching edge (`couldNotSolve`) even with gentler values. Making the solver handle it is separate work. Unused gates on logic chips are left unconnected, as the original traffic light was: the simulated chips read a floating input as low, and a ground Wire for each would clutter the Board.
