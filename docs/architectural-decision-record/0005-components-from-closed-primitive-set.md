# Components are data built from a closed set of solver primitives

Every component, ICs included, is defined as data: a procedural geometry recipe, pins, ratings, and an electrical model made from a **fixed set of engine primitives**: resistor, capacitor, inductor, voltage source, current source, diode, BJT, switch, and a behavioural digital block. ICs such as the 555, op-amp and 74HC393 are behavioural macro-models built from these, not transistor-level models. Adding a component needs no engine change unless it needs a new primitive, and adding a primitive is a deliberate engine change with its own reference tests.

## Amendments

- #163 added the MOSFET primitive (N- and P-channel enhancement mode, SPICE Level 1, with an optional body diode), with ngspice reference fixtures, for the level shifter (#175) and later MOSFET Components.
- #271 added the JFET primitive (N-channel, set by I_DSS and pinch-off), lowered to the MOSFET element with a negative threshold plus its two gate junction diodes, and compared with ngspice's own JFET. The MOSFET primitive gained optional series resistance (on-resistance by gate drive), gate resistance and capacitance, and a floating-gate drift; existing uses are unchanged.
- #272's thyristors (SCR, TRIAC, DIAC, opto-TRIAC, UJT) need no new primitive: each is a macro-model of BJTs, diodes, resistors and small junction capacitances (the two-transistor SCR model), with ngspice reference fixtures running the same model.
