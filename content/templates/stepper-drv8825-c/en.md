<!-- Template. Words only: the Circuit is in stepper-drv8825-c.json. -->

## title

DRV8825 half steps from C

## summary

AccelStepper sends a steady stream of STEP pulses to a DRV8825 with M0 joined to 5 V, so the NEMA 17 takes half steps: 400 for each turn.

## run

Press **Run**: the motor’s flag turns steadily and the Serial Monitor counts the turns. Select the driver to see it reading half steps; take the wire off M0 and each turn takes only 200 pulses, so the motor goes twice as fast.
