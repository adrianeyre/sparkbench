<!-- Template. Words only: the Circuit is in pcf8574-buttons-leds.json. -->

## title

PCF8574 buttons and LEDs

## summary

A PCF8574 gives a board eight more Pins over I2C. Four read buttons and four drive LEDs: a Pin set to 1 is only a weak pull-up, so the same Pins work both ways.

## run

Press **Run** and open the **Serial monitor**. Press a button: the LED opposite it lights, and the board prints which buttons are down.
