<!-- Template. Words only: the Circuit is in adc0804-handshake.json. -->

## title

An 8-bit ADC with a handshake: the ADC0804

## summary

The board pulses WR to start a conversion, waits for INTR to go LOW, then takes RD LOW and reads eight data Pins at once: a number from 0 to 255.

## run

Press **Run** and open the **Serial monitor**, then turn the potentiometer: the number and its voltage follow.
