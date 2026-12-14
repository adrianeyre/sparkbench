<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **74HCT393 binary counter** holds two separate 4-bit counters. Each one counts pulses on its clock input in binary, from 0 up to 15, then starts again at 0.

It is a 14-pin chip with a notch at the pin 1 end. Each counter has a clock input, a reset pin that sets it back to 0 when taken high, and four outputs. The count goes up as the clock falls from high to low. HCT chips run from 5 V and accept TTL signal levels.

Each output runs at half the speed of the one before, so it is handy for dividing a clock down.
