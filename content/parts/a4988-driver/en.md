<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **A4988 stepper driver** is a small board that drives a bipolar stepper motor such as the NEMA 17. Each pulse on STEP moves the motor one step, and DIR sets which way.

MS1, MS2 and MS3 choose microsteps: full, half, quarter, eighth or sixteenth steps, for smoother movement. A small adjuster sets the current limit to protect the motor. The logic is powered on VDD, and the motor from VMOT, 8 to 35 V. Turning on the motor supply without the logic supply is a mistake.

It is the driver in many 3D printers and CNC machines.
