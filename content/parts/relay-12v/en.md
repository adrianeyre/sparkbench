<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **relay** is a switch worked by an electromagnet. This one has a 12 V coil: when about 12 V is across the coil, it pulls a metal arm across and the switch changes over.

It is a small box with two coil pins and three switch pins: COM (common), NO (normally open) and NC (normally closed). COM joins NC when the coil is off and NO when it is on. The coil needs more current than a chip pin can give, so drive it through a transistor, with a diode across the coil to catch the spike when it switches off.

Use it to let a 12 V circuit switch a separate, bigger load.
