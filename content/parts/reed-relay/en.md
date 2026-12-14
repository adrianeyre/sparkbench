<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **reed relay** is a reed switch inside a small coil, in an 8-pin chip package.

Put 5 V across the coil, from COIL+ (Pin 1) to COIL− (Pin 8), and its magnetic field pulls the reeds together, closing the switch between Pins 4 and 5. The two sides are kept apart, so it can switch a separate circuit.

Its coil needs only about 10 mA and has a diode inside, so a microcontroller Pin can drive it directly. Its contacts can carry up to 0.5 A.
