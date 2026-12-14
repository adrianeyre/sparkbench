<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **X27 gauge stepper** is a tiny stepper motor with a pointer, made for dials such as speedometers. Each step moves the pointer half a degree, over a sweep of 315°.

Its coils need only a few milliamps, so four microcontroller pins can drive it directly, with no driver board. Built-in stops halt the pointer at both ends, so programs usually step it back to zero first.

It is used for gauges and dials: clocks, thermometers and meters.
