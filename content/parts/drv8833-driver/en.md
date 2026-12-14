<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **DRV8833** is a small board with two H-bridges. It can run two small DC motors, or one stepper, from 2.7 V to 10.8 V.

Each motor has two inputs. One high and one low turns the motor one way. Swap them and it turns the other way. Both low lets it coast, and both high brakes it.

For speed, send PWM to one input and keep the other low.

EEP must be high, or the chip sleeps. Each output gives up to about 1.5 A.
