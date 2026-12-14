<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **digital panel meter** shows volts and amps at the same time: volts on the top row in red, amps on the bottom row in blue. It reads up to 100 V and 10 A.

It needs its own power: 4.5 to 30 V on VCC, with GND to the supply's negative. V+ goes to the voltage you want to measure. For current, the load's negative goes to LOAD: the current flows through a tiny shunt inside to GND, and the meter reads the small voltage across it.

It takes a new reading about three times a second.

It is used to show a power supply's voltage and current together.
