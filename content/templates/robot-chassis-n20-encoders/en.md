<!-- Template. Words only: the Circuit is in robot-chassis-n20-encoders.json. -->

## title

Robot chassis with wheel encoders

## summary

The Robot chassis fitted with N20 gear motors drives from a TB6612FNG while a Nano-style board counts each wheel’s encoder pulses with interrupts: 300 make one wheel turn.

## run

Press **Run**: the wheels drive forwards for half a turn, 150 pulses of the left encoder, then the right wheel backs up briefly to turn the robot, and the Serial Monitor prints how many pulses the right wheel counted. Select the chassis: its **Motors** Setting is N20, which puts encoder terminals on the strip.
