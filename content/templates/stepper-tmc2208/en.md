<!-- Template. Words only: the Circuit is in stepper-tmc2208.json. -->

## title

Silent stepper on a TMC2208

## summary

AccelStepper sends STEP and DIR pulses to a TMC2208, which turns a NEMA 17 a turn each way in 8 microsteps a step.

## run

Press **Run**: the motor’s flag turns one turn one way and one turn back, and the Serial monitor prints where it stopped. Join MS1 to VIO and it takes 2 microsteps a step instead of 8.
