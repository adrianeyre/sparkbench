<!-- Template. Words only: the Circuit is in ads1115-voltmeter.json. -->

## title

ADS1115 voltmeter

## summary

An ADS1115 reads a knob far more finely than the board's own ADC, and also measures it against a 2.5 V divider: a differential reading that goes negative below half way.

## run

Press **Run** and open the **Serial monitor**. Turn the knob: A0 follows to the millivolt, A0-A1 crosses zero at half way, and the LED lights above it.
