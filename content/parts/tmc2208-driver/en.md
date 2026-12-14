<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **TMC2208** is a stepper driver that is almost silent. It fits the same StepStick socket as an A4988.

VIO takes the board's 3.3 V or 5 V. VM takes the motor supply, up to 36 V. EN low turns it on.

Each pulse on STEP moves the motor one microstep. DIR sets the way it turns.

MS1 and MS2 pick 8, 2, 4 or 16 microsteps for each step. With both low, it uses 8.
