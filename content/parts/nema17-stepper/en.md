<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **NEMA 17 stepper motor** is a strong bipolar stepper, the kind that moves the axes of 3D printers. It makes 200 steps a turn, 1.8° each, and holds its position firmly when stopped.

It has two coils, A and B, with two wires each. A driver such as the A4988 sends current through each coil one way and then the other. Swapping the ends of one coil makes it turn the other way; mixing up wires from different coils makes it jitter.

It is used wherever something must move an exact distance: printers, plotters, camera sliders and robot arms.
