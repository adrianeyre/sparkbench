<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **74LS393 binary counter** holds two separate 4-bit counters. Each one counts pulses on its clock input in binary, from 0 up to 15, and then wraps back round to 0.

It is a 14-pin chip with a notch at the pin 1 end and needs a 5 V supply. Each counter has a clock input, a reset pin that clears it when taken high, and four outputs. LS means low-power Schottky, an older TTL family.

It turns up in classic TTL designs for counting pulses and dividing clocks.
