<!-- Mission 374. Words only: the circuit and checks are in tiny-relay-switch.json. -->

## title

A tiny chip switches a relay

## summary

An ATtiny85 is cheap and tiny. Let it switch a separate circuit through a reed relay, which needs so little current that a chip Pin can drive it.

## complete

The chip’s Pin powers only the relay’s coil, about 10 mA. The LED’s current flows through the relay’s contacts, which are kept apart from the chip, so it could even be a different supply.

## step:add-relay

The ATtiny85 is powered, with a RESET pull-up, and its Program turns on Pin 0 (chip Pin 5). Add the **Reed relay** with COIL+ (Pin 1) on chip Pin 5, COIL− (Pin 8) on −, and its switch Pins 4 and 5 between + and the LED.

## step:run-it

Press **Run**: after a moment the relay closes and the LED lights.

## tip:run-it

Press **Run** and wait half a second for the Program to close the relay.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-chip

The ATtiny85 chip should be on the breadboard. Undo back to it.

## hint:needs-relay

Drag a **Reed relay** from the **Parts** drawer.

## hint:coil-not-on-pin

The relay’s Pin 1, COIL+, must share a strip with the chip’s Pin 5.

## hint:coil-not-on-minus

The relay’s Pin 8, COIL−, goes to −.

## hint:contacts-not-to-led

The relay’s Pins 4 and 5 go between + and the LED’s resistor.

## hint:led-off

The LED is off. Check the relay’s coil Pins, then **Run** for half a second.

## deeper:why-reed

A reed switch is two thin metal strips sealed in glass. A magnetic field makes them touch. A small coil is enough, so a reed relay needs much less current than a big relay with a moving arm.
