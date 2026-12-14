<!-- Template. Words only: the Circuit is in stepper-a4988.json. -->

## title

Stepper motor on an A4988

## summary

AccelStepper sends STEP and DIR pulses to an A4988 driver, which turns a NEMA 17 stepper two turns each way, speeding up and slowing down.

## run

Press **Run**: the motor’s flag turns two turns one way and two turns back, and the Serial Monitor prints where it stopped. Select the driver to see its microstep setting and current limit. Join MS1 to 5 V and each STEP pulse is only half a step.
