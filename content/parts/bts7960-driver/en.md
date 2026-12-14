<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **BTS7960** board is a big H-bridge for one large DC motor. It can take up to 43 A and 27 V, so it has a heatsink.

Put R_EN and L_EN high to turn it on. Send PWM to RPWM to drive one way, with LPWM low. Send PWM to LPWM to drive the other way.

VCC is the 5 V logic supply from the board. B+ and B− take the motor battery. M+ and M− go to the motor.

Without 5 V on VCC, the board does nothing at all.
