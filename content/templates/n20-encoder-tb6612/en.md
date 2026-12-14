<!-- Template. Words only: the Circuit is in n20-encoder-tb6612.json. -->

## title

Gear motor with encoder

## summary

A Pico-style board runs an N20 gear motor through a TB6612FNG and counts its encoder pulses with an interrupt to measure the wheel’s speed.

## run

Press **Run**: the motor turns and the Serial Monitor prints the wheel’s rpm five times a second. Change `duty_u16(40000)` to run it faster or slower, and watch the count follow.
