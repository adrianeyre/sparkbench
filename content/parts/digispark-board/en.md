<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **Digispark-style board** is a tiny board built around the ATtiny85, an eight-pin chip. It has no USB socket: the end of the board is shaped as a USB plug, so it goes straight into a computer.

It has six pins, P0 to P5, and no serial port. Instead, the DigiKeyboard library makes it a **USB keyboard**: a Program can type text and press keys on the computer. DigiKeyboard.delay waits while keeping USB alive.

P3 and P4 carry the USB signals; P3 has a 1.5 kΩ pull-up, so it reads HIGH with nothing connected. Its LED is on P1. Power it from USB, or with 7–16 V on VIN.
