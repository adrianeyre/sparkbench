<!-- Template. Words only: the Circuit is in stepper-drv8825.json. -->

## title

Stepper motor on a DRV8825

## summary

A Pico-style board sends STEP and DIR pulses from MicroPython to a DRV8825, which turns a NEMA 17 one turn each way. The driver makes its own logic supply from the 12 V.

## run

Press **Run**: the motor’s flag turns one turn one way and one turn back. Select the board to read the Python Program; make `us=2000` smaller and the motor starts to skip steps.
