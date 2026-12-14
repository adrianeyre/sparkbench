<!-- Template. Words only: the Circuit is in lm3914-battery-gauge.json. -->

## title

LED bar graph

## summary

An LM3914 lights up to 10 LEDs as a bar: one more for each step of the voltage from a potentiometer.

## run

Press **Run**, select the potentiometer and move **Wiper**. The LM3914 compares its SIG pin with ten steps from 0 V to 1.25 V and lights one more LED for each step. The 1.2 kΩ resistor sets the LED current to about 10 mA, so the LEDs need no resistors.
