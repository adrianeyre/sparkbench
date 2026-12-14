<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **DRV8825 stepper driver** works like the A4988: pulses on STEP move a bipolar stepper motor, and DIR sets the direction. It takes up to 45 V and can divide each step into 32 microsteps.

It makes its own logic supply from the motor supply, so it has no VDD pin. M0, M1 and M2 choose the microstep size, and the FLT pin goes low if the chip shuts down.

It is used where a stepper needs more voltage or smoother movement.
