<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **solenoid valve** lets water through when its coil is on. It needs 12 V and about 0.5 A.

When the power stops, a spring closes it again. This kind is called normally closed.

Switch it from a board with a transistor or MOSFET. Put a diode across the coil. Without one, the coil's kick at switch-off can kill the transistor.
