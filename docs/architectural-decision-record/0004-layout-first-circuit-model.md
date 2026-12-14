# The circuit model is the physical layout; nets are derived

The saved circuit (the single source of truth) records **what is physically on the bench**: boards, which holes/pads each component's pins sit in, and wires between connection points. Connectivity is never stored. Nets are **derived** from the layout, including connections inside boards (for example, breadboard strips). The solver, the schematic and mission validation all read this derived netlist.

We picked this over storing a netlist with layout attached because the learning features depend on physical mistakes: moving a leg one hole along, "Debug this", "Spot the fault" and assembly mode only make sense if the layout is the truth. A netlist-first model would make the schematic and solver simpler, but it can't represent "wrong hole".
