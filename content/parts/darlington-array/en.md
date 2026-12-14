<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **ULN2003** holds seven Darlington switches in one chip. Each one lets a weak logic signal switch a much bigger load, and each has a built-in flyback diode to catch the voltage spike from coils.

It is a 16-pin chip. The seven inputs are on pins 1 to 7, with each output straight across the chip from its input. Pin 8 goes to ground and pin 9 goes to the load's supply, for the diodes. Each output switches the ground side of its load.

Use it to drive relays, small stepper motors and strings of LEDs from a microcontroller or logic chip.
