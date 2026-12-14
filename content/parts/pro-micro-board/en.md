<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **Pro Micro-style board** is a small 5 V board built around the ATmega32U4. Unlike most boards, its chip has USB built in, so it needs no USB-to-serial chip.

That means it can pretend to be a **USB keyboard or mouse**. With the Keyboard and Mouse libraries, a Program can type text and press keys on the computer, or move and click the pointer. Watch what it types in the pretend computer.

Its Serial port is the USB itself; the TXO and RXI pins are a second port, Serial1. Its two LEDs show USB traffic; the RX LED on pin 17 lights when the pin is LOW.
