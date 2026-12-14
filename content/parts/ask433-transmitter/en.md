<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **433 MHz transmitter** is the sending half of the cheapest radio link there is. While its DATA Pin is HIGH it sends a radio carrier on 433 MHz; while DATA is LOW it is silent. Switching the carrier on and off like this is called amplitude-shift keying (ASK), or on-off keying.

It is a small square green board with three Pins: DATA, VCC and GND. VCC takes 3 to 12 V, and more volts send further. Its round metal can is the SAW resonator that fixes the frequency. A 17 cm wire soldered to the ANT pad (a quarter of the wavelength) makes the range much longer.

On its own it only switches a carrier, so a board uses the RadioHead library (`RH_ASK`) to turn a message into a burst of pulses with a start pattern and a check sum. A 433 MHz receiver on the same frequency hears it. The same modules also come for 315 MHz; a 315 MHz pair can't hear a 433 MHz pair. They suit wireless doorbells, remote switches and simple sensor beacons.
