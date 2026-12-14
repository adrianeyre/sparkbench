<!-- Template. Words only: the Circuit is in geared-stepper-uln2003.json. -->

## title

Geared stepper on a ULN2003 board

## summary

The Stepper library turns a 28BYJ-48 geared stepper one turn forwards and half a turn back through a ULN2003 driver board.

## run

Press **Run**: the four LEDs on the driver board light in turn as the motor steps, and the pointer on its shaft turns one way, then back. Select the motor to see its steps and angle. Swap two of the IN wires and it only jitters; change `setSpeed(12)` to 30 and it can't keep up.
