<!-- Template. Words only: the Circuit is in n20-encoder-c.json. -->

## title

Counting encoder pulses in C

## summary

A Nano-style board runs an N20 gear motor through a TB6612FNG and counts its encoder’s pulses with attachInterrupt to work out the shaft’s speed.

## run

Press **Run**: the motor turns and the Serial Monitor prints the shaft’s rpm five times a second. Change `analogWrite(PWMA, 90)` to run it faster or slower, and watch the rpm follow.
